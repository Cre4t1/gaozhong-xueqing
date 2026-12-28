import { getSubjectMeta } from '../data/subjectRegistry';
import type { AppSettings, KnowledgePoint, QuestionType } from '../types/models';

export interface RecognizeResult {
  questionNo?: string;
  detectedSubject?: string;
  stemLatex: string;
  qType: QuestionType;
  kpIds: string[];
  answerKey: string;
  isDemo?: boolean;
}

export type PageMarkStrategy = 'marked_only' | 'all_visible';

export interface RecognizePageResult {
  questions: RecognizeResult[];
  markStrategy?: PageMarkStrategy;
}

function normalizeEndpoint(baseUrl: string): string {
  const trimmed = baseUrl.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (trimmed.endsWith('/chat/completions')) return trimmed;
  return `${trimmed}/chat/completions`;
}

export function extractMessageContent(content: unknown): string {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === 'string') return part;
        if (part && typeof part === 'object' && 'text' in part) {
          return String((part as { text?: unknown }).text ?? '');
        }
        return '';
      })
      .join('');
  }
  return '';
}

function findFirstBalancedJsonObject(text: string): string | null {
  let start = -1;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (start < 0) {
      if (ch === '{') {
        start = i;
        depth = 1;
        inString = false;
        escaped = false;
      }
      continue;
    }
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) {
        return text.slice(start, i + 1);
      }
    }
  }
  return null;
}

export function extractJsonObject(text: string): Record<string, unknown> {
  const cleaned = text.trim();
  try {
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    // fall through
  }
  // Try markdown code fence first
  const fenceMatch = /```(?:json)?\s*([\s\S]*?)```/i.exec(cleaned);
  if (fenceMatch) {
    const inner = fenceMatch[1].trim();
    try {
      return JSON.parse(inner) as Record<string, unknown>;
    } catch {
      const balanced = findFirstBalancedJsonObject(inner);
      if (balanced) return JSON.parse(balanced) as Record<string, unknown>;
    }
  }
  const balanced = findFirstBalancedJsonObject(cleaned);
  if (balanced) {
    return JSON.parse(balanced) as Record<string, unknown>;
  }
  throw new Error('模型返回内容不是合法 JSON，请重试或换用支持视觉的模型');
}

function findBalancedObjectEnd(text: string, start: number): number {
  if (text[start] !== '{') return -1;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

export function extractJsonObjectOrSalvageQuestions(text: string): Record<string, unknown> {
  try {
    return extractJsonObject(text);
  } catch (originalErr) {
    const qKeyMatch = /"questions"\s*:\s*\[/.exec(text);
    if (!qKeyMatch) throw originalErr;

    const arrayStart = qKeyMatch.index + qKeyMatch[0].length;
    const salvaged: Record<string, unknown>[] = [];
    let i = arrayStart;
    while (i < text.length) {
      const ch = text[i];
      if (ch === ']') break;
      if (ch === '{') {
        const end = findBalancedObjectEnd(text, i);
        if (end < 0) break;
        const slice = text.slice(i, end + 1);
        try {
          const obj = JSON.parse(slice);
          if (
            obj &&
            typeof obj === 'object' &&
            !Array.isArray(obj) &&
            String((obj as Record<string, unknown>).stem_latex ?? '').trim().length > 0
          ) {
            salvaged.push(obj as Record<string, unknown>);
          }
        } catch {
          // ignore malformed partial item
        }
        i = end + 1;
        continue;
      }
      i++;
    }

    if (salvaged.length === 0) throw originalErr;

    const header = text.slice(0, qKeyMatch.index);
    const subjMatch = /"detected_subject"\s*:\s*"([^"]*)"/.exec(header);
    const stratMatch = /"mark_strategy"\s*:\s*"([^"]*)"/.exec(header);
    const result: Record<string, unknown> = { questions: salvaged };
    if (subjMatch) result.detected_subject = subjMatch[1];
    if (stratMatch) result.mark_strategy = stratMatch[1];
    return result;
  }
}

