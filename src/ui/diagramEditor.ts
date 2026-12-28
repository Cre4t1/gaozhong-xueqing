import { bleachDocumentImage, cropImageNormalized, loadImage } from '../utils/imageEnhance';
import { escapeHtml } from '../utils/latex';
import { sanitizeImageDataUrl } from '../utils/sanitize';
import { lockBodyScroll, unlockBodyScroll } from '../utils/scrollLock';

/**
 * Interactive single-question crop modal using pointer/touch drag.
 */
export function openCropModal(params: {
  imageDataUrl: string;
  title?: string;
  subtitle?: string;
  confirmText?: string;
  defaultFull?: boolean;
  onConfirm: (croppedDataUrl: string) => void;
}): void {
  const safeImageUrl = sanitizeImageDataUrl(params.imageDataUrl);
  if (!safeImageUrl) return;
  const isDefaultFull = Boolean(params.defaultFull);
  const initialRect = isDefaultFull
    ? { x: 0.02, y: 0.02, w: 0.96, h: 0.96 }
    : { x: 0.04, y: 0.08, w: 0.92, h: 0.84 };
  const modalTitle =
    params.title ?? (isDefaultFull ? '确认拍题范围（支持多题同拍）' : '框选单道错题');
  const modalSubtitle =
    params.subtitle ??
    (isDefaultFull
      ? '可直接整页识别多道错题；若只想拍 1 题，拖动四角框住即可'
      : '拖动四个角圆点框住目标区域，避开多余题目');
  const confirmText = params.confirmText ?? (isDefaultFull ? '开始识别' : '确认裁剪');

  lockBodyScroll();
  const overlay = document.createElement('div');
  overlay.className = 'fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex flex-col safe-top overscroll-contain touch-none';
  overlay.innerHTML = `
    <div class="px-4 py-3 flex items-center justify-between text-white shrink-0">
      <button id="cropCancel" class="text-xs px-3 py-1.5 rounded-full bg-white/15">取消</button>
      <div class="text-sm font-bold">${escapeHtml(modalTitle)}</div>
      <button id="cropReset" class="text-xs px-3 py-1.5 rounded-full bg-white/15">全图</button>
    </div>
    <div class="flex-1 flex items-center justify-center p-4 overflow-hidden">
      <div id="cropWrap" class="relative max-w-full max-h-full select-none touch-none">
        <img id="cropImg" src="${safeImageUrl}" class="max-w-full max-h-[65vh] block rounded-lg pointer-events-none" />
        <div id="cropBox" class="absolute border-2 border-blue-400 rounded-md" style="box-shadow:0 0 0 9999px rgba(0,0,0,0.45); left:${initialRect.x * 100}%; top:${initialRect.y * 100}%; width:${initialRect.w * 100}%; height:${initialRect.h * 100}%;">
          <div data-handle="nw" class="absolute -left-2 -top-2 w-5 h-5 rounded-full bg-white border-2 border-blue-500"></div>
          <div data-handle="ne" class="absolute -right-2 -top-2 w-5 h-5 rounded-full bg-white border-2 border-blue-500"></div>
          <div data-handle="sw" class="absolute -left-2 -bottom-2 w-5 h-5 rounded-full bg-white border-2 border-blue-500"></div>
          <div data-handle="se" class="absolute -right-2 -bottom-2 w-5 h-5 rounded-full bg-white border-2 border-blue-500"></div>
        </div>
      </div>
    </div>
    <div class="p-4 pb-6 text-center space-y-2 shrink-0">
      <div class="text-xs text-white/75">${escapeHtml(modalSubtitle)}</div>
      <button id="cropDone" class="w-full max-w-xs py-3 rounded-full text-sm font-bold text-white shadow-lg" style="background:linear-gradient(135deg,#2563eb,#6366f1)">
        ${escapeHtml(confirmText)}
      </button>
    </div>
  `;
  document.body.appendChild(overlay);

  const box = overlay.querySelector('#cropBox') as HTMLDivElement;
  const wrap = overlay.querySelector('#cropWrap') as HTMLDivElement;
  let rect = { ...initialRect };

  const applyRect = () => {
    box.style.left = `${rect.x * 100}%`;
    box.style.top = `${rect.y * 100}%`;
    box.style.width = `${rect.w * 100}%`;
    box.style.height = `${rect.h * 100}%`;
  };

  let dragging: { mode: string; startX: number; startY: number; orig: typeof rect } | null = null;

  box.addEventListener('pointerdown', (e) => {
    const target = e.target as HTMLElement;
    const handle = target.dataset.handle || 'move';
    dragging = { mode: handle, startX: e.clientX, startY: e.clientY, orig: { ...rect } };
    box.setPointerCapture(e.pointerId);
    e.preventDefault();
  });

  box.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const bounds = wrap.getBoundingClientRect();
    const dx = (e.clientX - dragging.startX) / bounds.width;
    const dy = (e.clientY - dragging.startY) / bounds.height;
    const o = dragging.orig;
    const minSize = 0.1;

    if (dragging.mode === 'move') {
      rect.x = Math.max(0, Math.min(1 - o.w, o.x + dx));
      rect.y = Math.max(0, Math.min(1 - o.h, o.y + dy));
    } else {
      let x1 = o.x;
      let y1 = o.y;
      let x2 = o.x + o.w;
      let y2 = o.y + o.h;
      if (dragging.mode.includes('w')) x1 = Math.max(0, Math.min(x2 - minSize, o.x + dx));
      if (dragging.mode.includes('e')) x2 = Math.min(1, Math.max(x1 + minSize, o.x + o.w + dx));
      if (dragging.mode.includes('n')) y1 = Math.max(0, Math.min(y2 - minSize, o.y + dy));
      if (dragging.mode.includes('s')) y2 = Math.min(1, Math.max(y1 + minSize, o.y + o.h + dy));
      rect = { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
    }
    applyRect();
  });

  const endDrag = () => {
    dragging = null;
  };
  box.addEventListener('pointerup', endDrag);
  box.addEventListener('pointercancel', endDrag);

  overlay.querySelector('#cropCancel')!.addEventListener('click', () => {
    overlay.remove();
    unlockBodyScroll();
  });
  overlay.querySelector('#cropReset')!.addEventListener('click', () => {
    rect = { x: 0, y: 0, w: 1, h: 1 };
    applyRect();
  });
  overlay.querySelector('#cropDone')!.addEventListener('click', async () => {
    const useOriginal =
      isDefaultFull &&
      rect.x <= 0.025 &&
      rect.y <= 0.025 &&
      rect.w >= 0.95 &&
      rect.h >= 0.95;
    const cropped = useOriginal
      ? safeImageUrl
      : await cropImageNormalized(params.imageDataUrl, rect);
    overlay.remove();
    unlockBodyScroll();
    params.onConfirm(cropped);
  });
}

