import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Maximize2,
  Download,
  Upload,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  ZoomIn,
  Move,
  Lock,
  Unlock,
  Sparkles,
  Eraser,
  RefreshCw,
  Check,
  Info,
  Grid3X3,
  User,
  Sliders,
  Layers,
  FileImage,
} from 'lucide-react';
import {
  SingleResizerConfig,
  renderResizedImage,
  formatBytes,
  ResizeResult,
  loadImage,
} from '../utils/singleResizer';
import { BackgroundRemoverModal } from './BackgroundRemoverModal';

interface SinglePhotoResizerProps {
  currentImageSrc: string;
  onSendToGrid: (imageSrc: string) => void;
  onSendToProfile: (imageSrc: string) => void;
  onUpdateMainImage: (imageSrc: string) => void;
}

interface DimensionPreset {
  id: string;
  name: string;
  category: 'instagram' | 'youtube' | 'ratios' | 'micro' | 'social';
  width: number;
  height: number;
  ratio: string;
  badge: string;
  desc: string;
}

const PRESETS: DimensionPreset[] = [
  // Instagram Standard
  {
    id: 'ig-portrait-4-5',
    name: 'Instagram Dikey Gönderi (4:5)',
    category: 'instagram',
    width: 1080,
    height: 1350,
    ratio: '4:5',
    badge: 'Önerilen',
    desc: 'Instagram yeni standart akış & profil dikey boyutu',
  },
  {
    id: 'ig-square-1-1',
    name: 'Instagram Klasik Kare (1:1)',
    category: 'instagram',
    width: 1080,
    height: 1080,
    ratio: '1:1',
    badge: 'Klasik',
    desc: 'Geleneksel 1:1 kare gönderi formatı',
  },
  {
    id: 'ig-story-reels-9-16',
    name: 'Instagram Hikaye / Reels (9:16)',
    category: 'instagram',
    width: 1080,
    height: 1920,
    ratio: '9:16',
    badge: 'Tam Boy',
    desc: 'Tam ekran dikey hikaye ve Reels kapağı',
  },
  {
    id: 'ig-landscape-191-1',
    name: 'Instagram Yatay Manzara (1.91:1)',
    category: 'instagram',
    width: 1080,
    height: 566,
    ratio: '1.91:1',
    badge: 'Manzara',
    desc: 'Geniş sinematik yatay gönderi',
  },
  {
    id: 'ig-avatar-1-1',
    name: 'Instagram Profil Fotoğrafı (1:1)',
    category: 'instagram',
    width: 320,
    height: 320,
    ratio: '1:1',
    badge: 'Profil',
    desc: 'Standart mobil profil gösterim ölçüsü',
  },

  // YouTube Banner & 16:9
  {
    id: 'yt-banner-2560',
    name: 'YouTube Kanal Bannerı (TV / Standart)',
    category: 'youtube',
    width: 2560,
    height: 1440,
    ratio: '16:9',
    badge: 'Önerilen YT',
    desc: 'Resmi YouTube banner ölçüsü (Tüm cihazlar güvenli alanı: 1546×423)',
  },
  {
    id: 'yt-banner-2048',
    name: 'YouTube Banner (Minimum Yükleme)',
    category: 'youtube',
    width: 2048,
    height: 1152,
    ratio: '16:9',
    badge: 'Min YT',
    desc: 'YouTube minimum kanal kapağı ölçüsü (Güvenli alan: 1235×338)',
  },
  {
    id: 'yt-banner-safe',
    name: 'YouTube Banner Güvenli Alan (Mobil)',
    category: 'youtube',
    width: 1546,
    height: 423,
    ratio: '3.65:1',
    badge: 'Güvenli Alan',
    desc: 'Telefon, tablet, masaüstü ve TV ekranlarında kesin görünen merkez alan',
  },
  {
    id: 'yt-banner-desktop',
    name: 'YouTube Banner Masaüstü Şeridi',
    category: 'youtube',
    width: 2560,
    height: 423,
    ratio: '6.05:1',
    badge: 'Masaüstü',
    desc: 'Masaüstü bilgisayarlarda görünen tam genişlik banner şeridi',
  },
  {
    id: 'yt-fhd-16-9',
    name: 'Full HD Geniş Ekran (16:9)',
    category: 'youtube',
    width: 1920,
    height: 1080,
    ratio: '16:9',
    badge: '1080p',
    desc: 'Standart 16:9 YouTube video kapağı ve Full HD ekran boyutu',
  },
  {
    id: 'yt-thumb-16-9',
    name: 'YouTube Küçük Resim / HD (16:9)',
    category: 'youtube',
    width: 1280,
    height: 720,
    ratio: '16:9',
    badge: '720p',
    desc: 'Standart 720p YouTube thumbnail ve video kapak resmi',
  },
  {
    id: 'yt-4k-16-9',
    name: '4K Ultra HD (16:9)',
    category: 'youtube',
    width: 3840,
    height: 2160,
    ratio: '16:9',
    badge: '4K',
    desc: 'Yüksek çözünürlüklü 16:9 Ultra HD geniş ekran',
  },
  {
    id: 'yt-profile-800',
    name: 'YouTube Profil Resmi (1:1)',
    category: 'youtube',
    width: 800,
    height: 800,
    ratio: '1:1',
    badge: 'YT Profil',
    desc: 'Resmi YouTube kanal profil fotoğrafı boyutu (daire olarak kırpılır)',
  },
  {
    id: 'yt-profile-98',
    name: 'YouTube Profil Küçük / Min (1:1)',
    category: 'youtube',
    width: 98,
    height: 98,
    ratio: '1:1',
    badge: 'YT Mini',
    desc: 'YouTube yorum ve minimum gösterim profil boyutu',
  },

  // Genel En-Boy Oranları
  {
    id: 'ratio-16-9-compact',
    name: 'Yatay Geniş Ekran (16:9 Kompakt)',
    category: 'ratios',
    width: 1080,
    height: 608,
    ratio: '16:9',
    badge: '16:9',
    desc: 'Sosyal medya uyumlu kompakt 16:9 yatay görsel',
  },
  {
    id: 'ratio-4-3',
    name: 'Klasik Yatay (4:3)',
    category: 'ratios',
    width: 1440,
    height: 1080,
    ratio: '4:3',
    badge: '4:3',
    desc: 'Tablet, sunum ve klasik ekran yatay oranı',
  },
  {
    id: 'ratio-3-4',
    name: 'Klasik Dikey (3:4)',
    category: 'ratios',
    width: 1080,
    height: 1440,
    ratio: '3:4',
    badge: '3:4',
    desc: 'Dikey portre, afiş ve dergi kapağı oranı',
  },
  {
    id: 'ratio-3-2',
    name: 'Fotoğraf Makinesi Yatay (3:2)',
    category: 'ratios',
    width: 1620,
    height: 1080,
    ratio: '3:2',
    badge: '3:2',
    desc: 'DSLR fotoğraf ve standart baskı yatay oranı',
  },
  {
    id: 'ratio-2-3',
    name: 'Fotoğraf Makinesi Dikey (2:3)',
    category: 'ratios',
    width: 1080,
    height: 1620,
    ratio: '2:3',
    badge: '2:3',
    desc: 'Dikey fotoğraf, Pinterest ve poster oranı',
  },
  {
    id: 'ratio-21-9',
    name: 'Ultra Geniş Sinematik (21:9)',
    category: 'ratios',
    width: 2560,
    height: 1097,
    ratio: '21:9',
    badge: '21:9',
    desc: 'Geniş sinematik film şeridi ve web banner oranı',
  },

  // Düşük / Mikro Ölçekler
  {
    id: 'micro-120-1-1',
    name: 'Mikro Kare (120×120)',
    category: 'micro',
    width: 120,
    height: 120,
    ratio: '1:1',
    badge: '120×120 Mikro',
    desc: 'Ultra hafif mikro rozet ve küçük resim formatı',
  },
  {
    id: 'micro-120-150',
    name: 'Mikro Dikey (120×150)',
    category: 'micro',
    width: 120,
    height: 150,
    ratio: '4:5',
    badge: '120×150 Dikey',
    desc: 'Düşük çözünürlüklü 4:5 dikey mikro boyut',
  },
  {
    id: 'compact-150-1-1',
    name: 'Kompakt Kare (150×150)',
    category: 'micro',
    width: 150,
    height: 150,
    ratio: '1:1',
    badge: '150×150',
    desc: 'Hafif web ve küçük avatar boyutu',
  },
  {
    id: 'compact-240-1-1',
    name: 'Küçük Önizleme (240×240)',
    category: 'micro',
    width: 240,
    height: 240,
    ratio: '1:1',
    badge: '240×240',
    desc: 'Hızlı yüklenen küçük kare önizleme',
  },

  // Diğer Sosyal Medya
  {
    id: 'x-post-16-9',
    name: 'X / Twitter Gönderi (16:9)',
    category: 'social',
    width: 1200,
    height: 675,
    ratio: '16:9',
    badge: 'X / Twitter',
    desc: 'X akışında tam oturan yatay gönderi',
  },
  {
    id: 'fb-post',
    name: 'Facebook Paylaşım',
    category: 'social',
    width: 1200,
    height: 630,
    ratio: '1.9:1',
    badge: 'Facebook',
    desc: 'Facebook zaman tüneli görsel formatı',
  },
];

