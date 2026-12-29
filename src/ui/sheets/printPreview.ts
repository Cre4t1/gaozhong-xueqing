import {
  GRADE_LABELS,
  appState,
  getCurrentSubject,
  requestRender,
} from '../../app/state';
import {
  getMistakeImagesBatch,
  saveMistake,
  savePendingPaper,
} from '../../db/storage';
import {
  buildPrintableExamHtml,
  exportAndShareExamPdf,
  exportExamPdf,
} from '../../services/printExport';
import {
  PAPER_MODE_PRESETS,
  QUESTION_TYPE_META,
  type MistakeItem,
  type PendingPaper,
  type QuestionType,
} from '../../types/models';
import { escapeHtml, renderAnswerKey, renderMixedLatex } from '../../utils/latex';
import { sanitizeImageDataUrl } from '../../utils/sanitize';
import { closeSheet, openSheet, showToast } from '../sheet';

export function openPrintPreviewSheet(items: MistakeItem[]): void {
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

  // Action bar placed at the TOP so parents can export/share immediately without scrolling
  const body = `
    <div id="printActionArea" class="space-y-2">
      <button id="btnSharePdf" class="m3-btn w-full py-3 rounded-full text-white text-xs font-bold shadow-md"
              style="background:linear-gradient(135deg, var(--p-accent), var(--p-accent-2))">
        一键分享 PDF（发微信 / 打印店）
      </button>
      <button id="btnSystemPrint" class="m3-btn sub-glass w-full py-2 rounded-full text-xs font-semibold"
              style="color:var(--p-muted)">
        调用系统直接打印
      </button>
      <div id="printConfirmBox" class="hidden liquid-pill rounded-2xl p-3 space-y-2 border" style="border-color:var(--p-accent)">
        <div class="text-[11px] font-medium text-center" style="color:var(--p-muted)">
          若刚才取消了导出/打印，点“刚才取消了”即可，题目不会被标记已打印
        </div>
        <div class="grid grid-cols-2 gap-2 text-xs">
          <button id="btnPrintCancelled" class="m3-btn sub-glass py-2 rounded-full font-semibold" style="color:var(--p-muted)">刚才取消了</button>
          <button id="btnPrintDone" class="m3-btn py-2 rounded-full text-white font-bold" style="background:var(--p-ok)">已导出 · 加入待批</button>
        </div>
      </div>
    </div>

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
  `;

  openSheet(`【${preset.name}】A4 打印预览`, body, (el) => {
    let imagesResolved = false;
    const imagesReadyPromise = getMistakeImagesBatch(items.map((m) => m.id))
      .then((imgMap) => {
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
      })
      .catch(() => {
        // Safely fall back to whatever inline images are already on items so export never hangs
      })
      .finally(() => {
        imagesResolved = true;
      });

    const btnSharePdf = el.querySelector('#btnSharePdf') as HTMLButtonElement;
    const btnSystemPrint = el.querySelector('#btnSystemPrint') as HTMLButtonElement;
    const confirmBox = el.querySelector('#printConfirmBox') as HTMLElement;

    const getExamParams = () => ({
      subjectName: getCurrentSubject().name,
      grade: appState.settings.currentGrade,
      mode: appState.paperMode,
      items: hydratedItems,
      includeAnswerSheet: appState.includeAnswerSheet,
      paperTitle,
    });

    btnSharePdf?.addEventListener('click', async () => {
      const origText = btnSharePdf.textContent || '一键分享 PDF（发微信 / 打印店）';
      btnSharePdf.disabled = true;
      btnSystemPrint.disabled = true;
      try {
        if (!imagesResolved) {
          btnSharePdf.textContent = '准备配图...';
          await imagesReadyPromise;
        }
        btnSharePdf.textContent = '正在生成 A4 PDF...';
        await exportAndShareExamPdf(getExamParams());
        confirmBox.classList.remove('hidden');
        btnSharePdf.textContent = '再次分享 PDF（发微信 / 打印店）';
        showToast('已生成 PDF，完成后请点上方「已导出 · 加入待批」');
      } catch (err) {
        btnSharePdf.textContent = origText;
        showToast(err instanceof Error ? err.message : 'PDF 生成失败，可改用系统直接打印');
      } finally {
        btnSharePdf.disabled = false;
        btnSystemPrint.disabled = false;
      }
    });

    btnSystemPrint?.addEventListener('click', async () => {
      const origText = btnSystemPrint.textContent || '调用系统直接打印';
      btnSharePdf.disabled = true;
      btnSystemPrint.disabled = true;
      try {
        if (!imagesResolved) {
          btnSystemPrint.textContent = '准备配图...';
          await imagesReadyPromise;
        }
        const html = buildPrintableExamHtml(getExamParams());
        await exportExamPdf({ title: paperTitle, html });
        confirmBox.classList.remove('hidden');
        btnSystemPrint.textContent = '重新调起系统打印';
        showToast('已拉起系统打印，完成后请点上方「已导出 · 加入待批」');
      } catch (err) {
        btnSystemPrint.textContent = origText;
        showToast(err instanceof Error ? err.message : '打印调起失败');
      } finally {
        btnSharePdf.disabled = false;
        btnSystemPrint.disabled = false;
      }
    });

    el.querySelector('#btnPrintCancelled')?.addEventListener('click', () => {
      confirmBox.classList.add('hidden');
      btnSharePdf.textContent = '一键分享 PDF（发微信 / 打印店）';
      btnSystemPrint.textContent = '调用系统直接打印';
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
      requestRender();
    });
  });
}
