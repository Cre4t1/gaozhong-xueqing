import JSZip from 'jszip';
import { BUILTIN_SUBJECTS } from '../data/subjects';
import {
  ALL_BUILTIN_KP_MAP,
  ALL_BUILTIN_KPS,
  BUILTIN_GRAPH_VERSION,
  getSubjectMeta,
} from '../data/subjectRegistry';
import type {
  AppSettings,
  Grade,
  KnowledgePoint,
  MistakeItem,
  OfflineDraft,
  PendingPaper,
  QuestionType,
  SubjectConfig,
  SubjectPackPayload,
} from '../types/models';
import { dataUrlToUint8Array, uint8ArrayToDataUrl } from '../utils/imageEnhance';
import {
  sanitizeCssColor,
  sanitizeIdentifier,
  sanitizeImageDataUrl,
} from '../utils/sanitize';

const DB_NAME = 'gaozhong_xueqing_db';
const DB_VERSION = 2;
const STORES = {
  settings: 'settings',
  subjects: 'subjects',
  knowledgePoints: 'knowledge_points',
  mistakes: 'mistakes',
  mistakeImages: 'mistake_images',
  pendingPapers: 'pending_papers',
  drafts: 'offline_drafts',
} as const;

const MAX_ZIP_BYTES = 150 * 1024 * 1024;
const MAX_ZIP_ENTRIES = 2500;
const MAX_BACKUP_JSON_BYTES = 15 * 1024 * 1024;
const MAX_SINGLE_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_TOTAL_IMAGES_BYTES = 150 * 1024 * 1024;
const MAX_IMAGE_CACHE = 24;

export interface MistakeImageRecord {
  id: string;
  rawImageDataUrl?: string;
  diagramImageDataUrl?: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  apiBaseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
  apiModel: 'qwen-vl-plus',
  apiKey: '',
  currentSubject: 'math',
  currentGrade: 2,
};

let dbPromise: Promise<IDBDatabase> | null = null;
const imageCache = new Map<string, { rawImageDataUrl?: string; diagramImageDataUrl?: string }>();

function cacheSet(
  id: string,
  val: { rawImageDataUrl?: string; diagramImageDataUrl?: string }
): void {
  if (imageCache.has(id)) imageCache.delete(id);
  imageCache.set(id, val);
  while (imageCache.size > MAX_IMAGE_CACHE) {
    const oldestKey = imageCache.keys().next().value;
    if (oldestKey === undefined) break;
    imageCache.delete(oldestKey);
  }
}

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORES.settings)) {
        db.createObjectStore(STORES.settings, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORES.subjects)) {
        db.createObjectStore(STORES.subjects, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.knowledgePoints)) {
        const s = db.createObjectStore(STORES.knowledgePoints, { keyPath: 'id' });
        s.createIndex('by_subject', 'subject', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.mistakes)) {
        const s = db.createObjectStore(STORES.mistakes, { keyPath: 'id' });
        s.createIndex('by_subject', 'subject', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.mistakeImages)) {
        db.createObjectStore(STORES.mistakeImages, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.pendingPapers)) {
        const s = db.createObjectStore(STORES.pendingPapers, { keyPath: 'id' });
        s.createIndex('by_subject', 'subject', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.drafts)) {
        const s = db.createObjectStore(STORES.drafts, { keyPath: 'id' });
        s.createIndex('by_subject', 'subject', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function getAll<T>(storeName: string): Promise<T[]> {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).getAll();
        req.onsuccess = () => resolve(req.result as T[]);
        req.onerror = () => reject(req.error);
      })
  );
}

function getItem<T>(storeName: string, key: string): Promise<T | undefined> {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).get(key);
        req.onsuccess = () => resolve(req.result as T | undefined);
        req.onerror = () => reject(req.error);
      })
  );
}

function putItem<T>(storeName: string, value: T): Promise<void> {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).put(value);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      })
  );
}

function putMany<T>(storeName: string, items: T[]): Promise<void> {
  if (items.length === 0) return Promise.resolve();
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        for (const item of items) {
          store.put(item);
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      })
  );
}

function deleteItem(storeName: string, key: string): Promise<void> {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).delete(key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      })
  );
}

function stripInlineImages(item: MistakeItem): MistakeItem {
  const { rawImageDataUrl, diagramImageDataUrl, ...rest } = item;
  return {
    ...rest,
    hasRawImage: item.hasRawImage ?? Boolean(sanitizeImageDataUrl(rawImageDataUrl)),
    hasDiagramImage: item.hasDiagramImage ?? Boolean(sanitizeImageDataUrl(diagramImageDataUrl)),
  };
}

