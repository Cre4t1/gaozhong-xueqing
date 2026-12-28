export type Grade = 1 | 2 | 3;

export type QuestionType = 'choice' | 'fill' | 'judge' | 'solve';

export type PaperMode = 'weekly' | 'monthly' | 'term';

export type AnswerSource = 'ai' | 'manual';

export interface SubjectConfig {
  id: string;
  name: string;
  short: string;
  symbol: string;
  color: string;
  accent2: string;
  available: boolean;
  textbookNote: string;
  isCustom?: boolean;
}

export interface SolvingMethod {
  title: string;
  trigger: string;
  steps: string[];
}

export interface KnowledgePoint {
  id: string;
  subject: string;
  name: string;
  grade: Grade;
  book: string;
  chapter: string;
  logicTrack: string;
  logicOrder: number;
  textbookOrder?: number;
  prereqIds: string[];
  concepts: string;
  formulas: string[];
  methods: string[];
  solvingMethods?: SolvingMethod[];
  pitfalls: string;
  mistakeCount: number;
  relapseCount: number;
}

export interface MistakeItem {
  id: string;
  subject: string;
  grade: Grade;
  qType: QuestionType;
  stemLatex: string;
  rawImageDataUrl?: string;
  diagramImageDataUrl?: string;
  hasRawImage?: boolean;
  hasDiagramImage?: boolean;
  kpIds: string[];
  answerKey: string;
  answerSource: AnswerSource;
  relapseCount: number;
  reviewed: boolean;
  lastPrintedAt?: number;
  nextReviewAt?: number;
  createdAt: number;
}

export interface PendingPaper {
  id: string;
  subject: string;
  title: string;
  mode: PaperMode;
  grade: Grade;
  itemIds: string[];
  createdAt: number;
}

export interface OfflineDraft {
  id: string;
  subject: string;
  grade: Grade;
  rawImageDataUrl: string;
  createdAt: number;
  lastError?: string;
}

export interface AppSettings {
  apiBaseUrl: string;
  apiModel: string;
  apiKey: string;
  currentSubject: string;
  currentGrade: Grade;
}

export interface SubjectPackPayload {
  subject: Omit<SubjectConfig, 'available' | 'isCustom'>;
  knowledgePoints: Array<Omit<KnowledgePoint, 'subject' | 'mistakeCount' | 'relapseCount'>>;
}

export const QUESTION_TYPE_META: Record<
  QuestionType,
  { label: string; shortLabel: string; section: string; order: number }
> = {
  choice: { label: '选择题', shortLabel: '选择', section: '一、选择题', order: 1 },
  fill: { label: '填空题', shortLabel: '填空', section: '二、填空题', order: 2 },
  judge: { label: '判断题', shortLabel: '判断', section: '三、判断题', order: 3 },
  solve: { label: '解答计算', shortLabel: '解答', section: '四、解答与计算题', order: 4 },
};

export const PAPER_MODE_PRESETS: Record<
  PaperMode,
  {
    name: string;
    sub: string;
    target: number;
    quotas: Record<QuestionType, number>;
  }
> = {
  weekly: {
    name: '周练',
    sub: '20~30分钟 · 约6题',
    target: 6,
    quotas: { choice: 2, fill: 1, judge: 1, solve: 2 },
  },
  monthly: {
    name: '月考',
    sub: '45~60分钟 · 约10题',
    target: 10,
    quotas: { choice: 4, fill: 2, judge: 1, solve: 3 },
  },
  term: {
    name: '期中/期末',
    sub: '全学期拉网 · 约15题',
    target: 15,
    quotas: { choice: 6, fill: 3, judge: 2, solve: 4 },
  },
};