export function parseRecognizePagePayload(
  parsed: Record<string, unknown>,
  params: {
    currentSubjectId: string;
    availableSubjects: Array<{ id: string; name: string }>;
    availableKps: KnowledgePoint[];
    singleOnly?: boolean;
  }
): RecognizePageResult {
  const { currentSubjectId, availableSubjects, availableKps, singleOnly } = params;
  const validIdSet = new Set(availableKps.map((k) => k.id));
  const fallbackKpId = availableKps[0]?.id ? [availableKps[0].id] : [];
  const topSubject = sanitizeDetectedSubject(
    parsed.detected_subject,
    availableSubjects,
    currentSubjectId
  );
  const rawStrategy = parsed.mark_strategy;
  const markStrategy: PageMarkStrategy | undefined =
    rawStrategy === 'marked_only'
      ? 'marked_only'
      : rawStrategy === 'all_visible'
      ? 'all_visible'
      : undefined;

  const mapItem = (item: Record<string, unknown>): RecognizeResult | null => {
    const stemLatex = String(item.stem_latex ?? '').trim();
    if (!stemLatex) return null;
    const rawQNo = String(item.q_no ?? item.question_no ?? '').trim();
    const questionNo = rawQNo ? rawQNo.slice(0, 12) : undefined;
    const detectedSubject = sanitizeDetectedSubject(
      item.detected_subject ?? topSubject,
      availableSubjects,
      currentSubjectId
    );
    const isDifferentSubject = detectedSubject !== currentSubjectId;
    const rawKpIds = Array.isArray(item.kp_ids) ? item.kp_ids.map(String) : [];
    const filteredKpIds = rawKpIds.filter((id) => validIdSet.has(id));
    return {
      questionNo,
      detectedSubject,
      stemLatex,
      qType: sanitizeQuestionType(item.q_type),
      kpIds: isDifferentSubject
        ? []
        : filteredKpIds.length > 0
        ? filteredKpIds
        : fallbackKpId,
      answerKey: String(item.answer_key ?? '').trim() || '（请家长手动核对或补充答案）',
      isDemo: false,
    };
  };

  const questions: RecognizeResult[] = [];
  if (Array.isArray(parsed.questions)) {
    const limit = singleOnly ? 1 : 8;
    for (const raw of parsed.questions) {
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue;
      const mapped = mapItem(raw as Record<string, unknown>);
      if (mapped) {
        questions.push(mapped);
        if (questions.length >= limit) break;
      }
    }
  } else if (parsed.stem_latex !== undefined) {
    const mapped = mapItem(parsed);
    if (mapped) questions.push(mapped);
  }

  if (questions.length === 0) {
    throw new Error('未在照片中识别到完整题目，请重试或拖动框选单道题');
  }
  return { questions, markStrategy };
}

function sanitizeQuestionType(raw: unknown): QuestionType {
  if (raw === 'choice' || raw === 'fill' || raw === 'judge' || raw === 'solve') {
    return raw;
  }
  const s = String(raw ?? '');
  if (s.includes('选')) return 'choice';
  if (s.includes('填')) return 'fill';
  if (s.includes('判')) return 'judge';
  return 'solve';
}

export function sanitizeDetectedSubject(
  raw: unknown,
  availableSubjects: Array<{ id: string; name: string }>,
  fallbackId: string
): string {
  const s = String(raw ?? '').trim().toLowerCase();
  if (!s) return fallbackId;
  const exactId = availableSubjects.find((sub) => sub.id.toLowerCase() === s);
  if (exactId) return exactId.id;
  const exactName = availableSubjects.find(
    (sub) => sub.name.toLowerCase() === s
  );
  if (exactName) return exactName.id;
  const strippedMatch = availableSubjects.find((sub) => {
    const core = sub.name.replace(/^高中|^思想/, '').toLowerCase();
    return core && (s === core || s.includes(core) || core.includes(s));
  });
  return strippedMatch ? strippedMatch.id : fallbackId;
}

