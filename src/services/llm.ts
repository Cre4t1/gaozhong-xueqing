import { getSubjectMeta } from '../data/subjectRegistry';
import type { AppSettings, KnowledgePoint, QuestionType } from '../types/models';

export interface RecognizeResult {
  detectedSubject?: string;
  stemLatex: string;
  qType: QuestionType;
  kpIds: string[];
  answerKey: string;
  isDemo?: boolean;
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

export async function recognizeMistakeWithLLM(params: {
  settings: AppSettings;
  currentSubjectId: string;
  subjectName: string;
  availableSubjects: Array<{ id: string; name: string }>;
  imageDataUrl: string;
  availableKps: KnowledgePoint[];
}): Promise<RecognizeResult> {
  const {
    settings,
    currentSubjectId,
    subjectName,
    availableSubjects,
    imageDataUrl,
    availableKps,
  } = params;
  const endpoint = normalizeEndpoint(settings.apiBaseUrl);
  if (!endpoint || !settings.apiKey.trim() || !settings.apiModel.trim()) {
    throw new Error('尚未配置大模型 API，请先点击右上角设置填入地址、模型与 Key');
  }

  const kpDirectory = availableKps.map((k) => ({ id: k.id, name: k.name }));
  const validIdSet = new Set(kpDirectory.map((k) => k.id));

  const systemPrompt = [
    `你是专业的中国高中全科教研助手（用户当前停留在：${subjectName}，id="${currentSubjectId}"）。`,
    '任务：识别用户上传的试卷错题照片，严格完成以下 5 件事并只输出纯 JSON（不要输出任何 Markdown 解释文字）：',
    `1. detected_subject：从下方「可选学科清单」中判断这道题真实所属的学科 id；若确实属于当前学科或难以区分，填 "${currentSubjectId}"。`,
    '2. stem_latex：彻底忽略照片中的黑笔/蓝笔/红笔手写草稿、演算过程和批改痕迹，只提取干净的印刷体原题题干。涉及数学/物理/化学/生物等公式或符号时一律用 LaTeX 并以 $...$ 包裹（如 $x^2+2x+1$、$\\mathrm{H_2SO_4}$）；文科或英语保持纯净原文字句。若选择题含选项 A/B/C/D 请完整保留。',
    '3. q_type：题型只能是 "choice"（选择题）、"fill"（填空题）、"judge"（判断题）、"solve"（解答/计算/主观题）之一。',
    `4. kp_ids：仅当 detected_subject 等于 "${currentSubjectId}" 时，从下方当前学科本地标准知识点清单中挑选 1~3 个最匹配的 id 数组（严禁自造不存在的 id）；若不属于当前学科，返回 []（系统会自动切换学科后再精准匹配）。`,
    '5. answer_key：给出极简的最终答案及 1~2 句关键得分思路（给不熟悉该学科的家长对答案用）。',
    '',
    'JSON 格式：',
    `{"detected_subject":"${currentSubjectId}","stem_latex":"...","q_type":"solve","kp_ids":["..."],"answer_key":"..."}`,
    '',
    '可选学科清单：',
    JSON.stringify(availableSubjects),
    '',
    `本地标准知识点清单（${subjectName}）：`,
    JSON.stringify(kpDirectory),
  ].join('\n');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);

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
        max_tokens: 2500,
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: [
              { type: 'text', text: '请识别这道错题并返回严格 JSON。' },
              { type: 'image_url', image_url: { url: imageDataUrl } },
            ],
          },
        ],
      }),
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error('识别请求超时（45秒），已可先存为离线草稿稍后重试');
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

  const parsed = extractJsonObject(content);
  const detectedSubject = sanitizeDetectedSubject(
    parsed.detected_subject,
    availableSubjects,
    currentSubjectId
  );
  const isDifferentSubject = detectedSubject !== currentSubjectId;
  const rawKpIds = Array.isArray(parsed.kp_ids) ? parsed.kp_ids.map(String) : [];
  const filteredKpIds = rawKpIds.filter((id) => validIdSet.has(id));
  const fallbackKpId = availableKps[0]?.id ? [availableKps[0].id] : [];

  return {
    detectedSubject,
    stemLatex: String(parsed.stem_latex ?? '').trim() || '（未提取到题干，请手动补录）',
    qType: sanitizeQuestionType(parsed.q_type),
    kpIds: isDifferentSubject
      ? []
      : filteredKpIds.length > 0
      ? filteredKpIds
      : fallbackKpId,
    answerKey: String(parsed.answer_key ?? '').trim() || '（请家长手动核对或补充答案）',
    isDemo: false,
  };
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
