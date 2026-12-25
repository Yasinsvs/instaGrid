import JSZip from 'jszip';
import { GridConfig, SlicedTile } from '../types/grid';

/**
 * Calculates Instagram upload sequence order
 * On Instagram feed:
 * 1st uploaded post ends up at bottom-right
 * Last uploaded post ends up at top-left
 */
export function getUploadOrder(row: number, col: number, config: GridConfig): number {
  if (config.mode === 'carousel-panorama') {
    // Carousel is viewed left-to-right
    return row * config.cols + col + 1;
  }
  // Feed grid: Instagram newest post is at top-left
  // So upload order starts from bottom-right (row = rows - 1, col = cols - 1)
  const invertedRow = (config.rows - 1) - row;
  const invertedCol = (config.cols - 1) - col;
  return invertedRow * config.cols + invertedCol + 1;
}

/**
 * Helper to load an HTMLImageElement safely from URL or dataURL
 */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(new Error('Görsel yüklenemedi: ' + String(e)));
    img.src = src;
  });
}

/**
 * Renders the master composite canvas containing the positioned, scaled, and rotated user image
 */
export function renderMasterComposite(
  img: HTMLImageElement,
  config: GridConfig
): HTMLCanvasElement {
  const totalWidth = config.cols * config.tileWidth;
  const totalHeight = config.rows * config.tileHeight;

  const canvas = document.createElement('canvas');
  canvas.width = totalWidth;
  canvas.height = totalHeight;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) throw new Error('Canvas context oluşturulamadı');

  // 1. Draw Background
  if (config.backgroundType === 'solid') {
    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, 0, totalWidth, totalHeight);
  } else if (config.backgroundType === 'blur') {
    // Render blurred version of image in background
    ctx.save();
    ctx.filter = 'blur(40px)';
    ctx.drawImage(img, -40, -40, totalWidth + 80, totalHeight + 80);
    ctx.restore();
    // Add subtle dark overlay for contrast
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(0, 0, totalWidth, totalHeight);
  }

  // 2. Position & Draw Image
  ctx.save();

  // Smoothing
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Calculate Base Aspect Fit / Fill Dimensions
  const targetAspect = totalWidth / totalHeight;
  const imgAspect = img.naturalWidth / img.naturalHeight;

  let baseWidth: number;
  let baseHeight: number;

  if (config.fitMode === 'cover') {
    if (imgAspect > targetAspect) {
      // Image is wider than container
      baseHeight = totalHeight;
      baseWidth = totalHeight * imgAspect;
    } else {
      // Image is taller than container
      baseWidth = totalWidth;
      baseHeight = totalWidth / imgAspect;
    }
  } else {
    // 'contain'
    if (imgAspect > targetAspect) {
      baseWidth = totalWidth;
      baseHeight = totalWidth / imgAspect;
    } else {
      baseHeight = totalHeight;
      baseWidth = totalHeight * imgAspect;
    }
  }

  // Center coordinates on canvas
  const centerX = totalWidth / 2 + (config.panX / 100) * totalWidth;
  const centerY = totalHeight / 2 + (config.panY / 100) * totalHeight;

  ctx.translate(centerX, centerY);

  // Apply Rotation
  if (config.rotation !== 0) {
    ctx.rotate((config.rotation * Math.PI) / 180);
  }

  // Apply Flip
  const scaleX = (config.flipH ? -1 : 1) * config.zoom;
  const scaleY = (config.flipV ? -1 : 1) * config.zoom;
  ctx.scale(scaleX, scaleY);

  // Draw image centered
  ctx.drawImage(
    img,
    -baseWidth / 2,
    -baseHeight / 2,
    baseWidth,
    baseHeight
  );

  ctx.restore();

  return canvas;
}

/**
 * Slices the composite image into individual tiles of exact tileWidth x tileHeight (e.g. 1080x1350)
 */
export async function sliceGrid(
  imageSource: string | HTMLImageElement,
  config: GridConfig,
  onProgress?: (progress: number) => void
): Promise<SlicedTile[]> {
  const img = typeof imageSource === 'string' ? await loadImage(imageSource) : imageSource;
  const masterCanvas = renderMasterComposite(img, config);

  const tiles: SlicedTile[] = [];
  const totalTiles = config.rows * config.cols;
  let processed = 0;

  for (let r = 0; r < config.rows; r++) {
    for (let c = 0; c < config.cols; c++) {
      const tileCanvas = document.createElement('canvas');
      tileCanvas.width = config.tileWidth;
      tileCanvas.height = config.tileHeight;
      const tileCtx = tileCanvas.getContext('2d');

      if (!tileCtx) continue;

      tileCtx.imageSmoothingEnabled = true;
      tileCtx.imageSmoothingQuality = 'high';

      // Source rectangle on master canvas
      const sx = c * config.tileWidth;
      const sy = r * config.tileHeight;

      tileCtx.drawImage(
        masterCanvas,
        sx,
        sy,
        config.tileWidth,
        config.tileHeight,
        0,
        0,
        config.tileWidth,
        config.tileHeight
      );

      const uploadOrder = getUploadOrder(r, c, config);
      const extension = config.exportFormat === 'image/jpeg' ? 'jpg' : 'png';
      const orderStr = String(uploadOrder).padStart(2, '0');
      const fileName = `${orderStr}_instagram_gonderi_${config.tileWidth}x${config.tileHeight}.${extension}`;

      const dataUrl = tileCanvas.toDataURL(config.exportFormat, config.exportQuality);

      // Create blob for download
      const blob = await new Promise<Blob>((resolve) => {
        tileCanvas.toBlob(
          (b) => resolve(b || new Blob()),
          config.exportFormat,
          config.exportQuality
        );
      });

      tiles.push({
        id: `tile-${r}-${c}`,
        row: r,
        col: c,
        uploadOrder,
        dataUrl,
        blob,
        width: config.tileWidth,
        height: config.tileHeight,
        fileName,
      });

      processed++;
      if (onProgress) {
        onProgress(Math.round((processed / totalTiles) * 100));
      }
    }
  }

  // Sort tiles by uploadOrder ascending (1, 2, 3...) so they are ready for posting
  tiles.sort((a, b) => a.uploadOrder - b.uploadOrder);

  return tiles;
}

