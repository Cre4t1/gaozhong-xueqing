import './styles/main.css';
import {
  GRADE_LABELS,
  appState,
  getCurrentSubject,
  registerRenderer,
  resetCapture,
  type TabKey,
} from './app/state';
import { getSubjectMeta } from './data/subjectRegistry';
import { initAndLoadAll, saveSettings } from './db/storage';
import type { Grade } from './types/models';
import { ICONS } from './ui/icons';
import { closeSheet, showToast } from './ui/sheet';
import { openSettingsSheet, openSubjectDrawer } from './ui/sheets/settingsSheets';
import { renderCapture } from './ui/tabs/capture';
import { renderDashboard } from './ui/tabs/dashboard';
import { renderGraph } from './ui/tabs/graph';
import { renderPaperTab } from './ui/tabs/paper';
import { escapeHtml } from './utils/latex';
import { sanitizeCssColor } from './utils/sanitize';

const rootEl = document.getElementById('app')!;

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

registerRenderer(renderApp);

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
