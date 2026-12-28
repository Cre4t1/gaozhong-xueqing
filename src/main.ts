import './styles/main.css';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { getSubjectMeta } from './data/subjectRegistry';
import {
  exportFullBackupZip,
  getMistakeImages,
  getMistakeImagesBatch,
  importFullBackupZip,
  importSubjectPack,
  initAndLoadAll,
  recomputeKpStats,
  removeDraft,
  removeMistake,
  removePendingPaper,
  saveDraft,
  saveMistake,
  savePendingPaper,
  saveSettings,
  sortKnowledgePointsByTextbook,
} from './db/storage';
import {
  getDemoRecognitionResult,
  matchKpsBatchForSubjectWithLLM,
  recognizeMistakesFromPageWithLLM,
  testApiConnection,
  type PageMarkStrategy,
} from './services/llm';
import { buildSmartPaper, isPrintedRecently, pickReplacementQuestion } from './services/paperBuilder';
import { buildPrintableExamHtml, exportExamPdf, shareBackupFile } from './services/printExport';
import {
  PAPER_MODE_PRESETS,
  QUESTION_TYPE_META,
  type AppSettings,
  type Grade,
  type KnowledgePoint,
  type MistakeItem,
  type OfflineDraft,
  type PaperMode,
  type PendingPaper,
  type QuestionType,
  type SubjectConfig,
} from './types/models';
import { openCropModal, openDiagramEditorModal } from './ui/diagramEditor';
import { ICONS } from './ui/icons';
import { compressImageDataUrl } from './utils/imageEnhance';
import { escapeHtml, renderAnswerKey, renderKpFormula, renderMixedLatex } from './utils/latex';
import { sanitizeCssColor, sanitizeImageDataUrl } from './utils/sanitize';
import { lockBodyScroll, unlockBodyScroll } from './utils/scrollLock';

type TabKey = 'dashboard' | 'graph' | 'capture' | 'mistakes';
type ArchivePool = 'pending_papers' | 'new' | 'stubborn' | 'done';

const GRADE_LABELS: Record<Grade, string> = { 1: '高一', 2: '高二', 3: '高三' };
const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

interface BatchRecognizedItem {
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

interface CaptureQueueItem {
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
  elapsedSec?: string;
  errorMsg?: string;
}

interface EditMistakeDraft {
  stem: string;
  ans: string;
  qType: QuestionType;
  grade: Grade;
  kpIds: string[];
}

interface CaptureState {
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

const appState = {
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

const rootEl = document.getElementById('app')!;
let toastTimer: number | undefined;

function getCurrentSubject(): SubjectConfig {
  return (
    appState.subjects.find((s) => s.id === appState.settings.currentSubject) ??
    appState.subjects[0]
  );
}

function getSubjectKps(): KnowledgePoint[] {
  return appState.knowledgePoints.filter((k) => k.subject === appState.settings.currentSubject);
}

function getVisibleKps(): KnowledgePoint[] {
  return getSubjectKps().filter((k) => k.grade <= appState.settings.currentGrade);
}

function getVisibleMistakes(): MistakeItem[] {
  return appState.mistakes.filter(
    (m) => m.subject === appState.settings.currentSubject && m.grade <= appState.settings.currentGrade
  );
}

function getSubjectPendingPapers(): PendingPaper[] {
  return appState.pendingPapers.filter(
    (p) => p.subject === appState.settings.currentSubject && p.grade <= appState.settings.currentGrade
  );
}

function getSubjectDrafts(): OfflineDraft[] {
  return appState.drafts.filter((d) => d.subject === appState.settings.currentSubject);
}

function getKpById(id: string): KnowledgePoint | undefined {
  return appState.knowledgePoints.find((k) => k.id === id);
}

function syncKpStatsInMemory(): void {
  appState.knowledgePoints = recomputeKpStats(appState.knowledgePoints, appState.mistakes);
}

function getHeatMeta(kp: KnowledgePoint) {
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

function formatRelativeTime(ts: number): string {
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

function showToast(msg: string): void {
  let el = document.getElementById('globalToast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'globalToast';
    el.className =
      'fixed top-20 left-1/2 -translate-x-1/2 z-[70] liquid-pill px-4 py-2 rounded-full text-xs font-semibold max-w-[90vw] text-center pointer-events-none transition-opacity';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.opacity = '1';
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    if (el) el.style.opacity = '0';
  }, 2400);
}

// ==================== Modal (Liquid Glass BottomSheet) ====================
function openSheet(title: string, bodyHtml: string, onBind?: (body: HTMLElement) => void): void {
  closeSheet();
  lockBodyScroll();
  const overlay = document.createElement('div');
  overlay.id = 'sheetOverlay';
  overlay.className =
    'fixed inset-0 z-40 bg-black/35 backdrop-blur-sm flex items-end justify-center p-2.5 overscroll-contain';
  overlay.innerHTML = `
    <div id="sheetCard" class="sheet-enter liquid-pill w-full max-w-[460px] max-h-[86vh] rounded-[30px] flex flex-col overflow-hidden">
      <div class="pt-2.5 pb-1 flex justify-center shrink-0">
        <div class="w-10 h-1 rounded-full opacity-25" style="background:var(--p-fg)"></div>
      </div>
      <div class="px-4 pb-2.5 flex items-center justify-between gap-2 shrink-0 border-b" style="border-color:var(--sub-border)">
        <h3 class="text-sm font-bold truncate">${renderMixedLatex(title)}</h3>
        <button id="sheetCloseBtn" class="m3-btn sub-glass text-xs px-3 py-1 rounded-full font-medium shrink-0" style="color:var(--p-muted)">关闭</button>
      </div>
      <div id="sheetBody" class="p-4 overflow-y-auto no-scrollbar overscroll-contain space-y-3 text-xs pb-6" style="-webkit-overflow-scrolling: touch;">${bodyHtml}</div>
    </div>
  `;
  document.body.appendChild(overlay);
  const sheetBody = overlay.querySelector('#sheetBody') as HTMLElement;
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeSheet();
  });
  overlay.addEventListener(
    'touchmove',
    (e) => {
      if (!sheetBody.contains(e.target as Node)) {
        e.preventDefault();
      }
    },
    { passive: false }
  );
  overlay.querySelector('#sheetCloseBtn')?.addEventListener('click', closeSheet);
  if (onBind) {
    onBind(sheetBody);
  }
}

function closeSheet(): void {
  const existing = document.getElementById('sheetOverlay');
  if (existing) {
    existing.remove();
    unlockBodyScroll();
  }
}

interface FastCapturePluginInterface {
  capturePhoto(options?: { maxSide?: number; quality?: number }): Promise<{ dataUrl: string }>;
  pickPhoto(options?: { maxSide?: number; quality?: number }): Promise<{ dataUrl: string }>;
}

const FastCapture = registerPlugin<FastCapturePluginInterface>('FastCapture');

// ==================== Camera / File Helpers ====================
async function pickImageFromDevice(source: 'camera' | 'gallery'): Promise<string | null> {
  if (Capacitor.isNativePlatform()) {
    try {
      const res =
        source === 'camera'
          ? await FastCapture.capturePhoto({ maxSide: 1600, quality: 82 })
          : await FastCapture.pickPhoto({ maxSide: 1600, quality: 82 });
      return res.dataUrl || null;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err ?? '');
      if (msg.toLowerCase().includes('cancel')) return null;
      // Fallback to Capacitor Camera plugin if FastCapture fails
    }

    try {
      const photo = await Camera.getPhoto({
        quality: 82,
        width: 1600,
        height: 1600,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: source === 'camera' ? CameraSource.Camera : CameraSource.Photos,
        correctOrientation: true,
      });
      return photo.dataUrl || null;
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.toLowerCase().includes('cancel')) return null;
      // fall through to file input fallback
    }
  }

  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    if (source === 'camera') input.capture = 'environment';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) {
        resolve(null);
        return;
      }
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const dataUrl = String(reader.result);
          resolve(await compressImageDataUrl(dataUrl, 1600, 0.85));
        } catch {
          resolve(null);
        }
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    };
    input.click();
  });
}

function pickJsonFile(): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return resolve(null);
      resolve(await file.text());
    };
    input.click();
  });
}

function pickZipFile(): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.zip,application/zip';
    input.onchange = () => resolve(input.files?.[0] ?? null);
    input.click();
  });
}

// ==================== Main Shell Rendering ====================
function renderApp(): void {
  if (!appState.loaded) {
    rootEl.innerHTML = `
      <div class="min-h-screen flex items-center justify-center p-6">
        <div class="liquid-glass rounded-[28px] px-8 py-7 text-center space-y-3">
          <div class="w-9 h-9 mx-auto rounded-full border-[3px] spin" style="border-color:var(--p-accent);border-top-color:transparent"></div>
          <div class="text-sm font-bold">正在加载本地知识图谱...</div>
        </div>
      </div>
    `;
    return;
  }

  const subj = getCurrentSubject();
  const grade = appState.settings.currentGrade;
  const subjMeta = getSubjectMeta(subj.id);
  const safeColor = sanitizeCssColor(subj.color, '#2563eb');
  const safeAccent2 = sanitizeCssColor(subj.accent2, '#6366f1');
  const subLabel = subj.isCustom
    ? `${subj.textbookNote.split('·')[0].trim()} · ${GRADE_LABELS[grade]}`
    : subjMeta.gradeSubtitles[grade];

  rootEl.innerHTML = `
    <div class="max-w-[460px] mx-auto min-h-screen flex flex-col relative">
      <!-- 顶部悬浮液态玻璃栏：学科切换 + 年级胶囊 + 设置 -->
      <header class="sticky top-0 z-20 px-3 safe-top pb-2 top-bar-scrim">
        <div class="liquid-bar rounded-[24px] px-3 py-2 flex items-center justify-between gap-2">
          <button id="btnSubjectSwitch" class="m3-btn flex items-center gap-2 min-w-0 text-left">
            <div class="w-9 h-9 rounded-[14px] flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-sm"
                 style="background:linear-gradient(135deg, ${safeColor}, ${safeAccent2})">
              ${escapeHtml(subj.symbol)}
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-1 text-sm font-bold tracking-tight leading-tight">
                <span class="truncate">${escapeHtml(subj.name)}</span>
                <span class="opacity-60 shrink-0">${ICONS.chevronDown}</span>
              </div>
              <div class="text-[11px] truncate mt-0.5" style="color:var(--p-muted)">${escapeHtml(subLabel)}</div>
            </div>
          </button>

          <div class="flex items-center gap-1.5 shrink-0">
            <div class="sub-glass flex items-center p-0.5 rounded-full text-xs">
              ${([1, 2, 3] as Grade[])
                .map(
                  (g) => `
                  <button data-grade="${g}" class="m3-btn px-2 py-1 rounded-full transition-all ${
                    grade === g ? 'font-semibold shadow-sm text-white' : ''
                  }" style="${grade === g ? `background:${safeColor}` : 'color:var(--p-muted)'}">
                    ${GRADE_LABELS[g]}
                  </button>`
                )
                .join('')}
            </div>
            <button id="btnOpenSettings" aria-label="设置" class="m3-btn sub-glass w-8 h-8 rounded-full flex items-center justify-center" style="color:var(--p-fg)">
              ${ICONS.settings}
            </button>
          </div>
        </div>
      </header>

      <!-- 主内容区 -->
      <main id="mainContent" class="flex-1 px-3.5 pt-1 safe-main-pad space-y-3.5"></main>

      <!-- Material 3 Expressive 悬浮液态玻璃胶囊底栏（含底部渐隐遮罩消除穿透干扰） -->
      <div class="fixed left-0 right-0 bottom-0 z-30 pointer-events-none flex justify-center px-3.5 pt-6 bottom-nav-scrim">
        <nav class="liquid-pill w-full max-w-[432px] rounded-full p-1.5 grid grid-cols-4 gap-1 pointer-events-auto select-none">
          ${(
            [
              ['dashboard', '学情', ICONS.dashboard],
              ['graph', '图谱', ICONS.graph],
              ['capture', '拍错题', ICONS.camera],
              ['mistakes', '打印卷', ICONS.print],
            ] as Array<[TabKey, string, string]>
          )
            .map(([key, label, icon]) => {
              const active = appState.tab === key;
              return `
                <button data-tab="${key}" class="m3-btn flex flex-col items-center justify-center py-1.5 rounded-full transition-all gap-0.5"
                        style="${active ? `background:var(--p-accent-soft);color:${safeColor}` : 'color:var(--p-muted)'}">
                  ${icon}
                  <span class="text-xs font-semibold">${label}</span>
                </button>`;
            })
            .join('')}
        </nav>
      </div>
    </div>
  `;

  // Apply subject accent color dynamically
  document.documentElement.style.setProperty('--p-accent', safeColor);
  document.documentElement.style.setProperty('--p-accent-2', safeAccent2);

  // Header bindings
  rootEl.querySelector('#btnSubjectSwitch')?.addEventListener('click', openSubjectDrawer);
  rootEl.querySelector('#btnOpenSettings')?.addEventListener('click', openSettingsSheet);
  rootEl.querySelectorAll('[data-grade]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const g = Number((btn as HTMLElement).dataset.grade) as Grade;
      if (g === appState.settings.currentGrade) return;
      appState.settings = await saveSettings({ currentGrade: g });
      appState.draftPaperIds = [];
      renderApp();
    });
  });
  rootEl.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.tab = (btn as HTMLElement).dataset.tab as TabKey;
      window.scrollTo({ top: 0, behavior: 'auto' });
      renderApp();
    });
  });

  const main = rootEl.querySelector('#mainContent') as HTMLElement;
  if (appState.tab === 'dashboard') renderDashboard(main);
  else if (appState.tab === 'graph') renderGraph(main);
  else if (appState.tab === 'capture') renderCapture(main);
  else renderPaperTab(main);
}

