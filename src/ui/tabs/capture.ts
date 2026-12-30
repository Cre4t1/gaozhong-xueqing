import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Capacitor, registerPlugin } from '@capacitor/core';
import {
  GRADE_LABELS,
  THREE_DAYS_MS,
  appState,
  formatRelativeTime,
  getCurrentSubject,
  getKpById,
  getSubjectDrafts,
  getVisibleKps,
  requestRender,
  resetCapture,
  syncKpStatsInMemory,
  type BatchRecognizedItem,
} from '../../app/state';
import {
  removeDraft,
  saveDraft,
  saveMistake,
  saveSettings,
} from '../../db/storage';
import {
  getDemoRecognitionResult,
  matchKpsBatchForSubjectWithLLM,
  recognizeMistakesFromPageWithLLM,
  type PageMarkStrategy,
} from '../../services/llm';
import {
  QUESTION_TYPE_META,
  type Grade,
  type KnowledgePoint,
  type MistakeItem,
  type OfflineDraft,
  type QuestionType,
  type SubjectConfig,
} from '../../types/models';
import { compressImageDataUrl } from '../../utils/imageEnhance';
import { escapeHtml, renderAnswerKey, renderMixedLatex } from '../../utils/latex';
import { sanitizeImageDataUrl } from '../../utils/sanitize';
import { openCropModal, openDiagramEditorModal } from '../diagramEditor';
import { ICONS } from '../icons';
import { showToast } from '../sheet';
import { openKpPickerSheet } from '../sheets/kpSheets';
import { openSettingsSheet } from '../sheets/settingsSheets';

interface FastCapturePluginInterface {
  capturePhoto(options?: {
    maxSide?: number;
    quality?: number;
  }): Promise<{ dataUrl: string; cropped?: boolean }>;
  pickPhoto(options?: {
    maxSide?: number;
    quality?: number;
  }): Promise<{ dataUrl: string; cropped?: boolean }>;
}

const FastCapture = registerPlugin<FastCapturePluginInterface>('FastCapture');

async function pickImageFromDevice(
  source: 'camera' | 'gallery'
): Promise<{ dataUrl: string; cropped: boolean } | null> {
  if (Capacitor.isNativePlatform()) {
    try {
      const res =
        source === 'camera'
          ? await FastCapture.capturePhoto({ maxSide: 1600, quality: 82 })
          : await FastCapture.pickPhoto({ maxSide: 1600, quality: 82 });
      if (!res.dataUrl) return null;
      return { dataUrl: res.dataUrl, cropped: Boolean(res.cropped) };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err ?? '');
      if (msg.toLowerCase().includes('cancel')) return null;
      // Fallback to Capacitor Camera plugin if FastCapture fails
    }

    try {
      const photo = await Camera.getPhoto({
        quality: 82,
        width: 1600,
        height: 1600,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: source === 'camera' ? CameraSource.Camera : CameraSource.Photos,
        correctOrientation: true,
      });
      if (!photo.dataUrl) return null;
      return { dataUrl: photo.dataUrl, cropped: false };
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.toLowerCase().includes('cancel')) return null;
      // fall through to file input fallback
    }
  }

  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    if (source === 'camera') input.capture = 'environment';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) {
        resolve(null);
        return;
      }
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const dataUrl = String(reader.result);
          const compressed = await compressImageDataUrl(dataUrl, 1600, 0.85);
          resolve({ dataUrl: compressed, cropped: false });
        } catch {
          resolve(null);
        }
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    };
    input.click();
  });
}

function openQueueItemForReview(queueId: string): void {
  const q = appState.captureQueue.find((x) => x.id === queueId);
  if (!q || q.status !== 'ready') return;
  if (q.batchItems && q.batchItems.length >= 2) {
    appState.capture = {
      step: 'batch',
      rawImage: q.rawImage,
      croppedImage: q.croppedImage,
      activeQueueItemId: q.id,
      origSubjectId: q.origSubjectId,
      targetSubjectId: q.origSubjectId,
      stemLatex: '',
      qType: 'solve',
      kpIds: [],
      answerKey: '',
      answerManual: false,
      batchItems: q.batchItems.map((it) => ({ ...it, kpIds: [...it.kpIds] })),
      batchMarkStrategy: q.markStrategy,
      elapsedSec: q.elapsedSec,
    };
    return;
  }
  appState.capture = {
    step: 'done',
    rawImage: q.rawImage,
    croppedImage: q.croppedImage,
    activeQueueItemId: q.id,
    origSubjectId: q.origSubjectId,
    targetSubjectId: q.targetSubjectId ?? q.origSubjectId,
    questionNo: q.questionNo,
    stemLatex: q.stemLatex ?? '',
    qType: q.qType ?? 'solve',
    kpIds: q.kpIds ? [...q.kpIds] : [],
    answerKey: q.answerKey ?? '',
    answerManual: false,
    isDemo: false,
    autoSwitchedFrom: q.autoSwitchedFrom,
    elapsedSec: q.elapsedSec,
  };
}

