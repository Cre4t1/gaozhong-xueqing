import {
  appState,
  formatRelativeTime,
  getKpById,
  getSubjectPendingPapers,
  getVisibleMistakes,
  requestRender,
} from '../../app/state';
import {
  buildSmartPaper,
  isPrintedRecently,
  pickReplacementQuestion,
} from '../../services/paperBuilder';
import {
  PAPER_MODE_PRESETS,
  QUESTION_TYPE_META,
  type MistakeItem,
  type PaperMode,
  type QuestionType,
} from '../../types/models';
import { escapeHtml, renderMixedLatex } from '../../utils/latex';
import { ICONS } from '../icons';
import { showToast } from '../sheet';
import { openArchiveSheet, openGradePaperSheet } from '../sheets/mistakeSheets';
import { openPrintPreviewSheet } from '../sheets/printPreview';

export function rebuildDraftPaper(silent: boolean): void {
  const res = buildSmartPaper({
    mistakes: appState.mistakes,
    subject: appState.settings.currentSubject,
    grade: appState.settings.currentGrade,
    mode: appState.paperMode,
    skipRecentPrint: appState.skipRecentPrint,
  });
  appState.draftPaperIds = res.items.map((x) => x.id);
  appState.draftPaperFallbackRecent = res.fallbackToRecent;
  appState.draftPaperKpCapped = res.kpCapped;
  if (!silent) {
    showToast(
      res.items.length > 0
        ? res.fallbackToRecent
          ? `题池均为近期已打题，已自动放宽生成 ${res.items.length} 题`
          : res.kpCapped
          ? `待打池仅含 ${res.uniqueKpCount} 个考点，已控重配出 ${res.items.length} 题`
          : `已生成【${PAPER_MODE_PRESETS[appState.paperMode].name}】${res.items.length}题，覆盖${res.uniqueKpCount}个考点`
        : '待消灭池暂无错题，先去拍几道错题吧'
    );
  }
}

export function renderPaperTab(container: HTMLElement): void {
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

  const uniqueKpCount = new Set(paperItems.map((m) => m.kpIds[0] ?? m.id)).size;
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

      ${
        paperItems.length > 0
          ? `<button id="btnPreviewPrint" class="m3-btn w-full py-3 rounded-full text-white text-xs font-bold shadow-lg"
                    style="background:linear-gradient(135deg, var(--p-accent), var(--p-accent-2))">
              预览 & 导出【${PAPER_MODE_PRESETS[appState.paperMode].name}】A4 卷（${paperItems.length} 题）
            </button>`
          : ''
      }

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
      ${
        appState.draftPaperKpCapped && paperItems.length > 0
          ? `<div class="text-[11px] text-center px-2 py-1 rounded-xl" style="background:var(--p-accent-soft);color:var(--p-accent)">
              待打池仅含 ${uniqueKpCount} 个考点，为防扎堆已控重配出 ${paperItems.length} 题（同考点最多 2 题）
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
          <span class="font-bold">已配好（${paperItems.length} 题 · ${uniqueKpCount} 考点）</span>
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
      </section>`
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
      requestRender();
    });
  });
  container.querySelector('#toggleSkipRecent')?.addEventListener('click', () => {
    appState.skipRecentPrint = !appState.skipRecentPrint;
    rebuildDraftPaper(true);
    requestRender();
  });
  container.querySelector('#toggleAnswerSheet')?.addEventListener('click', () => {
    appState.includeAnswerSheet = !appState.includeAnswerSheet;
    requestRender();
  });
  container.querySelector('#btnRebuildPaper')?.addEventListener('click', () => {
    rebuildDraftPaper(false);
    requestRender();
  });
  container.querySelector('#btnEmptyPaperCap')?.addEventListener('click', () => {
    appState.tab = 'capture';
    requestRender();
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
      requestRender();
    });
  });
  container.querySelector('#btnPreviewPrint')?.addEventListener('click', () => {
    openPrintPreviewSheet(paperItems);
  });
}