// ==================== Tab 1: 学情诊断首页 ====================
function renderDashboard(container: HTMLElement): void {
  const subj = getCurrentSubject();
  const subjMeta = getSubjectMeta(subj.id);
  const kps = getVisibleKps();
  const mistakes = getVisibleMistakes();
  const rankedKps = recomputeKpStats(kps, mistakes, appState.weakRankScope === 'active');
  const now = Date.now();
  const dueList = mistakes.filter(
    (m) => !m.reviewed && m.nextReviewAt && m.nextReviewAt <= now
  );
  const stubbornKpCount = rankedKps.filter((k) => k.relapseCount >= 2).length;
  const sortedWeak = [...rankedKps]
    .filter((k) => k.mistakeCount > 0)
    .sort((a, b) => b.mistakeCount + b.relapseCount * 2 - (a.mistakeCount + a.relapseCount * 2))
    .slice(0, 5);
  const clearedCount = mistakes.filter((m) => m.reviewed).length;

  container.innerHTML = `
    <!-- 顶部三格客观指标 -->
    <div class="grid grid-cols-3 gap-2.5">
      <div class="liquid-glass rounded-[22px] p-3 text-center">
        <div class="text-xl font-extrabold tabular-nums tracking-tight">${mistakes.filter((m) => !m.reviewed).length}</div>
        <div class="text-xs mt-0.5" style="color:var(--p-muted)">待消灭错题</div>
      </div>
      <div class="liquid-glass rounded-[22px] p-3 text-center">
        <div class="text-xl font-extrabold tabular-nums tracking-tight" style="color:var(--p-danger)">${stubbornKpCount}</div>
        <div class="text-xs mt-0.5" style="color:var(--p-muted)">反复出错点</div>
      </div>
      <div class="liquid-glass rounded-[22px] p-3 text-center">
        <div class="text-xl font-extrabold tabular-nums tracking-tight" style="color:var(--p-ok)">${clearedCount}</div>
        <div class="text-xs mt-0.5" style="color:var(--p-muted)">已纸面消灭</div>
      </div>
    </div>

    ${
      mistakes.length === 0
        ? `
      <section class="liquid-glass rounded-[26px] p-5 text-center space-y-3">
        <div class="w-12 h-12 mx-auto rounded-2xl flex items-center justify-center text-white shadow-md"
             style="background:linear-gradient(135deg, var(--p-accent), var(--p-accent-2))">
          ${ICONS.camera}
        </div>
        <div class="space-y-1">
          <div class="text-sm font-bold">还没有录入错题</div>
          <p class="text-xs leading-relaxed" style="color:var(--p-muted)">
            已内置${escapeHtml(subj.name)}（${escapeHtml(subj.textbookNote)}）全部 ${getSubjectKps().length} 个知识点与解题方法。拍下孩子的第一道错题，这里会自动生成客观薄弱榜。
          </p>
        </div>
        <div class="grid grid-cols-2 gap-2 pt-1 text-xs">
          <button id="emptyGoCapture" class="m3-btn py-2.5 rounded-full text-white font-semibold shadow-sm"
                  style="background:linear-gradient(135deg, var(--p-accent), var(--p-accent-2))">去拍第一题</button>
          <button id="emptyGoGraph" class="m3-btn py-2.5 rounded-full sub-glass font-semibold">先看知识图谱</button>
        </div>
      </section>
    `
        : ''
    }

    <!-- 客观薄弱知识点排行 -->
    <section class="liquid-glass rounded-[26px] p-4 space-y-3">
      <div class="flex items-start justify-between gap-2">
        <div>
          <h2 class="text-sm font-bold tracking-tight">薄弱知识点排行</h2>
          <p class="text-xs mt-0.5" style="color:var(--p-muted)">纯客观统计：拍错次数 + 复发权重×2</p>
        </div>
        <button id="dashToGraph" class="text-xs font-semibold shrink-0" style="color:var(--p-accent)">全图谱 →</button>
      </div>
      <div class="sub-glass rounded-full p-0.5 grid grid-cols-2 gap-0.5 text-[11px]">
        <button id="weakScopeActive" class="m3-btn py-1.5 rounded-full font-semibold transition-all"
                style="${appState.weakRankScope === 'active' ? 'background:var(--p-accent);color:#fff' : 'color:var(--p-muted)'}">
          当前待攻克
        </button>
        <button id="weakScopeAll" class="m3-btn py-1.5 rounded-full font-semibold transition-all"
                style="${appState.weakRankScope === 'all' ? 'background:var(--p-accent);color:#fff' : 'color:var(--p-muted)'}">
          历史累计
        </button>
      </div>
      ${
        sortedWeak.length === 0
          ? `<div class="sub-glass rounded-[18px] p-3.5 text-center text-xs" style="color:var(--p-muted)">${
              appState.weakRankScope === 'active' && mistakes.length > 0
                ? '当前没有待攻克薄弱点，切到「历史累计」可查看已消灭记录'
                : '录入错题后，反复出错的知识点会自动排在最前面'
            }</div>`
          : `<div class="space-y-2">
              ${sortedWeak
                .map((kp, i) => {
                  const hm = getHeatMeta(kp);
                  const score = kp.mistakeCount + kp.relapseCount * 2;
                  const pct = Math.min(100, Math.max(18, score * 12));
                  return `
                    <button data-kp="${escapeHtml(kp.id)}" class="m3-btn sub-glass w-full text-left p-3 rounded-[18px] space-y-2">
                      <div class="flex items-center justify-between gap-2">
                        <span class="text-xs font-semibold truncate">${i + 1}. ${renderMixedLatex(kp.name)}</span>
                        <span class="text-[11px] px-2 py-0.5 rounded-full font-semibold shrink-0" style="background:${hm.bg};color:${hm.fg}">
                          错${kp.mistakeCount}${kp.relapseCount > 0 ? ` · 复发${kp.relapseCount}` : ''}
                        </span>
                      </div>
                      <div class="w-full h-1.5 rounded-full overflow-hidden" style="background:var(--sub-border)">
                        <div class="h-full rounded-full" style="width:${pct}%;background:${hm.dot}"></div>
                      </div>
                    </button>
                  `;
                })
                .join('')}
            </div>`
      }
    </section>

    <!-- 到期纸面复盘提醒 -->
    <section class="liquid-glass rounded-[26px] p-4 space-y-3">
      <div class="flex items-center justify-between gap-2">
        <div>
          <h2 class="text-sm font-bold tracking-tight">到期纸面复盘</h2>
          <p class="text-xs mt-0.5" style="color:var(--p-muted)">隔 3~7 天打成卷子重做检验</p>
        </div>
        <button id="dashToPrint" class="m3-btn text-xs px-3 py-1.5 rounded-full font-semibold shrink-0"
                style="background:var(--p-accent-soft);color:var(--p-accent)">去出卷</button>
      </div>
      ${
        dueList.length === 0
          ? `<div class="sub-glass rounded-[18px] p-3.5 text-center text-xs" style="color:var(--p-muted)">暂无到期复盘题，平时新拍错题将在 3 天后自动提醒</div>`
          : `<div class="space-y-2">
              ${dueList
                .slice(0, 4)
                .map((m) => {
                  const kpName = getKpById(m.kpIds[0])?.name ?? '核心考点';
                  return `
                    <div class="sub-glass rounded-[18px] p-3 space-y-1.5">
                      <div class="flex items-center justify-between gap-2 text-xs">
                        <span class="font-semibold truncate">${escapeHtml(kpName)}</span>
                        <span class="text-[11px] shrink-0 font-medium" style="color:var(--p-warn)">${formatRelativeTime(m.createdAt)}</span>
                      </div>
                      <div class="text-xs line-clamp-2 leading-relaxed" style="color:var(--p-muted)">${renderMixedLatex(m.stemLatex)}</div>
                    </div>
                  `;
                })
                .join('')}
            </div>`
      }
    </section>

    ${
      sortedWeak.length > 0
        ? `
      <!-- 高频出错公式/要点速览 -->
      <section class="liquid-glass rounded-[26px] p-4 space-y-2.5">
        <h2 class="text-sm font-bold tracking-tight">${escapeHtml(subjMeta.formulaQuickTitle)}</h2>
        <div class="space-y-2">
          ${sortedWeak
            .slice(0, 2)
            .map(
              (kp) => `
              <button data-kp="${escapeHtml(kp.id)}" class="m3-btn sub-glass w-full text-left p-3 rounded-[18px] space-y-1.5">
                <div class="text-xs font-medium" style="color:var(--p-muted)">${escapeHtml(kp.name)}</div>
                <div class="overflow-x-auto text-xs">${renderKpFormula(kp.formulas[0] ?? '', subjMeta.formulaFormat, false)}</div>
              </button>`
            )
            .join('')}
        </div>
      </section>`
        : ''
    }
  `;

  container.querySelector('#emptyGoCapture')?.addEventListener('click', () => {
    appState.tab = 'capture';
    renderApp();
  });
  container.querySelector('#emptyGoGraph')?.addEventListener('click', () => {
    appState.tab = 'graph';
    renderApp();
  });
  container.querySelector('#dashToGraph')?.addEventListener('click', () => {
    appState.tab = 'graph';
    renderApp();
  });
  container.querySelector('#weakScopeActive')?.addEventListener('click', () => {
    appState.weakRankScope = 'active';
    renderApp();
  });
  container.querySelector('#weakScopeAll')?.addEventListener('click', () => {
    appState.weakRankScope = 'all';
    renderApp();
  });
  container.querySelector('#dashToPrint')?.addEventListener('click', () => {
    appState.tab = 'mistakes';
    renderApp();
  });
  container.querySelectorAll('[data-toggle-book]').forEach((el) => {
    el.addEventListener('click', () => {
      const book = (el as HTMLElement).dataset.toggleBook!;
      if (appState.collapsedBooks.has(book)) appState.collapsedBooks.delete(book);
      else appState.collapsedBooks.add(book);
      renderApp();
    });
  });
  container.querySelectorAll('[data-kp]').forEach((el) => {
    el.addEventListener('click', () => openKpDetailSheet((el as HTMLElement).dataset.kp!));
  });
}

// ==================== Tab 2: 双视图知识图谱 ====================
function renderGraph(container: HTMLElement): void {
  const subjMeta = getSubjectMeta(appState.settings.currentSubject);
  const kps = getVisibleKps();
  const totalSubjectKps = getSubjectKps().length;
  const hiddenCount = totalSubjectKps - kps.length;

  let listHtml = '';
  if (appState.graphView === 'logic') {
    const groups = new Map<string, KnowledgePoint[]>();
    for (const kp of kps) {
      const list = groups.get(kp.logicTrack) ?? [];
      list.push(kp);
      groups.set(kp.logicTrack, list);
    }
    const orderedTracks = Array.from(groups.entries()).sort(([a], [b]) => {
      const ia = subjMeta.logicTracks.indexOf(a);
      const ib = subjMeta.logicTracks.indexOf(b);
      if (ia >= 0 && ib >= 0) return ia - ib;
      if (ia >= 0) return -1;
      if (ib >= 0) return 1;
      return a.localeCompare(b, 'zh-CN');
    });
    listHtml = orderedTracks
      .map(([track, items]) => {
        items.sort((a, b) => a.logicOrder - b.logicOrder);
        return `
          <section class="liquid-glass rounded-[26px] p-4 space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold" style="color:var(--p-accent)">${escapeHtml(track)}</span>
              <span class="text-[11px]" style="color:var(--p-muted)">${items.length} 节点</span>
            </div>
            <div class="relative pl-4 space-y-2.5 border-l-2 ml-1.5" style="border-color:var(--sub-border)">
              ${items
                .map((kp) => {
                  const hm = getHeatMeta(kp);
                  const prereqs = kp.prereqIds
                    .map((id) => getKpById(id)?.name)
                    .filter(Boolean)
                    .join('、');
                  return `
                    <button data-kp="${escapeHtml(kp.id)}" class="m3-btn sub-glass w-full text-left relative p-3 rounded-[18px]">
                      <span class="w-3 h-3 rounded-full absolute -left-[23px] top-3.5 ring-4 ring-white/40" style="background:${hm.dot}"></span>
                      <div class="flex items-center justify-between gap-2">
                        <span class="text-xs font-bold">${renderMixedLatex(kp.name)}</span>
                        <span class="text-[11px] px-2 py-0.5 rounded-full font-semibold shrink-0" style="background:${hm.bg};color:${hm.fg}">
                          ${kp.mistakeCount > 0 ? `错${kp.mistakeCount}` : '稳'}
                        </span>
                      </div>
                      <div class="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]" style="color:var(--p-muted)">
                        <span class="px-1.5 py-0.5 rounded-full sub-glass font-medium">${GRADE_LABELS[kp.grade]}</span>
                        <span class="truncate">${prereqs ? `前置：${escapeHtml(prereqs)}` : '主线起点'}</span>
                      </div>
                    </button>`;
                })
                .join('')}
            </div>
          </section>`;
      })
      .join('');
  } else {
    const orderedKps = sortKnowledgePointsByTextbook(kps);
    const books = new Map<string, Map<string, KnowledgePoint[]>>();
    for (const kp of orderedKps) {
      let chapMap = books.get(kp.book);
      if (!chapMap) {
        chapMap = new Map();
        books.set(kp.book, chapMap);
      }
      const list = chapMap.get(kp.chapter) ?? [];
      list.push(kp);
      chapMap.set(kp.chapter, list);
    }
    listHtml = Array.from(books.entries())
      .map(([book, chapMap]) => {
        const isCollapsed = appState.collapsedBooks.has(book);
        const bookKpCount = Array.from(chapMap.values()).reduce((sum, arr) => sum + arr.length, 0);
        const chapBlocks = isCollapsed
          ? ''
          : Array.from(chapMap.entries())
              .map(
                ([chap, items]) => `
                <div class="space-y-1.5">
                  <div class="text-[11px] font-semibold px-1" style="color:var(--p-muted)">${escapeHtml(chap)}</div>
                  <div class="space-y-1.5">
                    ${items
                      .map((kp) => {
                        const hm = getHeatMeta(kp);
                        const mCount = kp.solvingMethods?.length ?? kp.methods.length;
                        return `
                          <button data-kp="${escapeHtml(kp.id)}" class="m3-btn sub-glass w-full text-left p-3 rounded-[18px] flex items-center justify-between gap-2">
                            <div class="min-w-0">
                              <div class="text-xs font-bold truncate">${renderMixedLatex(kp.name)}</div>
                              <div class="text-[11px] truncate mt-0.5" style="color:var(--p-muted)">${kp.formulas.length} ${escapeHtml(subjMeta.formulaUnit)} · ${mCount} 套解题招式</div>
                            </div>
                            <span class="text-[11px] px-2 py-0.5 rounded-full font-semibold shrink-0" style="background:${hm.bg};color:${hm.fg}">${hm.label}</span>
                          </button>`;
                      })
                      .join('')}
                  </div>
                </div>`
              )
              .join('');
        return `
          <section class="liquid-glass rounded-[26px] p-4 space-y-3">
            <button data-toggle-book="${escapeHtml(book)}" class="w-full flex items-center justify-between text-left">
              <span class="text-xs font-bold" style="color:var(--p-accent)">${escapeHtml(book)}</span>
              <span class="flex items-center gap-1.5 text-[11px]" style="color:var(--p-muted)">
                <span>${chapMap.size}章 · ${bookKpCount}考点</span>
                <span>${isCollapsed ? '▸' : '▾'}</span>
              </span>
            </button>
            ${isCollapsed ? '' : `<div class="space-y-3">${chapBlocks}</div>`}
          </section>`;
      })
      .join('');
  }

  container.innerHTML = `
    <div class="liquid-glass rounded-full p-1 grid grid-cols-2 gap-1 text-xs">
      <button id="viewLogic" class="m3-btn py-2 rounded-full font-semibold transition-all"
              style="${appState.graphView === 'logic' ? 'background:var(--p-accent);color:#fff' : 'color:var(--p-muted)'}">
        逻辑脉络视图
      </button>
      <button id="viewChapter" class="m3-btn py-2 rounded-full font-semibold transition-all"
              style="${appState.graphView === 'chapter' ? 'background:var(--p-accent);color:#fff' : 'color:var(--p-muted)'}">
        教材章节视图
      </button>
    </div>

    ${listHtml}

    ${
      hiddenCount > 0
        ? `<div class="sub-glass rounded-2xl p-3 text-center text-xs" style="color:var(--p-muted)">
            已按当前年级隐藏 ${hiddenCount} 个后续年级节点（切到高${appState.settings.currentGrade + 1}可查看）
          </div>`
        : ''
    }
  `;

  container.querySelector('#viewLogic')?.addEventListener('click', () => {
    appState.graphView = 'logic';
    renderApp();
  });
  container.querySelector('#viewChapter')?.addEventListener('click', () => {
    appState.graphView = 'chapter';
    renderApp();
  });
  container.querySelectorAll('[data-toggle-book]').forEach((el) => {
    el.addEventListener('click', () => {
      const book = (el as HTMLElement).dataset.toggleBook!;
      if (appState.collapsedBooks.has(book)) appState.collapsedBooks.delete(book);
      else appState.collapsedBooks.add(book);
      renderApp();
    });
  });
  container.querySelectorAll('[data-kp]').forEach((el) => {
    el.addEventListener('click', () => openKpDetailSheet((el as HTMLElement).dataset.kp!));
  });
}

function openKpDetailSheet(kpId: string): void {
  const kp = getKpById(kpId);
  if (!kp) return;
  const subjMeta = getSubjectMeta(kp.subject);
  const hm = getHeatMeta(kp);
  const prereqs = kp.prereqIds.map((id) => getKpById(id)).filter((x): x is KnowledgePoint => Boolean(x));
  const relatedMistakes = appState.mistakes.filter((m) => m.kpIds.includes(kp.id));

  const body = `
    <div class="flex flex-wrap items-center gap-1.5">
      <span class="px-2.5 py-0.5 rounded-full font-semibold" style="background:${hm.bg};color:${hm.fg}">
        ${hm.label}${kp.mistakeCount > 0 ? ` · 错${kp.mistakeCount}次` : ''}
      </span>
      <span class="px-2.5 py-0.5 rounded-full sub-glass" style="color:var(--p-muted)">${escapeHtml(kp.logicTrack)}</span>
      <span class="px-2.5 py-0.5 rounded-full sub-glass" style="color:var(--p-muted)">${GRADE_LABELS[kp.grade]}</span>
    </div>
    <div style="color:var(--p-muted)">教材位置：${escapeHtml(kp.book)} · ${escapeHtml(kp.chapter)}</div>

    <div class="sub-glass p-3 rounded-[18px] leading-relaxed">${renderMixedLatex(kp.concepts)}</div>

    ${
      prereqs.length > 0
        ? `<div class="sub-glass p-3 rounded-[18px] space-y-1.5">
            <div class="font-bold" style="color:var(--p-accent)">前置依赖（此处常错可往上追查）</div>
            <div class="flex flex-wrap gap-1.5">
              ${prereqs
                .map(
                  (p) =>
                    `<button data-jump-kp="${escapeHtml(p.id)}" class="m3-btn px-2.5 py-1 rounded-full sub-glass font-medium underline">${escapeHtml(p.name)} →</button>`
                )
                .join('')}
            </div>
          </div>`
        : ''
    }

    <div class="space-y-1.5">
      <div class="font-bold">${escapeHtml(subjMeta.formulaSectionTitle)}</div>
      ${kp.formulas.map((f) => `<div class="sub-glass p-3 rounded-[16px] overflow-x-auto">${renderKpFormula(f, subjMeta.formulaFormat, true)}</div>`).join('')}
    </div>

    <div class="space-y-2">
      <div class="font-bold flex items-center justify-between">
        <span>解题方法与破题招式</span>
        <span class="text-[11px] font-medium" style="color:var(--p-muted)">${kp.solvingMethods?.length ?? kp.methods.length} 套</span>
      </div>
      ${
        kp.solvingMethods && kp.solvingMethods.length > 0
          ? `<div class="space-y-2.5">
              ${kp.solvingMethods
                .map(
                  (sm, idx) => `
                  <div class="sub-glass rounded-[18px] p-3 space-y-2">
                    <div class="flex items-center gap-1.5">
                      <span class="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0" style="background:linear-gradient(135deg, var(--p-accent), var(--p-accent-2))">${idx + 1}</span>
                      <span class="text-xs font-bold">${renderMixedLatex(sm.title)}</span>
                    </div>
                    <div class="px-2.5 py-1.5 rounded-xl text-[11px] leading-relaxed" style="background:var(--p-accent-soft);color:var(--p-accent)">
                      <strong>审题信号：</strong>${renderMixedLatex(sm.trigger)}
                    </div>
                    <ol class="space-y-1 pl-4 list-decimal text-xs leading-relaxed">
                      ${sm.steps.map((st) => `<li>${renderMixedLatex(st)}</li>`).join('')}
                    </ol>
                  </div>`
                )
                .join('')}
            </div>`
          : `<ul class="space-y-1.5 list-disc pl-4 leading-relaxed">
              ${kp.methods.map((m) => `<li>${renderMixedLatex(m)}</li>`).join('')}
            </ul>`
      }
    </div>

    <div class="p-3 rounded-[18px] space-y-1" style="background:var(--p-warn-soft);color:var(--p-warn)">
      <div class="font-bold">高频易错提醒</div>
      <div class="leading-relaxed">${renderMixedLatex(kp.pitfalls)}</div>
    </div>

    ${
      relatedMistakes.length > 0
        ? `<div class="space-y-1.5 pt-1">
            <div class="font-bold">关联错题（${relatedMistakes.length} 题）</div>
            ${relatedMistakes
              .map(
                (m) => `
                <button data-open-mistake="${escapeHtml(m.id)}" class="m3-btn sub-glass w-full text-left p-2.5 rounded-[16px] space-y-1">
                  <div class="flex justify-between text-[11px]">
                    <span class="font-semibold" style="color:var(--p-accent)">${QUESTION_TYPE_META[m.qType].label}</span>
                    <span style="color:${m.reviewed ? 'var(--p-ok)' : 'var(--p-muted)'}">${m.reviewed ? '已消灭' : formatRelativeTime(m.createdAt)}</span>
                  </div>
                  <div class="line-clamp-2 text-xs">${renderMixedLatex(m.stemLatex)}</div>
                </button>`
              )
              .join('')}
          </div>`
        : ''
    }
  `;

  openSheet(kp.name, body, (el) => {
    el.querySelectorAll('[data-jump-kp]').forEach((btn) => {
      btn.addEventListener('click', () => openKpDetailSheet((btn as HTMLElement).dataset.jumpKp!));
    });
    el.querySelectorAll('[data-open-mistake]').forEach((btn) => {
      btn.addEventListener('click', () => openEditMistakeSheet((btn as HTMLElement).dataset.openMistake!));
    });
  });
}

