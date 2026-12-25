import type { AppSettings, KnowledgePoint, QuestionType } from '../types/models';

export interface RecognizeResult {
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

function extractJsonObject(text: string): Record<string, unknown> {
  const cleaned = text.trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    // Strip markdown code fences if present
    const fenceMatch = /```(?:json)?\s*([\s\S]*?)```/i.exec(cleaned);
    if (fenceMatch) {
      return JSON.parse(fenceMatch[1].trim());
    }
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error('模型返回内容不是合法 JSON，请重试或换用支持视觉的模型');
  }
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

export async function recognizeMistakeWithLLM(params: {
  settings: AppSettings;
  subjectName: string;
  imageDataUrl: string;
  availableKps: KnowledgePoint[];
}): Promise<RecognizeResult> {
  const { settings, subjectName, imageDataUrl, availableKps } = params;
  const endpoint = normalizeEndpoint(settings.apiBaseUrl);
  if (!endpoint || !settings.apiKey.trim() || !settings.apiModel.trim()) {
    throw new Error('尚未配置大模型 API，请先点击右上角设置填入地址、模型与 Key');
  }

  const kpDirectory = availableKps.map((k) => ({ id: k.id, name: k.name }));
  const validIdSet = new Set(kpDirectory.map((k) => k.id));

  const systemPrompt = [
    `你是专业的中国高中${subjectName}教研助手。`,
    '任务：识别用户上传的试卷错题照片，严格完成以下 4 件事并只输出纯 JSON（不要输出任何 Markdown 解释文字）：',
    '1. stem_latex：彻底忽略照片中的黑笔/蓝笔/红笔手写草稿、演算过程和批改痕迹，只提取干净的印刷体原题题干。数学公式一律用 LaTeX 并以 $...$ 包裹（如 $x^2+2x+1$）。若选择题含选项 A/B/C/D 请完整保留。',
    '2. q_type：题型只能是 "choice"（选择题）、"fill"（填空题）、"judge"（判断题）、"solve"（解答/计算题）之一。',
    '3. kp_ids：从下方本地标准知识点清单中挑选 1~3 个最匹配的 id 数组，严禁自造不存在的 id。',
    '4. answer_key：给出极简的最终答案及 1~2 句关键得分思路（给不懂数学的家长对答案用）。',
    '',
    'JSON 格式：',
    '{"stem_latex":"...","q_type":"solve","kp_ids":["..."],"answer_key":"..."}',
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
        max_tokens: 1500,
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
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('模型未返回有效文本内容');
  }

  const parsed = extractJsonObject(content);
  const rawKpIds = Array.isArray(parsed.kp_ids) ? parsed.kp_ids.map(String) : [];
  const filteredKpIds = rawKpIds.filter((id) => validIdSet.has(id));
  const fallbackKpId = availableKps[0]?.id ? [availableKps[0].id] : [];

  return {
    stemLatex: String(parsed.stem_latex ?? '').trim() || '（未提取到题干，请手动补录）',
    qType: sanitizeQuestionType(parsed.q_type),
    kpIds: filteredKpIds.length > 0 ? filteredKpIds : fallbackKpId,
    answerKey: String(parsed.answer_key ?? '').trim() || '（请家长手动核对或补充答案）',
    isDemo: false,
  };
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
    const data = (await resp.json()) as { choices?: Array<{ message?: { content?: string } }> };
    return data?.choices?.[0]?.message?.content?.trim() || 'OK';
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error('连接超时（15秒），请检查接口地址和网络');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export function getDemoRecognitionResult(availableKps: KnowledgePoint[]): RecognizeResult {
  const pick = (preferId: string) =>
    availableKps.find((k) => k.id === preferId)?.id ?? availableKps[0]?.id;
  const kpId = pick('kp_ineq_basic');
  return {
    stemLatex:
      '已知正实数 $a, b$ 满足 $a + 2b = 1$，则 $\\dfrac{1}{a} + \\dfrac{1}{b}$ 的最小值为 ______。',
    qType: 'fill',
    kpIds: kpId ? [kpId] : [],
    answerKey: '$3 + 2\\sqrt{2}$（“1的代换”展开 $(a+2b)(\\frac{1}{a}+\\frac{1}{b}) = 3 + \\frac{2b}{a} + \\frac{a}{b}$）',
    isDemo: true,
  };
}