export async function recognizeMistakesFromPageWithLLM(params: {
  settings: AppSettings;
  currentSubjectId: string;
  subjectName: string;
  availableSubjects: Array<{ id: string; name: string }>;
  imageDataUrl: string;
  availableKps: KnowledgePoint[];
  singleOnly?: boolean;
}): Promise<RecognizePageResult> {
  const {
    settings,
    currentSubjectId,
    subjectName,
    availableSubjects,
    imageDataUrl,
    availableKps,
    singleOnly,
  } = params;
  const endpoint = normalizeEndpoint(settings.apiBaseUrl);
  if (!endpoint || !settings.apiKey.trim() || !settings.apiModel.trim()) {
    throw new Error('尚未配置大模型 API，请先点击右上角设置填入地址、模型与 Key');
  }

  const kpDirectory = availableKps.map((k) => ({ id: k.id, name: k.name }));

  const systemPrompt = singleOnly
    ? [
        `你是专业的中国高中全科教研助手（用户当前停留在：${subjectName}，id="${currentSubjectId}"）。`,
        '任务：识别用户上传的单道错题照片，严格完成以下 5 件事并只输出纯 JSON（不要输出任何 Markdown 解释文字）：',
        `1. detected_subject：从下方「可选学科清单」中判断这道题真实所属的学科 id；若确实属于当前学科或难以区分，填 "${currentSubjectId}"。`,
        '2. stem_latex：彻底忽略照片中的黑笔/蓝笔/红笔手写草稿、演算过程和批改痕迹，只提取干净的印刷体原题题干。涉及数学/物理/化学/生物等公式或符号时一律用 LaTeX 并以 $...$ 包裹（如 $x^2+2x+1$、$\\mathrm{H_2SO_4}$）；文科或英语保持纯净原文字句。若选择题含选项 A/B/C/D 请完整保留。',
        '3. q_type：题型只能是 "choice"（选择题）、"fill"（填空题）、"judge"（判断题）、"solve"（解答/计算/主观题）之一。',
        `4. kp_ids：仅当 detected_subject 等于 "${currentSubjectId}" 时，从下方当前学科本地标准知识点清单中挑选 1~3 个最匹配的 id 数组（严禁自造不存在的 id）；若不属于当前学科，返回 []（系统会自动切换学科后再精准匹配）。`,
        '5. answer_key：给不熟悉该学科的家长核对用。涉及数学/理化公式、分数、根号或上下标时一律用 $...$ 包裹（不要输出裸 LaTeX 命令），避免超长截断。严格使用如下换行格式：\n   - 单问题目固定两行：\n     【答案】最终结果\n     【思路】1~2句通俗关键得分思路\n   - 含 (1)(2)(3) 等多个小问的大题，必须按小问逐一分组（严禁把各问答案挤在一起或把各问思路挤在一起）：\n     (1)\n     【答案】第(1)问结果\n     【思路】第(1)问关键思路\n     (2)\n     【答案】第(2)问结果\n     【思路】第(2)问关键思路\n   - 若是证明题，必须从已知条件独立推演，严禁为凑右边结论篡改符号，若推导与题面矛盾请直接写「⚠️ 疑似拍漏符号或原题有误，请核对原卷」；若明显缺少前置大题干或第(1)问条件，请直接写「⚠️ 缺少前置题干/小问条件，请连同大题题干一起重拍」，严禁脑补条件。',
        '',
        'JSON 格式：',
        `{"detected_subject":"${currentSubjectId}","q_no":"","stem_latex":"...","q_type":"solve","kp_ids":["..."],"answer_key":"..."}`,
        '',
        '可选学科清单：',
        JSON.stringify(availableSubjects),
        '',
        `本地标准知识点清单（${subjectName}）：`,
        JSON.stringify(kpDirectory),
      ].join('\n')
    : [
        `你是专业的中国高中全科教研助手（用户当前停留在：${subjectName}，id="${currentSubjectId}"）。`,
        '任务：识别用户上传的试卷照片（可能是单题、半页或整页多题），严格只输出纯 JSON（不要输出任何 Markdown 解释文字）：',
        '1. 批改痕迹优先策略（mark_strategy）：',
        '   - 先检查画面是否有红/蓝笔批改痕迹（如 ×、半对、扣分、红圈、问号）与打钩 ✓。',
        '   - 若存在明显错题标记，**只提取被标错/圈出/扣分的题目**，跳过明确打 ✓ 做对的题，并设 "mark_strategy":"marked_only"。',
        '   - 若画面没有明确批改标记，提取画面中所有题干完整的题目（忽略边缘残缺半题），并设 "mark_strategy":"all_visible"。',
        '   - 同一道大题下的公共题干与 (1)(2)(3) 等关联小问必须合并保留为 1 道完整大题，严禁拆成多道孤立小题；最多提取 8 道完整题目；即使只有 1 道题，也必须放进 questions 数组。',
        '2. 顶层 detected_subject：整体判断最主要的学科 id；每道题也可各自填写 detected_subject。',
        '3. 每道题字段：',
        '   - q_no：原卷大题号（如 "3"、"17"），看不清或无题号填空串 ""。',
        `   - detected_subject：从下方「可选学科清单」中判断该题真实所属学科 id；难以区分时填 "${currentSubjectId}"。`,
        '   - stem_latex：彻底忽略黑笔/蓝笔/红笔手写草稿、演算过程和批改痕迹，只提取干净的印刷体原题题干。涉及理科公式或符号一律用 LaTeX 并以 $...$ 包裹（如 $x^2+2x+1$、$\\mathrm{H_2SO_4}$）；文科或英语保持纯净原文字句。选择题完整保留选项 A/B/C/D。',
        '   - q_type：只能是 "choice"（选择题）、"fill"（填空题）、"judge"（判断题）、"solve"（解答/计算/主观题）之一。',
        `   - kp_ids：仅当该题 detected_subject 等于 "${currentSubjectId}" 时，从下方本地标准知识点清单挑选 1~3 个最匹配的 id 数组（严禁自造不存在的 id）；若不属于当前学科，返回 []。`,
        '   - answer_key：给家长核对用。涉及数学/理化公式、分数、根号或上下标时一律用 $...$ 包裹（不要输出裸 LaTeX 命令），控制篇幅防止超长截断。严格使用换行格式：单问题目写「【答案】结果\\n【思路】1~2句思路」；含多个小问的大题必须按小问逐一分组写「(1)\\n【答案】...\\n【思路】...\\n(2)\\n【答案】...\\n【思路】...」，严禁把各问答案挤在一起或把各问思路挤在一起。若是证明题必须独立推演、严禁为凑结论篡改符号（若矛盾直接写「⚠️ 疑似拍漏符号或原题有误，请核对原卷」）；若画面缺少前置大题干/小问条件，直接写「⚠️ 缺少前置题干/小问条件，请连同大题题干一起重拍」，严禁脑补。',
        '',
        'JSON 格式：',
        `{"detected_subject":"${currentSubjectId}","mark_strategy":"marked_only","questions":[{"q_no":"3","detected_subject":"${currentSubjectId}","stem_latex":"...","q_type":"choice","kp_ids":["..."],"answer_key":"..."}]}`,
        '',
        '可选学科清单：',
        JSON.stringify(availableSubjects),
        '',
        `本地标准知识点清单（${subjectName}）：`,
        JSON.stringify(kpDirectory),
      ].join('\n');

  const timeoutMs = singleOnly ? 45000 : 65000;
  const maxTokens = singleOnly ? 2500 : 4000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let resp: Response;
  try {
    resp = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.apiKey.trim()}`,
      },
      body: JSON.stringify({
        model: settings.apiModel.trim(),
        temperature: 0.1,
        max_tokens: maxTokens,
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: singleOnly
                  ? '请识别这道错题并返回严格 JSON。'
                  : '请识别这张试卷照片中的错题（有批改痕迹时只提错题）并返回严格 JSON。',
              },
              { type: 'image_url', image_url: { url: imageDataUrl } },
            ],
          },
        ],
      }),
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error(
        `识别请求超时（${Math.round(timeoutMs / 1000)}秒），可先存为离线草稿或框选单题重试`
      );
    }
    throw new Error('网络连接失败或接口不可达，可先存为离线草稿');
  } finally {
    clearTimeout(timer);
  }

  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`API 返回错误 (${resp.status})：${errText.slice(0, 120) || '请检查 Key 和模型名称'}`);
  }

  const data = (await resp.json()) as {
    choices?: Array<{ message?: { content?: unknown } }>;
  };
  const content = extractMessageContent(data?.choices?.[0]?.message?.content);
  if (!content.trim()) {
    throw new Error('模型未返回有效文本内容');
  }

  const parsed = singleOnly
    ? extractJsonObject(content)
    : extractJsonObjectOrSalvageQuestions(content);

  return parseRecognizePagePayload(parsed, {
    currentSubjectId,
    availableSubjects,
    availableKps,
    singleOnly,
  });
}

export async function recognizeMistakeWithLLM(params: {
  settings: AppSettings;
  currentSubjectId: string;
  subjectName: string;
  availableSubjects: Array<{ id: string; name: string }>;
  imageDataUrl: string;
  availableKps: KnowledgePoint[];
}): Promise<RecognizeResult> {
  const res = await recognizeMistakesFromPageWithLLM({ ...params, singleOnly: true });
  return res.questions[0];
}

export async function matchKpsForSubjectWithLLM(params: {
  settings: AppSettings;
  subjectName: string;
  stemLatex: string;
  answerKey: string;
  availableKps: KnowledgePoint[];
}): Promise<string[]> {
  const { settings, subjectName, stemLatex, answerKey, availableKps } = params;
  const fallback = availableKps[0]?.id ? [availableKps[0].id] : [];
  const endpoint = normalizeEndpoint(settings.apiBaseUrl);
  if (!endpoint || !settings.apiKey.trim() || !settings.apiModel.trim() || availableKps.length === 0) {
    return fallback;
  }

  const kpDirectory = availableKps.map((k) => ({ id: k.id, name: k.name }));
  const validIdSet = new Set(kpDirectory.map((k) => k.id));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.apiKey.trim()}`,
      },
      body: JSON.stringify({
        model: settings.apiModel.trim(),
        temperature: 0.1,
        max_tokens: 256,
        messages: [
          {
            role: 'system',
            content: [
              `你是专业的中国高中${subjectName}教研助手。`,
              '根据题目内容，从下方本地标准知识点清单中挑选 1~3 个最匹配的 id 数组，严格只输出纯 JSON：{"kp_ids":["..."]}，严禁自造不存在的 id。',
              '',
              `本地标准知识点清单（${subjectName}）：`,
              JSON.stringify(kpDirectory),
            ].join('\n'),
          },
          {
            role: 'user',
            content: `题干：${stemLatex}\n参考答案：${answerKey}`,
          },
        ],
      }),
      signal: controller.signal,
    });
    if (!resp.ok) return fallback;
    const data = (await resp.json()) as {
      choices?: Array<{ message?: { content?: unknown } }>;
    };
    const content = extractMessageContent(data?.choices?.[0]?.message?.content);
    if (!content.trim()) return fallback;
    const parsed = extractJsonObject(content);
    const rawIds = Array.isArray(parsed.kp_ids) ? parsed.kp_ids.map(String) : [];
    const filtered = rawIds.filter((id) => validIdSet.has(id));
    return filtered.length > 0 ? filtered : fallback;
  } catch {
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}

