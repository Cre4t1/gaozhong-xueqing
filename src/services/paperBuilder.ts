import {
  PAPER_MODE_PRESETS,
  QUESTION_TYPE_META,
  type Grade,
  type MistakeItem,
  type PaperMode,
  type QuestionType,
} from '../types/models';

const RECENT_PRINT_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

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
  typeCounts: Record<QuestionType, number>;
}

export function isPrintedRecently(m: MistakeItem, now = Date.now()): boolean {
  return Boolean(m.lastPrintedAt && now - m.lastPrintedAt < RECENT_PRINT_WINDOW_MS);
}

/**
 * Interleaved exam paper builder:
 * 1. Scores un-cleared mistakes by relapse weight + due status + mode bias.
 * 2. Round 1 strictly enforces one question per primary knowledge point AND respects question type quotas.
 * 3. Round 2 fills any remaining slots by score so scarce question types never cause an error.
 * 4. Final output follows real exam order: choice -> fill -> judge -> solve.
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
  const usedPrimaryKps = new Set<string>();
  const typeCounts: Record<QuestionType, number> = {
    choice: 0,
    fill: 0,
    judge: 0,
    solve: 0,
  };
  const target = Math.min(preset.target, scored.length);

  // Round 1: respect quota + spread across distinct knowledge points
  for (const { m } of scored) {
    if (picked.length >= target) break;
    const primaryKp = m.kpIds[0] ?? m.id;
    if (typeCounts[m.qType] < preset.quotas[m.qType] && !usedPrimaryKps.has(primaryKp)) {
      picked.push(m);
      pickedIds.add(m.id);
      usedPrimaryKps.add(primaryKp);
      typeCounts[m.qType]++;
    }
  }

  // Round 2: relax distinct-KP constraint while keeping type quota
  for (const { m } of scored) {
    if (picked.length >= target) break;
    if (!pickedIds.has(m.id) && typeCounts[m.qType] < preset.quotas[m.qType]) {
      picked.push(m);
      pickedIds.add(m.id);
      typeCounts[m.qType]++;
    }
  }

  // Round 3: fill remaining target count regardless of type quota (auto-fallback)
  for (const { m } of scored) {
    if (picked.length >= target) break;
    if (!pickedIds.has(m.id)) {
      picked.push(m);
      pickedIds.add(m.id);
      typeCounts[m.qType]++;
    }
  }

  // Final real exam section ordering
  picked.sort((a, b) => QUESTION_TYPE_META[a.qType].order - QUESTION_TYPE_META[b.qType].order);

  const uniqueKpCount = new Set(picked.map((m) => m.kpIds[0] ?? m.id)).size;

  return { items: picked, uniqueKpCount, recentSkippedCount, fallbackToRecent, typeCounts };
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

  let candidates = mistakes.filter(
    (m) => m.subject === subject && m.grade <= grade && !m.reviewed && !used.has(m.id)
  );
  if (skipRecentPrint) {
    const fresh = candidates.filter((m) => !isPrintedRecently(m, now));
    if (fresh.length > 0) candidates = fresh;
  }
  if (candidates.length === 0) return null;

  const sameTypeDiffKp = candidates.filter(
    (c) => c.qType === replacingItem.qType && c.kpIds[0] !== replacingItem.kpIds[0]
  );
  const diffKp = candidates.filter((c) => c.kpIds[0] !== replacingItem.kpIds[0]);
  const sameType = candidates.filter((c) => c.qType === replacingItem.qType);
  const pool =
    sameTypeDiffKp.length > 0
      ? sameTypeDiffKp
      : sameType.length > 0
      ? sameType
      : diffKp.length > 0
      ? diffKp
      : candidates;

  return pool[Math.floor(Math.random() * pool.length)] ?? null;
}
