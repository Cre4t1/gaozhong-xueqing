import {
  PAPER_MODE_PRESETS,
  QUESTION_TYPE_META,
  type Grade,
  type MistakeItem,
  type PaperMode,
  type QuestionType,
} from '../types/models';

const RECENT_PRINT_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
export const MAX_PER_PRIMARY_KP = 2;

export interface BuildPaperOptions {
  mistakes: MistakeItem[];
  subject: string;
  grade: Grade;
  mode: PaperMode;
  skipRecentPrint: boolean;
  now?: number;
  randomSeed?: () => number;
}

export interface BuildPaperResult {
  items: MistakeItem[];
  uniqueKpCount: number;
  recentSkippedCount: number;
  fallbackToRecent: boolean;
  kpCapped: boolean;
  typeCounts: Record<QuestionType, number>;
}

export function isPrintedRecently(m: MistakeItem, now = Date.now()): boolean {
  return Boolean(m.lastPrintedAt && now - m.lastPrintedAt < RECENT_PRINT_WINDOW_MS);
}

/**
 * Interleaved exam paper builder with strict knowledge-point diversification:
 * Priority: distinct knowledge points > question type quotas > score.
 * Hard cap: at most MAX_PER_PRIMARY_KP (2) questions sharing the same primary KP per paper.
 */
export function buildSmartPaper(options: BuildPaperOptions): BuildPaperResult {
  const { mistakes, subject, grade, mode, skipRecentPrint } = options;
  const now = options.now ?? Date.now();
  const rand = options.randomSeed ?? Math.random;
  const preset = PAPER_MODE_PRESETS[mode];

  const allPool = mistakes.filter(
    (m) => m.subject === subject && m.grade <= grade && !m.reviewed
  );
  const recentSkippedCount = allPool.filter((m) => isPrintedRecently(m, now)).length;

  let pool = allPool;
  let fallbackToRecent = false;
  if (skipRecentPrint) {
    const fresh = allPool.filter((m) => !isPrintedRecently(m, now));
    if (fresh.length > 0) {
      pool = fresh;
    } else if (allPool.length > 0) {
      fallbackToRecent = true;
    }
  }

  const scored = pool
    .map((m) => {
      const isDue = Boolean(m.nextReviewAt && m.nextReviewAt <= now);
      let score = m.relapseCount * 2.5 + (isDue ? 4 : 0);
      if (mode === 'weekly') {
        const ageDays = (now - m.createdAt) / (24 * 60 * 60 * 1000);
        if (ageDays <= 14) score += 3.5;
        if (isDue) score += 3;
      } else if (mode === 'monthly') {
        if (m.relapseCount >= 2) score += 4;
      } else {
        score += m.relapseCount * 1.5;
      }
      return { m, score: score + rand() * 1.05 };
    })
    .sort((a, b) => b.score - a.score);

  const picked: MistakeItem[] = [];
  const pickedIds = new Set<string>();
  const primaryKpCounts = new Map<string, number>();
  const usedAnyKps = new Set<string>();
  const typeCounts: Record<QuestionType, number> = {
    choice: 0,
    fill: 0,
    judge: 0,
    solve: 0,
  };
  const target = Math.min(preset.target, scored.length);

  const getPrimaryKp = (m: MistakeItem): string => m.kpIds[0] ?? m.id;
  const pickItem = (m: MistakeItem): void => {
    const primary = getPrimaryKp(m);
    picked.push(m);
    pickedIds.add(m.id);
    primaryKpCounts.set(primary, (primaryKpCounts.get(primary) ?? 0) + 1);
    for (const kp of m.kpIds) {
      usedAnyKps.add(kp);
    }
    typeCounts[m.qType]++;
  };

  // Round 1a: quota not full + primary KP unseen + no overlap with any secondary KP
  for (const { m } of scored) {
    if (picked.length >= target) break;
    const primary = getPrimaryKp(m);
    const hasSecondaryOverlap = m.kpIds.some((kp) => usedAnyKps.has(kp));
    if (
      typeCounts[m.qType] < preset.quotas[m.qType] &&
      !primaryKpCounts.has(primary) &&
      !hasSecondaryOverlap
    ) {
      pickItem(m);
    }
  }

  // Round 1b: quota not full + primary KP unseen
  for (const { m } of scored) {
    if (picked.length >= target) break;
    const primary = getPrimaryKp(m);
    if (
      !pickedIds.has(m.id) &&
      typeCounts[m.qType] < preset.quotas[m.qType] &&
      !primaryKpCounts.has(primary)
    ) {
      pickItem(m);
    }
  }

  // Round 2: relax type quota, strictly require unseen primary KP so diverse KPs always win
  for (const { m } of scored) {
    if (picked.length >= target) break;
    const primary = getPrimaryKp(m);
    if (!pickedIds.has(m.id) && !primaryKpCounts.has(primary)) {
      pickItem(m);
    }
  }

  // Round 3: fill remaining slots by least-used primary KP, hard-capped at MAX_PER_PRIMARY_KP (2)
  while (picked.length < target) {
    let best: { m: MistakeItem; score: number } | null = null;
    let bestCount = Infinity;
    let bestQuotaOpen = false;
    for (const entry of scored) {
      const { m, score } = entry;
      if (pickedIds.has(m.id)) continue;
      const count = primaryKpCounts.get(getPrimaryKp(m)) ?? 0;
      if (count >= MAX_PER_PRIMARY_KP) continue;
      const quotaOpen = typeCounts[m.qType] < preset.quotas[m.qType];
      const isBetter =
        count < bestCount ||
        (count === bestCount && quotaOpen && !bestQuotaOpen) ||
        (count === bestCount && quotaOpen === bestQuotaOpen && (!best || score > best.score));
      if (isBetter) {
        best = entry;
        bestCount = count;
        bestQuotaOpen = quotaOpen;
      }
    }
    if (!best) break;
    pickItem(best.m);
  }

  // Final real exam section ordering
  picked.sort((a, b) => QUESTION_TYPE_META[a.qType].order - QUESTION_TYPE_META[b.qType].order);

  const uniqueKpCount = new Set(picked.map((m) => getPrimaryKp(m))).size;
  const kpCapped = picked.length < target;

  return {
    items: picked,
    uniqueKpCount,
    recentSkippedCount,
    fallbackToRecent,
    kpCapped,
    typeCounts,
  };
}