// ==================== Tab 3: 拍错题 & AI 定考点 ====================
function renderCapture(container: HTMLElement): void {
  const c = appState.capture;
  const subj = getCurrentSubject();
  const gradeLabel = GRADE_LABELS[appState.settings.currentGrade];
  const drafts = getSubjectDrafts();
  const hasApiKey = Boolean(appState.settings.apiKey.trim());

  const draftsBar =
    drafts.length > 0 && c.step === 'ready'
      ? `
      <section class="liquid-glass rounded-[22px] p-3 space-y-2" style="border-color:var(--p-warn)">
        <div class="flex items-center justify-between text-xs">
          <span class="font-bold" style="color:var(--p-warn)">待重试的离线草稿（${drafts.length}）</span>
          <span class="text-[11px]" style="color:var(--p-muted)">有网后点重试即可</span>
        </div>
        <div class="space-y-1.5">
          ${drafts
            .map(
              (d) => `
              <div class="sub-glass rounded-[14px] p-2 flex items-center gap-2">
                <img src="${sanitizeImageDataUrl(d.rawImageDataUrl) ?? ''}" class="w-11 h-11 rounded-lg object-cover border border-white/60 shrink-0" />
                <div class="min-w-0 flex-1">
                  <div class="text-xs font-semibold truncate">${GRADE_LABELS[d.grade]} · ${formatRelativeTime(d.createdAt)}</div>
                  <div class="text-[11px] truncate" style="color:var(--p-muted)">${escapeHtml(d.lastError || '待联网识别')}</div>
                </div>
                <button data-retry-draft="${escapeHtml(d.id)}" class="m3-btn text-[11px] px-2.5 py-1 rounded-full text-white font-semibold shrink-0" style="background:var(--p-accent)">重试</button>
                <button data-del-draft="${escapeHtml(d.id)}" class="m3-btn text-[11px] p-1.5 rounded-full sub-glass shrink-0" style="color:var(--p-muted)">${ICONS.trash}</button>
              </div>`
            )
            .join('')}
        </div>
      </section>`
      : '';

  if (c.step === 'loading') {
    const safeThumb = sanitizeImageDataUrl(c.croppedImage ?? c.rawImage);
    container.innerHTML = `
      <section class="liquid-glass rounded-[28px] p-6 text-center space-y-3.5">
        ${safeThumb ? `<img src="${safeThumb}" class="w-full max-h-36 object-contain rounded-2xl bg-white/80 border border-white/90 mx-auto" />` : ''}
        <div class="w-9 h-9 mx-auto rounded-full border-[3px] spin" style="border-color:var(--p-accent);border-top-color:transparent"></div>
        <div class="text-sm font-bold">${escapeHtml(c.loadingStage || '多模态大模型识别中...')}</div>
        <div class="text-xs space-y-1" style="color:var(--p-muted)">
          <div>1. 有红/蓝批改痕迹时优先挑出错题，忽略手写草稿</div>
          <div>2. 自动判定所属学科，并批量匹配本地标准知识点</div>
          <div>3. 顺带生成核对用参考答案</div>
        </div>
      </section>
    `;
    return;
  }

  if (c.step === 'saved') {
    const savedN = c.savedCount ?? 1;
    container.innerHTML = `
      <section class="liquid-glass rounded-[28px] p-7 text-center space-y-4">
        <div class="w-12 h-12 mx-auto rounded-full flex items-center justify-center text-white shadow-md" style="background:var(--p-ok)">
          ${ICONS.check}
        </div>
        <div class="space-y-1">
          <div class="text-base font-bold">${savedN > 1 ? `已存入 ${savedN} 道错题到「新拍待打」池` : '已存入「新拍待打」池'}</div>
          <p class="text-xs" style="color:var(--p-muted)">薄弱知识点统计已自动更新，可继续拍照录入。</p>
        </div>
        <div class="grid grid-cols-2 gap-2.5 text-xs pt-1">
          <button id="btnContinueCap" class="m3-btn py-3 rounded-full text-white font-bold shadow-md"
                  style="background:linear-gradient(135deg, var(--p-accent), var(--p-accent-2))">继续拍错题</button>
          <button id="btnGoPaper" class="m3-btn py-3 rounded-full sub-glass font-semibold">去出卷打印</button>
        </div>
      </section>
    `;
    container.querySelector('#btnContinueCap')?.addEventListener('click', () => {
      resetCapture();
      renderApp();
    });
    container.querySelector('#btnGoPaper')?.addEventListener('click', () => {
      resetCapture();
      appState.tab = 'mistakes';
      renderApp();
    });
    return;
  }

  if (c.step === 'error') {
    const safeCrop = sanitizeImageDataUrl(c.croppedImage);
    container.innerHTML = `
      <section class="liquid-glass rounded-[28px] p-5 space-y-3.5">
        <div class="flex items-center justify-between gap-2">
          <div class="text-sm font-bold" style="color:var(--p-danger)">识别暂未成功</div>
          <button id="btnErrBack" class="text-xs font-medium" style="color:var(--p-muted)">返回重拍</button>
        </div>
        <div class="p-3 rounded-[18px] text-xs leading-relaxed" style="background:var(--p-danger-soft);color:var(--p-danger)">
          ${escapeHtml(c.errorMsg || '请求失败')}
        </div>
        ${safeCrop ? `<img src="${safeCrop}" class="w-full max-h-48 object-contain rounded-2xl bg-white/80 border border-white" />` : ''}
        <div class="grid grid-cols-2 gap-2 text-xs">
          <button id="btnErrRetry" class="m3-btn py-2.5 rounded-full text-white font-semibold" style="background:var(--p-accent)">重试识别</button>
          <button id="btnErrRetake" class="m3-btn py-2.5 rounded-full sub-glass font-semibold">返回重拍</button>
          <button id="btnErrDraft" class="m3-btn py-2.5 rounded-full sub-glass font-semibold">存为离线草稿</button>
          <button id="btnErrManual" class="m3-btn py-2.5 rounded-full sub-glass font-semibold" style="color:var(--p-accent)">手动录题/粘贴</button>
        </div>
        ${
          c.rawImage
            ? `<button id="btnErrCropRetry" class="m3-btn w-full py-2 rounded-full sub-glass text-xs font-semibold" style="color:var(--p-accent)">
                框选单题重试
              </button>`
            : ''
        }
        <button id="btnErrSettings" class="m3-btn w-full py-2 rounded-full sub-glass text-xs font-medium" style="color:var(--p-muted)">
          检查大模型 API 设置
        </button>
      </section>
    `;
    const handleRetakeFromError = () => {
      resetCapture();
      renderApp();
    };
    container.querySelector('#btnErrBack')?.addEventListener('click', handleRetakeFromError);
    container.querySelector('#btnErrRetake')?.addEventListener('click', handleRetakeFromError);
    container.querySelector('#btnErrCropRetry')?.addEventListener('click', () => {
      if (!c.rawImage) return;
      openCropModal({
        imageDataUrl: c.rawImage,
        title: '框选单道错题重试',
        subtitle: '拖动四个角圆点，只框住要识别的那 1 道题',
        confirmText: '识别这 1 题',
        defaultFull: false,
        onConfirm: (cropped) => {
          appState.capture.croppedImage = cropped;
          void runRecognition(cropped, { singleOnly: true });
        },
      });
    });
    container.querySelector('#btnErrRetry')?.addEventListener('click', () => {
      if (c.croppedImage) void runRecognition(c.croppedImage, { singleOnly: false });
    });
    container.querySelector('#btnErrDraft')?.addEventListener('click', async () => {
      const img = c.croppedImage ?? c.rawImage;
      if (img) {
        const draft: OfflineDraft = {
          id: `draft_${Date.now()}`,
          subject: appState.settings.currentSubject,
          grade: appState.settings.currentGrade,
          rawImageDataUrl: img,
          createdAt: Date.now(),
          lastError: c.errorMsg,
        };
        await saveDraft(draft);
        appState.drafts.unshift(draft);
        showToast('已暂存为离线草稿，有网后再重试');
      }
      resetCapture();
      renderApp();
    });
    container.querySelector('#btnErrManual')?.addEventListener('click', () => {
      appState.capture = {
        ...appState.capture,
        step: 'done',
        isManualEntry: true,
        origSubjectId: appState.settings.currentSubject,
        targetSubjectId: appState.settings.currentSubject,
        answerManual: true,
        isDemo: false,
      };
      renderApp();
    });
    container.querySelector('#btnErrSettings')?.addEventListener('click', openSettingsSheet);
    return;
  }

  if (c.step === 'batch') {
    const items = c.batchItems ?? [];
    const checkedCount = items.filter((it) => it.checked).length;
    const origSubjId = c.origSubjectId ?? appState.settings.currentSubject;
    const origSubjName =
      appState.subjects.find((s) => s.id === origSubjId)?.name ?? subj.name;
    const crossSubjIds = Array.from(
      new Set(
        items
          .filter((it) => it.checked && it.targetSubjectId !== appState.settings.currentSubject)
          .map((it) => it.targetSubjectId)
      )
    );
    const crossSubjNames = crossSubjIds
      .map((id) => appState.subjects.find((s) => s.id === id)?.name ?? id)
      .join('、');
    const canSupplementCrop = Boolean(c.rawImage ?? c.croppedImage);
    const strategyHint =
      c.batchMarkStrategy === 'marked_only'
        ? '已按卷面红/蓝笔批改痕迹挑出错题；核对题号无误后直接一键入库'
        : '已提取画面中全部完整题目；取消勾选不需要的题后一键入库';

    container.innerHTML = `
      <section class="liquid-glass rounded-[28px] p-4 space-y-3.5">
        <div class="flex items-center justify-between">
          <span class="text-sm font-bold" style="color:var(--p-ok)">识别到 ${items.length} 道错题${c.elapsedSec ? ` · ${escapeHtml(c.elapsedSec)}s` : ''}</span>
          <button id="btnBatchCancel" class="text-xs font-medium" style="color:var(--p-muted)">${c.activeQueueItemId ? '返回队列' : '取消/重拍'}</button>
        </div>

        <div class="p-2.5 rounded-2xl text-[11px] leading-relaxed" style="background:var(--p-accent-soft);color:var(--p-accent)">
          ${escapeHtml(strategyHint)}
        </div>

        ${
          crossSubjIds.length > 0
            ? `<div id="batchCrossBanner" class="p-2.5 rounded-2xl text-[11px] font-medium flex items-center justify-between gap-2" style="background:var(--p-warn-soft);color:var(--p-warn)">
                <span>识别到跨学科题目（${escapeHtml(crossSubjNames)}），确认入库时按各题学科归档</span>
                <button id="btnBatchRevertAll" class="px-2 py-0.5 rounded-full bg-white/85 font-semibold shrink-0" style="color:var(--p-fg)">全部改回${escapeHtml(origSubjName)}</button>
              </div>`
            : ''
        }

        <div class="space-y-2.5">
          ${items
            .map((it, idx) => {
              const itemSubj =
                appState.subjects.find((s) => s.id === it.targetSubjectId) ?? subj;
              const isItemCross = it.targetSubjectId !== appState.settings.currentSubject;
              const qLabel = it.questionNo ? `第${it.questionNo}题` : `#${idx + 1}`;
              const kpTags = it.kpIds
                .map((id) => getKpById(id)?.name)
                .filter((n): n is string => Boolean(n));
              return `
                <div data-batch-card="${escapeHtml(it.id)}" class="sub-glass rounded-[20px] p-3 space-y-2 transition-opacity" style="${it.checked ? '' : 'opacity:0.52'}">
                  <div class="flex items-start gap-2.5">
                    <button data-batch-toggle="${escapeHtml(it.id)}" aria-label="勾选此题" class="m3-btn w-6 h-6 mt-0.5 rounded-full border flex items-center justify-center text-xs font-bold shrink-0"
                            style="${it.checked ? 'background:var(--p-accent);border-color:var(--p-accent);color:#fff' : 'background:#fff;border-color:var(--sub-border);color:transparent'}">✓</button>
                    <div class="min-w-0 flex-1 space-y-1.5">
                      <div class="flex items-center justify-between gap-2">
                        <div class="flex flex-wrap items-center gap-1 min-w-0">
                          <span class="text-[11px] px-2 py-0.5 rounded-full font-bold shrink-0" style="background:var(--p-accent-soft);color:var(--p-accent)">${escapeHtml(qLabel)}</span>
                          <span class="text-[11px] px-2 py-0.5 rounded-full bg-white/75 font-semibold shrink-0">${QUESTION_TYPE_META[it.qType].shortLabel}</span>
                          ${
                            isItemCross
                              ? `<span class="text-[11px] px-2 py-0.5 rounded-full font-semibold shrink-0" style="background:var(--p-warn-soft);color:var(--p-warn)">${escapeHtml(itemSubj.short)}</span>`
                              : ''
                          }
                        </div>
                        <button data-batch-edit="${escapeHtml(it.id)}" class="m3-btn text-[11px] px-2.5 py-0.5 rounded-full bg-white/85 font-semibold shrink-0" style="color:var(--p-accent)">编辑/配图</button>
                      </div>
                      <div class="text-xs leading-relaxed line-clamp-2">${renderMixedLatex(it.stemLatex)}</div>
                      <div class="flex flex-wrap items-center gap-1">
                        ${
                          kpTags.length > 0
                            ? kpTags
                                .map(
                                  (name) =>
                                    `<span class="text-[10px] px-2 py-0.5 rounded-full font-semibold" style="background:var(--p-danger-soft);color:var(--p-danger)">${escapeHtml(name)}</span>`
                                )
                                .join('')
                            : `<span class="text-[10px]" style="color:var(--p-muted)">待关联知识点</span>`
                        }
                        ${
                          it.diagramImage
                            ? `<span class="text-[10px] px-2 py-0.5 rounded-full font-semibold" style="background:var(--p-ok-soft);color:var(--p-ok)">已配图</span>`
                            : ''
                        }
                      </div>
                    </div>
                  </div>
                </div>`;
            })
            .join('')}
        </div>

        ${
          canSupplementCrop
            ? `<button id="btnBatchSupplement" class="m3-btn sub-glass w-full py-2.5 rounded-full text-xs font-semibold" style="color:var(--p-accent)">
                有漏题？从这张原图补框 1 题
              </button>`
            : ''
        }

        <button id="btnBatchSaveAll" class="m3-btn w-full py-3 rounded-full text-white text-xs font-bold shadow-md disabled:opacity-50"
                ${checkedCount === 0 ? 'disabled' : ''}
                style="background:linear-gradient(135deg, var(--p-accent), var(--p-accent-2))">
          一键全部入库（已选 ${checkedCount} 题）
        </button>
      </section>
    `;

    const saveBtn = container.querySelector('#btnBatchSaveAll') as HTMLButtonElement;
    container.querySelector('#btnBatchCancel')?.addEventListener('click', () => {
      resetCapture();
      renderApp();
    });
    container.querySelector('#btnBatchRevertAll')?.addEventListener('click', () => {
      const revertKps = appState.knowledgePoints.filter(
        (k) => k.subject === origSubjId && k.grade <= appState.settings.currentGrade
      );
      const fallbackKp = revertKps[0]?.id ? [revertKps[0].id] : [];
      for (const it of items) {
        if (it.targetSubjectId !== origSubjId) {
          it.targetSubjectId = origSubjId;
          it.autoSwitchedFrom = undefined;
          it.kpIds = [...fallbackKp];
        }
      }
      showToast(`已全部改回「${origSubjName}」，可点编辑调整知识点`);
      renderApp();
    });
    container.querySelectorAll('[data-batch-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const b = btn as HTMLElement;
        const id = b.dataset.batchToggle!;
        const it = items.find((x) => x.id === id);
        if (!it) return;
        it.checked = !it.checked;
        b.style.background = it.checked ? 'var(--p-accent)' : '#fff';
        b.style.borderColor = it.checked ? 'var(--p-accent)' : 'var(--sub-border)';
        b.style.color = it.checked ? '#fff' : 'transparent';
        const card = container.querySelector(`[data-batch-card="${CSS.escape(id)}"]`) as HTMLElement | null;
        if (card) card.style.opacity = it.checked ? '' : '0.52';
        const newCount = items.filter((x) => x.checked).length;
        saveBtn.disabled = newCount === 0;
        saveBtn.textContent = `一键全部入库（已选 ${newCount} 题）`;
      });
    });
    container.querySelectorAll('[data-batch-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = (btn as HTMLElement).dataset.batchEdit!;
        const it = items.find((x) => x.id === id);
        if (!it) return;
        appState.capture = {
          ...appState.capture,
          step: 'done',
          editingBatchItemId: it.id,
          questionNo: it.questionNo,
          origSubjectId: it.origSubjectId,
          targetSubjectId: it.targetSubjectId,
          autoSwitchedFrom: it.autoSwitchedFrom,
          stemLatex: it.stemLatex,
          qType: it.qType,
          kpIds: [...it.kpIds],
          answerKey: it.answerKey,
          answerManual: it.answerManual,
          diagramImage: it.diagramImage,
          isManualEntry: false,
          isDemo: false,
        };
        renderApp();
      });
    });
    container.querySelector('#btnBatchSupplement')?.addEventListener('click', () => {
      const src = c.rawImage ?? c.croppedImage;
      if (!src) return;
      openCropModal({
        imageDataUrl: src,
        title: '框选漏掉的那 1 道题',
        subtitle: '拖动四个角圆点，只框住漏掉的那 1 道题',
        confirmText: '识别这 1 题',
        defaultFull: false,
        onConfirm: (cropped) => {
          void runSupplementCropRecognition(cropped, 'batch');
        },
      });
    });
    saveBtn?.addEventListener('click', async () => {
      const selected = items.filter((it) => it.checked && it.stemLatex.trim().length > 0);
      if (selected.length === 0) {
        showToast('请至少勾选 1 道有效题目');
        return;
      }
      saveBtn.disabled = true;
      saveBtn.textContent = '正在入库...';
      const now = Date.now();
      for (let i = 0; i < selected.length; i++) {
        const it = selected[i];
        const saveSubjId = it.targetSubjectId || appState.settings.currentSubject;
        const saveSubjKps = appState.knowledgePoints.filter(
          (k) => k.subject === saveSubjId && k.grade <= appState.settings.currentGrade
        );
        const safeRaw = sanitizeImageDataUrl(it.croppedImage ?? it.rawImage ?? c.croppedImage ?? c.rawImage);
        const safeDiag = sanitizeImageDataUrl(it.diagramImage);
        const mistake: MistakeItem = {
          id: `m_${now}_${i}_${Math.random().toString(36).slice(2, 6)}`,
          subject: saveSubjId,
          grade: appState.settings.currentGrade,
          qType: it.qType,
          stemLatex: it.stemLatex.trim(),
          kpIds:
            it.kpIds.length > 0
              ? [...it.kpIds]
              : [saveSubjKps[0]?.id ?? ''].filter(Boolean),
          answerKey: it.answerKey.trim() || '（待补充答案）',
          answerSource: it.answerManual ? 'manual' : 'ai',
          relapseCount: 0,
          reviewed: false,
          hasRawImage: Boolean(safeRaw),
          hasDiagramImage: Boolean(safeDiag),
          nextReviewAt: now + THREE_DAYS_MS,
          createdAt: now + i,
        };
        const stored = await saveMistake(mistake, {
          rawImageDataUrl: safeRaw ?? null,
          diagramImageDataUrl: safeDiag ?? null,
        });
        appState.mistakes.unshift(stored);
      }

      const distinctTargetIds = Array.from(new Set(selected.map((it) => it.targetSubjectId)));
      if (
        distinctTargetIds.length === 1 &&
        distinctTargetIds[0] !== appState.settings.currentSubject
      ) {
        appState.settings = await saveSettings({ currentSubject: distinctTargetIds[0] });
        appState.collapsedBooks.clear();
        appState.draftPaperIds = [];
      }

      if (c.draftId) {
        await removeDraft(c.draftId);
        appState.drafts = appState.drafts.filter((d) => d.id !== c.draftId);
      }
      if (c.activeQueueItemId) {
        appState.captureQueue = appState.captureQueue.filter(
          (q) => q.id !== c.activeQueueItemId
        );
      }
      syncKpStatsInMemory();
      appState.draftPaperIds = [];

      const nextReady = appState.captureQueue.find((q) => q.status === 'ready');
      if (nextReady) {
        openQueueItemForReview(nextReady.id);
        showToast(`已入库 ${selected.length} 题！已打开队列下一项`);
      } else {
        resetCapture();
        appState.capture.step = 'saved';
        appState.capture.savedCount = selected.length;
        showToast(`已存入 ${selected.length} 道错题并更新薄弱统计`);
      }
      renderApp();
    });
    return;
  }

  if (c.step === 'done') {
    const isEditingBatch = Boolean(c.editingBatchItemId);
    const canSingleSupplement =
      !isEditingBatch &&
      !c.isManualEntry &&
      !c.isDemo &&
      Boolean(c.rawImage ?? c.croppedImage);
    const targetSubjId = c.targetSubjectId ?? appState.settings.currentSubject;
    const targetSubj =
      appState.subjects.find((s) => s.id === targetSubjId) ?? subj;
    const origSubjName =
      appState.subjects.find((s) => s.id === c.origSubjectId)?.name ?? subj.name;
    const isCrossSubject = targetSubj.id !== appState.settings.currentSubject;
    const selectedKpChips = c.kpIds
      .map((id) => getKpById(id))
      .filter((k): k is KnowledgePoint => Boolean(k));
    const safeDiag = sanitizeImageDataUrl(c.diagramImage);
    const headerTitle = isEditingBatch
      ? `编辑题目${c.questionNo ? ` · 第${c.questionNo}题` : ''}`
      : c.isDemo
      ? '模拟识别体验'
      : c.isManualEntry
      ? '手动录题 / 粘贴文字'
      : `识别完成 · ${c.elapsedSec ?? ''}s`;

    container.innerHTML = `
      <section class="liquid-glass rounded-[28px] p-4 space-y-3.5">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-1.5">
            <span class="text-sm font-bold" style="color:${c.isManualEntry || isEditingBatch ? 'var(--p-accent)' : 'var(--p-ok)'}">${escapeHtml(headerTitle)}</span>
          </div>
          <button id="btnRecap" class="text-xs font-medium" style="color:var(--p-muted)">${isEditingBatch ? '返回清单' : c.activeQueueItemId ? '返回队列' : '取消/重拍'}</button>
        </div>

        ${
          isCrossSubject
            ? `<div class="p-2.5 rounded-2xl text-[11px] font-medium flex items-center justify-between gap-2" style="background:var(--p-accent-soft);color:var(--p-accent)">
                <span>识别为「${escapeHtml(targetSubj.name)}」，确认入库后将归入该学科</span>
                <button id="btnRevertSubject" class="px-2 py-0.5 rounded-full bg-white/80 font-semibold shrink-0">改回${escapeHtml(origSubjName)}</button>
              </div>`
            : ''
        }

        ${
          c.isDemo
            ? `<div class="p-2.5 rounded-2xl text-[11px]" style="background:var(--p-warn-soft);color:var(--p-warn)">
                当前为未配置 API Key 的演示样例，可在右上角设置填入 Key 启用真实拍题识别，或点下方「粘贴文字/手动录题」。
              </div>`
            : ''
        }

        <!-- 题干排版预览 + 默认折叠的微调编辑框 -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between text-xs" style="color:var(--p-muted)">
            <span>${c.isManualEntry ? '粘贴或输入题干（公式用 $...$ 包裹）' : '去手写 · 印刷体题干'}</span>
            <button id="btnToggleStemEdit" type="button" class="font-semibold" style="color:var(--p-accent)">${c.isManualEntry || !c.stemLatex.trim() ? '收起编辑' : '微调文字'}</button>
          </div>
          <div id="capStemPreview" class="sub-glass p-3 rounded-[16px] text-xs bg-white/75 math-prose overflow-x-auto">${c.stemLatex ? renderMixedLatex(c.stemLatex) : '<span style="color:var(--p-muted)">实时排版预览区</span>'}</div>
          <textarea id="capStemInput" rows="4" placeholder="直接粘贴老师发的文字题干，或输入题目内容…" class="${c.isManualEntry || !c.stemLatex.trim() ? '' : 'hidden '}sub-glass w-full p-3 rounded-[16px] text-xs leading-relaxed font-mono focus:outline-none">${escapeHtml(c.stemLatex)}</textarea>
        </div>

        <!-- 题型选择 -->
        <div class="space-y-1.5">
          <div class="text-xs" style="color:var(--p-muted)">${c.isManualEntry ? '选择题型' : '自动识别题型（点击可调整）'}</div>
          <div class="grid grid-cols-4 gap-1.5 text-xs">
            ${(['choice', 'fill', 'judge', 'solve'] as QuestionType[])
              .map(
                (qt) => `
                <button data-cap-qtype="${qt}" class="m3-btn py-1.5 rounded-full font-semibold transition-all ${
                  c.qType === qt ? 'text-white shadow-sm' : 'sub-glass'
                }" style="${c.qType === qt ? 'background:var(--p-accent)' : 'color:var(--p-muted)'}">
                  ${QUESTION_TYPE_META[qt].shortLabel}
                </button>`
              )
              .join('')}
          </div>
        </div>

        <!-- 知识点标签 -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between text-xs">
            <span style="color:var(--p-muted)">映射的本地知识点（${escapeHtml(targetSubj.name)}）</span>
            <button id="btnPickCapKps" class="font-semibold" style="color:var(--p-accent)">调整标签</button>
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${
              selectedKpChips.length > 0
                ? selectedKpChips
                    .map(
                      (kp) =>
                        `<span class="text-xs px-2.5 py-1 rounded-full font-semibold" style="background:var(--p-danger-soft);color:var(--p-danger)">${escapeHtml(kp.name)}</span>`
                    )
                    .join('')
                : `<span class="text-xs" style="color:var(--p-muted)">未关联知识点，请点右侧调整</span>`
            }
          </div>
        </div>

        <!-- 核对用参考答案（多行公式渲染 + 可展开多行编辑） -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between text-xs gap-2">
            <span style="color:var(--p-muted)">核对用参考答案</span>
            <div class="flex items-center gap-1.5 shrink-0">
              <span id="capAnsBadge" class="px-2 py-0.5 rounded-full text-[11px] font-semibold"
                    style="${c.answerManual ? 'background:var(--p-ok-soft);color:var(--p-ok)' : 'background:var(--p-accent-soft);color:var(--p-accent)'}">
                ${c.answerManual ? '标准答案' : 'AI参考'}
              </span>
              <button id="btnToggleAnsEdit" type="button" class="font-semibold" style="color:var(--p-accent)">${c.isManualEntry || !c.answerKey.trim() ? '收起' : '修改'}</button>
            </div>
          </div>
          <div id="capAnsPreview" class="sub-glass p-3 rounded-[16px] text-xs bg-white/75 math-prose overflow-x-auto cursor-pointer">${c.answerKey ? renderAnswerKey(c.answerKey) : '<span style="color:var(--p-muted)">暂无答案，点击填写答案或关键得分步</span>'}</div>
          <textarea id="capAnsInput" rows="4" class="${c.isManualEntry || !c.answerKey.trim() ? '' : 'hidden '}sub-glass w-full p-3 rounded-[16px] text-xs leading-relaxed font-mono focus:outline-none" placeholder="支持按小问分组：&#10;【答案】最终结果&#10;【思路】1~2句关键思路">${escapeHtml(c.answerKey)}</textarea>
        </div>

        <!-- 配图离线扫描漂白 + 白色画笔 -->
        <div class="sub-glass p-3 rounded-[18px] space-y-2">
          <div class="flex items-center justify-between text-xs">
            <span class="font-semibold">配图处理（几何图/图像题可选）</span>
            <div class="flex items-center gap-2">
              <button id="btnAddDiagram" class="font-semibold" style="color:var(--p-accent)">
                ${safeDiag ? '重新编辑' : '框选漂白配图'}
              </button>
              ${
                safeDiag
                  ? `<button id="btnClearDiagram" class="font-medium" style="color:var(--p-muted)">清除</button>`
                  : ''
              }
            </div>
          </div>
          ${
            safeDiag
              ? `<img src="${safeDiag}" class="w-full max-h-36 object-contain rounded-xl bg-white border border-slate-200 p-1" />`
              : `<div class="text-[11px]" style="color:var(--p-muted)">纯文字/公式题无需配图，打印时直接用高清矢量公式重排。</div>`
          }
        </div>

        <button id="btnSaveMistake" class="m3-btn w-full py-3 rounded-full text-white text-xs font-bold shadow-md"
                style="background:linear-gradient(135deg, var(--p-accent), var(--p-accent-2))">
          ${
            isEditingBatch
              ? '保存并返回清单'
              : isCrossSubject
              ? `确认存入「${escapeHtml(targetSubj.name)}」待打池`
              : '确认存入「新拍待打」池'
          }
        </button>
        ${
          canSingleSupplement
            ? `<button id="btnSingleSupplement" class="m3-btn sub-glass w-full py-2 rounded-full text-xs font-semibold" style="color:var(--p-accent)">
                这张图还有漏题？从原图补框 1 题
              </button>`
            : ''
        }
      </section>
    `;

    container.querySelector('#btnRecap')?.addEventListener('click', () => {
      if (isEditingBatch) {
        c.editingBatchItemId = undefined;
        c.step = 'batch';
      } else {
        resetCapture();
      }
      renderApp();
    });
    container.querySelector('#btnRevertSubject')?.addEventListener('click', () => {
      const revertId = c.origSubjectId ?? appState.settings.currentSubject;
      c.targetSubjectId = revertId;
      c.autoSwitchedFrom = undefined;
      const revertKps = appState.knowledgePoints.filter(
        (k) => k.subject === revertId && k.grade <= appState.settings.currentGrade
      );
      c.kpIds = revertKps[0]?.id ? [revertKps[0].id] : [];
      showToast(`已改回「${origSubjName}」，请确认知识点标签`);
      renderApp();
    });
    const stemInput = container.querySelector('#capStemInput') as HTMLTextAreaElement;
    const stemPreview = container.querySelector('#capStemPreview') as HTMLElement;
    const toggleStemBtn = container.querySelector('#btnToggleStemEdit') as HTMLButtonElement | null;
    toggleStemBtn?.addEventListener('click', () => {
      const hidden = stemInput.classList.toggle('hidden');
      toggleStemBtn.textContent = hidden ? '微调文字' : '收起编辑';
      if (!hidden) stemInput.focus();
    });
    stemInput?.addEventListener('input', () => {
      c.stemLatex = stemInput.value;
      stemPreview.innerHTML = c.stemLatex
        ? renderMixedLatex(c.stemLatex)
        : '<span style="color:var(--p-muted)">实时排版预览区</span>';
    });
    container.querySelectorAll('[data-cap-qtype]').forEach((btn) => {
      btn.addEventListener('click', () => {
        c.qType = (btn as HTMLElement).dataset.capQtype as QuestionType;
        renderApp();
      });
    });
    container.querySelector('#btnPickCapKps')?.addEventListener('click', () => {
      openKpPickerSheet(
        c.kpIds,
        (ids) => {
          c.kpIds = ids;
          renderApp();
        },
        targetSubjId
      );
    });
    const ansInput = container.querySelector('#capAnsInput') as HTMLTextAreaElement;
    const ansPreview = container.querySelector('#capAnsPreview') as HTMLElement;
    const ansBadge = container.querySelector('#capAnsBadge') as HTMLElement;
    const toggleAnsBtn = container.querySelector('#btnToggleAnsEdit') as HTMLButtonElement | null;
    const setAnsEditorOpen = (open: boolean) => {
      ansInput.classList.toggle('hidden', !open);
      if (toggleAnsBtn) toggleAnsBtn.textContent = open ? '收起' : '修改';
      if (open) ansInput.focus();
    };
    toggleAnsBtn?.addEventListener('click', () => {
      setAnsEditorOpen(ansInput.classList.contains('hidden'));
    });
    ansPreview?.addEventListener('click', () => {
      if (ansInput.classList.contains('hidden')) setAnsEditorOpen(true);
    });
    ansInput?.addEventListener('input', () => {
      c.answerKey = ansInput.value;
      c.answerManual = true;
      ansPreview.innerHTML = c.answerKey
        ? renderAnswerKey(c.answerKey)
        : '<span style="color:var(--p-muted)">暂无答案，点击填写答案或关键得分步</span>';
      ansBadge.textContent = '标准答案';
      ansBadge.style.background = 'var(--p-ok-soft)';
      ansBadge.style.color = 'var(--p-ok)';
    });
    container.querySelector('#btnAddDiagram')?.addEventListener('click', async () => {
      const src = c.rawImage ?? c.croppedImage ?? (await pickImageFromDevice('gallery'));
      if (!src) return;
      openCropModal({
        imageDataUrl: src,
        title: '框选需要打印的配图区域',
        onConfirm: (cropped) => {
          openDiagramEditorModal({
            sourceImageDataUrl: cropped,
            onSave: (cleaned) => {
              c.diagramImage = cleaned;
              renderApp();
            },
          });
        },
      });
    });
    container.querySelector('#btnClearDiagram')?.addEventListener('click', () => {
      c.diagramImage = undefined;
      renderApp();
    });
    container.querySelector('#btnSingleSupplement')?.addEventListener('click', () => {
      const src = c.rawImage ?? c.croppedImage;
      if (!src) return;
      openCropModal({
        imageDataUrl: src,
        title: '框选漏掉的那 1 道题',
        subtitle: '拖动四个角圆点，只框住漏掉的那 1 道题',
        confirmText: '识别这 1 题',
        defaultFull: false,
        onConfirm: (cropped) => {
          void runSupplementCropRecognition(cropped, 'done');
        },
      });
    });
    container.querySelector('#btnSaveMistake')?.addEventListener('click', async () => {
      if (!c.stemLatex.trim()) {
        showToast('题干不能为空');
        return;
      }
      if (isEditingBatch && c.batchItems) {
        const idx = c.batchItems.findIndex((x) => x.id === c.editingBatchItemId);
        if (idx >= 0) {
          c.batchItems[idx] = {
            ...c.batchItems[idx],
            stemLatex: c.stemLatex.trim(),
            qType: c.qType,
            kpIds: [...c.kpIds],
            answerKey: c.answerKey.trim() || '（待补充答案）',
            answerManual: c.answerManual,
            diagramImage: c.diagramImage,
            targetSubjectId: c.targetSubjectId ?? appState.settings.currentSubject,
            autoSwitchedFrom: c.autoSwitchedFrom,
          };
        }
        c.editingBatchItemId = undefined;
        c.step = 'batch';
        showToast('已更新该题内容');
        renderApp();
        return;
      }
      const saveSubjId = c.targetSubjectId ?? appState.settings.currentSubject;
      const saveSubjKps = appState.knowledgePoints.filter(
        (k) => k.subject === saveSubjId && k.grade <= appState.settings.currentGrade
      );
      const safeRaw = sanitizeImageDataUrl(c.croppedImage ?? c.rawImage);
      const safeDiag = sanitizeImageDataUrl(c.diagramImage);
      const item: MistakeItem = {
        id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        subject: saveSubjId,
        grade: appState.settings.currentGrade,
        qType: c.qType,
        stemLatex: c.stemLatex.trim(),
        kpIds:
          c.kpIds.length > 0
            ? [...c.kpIds]
            : [saveSubjKps[0]?.id ?? ''].filter(Boolean),
        answerKey: c.answerKey.trim() || '（待补充答案）',
        answerSource: c.answerManual ? 'manual' : 'ai',
        relapseCount: 0,
        reviewed: false,
        hasRawImage: Boolean(safeRaw),
        hasDiagramImage: Boolean(safeDiag),
        nextReviewAt: Date.now() + THREE_DAYS_MS,
        createdAt: Date.now(),
      };
      const stored = await saveMistake(item, {
        rawImageDataUrl: safeRaw ?? null,
        diagramImageDataUrl: safeDiag ?? null,
      });
      appState.mistakes.unshift(stored);

      // Switch active subject ONLY when user confirms saving
      if (saveSubjId !== appState.settings.currentSubject) {
        appState.settings = await saveSettings({ currentSubject: saveSubjId });
        appState.collapsedBooks.clear();
        appState.draftPaperIds = [];
      }

      if (c.draftId) {
        await removeDraft(c.draftId);
        appState.drafts = appState.drafts.filter((d) => d.id !== c.draftId);
      }
      if (c.activeQueueItemId) {
        appState.captureQueue = appState.captureQueue.filter(
          (q) => q.id !== c.activeQueueItemId
        );
      }
      syncKpStatsInMemory();
      appState.draftPaperIds = [];

      const nextReady = appState.captureQueue.find((q) => q.status === 'ready');
      if (nextReady) {
        openQueueItemForReview(nextReady.id);
        showToast('已入库！已自动打开队列下一题');
      } else {
        resetCapture();
        appState.capture.step = 'saved';
        showToast(`已存入「${targetSubj.name}」并更新薄弱统计`);
      }
      renderApp();
    });
    return;
  }

  const queueBar =
    appState.captureQueue.length > 0
      ? `
      <section class="liquid-glass rounded-[22px] p-3 space-y-2" style="border-color:var(--p-accent)">
        <div class="flex items-center justify-between text-xs">
          <span class="font-bold" style="color:var(--p-accent)">连拍识别队列（${appState.captureQueue.length}）</span>
          <button id="btnQueueAddMore" class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full sub-glass" style="color:var(--p-accent)">+ 继续连拍入队</button>
        </div>
        <div class="space-y-1.5">
          ${appState.captureQueue
            .map((q, idx) => {
              const safeThumb = sanitizeImageDataUrl(q.croppedImage) ?? '';
              const statusText =
                q.status === 'queued'
                  ? '排队中'
                  : q.status === 'recognizing'
                  ? '后台识别中…'
                  : q.status === 'ready'
                  ? q.batchItems && q.batchItems.length >= 2
                    ? `待确认 · ${q.batchItems.length}题`
                    : `待确认 · ${q.elapsedSec ?? ''}s`
                  : '识别失败';
              const statusColor =
                q.status === 'ready'
                  ? 'var(--p-ok)'
                  : q.status === 'error'
                  ? 'var(--p-danger)'
                  : 'var(--p-accent)';
              return `
                <div class="sub-glass rounded-[14px] p-2 flex items-center gap-2">
                  <img src="${safeThumb}" class="w-11 h-11 rounded-lg object-cover border border-white/60 shrink-0" />
                  <div class="min-w-0 flex-1">
                    <div class="text-xs font-semibold truncate">第 ${idx + 1} 题 · <span style="color:${statusColor}">${escapeHtml(statusText)}</span></div>
                    <div class="text-[11px] truncate" style="color:var(--p-muted)">${escapeHtml(q.status === 'ready' ? (q.stemLatex || '') : q.status === 'error' ? (q.errorMsg || '请重试') : '可继续拍下一题')}</div>
                  </div>
                  ${
                    q.status === 'ready'
                      ? `<button data-review-queue="${escapeHtml(q.id)}" class="m3-btn text-[11px] px-2.5 py-1 rounded-full text-white font-semibold shrink-0" style="background:var(--p-ok)">确认</button>`
                      : q.status === 'error'
                      ? `<button data-retry-queue="${escapeHtml(q.id)}" class="m3-btn text-[11px] px-2.5 py-1 rounded-full text-white font-semibold shrink-0" style="background:var(--p-accent)">重试</button>`
                      : ''
                  }
                  <button data-del-queue="${escapeHtml(q.id)}" class="m3-btn text-[11px] p-1.5 rounded-full sub-glass shrink-0" style="color:var(--p-muted)">${ICONS.trash}</button>
                </div>`;
            })
            .join('')}
        </div>
      </section>`
      : '';

  // Ready state
  container.innerHTML = `
    ${queueBar}
    ${draftsBar}
    <section class="liquid-glass rounded-[28px] p-4 space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-sm font-bold">拍照录入错题</h2>
          <p class="text-xs mt-0.5" style="color:var(--p-muted)">仅识别步骤联网调用多模态大模型</p>
        </div>
        <span class="text-xs px-2.5 py-0.5 rounded-full font-semibold" style="background:var(--p-accent-soft);color:var(--p-accent)">
          ${gradeLabel}${escapeHtml(subj.short)}
        </span>
      </div>

      <div class="rounded-[22px] border-2 border-dashed p-5 text-center space-y-2" style="border-color:var(--p-accent);background:var(--sub-surface)">
        <div class="w-12 h-12 mx-auto rounded-2xl flex items-center justify-center" style="background:var(--p-accent-soft);color:var(--p-accent)">
          ${ICONS.camera}
        </div>
        <div class="text-xs font-semibold">对着孩子试卷上的错题拍照</div>
        <div class="text-[11px] leading-relaxed" style="color:var(--p-muted)">
          按快门即拍即识，无需二次确认；有红蓝批改时优先挑出错题，有漏题可从原图补框。
        </div>
      </div>

      <div class="grid grid-cols-2 gap-2.5 text-xs">
        <button id="btnTakePhoto" class="m3-btn py-3 rounded-full text-white font-bold shadow-md flex items-center justify-center gap-1.5"
                style="background:linear-gradient(135deg, var(--p-accent), var(--p-accent-2))">
          ${ICONS.camera}<span>拍照识题</span>
        </button>
        <button id="btnPickGallery" class="m3-btn sub-glass py-3 rounded-full font-semibold flex items-center justify-center gap-1.5">
          ${ICONS.image}<span>相册选图</span>
        </button>
      </div>

      <div class="grid grid-cols-2 gap-2 text-xs">
        <button id="btnQueueCapture" class="m3-btn sub-glass py-2 rounded-full font-semibold" style="color:var(--p-accent)">
          连拍多题入队
        </button>
        <button id="btnManualEntry" class="m3-btn sub-glass py-2 rounded-full font-semibold">
          粘贴文字/手动录题
        </button>
      </div>

      <div class="pt-1 flex items-center justify-between gap-2 text-xs">
        <span class="text-[11px]" style="color:${hasApiKey ? 'var(--p-ok)' : 'var(--p-warn)'}">
          ${hasApiKey ? `已配置模型：${escapeHtml(appState.settings.apiModel)}` : '尚未配置大模型 API Key'}
        </span>
        <button id="btnDemoRecognize" class="m3-btn px-2.5 py-1 rounded-full sub-glass text-[11px] font-semibold flex items-center gap-1" style="color:var(--p-accent)">
          ${ICONS.sparkles}<span>模拟识别体验</span>
        </button>
      </div>
    </section>
  `;

  const handleImagePick = async (src: 'camera' | 'gallery') => {
    const img = await pickImageFromDevice(src);
    if (!img) return;
    appState.capture.rawImage = img;
    appState.capture.croppedImage = img;
    appState.capture.draftId = undefined;
    appState.capture.batchItems = undefined;
    appState.capture.batchMarkStrategy = undefined;
    appState.capture.editingBatchItemId = undefined;
    void runRecognition(img, { singleOnly: false });
  };

  const handleQueuePick = async (src: 'camera' | 'gallery' = 'camera') => {
    const img = await pickImageFromDevice(src);
    if (!img) return;
    const curSubj = getCurrentSubject();
    appState.captureQueue.push({
      id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      rawImage: img,
      croppedImage: img,
      origSubjectId: curSubj.id,
      origSubjectName: curSubj.name,
      grade: appState.settings.currentGrade,
      status: 'queued',
    });
    showToast('已加入后台队列，可继续拍下一张');
    renderApp();
    void processCaptureQueue();
  };

  container.querySelector('#btnTakePhoto')?.addEventListener('click', () => void handleImagePick('camera'));
  container.querySelector('#btnPickGallery')?.addEventListener('click', () => void handleImagePick('gallery'));
  container.querySelector('#btnQueueCapture')?.addEventListener('click', () => void handleQueuePick('camera'));
  container.querySelector('#btnQueueAddMore')?.addEventListener('click', () => void handleQueuePick('camera'));
  container.querySelector('#btnManualEntry')?.addEventListener('click', () => {
    const curSubj = getCurrentSubject();
    appState.capture = {
      step: 'done',
      stemLatex: '',
      qType: 'solve',
      kpIds: [],
      answerKey: '',
      answerManual: true,
      isManualEntry: true,
      origSubjectId: curSubj.id,
      targetSubjectId: curSubj.id,
    };
    renderApp();
  });
  container.querySelector('#btnDemoRecognize')?.addEventListener('click', () => {
    const demo = getDemoRecognitionResult(appState.settings.currentSubject, getVisibleKps());
    const curSubj = getCurrentSubject();
    appState.capture = {
      step: 'done',
      stemLatex: demo.stemLatex,
      qType: demo.qType,
      kpIds: demo.kpIds,
      answerKey: demo.answerKey,
      answerManual: false,
      isDemo: true,
      origSubjectId: curSubj.id,
      targetSubjectId: curSubj.id,
    };
    renderApp();
  });

  container.querySelectorAll('[data-review-queue]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openQueueItemForReview((btn as HTMLElement).dataset.reviewQueue!);
      renderApp();
    });
  });
  container.querySelectorAll('[data-retry-queue]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const q = appState.captureQueue.find(
        (x) => x.id === (btn as HTMLElement).dataset.retryQueue
      );
      if (!q) return;
      q.status = 'queued';
      q.errorMsg = undefined;
      renderApp();
      void processCaptureQueue();
    });
  });
  container.querySelectorAll('[data-del-queue]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = (btn as HTMLElement).dataset.delQueue!;
      appState.captureQueue = appState.captureQueue.filter((q) => q.id !== id);
      renderApp();
    });
  });

  container.querySelectorAll('[data-retry-draft]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = (btn as HTMLElement).dataset.retryDraft!;
      const draft = appState.drafts.find((d) => d.id === id);
      if (!draft) return;
      appState.capture.rawImage = draft.rawImageDataUrl;
      appState.capture.croppedImage = draft.rawImageDataUrl;
      appState.capture.draftId = draft.id;
      void runRecognition(draft.rawImageDataUrl, { singleOnly: false });
    });
  });

  container.querySelectorAll('[data-del-draft]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = (btn as HTMLElement).dataset.delDraft!;
      await removeDraft(id);
      appState.drafts = appState.drafts.filter((d) => d.id !== id);
      showToast('已删除草稿');
      renderApp();
    });
  });
}

function openQueueItemForReview(queueId: string): void {
  const q = appState.captureQueue.find((x) => x.id === queueId);
  if (!q || q.status !== 'ready') return;
  if (q.batchItems && q.batchItems.length >= 2) {
    appState.capture = {
      step: 'batch',
      rawImage: q.rawImage,
      croppedImage: q.croppedImage,
      activeQueueItemId: q.id,
      origSubjectId: q.origSubjectId,
      targetSubjectId: q.origSubjectId,
      stemLatex: '',
      qType: 'solve',
      kpIds: [],
      answerKey: '',
      answerManual: false,
      batchItems: q.batchItems.map((it) => ({ ...it, kpIds: [...it.kpIds] })),
      batchMarkStrategy: q.markStrategy,
      elapsedSec: q.elapsedSec,
    };
    return;
  }
  appState.capture = {
    step: 'done',
    rawImage: q.rawImage,
    croppedImage: q.croppedImage,
    activeQueueItemId: q.id,
    origSubjectId: q.origSubjectId,
    targetSubjectId: q.targetSubjectId ?? q.origSubjectId,
    questionNo: q.questionNo,
    stemLatex: q.stemLatex ?? '',
    qType: q.qType ?? 'solve',
    kpIds: q.kpIds ? [...q.kpIds] : [],
    answerKey: q.answerKey ?? '',
    answerManual: false,
    isDemo: false,
    autoSwitchedFrom: q.autoSwitchedFrom,
    elapsedSec: q.elapsedSec,
  };
}

async function recognizePhotoQuestions(
  imageDataUrl: string,
  origSubj: SubjectConfig,
  grade: Grade,
  options?: {
    singleOnly?: boolean;
    rawImage?: string;
    onStage?: (msg: string) => void;
  }
): Promise<{
  items: BatchRecognizedItem[];
  markStrategy?: PageMarkStrategy;
}> {
  const availableSubjects = appState.subjects
    .filter((s) => s.available)
    .map((s) => ({ id: s.id, name: s.name }));
  const origKps = appState.knowledgePoints.filter(
    (k) => k.subject === origSubj.id && k.grade <= grade
  );
  const res = await recognizeMistakesFromPageWithLLM({
    settings: appState.settings,
    currentSubjectId: origSubj.id,
    subjectName: origSubj.name,
    availableSubjects,
    imageDataUrl,
    singleOnly: options?.singleOnly,
    availableKps:
      origKps.length > 0
        ? origKps
        : appState.knowledgePoints.filter((k) => k.subject === origSubj.id),
  });

  const now = Date.now();
  const items: BatchRecognizedItem[] = res.questions.map((q, idx) => ({
    id: `bi_${now}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    checked: true,
    questionNo: q.questionNo,
    rawImage: options?.rawImage ?? imageDataUrl,
    croppedImage: imageDataUrl,
    origSubjectId: origSubj.id,
    targetSubjectId:
      q.detectedSubject &&
      appState.subjects.some((s) => s.id === q.detectedSubject && s.available)
        ? q.detectedSubject
        : origSubj.id,
    stemLatex: q.stemLatex,
    qType: q.qType,
    kpIds: [...q.kpIds],
    answerKey: q.answerKey,
    answerManual: false,
  }));

  // Group cross-subject items and batch-match KPs once per detected subject
  const crossGroups = new Map<string, number[]>();
  items.forEach((it, idx) => {
    if (it.targetSubjectId !== origSubj.id) {
      const list = crossGroups.get(it.targetSubjectId) ?? [];
      list.push(idx);
      crossGroups.set(it.targetSubjectId, list);
    }
  });

  for (const [targetSubjId, indices] of crossGroups.entries()) {
    const targetSubj = appState.subjects.find(
      (s) => s.id === targetSubjId && s.available
    );
    if (!targetSubj) continue;
    options?.onStage?.(
      indices.length > 1
        ? `识别为「${targetSubj.name}」，正在批量匹配 ${indices.length} 题知识点...`
        : `识别为「${targetSubj.name}」，正在匹配知识点...`
    );
    const visTargetKps = appState.knowledgePoints.filter(
      (k) => k.subject === targetSubj.id && k.grade <= grade
    );
    const targetKps =
      visTargetKps.length > 0
        ? visTargetKps
        : appState.knowledgePoints.filter((k) => k.subject === targetSubj.id);
    const kpLists = await matchKpsBatchForSubjectWithLLM({
      settings: appState.settings,
      subjectName: targetSubj.name,
      items: indices.map((idx) => ({
        stemLatex: items[idx].stemLatex,
        answerKey: items[idx].answerKey,
      })),
      availableKps: targetKps,
    });
    indices.forEach((itemIdx, pos) => {
      items[itemIdx].kpIds = kpLists[pos] ?? [];
      items[itemIdx].autoSwitchedFrom = origSubj.name;
    });
  }

  return { items, markStrategy: res.markStrategy };
}

