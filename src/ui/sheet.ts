import { renderMixedLatex } from '../utils/latex';
import { lockBodyScroll, unlockBodyScroll } from '../utils/scrollLock';

let toastTimer: number | undefined;

export function showToast(msg: string): void {
  let el = document.getElementById('globalToast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'globalToast';
    el.className =
      'fixed top-20 left-1/2 -translate-x-1/2 z-[70] liquid-pill px-4 py-2 rounded-full text-xs font-semibold max-w-[90vw] text-center pointer-events-none transition-opacity';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.opacity = '1';
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    if (el) el.style.opacity = '0';
  }, 2400);
}

export function openSheet(
  title: string,
  bodyHtml: string,
  onBind?: (body: HTMLElement) => void
): void {
  closeSheet();
  lockBodyScroll();
  const overlay = document.createElement('div');
  overlay.id = 'sheetOverlay';
  overlay.className =
    'fixed inset-0 z-40 bg-black/35 backdrop-blur-sm flex items-end justify-center p-2.5 overscroll-contain';
  overlay.innerHTML = `
    <div id="sheetCard" class="sheet-enter liquid-pill w-full max-w-[460px] max-h-[86vh] rounded-[30px] flex flex-col overflow-hidden">
      <div class="pt-2.5 pb-1 flex justify-center shrink-0">
        <div class="w-10 h-1 rounded-full opacity-25" style="background:var(--p-fg)"></div>
      </div>
      <div class="px-4 pb-2.5 flex items-center justify-between gap-2 shrink-0 border-b" style="border-color:var(--sub-border)">
        <h3 class="text-sm font-bold truncate">${renderMixedLatex(title)}</h3>
        <button id="sheetCloseBtn" class="m3-btn sub-glass text-xs px-3 py-1 rounded-full font-medium shrink-0" style="color:var(--p-muted)">关闭</button>
      </div>
      <div id="sheetBody" class="p-4 overflow-y-auto no-scrollbar overscroll-contain space-y-3 text-xs pb-6" style="-webkit-overflow-scrolling: touch;">${bodyHtml}</div>
    </div>
  `;
  document.body.appendChild(overlay);
  const sheetBody = overlay.querySelector('#sheetBody') as HTMLElement;
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeSheet();
  });
  overlay.addEventListener(
    'touchmove',
    (e) => {
      if (!sheetBody.contains(e.target as Node)) {
        e.preventDefault();
      }
    },
    { passive: false }
  );
  overlay.querySelector('#sheetCloseBtn')?.addEventListener('click', closeSheet);
  if (onBind) {
    onBind(sheetBody);
  }
}

export function closeSheet(): void {
  const existing = document.getElementById('sheetOverlay');
  if (existing) {
    existing.remove();
    unlockBodyScroll();
  }
}