export function pickReplacementQuestion(params: {
  mistakes: MistakeItem[];
  subject: string;
  grade: Grade;
  currentIds: string[];
  replacingItem: MistakeItem;
  skipRecentPrint: boolean;
  now?: number;
}): MistakeItem | null {
  const { mistakes, subject, grade, currentIds, replacingItem, skipRecentPrint } = params;
  const now = params.now ?? Date.now();
  const used = new Set(currentIds);

  // Count primary KPs already present across the rest of the paper (excluding item being replaced)
  const paperKpCounts = new Map<string, number>();
  for (const id of currentIds) {
    if (id === replacingItem.id) continue;
    const item = mistakes.find((x) => x.id === id);
    if (!item) continue;
    const pk = item.kpIds[0] ?? item.id;
    paperKpCounts.set(pk, (paperKpCounts.get(pk) ?? 0) + 1);
  }

  let candidates = mistakes.filter(
    (m) => m.subject === subject && m.grade <= grade && !m.reviewed && !used.has(m.id)
  );
  if (skipRecentPrint) {
    const fresh = candidates.filter((m) => !isPrintedRecently(m, now));
    if (fresh.length > 0) candidates = fresh;
  }
  if (candidates.length === 0) return null;

  const getCount = (m: MistakeItem): number => paperKpCounts.get(m.kpIds[0] ?? m.id) ?? 0;

  // Prefer unseen KPs across the entire paper first, then under cap (< MAX_PER_PRIMARY_KP)
  const unseenSameType = candidates.filter(
    (c) => getCount(c) === 0 && c.qType === replacingItem.qType
  );
  const unseenAnyType = candidates.filter((c) => getCount(c) === 0);
  const underCapSameType = candidates.filter(
    (c) => getCount(c) < MAX_PER_PRIMARY_KP && c.qType === replacingItem.qType
  );
  const underCapAnyType = candidates.filter((c) => getCount(c) < MAX_PER_PRIMARY_KP);
  const sameType = candidates.filter((c) => c.qType === replacingItem.qType);

  const pool =
    unseenSameType.length > 0
      ? unseenSameType
      : unseenAnyType.length > 0
      ? unseenAnyType
      : underCapSameType.length > 0
      ? underCapSameType
      : underCapAnyType.length > 0
      ? underCapAnyType
      : sameType.length > 0
      ? sameType
      : candidates;

  return pool[Math.floor(Math.random() * pool.length)] ?? null;
}