function sanitizeSubject(raw: SubjectConfig): SubjectConfig {
  const fallback = BUILTIN_SUBJECTS.find((s) => s.id === raw.id);
  return {
    ...raw,
    id: sanitizeIdentifier(raw.id) || 'custom',
    name: String(raw.name ?? '').trim().slice(0, 40) || '未命名学科',
    short: String(raw.short ?? raw.name ?? '科').trim().slice(0, 2) || '科',
    symbol: String(raw.symbol ?? '学').trim().slice(0, 2) || '学',
    color: sanitizeCssColor(raw.color, fallback?.color ?? '#2563eb'),
    accent2: sanitizeCssColor(raw.accent2, fallback?.accent2 ?? '#6366f1'),
    available: Boolean(raw.available),
    textbookNote: String(raw.textbookNote ?? '').trim().slice(0, 120),
    isCustom: Boolean(raw.isCustom),
  };
}

function sanitizeGrade(raw: unknown, fallback: Grade = 2): Grade {
  const n = Number(raw);
  return n === 1 || n === 2 || n === 3 ? n : fallback;
}

function sanitizeQType(raw: unknown): QuestionType {
  return raw === 'choice' || raw === 'fill' || raw === 'judge' || raw === 'solve' ? raw : 'solve';
}

export async function getMistakeImages(
  id: string
): Promise<{ rawImageDataUrl?: string; diagramImageDataUrl?: string }> {
  const cached = imageCache.get(id);
  if (cached) return cached;
  const rec = await getItem<MistakeImageRecord>(STORES.mistakeImages, id);
  const val = {
    rawImageDataUrl: sanitizeImageDataUrl(rec?.rawImageDataUrl),
    diagramImageDataUrl: sanitizeImageDataUrl(rec?.diagramImageDataUrl),
  };
  cacheSet(id, val);
  return val;
}

export async function getMistakeImagesBatch(
  ids: string[]
): Promise<Map<string, { rawImageDataUrl?: string; diagramImageDataUrl?: string }>> {
  const result = new Map<string, { rawImageDataUrl?: string; diagramImageDataUrl?: string }>();
  const missing: string[] = [];
  for (const id of ids) {
    const cached = imageCache.get(id);
    if (cached) result.set(id, cached);
    else missing.push(id);
  }
  if (missing.length === 0) return result;

  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORES.mistakeImages, 'readonly');
    const store = tx.objectStore(STORES.mistakeImages);
    for (const id of missing) {
      const req = store.get(id);
      req.onsuccess = () => {
        const rec = req.result as MistakeImageRecord | undefined;
        const val = {
          rawImageDataUrl: sanitizeImageDataUrl(rec?.rawImageDataUrl),
          diagramImageDataUrl: sanitizeImageDataUrl(rec?.diagramImageDataUrl),
        };
        cacheSet(id, val);
        result.set(id, val);
      };
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  return result;
}

export async function saveMistakeImages(
  id: string,
  imgs: { rawImageDataUrl?: string; diagramImageDataUrl?: string }
): Promise<void> {
  const cleanRaw = sanitizeImageDataUrl(imgs.rawImageDataUrl);
  const cleanDiag = sanitizeImageDataUrl(imgs.diagramImageDataUrl);
  if (!cleanRaw && !cleanDiag) {
    await deleteItem(STORES.mistakeImages, id);
    imageCache.delete(id);
    return;
  }
  await putItem<MistakeImageRecord>(STORES.mistakeImages, {
    id,
    rawImageDataUrl: cleanRaw,
    diagramImageDataUrl: cleanDiag,
  });
  cacheSet(id, { rawImageDataUrl: cleanRaw, diagramImageDataUrl: cleanDiag });
}

async function seedIfNeeded(): Promise<void> {
  const existingSubjects = await getAll<SubjectConfig>(STORES.subjects);
  const existingById = new Map(existingSubjects.map((s) => [s.id, s]));
  const subjectsToUpsert: SubjectConfig[] = [];
  for (const s of BUILTIN_SUBJECTS) {
    const existing = existingById.get(s.id);
    if (!existing || !existing.isCustom) {
      if (
        !existing ||
        existing.available !== s.available ||
        existing.textbookNote !== s.textbookNote ||
        existing.name !== s.name ||
        existing.color !== s.color
      ) {
        subjectsToUpsert.push(s);
      }
    }
  }
  await putMany(STORES.subjects, subjectsToUpsert);

  const existingKps = await getAll<KnowledgePoint>(STORES.knowledgePoints);
  const settingRows = await getAll<{ key: string; value: string }>(STORES.settings);
  const storedVer = Number(settingRows.find((r) => r.key === 'builtinGraphVersion')?.value ?? 0);
  const presentSubjects = new Set(existingKps.map((k) => k.subject));
  const missingAnyBuiltin = BUILTIN_SUBJECTS.some((s) => !presentSubjects.has(s.id));

  if (existingKps.length === 0 || storedVer < BUILTIN_GRAPH_VERSION || missingAnyBuiltin) {
    await putMany(STORES.knowledgePoints, ALL_BUILTIN_KPS);
    await putItem(STORES.settings, {
      key: 'builtinGraphVersion',
      value: String(BUILTIN_GRAPH_VERSION),
    });
  }
}