export async function matchKpsBatchForSubjectWithLLM(params: {
  settings: AppSettings;
  subjectName: string;
  items: Array<{ stemLatex: string; answerKey: string }>;
  availableKps: KnowledgePoint[];
}): Promise<string[][]> {
  const { settings, subjectName, items, availableKps } = params;
  if (items.length === 0) return [];
  const fallback = availableKps[0]?.id ? [availableKps[0].id] : [];
  if (items.length === 1) {
    const single = await matchKpsForSubjectWithLLM({
      settings,
      subjectName,
      stemLatex: items[0].stemLatex,
      answerKey: items[0].answerKey,
      availableKps,
    });
    return [single];
  }

  const endpoint = normalizeEndpoint(settings.apiBaseUrl);
  if (!endpoint || !settings.apiKey.trim() || !settings.apiModel.trim() || availableKps.length === 0) {
    return items.map(() => [...fallback]);
  }

  const kpDirectory = availableKps.map((k) => ({ id: k.id, name: k.name }));
  const validIdSet = new Set(kpDirectory.map((k) => k.id));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);
  try {
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.apiKey.trim()}`,
      },
      body: JSON.stringify({
        model: settings.apiModel.trim(),
        temperature: 0.1,
        max_tokens: 800,
        messages: [
          {
            role: 'system',
            content: [
              `你是专业的中国高中${subjectName}教研助手。`,
              '根据下方多道题目的内容，分别为每道题从本地标准知识点清单中挑选 1~3 个最匹配的 id 数组，严格只输出纯 JSON：{"results":[["id1"],["id2"]]}，results 长度必须与题目数量一致且顺序一一对应，严禁自造不存在的 id。',
              '',
              `本地标准知识点清单（${subjectName}）：`,
              JSON.stringify(kpDirectory),
            ].join('\n'),
          },
          {
            role: 'user',
            content: JSON.stringify(
              items.map((it, idx) => ({
                index: idx,
                stem: it.stemLatex.slice(0, 600),
                answer: it.answerKey.slice(0, 200),
              }))
            ),
          },
        ],
      }),
      signal: controller.signal,
    });
    if (!resp.ok) return items.map(() => [...fallback]);
    const data = (await resp.json()) as {
      choices?: Array<{ message?: { content?: unknown } }>;
    };
    const content = extractMessageContent(data?.choices?.[0]?.message?.content);
    if (!content.trim()) return items.map(() => [...fallback]);
    const parsed = extractJsonObject(content);
    const results = Array.isArray(parsed.results) ? parsed.results : [];
    return items.map((_, idx) => {
      const entry = results[idx];
      const rawIds = Array.isArray(entry) ? entry.map(String) : [];
      const filtered = rawIds.filter((id) => validIdSet.has(id));
      return filtered.length > 0 ? filtered : [...fallback];
    });
  } catch {
    return items.map(() => [...fallback]);
  } finally {
    clearTimeout(timer);
  }
}

export async function testApiConnection(settings: AppSettings): Promise<string> {
  const endpoint = normalizeEndpoint(settings.apiBaseUrl);
  if (!endpoint || !settings.apiKey.trim() || !settings.apiModel.trim()) {
    throw new Error('请先完整填写接口地址、模型名称和 API Key');
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.apiKey.trim()}`,
      },
      body: JSON.stringify({
        model: settings.apiModel.trim(),
        max_tokens: 16,
        messages: [{ role: 'user', content: '请只回复：OK' }],
      }),
      signal: controller.signal,
    });
    if (!resp.ok) {
      const txt = await resp.text().catch(() => '');
      throw new Error(`HTTP ${resp.status}：${txt.slice(0, 100)}`);
    }
    const data = (await resp.json()) as { choices?: Array<{ message?: { content?: unknown } }> };
    return extractMessageContent(data?.choices?.[0]?.message?.content).trim() || 'OK';
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error('连接超时（15秒），请检查接口地址和网络');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export function getDemoRecognitionResult(
  subjectId: string,
  availableKps: KnowledgePoint[]
): RecognizeResult {
  const sample = getSubjectMeta(subjectId).demoSample;
  const kpId =
    availableKps.find((k) => k.id === sample.preferKpId)?.id ?? availableKps[0]?.id;
  return {
    stemLatex: sample.stemLatex,
    qType: sample.qType,
    kpIds: kpId ? [kpId] : [],
    answerKey: sample.answerKey,
    isDemo: true,
  };
}
