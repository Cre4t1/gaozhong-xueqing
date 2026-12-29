import {
  GRADE_LABELS,
  appState,
  getHeatMeta,
  getKpById,
  formatRelativeTime,
} from '../../app/state';
import { getSubjectMeta } from '../../data/subjectRegistry';
import { QUESTION_TYPE_META, type KnowledgePoint } from '../../types/models';
import { escapeHtml, renderKpFormula, renderMixedLatex } from '../../utils/latex';
import { closeSheet, openSheet } from '../sheet';
import { openEditMistakeSheet } from './mistakeSheets';

export function openKpDetailSheet(kpId: string): void {
  const kp = getKpById(kpId);
  if (!kp) return;
  const subjMeta = getSubjectMeta(kp.subject);
  const hm = getHeatMeta(kp);
  const prereqs = kp.prereqIds
    .map((id) => getKpById(id))
    .filter((x): x is KnowledgePoint => Boolean(x));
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

export function openKpPickerSheet(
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