export async function getSettings(): Promise<AppSettings> {
  const rows = await getAll<{ key: string; value: string }>(STORES.settings);
  const map = new Map(rows.map((r) => [r.key, r.value]));
  return {
    apiBaseUrl: map.get('apiBaseUrl') ?? DEFAULT_SETTINGS.apiBaseUrl,
    apiModel: map.get('apiModel') ?? DEFAULT_SETTINGS.apiModel,
    apiKey: map.get('apiKey') ?? DEFAULT_SETTINGS.apiKey,
    currentSubject: map.get('currentSubject') ?? DEFAULT_SETTINGS.currentSubject,
    currentGrade: sanitizeGrade(map.get('currentGrade'), DEFAULT_SETTINGS.currentGrade),
  };
}

export async function saveSettings(patch: Partial<AppSettings>): Promise<AppSettings> {
  const current = await getSettings();
  const next: AppSettings = { ...current, ...patch };
  await putMany(STORES.settings, [
    { key: 'apiBaseUrl', value: next.apiBaseUrl },
    { key: 'apiModel', value: next.apiModel },
    { key: 'apiKey', value: next.apiKey },
    { key: 'currentSubject', value: next.currentSubject },
    { key: 'currentGrade', value: String(next.currentGrade) },
  ]);
  return next;
}

export interface HydratedState {
  settings: AppSettings;
  subjects: SubjectConfig[];
  knowledgePoints: KnowledgePoint[];
  mistakes: MistakeItem[];
  pendingPapers: PendingPaper[];
  drafts: OfflineDraft[];
  autoExpiredCount: number;
}

const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;

function getBookOrder(book: string, subject?: string): number {
  if (subject) {
    const books = getSubjectMeta(subject).books;
    const idx = books.indexOf(book);
    if (idx >= 0) return idx;
  }
  if (book.includes('选择性必修') || book.includes('选必')) {
    if (book.includes('一') || book.includes('上') || book.includes('1')) return 10;
    if (book.includes('二') || book.includes('中') || book.includes('2')) return 11;
    if (book.includes('三') || book.includes('下') || book.includes('3')) return 12;
    if (book.includes('四') || book.includes('4')) return 13;
    return 14;
  }
  if (book.includes('纲要')) {
    if (book.includes('上')) return 0;
    if (book.includes('下')) return 1;
  }
  if (book.includes('必修')) {
    if (book.includes('一') || book.includes('上') || book.includes('1')) return 0;
    if (book.includes('二') || book.includes('下') || book.includes('2')) return 1;
    if (book.includes('三') || book.includes('3')) return 2;
    if (book.includes('四') || book.includes('4')) return 3;
    return 4;
  }
  return 99;
}

function getChapterNumber(chapter: string): number {
  const match = /第\s*(\d+)\s*[章单元课节]/.exec(chapter);
  if (match) return Number(match[1]);
  const numMatch = /(\d+)/.exec(chapter);
  return numMatch ? Number(numMatch[1]) : 999;
}

export function sortKnowledgePointsByTextbook(kps: KnowledgePoint[]): KnowledgePoint[] {
  return [...kps].sort((a, b) => {
    const bookDiff = getBookOrder(a.book, a.subject) - getBookOrder(b.book, b.subject);
    if (bookDiff !== 0) return bookDiff;
    if (a.book !== b.book) return a.book.localeCompare(b.book, 'zh-CN');
    if (typeof a.textbookOrder === 'number' && typeof b.textbookOrder === 'number') {
      const orderDiff = a.textbookOrder - b.textbookOrder;
      if (orderDiff !== 0) return orderDiff;
    }
    const chapDiff = getChapterNumber(a.chapter) - getChapterNumber(b.chapter);
    if (chapDiff !== 0) return chapDiff;
    const logicDiff = a.logicOrder - b.logicOrder;
    if (logicDiff !== 0) return logicDiff;
    return a.id.localeCompare(b.id);
  });
}

export function recomputeKpStats(
  kps: KnowledgePoint[],
  mistakes: MistakeItem[],
  onlyActive = false
): KnowledgePoint[] {
  const mistakeTotals = new Map<string, number>();
  const relapseTotals = new Map<string, number>();
  for (const m of mistakes) {
    if (onlyActive && m.reviewed) continue;
    for (const kpId of m.kpIds) {
      mistakeTotals.set(kpId, (mistakeTotals.get(kpId) ?? 0) + 1);
      if (m.relapseCount > 0) {
        relapseTotals.set(kpId, (relapseTotals.get(kpId) ?? 0) + m.relapseCount);
      }
    }
  }
  return kps.map((kp) => ({
    ...kp,
    mistakeCount: mistakeTotals.get(kp.id) ?? 0,
    relapseCount: relapseTotals.get(kp.id) ?? 0,
  }));
}