async function recognizePhotoQuestions(
  imageDataUrl: string,
  origSubj: SubjectConfig,
  grade: Grade,
  options?: {
    singleOnly?: boolean;
    rawImage?: string;
    onStage?: (msg: string) => void;
  }
): Promise<{
  items: BatchRecognizedItem[];
  markStrategy?: PageMarkStrategy;
}> {
  const availableSubjects = appState.subjects
    .filter((s) => s.available)
    .map((s) => ({ id: s.id, name: s.name }));
  const origKps = appState.knowledgePoints.filter(
    (k) => k.subject === origSubj.id && k.grade <= grade
  );
  const res = await recognizeMistakesFromPageWithLLM({
    settings: appState.settings,
    currentSubjectId: origSubj.id,
    subjectName: origSubj.name,
    availableSubjects,
    imageDataUrl,
    singleOnly: options?.singleOnly,
    availableKps:
      origKps.length > 0
        ? origKps
        : appState.knowledgePoints.filter((k) => k.subject === origSubj.id),
  });

  const now = Date.now();
  const items: BatchRecognizedItem[] = res.questions.map((q, idx) => ({
    id: `bi_${now}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    checked: true,
    questionNo: q.questionNo,
    rawImage: options?.rawImage ?? imageDataUrl,
    croppedImage: imageDataUrl,
    origSubjectId: origSubj.id,
    targetSubjectId:
      q.detectedSubject &&
      appState.subjects.some((s) => s.id === q.detectedSubject && s.available)
        ? q.detectedSubject
        : origSubj.id,
    stemLatex: q.stemLatex,
    qType: q.qType,
    kpIds: [...q.kpIds],
    answerKey: q.answerKey,
    answerManual: false,
  }));

  // Group cross-subject items and batch-match KPs once per detected subject
  const crossGroups = new Map<string, number[]>();
  items.forEach((it, idx) => {
    if (it.targetSubjectId !== origSubj.id) {
      const list = crossGroups.get(it.targetSubjectId) ?? [];
      list.push(idx);
      crossGroups.set(it.targetSubjectId, list);
    }
  });

  for (const [targetSubjId, indices] of crossGroups.entries()) {
    const targetSubj = appState.subjects.find(
      (s) => s.id === targetSubjId && s.available
    );
    if (!targetSubj) continue;
    options?.onStage?.(
      indices.length > 1
        ? `识别为「${targetSubj.name}」，正在批量匹配 ${indices.length} 题知识点...`
        : `识别为「${targetSubj.name}」，正在匹配知识点...`
    );
    const visTargetKps = appState.knowledgePoints.filter(
      (k) => k.subject === targetSubj.id && k.grade <= grade
    );
    const targetKps =
      visTargetKps.length > 0
        ? visTargetKps
        : appState.knowledgePoints.filter((k) => k.subject === targetSubj.id);
    const kpLists = await matchKpsBatchForSubjectWithLLM({
      settings: appState.settings,
      subjectName: targetSubj.name,
      items: indices.map((idx) => ({
        stemLatex: items[idx].stemLatex,
        answerKey: items[idx].answerKey,
      })),
      availableKps: targetKps,
    });
    indices.forEach((itemIdx, pos) => {
      items[itemIdx].kpIds = kpLists[pos] ?? [];
      items[itemIdx].autoSwitchedFrom = origSubj.name;
    });
  }

  return { items, markStrategy: res.markStrategy };
}

async function processCaptureQueue(): Promise<void> {
  if (appState.queueWorkerRunning) return;
  appState.queueWorkerRunning = true;
  try {
    while (true) {
      const next = appState.captureQueue.find((q) => q.status === 'queued');
      if (!next) break;
      next.status = 'recognizing';
      if (appState.tab === 'capture' && appState.capture.step === 'ready') requestRender();
      const origSubj =
        appState.subjects.find((s) => s.id === next.origSubjectId) ?? getCurrentSubject();
      const t0 = performance.now();
      try {
        const res = await recognizePhotoQuestions(next.croppedImage, origSubj, next.grade, {
          singleOnly: Boolean(next.singleOnly),
          rawImage: next.rawImage,
        });
        next.status = 'ready';
        next.elapsedSec = ((performance.now() - t0) / 1000).toFixed(1);
        next.markStrategy = res.markStrategy;
        if (res.items.length >= 2) {
          next.batchItems = res.items;
          next.stemLatex = `共 ${res.items.length} 道题，点确认核对`;
        } else {
          const single = res.items[0];
          next.batchItems = undefined;
          next.questionNo = single.questionNo;
          next.stemLatex = single.stemLatex;
          next.qType = single.qType;
          next.kpIds = single.kpIds;
          next.answerKey = single.answerKey;
          next.targetSubjectId = single.targetSubjectId;
          next.autoSwitchedFrom = single.autoSwitchedFrom;
        }
      } catch (err) {
        next.status = 'error';
        next.errorMsg = err instanceof Error ? err.message : '识别失败';
      }
      if (appState.tab === 'capture' && appState.capture.step === 'ready') requestRender();
    }
  } finally {
    appState.queueWorkerRunning = false;
  }
}

async function runSupplementCropRecognition(
  croppedDataUrl: string,
  returnStep: 'batch' | 'done'
): Promise<void> {
  const c = appState.capture;
  const origSubjId = c.origSubjectId ?? appState.settings.currentSubject;
  const origSubj =
    appState.subjects.find((s) => s.id === origSubjId) ?? getCurrentSubject();

  const prevBatchSnapshot: BatchRecognizedItem[] =
    returnStep === 'batch' && c.batchItems
      ? c.batchItems
      : [
          {
            id: `bi_${Date.now()}_0_${Math.random().toString(36).slice(2, 6)}`,
            checked: true,
            questionNo: c.questionNo,
            rawImage: c.rawImage,
            croppedImage: c.croppedImage,
            diagramImage: c.diagramImage,
            origSubjectId: origSubj.id,
            targetSubjectId: c.targetSubjectId ?? origSubj.id,
            autoSwitchedFrom: c.autoSwitchedFrom,
            stemLatex: c.stemLatex,
            qType: c.qType,
            kpIds: [...c.kpIds],
            answerKey: c.answerKey,
            answerManual: c.answerManual,
          },
        ];

  appState.capture.step = 'loading';
  appState.capture.loadingStage = '正在补框识别漏掉的 1 题...';
  requestRender();

  try {
    const res = await recognizePhotoQuestions(
      croppedDataUrl,
      origSubj,
      appState.settings.currentGrade,
      {
        singleOnly: true,
        rawImage: c.rawImage ?? croppedDataUrl,
        onStage: (stage) => {
          appState.capture.loadingStage = stage;
          requestRender();
        },
      }
    );
    const added = res.items[0];
    appState.capture = {
      ...appState.capture,
      step: 'batch',
      loadingStage: undefined,
      origSubjectId: origSubj.id,
      batchItems: [...prevBatchSnapshot, added],
    };
    showToast('已补录 1 题到清单');
  } catch (err) {
    appState.capture.step = returnStep;
    appState.capture.loadingStage = undefined;
    showToast(err instanceof Error ? err.message : '补框识别失败，已保留原内容');
  }
  requestRender();
}

async function runRecognition(
  imageDataUrl: string,
  options?: { singleOnly?: boolean }
): Promise<void> {
  appState.capture.step = 'loading';
  appState.capture.errorMsg = undefined;
  appState.capture.loadingStage = undefined;
  appState.capture.autoSwitchedFrom = undefined;
  requestRender();
  const t0 = performance.now();
  const origSubj = getCurrentSubject();
  try {
    const res = await recognizePhotoQuestions(
      imageDataUrl,
      origSubj,
      appState.settings.currentGrade,
      {
        singleOnly: options?.singleOnly ?? false,
        rawImage: appState.capture.rawImage ?? imageDataUrl,
        onStage: (stage) => {
          appState.capture.loadingStage = stage;
          requestRender();
        },
      }
    );
    const elapsedSec = ((performance.now() - t0) / 1000).toFixed(1);
    if (res.items.length >= 2) {
      appState.capture = {
        ...appState.capture,
        step: 'batch',
        origSubjectId: origSubj.id,
        targetSubjectId: origSubj.id,
        isManualEntry: false,
        isDemo: false,
        loadingStage: undefined,
        batchItems: res.items,
        batchMarkStrategy: res.markStrategy,
        editingBatchItemId: undefined,
        elapsedSec,
      };
    } else {
      const single = res.items[0];
      appState.capture = {
        ...appState.capture,
        step: 'done',
        origSubjectId: origSubj.id,
        targetSubjectId: single.targetSubjectId,
        isManualEntry: false,
        questionNo: single.questionNo,
        stemLatex: single.stemLatex,
        qType: single.qType,
        kpIds: single.kpIds,
        answerKey: single.answerKey,
        answerManual: false,
        isDemo: false,
        loadingStage: undefined,
        autoSwitchedFrom: single.autoSwitchedFrom,
        batchItems: undefined,
        batchMarkStrategy: undefined,
        editingBatchItemId: undefined,
        elapsedSec,
      };
    }
  } catch (err) {
    appState.capture.step = 'error';
    appState.capture.loadingStage = undefined;
    appState.capture.errorMsg = err instanceof Error ? err.message : '识别失败';
  }
  requestRender();
}

export function renderCapture(container: HTMLElement): void {
  const c = appState.capture;
  const subj = getCurrentSubject();
  const gradeLabel = GRADE_LABELS[appState.settings.currentGrade];
  const drafts = getSubjectDrafts();
  const hasApiKey = Boolean(appState.settings.apiKey.trim());

  const draftsBar =
    drafts.length > 0 && c.step === 'ready'
      ? `
      <section class="liquid-glass rounded-[22px] p-3 space-y-2" style="border-color:var(--p-warn)">
        <div class="flex items-center justify-between text-xs">
          <span class="font-bold" style="color:var(--p-warn)">待重试的离线草稿（${drafts.length}）</span>
          <span class="text-[11px]" style="color:var(--p-muted)">有网后点重试即可</span>
        </div>
        <div class="space-y-1.5">
          ${drafts
            .map(
              (d) => `
              <div class="sub-glass rounded-[14px] p-2 flex items-center gap-2">
                <img src="${sanitizeImageDataUrl(d.rawImageDataUrl) ?? ''}" class="w-11 h-11 rounded-lg object-cover border border-white/60 shrink-0" />
                <div class="min-w-0 flex-1">
                  <div class="text-xs font-semibold truncate">${GRADE_LABELS[d.grade]} · ${formatRelativeTime(d.createdAt)}</div>
                  <div class="text-[11px] truncate" style="color:var(--p-muted)">${escapeHtml(d.lastError || '待联网识别')}</div>
                </div>
                <button data-retry-draft="${escapeHtml(d.id)}" class="m3-btn text-[11px] px-2.5 py-1 rounded-full text-white font-semibold shrink-0" style="background:var(--p-accent)">重试</button>
                <button data-del-draft="${escapeHtml(d.id)}" class="m3-btn text-[11px] p-1.5 rounded-full sub-glass shrink-0" style="color:var(--p-muted)">${ICONS.trash}</button>
              </div>`
            )
            .join('')}
        </div>
      </section>`
      : '';

  if (c.step === 'loading') {
    const safeThumb = sanitizeImageDataUrl(c.croppedImage ?? c.rawImage);
    container.innerHTML = `
      <section class="liquid-glass rounded-[28px] p-6 text-center space-y-3.5">
        ${safeThumb ? `<img src="${safeThumb}" class="w-full max-h-36 object-contain rounded-2xl bg-white/80 border border-white/90 mx-auto" />` : ''}
        <div class="w-9 h-9 mx-auto rounded-full border-[3px] spin" style="border-color:var(--p-accent);border-top-color:transparent"></div>
        <div class="text-sm font-bold">${escapeHtml(c.loadingStage || '多模态大模型识别中...')}</div>
        <div class="text-xs space-y-1" style="color:var(--p-muted)">
          <div>1. 有红/蓝批改痕迹时优先挑出错题，忽略手写草稿</div>
          <div>2. 自动判定所属学科，并批量匹配本地标准知识点</div>
          <div>3. 顺带生成核对用参考答案</div>
        </div>
      </section>
    `;
    return;
  }

  if (c.step === 'saved') {
    const savedN = c.savedCount ?? 1;
    container.innerHTML = `
      <section class="liquid-glass rounded-[28px] p-7 text-center space-y-4">
        <div class="w-12 h-12 mx-auto rounded-full flex items-center justify-center text-white shadow-md" style="background:var(--p-ok)">
          ${ICONS.check}
        </div>
        <div class="space-y-1">
          <div class="text-base font-bold">${savedN > 1 ? `已存入 ${savedN} 道错题到「新拍待打」池` : '已存入「新拍待打」池'}</div>
          <p class="text-xs" style="color:var(--p-muted)">薄弱知识点统计已自动更新，可继续拍照录入。</p>
        </div>
        <div class="grid grid-cols-2 gap-2.5 text-xs pt-1">
          <button id="btnContinueCap" class="m3-btn py-3 rounded-full text-white font-bold shadow-md"
                  style="background:linear-gradient(135deg, var(--p-accent), var(--p-accent-2))">继续拍错题</button>
          <button id="btnGoPaper" class="m3-btn py-3 rounded-full sub-glass font-semibold">去出卷打印</button>
        </div>
      </section>
    `;
    container.querySelector('#btnContinueCap')?.addEventListener('click', () => {
      resetCapture();
      requestRender();
    });
    container.querySelector('#btnGoPaper')?.addEventListener('click', () => {
      resetCapture();
      appState.tab = 'mistakes';
      requestRender();
    });
    return;
  }

  if (c.step === 'error') {
    const safeCrop = sanitizeImageDataUrl(c.croppedImage);
    container.innerHTML = `
      <section class="liquid-glass rounded-[28px] p-5 space-y-3.5">
        <div class="flex items-center justify-between gap-2">
          <div class="text-sm font-bold" style="color:var(--p-danger)">识别暂未成功</div>
          <button id="btnErrBack" class="text-xs font-medium" style="color:var(--p-muted)">返回重拍</button>
        </div>
        <div class="p-3 rounded-[18px] text-xs leading-relaxed" style="background:var(--p-danger-soft);color:var(--p-danger)">
          ${escapeHtml(c.errorMsg || '请求失败')}
        </div>
        ${safeCrop ? `<img src="${safeCrop}" class="w-full max-h-48 object-contain rounded-2xl bg-white/80 border border-white" />` : ''}
        <div class="grid grid-cols-2 gap-2 text-xs">
          <button id="btnErrRetry" class="m3-btn py-2.5 rounded-full text-white font-semibold" style="background:var(--p-accent)">重试识别</button>
          <button id="btnErrRetake" class="m3-btn py-2.5 rounded-full sub-glass font-semibold">返回重拍</button>
          <button id="btnErrDraft" class="m3-btn py-2.5 rounded-full sub-glass font-semibold">存为离线草稿</button>
          <button id="btnErrManual" class="m3-btn py-2.5 rounded-full sub-glass font-semibold" style="color:var(--p-accent)">手动录题/粘贴</button>
        </div>
        ${
          c.rawImage
            ? `<button id="btnErrCropRetry" class="m3-btn w-full py-2 rounded-full sub-glass text-xs font-semibold" style="color:var(--p-accent)">
                框选单题重试
              </button>`
            : ''
        }
        <button id="btnErrSettings" class="m3-btn w-full py-2 rounded-full sub-glass text-xs font-medium" style="color:var(--p-muted)">
          检查大模型 API 设置
        </button>
      </section>
    `;
    const handleRetakeFromError = () => {
      resetCapture();
      requestRender();
    };
    container.querySelector('#btnErrBack')?.addEventListener('click', handleRetakeFromError);
    container.querySelector('#btnErrRetake')?.addEventListener('click', handleRetakeFromError);
    container.querySelector('#btnErrCropRetry')?.addEventListener('click', () => {
      if (!c.rawImage) return;
      openCropModal({
        imageDataUrl: c.rawImage,
        title: '框选单道错题重试',
        subtitle: '拖动四个角圆点，只框住要识别的那 1 道题',
        confirmText: '识别这 1 题',
        defaultFull: false,
        onConfirm: (cropped) => {
          appState.capture.croppedImage = cropped;
          void runRecognition(cropped, { singleOnly: true });
        },
      });
    });
    container.querySelector('#btnErrRetry')?.addEventListener('click', () => {
      if (c.croppedImage) void runRecognition(c.croppedImage, { singleOnly: false });
    });
    container.querySelector('#btnErrDraft')?.addEventListener('click', async () => {
      const img = c.croppedImage ?? c.rawImage;
      if (img) {
        const draft: OfflineDraft = {
          id: `draft_${Date.now()}`,
          subject: appState.settings.currentSubject,
          grade: appState.settings.currentGrade,
          rawImageDataUrl: img,
          createdAt: Date.now(),
          lastError: c.errorMsg,
        };
        await saveDraft(draft);
        appState.drafts.unshift(draft);
        showToast('已暂存为离线草稿，有网后再重试');
      }
      resetCapture();
      requestRender();
    });
    container.querySelector('#btnErrManual')?.addEventListener('click', () => {
      appState.capture = {
        ...appState.capture,
        step: 'done',
        isManualEntry: true,
        origSubjectId: appState.settings.currentSubject,
        targetSubjectId: appState.settings.currentSubject,
        answerManual: true,
        isDemo: false,
      };
      requestRender();
    });
    container.querySelector('#btnErrSettings')?.addEventListener('click', openSettingsSheet);
    return;
  }

  if (c.step === 'batch') {
    const items = c.batchItems ?? [];
    const checkedCount = items.filter((it) => it.checked).length;
    const origSubjId = c.origSubjectId ?? appState.settings.currentSubject;
    const origSubjName =
      appState.subjects.find((s) => s.id === origSubjId)?.name ?? subj.name;
    const crossSubjIds = Array.from(
      new Set(
        items
          .filter((it) => it.checked && it.targetSubjectId !== appState.settings.currentSubject)
          .map((it) => it.targetSubjectId)
      )
    );
    const crossSubjNames = crossSubjIds
      .map((id) => appState.subjects.find((s) => s.id === id)?.name ?? id)
      .join('、');
    const canSupplementCrop = Boolean(c.rawImage ?? c.croppedImage);
    const strategyHint =
      c.batchMarkStrategy === 'marked_only'
        ? '已按卷面红/蓝笔批改痕迹挑出错题；核对题号无误后直接一键入库'
        : '已提取画面中全部完整题目；取消勾选不需要的题后一键入库';

    container.innerHTML = `
      <section class="liquid-glass rounded-[28px] p-4 space-y-3.5">
        <div class="flex items-center justify-between">
          <span class="text-sm font-bold" style="color:var(--p-ok)">识别到 ${items.length} 道错题${c.elapsedSec ? ` · ${escapeHtml(c.elapsedSec)}s` : ''}</span>
          <button id="btnBatchCancel" class="text-xs font-medium" style="color:var(--p-muted)">${c.activeQueueItemId ? '返回队列' : '取消/重拍'}</button>
        </div>

        <div class="p-2.5 rounded-2xl text-[11px] leading-relaxed" style="background:var(--p-accent-soft);color:var(--p-accent)">
          ${escapeHtml(strategyHint)}
        </div>

        ${
          crossSubjIds.length > 0
            ? `<div id="batchCrossBanner" class="p-2.5 rounded-2xl text-[11px] font-medium flex items-center justify-between gap-2" style="background:var(--p-warn-soft);color:var(--p-warn)">
                <span>识别到跨学科题目（${escapeHtml(crossSubjNames)}），确认入库时按各题学科归档</span>
                <button id="btnBatchRevertAll" class="px-2 py-0.5 rounded-full bg-white/85 font-semibold shrink-0" style="color:var(--p-fg)">全部改回${escapeHtml(origSubjName)}</button>
              </div>`
            : ''
        }

        <div class="space-y-2.5">
          ${items
            .map((it, idx) => {
              const itemSubj =
                appState.subjects.find((s) => s.id === it.targetSubjectId) ?? subj;
              const isItemCross = it.targetSubjectId !== appState.settings.currentSubject;
              const qLabel = it.questionNo ? `第${it.questionNo}题` : `#${idx + 1}`;
              const kpTags = it.kpIds
                .map((id) => getKpById(id)?.name)
                .filter((n): n is string => Boolean(n));
              return `
                <div data-batch-card="${escapeHtml(it.id)}" class="sub-glass rounded-[20px] p-3 space-y-2 transition-opacity" style="${it.checked ? '' : 'opacity:0.52'}">
                  <div class="flex items-start gap-2.5">
                    <button data-batch-toggle="${escapeHtml(it.id)}" aria-label="勾选此题" class="m3-btn w-6 h-6 mt-0.5 rounded-full border flex items-center justify-center text-xs font-bold shrink-0"
                            style="${it.checked ? 'background:var(--p-accent);border-color:var(--p-accent);color:#fff' : 'background:#fff;border-color:var(--sub-border);color:transparent'}">✓</button>
                    <div class="min-w-0 flex-1 space-y-1.5">
                      <div class="flex items-center justify-between gap-2">
                        <div class="flex flex-wrap items-center gap-1 min-w-0">
                          <span class="text-[11px] px-2 py-0.5 rounded-full font-bold shrink-0" style="background:var(--p-accent-soft);color:var(--p-accent)">${escapeHtml(qLabel)}</span>
                          <span class="text-[11px] px-2 py-0.5 rounded-full bg-white/75 font-semibold shrink-0">${QUESTION_TYPE_META[it.qType].shortLabel}</span>
                          ${
                            isItemCross
                              ? `<span class="text-[11px] px-2 py-0.5 rounded-full font-semibold shrink-0" style="background:var(--p-warn-soft);color:var(--p-warn)">${escapeHtml(itemSubj.short)}</span>`
                              : ''
                          }
                        </div>
                        <button data-batch-edit="${escapeHtml(it.id)}" class="m3-btn text-[11px] px-2.5 py-0.5 rounded-full bg-white/85 font-semibold shrink-0" style="color:var(--p-accent)">编辑/配图</button>
                      </div>
                      <div class="text-xs leading-relaxed line-clamp-2">${renderMixedLatex(it.stemLatex)}</div>
                      <div class="flex flex-wrap items-center gap-1">
                        ${
                          kpTags.length > 0
                            ? kpTags
                                .map(
                                  (name) =>
                                    `<span class="text-[10px] px-2 py-0.5 rounded-full font-semibold" style="background:var(--p-danger-soft);color:var(--p-danger)">${escapeHtml(name)}</span>`
                                )
                                .join('')
                            : `<span class="text-[10px]" style="color:var(--p-muted)">待关联知识点</span>`
                        }
                        ${
                          it.diagramImage
                            ? `<span class="text-[10px] px-2 py-0.5 rounded-full font-semibold" style="background:var(--p-ok-soft);color:var(--p-ok)">已配图</span>`
                            : ''
                        }
                      </div>
                    </div>
                  </div>
                </div>`;
            })
            .join('')}
        </div>

        ${
          canSupplementCrop
            ? `<button id="btnBatchSupplement" class="m3-btn sub-glass w-full py-2.5 rounded-full text-xs font-semibold" style="color:var(--p-accent)">
                有漏题？从这张原图补框 1 题
              </button>`
            : ''
        }

        <button id="btnBatchSaveAll" class="m3-btn w-full py-3 rounded-full text-white text-xs font-bold shadow-md disabled:opacity-50"
                ${checkedCount === 0 ? 'disabled' : ''}
                style="background:linear-gradient(135deg, var(--p-accent), var(--p-accent-2))">
          一键全部入库（已选 ${checkedCount} 题）
        </button>
      </section>
    `;

    const saveBtn = container.querySelector('#btnBatchSaveAll') as HTMLButtonElement;
    container.querySelector('#btnBatchCancel')?.addEventListener('click', () => {
      resetCapture();
      requestRender();
    });
    container.querySelector('#btnBatchRevertAll')?.addEventListener('click', () => {
      const revertKps = appState.knowledgePoints.filter(
        (k) => k.subject === origSubjId && k.grade <= appState.settings.currentGrade
      );
      const fallbackKp = revertKps[0]?.id ? [revertKps[0].id] : [];
      for (const it of items) {
        if (it.targetSubjectId !== origSubjId) {
          it.targetSubjectId = origSubjId;
          it.autoSwitchedFrom = undefined;
          it.kpIds = [...fallbackKp];
        }
      }
      showToast(`已全部改回「${origSubjName}」，可点编辑调整知识点`);
      requestRender();
    });
    container.querySelectorAll('[data-batch-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const b = btn as HTMLElement;
        const id = b.dataset.batchToggle!;
        const it = items.find((x) => x.id === id);
        if (!it) return;
        it.checked = !it.checked;
        b.style.background = it.checked ? 'var(--p-accent)' : '#fff';
        b.style.borderColor = it.checked ? 'var(--p-accent)' : 'var(--sub-border)';
        b.style.color = it.checked ? '#fff' : 'transparent';
        const card = container.querySelector(`[data-batch-card="${CSS.escape(id)}"]`) as HTMLElement | null;
        if (card) card.style.opacity = it.checked ? '' : '0.52';
        const newCount = items.filter((x) => x.checked).length;
        saveBtn.disabled = newCount === 0;
        saveBtn.textContent = `一键全部入库（已选 ${newCount} 题）`;
      });
    });
    container.querySelectorAll('[data-batch-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = (btn as HTMLElement).dataset.batchEdit!;
        const it = items.find((x) => x.id === id);
        if (!it) return;
        appState.capture = {
          ...appState.capture,
          step: 'done',
          editingBatchItemId: it.id,
          questionNo: it.questionNo,
          origSubjectId: it.origSubjectId,
          targetSubjectId: it.targetSubjectId,
          autoSwitchedFrom: it.autoSwitchedFrom,
          stemLatex: it.stemLatex,
          qType: it.qType,
          kpIds: [...it.kpIds],
          answerKey: it.answerKey,
          answerManual: it.answerManual,
          diagramImage: it.diagramImage,
          isManualEntry: false,
          isDemo: false,
        };
        requestRender();
      });
    });
    container.querySelector('#btnBatchSupplement')?.addEventListener('click', () => {
      const src = c.rawImage ?? c.croppedImage;
      if (!src) return;
      openCropModal({
        imageDataUrl: src,
        title: '框选漏掉的那 1 道题',
        subtitle: '拖动四个角圆点，只框住漏掉的那 1 道题',
        confirmText: '识别这 1 题',
        defaultFull: false,
        onConfirm: (cropped) => {
          void runSupplementCropRecognition(cropped, 'batch');
        },
      });
    });
    saveBtn?.addEventListener('click', async () => {
      const selected = items.filter((it) => it.checked && it.stemLatex.trim().length > 0);
      if (selected.length === 0) {
        showToast('请至少勾选 1 道有效题目');
        return;
      }
      saveBtn.disabled = true;
      saveBtn.textContent = '正在入库...';
      const now = Date.now();
      for (let i = 0; i < selected.length; i++) {
        const it = selected[i];
        const saveSubjId = it.targetSubjectId || appState.settings.currentSubject;
        const saveSubjKps = appState.knowledgePoints.filter(
          (k) => k.subject === saveSubjId && k.grade <= appState.settings.currentGrade
        );
        const safeRaw = sanitizeImageDataUrl(it.croppedImage ?? it.rawImage ?? c.croppedImage ?? c.rawImage);
        const safeDiag = sanitizeImageDataUrl(it.diagramImage);
        const mistake: MistakeItem = {
          id: `m_${now}_${i}_${Math.random().toString(36).slice(2, 6)}`,
          subject: saveSubjId,
          grade: appState.settings.currentGrade,
          qType: it.qType,
          stemLatex: it.stemLatex.trim(),
          kpIds:
            it.kpIds.length > 0
              ? [...it.kpIds]
              : [saveSubjKps[0]?.id ?? ''].filter(Boolean),
          answerKey: it.answerKey.trim() || '（待补充答案）',
          answerSource: it.answerManual ? 'manual' : 'ai',
          relapseCount: 0,
          reviewed: false,
          hasRawImage: Boolean(safeRaw),
          hasDiagramImage: Boolean(safeDiag),
          nextReviewAt: now + THREE_DAYS_MS,
          createdAt: now + i,
        };
        const stored = await saveMistake(mistake, {
          rawImageDataUrl: safeRaw ?? null,
          diagramImageDataUrl: safeDiag ?? null,
        });
        appState.mistakes.unshift(stored);
      }

      const distinctTargetIds = Array.from(new Set(selected.map((it) => it.targetSubjectId)));
      if (
        distinctTargetIds.length === 1 &&
        distinctTargetIds[0] !== appState.settings.currentSubject
      ) {
        appState.settings = await saveSettings({ currentSubject: distinctTargetIds[0] });
        appState.collapsedBooks.clear();
        appState.draftPaperIds = [];
      }

      if (c.draftId) {
        await removeDraft(c.draftId);
        appState.drafts = appState.drafts.filter((d) => d.id !== c.draftId);
      }
      if (c.activeQueueItemId) {
        appState.captureQueue = appState.captureQueue.filter(
          (q) => q.id !== c.activeQueueItemId
        );
      }
      syncKpStatsInMemory();
      appState.draftPaperIds = [];

      const nextReady = appState.captureQueue.find((q) => q.status === 'ready');
      if (nextReady) {
        openQueueItemForReview(nextReady.id);
        showToast(`已入库 ${selected.length} 题！已打开队列下一项`);
      } else {
        resetCapture();
        appState.capture.step = 'saved';
        appState.capture.savedCount = selected.length;
        showToast(`已存入 ${selected.length} 道错题并更新薄弱统计`);
      }
      requestRender();
    });
    return;
  }

  if (c.step === 'done') {
    const isEditingBatch = Boolean(c.editingBatchItemId);
    const canSingleSupplement =
      !isEditingBatch &&
      !c.isManualEntry &&
      !c.isDemo &&
      Boolean(c.rawImage ?? c.croppedImage);
    const targetSubjId = c.targetSubjectId ?? appState.settings.currentSubject;
    const targetSubj =
      appState.subjects.find((s) => s.id === targetSubjId) ?? subj;
    const origSubjName =
      appState.subjects.find((s) => s.id === c.origSubjectId)?.name ?? subj.name;
    const isCrossSubject = targetSubj.id !== appState.settings.currentSubject;
    const selectedKpChips = c.kpIds
      .map((id) => getKpById(id))
      .filter((k): k is KnowledgePoint => Boolean(k));
    const safeDiag = sanitizeImageDataUrl(c.diagramImage);
    const headerTitle = isEditingBatch
      ? `编辑题目${c.questionNo ? ` · 第${c.questionNo}题` : ''}`
      : c.isDemo
      ? '模拟识别体验'
      : c.isManualEntry
      ? '手动录题 / 粘贴文字'
      : `识别完成 · ${c.elapsedSec ?? ''}s`;

    container.innerHTML = `
      <section class="liquid-glass rounded-[28px] p-4 space-y-3.5">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-1.5">
            <span class="text-sm font-bold" style="color:${c.isManualEntry || isEditingBatch ? 'var(--p-accent)' : 'var(--p-ok)'}">${escapeHtml(headerTitle)}</span>
          </div>
          <button id="btnRecap" class="text-xs font-medium" style="color:var(--p-muted)">${isEditingBatch ? '返回清单' : c.activeQueueItemId ? '返回队列' : '取消/重拍'}</button>
        </div>

        ${
          isCrossSubject
            ? `<div class="p-2.5 rounded-2xl text-[11px] font-medium flex items-center justify-between gap-2" style="background:var(--p-accent-soft);color:var(--p-accent)">
                <span>识别为「${escapeHtml(targetSubj.name)}」，确认入库后将归入该学科</span>
                <button id="btnRevertSubject" class="px-2 py-0.5 rounded-full bg-white/80 font-semibold shrink-0">改回${escapeHtml(origSubjName)}</button>
              </div>`
            : ''
        }

        ${
          c.isDemo
            ? `<div class="p-2.5 rounded-2xl text-[11px]" style="background:var(--p-warn-soft);color:var(--p-warn)">
                当前为未配置 API Key 的演示样例，可在右上角设置填入 Key 启用真实拍题识别，或点下方「粘贴文字/手动录题」。
              </div>`
            : ''
        }

        <!-- 题干排版预览 + 默认折叠的微调编辑框 -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between text-xs" style="color:var(--p-muted)">
            <span>${c.isManualEntry ? '粘贴或输入题干（公式用 $...$ 包裹）' : '去手写 · 印刷体题干'}</span>
            <button id="btnToggleStemEdit" type="button" class="font-semibold" style="color:var(--p-accent)">${c.isManualEntry || !c.stemLatex.trim() ? '收起编辑' : '微调文字'}</button>
          </div>
          <div id="capStemPreview" class="sub-glass p-3 rounded-[16px] text-xs bg-white/75 math-prose overflow-x-auto">${c.stemLatex ? renderMixedLatex(c.stemLatex) : '<span style="color:var(--p-muted)">实时排版预览区</span>'}</div>
          <textarea id="capStemInput" rows="4" placeholder="直接粘贴老师发的文字题干，或输入题目内容…" class="${c.isManualEntry || !c.stemLatex.trim() ? '' : 'hidden '}sub-glass w-full p-3 rounded-[16px] text-xs leading-relaxed font-mono focus:outline-none">${escapeHtml(c.stemLatex)}</textarea>
        </div>

        <!-- 题型选择 -->
        <div class="space-y-1.5">
          <div class="text-xs" style="color:var(--p-muted)">${c.isManualEntry ? '选择题型' : '自动识别题型（点击可调整）'}</div>
          <div class="grid grid-cols-4 gap-1.5 text-xs">
            ${(['choice', 'fill', 'judge', 'solve'] as QuestionType[])
              .map(
                (qt) => `
                <button data-cap-qtype="${qt}" class="m3-btn py-1.5 rounded-full font-semibold transition-all ${
                  c.qType === qt ? 'text-white shadow-sm' : 'sub-glass'
                }" style="${c.qType === qt ? 'background:var(--p-accent)' : 'color:var(--p-muted)'}">
                  ${QUESTION_TYPE_META[qt].shortLabel}
                </button>`
              )
              .join('')}
          </div>
        </div>

        <!-- 知识点标签 -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between text-xs">
            <span style="color:var(--p-muted)">映射的本地知识点（${escapeHtml(targetSubj.name)}）</span>
            <button id="btnPickCapKps" class="font-semibold" style="color:var(--p-accent)">调整标签</button>
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${
              selectedKpChips.length > 0
                ? selectedKpChips
                    .map(
                      (kp) =>
                        `<span class="text-xs px-2.5 py-1 rounded-full font-semibold" style="background:var(--p-danger-soft);color:var(--p-danger)">${escapeHtml(kp.name)}</span>`
                    )
                    .join('')
                : `<span class="text-xs" style="color:var(--p-muted)">未关联知识点，请点右侧调整</span>`
            }
          </div>
        </div>

        <!-- 核对用参考答案（多行公式渲染 + 可展开多行编辑） -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between text-xs gap-2">
            <span style="color:var(--p-muted)">核对用参考答案</span>
            <div class="flex items-center gap-1.5 shrink-0">
              <span id="capAnsBadge" class="px-2 py-0.5 rounded-full text-[11px] font-semibold"
                    style="${c.answerManual ? 'background:var(--p-ok-soft);color:var(--p-ok)' : 'background:var(--p-accent-soft);color:var(--p-accent)'}">
                ${c.answerManual ? '标准答案' : 'AI参考'}
              </span>
              <button id="btnToggleAnsEdit" type="button" class="font-semibold" style="color:var(--p-accent)">${c.isManualEntry || !c.answerKey.trim() ? '收起' : '修改'}</button>
            </div>
          </div>
          <div id="capAnsPreview" class="sub-glass p-3 rounded-[16px] text-xs bg-white/75 math-prose overflow-x-auto cursor-pointer">${c.answerKey ? renderAnswerKey(c.answerKey) : '<span style="color:var(--p-muted)">暂无答案，点击填写答案或关键得分步</span>'}</div>
          <textarea id="capAnsInput" rows="4" class="${c.isManualEntry || !c.answerKey.trim() ? '' : 'hidden '}sub-glass w-full p-3 rounded-[16px] text-xs leading-relaxed font-mono focus:outline-none" placeholder="支持按小问分组：&#10;【答案】最终结果&#10;【思路】1~2句关键思路">${escapeHtml(c.answerKey)}</textarea>
        </div>

        <!-- 配图离线扫描漂白 + 白色画笔 -->
        <div class="sub-glass p-3 rounded-[18px] space-y-2">
          <div class="flex items-center justify-between text-xs">
            <span class="font-semibold">配图处理（几何图/图像题可选）</span>
            <div class="flex items-center gap-2">
              <button id="btnAddDiagram" class="font-semibold" style="color:var(--p-accent)">
                ${safeDiag ? '重新编辑' : '框选漂白配图'}
              </button>
              ${
                safeDiag
                  ? `<button id="btnClearDiagram" class="font-medium" style="color:var(--p-muted)">清除</button>`
                  : ''
              }
            </div>
          </div>
          ${
            safeDiag
              ? `<img src="${safeDiag}" class="w-full max-h-36 object-contain rounded-xl bg-white border border-slate-200 p-1" />`
              : `<div class="text-[11px]" style="color:var(--p-muted)">纯文字/公式题无需配图，打印时直接用高清矢量公式重排。</div>`
          }
        </div>

        <button id="btnSaveMistake" class="m3-btn w-full py-3 rounded-full text-white text-xs font-bold shadow-md"
                style="background:linear-gradient(135deg, var(--p-accent), var(--p-accent-2))">
          ${
            isEditingBatch
              ? '保存并返回清单'
              : isCrossSubject
              ? `确认存入「${escapeHtml(targetSubj.name)}」待打池`
              : '确认存入「新拍待打」池'
          }
        </button>
        ${
          canSingleSupplement
            ? `<button id="btnSingleSupplement" class="m3-btn sub-glass w-full py-2 rounded-full text-xs font-semibold" style="color:var(--p-accent)">
                这张图还有漏题？从原图补框 1 题
              </button>`
            : ''
        }
      </section>
    `;

    container.querySelector('#btnRecap')?.addEventListener('click', () => {
      if (isEditingBatch) {
        c.editingBatchItemId = undefined;
        c.step = 'batch';
      } else {
        resetCapture();
      }
      requestRender();
    });
    container.querySelector('#btnRevertSubject')?.addEventListener('click', () => {
      const revertId = c.origSubjectId ?? appState.settings.currentSubject;
      c.targetSubjectId = revertId;
      c.autoSwitchedFrom = undefined;
      const revertKps = appState.knowledgePoints.filter(
        (k) => k.subject === revertId && k.grade <= appState.settings.currentGrade
      );
      c.kpIds = revertKps[0]?.id ? [revertKps[0].id] : [];
      showToast(`已改回「${origSubjName}」，请确认知识点标签`);
      requestRender();
    });
    const stemInput = container.querySelector('#capStemInput') as HTMLTextAreaElement;
    const stemPreview = container.querySelector('#capStemPreview') as HTMLElement;
    const toggleStemBtn = container.querySelector('#btnToggleStemEdit') as HTMLButtonElement | null;
    toggleStemBtn?.addEventListener('click', () => {
      const hidden = stemInput.classList.toggle('hidden');
      toggleStemBtn.textContent = hidden ? '微调文字' : '收起编辑';
      if (!hidden) stemInput.focus();
    });
    stemInput?.addEventListener('input', () => {
      c.stemLatex = stemInput.value;
      stemPreview.innerHTML = c.stemLatex
        ? renderMixedLatex(c.stemLatex)
        : '<span style="color:var(--p-muted)">实时排版预览区</span>';
    });
    container.querySelectorAll('[data-cap-qtype]').forEach((btn) => {
      btn.addEventListener('click', () => {
        c.qType = (btn as HTMLElement).dataset.capQtype as QuestionType;
        requestRender();
      });
    });
    container.querySelector('#btnPickCapKps')?.addEventListener('click', () => {
      openKpPickerSheet(
        c.kpIds,
        (ids) => {
          c.kpIds = ids;
          requestRender();
        },
        targetSubjId
      );
    });
    const ansInput = container.querySelector('#capAnsInput') as HTMLTextAreaElement;
    const ansPreview = container.querySelector('#capAnsPreview') as HTMLElement;
    const ansBadge = container.querySelector('#capAnsBadge') as HTMLElement;
    const toggleAnsBtn = container.querySelector('#btnToggleAnsEdit') as HTMLButtonElement | null;
    const setAnsEditorOpen = (open: boolean) => {
      ansInput.classList.toggle('hidden', !open);
      if (toggleAnsBtn) toggleAnsBtn.textContent = open ? '收起' : '修改';
      if (open) ansInput.focus();
    };
    toggleAnsBtn?.addEventListener('click', () => {
      setAnsEditorOpen(ansInput.classList.contains('hidden'));
    });
    ansPreview?.addEventListener('click', () => {
      if (ansInput.classList.contains('hidden')) setAnsEditorOpen(true);
    });
    ansInput?.addEventListener('input', () => {
      c.answerKey = ansInput.value;
      c.answerManual = true;
      ansPreview.innerHTML = c.answerKey
        ? renderAnswerKey(c.answerKey)
        : '<span style="color:var(--p-muted)">暂无答案，点击填写答案或关键得分步</span>';
      ansBadge.textContent = '标准答案';
      ansBadge.style.background = 'var(--p-ok-soft)';
      ansBadge.style.color = 'var(--p-ok)';
    });
    container.querySelector('#btnAddDiagram')?.addEventListener('click', async () => {
      const picked =
        c.rawImage ?? c.croppedImage
          ? { dataUrl: (c.rawImage ?? c.croppedImage)!, cropped: false }
          : await pickImageFromDevice('gallery');
      if (!picked?.dataUrl) return;
      openCropModal({
        imageDataUrl: picked.dataUrl,
        title: '框选需要打印的配图区域',
        onConfirm: (cropped) => {
          openDiagramEditorModal({
            sourceImageDataUrl: cropped,
            onSave: (cleaned) => {
              c.diagramImage = cleaned;
              requestRender();
            },
          });
        },
      });
    });
    container.querySelector('#btnClearDiagram')?.addEventListener('click', () => {
      c.diagramImage = undefined;
      requestRender();
    });
    container.querySelector('#btnSingleSupplement')?.addEventListener('click', () => {
      const src = c.rawImage ?? c.croppedImage;
      if (!src) return;
      openCropModal({
        imageDataUrl: src,
        title: '框选漏掉的那 1 道题',
        subtitle: '拖动四个角圆点，只框住漏掉的那 1 道题',
        confirmText: '识别这 1 题',
        defaultFull: false,
        onConfirm: (cropped) => {
          void runSupplementCropRecognition(cropped, 'done');
        },
      });
    });
    container.querySelector('#btnSaveMistake')?.addEventListener('click', async () => {
      if (!c.stemLatex.trim()) {
        showToast('题干不能为空');
        return;
      }
      if (isEditingBatch && c.batchItems) {
        const idx = c.batchItems.findIndex((x) => x.id === c.editingBatchItemId);
        if (idx >= 0) {
          c.batchItems[idx] = {
            ...c.batchItems[idx],
            stemLatex: c.stemLatex.trim(),
            qType: c.qType,
            kpIds: [...c.kpIds],
            answerKey: c.answerKey.trim() || '（待补充答案）',
            answerManual: c.answerManual,
            diagramImage: c.diagramImage,
            targetSubjectId: c.targetSubjectId ?? appState.settings.currentSubject,
            autoSwitchedFrom: c.autoSwitchedFrom,
          };
        }
        c.editingBatchItemId = undefined;
        c.step = 'batch';
        showToast('已更新该题内容');
        requestRender();
        return;
      }
      const saveSubjId = c.targetSubjectId ?? appState.settings.currentSubject;
      const saveSubjKps = appState.knowledgePoints.filter(
        (k) => k.subject === saveSubjId && k.grade <= appState.settings.currentGrade
      );
      const safeRaw = sanitizeImageDataUrl(c.croppedImage ?? c.rawImage);
      const safeDiag = sanitizeImageDataUrl(c.diagramImage);
      const item: MistakeItem = {
        id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        subject: saveSubjId,
        grade: appState.settings.currentGrade,
        qType: c.qType,
        stemLatex: c.stemLatex.trim(),
        kpIds:
          c.kpIds.length > 0
            ? [...c.kpIds]
            : [saveSubjKps[0]?.id ?? ''].filter(Boolean),
        answerKey: c.answerKey.trim() || '（待补充答案）',
        answerSource: c.answerManual ? 'manual' : 'ai',
        relapseCount: 0,
        reviewed: false,
        hasRawImage: Boolean(safeRaw),
        hasDiagramImage: Boolean(safeDiag),
        nextReviewAt: Date.now() + THREE_DAYS_MS,
        createdAt: Date.now(),
      };
      const stored = await saveMistake(item, {
        rawImageDataUrl: safeRaw ?? null,
        diagramImageDataUrl: safeDiag ?? null,
      });
      appState.mistakes.unshift(stored);

      // Switch active subject ONLY when user confirms saving
      if (saveSubjId !== appState.settings.currentSubject) {
        appState.settings = await saveSettings({ currentSubject: saveSubjId });
        appState.collapsedBooks.clear();
        appState.draftPaperIds = [];
      }

      if (c.draftId) {
        await removeDraft(c.draftId);
        appState.drafts = appState.drafts.filter((d) => d.id !== c.draftId);
      }
      if (c.activeQueueItemId) {
        appState.captureQueue = appState.captureQueue.filter(
          (q) => q.id !== c.activeQueueItemId
        );
      }
      syncKpStatsInMemory();
      appState.draftPaperIds = [];

      const nextReady = appState.captureQueue.find((q) => q.status === 'ready');
      if (nextReady) {
        openQueueItemForReview(nextReady.id);
        showToast('已入库！已自动打开队列下一题');
      } else {
        resetCapture();
        appState.capture.step = 'saved';
        showToast(`已存入「${targetSubj.name}」并更新薄弱统计`);
      }
      requestRender();
    });
    return;
  }

  const queueBar =
    appState.captureQueue.length > 0
      ? `
      <section class="liquid-glass rounded-[22px] p-3 space-y-2" style="border-color:var(--p-accent)">
        <div class="flex items-center justify-between text-xs">
          <span class="font-bold" style="color:var(--p-accent)">连拍识别队列（${appState.captureQueue.length}）</span>
          <button id="btnQueueAddMore" class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full sub-glass" style="color:var(--p-accent)">+ 继续连拍入队</button>
        </div>
        <div class="space-y-1.5">
          ${appState.captureQueue
            .map((q, idx) => {
              const safeThumb = sanitizeImageDataUrl(q.croppedImage) ?? '';
              const statusText =
                q.status === 'queued'
                  ? '排队中'
                  : q.status === 'recognizing'
                  ? '后台识别中…'
                  : q.status === 'ready'
                  ? q.batchItems && q.batchItems.length >= 2
                    ? `待确认 · ${q.batchItems.length}题`
                    : `待确认 · ${q.elapsedSec ?? ''}s`
                  : '识别失败';
              const statusColor =
                q.status === 'ready'
                  ? 'var(--p-ok)'
                  : q.status === 'error'
                  ? 'var(--p-danger)'
                  : 'var(--p-accent)';
              return `
                <div class="sub-glass rounded-[14px] p-2 flex items-center gap-2">
                  <img src="${safeThumb}" class="w-11 h-11 rounded-lg object-cover border border-white/60 shrink-0" />
                  <div class="min-w-0 flex-1">
                    <div class="text-xs font-semibold truncate">第 ${idx + 1} 题 · <span style="color:${statusColor}">${escapeHtml(statusText)}</span></div>
                    <div class="text-[11px] truncate" style="color:var(--p-muted)">${escapeHtml(q.status === 'ready' ? (q.stemLatex || '') : q.status === 'error' ? (q.errorMsg || '请重试') : '可继续拍下一题')}</div>
                  </div>
                  ${
                    q.status === 'ready'
                      ? `<button data-review-queue="${escapeHtml(q.id)}" class="m3-btn text-[11px] px-2.5 py-1 rounded-full text-white font-semibold shrink-0" style="background:var(--p-ok)">确认</button>`
                      : q.status === 'error'
                      ? `<button data-retry-queue="${escapeHtml(q.id)}" class="m3-btn text-[11px] px-2.5 py-1 rounded-full text-white font-semibold shrink-0" style="background:var(--p-accent)">重试</button>`
                      : ''
                  }
                  <button data-del-queue="${escapeHtml(q.id)}" class="m3-btn text-[11px] p-1.5 rounded-full sub-glass shrink-0" style="color:var(--p-muted)">${ICONS.trash}</button>
                </div>`;
            })
            .join('')}
        </div>
      </section>`
      : '';

  // Ready state
  container.innerHTML = `
    ${queueBar}
    ${draftsBar}
    <section class="liquid-glass rounded-[28px] p-4 space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-sm font-bold">拍照录入错题</h2>
          <p class="text-xs mt-0.5" style="color:var(--p-muted)">仅识别步骤联网调用多模态大模型</p>
        </div>
        <span class="text-xs px-2.5 py-0.5 rounded-full font-semibold" style="background:var(--p-accent-soft);color:var(--p-accent)">
          ${gradeLabel}${escapeHtml(subj.short)}
        </span>
      </div>

      <div class="rounded-[22px] border-2 border-dashed p-5 text-center space-y-2" style="border-color:var(--p-accent);background:var(--sub-surface)">
        <div class="w-12 h-12 mx-auto rounded-2xl flex items-center justify-center" style="background:var(--p-accent-soft);color:var(--p-accent)">
          ${ICONS.camera}
        </div>
        <div class="text-xs font-semibold">对着孩子试卷上的错题拍照</div>
        <div class="text-[11px] leading-relaxed" style="color:var(--p-muted)">
          相机内手指一划即框单题（不划直接拍整页），按快门即拍即识，无需二次确认。
        </div>
      </div>

      <div class="grid grid-cols-2 gap-2.5 text-xs">
        <button id="btnTakePhoto" class="m3-btn py-3 rounded-full text-white font-bold shadow-md flex items-center justify-center gap-1.5"
                style="background:linear-gradient(135deg, var(--p-accent), var(--p-accent-2))">
          ${ICONS.camera}<span>拍照识题</span>
        </button>
        <button id="btnPickGallery" class="m3-btn sub-glass py-3 rounded-full font-semibold flex items-center justify-center gap-1.5">
          ${ICONS.image}<span>相册选图</span>
        </button>
      </div>

      <div class="grid grid-cols-2 gap-2 text-xs">
        <button id="btnQueueCapture" class="m3-btn sub-glass py-2 rounded-full font-semibold" style="color:var(--p-accent)">
          连拍多题入队
        </button>
        <button id="btnManualEntry" class="m3-btn sub-glass py-2 rounded-full font-semibold">
          粘贴文字/手动录题
        </button>
      </div>

      <div class="pt-1 flex items-center justify-between gap-2 text-xs">
        <span class="text-[11px]" style="color:${hasApiKey ? 'var(--p-ok)' : 'var(--p-warn)'}">
          ${hasApiKey ? `已配置模型：${escapeHtml(appState.settings.apiModel)}` : '尚未配置大模型 API Key'}
        </span>
        <button id="btnDemoRecognize" class="m3-btn px-2.5 py-1 rounded-full sub-glass text-[11px] font-semibold flex items-center gap-1" style="color:var(--p-accent)">
          ${ICONS.sparkles}<span>模拟识别体验</span>
        </button>
      </div>
    </section>
  `;

  const handleImagePick = async (src: 'camera' | 'gallery') => {
    const picked = await pickImageFromDevice(src);
    if (!picked) return;
    appState.capture.rawImage = picked.dataUrl;
    appState.capture.croppedImage = picked.dataUrl;
    appState.capture.draftId = undefined;
    appState.capture.batchItems = undefined;
    appState.capture.batchMarkStrategy = undefined;
    appState.capture.editingBatchItemId = undefined;
    void runRecognition(picked.dataUrl, { singleOnly: picked.cropped });
  };

  const handleQueuePick = async (src: 'camera' | 'gallery' = 'camera') => {
    const picked = await pickImageFromDevice(src);
    if (!picked) return;
    const curSubj = getCurrentSubject();
    appState.captureQueue.push({
      id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      rawImage: picked.dataUrl,
      croppedImage: picked.dataUrl,
      origSubjectId: curSubj.id,
      origSubjectName: curSubj.name,
      grade: appState.settings.currentGrade,
      status: 'queued',
      singleOnly: picked.cropped,
    });
    showToast(picked.cropped ? '已框选入队，可继续连拍下一题' : '已加入后台队列，可继续拍下一张');
    requestRender();
    void processCaptureQueue();
  };

  container.querySelector('#btnTakePhoto')?.addEventListener('click', () => void handleImagePick('camera'));
  container.querySelector('#btnPickGallery')?.addEventListener('click', () => void handleImagePick('gallery'));
  container.querySelector('#btnQueueCapture')?.addEventListener('click', () => void handleQueuePick('camera'));
  container.querySelector('#btnQueueAddMore')?.addEventListener('click', () => void handleQueuePick('camera'));
  container.querySelector('#btnManualEntry')?.addEventListener('click', () => {
    const curSubj = getCurrentSubject();
    appState.capture = {
      step: 'done',
      stemLatex: '',
      qType: 'solve',
      kpIds: [],
      answerKey: '',
      answerManual: true,
      isManualEntry: true,
      origSubjectId: curSubj.id,
      targetSubjectId: curSubj.id,
    };
    requestRender();
  });
  container.querySelector('#btnDemoRecognize')?.addEventListener('click', () => {
    const demo = getDemoRecognitionResult(appState.settings.currentSubject, getVisibleKps());
    const curSubj = getCurrentSubject();
    appState.capture = {
      step: 'done',
      stemLatex: demo.stemLatex,
      qType: demo.qType,
      kpIds: demo.kpIds,
      answerKey: demo.answerKey,
      answerManual: false,
      isDemo: true,
      origSubjectId: curSubj.id,
      targetSubjectId: curSubj.id,
    };
    requestRender();
  });

  container.querySelectorAll('[data-review-queue]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openQueueItemForReview((btn as HTMLElement).dataset.reviewQueue!);
      requestRender();
    });
  });
  container.querySelectorAll('[data-retry-queue]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const q = appState.captureQueue.find(
        (x) => x.id === (btn as HTMLElement).dataset.retryQueue
      );
      if (!q) return;
      q.status = 'queued';
      q.errorMsg = undefined;
      requestRender();
      void processCaptureQueue();
    });
  });
  container.querySelectorAll('[data-del-queue]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = (btn as HTMLElement).dataset.delQueue!;
      appState.captureQueue = appState.captureQueue.filter((q) => q.id !== id);
      requestRender();
    });
  });

  container.querySelectorAll('[data-retry-draft]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = (btn as HTMLElement).dataset.retryDraft!;
      const draft = appState.drafts.find((d) => d.id === id);
      if (!draft) return;
      appState.capture.rawImage = draft.rawImageDataUrl;
      appState.capture.croppedImage = draft.rawImageDataUrl;
      appState.capture.draftId = draft.id;
      void runRecognition(draft.rawImageDataUrl, { singleOnly: false });
    });
  });

  container.querySelectorAll('[data-del-draft]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = (btn as HTMLElement).dataset.delDraft!;
      await removeDraft(id);
      appState.drafts = appState.drafts.filter((d) => d.id !== id);
      showToast('已删除草稿');
      requestRender();
    });
  });
}
