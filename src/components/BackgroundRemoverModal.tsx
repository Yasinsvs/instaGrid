import React, { useState, useEffect, useRef } from 'react';
import {
  Wand2,
  Eraser,
  Pipette,
  Check,
  RotateCcw,
  X,
  Sliders,
  Eye,
  Download,
  Sparkles,
  Info,
  ShieldCheck,
} from 'lucide-react';
import {
  removeBackground,
  sampleImageColor,
  BgRemovalOptions,
} from '../utils/backgroundRemover';

interface BackgroundRemoverModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageSrc: string;
  onApply: (processedImageSrc: string) => void;
  title?: string;
}

export const BackgroundRemoverModal: React.FC<BackgroundRemoverModalProps> = ({
  isOpen,
  onClose,
  imageSrc,
  onApply,
  title = 'Fotoğraf Arka Planını Sil',
}) => {
  const [processedSrc, setProcessedSrc] = useState<string>(imageSrc);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [mode, setMode] = useState<'auto' | 'point' | 'color'>('auto');
  const [tolerance, setTolerance] = useState<number>(36);
  const [feather, setFeather] = useState<number>(2);
  const [floodFill, setFloodFill] = useState<boolean>(true);
  const [sampledColor, setSampledColor] = useState<{ r: number; g: number; b: number; hex: string } | null>(null);
  const [showOriginal, setShowOriginal] = useState<boolean>(false);

  const imageContainerRef = useRef<HTMLDivElement>(null);

  // Re-run background removal when parameters change
  useEffect(() => {
    if (!isOpen || !imageSrc) return;

    let isCancelled = false;
    const runRemoval = async () => {
      try {
        setIsProcessing(true);
        const options: BgRemovalOptions = {
          mode: mode === 'point' && sampledColor ? 'color' : mode,
          targetColor: sampledColor ? { r: sampledColor.r, g: sampledColor.g, b: sampledColor.b } : undefined,
          tolerance,
          feather,
          floodFillFromEdges: floodFill,
        };

        const result = await removeBackground(imageSrc, options);
        if (!isCancelled) {
          setProcessedSrc(result);
        }
      } catch (err) {
        console.error('Arka plan silme hatası:', err);
      } finally {
        if (!isCancelled) {
          setIsProcessing(false);
        }
      }
    };

    const debounceTimer = setTimeout(runRemoval, 120);
    return () => {
      isCancelled = true;
      clearTimeout(debounceTimer);
    };
  }, [isOpen, imageSrc, mode, tolerance, feather, floodFill, sampledColor]);

  if (!isOpen) return null;

  // Handle clicking on image to sample color
  const handleImageClick = async (e: React.MouseEvent<HTMLDivElement>) => {
    if (mode !== 'point' && mode !== 'color') return;
    if (!imageContainerRef.current) return;

    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    try {
      const color = await sampleImageColor(imageSrc, x, y);
      setSampledColor(color);
      setMode('color');
    } catch (err) {
      console.warn('Renk örnekleme hatası:', err);
    }
  };

  const handleDownloadTransparent = () => {
    const link = document.createElement('a');
    link.href = processedSrc;
    link.download = `arka_plansiz_gorsel_${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-4xl bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-800 bg-neutral-950/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-rose-500/20 to-amber-500/20 border border-rose-500/30 text-rose-400">
              <Eraser className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>{title}</span>
                {isProcessing && (
                  <span className="text-[10px] text-amber-400 font-mono animate-pulse">
                    İşleniyor...
                  </span>
                )}
              </h3>
              <p className="text-xs text-neutral-400">
                Görselin arka planını tek tıkla şeffaflaştırın, kenarları yumuşatın
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Main Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Canvas Preview Area */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center">
            {/* Checkerboard transparency container */}
            <div
              ref={imageContainerRef}
              onClick={handleImageClick}
              className={`relative w-full max-w-md aspect-square rounded-2xl overflow-hidden border-2 border-neutral-800 shadow-2xl flex items-center justify-center select-none ${
                mode === 'point' ? 'cursor-crosshair ring-2 ring-rose-500/50' : 'cursor-default'
              }`}
              style={{
                backgroundImage: `
                  linear-gradient(45deg, #1e1e1e 25%, transparent 25%),
                  linear-gradient(-45deg, #1e1e1e 25%, transparent 25%),
                  linear-gradient(45deg, transparent 75%, #1e1e1e 75%),
                  linear-gradient(-45deg, transparent 75%, #1e1e1e 75%)
                `,
                backgroundSize: '20px 20px',
                backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
                backgroundColor: '#121212',
              }}
            >
              {/* Image element */}
              <img
                src={showOriginal ? imageSrc : processedSrc}
                alt="Önizleme"
                className="w-full h-full object-contain pointer-events-none transition-opacity duration-150"
              />

              {/* Damlalık İpucu Overlay */}
              {mode === 'point' && (
                <div className="absolute top-3 inset-x-3 bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-rose-500/40 text-rose-300 text-xs flex items-center justify-center gap-2 pointer-events-none">
                  <Pipette className="h-4 w-4 animate-bounce" />
                  <span>Silmek istediğiniz arka plan rengine tıklayın</span>
                </div>
              )}

              {/* Karşılaştırma Rozeti */}
              {showOriginal && (
                <div className="absolute top-3 left-3 bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow pointer-events-none">
                  ORİJİNAL
                </div>
              )}
            </div>

            {/* Quick Preview Toggles */}
            <div className="mt-3 flex items-center gap-2 text-xs">
              <button
                onMouseDown={() => setShowOriginal(true)}
                onMouseUp={() => setShowOriginal(false)}
                onTouchStart={() => setShowOriginal(true)}
                onTouchEnd={() => setShowOriginal(false)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-colors"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Basılı Tut: Orijinali Gör</span>
              </button>

              <button
                onClick={handleDownloadTransparent}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Şeffaf PNG İndir</span>
              </button>
            </div>
          </div>

          {/* Right Controls Panel */}
          <div className="lg:col-span-5 space-y-4 bg-neutral-950/60 p-5 rounded-2xl border border-neutral-800 text-xs">
            {/* Silme Modu Seçimi */}
            <div>
              <label className="font-semibold uppercase tracking-wider text-neutral-400 block mb-2">
                Silme Yöntemi
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setMode('auto');
                    setSampledColor(null);
                  }}
                  className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2 ${
                    mode === 'auto'
                      ? 'border-rose-500 bg-rose-500/15 text-white font-bold ring-1 ring-rose-500/30'
                      : 'border-neutral-800 bg-neutral-900 text-neutral-400 hover:text-white'
                  }`}
                >
                  <Wand2 className="h-4 w-4 text-rose-400 shrink-0" />
                  <div>
                    <span className="block font-bold">Akıllı Otomatik</span>
                    <span className="text-[10px] text-neutral-400">Köşeleri analiz eder</span>
                  </div>
                </button>

                <button
                  onClick={() => setMode('point')}
                  className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2 ${
                    mode === 'point' || mode === 'color'
                      ? 'border-rose-500 bg-rose-500/15 text-white font-bold ring-1 ring-rose-500/30'
                      : 'border-neutral-800 bg-neutral-900 text-neutral-400 hover:text-white'
                  }`}
                >
                  <Pipette className="h-4 w-4 text-amber-400 shrink-0" />
                  <div>
                    <span className="block font-bold">Renk Seç / Damlalık</span>
                    <span className="text-[10px] text-neutral-400">Tıklanan rengi siler</span>
                  </div>
                </button>
              </div>

              {sampledColor && (
                <div className="mt-2 p-2 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-5 h-5 rounded-full border border-white/30"
                      style={{ backgroundColor: sampledColor.hex }}
                    />
                    <span className="font-mono text-neutral-300">{sampledColor.hex}</span>
                    <span className="text-neutral-500 text-[10px]">seçildi</span>
                  </div>
                  <button
                    onClick={() => {
                      setSampledColor(null);
                      setMode('auto');
                    }}
                    className="text-[10px] text-rose-400 hover:underline"
                  >
                    Sıfırla
                  </button>
                </div>
              )}
            </div>

            {/* Tolerans / Hassasiyet Ayarı */}
            <div className="space-y-1.5 p-3 rounded-xl bg-neutral-900/60 border border-neutral-800">
              <div className="flex items-center justify-between text-neutral-300">
                <span className="font-semibold flex items-center gap-1.5">
                  <Sliders className="h-3.5 w-3.5 text-rose-400" />
                  <span>Silme Hassasiyeti (Tolerans)</span>
                </span>
                <span className="font-mono text-white font-bold">{tolerance}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="85"
                value={tolerance}
                onChange={(e) => setTolerance(parseInt(e.target.value))}
                className="w-full accent-rose-500 h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-neutral-500">
                <span>Düşük (Sadece Tam Eşleşme)</span>
                <span>Yüksek (Geniş Tonlar)</span>
              </div>
            </div>

            {/* Kenar Yumuşatma (Feathering) */}
            <div className="space-y-1.5 p-3 rounded-xl bg-neutral-900/60 border border-neutral-800">
              <div className="flex items-center justify-between text-neutral-300">
                <span className="font-semibold flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                  <span>Kenar Yumuşatma (Feather)</span>
                </span>
                <span className="font-mono text-white font-bold">{feather} px</span>
              </div>
              <input
                type="range"
                min="0"
                max="5"
                value={feather}
                onChange={(e) => setFeather(parseInt(e.target.value))}
                className="w-full accent-rose-500 h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
              />
              <p className="text-[10px] text-neutral-400">
                Saç ve vücut hatlarının sert veya pikselli görünmesini engeller
              </p>
            </div>

            {/* İç Giysileri Koruma (Edge Flood Fill) */}
            <div className="p-3 rounded-xl bg-neutral-900/60 border border-neutral-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                <div>
                  <span className="font-semibold text-neutral-200 block">
                    İç Renkleri Koru (Akıllı Sınır)
                  </span>
                  <span className="text-[10px] text-neutral-400">
                    Kişinin beyaz tişörtü veya gözleri silinmez
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={floodFill}
                onChange={(e) => setFloodFill(e.target.checked)}
                className="w-4 h-4 accent-rose-500 rounded cursor-pointer"
              />
            </div>

            {/* Bilgi Kutusu */}
            <div className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-800 flex items-start gap-2 text-[11px] text-neutral-400">
              <Info className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
              <span>
                "Uygula" butonuna bastığınızda şeffaf görsel doğrudan profil çerçevenize aktarılır.
              </span>
            </div>

            {/* Sıfırla Butonu */}
            <button
              onClick={() => {
                setTolerance(36);
                setFeather(2);
                setFloodFill(true);
                setMode('auto');
                setSampledColor(null);
                setProcessedSrc(imageSrc);
              }}
              className="w-full py-2 bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white rounded-lg transition-colors flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Ayarları Sıfırla</span>
            </button>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-5 py-4 border-t border-neutral-800 bg-neutral-950/70">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white text-xs font-semibold transition-colors"
          >
            Vazgeç
          </button>

          <button
            onClick={() => {
              onApply(processedSrc);
              onClose();
            }}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:opacity-95 text-white text-xs font-bold shadow-lg transition-all"
          >
            <Check className="h-4 w-4" />
            <span>Şeffaf Görseli Uygula</span>
          </button>
        </div>
      </div>
    </div>
  );
};
