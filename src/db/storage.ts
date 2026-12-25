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
  KnowledgePoint,
  MistakeItem,
  OfflineDraft,
  PendingPaper,
  SubjectConfig,
  SubjectPackPayload,
} from '../types/models';
import { dataUrlToUint8Array, uint8ArrayToDataUrl } from '../utils/imageEnhance';

const DB_NAME = 'gaozhong_xueqing_db';
const DB_VERSION = 1;
const STORES = {
  settings: 'settings',
  subjects: 'subjects',
  knowledgePoints: 'knowledge_points',
  mistakes: 'mistakes',
  pendingPapers: 'pending_papers',
  drafts: 'offline_drafts',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  apiBaseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
  apiModel: 'qwen-vl-plus',
  apiKey: '',
  currentSubject: 'math',
  currentGrade: 2,
};

let dbPromise: Promise<IDBDatabase> | null = null;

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

function clearStore(storeName: string): Promise<void> {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      })
  );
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
    // Smooth upgrade across all 9 built-in subjects while preserving all mistakes & settings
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
  const rawGrade = Number(map.get('currentGrade'));
  const currentGrade = rawGrade === 1 || rawGrade === 2 || rawGrade === 3 ? rawGrade : DEFAULT_SETTINGS.currentGrade;
  return {
    apiBaseUrl: map.get('apiBaseUrl') ?? DEFAULT_SETTINGS.apiBaseUrl,
    apiModel: map.get('apiModel') ?? DEFAULT_SETTINGS.apiModel,
    apiKey: map.get('apiKey') ?? DEFAULT_SETTINGS.apiKey,
    currentSubject: map.get('currentSubject') ?? DEFAULT_SETTINGS.currentSubject,
    currentGrade,
  };
}

