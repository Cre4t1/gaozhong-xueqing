import {
  appState,
  formatRelativeTime,
  getCurrentSubject,
  getHeatMeta,
  getKpById,
  getSubjectKps,
  getVisibleKps,
  getVisibleMistakes,
  requestRender,
} from '../../app/state';
import { getSubjectMeta } from '../../data/subjectRegistry';
import { recomputeKpStats } from '../../db/storage';
import { escapeHtml, renderKpFormula, renderMixedLatex } from '../../utils/latex';
import { ICONS } from '../icons';
import { openKpDetailSheet } from '../sheets/kpSheets';

export function renderDashboard(container: HTMLElement): void {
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
    requestRender();
  });
  container.querySelector('#emptyGoGraph')?.addEventListener('click', () => {
    appState.tab = 'graph';
    requestRender();
  });
  container.querySelector('#dashToGraph')?.addEventListener('click', () => {
    appState.tab = 'graph';
    requestRender();
  });
  container.querySelector('#weakScopeActive')?.addEventListener('click', () => {
    appState.weakRankScope = 'active';
    requestRender();
  });
  container.querySelector('#weakScopeAll')?.addEventListener('click', () => {
    appState.weakRankScope = 'all';
    requestRender();
  });
  container.querySelector('#dashToPrint')?.addEventListener('click', () => {
    appState.tab = 'mistakes';
    requestRender();
  });
  container.querySelectorAll('[data-kp]').forEach((el) => {
    el.addEventListener('click', () => openKpDetailSheet((el as HTMLElement).dataset.kp!));
  });
}
