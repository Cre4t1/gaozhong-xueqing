import {
  GRADE_LABELS,
  appState,
  getHeatMeta,
  getKpById,
  getSubjectKps,
  getVisibleKps,
  requestRender,
} from '../../app/state';
import { getSubjectMeta } from '../../data/subjectRegistry';
import { sortKnowledgePointsByTextbook } from '../../db/storage';
import type { KnowledgePoint } from '../../types/models';
import { escapeHtml, renderMixedLatex } from '../../utils/latex';
import { openKpDetailSheet } from '../sheets/kpSheets';

export function renderGraph(container: HTMLElement): void {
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
    requestRender();
  });
  container.querySelector('#viewChapter')?.addEventListener('click', () => {
    appState.graphView = 'chapter';
    requestRender();
  });
  container.querySelectorAll('[data-toggle-book]').forEach((el) => {
    el.addEventListener('click', () => {
      const book = (el as HTMLElement).dataset.toggleBook!;
      if (appState.collapsedBooks.has(book)) appState.collapsedBooks.delete(book);
      else appState.collapsedBooks.add(book);
      requestRender();
    });
  });
  container.querySelectorAll('[data-kp]').forEach((el) => {
    el.addEventListener('click', () => openKpDetailSheet((el as HTMLElement).dataset.kp!));
  });
}
