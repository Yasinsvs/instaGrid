import { loadImage } from './slicer';

export interface BgRemovalOptions {
  mode: 'auto' | 'color' | 'point';
  targetColor?: { r: number; g: number; b: number };
  samplePoint?: { x: number; y: number }; // normalized 0..1
  tolerance: number; // 5 to 90 (default 35)
  feather: number; // 0 to 6 px (default 2)
  floodFillFromEdges: boolean; // flood fill from outer borders (protects inside clothes)
}

/**
 * Calculates Euclidean color distance between two RGB colors (0 to ~441.67)
 */
function colorDistance(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * Converts RGB to HEX string
 */
export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Samples pixel color from an image at normalized (0..1) coordinates
 */
export async function sampleImageColor(
  imageSrc: string,
  normX: number,
  normY: number
): Promise<{ r: number; g: number; b: number; hex: string }> {
  const img = await loadImage(imageSrc);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { r: 255, g: 255, b: 255, hex: '#ffffff' };

  ctx.drawImage(img, 0, 0);
  const px = Math.min(canvas.width - 1, Math.max(0, Math.floor(normX * canvas.width)));
  const py = Math.min(canvas.height - 1, Math.max(0, Math.floor(normY * canvas.height)));
  const pixel = ctx.getImageData(px, py, 1, 1).data;
  return {
    r: pixel[0],
    g: pixel[1],
    b: pixel[2],
    hex: rgbToHex(pixel[0], pixel[1], pixel[2]),
  };
}

/**
 * Automatically detects the dominant background colors by sampling the perimeter
 */
function detectPerimeterColors(data: Uint8ClampedArray, width: number, height: number): Array<{ r: number; g: number; b: number }> {
  const samples: Array<{ r: number; g: number; b: number }> = [];
  const stepX = Math.max(1, Math.floor(width / 30));
  const stepY = Math.max(1, Math.floor(height / 30));

  // Top and Bottom edges
  for (let x = 0; x < width; x += stepX) {
    const topIdx = (0 * width + x) * 4;
    samples.push({ r: data[topIdx], g: data[topIdx + 1], b: data[topIdx + 2] });

    const botIdx = ((height - 1) * width + x) * 4;
    samples.push({ r: data[botIdx], g: data[botIdx + 1], b: data[botIdx + 2] });
  }

  // Left and Right edges
  for (let y = 0; y < height; y += stepY) {
    const leftIdx = (y * width + 0) * 4;
    samples.push({ r: data[leftIdx], g: data[leftIdx + 1], b: data[leftIdx + 2] });

    const rightIdx = (y * width + (width - 1)) * 4;
    samples.push({ r: data[rightIdx], g: data[rightIdx + 1], b: data[rightIdx + 2] });
  }

  return samples;
}

/**
 * Removes background from an image using intelligent edge-floodfill,
 * color-distance masking, and alpha feathering.
 */
export async function removeBackground(
  imageSrc: string,
  options: BgRemovalOptions
): Promise<string> {
  const img = await loadImage(imageSrc);
  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;

  // Maximum working size to ensure instant 60fps responsiveness
  const maxDim = 1600;
  let renderW = width;
  let renderH = height;
  if (width > maxDim || height > maxDim) {
    if (width > height) {
      renderW = maxDim;
      renderH = Math.round((height / width) * maxDim);
    } else {
      renderH = maxDim;
      renderW = Math.round((width / height) * maxDim);
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = renderW;
  canvas.height = renderH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context oluşturulamadı');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, renderW, renderH);

  const imgData = ctx.getImageData(0, 0, renderW, renderH);
  const data = imgData.data;
  const totalPixels = renderW * renderH;

  // Determine reference background colors to remove
  let bgColors: Array<{ r: number; g: number; b: number }> = [];

  if (options.mode === 'color' && options.targetColor) {
    bgColors = [options.targetColor];
  } else if (options.mode === 'point' && options.samplePoint) {
    const sx = Math.min(renderW - 1, Math.max(0, Math.floor(options.samplePoint.x * renderW)));
    const sy = Math.min(renderH - 1, Math.max(0, Math.floor(options.samplePoint.y * renderH)));
    const idx = (sy * renderW + sx) * 4;
    bgColors = [{ r: data[idx], g: data[idx + 1], b: data[idx + 2] }];
  } else {
    // Auto mode: sample perimeter & corners
    bgColors = detectPerimeterColors(data, renderW, renderH);
  }

  // Tolerance mapped to Euclidean color distance (max sqrt(3 * 255^2) ≈ 441)
  const maxDistThreshold = (options.tolerance / 100) * 260 + 10;
  const softFalloff = maxDistThreshold * 0.35; // Soft gradient boundary

  // Alpha mask buffer (0 = fully removed/transparent, 255 = fully opaque)
  const alphaMask = new Uint8Array(totalPixels);
  alphaMask.fill(255);

  const checkIsBg = (r: number, g: number, b: number): { isBg: boolean; factor: number } => {
    let minDist = Infinity;
    for (const bg of bgColors) {
      const d = colorDistance(r, g, b, bg.r, bg.g, bg.b);
      if (d < minDist) minDist = d;
      if (d < maxDistThreshold - softFalloff) break; // early exit for clear match
    }

    if (minDist <= maxDistThreshold - softFalloff) {
      return { isBg: true, factor: 0 }; // 100% background
    }
    if (minDist < maxDistThreshold) {
      // Soft transition zone
      const ratio = (minDist - (maxDistThreshold - softFalloff)) / softFalloff;
      return { isBg: true, factor: ratio };
    }
    return { isBg: false, factor: 1 }; // foreground subject
  };

  if (options.floodFillFromEdges) {
    // Flood-fill BFS starting from perimeter edges to protect subject's clothes
    const visited = new Uint8Array(totalPixels);
    const queue: number[] = [];

    // Push perimeter pixels into flood queue
    const pushIfBorder = (x: number, y: number) => {
      const pIdx = y * renderW + x;
      if (!visited[pIdx]) {
        const dIdx = pIdx * 4;
        const res = checkIsBg(data[dIdx], data[dIdx + 1], data[dIdx + 2]);
        if (res.isBg) {
          visited[pIdx] = 1;
          alphaMask[pIdx] = Math.round(res.factor * 255);
          queue.push(pIdx);
        }
      }
    };

    // Top & Bottom
    for (let x = 0; x < renderW; x++) {
      pushIfBorder(x, 0);
      pushIfBorder(x, renderH - 1);
    }
    // Left & Right
    for (let y = 0; y < renderH; y++) {
      pushIfBorder(0, y);
      pushIfBorder(renderW - 1, y);
    }

    // BFS Expansion
    let head = 0;
    while (head < queue.length) {
      const curr = queue[head++];
      const cx = curr % renderW;
      const cy = Math.floor(curr / renderW);

      // 4-neighborhood
      const neighbors = [
        cx > 0 ? curr - 1 : -1,
        cx < renderW - 1 ? curr + 1 : -1,
        cy > 0 ? curr - renderW : -1,
        cy < renderH - 1 ? curr + renderW : -1,
      ];

      for (const n of neighbors) {
        if (n !== -1 && !visited[n]) {
          visited[n] = 1;
          const dIdx = n * 4;
          const res = checkIsBg(data[dIdx], data[dIdx + 1], data[dIdx + 2]);
          if (res.isBg) {
            alphaMask[n] = Math.round(res.factor * 255);
            queue.push(n);
          }
        }
      }
    }
  } else {
    // Global color keying across the whole image
    for (let i = 0; i < totalPixels; i++) {
      const dIdx = i * 4;
      const res = checkIsBg(data[dIdx], data[dIdx + 1], data[dIdx + 2]);
      if (res.isBg) {
        alphaMask[i] = Math.round(res.factor * 255);
      }
    }
  }

  // Edge Feathering (Kenar Yumuşatma) using 2-pass 1D box blur on alpha mask
  if (options.feather > 0) {
    const fRadius = Math.min(6, Math.max(1, Math.round(options.feather)));
    const tempMask = new Uint8Array(totalPixels);

    // Horizontal pass
    for (let y = 0; y < renderH; y++) {
      const rowOffset = y * renderW;
      for (let x = 0; x < renderW; x++) {
        let sum = 0;
        let count = 0;
        for (let k = -fRadius; k <= fRadius; k++) {
          const nx = x + k;
          if (nx >= 0 && nx < renderW) {
            sum += alphaMask[rowOffset + nx];
            count++;
          }
        }
        tempMask[rowOffset + x] = Math.round(sum / count);
      }
    }

    // Vertical pass
    for (let x = 0; x < renderW; x++) {
      for (let y = 0; y < renderH; y++) {
        let sum = 0;
        let count = 0;
        for (let k = -fRadius; k <= fRadius; k++) {
          const ny = y + k;
          if (ny >= 0 && ny < renderH) {
            sum += tempMask[ny * renderW + x];
            count++;
          }
        }
        alphaMask[y * renderW + x] = Math.round(sum / count);
      }
    }
  }

  // Apply alphaMask to image data
  for (let i = 0; i < totalPixels; i++) {
    const dIdx = i * 4;
    data[dIdx + 3] = alphaMask[i];
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas.toDataURL('image/png', 0.98);
}
