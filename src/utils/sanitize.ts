const SAFE_IMAGE_DATA_URL_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i;
const MAX_IMAGE_DATA_URL_LENGTH = 15_000_000;

const SAFE_HEX_COLOR_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const SAFE_RGB_COLOR_RE =
  /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/i;

export function isSafeImageDataUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_IMAGE_DATA_URL_LENGTH) return false;
  return SAFE_IMAGE_DATA_URL_RE.test(trimmed);
}

export function sanitizeImageDataUrl(url?: string | null): string | undefined {
  if (!isSafeImageDataUrl(url)) return undefined;
  return url!.trim();
}

export function isSafeCssColor(color?: string | null): boolean {
  if (!color || typeof color !== 'string') return false;
  const trimmed = color.trim();
  return SAFE_HEX_COLOR_RE.test(trimmed) || SAFE_RGB_COLOR_RE.test(trimmed);
}

export function sanitizeCssColor(color: string | undefined | null, fallback: string): string {
  return isSafeCssColor(color) ? color!.trim() : fallback;
}

export function sanitizeIdentifier(raw: unknown): string {
  if (typeof raw !== 'string' && typeof raw !== 'number') return '';
  return String(raw)
    .trim()
    .replace(/[\u0000-\u001f\u007f<>"'`\\]/g, '')
    .slice(0, 100);
}