async function processCaptureQueue(): Promise<void> {
  if (appState.queueWorkerRunning) return;
  appState.queueWorkerRunning = true;
  try {
    while (true) {
      const next = appState.captureQueue.find((q) => q.status === 'queued');
      if (!next) break;
      next.status = 'recognizing';
      if (appState.tab === 'capture' && appState.capture.step === 'ready') renderApp();
      const origSubj =
        appState.subjects.find((s) => s.id === next.origSubjectId) ?? getCurrentSubject();
      const t0 = performance.now();
      try {
        const res = await recognizePhotoQuestions(next.croppedImage, origSubj, next.grade, {
          singleOnly: false,
          rawImage: next.rawImage,
        });
        next.status = 'ready';
        next.elapsedSec = ((performance.now() - t0) / 1000).toFixed(1);
        next.markStrategy = res.markStrategy;
        if (res.items.length >= 2) {
          next.batchItems = res.items;
          next.stemLatex = `共 ${res.items.length} 道题，点确认核对`;
        } else {
          const single = res.items[0];
          next.batchItems = undefined;
          next.questionNo = single.questionNo;
          next.stemLatex = single.stemLatex;
          next.qType = single.qType;
          next.kpIds = single.kpIds;
          next.answerKey = single.answerKey;
          next.targetSubjectId = single.targetSubjectId;
          next.autoSwitchedFrom = single.autoSwitchedFrom;
        }
      } catch (err) {
        next.status = 'error';
        next.errorMsg = err instanceof Error ? err.message : '识别失败';
      }
      if (appState.tab === 'capture' && appState.capture.step === 'ready') renderApp();
    }
  } finally {
    appState.queueWorkerRunning = false;
  }
}

