import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Maximize,
  Eye,
  EyeOff,
  Hash,
  Move,
  Layers,
  Sparkles,
  ShieldAlert,
} from 'lucide-react';
import { GridConfig, SlicedTile } from '../types/grid';
import { getUploadOrder } from '../utils/slicer';

interface EditorCanvasProps {
  imageSrc: string;
  config: GridConfig;
  onChangeConfig: (updater: Partial<GridConfig>) => void;
  onTileClick?: (tileInfo: { row: number; col: number; uploadOrder: number }) => void;
  onOpenAntiCropGuide?: () => void;
  onSwitchToSquare?: () => void;
}

export const EditorCanvas: React.FC<EditorCanvasProps> = ({
  imageSrc,
  config,
  onChangeConfig,
  onTileClick,
  onOpenAntiCropGuide,
  onSwitchToSquare,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [showNumbers, setShowNumbers] = useState(true);
  const [showGuides, setShowGuides] = useState(true);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  // Total canvas dimensions
  const totalWidth = config.cols * config.tileWidth;
  const totalHeight = config.rows * config.tileHeight;

  // Track natural image dimensions
  useEffect(() => {
    const img = new Image();
    img.src = imageSrc;
    img.onload = () => {
      setNaturalSize({ width: img.naturalWidth, height: img.naturalHeight });
      setImageLoaded(true);
    };
  }, [imageSrc]);

  // Handle Drag / Pan
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;

      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();

      // Convert pixel delta to percentage offset
      const deltaPercentX = (dx / rect.width) * 100;
      const deltaPercentY = (dy / rect.height) * 100;

      onChangeConfig({
        panX: Math.max(-100, Math.min(100, config.panX + deltaPercentX)),
        panY: Math.max(-100, Math.min(100, config.panY + deltaPercentY)),
      });

      setDragStart({ x: e.clientX, y: e.clientY });
    },
    [isDragging, dragStart, config.panX, config.panY, onChangeConfig]
  );

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Wheel zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomDelta = e.deltaY < 0 ? 0.05 : -0.05;
    const newZoom = Math.max(0.5, Math.min(3, config.zoom + zoomDelta));
    onChangeConfig({ zoom: parseFloat(newZoom.toFixed(2)) });
  };

  return (
    <div className="relative flex flex-col h-full select-none bg-neutral-950">
      {/* Top Canvas Bar with Toggles & Info */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-neutral-900/60 border-b border-neutral-800 text-xs">
        <div className="flex items-center gap-2 text-neutral-400">
          <Layers className="h-4 w-4 text-rose-400" />
          <span className="font-semibold text-white">
            {config.cols} Sütun × {config.rows} Satır
          </span>
          <span className="text-neutral-600">|</span>
          <span className="font-mono text-neutral-300">
            {totalWidth} × {totalHeight} px
          </span>
          <span className="text-neutral-600">|</span>
          <span className="text-neutral-300 font-mono">
            {config.tileWidth}×{config.tileHeight} px / post
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Safe Zone Toggle */}
          <button
            onClick={() => onChangeConfig({ showSafeZone: !config.showSafeZone })}
            className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs transition-colors ${
              config.showSafeZone
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'bg-neutral-800 text-neutral-400 hover:text-white'
            }`}
            title="Kare Kırpma Güvenli Alanını Göster / Gizle"
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>1:1 Güvenli Alan</span>
          </button>

          {/* Numbers Toggle */}
          <button
            onClick={() => setShowNumbers(!showNumbers)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs transition-colors ${
              showNumbers
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                : 'bg-neutral-800 text-neutral-400 hover:text-white'
            }`}
            title="Yükleme Numaralarını Göster / Gizle"
          >
            <Hash className="h-3.5 w-3.5" />
            <span>Sıra Noları</span>
          </button>

          {/* Guides Toggle */}
          <button
            onClick={() => setShowGuides(!showGuides)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs transition-colors ${
              showGuides
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                : 'bg-neutral-800 text-neutral-400 hover:text-white'
            }`}
            title="Izgara Kesim Çizgilerini Göster / Gizle"
          >
            {showGuides ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>Kesim Çizgileri</span>
          </button>
        </div>
      </div>

      {/* Anti-Crop Status Bar */}
      {config.tileWidth === 1080 && config.tileHeight === 1080 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-emerald-950/30 border-b border-emerald-500/30 text-xs">
          <div className="flex items-center gap-2 text-emerald-300">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400" />
            <span className="font-semibold">Instagram Profilinde Sıfır Kırpılma Garantisi:</span>
            <span className="text-emerald-200/80">
              Parçalar 1080×1080 kare olduğu için Instagram profil ızgarasında tek bir piksel bile kırpılmaz.
            </span>
          </div>
          <button
            onClick={onOpenAntiCropGuide}
            className="text-[11px] text-emerald-300 hover:text-white underline font-medium ml-auto"
          >
            Kırpılma Rehberi
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-amber-950/40 border-b border-amber-500/30 text-xs">
          <div className="flex items-center gap-2 text-amber-300">
            <span className="text-sm">⚠️</span>
            <span className="font-semibold">Instagram Kırpma Uyarısı:</span>
            <span className="text-amber-200/90">
              Instagram'da (+) ile yüklerken sol alttaki <strong>&lt; &gt; (Genişlet)</strong> butonuna basmazsanız fotoğraf otomatik kırpılır!
            </span>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            {onSwitchToSquare && (
              <button
                onClick={onSwitchToSquare}
                className="px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 text-[11px] font-semibold transition-colors"
              >
                1080×1080 Kareye Geç (Sıfır Kırpılma)
              </button>
            )}
            <button
              onClick={onOpenAntiCropGuide}
              className="px-2.5 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-white text-[11px] font-medium transition-colors"
            >
              Nasıl Yüklenir?
            </button>
          </div>
        </div>
      )}
      <div
        className="flex-1 flex items-center justify-center p-4 md:p-8 overflow-hidden relative"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Aspect Ratio Box Container */}
        <div
          ref={containerRef}
          onMouseDown={handleMouseDown}
          onWheel={handleWheel}
          style={{
            aspectRatio: `${totalWidth} / ${totalHeight}`,
            maxHeight: 'calc(100vh - 240px)',
            maxWidth: '100%',
          }}
          className={`relative shadow-2xl rounded-sm overflow-hidden border border-neutral-700/80 cursor-grab ${
            isDragging ? 'cursor-grabbing ring-2 ring-rose-500/60' : ''
          }`}
        >
          {/* Background fill */}
          {config.backgroundType === 'blur' ? (
            <div
              className="absolute inset-0 bg-cover bg-center filter blur-xl scale-110 opacity-70"
              style={{ backgroundImage: `url(${imageSrc})` }}
            />
          ) : (
            <div
              className="absolute inset-0"
              style={{ backgroundColor: config.backgroundColor }}
            />
          )}

          {/* Interactive Transformable Image */}
          <div
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
            style={{
              transform: `translate(${config.panX}%, ${config.panY}%) scale(${config.zoom})`,
              transition: isDragging ? 'none' : 'transform 0.1s ease-out',
            }}
          >
            <img
              src={imageSrc}
              alt="Izgara Afiş Kaynağı"
              className={`max-w-none transition-transform duration-75 ${
                config.fitMode === 'cover' ? 'w-full h-full object-cover' : 'w-full h-full object-contain'
              }`}
              style={{
                transform: `rotate(${config.rotation}deg) scaleX(${config.flipH ? -1 : 1}) scaleY(${
                  config.flipV ? -1 : 1
                })`,
              }}
            />
          </div>

          {/* Grid Cut Overlay Lines */}
          {showGuides && (
            <div
              className="absolute inset-0 grid pointer-events-none"
              style={{
                gridTemplateColumns: `repeat(${config.cols}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${config.rows}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: config.rows }).map((_, r) =>
                Array.from({ length: config.cols }).map((_, c) => {
                  const uploadOrder = getUploadOrder(r, c, config);
                  const isPortrait = config.tileHeight > config.tileWidth;

                  return (
                    <div
                      key={`${r}-${c}`}
                      className="border border-white/30 backdrop-blur-[0.5px] relative group pointer-events-auto cursor-pointer hover:bg-rose-500/10 transition-colors"
                      onClick={() => onTileClick?.({ row: r, col: c, uploadOrder })}
                      title={`${uploadOrder}. Gönderi (Tıkla ve İncele)`}
                    >
                      {/* Safe Zone Box (1:1 Center crop guide in vertical mode) */}
                      {config.showSafeZone && isPortrait && (
                        <div
                          className="absolute inset-x-0 border-y border-dashed border-amber-400/60 bg-amber-400/5 pointer-events-none flex items-center justify-center"
                          style={{
                            top: `${((config.tileHeight - config.tileWidth) / 2 / config.tileHeight) * 100}%`,
                            bottom: `${((config.tileHeight - config.tileWidth) / 2 / config.tileHeight) * 100}%`,
                          }}
                        >
                          <span className="text-[9px] font-mono text-amber-300 bg-black/60 px-1 py-0.5 rounded opacity-60 group-hover:opacity-100 transition-opacity">
                            1:1 Kare Kırpma Alanı
                          </span>
                        </div>
                      )}

                      {/* Upload Order Badge */}
                      {showNumbers && (
                        <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/75 backdrop-blur-md text-white font-mono text-[11px] font-bold px-2 py-0.5 rounded shadow border border-white/20">
                          <span className="text-rose-400">#{uploadOrder}</span>
                          <span className="text-[9px] text-neutral-300 font-normal">Gönderi</span>
                        </div>
                      )}

                      {/* Tile resolution tag on hover */}
                      <div className="absolute bottom-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 text-[10px] font-mono text-neutral-300 px-1.5 py-0.5 rounded">
                        {config.tileWidth}×{config.tileHeight}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Floating Zoom & Pan Guidance Tag */}
        <div className="absolute bottom-4 left-6 flex items-center gap-3 bg-neutral-900/80 backdrop-blur-md border border-neutral-800 text-[11px] text-neutral-400 px-3 py-1.5 rounded-full shadow-lg pointer-events-none">
          <span className="flex items-center gap-1 text-neutral-300">
            <Move className="h-3 w-3 text-rose-400" /> Sürükleyerek Konumlandır
          </span>
          <span className="text-neutral-600">·</span>
          <span>Yakınlaştırma: {Math.round(config.zoom * 100)}%</span>
        </div>
      </div>
    </div>
  );
};
