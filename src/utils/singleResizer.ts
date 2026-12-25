/**
 * Utility for resizing and exporting a single photo with customizable dimensions,
 * fit modes (cover, contain/pad, stretch), backgrounds (solid, blur, transparent),
 * zoom, pan, rotation, and file formats.
 */

export interface SingleResizerConfig {
  targetWidth: number;
  targetHeight: number;
  fitMode: 'cover' | 'contain' | 'stretch';
  backgroundType: 'solid' | 'blur' | 'transparent';
  backgroundColor: string;
  zoom: number;
  panX: number; // percentage offset -50 to 50
  panY: number; // percentage offset -50 to 50
  rotation: number; // 0, 90, 180, 270
  flipH: boolean;
  flipV: boolean;
  exportFormat: 'image/png' | 'image/jpeg' | 'image/webp';
  exportQuality: number; // 0.1 to 1.0
}

export interface ResizeResult {
  dataUrl: string;
  blob: Blob;
  width: number;
  height: number;
  fileSizeBytes: number;
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(new Error('Görsel yüklenemedi: ' + e));
    img.src = src;
  });
}

/**
 * Renders the resized single photo to an offscreen canvas and exports dataUrl and Blob.
 */
export async function renderResizedImage(
  imageSrc: string,
  config: SingleResizerConfig
): Promise<ResizeResult> {
  const img = await loadImage(imageSrc);

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(config.targetWidth));
  canvas.height = Math.max(1, Math.round(config.targetHeight));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D bağlamı oluşturulamadı.');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const w = canvas.width;
  const h = canvas.height;

  // 1. Draw Background
  if (config.backgroundType === 'blur') {
    ctx.save();
    ctx.filter = 'blur(40px)';
    // Draw enlarged image for blurred background
    ctx.drawImage(img, -w * 0.1, -h * 0.1, w * 1.2, h * 1.2);
    ctx.restore();
    // Dim the blur slightly for aesthetics
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, 0, w, h);
  } else if (config.backgroundType === 'solid') {
    ctx.fillStyle = config.backgroundColor || '#ffffff';
    ctx.fillRect(0, 0, w, h);
  } else if (config.backgroundType === 'transparent') {
    if (config.exportFormat === 'image/jpeg') {
      // JPEG doesn't support alpha, default to white
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
    } else {
      ctx.clearRect(0, 0, w, h);
    }
  }

  // 2. Draw Image based on fitMode
  ctx.save();
  ctx.translate(w / 2, h / 2);

  // Pan offsets in pixels
  const pxOffset = (config.panX / 100) * w;
  const pyOffset = (config.panY / 100) * h;
  ctx.translate(pxOffset, pyOffset);

  // Rotation
  if (config.rotation) {
    ctx.rotate((config.rotation * Math.PI) / 180);
  }

  // Flip
  const scaleX = config.flipH ? -1 : 1;
  const scaleY = config.flipV ? -1 : 1;
  ctx.scale(scaleX, scaleY);

  const imgW = img.naturalWidth || img.width;
  const imgH = img.naturalHeight || img.height;
  const imgRatio = imgW / imgH;
  const targetRatio = w / h;

  let drawW = w;
  let drawH = h;

  if (config.fitMode === 'cover') {
    if (imgRatio > targetRatio) {
      drawH = h;
      drawW = h * imgRatio;
    } else {
      drawW = w;
      drawH = w / imgRatio;
    }
  } else if (config.fitMode === 'contain') {
    if (imgRatio > targetRatio) {
      drawW = w;
      drawH = w / imgRatio;
    } else {
      drawH = h;
      drawW = h * imgRatio;
    }
  } else if (config.fitMode === 'stretch') {
    drawW = w;
    drawH = h;
  }

  // Apply zoom factor
  drawW *= config.zoom;
  drawH *= config.zoom;

  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  // 3. Export to Blob and DataURL
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Fotoğraf dışa aktarılamadı.'));
          return;
        }
        const dataUrl = canvas.toDataURL(config.exportFormat, config.exportQuality);
        resolve({
          dataUrl,
          blob,
          width: w,
          height: h,
          fileSizeBytes: blob.size,
        });
      },
      config.exportFormat,
      config.exportQuality
    );
  });
}

/**
 * Formats bytes to human-readable size
 */
export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}