async function runSupplementCropRecognition(
  croppedDataUrl: string,
  returnStep: 'batch' | 'done'
): Promise<void> {
  const c = appState.capture;
  const origSubjId = c.origSubjectId ?? appState.settings.currentSubject;
  const origSubj =
    appState.subjects.find((s) => s.id === origSubjId) ?? getCurrentSubject();

  // Preserve current single item before entering loading if coming from single 'done' view
  const prevBatchSnapshot: BatchRecognizedItem[] =
    returnStep === 'batch' && c.batchItems
      ? c.batchItems
      : [
          {
            id: `bi_${Date.now()}_0_${Math.random().toString(36).slice(2, 6)}`,
            checked: true,
            questionNo: c.questionNo,
            rawImage: c.rawImage,
            croppedImage: c.croppedImage,
            diagramImage: c.diagramImage,
            origSubjectId: origSubj.id,
            targetSubjectId: c.targetSubjectId ?? origSubj.id,
            autoSwitchedFrom: c.autoSwitchedFrom,
            stemLatex: c.stemLatex,
            qType: c.qType,
            kpIds: [...c.kpIds],
            answerKey: c.answerKey,
            answerManual: c.answerManual,
          },
        ];

  appState.capture.step = 'loading';
  appState.capture.loadingStage = '正在补框识别漏掉的 1 题...';
  renderApp();

  try {
    const res = await recognizePhotoQuestions(
      croppedDataUrl,
      origSubj,
      appState.settings.currentGrade,
      {
        singleOnly: true,
        rawImage: c.rawImage ?? croppedDataUrl,
        onStage: (stage) => {
          appState.capture.loadingStage = stage;
          renderApp();
        },
      }
    );
    const added = res.items[0];
    appState.capture = {
      ...appState.capture,
      step: 'batch',
      loadingStage: undefined,
      origSubjectId: origSubj.id,
      batchItems: [...prevBatchSnapshot, added],
    };
    showToast('已补录 1 题到清单');
  } catch (err) {
    appState.capture.step = returnStep;
    appState.capture.loadingStage = undefined;
    showToast(err instanceof Error ? err.message : '补框识别失败，已保留原内容');
  }
  renderApp();
}