/**
 * Downloads a single tile image
 */
export function downloadTile(tile: SlicedTile) {
  const link = document.createElement('a');
  link.download = tile.fileName;
  link.href = tile.dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Generates and downloads a ZIP file containing all sliced tiles in exact posting sequence
 */
export async function downloadAllTilesAsZip(
  tiles: SlicedTile[],
  config: GridConfig,
  zipName = 'Instagram_Izgara_Afis_1080x1350.zip',
  onProgress?: (percent: number) => void
): Promise<void> {
  const zip = new JSZip();

  // Create instructions text file
  const readmeContent = `=====================================================
INSTAGRID STUDIO - INSTAGRAM YÜKLEME & KIRPILMAYI ÖNLEME REHBERİ
=====================================================

Ölçü: 1 Gönderi Başına ${config.tileWidth} x ${config.tileHeight} px
Toplam Parça: ${tiles.length} adet (${config.cols} Sütun x ${config.rows} Satır)
Mod: ${config.mode === 'feed-grid' ? 'Instagram Profil Akışı Afişi' : 'Kaydırmalı Carousel / Panorama'}

-----------------------------------------------------
🚨 EN ÇOK YAŞANAN SORUN: INSTAGRAM'IN OTOMATİK KIRPMASI!
-----------------------------------------------------
Fotoğrafları Instagram'a yüklerken kırpılmasını engellemek için ÇOK ÖNEMLİ KURAL:

1. Instagram uygulamasında (+) simgesine dokunup fotoğrafı seçtiğinizde,
   ÖNİZLEME EKRANININ SOL ALT KÖŞESİNDE BULUNAN "< >" (İKİ YANA OK / GENİŞLET)
   simgesine mutlaka dokunun (veya iki parmağınızla içeri doğru çimdikleyin)!

2. Neden? Çünkü Instagram, dikey veya geniş fotoğrafları seçtiğiniz an
   VARSAYILAN OLARAK 1:1 KAREYE YAKINLAŞTIRIP KIRPAR.
   Sol alttaki "< >" simgesine basarak fotoğrafın orijinal ${config.tileWidth}x${config.tileHeight} boyutunda
   kırpılmadan yüklenmesini sağlamış olursunuz!

3. Profil Izgarası Notu:
   Eğer profil sayfanız klasik kare ızgaraya sahipse, tam 1080x1080 px kare
   seçeneğini kullandığınızda profilde tek bir piksel bile kırpılmadan
   kusursuz bir şekilde birleşir.

-----------------------------------------------------
📌 YÜKLEME SIRASI TALİMATLARI:
-----------------------------------------------------
Instagram profillerinde en son paylaşılan fotoğraf her zaman SOL ÜST köşede görünür.
Bu nedenle dev afişinizin profile girdiğinizde kusursuz bir şekilde birleşmesi için:

1. Fotoğrafları dosya isimlerindeki numaralara göre sırayla paylaşın:
   - 01_instagram_gonderi_${config.tileWidth}x${config.tileHeight}.png (İLK YÜKLENECEK - En Sağ Alt)
   - 02_... (İKİNCİ)
   - ...
   - ${String(tiles.length).padStart(2, '0')}_... (SON YÜKLENECEK - En Sol Üst)

2. Tüm parçalar yüklendiğinde profilinize girdiğinizde dev tek parça afişiniz
   bütün bir şekilde görünecektir!

Örnek Açıklama / Hashtag Önerisi:
"Büyük afişin ${tiles.length} parçalı serisi ✨ Bütün görünüm için profilime göz atın! #instagramgrid #gridmaker #puzzlefeed"

Hazırlayan: InstaGrid Studio (1080x1350 & 1080x1080 Yüksek Çözünürlük)
=====================================================`;

  zip.file('00_KIRPILMAYI_ONLEME_VE_YUKLEME_REHBERI.txt', readmeContent);

  // Add each tile to zip
  for (let i = 0; i < tiles.length; i++) {
    const tile = tiles[i];
    if (tile.blob) {
      zip.file(tile.fileName, tile.blob);
    } else {
      // Fallback dataURL
      const base64Data = tile.dataUrl.split(',')[1];
      zip.file(tile.fileName, base64Data, { base64: true });
    }
  }

  const content = await zip.generateAsync({ type: 'blob' }, (metadata) => {
    if (onProgress) {
      onProgress(Math.round(metadata.percent));
    }
  });

  // Trigger download
  const url = URL.createObjectURL(content);
  const link = document.createElement('a');
  link.href = url;
  link.download = zipName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