export async function saveSettings(patch: Partial<AppSettings>): Promise<AppSettings> {
  const current = await getSettings();
  const next: AppSettings = { ...current, ...patch };
  await Promise.all([
    putItem(STORES.settings, { key: 'apiBaseUrl', value: next.apiBaseUrl }),
    putItem(STORES.settings, { key: 'apiModel', value: next.apiModel }),
    putItem(STORES.settings, { key: 'apiKey', value: next.apiKey }),
    putItem(STORES.settings, { key: 'currentSubject', value: next.currentSubject }),
    putItem(STORES.settings, { key: 'currentGrade', value: String(next.currentGrade) }),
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
  mistakes: MistakeItem[]
): KnowledgePoint[] {
  const mistakeTotals = new Map<string, number>();
  const relapseTotals = new Map<string, number>();
  for (const m of mistakes) {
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

  const [settings, subjects, rawKps, mistakes, rawPapers, drafts] = await Promise.all([
    getSettings(),
    getAll<SubjectConfig>(STORES.subjects),
    getAll<KnowledgePoint>(STORES.knowledgePoints),
    getAll<MistakeItem>(STORES.mistakes),
    getAll<PendingPaper>(STORES.pendingPapers),
    getAll<OfflineDraft>(STORES.drafts),
  ]);

  // Auto-release pending papers older than 14 days back into pool
  const now = Date.now();
  let autoExpiredCount = 0;
  const activePapers: PendingPaper[] = [];
  for (const p of rawPapers) {
    if (now - p.createdAt > FOURTEEN_DAYS_MS) {
      autoExpiredCount++;
      await deleteItem(STORES.pendingPapers, p.id);
      for (const mid of p.itemIds) {
        const m = mistakes.find((x) => x.id === mid);
        if (m && !m.reviewed) {
          m.lastPrintedAt = undefined;
          await putItem(STORES.mistakes, m);
        }
      }
    } else {
      activePapers.push(p);
    }
  }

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

  const knowledgePoints = sortKnowledgePointsByTextbook(recomputeKpStats(normalizedKps, mistakes));
  // Batch-persist only changed stats or textbookOrder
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

export async function saveMistake(item: MistakeItem): Promise<void> {
  await putItem(STORES.mistakes, item);
}

export async function removeMistake(id: string): Promise<void> {
  await deleteItem(STORES.mistakes, id);
  // Remove references from pending papers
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
  await putItem(STORES.drafts, draft);
}

export async function removeDraft(id: string): Promise<void> {
  await deleteItem(STORES.drafts, id);
}

export async function importSubjectPack(jsonText: string): Promise<{ subject: SubjectConfig; count: number }> {
  const payload = JSON.parse(jsonText) as SubjectPackPayload;
  if (!payload?.subject?.id || !payload?.subject?.name || !Array.isArray(payload?.knowledgePoints)) {
    throw new Error('知识包格式不正确，需包含 subject 与 knowledgePoints 数组');
  }
  const subj: SubjectConfig = {
    ...payload.subject,
    available: true,
    isCustom: true,
  };
  await putItem(STORES.subjects, subj);
  const existingKps = await getAll<KnowledgePoint>(STORES.knowledgePoints);
  for (const old of existingKps) {
    if (old.subject === subj.id) {
      await deleteItem(STORES.knowledgePoints, old.id);
    }
  }
  let count = 0;
  for (const raw of payload.knowledgePoints) {
    if (!raw.id || !raw.name) continue;
    await putItem(STORES.knowledgePoints, {
      ...raw,
      subject: subj.id,
      textbookOrder: raw.textbookOrder ?? count + 1,
      mistakeCount: 0,
      relapseCount: 0,
    });
    count++;
  }
  return { subject: subj, count };
}

interface BackupMistakeRecord extends Omit<MistakeItem, 'rawImageDataUrl' | 'diagramImageDataUrl'> {
  rawImageFile?: string;
  diagramImageFile?: string;
}

interface BackupDraftRecord extends Omit<OfflineDraft, 'rawImageDataUrl'> {
  rawImageFile?: string;
}

export async function exportFullBackupZip(): Promise<{ blob: Blob; filename: string; base64: string }> {
  const [settings, subjects, kps, mistakes, papers, drafts] = await Promise.all([
    getSettings(),
    getAll<SubjectConfig>(STORES.subjects),
    getAll<KnowledgePoint>(STORES.knowledgePoints),
    getAll<MistakeItem>(STORES.mistakes),
    getAll<PendingPaper>(STORES.pendingPapers),
    getAll<OfflineDraft>(STORES.drafts),
  ]);

  const zip = new JSZip();
  const imgFolder = zip.folder('images')!;

  const serializedMistakes: BackupMistakeRecord[] = mistakes.map((m) => {
    const { rawImageDataUrl, diagramImageDataUrl, ...rest } = m;
    const rec: BackupMistakeRecord = { ...rest };
    if (rawImageDataUrl && rawImageDataUrl.startsWith('data:')) {
      try {
        const { bytes, ext } = dataUrlToUint8Array(rawImageDataUrl);
        const name = `${m.id}_raw.${ext}`;
        imgFolder.file(name, bytes);
        rec.rawImageFile = name;
      } catch {
        // skip invalid data url
      }
    }
    if (diagramImageDataUrl && diagramImageDataUrl.startsWith('data:')) {
      try {
        const { bytes, ext } = dataUrlToUint8Array(diagramImageDataUrl);
        const name = `${m.id}_diag.${ext}`;
        imgFolder.file(name, bytes);
        rec.diagramImageFile = name;
      } catch {
        // skip invalid data url
      }
    }
    return rec;
  });

  const serializedDrafts: BackupDraftRecord[] = drafts.map((d) => {
    const { rawImageDataUrl, ...rest } = d;
    const rec: BackupDraftRecord = { ...rest };
    if (rawImageDataUrl && rawImageDataUrl.startsWith('data:')) {
      try {
        const { bytes, ext } = dataUrlToUint8Array(rawImageDataUrl);
        const name = `${d.id}_draft.${ext}`;
        imgFolder.file(name, bytes);
        rec.rawImageFile = name;
      } catch {
        // skip
      }
    }
    return rec;
  });

  // Do not export API Key by default? Keep user's config optional - strip key for safety or keep empty?
  // Per user handoff "换手机恢复": preserve subject/grade/endpoint/model, omit raw secret key or keep? Keeping non-secret settings + empty key is safer, or user can restore cleanly. Let's keep settings intact in local private backup.
  const backupData = {
    version: 1,
    exportedAt: Date.now(),
    settings,
    subjects,
    knowledgePoints: kps,
    mistakes: serializedMistakes,
    pendingPapers: papers,
    drafts: serializedDrafts,
  };

  zip.file('backup.json', JSON.stringify(backupData, null, 2));
  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const base64 = await zip.generateAsync({ type: 'base64', compression: 'DEFLATE' });

  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return { blob, filename: `高中错题学情备份_${stamp}.zip`, base64 };
}

export async function importFullBackupZip(file: File): Promise<{ mistakeCount: number; paperCount: number }> {
  const zip = await JSZip.loadAsync(file);
  const jsonFile = zip.file('backup.json');
  if (!jsonFile) {
    throw new Error('备份包缺少 backup.json，请确认选择的是本应用导出的 ZIP 文件');
  }
  const parsed = JSON.parse(await jsonFile.async('string')) as {
    settings?: Partial<AppSettings>;
    subjects?: SubjectConfig[];
    knowledgePoints?: KnowledgePoint[];
    mistakes?: BackupMistakeRecord[];
    pendingPapers?: PendingPaper[];
    drafts?: BackupDraftRecord[];
  };

  const restoreImage = async (fileName?: string): Promise<string | undefined> => {
    if (!fileName) return undefined;
    const entry = zip.file(`images/${fileName}`);
    if (!entry) return undefined;
    const bytes = await entry.async('uint8array');
    const ext = fileName.toLowerCase().endsWith('.png') ? 'png' : 'jpg';
    return uint8ArrayToDataUrl(bytes, ext);
  };

  await Promise.all([
    clearStore(STORES.subjects),
    clearStore(STORES.knowledgePoints),
    clearStore(STORES.mistakes),
    clearStore(STORES.pendingPapers),
    clearStore(STORES.drafts),
  ]);

  if (parsed.settings) {
    await saveSettings(parsed.settings);
  }
  for (const s of parsed.subjects ?? BUILTIN_SUBJECTS) {
    await putItem(STORES.subjects, s);
  }
  const kps = parsed.knowledgePoints?.length ? parsed.knowledgePoints : ALL_BUILTIN_KPS;
  await putMany(STORES.knowledgePoints, kps);

  let mistakeCount = 0;
  for (const rec of parsed.mistakes ?? []) {
    const { rawImageFile, diagramImageFile, ...rest } = rec;
    const rawImageDataUrl = await restoreImage(rawImageFile);
    const diagramImageDataUrl = await restoreImage(diagramImageFile);
    await putItem(STORES.mistakes, { ...rest, rawImageDataUrl, diagramImageDataUrl });
    mistakeCount++;
  }

  let paperCount = 0;
  for (const p of parsed.pendingPapers ?? []) {
    await putItem(STORES.pendingPapers, p);
    paperCount++;
  }

  for (const rec of parsed.drafts ?? []) {
    const { rawImageFile, ...rest } = rec;
    const rawImageDataUrl = (await restoreImage(rawImageFile)) ?? '';
    if (rawImageDataUrl) {
      await putItem(STORES.drafts, { ...rest, rawImageDataUrl });
    }
  }

  return { mistakeCount, paperCount };
}
