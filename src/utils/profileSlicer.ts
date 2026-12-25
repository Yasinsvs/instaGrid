import JSZip from 'jszip';
import { ProfilePictureConfig, HighlightItem, HighlightConfig } from '../types/grid';
import { loadImage } from './slicer';

export const DEFAULT_5_COLORS: string[] = [
  '#fbbf24', // 1: Kehribar Sarı
  '#f97316', // 2: Canlı Turuncu
  '#e11d48', // 3: Gül Kırmızı
  '#8b5cf6', // 4: Mor Menekşe
  '#06b6d4', // 5: Elektrik Camgöbeği
];

/**
 * Generates an ultra-crisp CSS gradient background supporting 1, 2, 3, 4, or 5 colors
 */
export function getRingCssBackground(
  colors: string[] = DEFAULT_5_COLORS,
  mode: 'sharp' | 'smooth' = 'sharp'
): string {
  if (!colors || colors.length === 0) return '#e11d48';

  // 1 Renk: Tek düz renk
  if (colors.length === 1) {
    return colors[0];
  }

  const n = colors.length;
  const step = 100 / n;
  const blendGap = mode === 'sharp' ? Math.min(3.5, step * 0.12) : 0;

  if (mode === 'sharp') {
    const stops: string[] = [];
    for (let i = 0; i < n; i++) {
      const c = colors[i];
      const startPct = Math.round(i * step);
      const endPct = Math.round((i + 1) * step - blendGap);
      stops.push(`${c} ${startPct}% ${endPct}%`);
    }
    stops.push(`${colors[0]} 100%`);
    return `conic-gradient(from 225deg, ${stops.join(', ')})`;
  } else {
    const stops: string[] = [];
    for (let i = 0; i < n; i++) {
      const c = colors[i];
      const pct = Math.round(i * step);
      stops.push(`${c} ${pct}%`);
    }
    stops.push(`${colors[0]} 100%`);
    return `conic-gradient(from 225deg, ${stops.join(', ')})`;
  }
}

/**
 * Creates a circular gradient stroke for canvas supporting 1 to 5 colors.
 * Handles sharp and smooth transitions without muddy washed-out artifacts.
 */
export function createCircularGradient(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  colors: string[] = DEFAULT_5_COLORS,
  mode: 'sharp' | 'smooth' = 'sharp'
): CanvasGradient | string {
  if (!colors || colors.length === 0) return '#e11d48';
  if (colors.length === 1) return colors[0];

  const n = colors.length;

  if (typeof ctx.createConicGradient === 'function') {
    const grad = ctx.createConicGradient(-Math.PI / 4, cx, cy);
    const step = 1 / n;
    const blendGap = mode === 'sharp' ? Math.min(0.035, step * 0.12) : 0;

    for (let i = 0; i < n; i++) {
      const c = colors[i];
      const start = i * step;
      const end = (i + 1) * step;

      if (mode === 'sharp') {
        grad.addColorStop(start, c);
        grad.addColorStop(Math.max(start, end - blendGap), c);
      } else {
        grad.addColorStop(start, c);
      }
    }
    grad.addColorStop(1.0, colors[0]);
    return grad;
  }

  // Fallback to multi-stop linear gradient
  const grad = ctx.createLinearGradient(0, cy * 2, cx * 2, 0);
  for (let i = 0; i < n; i++) {
    grad.addColorStop(i / (n - 1), colors[i]);
  }
  return grad;
}

/**
 * Renders the Instagram Profile Picture at exact resolution (320x320 or 1080x1080)
 */