async function runRecognition(
  imageDataUrl: string,
  options?: { singleOnly?: boolean }
): Promise<void> {
  appState.capture.step = 'loading';
  appState.capture.errorMsg = undefined;
  appState.capture.loadingStage = undefined;
  appState.capture.autoSwitchedFrom = undefined;
  renderApp();
  const t0 = performance.now();
  const origSubj = getCurrentSubject();
  try {
    const res = await recognizePhotoQuestions(
      imageDataUrl,
      origSubj,
      appState.settings.currentGrade,
      {
        singleOnly: options?.singleOnly ?? false,
        rawImage: appState.capture.rawImage ?? imageDataUrl,
        onStage: (stage) => {
          appState.capture.loadingStage = stage;
          renderApp();
        },
      }
    );
    const elapsedSec = ((performance.now() - t0) / 1000).toFixed(1);
    if (res.items.length >= 2) {
      appState.capture = {
        ...appState.capture,
        step: 'batch',
        origSubjectId: origSubj.id,
        targetSubjectId: origSubj.id,
        isManualEntry: false,
        isDemo: false,
        loadingStage: undefined,
        batchItems: res.items,
        batchMarkStrategy: res.markStrategy,
        editingBatchItemId: undefined,
        elapsedSec,
      };
    } else {
      const single = res.items[0];
      appState.capture = {
        ...appState.capture,
        step: 'done',
        origSubjectId: origSubj.id,
        targetSubjectId: single.targetSubjectId,
        isManualEntry: false,
        questionNo: single.questionNo,
        stemLatex: single.stemLatex,
        qType: single.qType,
        kpIds: single.kpIds,
        answerKey: single.answerKey,
        answerManual: false,
        isDemo: false,
        loadingStage: undefined,
        autoSwitchedFrom: single.autoSwitchedFrom,
        batchItems: undefined,
        batchMarkStrategy: undefined,
        editingBatchItemId: undefined,
        elapsedSec,
      };
    }
  } catch (err) {
    appState.capture.step = 'error';
    appState.capture.loadingStage = undefined;
    appState.capture.errorMsg = err instanceof Error ? err.message : '识别失败';
  }
  renderApp();
}

function resetCapture(): void {
  appState.capture = {
    step: 'ready',
    stemLatex: '',
    qType: 'solve',
    kpIds: [],
    answerKey: '',
    answerManual: false,
  };
}

function openKpPickerSheet(
  initialIds: string[],
  onDone: (ids: string[]) => void,
  subjectId?: string
): void {
  const chosen = new Set(initialIds);
  const targetSubjId = subjectId ?? appState.settings.currentSubject;
  const kps = appState.knowledgePoints.filter(
    (k) => k.subject === targetSubjId && k.grade <= appState.settings.currentGrade
  );
  const list =
    kps.length > 0
      ? kps
      : appState.knowledgePoints.filter((k) => k.subject === targetSubjId);

  const body = `
    <div class="text-[11px]" style="color:var(--p-muted)">请勾选 1~3 个与本题最相关的知识点（已选 <span id="kpPickCount">${chosen.size}</span> 个）：</div>
    <div class="space-y-1.5">
      ${list
        .map((kp) => {
          const active = chosen.has(kp.id);
          return `
          <button data-pick-kp="${escapeHtml(kp.id)}" class="m3-btn w-full text-left p-2.5 rounded-[16px] border flex items-center justify-between gap-2"
                  style="${active ? 'background:var(--p-accent-soft);border-color:var(--p-accent)' : 'background:var(--sub-surface);border-color:var(--sub-border)'}">
            <div class="min-w-0">
              <div class="text-xs font-semibold truncate">${escapeHtml(kp.name)}</div>
              <div class="text-[11px]" style="color:var(--p-muted)">${GRADE_LABELS[kp.grade]} · ${escapeHtml(kp.chapter)}</div>
            </div>
            <span data-check class="text-xs font-bold shrink-0" style="color:var(--p-accent)">${active ? '✓' : ''}</span>
          </button>`;
        })
        .join('')}
    </div>
    <button id="kpPickConfirm" class="m3-btn w-full py-2.5 rounded-full text-white text-xs font-bold sticky bottom-0"
            style="background:linear-gradient(135deg, var(--p-accent), var(--p-accent-2))">确认选择</button>
  `;
  openSheet('选择知识点标签', body, (el) => {
    const countEl = el.querySelector('#kpPickCount');
    el.querySelectorAll('[data-pick-kp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const b = btn as HTMLElement;
        const id = b.dataset.pickKp!;
        if (chosen.has(id)) chosen.delete(id);
        else chosen.add(id);
        const active = chosen.has(id);
        b.style.background = active ? 'var(--p-accent-soft)' : 'var(--sub-surface)';
        b.style.borderColor = active ? 'var(--p-accent)' : 'var(--sub-border)';
        const check = b.querySelector('[data-check]');
        if (check) check.textContent = active ? '✓' : '';
        if (countEl) countEl.textContent = String(chosen.size);
      });
    });
    el.querySelector('#kpPickConfirm')?.addEventListener('click', () => {
      closeSheet();
      onDone(Array.from(chosen));
    });
  });
}

// ==================== Tab 4: 学校节奏一键组卷 & 4池错题柜 ====================
function rebuildDraftPaper(silent: boolean): void {
  const res = buildSmartPaper({
    mistakes: appState.mistakes,
    subject: appState.settings.currentSubject,
    grade: appState.settings.currentGrade,
    mode: appState.paperMode,
    skipRecentPrint: appState.skipRecentPrint,
  });
  appState.draftPaperIds = res.items.map((x) => x.id);
  appState.draftPaperFallbackRecent = res.fallbackToRecent;
  if (!silent) {
    showToast(
      res.items.length > 0
        ? res.fallbackToRecent
          ? `题池均为近期已打题，已自动放宽生成 ${res.items.length} 题`
          : `已生成【${PAPER_MODE_PRESETS[appState.paperMode].name}】${res.items.length}题，覆盖${res.uniqueKpCount}个考点`
        : '待消灭池暂无错题，先去拍几道错题吧'
    );
  }
}

function renderPaperTab(container: HTMLElement): void {
  const allVisible = getVisibleMistakes();
  const pendingCount = allVisible.filter((m) => !m.reviewed).length;
  const pendingPapers = getSubjectPendingPapers();

  if (appState.draftPaperIds.length === 0 && pendingCount > 0) {
    rebuildDraftPaper(true);
  }

  const paperItems = appState.draftPaperIds
    .map((id) => appState.mistakes.find((m) => m.id === id))
    .filter((m): m is MistakeItem => Boolean(m && !m.reviewed));
  appState.draftPaperIds = paperItems.map((m) => m.id);

  const recentSkippedCount = allVisible.filter((m) => !m.reviewed && isPrintedRecently(m)).length;
  const typeSummary = (['choice', 'fill', 'judge', 'solve'] as QuestionType[])
    .map((t) => {
      const c = paperItems.filter((m) => m.qType === t).length;
      return c ? `${QUESTION_TYPE_META[t].shortLabel}${c}` : '';
    })
    .filter(Boolean)
    .join(' · ');

  container.innerHTML = `
    <div class="flex items-center justify-between px-0.5">
      <div>
        <h2 class="text-sm font-bold tracking-tight">一键出卷打印</h2>
        <p class="text-xs" style="color:var(--p-muted)">按学校节奏自动穿插打散考点</p>
      </div>
      <button id="btnOpenCabinet" class="m3-btn liquid-glass px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1" style="color:var(--p-accent)">
        ${ICONS.folder}<span>错题柜 (${pendingCount})</span>
      </button>
    </div>

    ${
      pendingPapers.length > 0
        ? `
      <button id="btnQuickGrade" class="m3-btn liquid-glass w-full rounded-[22px] p-3 flex items-center justify-between gap-2 text-left" style="border-color:var(--p-warn)">
        <div class="min-w-0">
          <div class="text-xs font-bold flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full shrink-0" style="background:var(--p-warn)"></span>
            <span class="truncate">待批改：${escapeHtml(pendingPapers[0].title)}（${pendingPapers[0].itemIds.length}题）</span>
          </div>
          <div class="text-[11px] mt-0.5" style="color:var(--p-muted)">孩子写完后点这里，2秒勾错即可销账</div>
        </div>
        <span class="text-xs px-2.5 py-1 rounded-full font-semibold shrink-0 text-white" style="background:var(--p-warn)">去批改</span>
      </button>`
        : ''
    }

    <section class="liquid-glass rounded-[26px] p-3.5 space-y-3">
      <div class="grid grid-cols-3 gap-2 text-xs">
        ${(['weekly', 'monthly', 'term'] as PaperMode[])
          .map((m) => {
            const p = PAPER_MODE_PRESETS[m];
            const active = appState.paperMode === m;
            return `
              <button data-paper-mode="${m}" class="m3-btn p-2.5 rounded-[18px] text-left transition-all ${active ? 'text-white shadow-md' : 'sub-glass'}"
                      style="${active ? 'background:linear-gradient(135deg, var(--p-accent), var(--p-accent-2))' : ''}">
                <div class="font-bold leading-tight">${p.name}</div>
                <div class="text-[11px] mt-1 ${active ? 'opacity-90' : ''}" style="${active ? '' : 'color:var(--p-muted)'}">${p.sub}</div>
              </button>`;
          })
          .join('')}
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs">
        <button id="toggleSkipRecent" class="m3-btn flex items-center gap-1.5" style="color:var(--p-muted)">
          <span class="w-4 h-4 rounded-full flex items-center justify-center border text-[10px]"
                style="${appState.skipRecentPrint ? 'background:var(--p-ok);border-color:var(--p-ok);color:#fff' : 'border-color:var(--p-muted)'}">
            ${appState.skipRecentPrint ? '✓' : ''}
          </span>
          <span>避开近期已打(${recentSkippedCount})</span>
        </button>

        <button id="toggleAnswerSheet" class="m3-btn flex items-center gap-1.5" style="color:var(--p-muted)">
          <span class="w-4 h-4 rounded-full flex items-center justify-center border text-[10px]"
                style="${appState.includeAnswerSheet ? 'background:var(--p-accent);border-color:var(--p-accent);color:#fff' : 'border-color:var(--p-muted)'}">
            ${appState.includeAnswerSheet ? '✓' : ''}
          </span>
          <span>附家长核对页</span>
        </button>
      </div>

      <button id="btnRebuildPaper" class="m3-btn sub-glass w-full py-2 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5" style="color:var(--p-accent)">
        ${ICONS.refresh}<span>换一批题重新组卷</span>
      </button>
      ${
        appState.skipRecentPrint && appState.draftPaperFallbackRecent && paperItems.length > 0
          ? `<div class="text-[11px] text-center px-2 py-1 rounded-xl" style="background:var(--p-warn-soft);color:var(--p-warn)">
              题池均为近 7 天已打印题，已自动放宽避重以便组卷
            </div>`
          : ''
      }
    </section>

    ${
      paperItems.length === 0
        ? `
      <section class="liquid-glass rounded-[26px] p-6 text-center space-y-2.5">
        <div class="text-sm font-bold">当前没有待打印的错题</div>
        <p class="text-xs" style="color:var(--p-muted)">去「拍错题」录入几道孩子做错的题，系统会自动按周练/月考/期中期末配好干净卷子。</p>
        <button id="btnEmptyPaperCap" class="m3-btn px-4 py-2 rounded-full text-xs font-semibold text-white"
                style="background:linear-gradient(135deg, var(--p-accent), var(--p-accent-2))">去拍错题</button>
      </section>`
        : `
      <section class="space-y-2.5">
        <div class="flex items-center justify-between gap-2 px-1 text-xs">
          <span class="font-bold">已配好（${paperItems.length} 题）</span>
          <span class="text-[11px] px-2 py-0.5 rounded-full font-semibold truncate" style="background:var(--p-ok-soft);color:var(--p-ok)">
            ${typeSummary}
          </span>
        </div>

        ${paperItems
          .map((m, idx) => {
            const kpName = getKpById(m.kpIds[0])?.name ?? '核心考点';
            return `
              <div class="liquid-glass rounded-[22px] p-3.5 space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <span class="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0" style="background:var(--p-accent-soft);color:var(--p-accent)">${idx + 1}</span>
                    <span class="text-[11px] px-2 py-0.5 rounded-full sub-glass font-semibold shrink-0">${QUESTION_TYPE_META[m.qType].label}</span>
                    <span class="text-xs font-semibold truncate" style="color:var(--p-muted)">${escapeHtml(kpName)}</span>
                  </div>
                  <button data-swap-idx="${idx}" class="m3-btn sub-glass px-2.5 py-1 rounded-full text-xs font-semibold shrink-0" style="color:var(--p-accent)">换一题</button>
                </div>
                <div class="text-xs leading-relaxed line-clamp-2">${renderMixedLatex(m.stemLatex)}</div>
                <div class="flex items-center justify-between text-[11px]" style="color:var(--p-muted)">
                  <span>${formatRelativeTime(m.createdAt)}录入</span>
                  ${m.relapseCount >= 2 ? `<span class="font-semibold" style="color:var(--p-danger)">反复错${m.relapseCount}次</span>` : ''}
                </div>
              </div>`;
          })
          .join('')}
      </section>

      <button id="btnPreviewPrint" class="m3-btn w-full py-3 rounded-full text-white text-xs font-bold shadow-lg"
              style="background:linear-gradient(135deg, var(--p-accent), var(--p-accent-2))">
        预览 & 导出【${PAPER_MODE_PRESETS[appState.paperMode].name}】A4 卷（${paperItems.length} 题）
      </button>`
    }
  `;

  container.querySelector('#btnOpenCabinet')?.addEventListener('click', () => {
    openArchiveSheet(pendingPapers.length > 0 ? 'pending_papers' : 'new');
  });
  container.querySelector('#btnQuickGrade')?.addEventListener('click', () => {
    if (pendingPapers[0]) openGradePaperSheet(pendingPapers[0].id);
  });
  container.querySelectorAll('[data-paper-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.paperMode = (btn as HTMLElement).dataset.paperMode as PaperMode;
      rebuildDraftPaper(true);
      renderApp();
    });
  });
  container.querySelector('#toggleSkipRecent')?.addEventListener('click', () => {
    appState.skipRecentPrint = !appState.skipRecentPrint;
    rebuildDraftPaper(true);
    renderApp();
  });
  container.querySelector('#toggleAnswerSheet')?.addEventListener('click', () => {
    appState.includeAnswerSheet = !appState.includeAnswerSheet;
    renderApp();
  });
  container.querySelector('#btnRebuildPaper')?.addEventListener('click', () => {
    rebuildDraftPaper(false);
    renderApp();
  });
  container.querySelector('#btnEmptyPaperCap')?.addEventListener('click', () => {
    appState.tab = 'capture';
    renderApp();
  });
  container.querySelectorAll('[data-swap-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number((btn as HTMLElement).dataset.swapIdx);
      const old = paperItems[idx];
      if (!old) return;
      const replacement = pickReplacementQuestion({
        mistakes: appState.mistakes,
        subject: appState.settings.currentSubject,
        grade: appState.settings.currentGrade,
        currentIds: appState.draftPaperIds,
        replacingItem: old,
        skipRecentPrint: appState.skipRecentPrint,
      });
      if (!replacement) {
        showToast('当前题池里暂无其他可替换错题');
        return;
      }
      appState.draftPaperIds[idx] = replacement.id;
      showToast('已换入另一道待消灭错题');
      renderApp();
    });
  });
  container.querySelector('#btnPreviewPrint')?.addEventListener('click', () => {
    openPrintPreviewSheet(paperItems);
  });
}

