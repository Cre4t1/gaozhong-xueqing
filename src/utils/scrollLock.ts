let lockCount = 0;
let savedScrollY = 0;

/**
 * Locks background document scrolling using position: fixed so Android WebView
 * never scrolls the underlying page while a modal/bottom sheet is open.
 * Reference-counted to safely support nested or replaced modals.
 */
export function lockBodyScroll(): void {
  if (lockCount === 0) {
    savedScrollY = window.scrollY || window.pageYOffset || 0;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${savedScrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.overflow = 'hidden';
  }
  lockCount++;
}

export function unlockBodyScroll(): void {
  if (lockCount === 0) return;
  lockCount--;
  if (lockCount === 0) {
    document.documentElement.style.overflow = '';
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.left = '';
    document.body.style.right = '';
    document.body.style.overflow = '';
    window.scrollTo(0, savedScrollY);
  }
}
