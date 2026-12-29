import {
  GRADE_LABELS,
  THREE_DAYS_MS,
  appState,
  formatRelativeTime,
  getKpById,
  getSubjectPendingPapers,
  getVisibleMistakes,
  requestRender,
  syncKpStatsInMemory,
  type ArchivePool,
  type EditMistakeDraft,
} from '../../app/state';
import {
  getMistakeImages,
  removeMistake,
  removePendingPaper,
  saveMistake,
} from '../../db/storage';
import {
  QUESTION_TYPE_META,
  type Grade,
  type MistakeItem,
  type QuestionType,
} from '../../types/models';
import { escapeHtml, renderAnswerKey, renderMixedLatex } from '../../utils/latex';
import { sanitizeImageDataUrl } from '../../utils/sanitize';
import { closeSheet, openSheet, showToast } from '../sheet';
import { openKpPickerSheet } from './kpSheets';

export function openArchiveSheet(pool?: ArchivePool): void {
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
        requestRender();
        openArchiveSheet('pending_papers');
      });
    });
    el.querySelectorAll('[data-edit-mistake]').forEach((btn) => {
      btn.addEventListener('click', () => openEditMistakeSheet((btn as HTMLElement).dataset.editMistake!));
    });
  });
}

export function openGradePaperSheet(paperId: string): void {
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
      requestRender();
    });
  });
}

export function openEditMistakeSheet(mistakeId: string, existingDraft?: EditMistakeDraft): void {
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
      requestRender();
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
      requestRender();
    });
  });
}