export async function initAndLoadAll(): Promise<HydratedState> {
  await seedIfNeeded();

  const [settings, rawSubjects, rawKps, rawMistakes, rawPapers, rawDrafts] = await Promise.all([
    getSettings(),
    getAll<SubjectConfig>(STORES.subjects),
    getAll<KnowledgePoint>(STORES.knowledgePoints),
    getAll<MistakeItem>(STORES.mistakes),
    getAll<PendingPaper>(STORES.pendingPapers),
    getAll<OfflineDraft>(STORES.drafts),
  ]);

  const subjects = rawSubjects.map(sanitizeSubject);

  // Migrate any legacy inline base64 images out of `mistakes` into `mistake_images`
  const imagesToMigrate: MistakeImageRecord[] = [];
  const mistakesToClean: MistakeItem[] = [];
  const mistakes: MistakeItem[] = [];
  for (const m of rawMistakes) {
    const hasInlineRaw = typeof m.rawImageDataUrl === 'string' && m.rawImageDataUrl.length > 0;
    const hasInlineDiag =
      typeof m.diagramImageDataUrl === 'string' && m.diagramImageDataUrl.length > 0;
    if (hasInlineRaw || hasInlineDiag) {
      const cleanRaw = sanitizeImageDataUrl(m.rawImageDataUrl);
      const cleanDiag = sanitizeImageDataUrl(m.diagramImageDataUrl);
      if (cleanRaw || cleanDiag) {
        imagesToMigrate.push({
          id: m.id,
          rawImageDataUrl: cleanRaw,
          diagramImageDataUrl: cleanDiag,
        });
      }
      const stripped: MistakeItem = {
        ...stripInlineImages(m),
        hasRawImage: Boolean(cleanRaw) || Boolean(m.hasRawImage),
        hasDiagramImage: Boolean(cleanDiag) || Boolean(m.hasDiagramImage),
      };
      mistakesToClean.push(stripped);
      mistakes.push(stripped);
    } else {
      mistakes.push(m);
    }
  }
  if (imagesToMigrate.length > 0) {
    await putMany(STORES.mistakeImages, imagesToMigrate);
  }
  if (mistakesToClean.length > 0) {
    await putMany(STORES.mistakes, mistakesToClean);
  }

  // Auto-release pending papers older than 14 days back into pool
  const now = Date.now();
  let autoExpiredCount = 0;
  const activePapers: PendingPaper[] = [];
  const releasedMistakes: MistakeItem[] = [];
  for (const p of rawPapers) {
    if (now - p.createdAt > FOURTEEN_DAYS_MS) {
      autoExpiredCount++;
      await deleteItem(STORES.pendingPapers, p.id);
      for (const mid of p.itemIds) {
        const m = mistakes.find((x) => x.id === mid);
        if (m && !m.reviewed) {
          m.lastPrintedAt = undefined;
          releasedMistakes.push(stripInlineImages(m));
        }
      }
    } else {
      activePapers.push(p);
    }
  }
  if (releasedMistakes.length > 0) {
    await putMany(STORES.mistakes, releasedMistakes);
  }

  const drafts: OfflineDraft[] = rawDrafts
    .map((d) => ({
      ...d,
      rawImageDataUrl: sanitizeImageDataUrl(d.rawImageDataUrl) ?? '',
    }))
    .filter((d) => d.rawImageDataUrl.length > 0);

  mistakes.sort((a, b) => b.createdAt - a.createdAt);
  activePapers.sort((a, b) => b.createdAt - a.createdAt);
  drafts.sort((a, b) => b.createdAt - a.createdAt);

  const normalizedKps = rawKps.map((kp) => {
    const def = ALL_BUILTIN_KP_MAP.get(kp.id);
    if (def && def.subject === kp.subject) {
      return {
        ...kp,
        name: def.name,
        grade: def.grade,
        textbookOrder: def.textbookOrder,
        concepts: def.concepts,
        formulas: def.formulas,
        methods: def.methods,
        solvingMethods: def.solvingMethods,
        pitfalls: def.pitfalls,
        logicTrack: def.logicTrack,
        logicOrder: def.logicOrder,
        prereqIds: def.prereqIds,
        chapter: def.chapter,
        book: def.book,
      };
    }
    return kp;
  });

  const knowledgePoints = sortKnowledgePointsByTextbook(
    recomputeKpStats(normalizedKps, mistakes, false)
  );
  const oldKpMap = new Map(rawKps.map((x) => [x.id, x]));
  const dirtyKps = knowledgePoints.filter((kp) => {
    const old = oldKpMap.get(kp.id);
    return (
      !old ||
      old.mistakeCount !== kp.mistakeCount ||
      old.relapseCount !== kp.relapseCount ||
      old.textbookOrder !== kp.textbookOrder
    );
  });
  await putMany(STORES.knowledgePoints, dirtyKps);

  return {
    settings,
    subjects,
    knowledgePoints,
    mistakes,
    pendingPapers: activePapers,
    drafts,
    autoExpiredCount,
  };
}

