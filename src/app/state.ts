import { recomputeKpStats } from '../db/storage';
import type { PageMarkStrategy } from '../services/llm';
import type {
  AppSettings,
  Grade,
  KnowledgePoint,
  MistakeItem,
  OfflineDraft,
  PaperMode,
  PendingPaper,
  QuestionType,
  SubjectConfig,
} from '../types/models';

export type TabKey = 'dashboard' | 'graph' | 'capture' | 'mistakes';
export type ArchivePool = 'pending_papers' | 'new' | 'stubborn' | 'done';

export const GRADE_LABELS: Record<Grade, string> = { 1: '高一', 2: '高二', 3: '高三' };
export const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

export interface BatchRecognizedItem {
  id: string;
  checked: boolean;
  questionNo?: string;
  rawImage?: string;
  croppedImage?: string;
  diagramImage?: string;
  origSubjectId: string;
  targetSubjectId: string;
  autoSwitchedFrom?: string;
  stemLatex: string;
  qType: QuestionType;
  kpIds: string[];
  answerKey: string;
  answerManual: boolean;
}

export interface CaptureQueueItem {
  id: string;
  rawImage: string;
  croppedImage: string;
  origSubjectId: string;
  origSubjectName: string;
  grade: Grade;
  status: 'queued' | 'recognizing' | 'ready' | 'error';
  stemLatex?: string;
  qType?: QuestionType;
  kpIds?: string[];
  answerKey?: string;
  questionNo?: string;
  targetSubjectId?: string;
  autoSwitchedFrom?: string;
  batchItems?: BatchRecognizedItem[];
  markStrategy?: PageMarkStrategy;
  singleOnly?: boolean;
  elapsedSec?: string;
  errorMsg?: string;
}

export interface EditMistakeDraft {
  stem: string;
  ans: string;
  qType: QuestionType;
  grade: Grade;
  kpIds: string[];
}

export interface CaptureState {
  step: 'ready' | 'loading' | 'done' | 'batch' | 'saved' | 'error';
  rawImage?: string;
  croppedImage?: string;
  diagramImage?: string;
  draftId?: string;
  activeQueueItemId?: string;
  origSubjectId?: string;
  targetSubjectId?: string;
  isManualEntry?: boolean;
  questionNo?: string;
  stemLatex: string;
  qType: QuestionType;
  kpIds: string[];
  answerKey: string;
  answerManual: boolean;
  isDemo?: boolean;
  errorMsg?: string;
  elapsedSec?: string;
  loadingStage?: string;
  autoSwitchedFrom?: string;
  batchItems?: BatchRecognizedItem[];
  batchMarkStrategy?: PageMarkStrategy;
  editingBatchItemId?: string;
  savedCount?: number;
}

export const appState = {
  loaded: false,
  settings: {
    apiBaseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    apiModel: 'qwen-vl-plus',
    apiKey: '',
    currentSubject: 'math',
    currentGrade: 2 as Grade,
  } as AppSettings,
  subjects: [] as SubjectConfig[],
  knowledgePoints: [] as KnowledgePoint[],
  mistakes: [] as MistakeItem[],
  pendingPapers: [] as PendingPaper[],
  drafts: [] as OfflineDraft[],
  tab: 'dashboard' as TabKey,
  weakRankScope: 'active' as 'active' | 'all',
  graphView: 'logic' as 'logic' | 'chapter',
  collapsedBooks: new Set<string>(),
  paperMode: 'weekly' as PaperMode,
  skipRecentPrint: true,
  includeAnswerSheet: true,
  draftPaperIds: [] as string[],
  draftPaperFallbackRecent: false,
  draftPaperKpCapped: false,
  archivePool: 'pending_papers' as ArchivePool,
  archiveQType: 'all' as 'all' | QuestionType,
  showDoneList: false,
  gradingPaperId: null as string | null,
  gradingWrongIds: new Set<string>(),
  gradingExpandedId: null as string | null,
  captureQueue: [] as CaptureQueueItem[],
  queueWorkerRunning: false,
  capture: {
    step: 'ready',
    stemLatex: '',
    qType: 'solve',
    kpIds: [],
    answerKey: '',
    answerManual: false,
  } as CaptureState,
};

let renderCallback: (() => void) | null = null;

export function registerRenderer(fn: () => void): void {
  renderCallback = fn;
}

export function requestRender(): void {
  renderCallback?.();
}

export function getCurrentSubject(): SubjectConfig {
  return (
    appState.subjects.find((s) => s.id === appState.settings.currentSubject) ??
    appState.subjects[0]
  );
}

export function getSubjectKps(): KnowledgePoint[] {
  return appState.knowledgePoints.filter((k) => k.subject === appState.settings.currentSubject);
}

export function getVisibleKps(): KnowledgePoint[] {
  return getSubjectKps().filter((k) => k.grade <= appState.settings.currentGrade);
}

export function getVisibleMistakes(): MistakeItem[] {
  return appState.mistakes.filter(
    (m) => m.subject === appState.settings.currentSubject && m.grade <= appState.settings.currentGrade
  );
}

export function getSubjectPendingPapers(): PendingPaper[] {
  return appState.pendingPapers.filter(
    (p) => p.subject === appState.settings.currentSubject && p.grade <= appState.settings.currentGrade
  );
}

export function getSubjectDrafts(): OfflineDraft[] {
  return appState.drafts.filter((d) => d.subject === appState.settings.currentSubject);
}

export function getKpById(id: string): KnowledgePoint | undefined {
  return appState.knowledgePoints.find((k) => k.id === id);
}

export function syncKpStatsInMemory(): void {
  appState.knowledgePoints = recomputeKpStats(appState.knowledgePoints, appState.mistakes);
}

export function getHeatMeta(kp: KnowledgePoint) {
  const score = kp.mistakeCount + kp.relapseCount * 2;
  if (score >= 5) {
    return { bg: 'var(--p-danger-soft)', fg: 'var(--p-danger)', dot: 'var(--p-danger)', label: '高频薄弱' };
  }
  if (score >= 2) {
    return { bg: 'var(--p-warn-soft)', fg: 'var(--p-warn)', dot: 'var(--p-warn)', label: '需巩固' };
  }
  if (kp.mistakeCount > 0) {
    return { bg: 'var(--p-accent-soft)', fg: 'var(--p-accent)', dot: 'var(--p-accent)', label: '有错题' };
  }
  return { bg: 'var(--p-ok-soft)', fg: 'var(--p-ok)', dot: 'var(--p-ok)', label: '暂无错题' };
}

export function formatRelativeTime(ts: number): string {
  const diffMin = Math.floor((Date.now() - ts) / 60000);
  if (diffMin < 1) return '刚刚';
  if (diffMin < 60) return `${diffMin}分钟前`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}小时前`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}天前`;
  const d = new Date(ts);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

export function resetCapture(): void {
  appState.capture = {
    step: 'ready',
    stemLatex: '',
    qType: 'solve',
    kpIds: [],
    answerKey: '',
    answerManual: false,
  };
}