// ==================== 4 池活水错题柜 ====================
function openArchiveSheet(pool?: ArchivePool): void {
  if (pool) appState.archivePool = pool;
  const all = getVisibleMistakes();
  const pendingPapers = getSubjectPendingPapers();
  const inPaperIds = new Set(pendingPapers.flatMap((p) => p.itemIds));

  const poolNew = all.filter((m) => !m.reviewed && !inPaperIds.has(m.id) && m.relapseCount < 2);
  const poolStubborn = all.filter((m) => !m.reviewed && !inPaperIds.has(m.id) && m.relapseCount >= 2);
  const poolDone = all.filter((m) => m.reviewed);

  let content = '';
  if (appState.archivePool === 'pending_papers') {
    content =
      pendingPapers.length === 0
        ? `<div class="sub-glass p-6 rounded-2xl text-center text-xs" style="color:var(--p-muted)">目前没有待批改的纸质卷，非常干净</div>`
        : `<div class="space-y-2.5">
            ${pendingPapers
              .map(
                (p) => `
                <div class="sub-glass p-3.5 rounded-[20px] space-y-2.5">
                  <div class="flex items-center justify-between gap-2">
                    <div class="min-w-0">
                      <div class="text-xs font-bold truncate">${escapeHtml(p.title)}</div>
                      <div class="text-[11px] mt-0.5" style="color:var(--p-muted)">${formatRelativeTime(p.createdAt)} · 共 ${p.itemIds.length} 题</div>
                    </div>
                    <button data-discard-paper="${escapeHtml(p.id)}" class="m3-btn text-[11px] px-2.5 py-1 rounded-full sub-glass shrink-0" style="color:var(--p-muted)">作废退回</button>
                  </div>
                  <button data-grade-paper="${escapeHtml(p.id)}" class="m3-btn w-full py-2 rounded-full text-xs font-bold text-white shadow-sm"
                          style="background:linear-gradient(135deg, var(--p-accent), var(--p-accent-2))">
                    拿着附页核对 · 2秒勾错批改
                  </button>
                </div>`
              )
              .join('')}
          </div>
          <p class="text-[11px] text-center" style="color:var(--p-muted)">批完自动清空；超过 14 天未批自动退回题池，永不堆积。</p>`;
  } else if (appState.archivePool === 'done') {
    content = `
      <div class="sub-glass p-5 rounded-[22px] text-center space-y-2">
        <div class="text-3xl font-extrabold tabular-nums" style="color:var(--p-ok)">${poolDone.length}</div>
        <div class="text-xs font-semibold">道错题已在纸面独立做对并消灭</div>
        ${
          poolDone.length > 0
            ? `<button id="btnToggleDone" class="m3-btn text-xs px-3 py-1 rounded-full sub-glass font-medium" style="color:var(--p-muted)">
                ${appState.showDoneList ? '收起明细' : '查看明细 ▾'}
              </button>`
            : ''
        }
      </div>
      ${
        appState.showDoneList && poolDone.length > 0
          ? `<div class="space-y-2">
              ${poolDone
                .map(
                  (m) => `
                  <button data-edit-mistake="${escapeHtml(m.id)}" class="m3-btn sub-glass w-full text-left p-3 rounded-[16px] space-y-1">
                    <div class="flex justify-between text-[11px]">
                      <span class="font-bold" style="color:var(--p-ok)">${QUESTION_TYPE_META[m.qType].label} · 已消灭</span>
                      <span style="color:var(--p-muted)">${formatRelativeTime(m.createdAt)}</span>
                    </div>
                    <div class="text-xs line-clamp-2" style="color:var(--p-muted)">${renderMixedLatex(m.stemLatex)}</div>
                  </button>`
                )
                .join('')}
            </div>`
          : ''
      }
    `;
  } else {
    const rawList = appState.archivePool === 'new' ? poolNew : poolStubborn;
    const filtered =
      appState.archiveQType === 'all'
        ? rawList
        : rawList.filter((m) => m.qType === appState.archiveQType);
    content = `
      <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[11px]">
        ${(['all', 'choice', 'fill', 'judge', 'solve'] as const)
          .map(
            (qt) => `
            <button data-arch-qt="${qt}" class="m3-btn px-3 py-1 rounded-full font-semibold whitespace-nowrap ${
              appState.archiveQType === qt ? 'text-white' : 'sub-glass'
            }" style="${appState.archiveQType === qt ? 'background:var(--p-accent)' : 'color:var(--p-muted)'}">
              ${qt === 'all' ? '全部' : QUESTION_TYPE_META[qt].shortLabel}
            </button>`
          )
          .join('')}
      </div>
      ${
        filtered.length === 0
          ? `<div class="sub-glass p-6 rounded-2xl text-center text-xs" style="color:var(--p-muted)">该分类下暂无错题</div>`
          : `<div class="space-y-2">
              ${filtered
                .map(
                  (m) => `
                  <button data-edit-mistake="${escapeHtml(m.id)}" class="m3-btn sub-glass w-full text-left p-3 rounded-[18px] space-y-1.5">
                    <div class="flex items-center justify-between text-xs gap-2">
                      <span class="font-bold" style="color:var(--p-accent)">${QUESTION_TYPE_META[m.qType].label}</span>
                      ${
                        m.relapseCount >= 2
                          ? `<span class="text-[11px] px-2 py-0.5 rounded-full font-semibold" style="background:var(--p-danger-soft);color:var(--p-danger)">反复错${m.relapseCount}次</span>`
                          : `<span class="text-[11px]" style="color:var(--p-muted)">${formatRelativeTime(m.createdAt)}</span>`
                      }
                    </div>
                    <div class="text-xs leading-relaxed line-clamp-2">${renderMixedLatex(m.stemLatex)}</div>
                    <div class="text-[11px]" style="color:var(--p-muted)">点击可编辑内容或删除</div>
                  </button>`
                )
                .join('')}
            </div>`
      }
    `;
  }

  const body = `
    <div class="sub-glass rounded-full p-1 grid grid-cols-4 gap-1 text-[11px]">
      ${(
        [
          ['pending_papers', `待批(${pendingPapers.length})`],
          ['new', `新拍(${poolNew.length})`],
          ['stubborn', `老大难(${poolStubborn.length})`],
          ['done', `已消(${poolDone.length})`],
        ] as Array<[ArchivePool, string]>
      )
        .map(
          ([k, label]) => `
          <button data-arch-pool="${k}" class="m3-btn py-1.5 rounded-full font-semibold truncate px-1"
                  style="${appState.archivePool === k ? 'background:var(--p-accent);color:#fff' : 'color:var(--p-muted)'}">
            ${label}
          </button>`
        )
        .join('')}
    </div>
    ${content}
  `;

  openSheet('错题柜（按进度自动流转）', body, (el) => {
    el.querySelectorAll('[data-arch-pool]').forEach((btn) => {
      btn.addEventListener('click', () => openArchiveSheet((btn as HTMLElement).dataset.archPool as ArchivePool));
    });
    el.querySelectorAll('[data-arch-qt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        appState.archiveQType = (btn as HTMLElement).dataset.archQt as 'all' | QuestionType;
        openArchiveSheet();
      });
    });
    el.querySelector('#btnToggleDone')?.addEventListener('click', () => {
      appState.showDoneList = !appState.showDoneList;
      openArchiveSheet();
    });
    el.querySelectorAll('[data-grade-paper]').forEach((btn) => {
      btn.addEventListener('click', () => openGradePaperSheet((btn as HTMLElement).dataset.gradePaper!));
    });
    el.querySelectorAll('[data-discard-paper]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const pid = (btn as HTMLElement).dataset.discardPaper!;
        const paper = appState.pendingPapers.find((p) => p.id === pid);
        if (!paper) return;
        for (const mid of paper.itemIds) {
          const m = appState.mistakes.find((x) => x.id === mid);
          if (m && !m.reviewed) {
            m.lastPrintedAt = undefined;
            await saveMistake(m);
          }
        }
        await removePendingPaper(pid);
        appState.pendingPapers = appState.pendingPapers.filter((p) => p.id !== pid);
        showToast('卷子已作废，题目已退回题池');
        renderApp();
        openArchiveSheet('pending_papers');
      });
    });
    el.querySelectorAll('[data-edit-mistake]').forEach((btn) => {
      btn.addEventListener('click', () => openEditMistakeSheet((btn as HTMLElement).dataset.editMistake!));
    });
  });
}

// ==================== 2 秒勾错批改弹窗 ====================
function openGradePaperSheet(paperId: string): void {
  const paper = appState.pendingPapers.find((p) => p.id === paperId);
  if (!paper) return;
  if (appState.gradingPaperId !== paperId) {
    appState.gradingPaperId = paperId;
    appState.gradingWrongIds = new Set();
    appState.gradingExpandedId = null;
  }
  const items = paper.itemIds
    .map((id) => appState.mistakes.find((m) => m.id === id))
    .filter((m): m is MistakeItem => Boolean(m));

  const body = `
    <div class="p-3 rounded-[18px] text-xs leading-relaxed" style="background:var(--p-accent-soft);color:var(--p-accent)">
      <strong>默认全对</strong>：拿着附页核对，只需把孩子<strong>依然做错</strong>的题点一下标红；拿不准大题可点“看原图/方法”。
    </div>

    <div class="space-y-2">
      ${items
        .map((m, i) => {
          const isWrong = appState.gradingWrongIds.has(m.id);
          const expanded = appState.gradingExpandedId === m.id;
          const mainKp = getKpById(m.kpIds[0]);
          const willBeStubborn = m.relapseCount + 1 >= 2;
          return `
            <div class="rounded-[18px] border overflow-hidden transition-all"
                 style="${isWrong ? 'background:var(--p-danger-soft);border-color:var(--p-danger)' : 'background:var(--p-ok-soft);border-color:var(--p-ok)'}">
              <button data-toggle-wrong="${escapeHtml(m.id)}" class="w-full text-left p-3 space-y-1">
                <div class="flex items-center justify-between text-xs font-bold gap-2">
                  <span>第 ${i + 1} 题 · ${QUESTION_TYPE_META[m.qType].label}</span>
                  <span style="color:${isWrong ? 'var(--p-danger)' : 'var(--p-ok)'}">
                    ${isWrong ? (willBeStubborn ? '✕ 依然错（进老大难）' : '✕ 依然错（标红待复练，再错进老大难）') : '✓ 做对了（消灭）'}
                  </span>
                </div>
                <div class="text-[11px] pt-1 space-y-1">
                  <div class="flex items-center justify-between gap-2" style="color:var(--p-muted)">
                    <span>参考核对</span>
                    <span class="opacity-75">[${m.answerSource === 'manual' ? '标准答案' : 'AI参考'}]</span>
                  </div>
                  ${renderAnswerKey(m.answerKey)}
                </div>
              </button>
              <div class="px-3 pb-2 flex justify-end">
                <button data-expand-grade="${escapeHtml(m.id)}" class="text-[11px] font-semibold underline" style="color:var(--p-accent)">
                  ${expanded ? '收起详情' : '拿不准？看原图/方法'}
                </button>
              </div>
              ${
                expanded
                  ? `<div class="px-3 pb-3 pt-1 border-t space-y-2 bg-white/70" style="border-color:var(--sub-border)">
                      <div class="text-xs leading-relaxed">${renderMixedLatex(m.stemLatex)}</div>
                      <div data-grade-img="${escapeHtml(m.id)}"></div>
                      ${
                        mainKp
                          ? `<div class="text-[11px] leading-relaxed space-y-1" style="color:var(--p-muted)">
                              <div><strong style="color:var(--p-fg)">${renderMixedLatex(mainKp.name)}：</strong>${
                                mainKp.solvingMethods?.[0]
                                  ? `${renderMixedLatex(mainKp.solvingMethods[0].title)}（${renderMixedLatex(mainKp.solvingMethods[0].trigger)}）`
                                  : renderMixedLatex(mainKp.methods.join('；'))
                              }</div>
                            </div>`
                          : ''
                      }
                    </div>`
                  : ''
              }
            </div>`;
        })
        .join('')}
    </div>

    <button id="btnFinishGrade" class="m3-btn w-full py-3 rounded-full text-white text-xs font-bold shadow-md sticky bottom-0"
            style="background:linear-gradient(135deg, var(--p-accent), var(--p-accent-2))">
      完成批改（消灭 ${items.length - appState.gradingWrongIds.size} 题 · 标红 ${appState.gradingWrongIds.size} 题）
    </button>
  `;

  openSheet(`批改：${paper.title}`, body, (el) => {
    if (appState.gradingExpandedId) {
      const targetId = appState.gradingExpandedId;
      void getMistakeImages(targetId).then((imgs) => {
        const slot = el.querySelector(`[data-grade-img="${CSS.escape(targetId)}"]`);
        const safeRaw = sanitizeImageDataUrl(imgs.rawImageDataUrl);
        if (slot && safeRaw) {
          slot.innerHTML = `<img src="${safeRaw}" class="w-full max-h-40 object-contain rounded-lg border border-slate-200 bg-white" />`;
        }
      });
    }
    el.querySelectorAll('[data-toggle-wrong]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = (btn as HTMLElement).dataset.toggleWrong!;
        if (appState.gradingWrongIds.has(id)) appState.gradingWrongIds.delete(id);
        else appState.gradingWrongIds.add(id);
        openGradePaperSheet(paperId);
      });
    });
    el.querySelectorAll('[data-expand-grade]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = (btn as HTMLElement).dataset.expandGrade!;
        appState.gradingExpandedId = appState.gradingExpandedId === id ? null : id;
        openGradePaperSheet(paperId);
      });
    });
    el.querySelector('#btnFinishGrade')?.addEventListener('click', async () => {
      let cleared = 0;
      let retryCount = 0;
      let stubbornCount = 0;
      for (const m of items) {
        if (appState.gradingWrongIds.has(m.id)) {
          m.relapseCount += 1;
          m.lastPrintedAt = undefined;
          m.nextReviewAt = Date.now() + THREE_DAYS_MS;
          if (m.relapseCount >= 2) stubbornCount++;
          else retryCount++;
        } else {
          m.reviewed = true;
          cleared++;
        }
        await saveMistake(m);
      }
      await removePendingPaper(paper.id);
      appState.pendingPapers = appState.pendingPapers.filter((p) => p.id !== paper.id);
      syncKpStatsInMemory();
      appState.gradingPaperId = null;
      appState.gradingWrongIds = new Set();
      appState.draftPaperIds = [];
      closeSheet();
      const parts = [`消灭 ${cleared} 题`];
      if (retryCount > 0) parts.push(`${retryCount} 题标红待复练`);
      if (stubbornCount > 0) parts.push(`${stubbornCount} 题进老大难`);
      showToast(`批改完成：${parts.join('，')}`);
      renderApp();
    });
  });
}

// ==================== 误录错题编辑 / 删除弹窗 ====================
function openEditMistakeSheet(mistakeId: string, existingDraft?: EditMistakeDraft): void {
  const m = appState.mistakes.find((x) => x.id === mistakeId);
  if (!m) return;
  const draft: EditMistakeDraft = existingDraft
    ? { ...existingDraft, kpIds: [...existingDraft.kpIds] }
    : {
        stem: m.stemLatex,
        ans: m.answerKey,
        qType: m.qType,
        grade: m.grade,
        kpIds: [...m.kpIds],
      };

  const body = `
    <div id="editRawImgSlot"></div>
    <div class="space-y-1.5">
      <div style="color:var(--p-muted)">题干（含 LaTeX 公式）</div>
      <div id="editStemPreview" class="sub-glass p-2.5 rounded-[14px] text-xs bg-white/75 math-prose overflow-x-auto">${draft.stem ? renderMixedLatex(draft.stem) : '<span style="color:var(--p-muted)">题干预览区</span>'}</div>
      <textarea id="editStem" rows="3" class="sub-glass w-full p-2.5 rounded-[14px] text-xs leading-relaxed font-mono">${escapeHtml(draft.stem)}</textarea>
    </div>
    <div class="space-y-1.5">
      <div style="color:var(--p-muted)">参考答案（修改后标为标准答案）</div>
      <div id="editAnsPreview" class="sub-glass p-2.5 rounded-[14px] text-xs bg-white/75 math-prose overflow-x-auto">${draft.ans ? renderAnswerKey(draft.ans) : '<span style="color:var(--p-muted)">答案预览区</span>'}</div>
      <textarea id="editAns" rows="4" class="sub-glass w-full p-2.5 rounded-[14px] text-xs leading-relaxed font-mono" placeholder="支持按小问分组：&#10;【答案】最终结果&#10;【思路】1~2句关键思路">${escapeHtml(draft.ans)}</textarea>
    </div>
    <div class="space-y-1">
      <div style="color:var(--p-muted)">所属年级</div>
      <div class="grid grid-cols-3 gap-1.5">
        ${([1, 2, 3] as Grade[])
          .map(
            (g) =>
              `<button data-edit-grade="${g}" class="m3-btn py-1.5 rounded-full font-semibold ${draft.grade === g ? 'text-white' : 'sub-glass'}" style="${draft.grade === g ? 'background:var(--p-accent)' : 'color:var(--p-muted)'}">${GRADE_LABELS[g]}</button>`
          )
          .join('')}
      </div>
    </div>
    <div class="space-y-1">
      <div style="color:var(--p-muted)">题型</div>
      <div class="grid grid-cols-4 gap-1.5">
        ${(['choice', 'fill', 'judge', 'solve'] as QuestionType[])
          .map(
            (qt) =>
              `<button data-edit-qt="${qt}" class="m3-btn py-1.5 rounded-full font-semibold ${draft.qType === qt ? 'text-white' : 'sub-glass'}" style="${draft.qType === qt ? 'background:var(--p-accent)' : 'color:var(--p-muted)'}">${QUESTION_TYPE_META[qt].shortLabel}</button>`
          )
          .join('')}
      </div>
    </div>
    <div class="flex items-center justify-between sub-glass p-2.5 rounded-[14px]">
      <span class="truncate">知识点：${escapeHtml(draft.kpIds.map((id) => getKpById(id)?.name ?? id).join('、') || '未选')}</span>
      <button id="btnEditKp" class="font-semibold shrink-0 ml-2" style="color:var(--p-accent)">修改</button>
    </div>
    <div class="grid grid-cols-2 gap-2 pt-1">
      <button id="btnDelMistake" class="m3-btn py-2.5 rounded-full font-semibold" style="background:var(--p-danger-soft);color:var(--p-danger)">删除此题</button>
      <button id="btnSaveEdit" class="m3-btn py-2.5 rounded-full font-bold text-white" style="background:var(--p-accent)">保存修改</button>
    </div>
  `;

  openSheet('编辑错题', body, (el) => {
    void getMistakeImages(m.id).then((imgs) => {
      const slot = el.querySelector('#editRawImgSlot');
      const safeRaw = sanitizeImageDataUrl(imgs.rawImageDataUrl);
      if (slot && safeRaw) {
        slot.innerHTML = `<img src="${safeRaw}" class="w-full max-h-40 object-contain rounded-2xl bg-white border border-slate-200" />`;
      }
    });

    const stemEl = el.querySelector('#editStem') as HTMLTextAreaElement;
    const stemPreviewEl = el.querySelector('#editStemPreview') as HTMLElement;
    const ansEl = el.querySelector('#editAns') as HTMLTextAreaElement;
    const ansPreviewEl = el.querySelector('#editAnsPreview') as HTMLElement;
    stemEl.addEventListener('input', () => {
      draft.stem = stemEl.value;
      stemPreviewEl.innerHTML = draft.stem
        ? renderMixedLatex(draft.stem)
        : '<span style="color:var(--p-muted)">题干预览区</span>';
    });
    ansEl.addEventListener('input', () => {
      draft.ans = ansEl.value;
      ansPreviewEl.innerHTML = draft.ans
        ? renderAnswerKey(draft.ans)
        : '<span style="color:var(--p-muted)">答案预览区</span>';
    });

    el.querySelectorAll('[data-edit-grade]').forEach((btn) => {
      btn.addEventListener('click', () => {
        draft.grade = Number((btn as HTMLElement).dataset.editGrade) as Grade;
        el.querySelectorAll('[data-edit-grade]').forEach((b) => {
          const active = Number((b as HTMLElement).dataset.editGrade) === draft.grade;
          (b as HTMLElement).style.background = active ? 'var(--p-accent)' : '';
          (b as HTMLElement).style.color = active ? '#fff' : 'var(--p-muted)';
          b.className = `m3-btn py-1.5 rounded-full font-semibold ${active ? 'text-white' : 'sub-glass'}`;
        });
      });
    });

    el.querySelectorAll('[data-edit-qt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        draft.qType = (btn as HTMLElement).dataset.editQt as QuestionType;
        el.querySelectorAll('[data-edit-qt]').forEach((b) => {
          const active = (b as HTMLElement).dataset.editQt === draft.qType;
          (b as HTMLElement).style.background = active ? 'var(--p-accent)' : '';
          (b as HTMLElement).style.color = active ? '#fff' : 'var(--p-muted)';
          b.className = `m3-btn py-1.5 rounded-full font-semibold ${active ? 'text-white' : 'sub-glass'}`;
        });
      });
    });

    el.querySelector('#btnEditKp')?.addEventListener('click', () => {
      draft.stem = stemEl.value;
      draft.ans = ansEl.value;
      openKpPickerSheet(
        draft.kpIds,
        (ids) => {
          openEditMistakeSheet(mistakeId, { ...draft, kpIds: ids });
        },
        m.subject
      );
    });

    el.querySelector('#btnDelMistake')?.addEventListener('click', async () => {
      await removeMistake(m.id);
      appState.mistakes = appState.mistakes.filter((x) => x.id !== m.id);
      appState.pendingPapers = appState.pendingPapers
        .map((p) => ({ ...p, itemIds: p.itemIds.filter((id) => id !== m.id) }))
        .filter((p) => p.itemIds.length > 0);
      syncKpStatsInMemory();
      appState.draftPaperIds = [];
      closeSheet();
      showToast('已删除并同步更新知识点统计');
      renderApp();
    });

    el.querySelector('#btnSaveEdit')?.addEventListener('click', async () => {
      const nextStem = stemEl.value.trim() || m.stemLatex;
      const nextAns = ansEl.value.trim();
      m.stemLatex = nextStem;
      if (nextAns !== m.answerKey) {
        m.answerKey = nextAns;
        m.answerSource = 'manual';
      }
      m.qType = draft.qType;
      m.grade = draft.grade;
      m.kpIds = draft.kpIds.length > 0 ? [...draft.kpIds] : m.kpIds;
      await saveMistake(m);
      syncKpStatsInMemory();
      appState.draftPaperIds = [];
      closeSheet();
      showToast('修改已保存');
      renderApp();
    });
  });
}