export async function saveMistake(
  item: MistakeItem,
  imageUpdate?: { rawImageDataUrl?: string | null; diagramImageDataUrl?: string | null }
): Promise<MistakeItem> {
  const hasExplicitUpdate = Boolean(imageUpdate);
  const hasInlineRaw = item.rawImageDataUrl !== undefined;
  const hasInlineDiag = item.diagramImageDataUrl !== undefined;

  let nextHasRaw = item.hasRawImage;
  let nextHasDiag = item.hasDiagramImage;

  if (hasExplicitUpdate || hasInlineRaw || hasInlineDiag) {
    const existing = await getItem<MistakeImageRecord>(STORES.mistakeImages, item.id);
    const nextRaw = hasExplicitUpdate && imageUpdate!.rawImageDataUrl !== undefined
      ? imageUpdate!.rawImageDataUrl === null
        ? undefined
        : sanitizeImageDataUrl(imageUpdate!.rawImageDataUrl)
      : hasInlineRaw
      ? sanitizeImageDataUrl(item.rawImageDataUrl)
      : sanitizeImageDataUrl(existing?.rawImageDataUrl);

    const nextDiag = hasExplicitUpdate && imageUpdate!.diagramImageDataUrl !== undefined
      ? imageUpdate!.diagramImageDataUrl === null
        ? undefined
        : sanitizeImageDataUrl(imageUpdate!.diagramImageDataUrl)
      : hasInlineDiag
      ? sanitizeImageDataUrl(item.diagramImageDataUrl)
      : sanitizeImageDataUrl(existing?.diagramImageDataUrl);

    await saveMistakeImages(item.id, {
      rawImageDataUrl: nextRaw,
      diagramImageDataUrl: nextDiag,
    });
    nextHasRaw = Boolean(nextRaw);
    nextHasDiag = Boolean(nextDiag);
  }

  const stored: MistakeItem = {
    ...stripInlineImages(item),
    hasRawImage: nextHasRaw ?? false,
    hasDiagramImage: nextHasDiag ?? false,
  };
  await putItem(STORES.mistakes, stored);
  return stored;
}

export async function removeMistake(id: string): Promise<void> {
  await deleteItem(STORES.mistakes, id);
  await deleteItem(STORES.mistakeImages, id);
  imageCache.delete(id);

  const papers = await getAll<PendingPaper>(STORES.pendingPapers);
  for (const p of papers) {
    if (p.itemIds.includes(id)) {
      const nextIds = p.itemIds.filter((x) => x !== id);
      if (nextIds.length === 0) {
        await deleteItem(STORES.pendingPapers, p.id);
      } else {
        await putItem(STORES.pendingPapers, { ...p, itemIds: nextIds });
      }
    }
  }
}

export async function savePendingPaper(paper: PendingPaper): Promise<void> {
  await putItem(STORES.pendingPapers, paper);
}

export async function removePendingPaper(id: string): Promise<void> {
  await deleteItem(STORES.pendingPapers, id);
}

export async function saveDraft(draft: OfflineDraft): Promise<void> {
  const cleanUrl = sanitizeImageDataUrl(draft.rawImageDataUrl);
  if (!cleanUrl) throw new Error('草稿图片数据无效');
  await putItem(STORES.drafts, { ...draft, rawImageDataUrl: cleanUrl });
}

export async function removeDraft(id: string): Promise<void> {
  await deleteItem(STORES.drafts, id);
}

export async function importSubjectPack(
  jsonText: string
): Promise<{ subject: SubjectConfig; count: number }> {
  if (jsonText.length > MAX_BACKUP_JSON_BYTES) {
    throw new Error('知识包体积超过 15MB 上限');
  }
  const payload = JSON.parse(jsonText) as SubjectPackPayload;
  if (!payload?.subject?.id || !payload?.subject?.name || !Array.isArray(payload?.knowledgePoints)) {
    throw new Error('知识包格式不正确，需包含 subject 与 knowledgePoints 数组');
  }
  const cleanSubjectId = sanitizeIdentifier(payload.subject.id);
  if (!cleanSubjectId) {
    throw new Error('学科 ID 不合法');
  }
  if (payload.knowledgePoints.length > 1000) {
    throw new Error('单个知识包知识点数量超过 1000 条上限');
  }
  const subj: SubjectConfig = sanitizeSubject({
    ...payload.subject,
    id: cleanSubjectId,
    available: true,
    isCustom: true,
  });

  const existingKps = await getAll<KnowledgePoint>(STORES.knowledgePoints);
  const newKps: KnowledgePoint[] = [];
  for (let i = 0; i < payload.knowledgePoints.length; i++) {
    const raw = payload.knowledgePoints[i];
    const kpId = sanitizeIdentifier(raw?.id);
    const kpName = String(raw?.name ?? '').trim();
    if (!kpId || !kpName) continue;
    newKps.push({
      id: kpId,
      subject: subj.id,
      name: kpName,
      grade: sanitizeGrade(raw.grade, 1),
      book: String(raw.book ?? '通用分册').trim(),
      chapter: String(raw.chapter ?? '未分章').trim(),
      logicTrack: String(raw.logicTrack ?? '核心主线').trim(),
      logicOrder: Number.isFinite(Number(raw.logicOrder)) ? Number(raw.logicOrder) : i + 1,
      textbookOrder: Number.isFinite(Number(raw.textbookOrder)) ? Number(raw.textbookOrder) : i + 1,
      prereqIds: Array.isArray(raw.prereqIds)
        ? raw.prereqIds.map(sanitizeIdentifier).filter(Boolean)
        : [],
      concepts: String(raw.concepts ?? '').trim(),
      formulas: Array.isArray(raw.formulas) ? raw.formulas.map(String) : [],
      methods: Array.isArray(raw.methods) ? raw.methods.map(String) : [],
      solvingMethods: Array.isArray(raw.solvingMethods)
        ? raw.solvingMethods
            .filter((sm) => sm && sm.title)
            .map((sm) => ({
              title: String(sm.title),
              trigger: String(sm.trigger ?? ''),
              steps: Array.isArray(sm.steps) ? sm.steps.map(String) : [],
            }))
        : undefined,
      pitfalls: String(raw.pitfalls ?? '').trim(),
      mistakeCount: 0,
      relapseCount: 0,
    });
  }
  if (newKps.length === 0) {
    throw new Error('知识包内未找到有效知识点');
  }

  // Replace subject & its KPs atomically in one transaction
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORES.subjects, STORES.knowledgePoints], 'readwrite');
    tx.objectStore(STORES.subjects).put(subj);
    const kpStore = tx.objectStore(STORES.knowledgePoints);
    for (const old of existingKps) {
      if (old.subject === subj.id) kpStore.delete(old.id);
    }
    for (const kp of newKps) {
      kpStore.put(kp);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  return { subject: subj, count: newKps.length };
}