export async function renderProfilePicture(
  config: ProfilePictureConfig,
  renderMode: 'circle' | 'square-with-ring' | 'original' = 'circle'
): Promise<{ dataUrl: string; blob: Blob }> {
  const size = config.resolution;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context oluşturulamadı');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const img = await loadImage(config.imageSrc);

  // Background
  if (config.backgroundType === 'blur') {
    ctx.save();
    ctx.filter = 'blur(30px)';
    ctx.drawImage(img, -20, -20, size + 40, size + 40);
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(0, 0, size, size);
  } else {
    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, 0, size, size);
  }

  // If circle renderMode, clip to circle
  if (renderMode === 'circle') {
    ctx.save();
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
  }

  // Draw image centered with transforms
  ctx.save();
  const centerX = size / 2 + (config.panX / 100) * size;
  const centerY = size / 2 + (config.panY / 100) * size;
  ctx.translate(centerX, centerY);

  if (config.rotation !== 0) {
    ctx.rotate((config.rotation * Math.PI) / 180);
  }

  // Calculate cover dimensions
  const imgAspect = img.naturalWidth / img.naturalHeight;
  let drawW = size;
  let drawH = size;
  if (imgAspect > 1) {
    drawW = size * imgAspect;
    drawH = size;
  } else {
    drawW = size;
    drawH = size / imgAspect;
  }

  drawW *= config.zoom;
  drawH *= config.zoom;

  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  if (renderMode === 'circle') {
    ctx.restore(); // restore clip
  }

  // Draw ring if selected
  if (config.ringStyle !== 'none') {
    ctx.save();
    const baseThickness = config.ringThickness || 12;
    const ringThickness = Math.max(2, Math.min(baseThickness, Math.round(size * 0.2)));
    const radius = Math.max(1, size / 2 - ringThickness / 2);

    ctx.lineWidth = ringThickness;
    const mode = config.ringGradientMode || 'sharp';
    const activeCount = config.ringColorCount || config.ringColors?.length || 5;
    const activeColors = (config.ringColors || DEFAULT_5_COLORS).slice(0, activeCount);

    if (
      config.ringStyle === 'custom' ||
      config.ringStyle === 'custom-5' ||
      config.ringStyle === 'custom-3' ||
      config.ringStyle === 'gradient'
    ) {
      ctx.strokeStyle = createCircularGradient(ctx, size / 2, size / 2, activeColors, mode);
    } else if (config.ringStyle === 'gold') {
      ctx.strokeStyle = createCircularGradient(
        ctx,
        size / 2,
        size / 2,
        ['#fef08a', '#facc15', '#f59e0b', '#d97706', '#92400e'],
        'sharp'
      );
    } else if (config.ringStyle === 'white') {
      ctx.strokeStyle = '#ffffff';
    } else {
      ctx.strokeStyle = '#262626';
    }

    ctx.beginPath();
    ctx.arc(size / 2, size / 2, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const dataUrl = canvas.toDataURL('image/png', 0.98);
  const blob = await new Promise<Blob>((resolve) => {
    canvas.toBlob((b) => resolve(b || new Blob()), 'image/png', 0.98);
  });

  return { dataUrl, blob };
}

/**
 * Renders a single Instagram Highlight cover
 * Formats: 1080x1920 (Tam Boy Story) or 1080x1080 (Kare)
 */
export async function renderHighlightCover(
  item: HighlightItem,
  format: 'story-9-16' | 'square-1-1',
  globalRingConfig?: {
    enabled: boolean;
    colorCount?: number;
    colors: string[];
    thickness: number;
    mode?: 'sharp' | 'smooth';
  }
): Promise<{ dataUrl: string; blob: Blob }> {
  const width = 1080;
  const height = format === 'story-9-16' ? 1920 : 1080;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context oluşturulamadı');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // 1. Draw Background
  if (item.bgType === 'gradient') {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, item.bgColor);
    grad.addColorStop(1, item.gradientTo);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = item.bgColor;
  }
  ctx.fillRect(0, 0, width, height);

  const centerX = width / 2;
  const centerY = height / 2;
  const circleRadius = 260; // Circle safe zone diameter = 520px

  // 2. If item has customImageSrc, render it
  if (item.customImageSrc) {
    try {
      const img = await loadImage(item.customImageSrc);
      ctx.save();
      // Clip to central circle
      ctx.beginPath();
      ctx.arc(centerX, centerY, circleRadius, 0, Math.PI * 2);
      ctx.clip();

      const imgAspect = img.naturalWidth / img.naturalHeight;
      let drawW = circleRadius * 2;
      let drawH = circleRadius * 2;
      if (imgAspect > 1) {
        drawW = circleRadius * 2 * imgAspect;
      } else {
        drawH = (circleRadius * 2) / imgAspect;
      }

      ctx.drawImage(img, centerX - drawW / 2, centerY - drawH / 2, drawW, drawH);
      ctx.restore();
    } catch (e) {
      console.warn('Highlight custom image render error:', e);
    }
  } else {
    // Render icon placeholder / decorative monogram circle
    ctx.save();
    // Inner badge circle
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.arc(centerX, centerY, circleRadius - 20, 0, Math.PI * 2);
    ctx.fill();

    // Inner subtle border
    ctx.lineWidth = 4;
    ctx.strokeStyle = item.iconColor || '#ffffff';
    ctx.beginPath();
    ctx.arc(centerX, centerY, circleRadius - 20, 0, Math.PI * 2);
    ctx.stroke();

    // Monogram / Text Title in center
    ctx.fillStyle = item.iconColor || '#ffffff';
    ctx.font = 'bold 76px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.title.substring(0, 2).toUpperCase(), centerX, centerY);

    ctx.restore();
  }

  // 3. Render Custom Frame / Border Ring around Highlight Circle
  const ringEnabled =
    item.ringEnabled !== undefined ? item.ringEnabled : globalRingConfig?.enabled !== false;

  if (ringEnabled) {
    ctx.save();
    const count =
      item.ringColorCount ||
      globalRingConfig?.colorCount ||
      item.ringColors?.length ||
      globalRingConfig?.colors?.length ||
      5;
    const baseColors = item.ringColors || globalRingConfig?.colors || DEFAULT_5_COLORS;
    const colors = baseColors.slice(0, count);
    const thickness = item.ringThickness || globalRingConfig?.thickness || 12;
    const mode = item.ringGradientMode || globalRingConfig?.mode || 'sharp';

    ctx.lineWidth = thickness;
    ctx.strokeStyle = createCircularGradient(ctx, centerX, centerY, colors, mode);
    ctx.beginPath();
    ctx.arc(centerX, centerY, circleRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else {
    // Subtle fallback circular border
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.arc(centerX, centerY, circleRadius, 0, Math.PI * 2);
    ctx.stroke();
  }

  const dataUrl = canvas.toDataURL('image/png', 0.98);
  const blob = await new Promise<Blob>((resolve) => {
    canvas.toBlob((b) => resolve(b || new Blob()), 'image/png', 0.98);
  });

  return { dataUrl, blob };
}

/**
 * Downloads all highlights as a ZIP package with custom border rings
 */
export async function downloadHighlightsZip(
  items: HighlightItem[],
  format: 'story-9-16' | 'square-1-1',
  globalRingConfig?: {
    enabled: boolean;
    colorCount?: number;
    colors: string[];
    thickness: number;
    mode?: 'sharp' | 'smooth';
  }
): Promise<void> {
  const zip = new JSZip();

  const activeCount = globalRingConfig?.colorCount || globalRingConfig?.colors?.length || 5;

  const readme = `=====================================================
INSTAGRAM ÖNE ÇIKARILANLAR (HIGHLIGHTS) KAPAK SETİ
=====================================================
Format: ${format === 'story-9-16' ? '1080x1920 (Tam Boy Hikaye)' : '1080x1080 (Kare)'}
Toplam Kapak: ${items.length} adet
Çerçeve: ${activeCount} Renkli Özel Keskin Çerçeve ile Hazırlandı

Kullanım:
1. Instagram profilinizde öne çıkarılan hikayenize dokunun.
2. Sağ alttaki 'Daha Fazla' (Üç Nokta) > 'Öne Çıkarmayı Düzenle' seçin.
3. 'Kapağı Düzenle' kısmına dokunup bu dosyalardan ilgili görseli seçin.
4. Çerçevenin profilde keskin ve canlı şekilde tam oturduğunu göreceksiniz!
=====================================================`;

  zip.file('KULLANIM_KILAVUZU.txt', readme);

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const { blob } = await renderHighlightCover(item, format, globalRingConfig);
    const fileName = `${String(i + 1).padStart(2, '0')}_one_cikarilan_${item.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.png`;
    zip.file(fileName, blob);
  }

  const content = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(content);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Instagram_One_Cikarilanlar_${activeCount}_Renkli_Kapak_Seti_${format === 'story-9-16' ? '1080x1920' : '1080x1080'}.zip`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