/**
 * Interactive diagram whitening ("扫描漂白") + white brush eraser modal
 * for removing black-ink handwriting around geometry/circuit diagrams 100% offline.
 */
export function openDiagramEditorModal(params: {
  sourceImageDataUrl: string;
  onSave: (cleanedDataUrl: string) => void;
}): void {
  const safeSourceUrl = sanitizeImageDataUrl(params.sourceImageDataUrl);
  if (!safeSourceUrl) return;
  lockBodyScroll();
  const overlay = document.createElement('div');
  overlay.className = 'fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex flex-col safe-top overscroll-contain touch-none';
  overlay.innerHTML = `
    <div class="px-4 py-3 flex items-center justify-between text-white shrink-0">
      <button id="diagCancel" class="text-xs px-3 py-1.5 rounded-full bg-white/15">取消</button>
      <div class="text-sm font-bold">配图扫描漂白 · 橡皮擦</div>
      <button id="diagSave" class="text-xs px-3.5 py-1.5 rounded-full font-bold" style="background:linear-gradient(135deg,#2563eb,#6366f1)">完成保存</button>
    </div>
    <div class="flex-1 flex items-center justify-center p-4 overflow-hidden">
      <canvas id="diagCanvas" class="max-w-full max-h-[62vh] bg-white rounded-xl shadow-2xl touch-none"></canvas>
    </div>
    <div class="p-4 pb-7 space-y-3 bg-slate-900/60 shrink-0">
      <div class="flex items-center justify-between gap-2 text-xs text-white">
        <label class="flex items-center gap-2 flex-1">
          <span>白笔粗细</span>
          <input id="brushSize" type="range" min="8" max="44" value="20" class="flex-1 accent-blue-400" />
        </label>
        <button id="diagUndo" class="px-3 py-1.5 rounded-full bg-white/15">撤销</button>
      </div>
      <div class="grid grid-cols-2 gap-2.5 text-xs">
        <button id="diagBleach" class="py-2.5 rounded-full font-bold text-slate-900 bg-white">
          一键扫描漂白
        </button>
        <button id="diagReset" class="py-2.5 rounded-full font-semibold text-white bg-white/15">
          恢复原图
        </button>
      </div>
      <div class="text-[11px] text-center text-white/70">手指直接在图上涂抹即可用白色盖掉黑笔草稿，纯本地离线处理</div>
    </div>
  `;
  document.body.appendChild(overlay);

  const canvas = overlay.querySelector('#diagCanvas') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  const brushInput = overlay.querySelector('#brushSize') as HTMLInputElement;
  const undoStack: string[] = [];
  let isBleached = false;

  const drawDataUrl = async (url: string) => {
    const img = await loadImage(url);
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
  };

  const pushHistory = () => {
    undoStack.push(canvas.toDataURL('image/png'));
    if (undoStack.length > 15) undoStack.shift();
  };

  void (async () => {
    const bleached = await bleachDocumentImage(safeSourceUrl);
    await drawDataUrl(bleached);
    isBleached = true;
  })();

  let drawing = false;
  let lastPt: { x: number; y: number } | null = null;

  const getPt = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * canvas.width,
      y: ((e.clientY - r.top) / r.height) * canvas.height,
    };
  };

  canvas.addEventListener('pointerdown', (e) => {
    pushHistory();
    drawing = true;
    lastPt = getPt(e);
    canvas.setPointerCapture(e.pointerId);
    const pt = lastPt;
    const radius = Number(brushInput.value) * (canvas.width / Math.max(240, canvas.getBoundingClientRect().width));
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, radius / 2, 0, Math.PI * 2);
    ctx.fill();
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!drawing || !lastPt) return;
    const pt = getPt(e);
    const width = Number(brushInput.value) * (canvas.width / Math.max(240, canvas.getBoundingClientRect().width));
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPt.x, lastPt.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPt = pt;
  });

  const endDraw = () => {
    drawing = false;
    lastPt = null;
  };
  canvas.addEventListener('pointerup', endDraw);
  canvas.addEventListener('pointercancel', endDraw);

  overlay.querySelector('#diagUndo')!.addEventListener('click', async () => {
    const prev = undoStack.pop();
    if (prev) await drawDataUrl(prev);
  });

  overlay.querySelector('#diagBleach')!.addEventListener('click', async () => {
    pushHistory();
    const cur = isBleached ? canvas.toDataURL('image/png') : safeSourceUrl;
    const bleached = await bleachDocumentImage(cur);
    await drawDataUrl(bleached);
    isBleached = true;
  });

  overlay.querySelector('#diagReset')!.addEventListener('click', async () => {
    pushHistory();
    await drawDataUrl(safeSourceUrl);
    isBleached = false;
  });

  overlay.querySelector('#diagCancel')!.addEventListener('click', () => {
    overlay.remove();
    unlockBodyScroll();
  });
  overlay.querySelector('#diagSave')!.addEventListener('click', () => {
    const result = canvas.toDataURL('image/png');
    overlay.remove();
    unlockBodyScroll();
    params.onSave(result);
  });
}