interface BackupMistakeRecord extends Omit<MistakeItem, 'rawImageDataUrl' | 'diagramImageDataUrl'> {
  rawImageFile?: string;
  diagramImageFile?: string;
}

interface BackupDraftRecord extends Omit<OfflineDraft, 'rawImageDataUrl'> {
  rawImageFile?: string;
}

export interface BackupExportResult {
  filename: string;
  blob?: Blob;
  base64?: string;
}

export async function exportFullBackupZip(options?: {
  format?: 'base64' | 'blob';
}): Promise<BackupExportResult> {
  const format = options?.format ?? 'blob';
  const [settings, subjects, kps, mistakes, imageRecords, papers, drafts] = await Promise.all([
    getSettings(),
    getAll<SubjectConfig>(STORES.subjects),
    getAll<KnowledgePoint>(STORES.knowledgePoints),
    getAll<MistakeItem>(STORES.mistakes),
    getAll<MistakeImageRecord>(STORES.mistakeImages),
    getAll<PendingPaper>(STORES.pendingPapers),
    getAll<OfflineDraft>(STORES.drafts),
  ]);

  const imgMap = new Map(imageRecords.map((r) => [r.id, r]));
  const zip = new JSZip();
  const imgFolder = zip.folder('images')!;

  const serializedMistakes: BackupMistakeRecord[] = mistakes.map((m) => {
    const { rawImageDataUrl, diagramImageDataUrl, ...rest } = m;
    const rec: BackupMistakeRecord = { ...rest };
    const storedImgs = imgMap.get(m.id);
    const rawUrl = sanitizeImageDataUrl(storedImgs?.rawImageDataUrl ?? rawImageDataUrl);
    const diagUrl = sanitizeImageDataUrl(storedImgs?.diagramImageDataUrl ?? diagramImageDataUrl);
    if (rawUrl) {
      try {
        const { bytes, ext } = dataUrlToUint8Array(rawUrl);
        const name = `${sanitizeIdentifier(m.id)}_raw.${ext}`;
        imgFolder.file(name, bytes);
        rec.rawImageFile = name;
        rec.hasRawImage = true;
      } catch {
        // skip invalid data url
      }
    }
    if (diagUrl) {
      try {
        const { bytes, ext } = dataUrlToUint8Array(diagUrl);
        const name = `${sanitizeIdentifier(m.id)}_diag.${ext}`;
        imgFolder.file(name, bytes);
        rec.diagramImageFile = name;
        rec.hasDiagramImage = true;
      } catch {
        // skip invalid data url
      }
    }
    return rec;
  });

  const serializedDrafts: BackupDraftRecord[] = drafts.map((d) => {
    const { rawImageDataUrl, ...rest } = d;
    const rec: BackupDraftRecord = { ...rest };
    const safeUrl = sanitizeImageDataUrl(rawImageDataUrl);
    if (safeUrl) {
      try {
        const { bytes, ext } = dataUrlToUint8Array(safeUrl);
        const name = `${sanitizeIdentifier(d.id)}_draft.${ext}`;
        imgFolder.file(name, bytes);
        rec.rawImageFile = name;
      } catch {
        // skip
      }
    }
    return rec;
  });

  // Always strip plaintext apiKey from exported backup so sharing via WeChat/email is safe
  const desensitizedSettings: AppSettings = {
    ...settings,
    apiKey: '',
  };

  const backupData = {
    version: 2,
    exportedAt: Date.now(),
    settings: desensitizedSettings,
    subjects,
    knowledgePoints: kps,
    mistakes: serializedMistakes,
    pendingPapers: papers,
    drafts: serializedDrafts,
  };

  zip.file('backup.json', JSON.stringify(backupData, null, 2));

  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(
    d.getDate()
  ).padStart(2, '0')}`;
  const filename = `高中错题学情备份_${stamp}.zip`;

  if (format === 'base64') {
    const base64 = await zip.generateAsync({ type: 'base64', compression: 'DEFLATE' });
    return { filename, base64 };
  }
  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  return { filename, blob };
}

export async function importFullBackupZip(
  file: File
): Promise<{ mistakeCount: number; paperCount: number }> {
  if (file.size > MAX_ZIP_BYTES) {
    throw new Error('备份文件超过 150MB 上限，无法导入');
  }

  const zip = await JSZip.loadAsync(file);
  const entryNames = Object.keys(zip.files);
  if (entryNames.length > MAX_ZIP_ENTRIES) {
    throw new Error('备份包内文件数量异常过多，已拒绝导入');
  }

  const jsonFile = zip.file('backup.json');
  if (!jsonFile) {
    throw new Error('备份包缺少 backup.json，请确认选择的是本应用导出的 ZIP 文件');
  }
  const jsonText = await jsonFile.async('string');
  if (jsonText.length > MAX_BACKUP_JSON_BYTES) {
    throw new Error('backup.json 体积超过安全上限（15MB）');
  }

  const parsed = JSON.parse(jsonText) as {
    settings?: Partial<AppSettings>;
    subjects?: SubjectConfig[];
    knowledgePoints?: KnowledgePoint[];
    mistakes?: BackupMistakeRecord[];
    pendingPapers?: PendingPaper[];
    drafts?: BackupDraftRecord[];
  };
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('备份数据格式错误');
  }
  if (parsed.subjects !== undefined && !Array.isArray(parsed.subjects)) {
    throw new Error('备份中的 subjects 字段格式错误');
  }
  if (parsed.knowledgePoints !== undefined && !Array.isArray(parsed.knowledgePoints)) {
    throw new Error('备份中的 knowledgePoints 字段格式错误');
  }
  if (parsed.mistakes !== undefined && !Array.isArray(parsed.mistakes)) {
    throw new Error('备份中的 mistakes 字段格式错误');
  }
  if (parsed.pendingPapers !== undefined && !Array.isArray(parsed.pendingPapers)) {
    throw new Error('备份中的 pendingPapers 字段格式错误');
  }
  if (parsed.drafts !== undefined && !Array.isArray(parsed.drafts)) {
    throw new Error('备份中的 drafts 字段格式错误');
  }

  // Decode & validate ALL images into memory BEFORE touching IndexedDB
  let totalDecodedBytes = 0;
  const restoreImage = async (fileName?: string): Promise<string | undefined> => {
    if (!fileName || typeof fileName !== 'string') return undefined;
    const safeFileName = fileName.replace(/^.*[/\\]/, '');
    if (!safeFileName) return undefined;
    const entry = zip.file(`images/${safeFileName}`);
    if (!entry) return undefined;
    const bytes = await entry.async('uint8array');
    if (bytes.byteLength > MAX_SINGLE_IMAGE_BYTES) {
      throw new Error(`备份中的图片 ${safeFileName} 超过 10MB 上限`);
    }
    totalDecodedBytes += bytes.byteLength;
    if (totalDecodedBytes > MAX_TOTAL_IMAGES_BYTES) {
      throw new Error('备份图片总解压体积超过 150MB 上限');
    }
    const lower = safeFileName.toLowerCase();
    const ext = lower.endsWith('.png') ? 'png' : 'jpg';
    return sanitizeImageDataUrl(uint8ArrayToDataUrl(bytes, ext));
  };

  const currentSettings = await getSettings();
  const nextSettings: AppSettings = {
    apiBaseUrl:
      typeof parsed.settings?.apiBaseUrl === 'string'
        ? parsed.settings.apiBaseUrl
        : currentSettings.apiBaseUrl,
    apiModel:
      typeof parsed.settings?.apiModel === 'string'
        ? parsed.settings.apiModel
        : currentSettings.apiModel,
    // Preserve device API key if backup had apiKey stripped
    apiKey:
      typeof parsed.settings?.apiKey === 'string' && parsed.settings.apiKey.trim()
        ? parsed.settings.apiKey.trim()
        : currentSettings.apiKey,
    currentSubject:
      sanitizeIdentifier(parsed.settings?.currentSubject) || currentSettings.currentSubject,
    currentGrade: sanitizeGrade(parsed.settings?.currentGrade, currentSettings.currentGrade),
  };

  const nextSubjects: SubjectConfig[] = (parsed.subjects?.length
    ? parsed.subjects
    : BUILTIN_SUBJECTS
  ).map(sanitizeSubject);

  const nextKps: KnowledgePoint[] = (
    parsed.knowledgePoints?.length ? parsed.knowledgePoints : ALL_BUILTIN_KPS
  )
    .filter((k) => k && sanitizeIdentifier(k.id) && k.name)
    .map((k) => ({
      ...k,
      id: sanitizeIdentifier(k.id),
      subject: sanitizeIdentifier(k.subject) || 'math',
      grade: sanitizeGrade(k.grade, 1),
    }));

  const nextMistakes: MistakeItem[] = [];
  const nextImages: MistakeImageRecord[] = [];
  for (const rec of parsed.mistakes ?? []) {
    const id = sanitizeIdentifier(rec?.id);
    if (!id) continue;
    const { rawImageFile, diagramImageFile, ...rest } = rec;
    const rawUrl = await restoreImage(rawImageFile);
    const diagUrl = await restoreImage(diagramImageFile);
    nextMistakes.push({
      ...rest,
      id,
      subject: sanitizeIdentifier(rest.subject) || 'math',
      grade: sanitizeGrade(rest.grade, 2),
      qType: sanitizeQType(rest.qType),
      kpIds: Array.isArray(rest.kpIds) ? rest.kpIds.map(sanitizeIdentifier).filter(Boolean) : [],
      stemLatex: String(rest.stemLatex ?? ''),
      answerKey: String(rest.answerKey ?? ''),
      answerSource: rest.answerSource === 'manual' ? 'manual' : 'ai',
      relapseCount: Math.max(0, Number(rest.relapseCount) || 0),
      reviewed: Boolean(rest.reviewed),
      createdAt: Number(rest.createdAt) || Date.now(),
      hasRawImage: Boolean(rawUrl),
      hasDiagramImage: Boolean(diagUrl),
    });
    if (rawUrl || diagUrl) {
      nextImages.push({
        id,
        rawImageDataUrl: rawUrl,
        diagramImageDataUrl: diagUrl,
      });
    }
  }

  const nextPapers: PendingPaper[] = (parsed.pendingPapers ?? [])
    .filter((p) => p && sanitizeIdentifier(p.id) && Array.isArray(p.itemIds))
    .map((p) => ({
      ...p,
      id: sanitizeIdentifier(p.id),
      subject: sanitizeIdentifier(p.subject) || 'math',
      grade: sanitizeGrade(p.grade, 2),
      itemIds: p.itemIds.map(sanitizeIdentifier).filter(Boolean),
    }));

  const nextDrafts: OfflineDraft[] = [];
  for (const rec of parsed.drafts ?? []) {
    const id = sanitizeIdentifier(rec?.id);
    if (!id) continue;
    const { rawImageFile, ...rest } = rec;
    const rawUrl = await restoreImage(rawImageFile);
    if (rawUrl) {
      nextDrafts.push({
        ...rest,
        id,
        subject: sanitizeIdentifier(rest.subject) || 'math',
        grade: sanitizeGrade(rest.grade, 2),
        rawImageDataUrl: rawUrl,
        createdAt: Number(rest.createdAt) || Date.now(),
      });
    }
  }

  // Atomic multi-store replacement in ONE single readwrite transaction
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(
      [
        STORES.settings,
        STORES.subjects,
        STORES.knowledgePoints,
        STORES.mistakes,
        STORES.mistakeImages,
        STORES.pendingPapers,
        STORES.drafts,
      ],
      'readwrite'
    );
    const settingsStore = tx.objectStore(STORES.settings);
    const subjectsStore = tx.objectStore(STORES.subjects);
    const kpStore = tx.objectStore(STORES.knowledgePoints);
    const mistakeStore = tx.objectStore(STORES.mistakes);
    const imgStore = tx.objectStore(STORES.mistakeImages);
    const paperStore = tx.objectStore(STORES.pendingPapers);
    const draftStore = tx.objectStore(STORES.drafts);

    subjectsStore.clear();
    kpStore.clear();
    mistakeStore.clear();
    imgStore.clear();
    paperStore.clear();
    draftStore.clear();

    settingsStore.put({ key: 'apiBaseUrl', value: nextSettings.apiBaseUrl });
    settingsStore.put({ key: 'apiModel', value: nextSettings.apiModel });
    settingsStore.put({ key: 'apiKey', value: nextSettings.apiKey });
    settingsStore.put({ key: 'currentSubject', value: nextSettings.currentSubject });
    settingsStore.put({ key: 'currentGrade', value: String(nextSettings.currentGrade) });

    for (const s of nextSubjects) subjectsStore.put(s);
    for (const kp of nextKps) kpStore.put(kp);
    for (const m of nextMistakes) mistakeStore.put(m);
    for (const img of nextImages) imgStore.put(img);
    for (const p of nextPapers) paperStore.put(p);
    for (const d of nextDrafts) draftStore.put(d);

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('事务已回滚，原数据未受影响'));
  });

  imageCache.clear();
  return { mistakeCount: nextMistakes.length, paperCount: nextPapers.length };
}