const QUICK_RATIOS = [
  { label: '16:9', wRatio: 16, hRatio: 9 },
  { label: '9:16', wRatio: 9, hRatio: 16 },
  { label: '4:5', wRatio: 4, hRatio: 5 },
  { label: '1:1', wRatio: 1, hRatio: 1 },
  { label: '4:3', wRatio: 4, hRatio: 3 },
  { label: '3:4', wRatio: 3, hRatio: 4 },
  { label: '3:2', wRatio: 3, hRatio: 2 },
  { label: '2:3', wRatio: 2, hRatio: 3 },
  { label: '21:9', wRatio: 21, hRatio: 9 },
];

export const SinglePhotoResizer: React.FC<SinglePhotoResizerProps> = ({
  currentImageSrc,
  onSendToGrid,
  onSendToProfile,
  onUpdateMainImage,
}) => {
  const [imageSrc, setImageSrc] = useState<string>(currentImageSrc);
  const [originalDimensions, setOriginalDimensions] = useState<{ width: number; height: number }>({
    width: 1080,
    height: 1080,
  });

  const [config, setConfig] = useState<SingleResizerConfig>({
    targetWidth: 1080,
    targetHeight: 1350,
    fitMode: 'cover',
    backgroundType: 'solid',
    backgroundColor: '#000000',
    zoom: 1,
    panX: 0,
    panY: 0,
    rotation: 0,
    flipH: false,
    flipV: false,
    exportFormat: 'image/png',
    exportQuality: 0.95,
  });

  const [lockAspectRatio, setLockAspectRatio] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [previewResult, setPreviewResult] = useState<ResizeResult | null>(null);
  const [isBgRemoverOpen, setIsBgRemoverOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'instagram' | 'youtube' | 'ratios' | 'micro' | 'social'>('all');
  const [showYoutubeGuide, setShowYoutubeGuide] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const isDraggingRef = useRef(false);
  const dragStartPosRef = useRef({ x: 0, y: 0 });
  const initialPanRef = useRef({ x: 0, y: 0 });

  // Load natural dimensions of loaded image
  useEffect(() => {
    loadImage(imageSrc)
      .then((img) => {
        setOriginalDimensions({
          width: img.naturalWidth || img.width,
          height: img.naturalHeight || img.height,
        });
      })
      .catch((err) => console.error('Görsel boyutları alınamadı:', err));
  }, [imageSrc]);

  // Debounced live preview rendering
  useEffect(() => {
    let isCancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await renderResizedImage(imageSrc, config);
        if (!isCancelled) {
          setPreviewResult(res);
        }
      } catch (err) {
        console.error('Önizleme oluşturma hatası:', err);
      }
    }, 120);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [imageSrc, config]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleApplyPreset = (preset: DimensionPreset) => {
    setConfig((prev) => ({
      ...prev,
      targetWidth: preset.width,
      targetHeight: preset.height,
    }));
    showToast(`Ölçek ayarlandı: ${preset.name} (${preset.width}×${preset.height} px)`);
  };

  const handleWidthChange = (w: number) => {
    const validW = Math.max(20, Math.min(8000, w || 20));
    if (lockAspectRatio && config.targetWidth > 0) {
      const ratio = config.targetHeight / config.targetWidth;
      const validH = Math.max(20, Math.min(8000, Math.round(validW * ratio)));
      setConfig((prev) => ({ ...prev, targetWidth: validW, targetHeight: validH }));
    } else {
      setConfig((prev) => ({ ...prev, targetWidth: validW }));
    }
  };

  const handleHeightChange = (h: number) => {
    const validH = Math.max(20, Math.min(8000, h || 20));
    if (lockAspectRatio && config.targetHeight > 0) {
      const ratio = config.targetWidth / config.targetHeight;
      const validW = Math.max(20, Math.min(8000, Math.round(validH * ratio)));
      setConfig((prev) => ({ ...prev, targetWidth: validW, targetHeight: validH }));
    } else {
      setConfig((prev) => ({ ...prev, targetHeight: validH }));
    }
  };

  const handleScalePercentage = (pct: number) => {
    const w = Math.round((originalDimensions.width * pct) / 100);
    const h = Math.round((originalDimensions.height * pct) / 100);
    setConfig((prev) => ({
      ...prev,
      targetWidth: Math.max(20, Math.min(8000, w)),
      targetHeight: Math.max(20, Math.min(8000, h)),
    }));
    showToast(`Orijinal boyutun %${pct}'ine ölçeklendi: ${w}×${h} px`);
  };

  const handleResetToOriginal = () => {
    setConfig((prev) => ({
      ...prev,
      targetWidth: originalDimensions.width,
      targetHeight: originalDimensions.height,
      zoom: 1,
      panX: 0,
      panY: 0,
      rotation: 0,
      flipH: false,
      flipV: false,
    }));
    showToast(`Orijinal çözünürlüğe sıfırlandı: ${originalDimensions.width}×${originalDimensions.height} px`);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const res = event.target?.result as string;
      if (res) {
        setImageSrc(res);
        onUpdateMainImage(res);
        showToast('Yeni fotoğraf yüklendi!');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Drag to pan interaction on preview
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    dragStartPosRef.current = { x: e.clientX, y: e.clientY };
    initialPanRef.current = { x: config.panX, y: config.panY };
  };

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - dragStartPosRef.current.x;
      const dy = e.clientY - dragStartPosRef.current.y;
      // Sensitivity
      const factor = 0.25;
      setConfig((prev) => ({
        ...prev,
        panX: Math.max(-50, Math.min(50, initialPanRef.current.x + dx * factor)),
        panY: Math.max(-50, Math.min(50, initialPanRef.current.y + dy * factor)),
      }));
    },
    []
  );

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const handleDownload = async () => {
    try {
      setIsExporting(true);
      const res = await renderResizedImage(imageSrc, config);
      const link = document.createElement('a');
      const ext = config.exportFormat === 'image/jpeg' ? 'jpg' : config.exportFormat === 'image/webp' ? 'webp' : 'png';
      link.download = `boyutlandirilmis_fotograf_${res.width}x${res.height}.${ext}`;
      link.href = res.dataUrl;
      link.click();
      showToast(`Fotoğraf başarıyla indirildi (${res.width}×${res.height} px)`);
    } catch (err) {
      console.error('İndirme hatası:', err);
      showToast('İndirme sırasında bir hata oluştu.');
    } finally {
      setIsExporting(false);
    }
  };

  const filteredPresets = PRESETS.filter(
    (p) => categoryFilter === 'all' || p.category === categoryFilter
  );

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-neutral-900 border border-rose-500/50 text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 animate-fade-in text-xs font-medium">
          <Check className="h-4 w-4 text-rose-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header section */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-800 pb-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Maximize2 className="h-5 w-5 text-rose-500" />
            <span>Tek Fotoğraf Boyutlandırıcı & Optimize Edici</span>
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Tek bir görseli Instagram (4:5, 1:1, 9:16), düşük mikro ölçekler (120×120 vb.) veya özel piksellere kırpılmadan ve kalite kaybı olmadan boyutlandırın
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 hover:text-white text-xs font-medium transition-colors border border-neutral-700"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Farklı Fotoğraf Yükle</span>
          </button>

          <button
            onClick={() => setIsBgRemoverOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs font-medium border border-rose-500/40 transition-colors"
          >
            <Eraser className="h-3.5 w-3.5" />
            <span>Arka Planı Sil</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Left Preview, Right Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* ======================================================== */}
        {/* LEFT COLUMN: INTERACTIVE PREVIEW & QUICK ACTIONS         */}
        {/* ======================================================== */}
        <div className="lg:col-span-7 flex flex-col items-center gap-4">
          {/* Canvas Viewport Frame */}
          <div
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className="w-full flex items-center justify-center p-4 sm:p-8 rounded-2xl bg-neutral-900/70 border border-neutral-800 relative select-none overflow-hidden cursor-grab active:cursor-grabbing min-h-[420px] max-h-[580px]"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.05) 1px, transparent 0)',
              backgroundSize: '20px 20px',
            }}
          >
            {previewResult ? (
              <div className="relative max-w-full max-h-[480px] shadow-2xl rounded-lg overflow-hidden border border-neutral-700/80 transition-all duration-150">
                <img
                  src={previewResult.dataUrl}
                  alt="Boyutlandırılmış Önizleme"
                  className="max-h-[460px] max-w-full object-contain block"
                />

                {/* YouTube Banner Safe Zone Overlay (purely visual guide, not exported) */}
                {showYoutubeGuide &&
                  ((config.targetWidth === 2560 && config.targetHeight === 1440) ||
                    (config.targetWidth === 2048 && config.targetHeight === 1152)) && (
                    <div className="pointer-events-none absolute inset-0">
                      {/* Top TV-only darkened zone */}
                      <div
                        className="absolute inset-x-0 top-0 bg-black/45 border-b border-dashed border-amber-400/80 flex items-start justify-end p-1.5"
                        style={{ height: '35.3125%' }}
                      >
                        <span className="text-[9px] font-mono bg-black/75 text-amber-300 px-1.5 py-0.5 rounded">
                          Sadece TV Görünümü
                        </span>
                      </div>

                      {/* Bottom TV-only darkened zone */}
                      <div
                        className="absolute inset-x-0 bottom-0 bg-black/45 border-t border-dashed border-amber-400/80"
                        style={{ height: '35.3125%' }}
                      />

                      {/* Desktop left/right crop indicator */}
                      <div
                        className="absolute left-0 border-r border-dashed border-rose-400 bg-black/25 flex items-center justify-center"
                        style={{ top: '35.3125%', height: '29.375%', width: '19.805%' }}
                      >
                        <span className="text-[8px] font-mono text-rose-200 bg-black/60 px-1 py-0.5 rounded">
                          Masaüstü
                        </span>
                      </div>
                      <div
                        className="absolute right-0 border-l border-dashed border-rose-400 bg-black/25 flex items-center justify-center"
                        style={{ top: '35.3125%', height: '29.375%', width: '19.805%' }}
                      >
                        <span className="text-[8px] font-mono text-rose-200 bg-black/60 px-1 py-0.5 rounded">
                          Masaüstü
                        </span>
                      </div>

                      {/* Center All-Devices Safe Zone */}
                      <div
                        className="absolute border border-emerald-400/90 flex items-end justify-center pb-1"
                        style={{
                          top: '35.3125%',
                          height: '29.375%',
                          left: '19.805%',
                          right: '19.805%',
                        }}
                      >
                        <span className="text-[9px] font-mono font-bold bg-black/80 text-emerald-300 px-1.5 py-0.5 rounded">
                          Güvenli Alan ({config.targetWidth === 2560 ? '1546×423' : '1235×338'})
                        </span>
                      </div>
                    </div>
                  )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-neutral-400 text-xs">
                <div className="w-8 h-8 rounded-full border-2 border-rose-500 border-t-transparent animate-spin mb-2" />
                <span>Önizleme hazırlanıyor...</span>
              </div>
            )}
          </div>

          {/* Info Bar Below Preview (keeps the photo completely unobstructed) */}
          {previewResult && (
            <div className="w-full flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-neutral-900/60 border border-neutral-800 text-[11px] font-mono">
              <div className="flex items-center gap-2">
                <span className="font-bold text-rose-400">
                  {config.targetWidth} × {config.targetHeight} px
                </span>
                <span className="text-neutral-400">
                  ({(config.targetWidth / config.targetHeight).toFixed(2)}:1)
                </span>
              </div>

              <div className="flex items-center gap-2">
                {((config.targetWidth === 2560 && config.targetHeight === 1440) ||
                  (config.targetWidth === 2048 && config.targetHeight === 1152)) && (
                  <button
                    type="button"
                    onClick={() => setShowYoutubeGuide((prev) => !prev)}
                    className={`px-2 py-0.5 rounded text-[10px] font-sans font-medium border transition-colors cursor-pointer ${
                      showYoutubeGuide
                        ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                        : 'bg-neutral-800 border-neutral-700 text-neutral-300 hover:text-white'
                    }`}
                  >
                    {showYoutubeGuide ? 'YT Rehberini Gizle' : 'YT Rehberini Göster'}
                  </button>
                )}
                <span className="text-neutral-300">
                  {formatBytes(previewResult.fileSizeBytes)}
                </span>
              </div>
            </div>
          )}

          {/* Quick Transform & Position Toolbar */}
          <div className="w-full flex flex-wrap items-center justify-between gap-2 p-3 bg-neutral-900/60 rounded-xl border border-neutral-800 text-xs">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() =>
                  setConfig((prev) => ({ ...prev, rotation: (prev.rotation + 90) % 360 }))
                }
                title="90° Döndür"
                className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-colors"
              >
                <RotateCw className="h-4 w-4" />
              </button>
              <button
                onClick={() => setConfig((prev) => ({ ...prev, flipH: !prev.flipH }))}
                title="Yatay Çevir"
                className={`p-2 rounded-lg transition-colors ${
                  config.flipH
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white'
                }`}
              >
                <FlipHorizontal className="h-4 w-4" />
              </button>
              <button
                onClick={() => setConfig((prev) => ({ ...prev, flipV: !prev.flipV }))}
                title="Dikey Çevir"
                className={`p-2 rounded-lg transition-colors ${
                  config.flipV
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white'
                }`}
              >
                <FlipVertical className="h-4 w-4" />
              </button>
              <button
                onClick={() =>
                  setConfig((prev) => ({
                    ...prev,
                    zoom: 1,
                    panX: 0,
                    panY: 0,
                    rotation: 0,
                    flipH: false,
                    flipV: false,
                  }))
                }
                title="Konum ve Döndürmeyi Sıfırla"
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white transition-colors text-[11px]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Sıfırla</span>
              </button>
            </div>

            {/* Zoom Slider */}
            <div className="flex items-center gap-2">
              <ZoomIn className="h-4 w-4 text-neutral-400" />
              <input
                type="range"
                min="0.5"
                max="3"
                step="0.05"
                value={config.zoom}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, zoom: parseFloat(e.target.value) }))
                }
                className="w-24 sm:w-32 accent-rose-500 cursor-pointer"
              />
              <span className="font-mono text-neutral-300 text-[11px] w-10 text-right">
                {Math.round(config.zoom * 100)}%
              </span>
            </div>
          </div>

          {/* Action Export Buttons */}
          <div className="w-full space-y-2.5">
            <button
              onClick={handleDownload}
              disabled={isExporting}
              className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold text-sm shadow-xl shadow-rose-950/40 transition-all flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              <span>
                {isExporting
                  ? 'Görsel İşleniyor...'
                  : `Boyutlandırılmış Fotoğrafı İndir (${config.targetWidth}×${config.targetHeight} px)`}
              </span>
            </button>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={() => {
                  if (previewResult) {
                    onSendToGrid(previewResult.dataUrl);
                    showToast('Boyutlandırılan fotoğraf Izgara Afişine gönderildi!');
                  }
                }}
                className="py-2.5 px-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-200 hover:text-white font-medium border border-neutral-800 transition-colors flex items-center justify-center gap-1.5"
              >
                <Grid3X3 className="h-4 w-4 text-rose-400" />
                <span>Izgara Afişine Gönder</span>
              </button>

              <button
                onClick={() => {
                  if (previewResult) {
                    onSendToProfile(previewResult.dataUrl);
                    showToast('Boyutlandırılan fotoğraf Profil Stüdyosuna gönderildi!');
                  }
                }}
                className="py-2.5 px-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-200 hover:text-white font-medium border border-neutral-800 transition-colors flex items-center justify-center gap-1.5"
              >
                <User className="h-4 w-4 text-rose-400" />
                <span>Profil Stüdyosuna Gönder</span>
              </button>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* RIGHT COLUMN: DIMENSIONS, FIT MODES, ADVANCED SETTINGS  */}
        {/* ======================================================== */}
        <div className="lg:col-span-5 space-y-6">
          {/* 1. Manuel Özel Piksel Boyutu */}
          <div className="p-4 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
                <Sliders className="h-3.5 w-3.5 text-rose-400" />
                <span>Özel Piksel Boyutu (px)</span>
              </span>
              <button
                onClick={() => setLockAspectRatio(!lockAspectRatio)}
                className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] transition-colors ${
                  lockAspectRatio
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    : 'bg-neutral-800 text-neutral-400 hover:text-white'
                }`}
                title="En/Boy Oranını Kilitle"
              >
                {lockAspectRatio ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                <span>{lockAspectRatio ? 'Oran Kilitli' : 'Serbest'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] text-neutral-400">Genişlik (px)</label>
                  <span className="text-[9px] text-rose-400/80 font-mono">Min: 20px</span>
                </div>
                <input
                  type="number"
                  min="20"
                  max="8000"
                  step="10"
                  value={config.targetWidth}
                  onChange={(e) => handleWidthChange(parseInt(e.target.value) || 0)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-rose-500"
                  placeholder="örn: 1080"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] text-neutral-400">Yükseklik (px)</label>
                  <span className="text-[9px] text-rose-400/80 font-mono">Min: 20px</span>
                </div>
                <input
                  type="number"
                  min="20"
                  max="8000"
                  step="10"
                  value={config.targetHeight}
                  onChange={(e) => handleHeightChange(parseInt(e.target.value) || 0)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-rose-500"
                  placeholder="örn: 1350"
                />
              </div>
            </div>

            {/* Orijinal Çözünürlük ve Yüzde Çarpanları */}
            <div className="space-y-1.5 pt-1 border-t border-neutral-800/80 text-[11px]">
              <div className="flex items-center justify-between text-neutral-400">
                <span>Orijinal Boyut:</span>
                <span className="font-mono text-neutral-200">
                  {originalDimensions.width} × {originalDimensions.height} px
                </span>
                <button
                  onClick={handleResetToOriginal}
                  className="text-rose-400 hover:text-rose-300 underline font-medium text-[10px]"
                >
                  Orijinale Dön
                </button>
              </div>

              <div className="flex items-center gap-1 pt-1 flex-wrap">
                <span className="text-[10px] text-neutral-500 mr-1">Ölçek:</span>
                {[25, 50, 75, 100, 150, 200].map((pct) => (
                  <button
                    key={pct}
                    onClick={() => handleScalePercentage(pct)}
                    className="px-2 py-0.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white text-[10px] font-mono transition-colors"
                  >
                    %{pct}
                  </button>
                ))}
              </div>

              {/* Quick Aspect Ratio Selector */}
              <div className="flex items-center gap-1 pt-1.5 flex-wrap border-t border-neutral-800/60">
                <span className="text-[10px] text-neutral-500 mr-1">Oran:</span>
                {QUICK_RATIOS.map((r) => {
                  const currentRatio = config.targetWidth / config.targetHeight;
                  const targetRatio = r.wRatio / r.hRatio;
                  const isActive = Math.abs(currentRatio - targetRatio) < 0.015;
                  return (
                    <button
                      key={r.label}
                      onClick={() => {
                        const baseW = Math.max(20, Math.min(8000, config.targetWidth));
                        const nextH = Math.max(20, Math.min(8000, Math.round((baseW * r.hRatio) / r.wRatio)));
                        setConfig((prev) => ({ ...prev, targetWidth: baseW, targetHeight: nextH }));
                        showToast(`Oran uygulandı: ${r.label} (${baseW}×${nextH} px)`);
                      }}
                      className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors ${
                        isActive
                          ? 'bg-rose-500/25 text-rose-300 border border-rose-500/50 font-bold'
                          : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white border border-transparent'
                      }`}
                    >
                      {r.label}
                    </button>
                  );
                })}
                <button
                  onClick={() => {
                    setConfig((prev) => ({ ...prev, targetWidth: 2560, targetHeight: 1440 }));
                    setShowYoutubeGuide(true);
                    showToast('YouTube Banner ölçüsü uygulandı: 2560×1440 px');
                  }}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors ${
                    config.targetWidth === 2560 && config.targetHeight === 1440
                      ? 'bg-red-500/25 text-red-300 border border-red-500/50 font-bold'
                      : 'bg-neutral-800 hover:bg-neutral-700 text-red-300 hover:text-white border border-transparent'
                  }`}
                >
                  YT Banner
                </button>
              </div>
            </div>
          </div>

          {/* 2. Yerleşim & Sığdırma Modu (Cover vs Contain vs Stretch) */}
          <div className="p-4 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 block">
              Yerleşim & Kırpma Modu (Fit Mode)
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setConfig((prev) => ({ ...prev, fitMode: 'cover' }))}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  config.fitMode === 'cover'
                    ? 'border-rose-500 bg-rose-500/15 text-white font-medium ring-1 ring-rose-500/30'
                    : 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:text-white'
                }`}
              >
                <span className="font-bold text-xs block text-white">Doldur (Cover)</span>
                <span className="text-[10px] text-neutral-400 mt-0.5 block leading-tight">
                  Boşluk kalmaz, alana tam oturur
                </span>
              </button>

              <button
                onClick={() => setConfig((prev) => ({ ...prev, fitMode: 'contain' }))}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  config.fitMode === 'contain'
                    ? 'border-rose-500 bg-rose-500/15 text-white font-medium ring-1 ring-rose-500/30'
                    : 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:text-white'
                }`}
              >
                <span className="font-bold text-xs block text-white">Sığdır (Contain)</span>
                <span className="text-[10px] text-neutral-400 mt-0.5 block leading-tight">
                  Kırpılmaz, kenarlara dolgu konur
                </span>
              </button>

              <button
                onClick={() => setConfig((prev) => ({ ...prev, fitMode: 'stretch' }))}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  config.fitMode === 'stretch'
                    ? 'border-rose-500 bg-rose-500/15 text-white font-medium ring-1 ring-rose-500/30'
                    : 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:text-white'
                }`}
              >
                <span className="font-bold text-xs block text-white">Esnet (Stretch)</span>
                <span className="text-[10px] text-neutral-400 mt-0.5 block leading-tight">
                  Tam ölçüye uzatır
                </span>
              </button>
            </div>

            {/* Arka Plan Türü (Sığdır modunda aktif) */}
            {config.fitMode === 'contain' && (
              <div className="p-3 bg-neutral-950/70 rounded-xl border border-neutral-800 space-y-2 mt-2">
                <span className="text-[11px] font-semibold text-neutral-300 block">
                  Kenarlık / Dolgu Arka Planı
                </span>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <button
                    onClick={() => setConfig((prev) => ({ ...prev, backgroundType: 'blur' }))}
                    className={`py-1.5 px-2 rounded-lg font-medium transition-all ${
                      config.backgroundType === 'blur'
                        ? 'bg-rose-600 text-white shadow-sm'
                        : 'bg-neutral-900 text-neutral-400 hover:text-white'
                    }`}
                  >
                    Bulanık Görsel
                  </button>
                  <button
                    onClick={() =>
                      setConfig((prev) => ({
                        ...prev,
                        backgroundType: 'solid',
                        backgroundColor: '#000000',
                      }))
                    }
                    className={`py-1.5 px-2 rounded-lg font-medium transition-all ${
                      config.backgroundType === 'solid' && config.backgroundColor === '#000000'
                        ? 'bg-rose-600 text-white shadow-sm'
                        : 'bg-neutral-900 text-neutral-400 hover:text-white'
                    }`}
                  >
                    Siyah Dolgu
                  </button>
                  <button
                    onClick={() =>
                      setConfig((prev) => ({
                        ...prev,
                        backgroundType: 'solid',
                        backgroundColor: '#ffffff',
                      }))
                    }
                    className={`py-1.5 px-2 rounded-lg font-medium transition-all ${
                      config.backgroundType === 'solid' && config.backgroundColor === '#ffffff'
                        ? 'bg-rose-600 text-white shadow-sm'
                        : 'bg-neutral-900 text-neutral-400 hover:text-white'
                    }`}
                  >
                    Beyaz Dolgu
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 3. Hazır Boyut Şablonları (Instagram, Düşük Mikro, Sosyal Medya) */}
          <div className="p-4 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-3">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 block">
                Hazır Ölçek Şablonları
              </label>
              {/* Category Filter */}
              <div className="flex flex-wrap items-center gap-1 text-[10px] bg-neutral-950 p-1 rounded-lg border border-neutral-800">
                {[
                  { id: 'all', label: 'Tümü' },
                  { id: 'instagram', label: 'Instagram' },
                  { id: 'youtube', label: 'YouTube & Banner' },
                  { id: 'ratios', label: 'Oranlar' },
                  { id: 'micro', label: 'Düşük Ölçek' },
                  { id: 'social', label: 'Diğer' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setCategoryFilter(cat.id as typeof categoryFilter)}
                    className={`px-2 py-0.5 rounded transition-colors ${
                      categoryFilter === cat.id
                        ? 'bg-rose-600 text-white font-medium'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
              {filteredPresets.map((preset) => {
                const isSelected =
                  config.targetWidth === preset.width && config.targetHeight === preset.height;
                return (
                  <button
                    key={preset.id}
                    onClick={() => handleApplyPreset(preset)}
                    className={`w-full p-2.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-rose-500 bg-rose-500/15 text-white ring-1 ring-rose-500/30'
                        : 'border-neutral-800 bg-neutral-950/60 text-neutral-300 hover:border-neutral-700 hover:bg-neutral-900'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-white">{preset.name}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-neutral-800 text-neutral-300">
                          {preset.ratio}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs text-rose-300 font-bold">
                          {preset.width} × {preset.height} px
                        </span>
                        {isSelected && <Check className="h-3.5 w-3.5 text-rose-400 shrink-0" />}
                      </div>
                    </div>
                    <p className="text-[10px] text-neutral-400 mt-0.5">{preset.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Format & Kalite Ayarları */}
          <div className="p-4 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300 block">
              Dosya Formatı & Kalite
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'PNG (Kayıpsız)', format: 'image/png' },
                { label: 'JPEG (Hafif)', format: 'image/jpeg' },
                { label: 'WebP (Modern)', format: 'image/webp' },
              ].map((item) => (
                <button
                  key={item.format}
                  onClick={() =>
                    setConfig((prev) => ({
                      ...prev,
                      exportFormat: item.format as SingleResizerConfig['exportFormat'],
                    }))
                  }
                  className={`py-2 px-2.5 rounded-xl border text-center transition-all ${
                    config.exportFormat === item.format
                      ? 'border-rose-500 bg-rose-500/15 text-white font-medium ring-1 ring-rose-500/30'
                      : 'border-neutral-800 bg-neutral-950/60 text-neutral-400 hover:text-white'
                  }`}
                >
                  <span className="text-xs font-bold block">{item.label}</span>
                </button>
              ))}
            </div>

            {config.exportFormat !== 'image/png' && (
              <div className="space-y-1 pt-1">
                <div className="flex items-center justify-between text-xs text-neutral-400">
                  <span>Sıkıştırma Kalitesi</span>
                  <span className="font-mono text-white">
                    {Math.round(config.exportQuality * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.4"
                  max="1.0"
                  step="0.05"
                  value={config.exportQuality}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, exportQuality: parseFloat(e.target.value) }))
                  }
                  className="w-full accent-rose-500 cursor-pointer"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Arka Plan Silme Modalı */}
      <BackgroundRemoverModal
        isOpen={isBgRemoverOpen}
        onClose={() => setIsBgRemoverOpen(false)}
        imageSrc={imageSrc}
        onApply={(newSrc) => {
          setImageSrc(newSrc);
          onUpdateMainImage(newSrc);
          showToast('Arka plan temizlendi ve uygulandı!');
        }}
        title="Fotoğrafın Arka Planını Sil"
      />
    </div>
  );
};