// ==================== A4 打印预览与导出 ====================
function openPrintPreviewSheet(items: MistakeItem[]): void {
  const preset = PAPER_MODE_PRESETS[appState.paperMode];
  const d = new Date();
  const paperTitle = `${d.getMonth() + 1}月${d.getDate()}日 ${preset.name}卷`;
  let num = 1;
  let hydratedItems: MistakeItem[] = items.map((m) => ({ ...m }));

  const sectionsHtml = (['choice', 'fill', 'judge', 'solve'] as QuestionType[])
    .map((t) => {
      const group = items.filter((m) => m.qType === t);
      if (group.length === 0) return '';
      return `
        <div class="space-y-2.5">
          <div class="text-xs font-bold text-slate-900">${QUESTION_TYPE_META[t].section}</div>
          ${group
            .map((m) => {
              const cur = num++;
              return `
                <div class="space-y-1">
                  <div class="text-xs leading-relaxed"><span class="font-bold">${cur}.</span> ${renderMixedLatex(m.stemLatex)}</div>
                  <div data-preview-diag="${escapeHtml(m.id)}"></div>
                  ${t === 'solve' ? `<div class="h-12 border-b border-dashed border-slate-300 flex items-end justify-end pb-0.5"><span class="text-[10px] text-slate-400">纸面独立作答区</span></div>` : ''}
                </div>`;
            })
            .join('')}
        </div>`;
    })
    .join('');

  const body = `
    <div class="paper-sheet rounded-2xl p-4 space-y-3.5 border border-slate-200">
      <div class="text-center border-b border-slate-300 pb-2">
        <div class="text-sm font-bold">${escapeHtml(getCurrentSubject().name)} · ${escapeHtml(preset.name)}错题重做卷</div>
        <div class="text-[11px] text-slate-500 mt-0.5">${GRADE_LABELS[appState.settings.currentGrade]} · 共 ${items.length} 题 · 纯净印刷体</div>
      </div>
      ${sectionsHtml}
    </div>

    ${
      appState.includeAnswerSheet
        ? `<div class="paper-sheet rounded-2xl p-4 space-y-2 border border-blue-200">
            <div class="flex items-center justify-between border-b border-slate-200 pb-1.5">
              <span class="text-xs font-bold text-blue-700">附页 · 家长核对单（撕下留存）</span>
              <span class="text-[10px] text-slate-400">对完勾选错题</span>
            </div>
            <div class="space-y-1.5 text-xs">
              ${items
                .map(
                  (m, i) => `
                  <div class="flex items-start justify-between gap-2 leading-relaxed pt-1 border-t border-slate-100 first:border-t-0 first:pt-0">
                    <div class="flex items-start gap-1.5 flex-1 min-w-0">
                      <span class="font-bold shrink-0">${i + 1}.</span>
                      <div class="flex-1 min-w-0">${renderAnswerKey(m.answerKey)}</div>
                    </div>
                    <span class="text-[10px] px-1.5 py-0.5 rounded shrink-0 ${
                      m.answerSource === 'manual' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                    }">${m.answerSource === 'manual' ? '标准答案' : 'AI参考'}</span>
                  </div>`
                )
                .join('')}
            </div>
          </div>`
        : ''
    }

    <div id="printActionArea" class="sticky bottom-0 space-y-2 pt-1">
      <button id="btnConfirmPrint" class="m3-btn w-full py-3 rounded-full text-white text-xs font-bold shadow-md"
              style="background:linear-gradient(135deg, var(--p-accent), var(--p-accent-2))">
        导出 PDF / 调用手机打印
      </button>
      <div id="printConfirmBox" class="hidden liquid-pill rounded-2xl p-3 space-y-2 border" style="border-color:var(--p-accent)">
        <div class="text-[11px] font-medium text-center" style="color:var(--p-muted)">
          若刚才取消了打印，点“暂不锁题”即可，题目不会被标记已打印
        </div>
        <div class="grid grid-cols-2 gap-2 text-xs">
          <button id="btnPrintCancelled" class="m3-btn sub-glass py-2 rounded-full font-semibold" style="color:var(--p-muted)">刚才取消了</button>
          <button id="btnPrintDone" class="m3-btn py-2 rounded-full text-white font-bold" style="background:var(--p-ok)">已打印 · 加入待批</button>
        </div>
      </div>
    </div>
  `;

  openSheet(`【${preset.name}】A4 打印预览`, body, (el) => {
    void getMistakeImagesBatch(items.map((m) => m.id)).then((imgMap) => {
      hydratedItems = items.map((m) => {
        const imgs = imgMap.get(m.id);
        const safeDiag = sanitizeImageDataUrl(imgs?.diagramImageDataUrl ?? m.diagramImageDataUrl);
        if (safeDiag) {
          const slot = el.querySelector(`[data-preview-diag="${CSS.escape(m.id)}"]`);
          if (slot) {
            slot.innerHTML = `<img src="${safeDiag}" class="max-h-28 max-w-[70%] object-contain border border-slate-200 rounded p-0.5 ml-4" />`;
          }
        }
        return {
          ...m,
          diagramImageDataUrl: safeDiag,
        };
      });
    });

    const btnPrint = el.querySelector('#btnConfirmPrint') as HTMLButtonElement;
    const confirmBox = el.querySelector('#printConfirmBox') as HTMLElement;

    btnPrint?.addEventListener('click', async () => {
      const html = buildPrintableExamHtml({
        subjectName: getCurrentSubject().name,
        grade: appState.settings.currentGrade,
        mode: appState.paperMode,
        items: hydratedItems,
        includeAnswerSheet: appState.includeAnswerSheet,
        paperTitle,
      });
      try {
        await exportExamPdf({ title: paperTitle, html });
        confirmBox.classList.remove('hidden');
        btnPrint.textContent = '重新调起打印预览';
        showToast('已拉起打印，完成后请点击下方「已打印 · 加入待批」');
      } catch (err) {
        showToast(err instanceof Error ? err.message : '打印调起失败');
      }
    });

    el.querySelector('#btnPrintCancelled')?.addEventListener('click', () => {
      confirmBox.classList.add('hidden');
      btnPrint.textContent = '导出 PDF / 调用手机打印';
      showToast('已取消入账，题目未被锁定');
    });

    el.querySelector('#btnPrintDone')?.addEventListener('click', async () => {
      const now = Date.now();
      for (const m of items) {
        m.lastPrintedAt = now;
        await saveMistake(m);
      }
      const pending: PendingPaper = {
        id: `paper_${now}`,
        subject: appState.settings.currentSubject,
        title: paperTitle,
        mode: appState.paperMode,
        grade: appState.settings.currentGrade,
        itemIds: items.map((m) => m.id),
        createdAt: now,
      };
      await savePendingPaper(pending);
      appState.pendingPapers.unshift(pending);
      appState.draftPaperIds = [];
      closeSheet();
      showToast(`已生成待批改「${paperTitle}」`);
      renderApp();
    });
  });
}

// ==================== 全局学科切换抽屉 ====================
function openSubjectDrawer(): void {
  const body = `
    <p class="text-[11px]" style="color:var(--p-muted)">
      已内置江苏新高考全部 9 科离线知识点与解题方法，各学科的数据、薄弱榜、错题柜与待批改卷完全隔离。也支持在设置中导入自定义 JSON 知识包。
    </p>
    <div class="grid grid-cols-2 gap-2">
      ${appState.subjects
        .map((s) => {
          const active = s.id === appState.settings.currentSubject;
          const safeC = sanitizeCssColor(s.color, '#2563eb');
          const safeC2 = sanitizeCssColor(s.accent2, '#6366f1');
          return `
            <button data-pick-subj="${escapeHtml(s.id)}" class="m3-btn p-3 rounded-[20px] text-left border transition-all flex items-start gap-2.5 ${
              s.available ? '' : 'opacity-65'
            }" style="${active ? `background:var(--p-accent-soft);border-color:${safeC}` : 'background:var(--sub-surface);border-color:var(--sub-border)'}">
              <div class="w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold text-xs shrink-0"
                   style="background:linear-gradient(135deg, ${safeC}, ${safeC2})">${escapeHtml(s.symbol)}</div>
              <div class="min-w-0">
                <div class="text-xs font-bold truncate">${escapeHtml(s.name)}</div>
                <div class="text-[10px] leading-snug mt-0.5 line-clamp-2" style="color:var(--p-muted)">${escapeHtml(s.available ? s.textbookNote : '待导入知识包')}</div>
              </div>
            </button>`;
        })
        .join('')}
    </div>
  `;
  openSheet('切换学科', body, (el) => {
    el.querySelectorAll('[data-pick-subj]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const sid = (btn as HTMLElement).dataset.pickSubj!;
        const target = appState.subjects.find((x) => x.id === sid);
        if (!target) return;
        if (!target.available) {
          showToast(`「${target.name}」暂未安装知识包，可在设置中导入 JSON 扩展`);
          return;
        }
        appState.settings = await saveSettings({ currentSubject: sid });
        appState.collapsedBooks.clear();
        appState.draftPaperIds = [];
        resetCapture();
        closeSheet();
        renderApp();
      });
    });
  });
}

// ==================== 设置弹窗（API + ZIP 完整备份 + 学科包导入） ====================
function openSettingsSheet(): void {
  const s = appState.settings;
  const body = `
    <div class="space-y-2.5">
      <div class="font-bold">唯一外部接口：多模态大模型 API</div>
      <div class="flex flex-wrap gap-1.5 text-[11px]">
        <button data-preset="deepseek" class="m3-btn px-2.5 py-1 rounded-full sub-glass font-medium">DeepSeek 视觉</button>
        <button data-preset="qwen" class="m3-btn px-2.5 py-1 rounded-full sub-glass font-medium">通义千问 Qwen-VL</button>
        <button data-preset="gemini" class="m3-btn px-2.5 py-1 rounded-full sub-glass font-medium">Gemini 兼容</button>
        <button data-preset="openai" class="m3-btn px-2.5 py-1 rounded-full sub-glass font-medium">OpenAI</button>
      </div>
      <label class="block space-y-1">
        <span style="color:var(--p-muted)">接口地址（OpenAI 兼容 Base URL）</span>
        <input id="setBaseUrl" type="text" value="${escapeHtml(s.apiBaseUrl)}" class="sub-glass w-full px-3 py-2 rounded-xl text-xs" />
      </label>
      <label class="block space-y-1">
        <span style="color:var(--p-muted)">模型名称</span>
        <input id="setModel" type="text" value="${escapeHtml(s.apiModel)}" class="sub-glass w-full px-3 py-2 rounded-xl text-xs" />
      </label>
      <label class="block space-y-1">
        <span style="color:var(--p-muted)">API Key（仅存本机，不上传任何服务器）</span>
        <input id="setKey" type="password" value="${escapeHtml(s.apiKey)}" placeholder="sk-..." class="sub-glass w-full px-3 py-2 rounded-xl text-xs" />
      </label>
      <div class="grid grid-cols-2 gap-2 pt-0.5">
        <button id="btnTestApi" class="m3-btn sub-glass py-2 rounded-full font-semibold">测试连通性</button>
        <button id="btnSaveApi" class="m3-btn py-2 rounded-full text-white font-bold" style="background:var(--p-accent)">保存配置</button>
      </div>
    </div>

    <div class="pt-3 border-t space-y-2" style="border-color:var(--sub-border)">
      <div class="font-bold">换机完整备份（ZIP 含全部配图与原图）</div>
      <p class="text-[11px] leading-relaxed" style="color:var(--p-muted)">
        为防止微信分享泄露密钥，导出的备份会自动剔除 API Key；恢复时会保留本机已有 Key。
      </p>
      <div class="grid grid-cols-2 gap-2">
        <button id="btnExportZip" class="m3-btn sub-glass py-2.5 rounded-full font-semibold">导出 ZIP 备份</button>
        <button id="btnImportZip" class="m3-btn sub-glass py-2.5 rounded-full font-semibold">导入恢复备份</button>
      </div>
    </div>

    <div class="pt-3 border-t space-y-2" style="border-color:var(--sub-border)">
      <div class="font-bold">导入自定义扩展学科（JSON 知识包）</div>
      <p class="text-[11px] leading-relaxed" style="color:var(--p-muted)">
        高中九科已全部内置；如需新增自定义扩展学科或替换定制考点包，可选择标准 JSON 导入。
      </p>
      <button id="btnImportPack" class="m3-btn sub-glass w-full py-2.5 rounded-full font-semibold" style="color:var(--p-accent)">
        选择自定义 JSON 知识包导入
      </button>
    </div>

    <div class="pt-2 text-center text-[11px]" style="color:var(--p-muted)">
      高中错题学情 v1.4.0 · 全九科(江苏) 离线学情版
    </div>
  `;

  openSheet('设置与备份（纯单机本地）', body, (el) => {
    const urlInput = el.querySelector('#setBaseUrl') as HTMLInputElement;
    const modelInput = el.querySelector('#setModel') as HTMLInputElement;
    const keyInput = el.querySelector('#setKey') as HTMLInputElement;

    el.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = (btn as HTMLElement).dataset.preset;
        if (p === 'deepseek') {
          urlInput.value = 'https://api.deepseek.com';
          modelInput.value = 'deepseek-flash';
        } else if (p === 'qwen') {
          urlInput.value = 'https://dashscope.aliyuncs.com/compatible-mode/v1';
          modelInput.value = 'qwen-vl-plus';
        } else if (p === 'gemini') {
          urlInput.value = 'https://generativelanguage.googleapis.com/v1beta/openai';
          modelInput.value = 'gemini-2.5-flash';
        } else if (p === 'openai') {
          urlInput.value = 'https://api.openai.com/v1';
          modelInput.value = 'gpt-4o-mini';
        }
      });
    });

    el.querySelector('#btnSaveApi')?.addEventListener('click', async () => {
      appState.settings = await saveSettings({
        apiBaseUrl: urlInput.value.trim(),
        apiModel: modelInput.value.trim(),
        apiKey: keyInput.value.trim(),
      });
      showToast('API 配置已保存至本机');
    });

    el.querySelector('#btnTestApi')?.addEventListener('click', async () => {
      const btn = el.querySelector('#btnTestApi') as HTMLButtonElement;
      btn.textContent = '测试中...';
      btn.disabled = true;
      try {
        await testApiConnection({
          ...appState.settings,
          apiBaseUrl: urlInput.value.trim(),
          apiModel: modelInput.value.trim(),
          apiKey: keyInput.value.trim(),
        });
        showToast('连接成功！接口可正常使用');
      } catch (err) {
        showToast(err instanceof Error ? err.message : '连接失败');
      } finally {
        btn.textContent = '测试连通性';
        btn.disabled = false;
      }
    });

    el.querySelector('#btnExportZip')?.addEventListener('click', async () => {
      try {
        showToast('正在打包 ZIP 备份（已自动剔除 API Key）...');
        const pkg = await exportFullBackupZip({
          format: Capacitor.isNativePlatform() ? 'base64' : 'blob',
        });
        await shareBackupFile(pkg);
        showToast(`已生成 ${pkg.filename}`);
      } catch (err) {
        showToast(err instanceof Error ? err.message : '备份导出失败');
      }
    });

    el.querySelector('#btnImportZip')?.addEventListener('click', async () => {
      const file = await pickZipFile();
      if (!file) return;
      try {
        const res = await importFullBackupZip(file);
        const hydrated = await initAndLoadAll();
        Object.assign(appState, hydrated, { draftPaperIds: [] });
        closeSheet();
        showToast(`已恢复 ${res.mistakeCount} 道错题与 ${res.paperCount} 张待批改卷`);
        renderApp();
      } catch (err) {
        showToast(err instanceof Error ? err.message : '恢复失败，请检查 ZIP 文件');
      }
    });

    el.querySelector('#btnImportPack')?.addEventListener('click', async () => {
      const text = await pickJsonFile();
      if (!text) return;
      try {
        const res = await importSubjectPack(text);
        const hydrated = await initAndLoadAll();
        Object.assign(appState, hydrated);
        showToast(`已导入「${res.subject.name}」（${res.count} 个知识点）`);
      } catch (err) {
        showToast(err instanceof Error ? err.message : '导入失败，请检查 JSON 格式');
      }
    });
  });
}

// ==================== Hardware Back Button Handling ====================
declare global {
  interface Window {
    __handleHardwareBack?: () => boolean;
  }
}

let lastBackPressAt = 0;

window.__handleHardwareBack = () => {
  const cropCancel = document.getElementById('cropCancel');
  if (cropCancel) {
    cropCancel.click();
    return true;
  }

  const diagCancel = document.getElementById('diagCancel');
  if (diagCancel) {
    diagCancel.click();
    return true;
  }

  if (document.getElementById('sheetOverlay')) {
    closeSheet();
    return true;
  }

  if (appState.tab === 'capture') {
    const c = appState.capture;
    if (c.step === 'done' && c.editingBatchItemId) {
      c.editingBatchItemId = undefined;
      c.step = 'batch';
      renderApp();
      return true;
    }
    if (
      c.step === 'error' ||
      c.step === 'done' ||
      c.step === 'batch' ||
      c.step === 'saved'
    ) {
      resetCapture();
      renderApp();
      return true;
    }
    if (c.step === 'loading') {
      showToast('正在识别中，请稍候…');
      return true;
    }
  }

  if (appState.tab !== 'dashboard') {
    appState.tab = 'dashboard';
    window.scrollTo({ top: 0, behavior: 'auto' });
    renderApp();
    return true;
  }

  const now = Date.now();
  if (now - lastBackPressAt < 2000) {
    return false;
  }
  lastBackPressAt = now;
  showToast('再按一次返回键退出应用');
  return true;
};

// ==================== Bootstrap ====================
async function boot(): Promise<void> {
  renderApp();
  const hydrated = await initAndLoadAll();
  appState.settings = hydrated.settings;
  appState.subjects = hydrated.subjects;
  appState.knowledgePoints = hydrated.knowledgePoints;
  appState.mistakes = hydrated.mistakes;
  appState.pendingPapers = hydrated.pendingPapers;
  appState.drafts = hydrated.drafts;
  appState.loaded = true;
  renderApp();

  if (hydrated.autoExpiredCount > 0) {
    showToast(`已自动将 ${hydrated.autoExpiredCount} 张超14天未批改旧卷退回题池`);
  }
}

void boot();
