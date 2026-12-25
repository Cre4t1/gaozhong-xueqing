export async function compressImageDataUrl(
  src: string,
  maxSide = 1600,
  quality = 0.84
): Promise<string> {
  const img = await loadImage(src);
  const { width, height } = img;
  const scale = Math.min(1, maxSide / Math.max(width, height));
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL('image/jpeg', quality);
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('图片读取失败'));
    img.src = src;
  });
}

export async function cropImageNormalized(
  src: string,
  rect: { x: number; y: number; w: number; h: number }
): Promise<string> {
  const img = await loadImage(src);
  const sx = Math.max(0, Math.round(rect.x * img.width));
  const sy = Math.max(0, Math.round(rect.y * img.height));
  const sw = Math.max(10, Math.min(img.width - sx, Math.round(rect.w * img.width)));
  const sh = Math.max(10, Math.min(img.height - sy, Math.round(rect.h * img.height)));
  const canvas = document.createElement('canvas');
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, sw, sh);
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
  return canvas.toDataURL('image/jpeg', 0.9);
}

/**
 * Offline adaptive document whitening ("扫描漂白"):
 * Estimates local background brightness via a downsampled grid and divides it out,
 * removing gray paper shadows while keeping printed lines dark and crisp.
 */
export async function bleachDocumentImage(src: string): Promise<string> {
  const img = await loadImage(src);
  const maxSide = 1280;
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, w, h);

  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  // Build coarse background illumination map (block max percentile approximation)
  const block = 24;
  const bw = Math.ceil(w / block);
  const bh = Math.ceil(h / block);
  const bgMap = new Float32Array(bw * bh);

  for (let by = 0; by < bh; by++) {
    for (let bx = 0; bx < bw; bx++) {
      let sumTop = 0;
      let countTop = 0;
      let maxLum = 0;
      const y0 = by * block;
      const x0 = bx * block;
      const y1 = Math.min(h, y0 + block);
      const x1 = Math.min(w, x0 + block);
      for (let y = y0; y < y1; y += 2) {
        for (let x = x0; x < x1; x += 2) {
          const i = (y * w + x) * 4;
          const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          if (lum > maxLum) maxLum = lum;
        }
      }
      const thresh = maxLum * 0.85;
      for (let y = y0; y < y1; y += 2) {
        for (let x = x0; x < x1; x += 2) {
          const i = (y * w + x) * 4;
          const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          if (lum >= thresh) {
            sumTop += lum;
            countTop++;
          }
        }
      }
      bgMap[by * bw + bx] = countTop > 0 ? Math.max(85, sumTop / countTop) : 210;
    }
  }

  for (let y = 0; y < h; y++) {
    const by = Math.min(bh - 1, Math.floor(y / block));
    for (let x = 0; x < w; x++) {
      const bx = Math.min(bw - 1, Math.floor(x / block));
      const bg = bgMap[by * bw + bx];
      const i = (y * w + x) * 4;
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      // Normalize against local background
      const ratio = lum / bg;
      let out: number;
      if (ratio >= 0.84) {
        out = 255; // pure white paper background
      } else if (ratio <= 0.42) {
        out = Math.max(12, Math.round(ratio * 110)); // crisp dark ink
      } else {
        // smooth high-contrast ramp
        const t = (ratio - 0.42) / (0.84 - 0.42);
        out = Math.round(46 + Math.pow(t, 0.85) * 209);
      }
      data[i] = out;
      data[i + 1] = out;
      data[i + 2] = out;
      data[i + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
}

export function dataUrlToUint8Array(dataUrl: string): { bytes: Uint8Array; ext: string } {
  const match = /^data:([^;]+);base64,(.+)$/.exec(dataUrl);
  if (!match) {
    throw new Error('无效的图片数据格式');
  }
  const mime = match[1];
  const ext = mime.includes('png') ? 'png' : 'jpg';
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return { bytes, ext };
}

export function uint8ArrayToDataUrl(bytes: Uint8Array, ext: string): string {
  const mime = ext === 'png' ? 'image/png' : 'image/jpeg';
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return `data:${mime};base64,${btoa(binary)}`;
}
