import React, { useState } from 'react';
import {
  Grid,
  Bookmark,
  Share2,
  Heart,
  MessageCircle,
  Send,
  MoreHorizontal,
  CheckCircle2,
  Sparkles,
  Download,
  Info,
  Smartphone,
  Eye,
  Layers,
} from 'lucide-react';
import { GridConfig, SlicedTile, HighlightItem, ColorCount } from '../types/grid';
import { getRingCssBackground, DEFAULT_5_COLORS } from '../utils/profileSlicer';

interface InstagramMockupProps {
  tiles: SlicedTile[];
  config: GridConfig;
  profilePictureSrc?: string;
  profileRingColors?: string[];
  profileRingColorCount?: ColorCount;
  profileRingMode?: 'sharp' | 'smooth';
  highlights?: HighlightItem[];
  highlightRingColors?: string[];
  highlightRingColorCount?: ColorCount;
  highlightRingMode?: 'sharp' | 'smooth';
  highlightRingEnabled?: boolean;
  onTileClick: (tile: SlicedTile) => void;
  onDownloadTile: (tile: SlicedTile) => void;
  onNavigateToStudio?: () => void;
}

export const InstagramMockup: React.FC<InstagramMockupProps> = ({
  tiles,
  config,
  profilePictureSrc,
  profileRingColors,
  profileRingColorCount = 5,
  profileRingMode = 'sharp',
  highlights = [],
  highlightRingColors,
  highlightRingColorCount = 5,
  highlightRingMode = 'sharp',
  highlightRingEnabled = true,
  onTileClick,
  onDownloadTile,
  onNavigateToStudio,
}) => {
  const [gapMode, setGapMode] = useState<'realistic' | 'seamless'>('realistic');
  const [showNumbers, setShowNumbers] = useState(true);
  const [feedLayout, setFeedLayout] = useState<'vertical-4-5' | 'square-1-1'>('vertical-4-5');
  const [activeTab, setActiveTab] = useState<'grid' | 'reels' | 'tagged'>('grid');

  // Sort tiles for profile display:
  // Top row is row 0: [c0, c1, c2]
  // Row 1: [c0, c1, c2]
  // ...
  // Row N-1: [c0, c1, c2]
  const sortedForFeed = [...tiles].sort((a, b) => {
    if (a.row !== b.row) return a.row - b.row;
    return a.col - b.col;
  });

  return (
    <div className="flex flex-col items-center justify-center p-4 md:p-8 bg-neutral-950 min-h-full">
      {/* Controls Bar */}
      <div className="w-full max-w-md mb-4 flex flex-wrap items-center justify-between gap-2 p-2.5 bg-neutral-900 rounded-xl border border-neutral-800 text-xs">
        {/* Profile Grid Aspect Mode */}
        <div className="flex items-center gap-1">
          <span className="text-neutral-400 font-medium">Profil Düzeni:</span>
          <button
            onClick={() => setFeedLayout('vertical-4-5')}
            className={`px-2 py-1 rounded-md transition-all font-medium ${
              feedLayout === 'vertical-4-5'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Yeni Dikey (4:5)
          </button>
          <button
            onClick={() => setFeedLayout('square-1-1')}
            className={`px-2 py-1 rounded-md transition-all font-medium ${
              feedLayout === 'square-1-1'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Klasik Kare (1:1)
          </button>
        </div>

        {/* Gap Mode & Numbers */}
        <div className="flex items-center gap-1.5 ml-auto">
          <button
            onClick={() => setGapMode(gapMode === 'realistic' ? 'seamless' : 'realistic')}
            className="px-2 py-1 rounded-md bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs transition-colors"
          >
            {gapMode === 'realistic' ? '2px Çizgi' : '0px Bitişik'}
          </button>

          <button
            onClick={() => setShowNumbers(!showNumbers)}
            className={`px-2 py-1 rounded-md border text-xs transition-colors ${
              showNumbers
                ? 'border-rose-500 bg-rose-500/20 text-rose-300 font-medium'
                : 'border-neutral-700 bg-neutral-800 text-neutral-400 hover:text-white'
            }`}
          >
            #{showNumbers ? 'Nolar Açık' : 'Kapalı'}
          </button>
        </div>
      </div>

      {/* Realistic Mobile Device Container */}
      <div className="w-full max-w-sm rounded-[38px] border-4 border-neutral-800 bg-black shadow-2xl overflow-hidden text-neutral-100 ring-1 ring-neutral-700/50">
        {/* Mobile Status Bar */}
        <div className="flex items-center justify-between px-6 pt-3 pb-1 text-[11px] font-semibold text-neutral-300">
          <span>9:41</span>
          <div className="h-4 w-24 bg-neutral-900 rounded-full mx-auto" />
          <div className="flex items-center gap-1.5">
            <span className="text-[10px]">5G</span>
            <div className="w-5 h-2.5 border border-neutral-400 rounded-sm p-0.5 flex items-center">
              <div className="w-full h-full bg-neutral-300 rounded-[1px]" />
            </div>
          </div>
        </div>

        {/* Instagram Header */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-neutral-900">
          <div className="flex items-center gap-1.5 font-bold text-sm">
            <span>mozaik_afis_studyo</span>
            <CheckCircle2 className="h-3.5 w-3.5 text-sky-400 fill-sky-400" />
          </div>
          <div className="flex items-center gap-4 text-neutral-300">
            <Heart className="h-5 w-5" />
            <MessageCircle className="h-5 w-5" />
          </div>
        </div>

        {/* Profile Info Section */}
        <div className="px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            {/* Story Avatar with 5-Color Gradient Ring */}
            <div
              onClick={onNavigateToStudio}
              title="Profil Fotoğrafını Düzenle"
              className="p-[3.5px] rounded-full cursor-pointer hover:scale-105 transition-transform shrink-0 shadow-lg"
              style={{
                background: getRingCssBackground(
                  (profileRingColors || DEFAULT_5_COLORS).slice(0, profileRingColorCount),
                  profileRingMode
                ),
              }}
            >
              <div className="p-0.5 bg-black rounded-full overflow-hidden">
                <img
                  src={
                    profilePictureSrc ||
                    tiles[0]?.dataUrl ||
                    '/src/assets/images/sample_editorial_fashion_1794115782836.jpg'
                  }
                  alt="Profil Resmi"
                  className="w-16 h-16 rounded-full object-cover"
                />
              </div>
            </div>

            {/* Profile Counts */}
            <div className="flex flex-1 justify-around text-center">
              <div>
                <div className="font-bold text-sm font-mono">{tiles.length}</div>
                <div className="text-[10px] text-neutral-400">Gönderi</div>
              </div>
              <div>
                <div className="font-bold text-sm font-mono">14.8 B</div>
                <div className="text-[10px] text-neutral-400">Takipçi</div>
              </div>
              <div>
                <div className="font-bold text-sm font-mono">342</div>
                <div className="text-[10px] text-neutral-400">Takip</div>
              </div>
            </div>
          </div>

          {/* Bio text */}
          <div className="mt-2 text-xs leading-tight">
            <p className="font-semibold text-white">Dev Afiş & Mozaik Stüdyosu ⚡</p>
            <p className="text-neutral-400 text-[11px]">Sanatçı & Görsel Tasarım</p>
            <p className="text-neutral-200 mt-0.5">
              {config.tileWidth}×{config.tileHeight} px parçalara bölünmüş kesintisiz Instagram afişi! 🎨
            </p>
          </div>

          {/* Profile Action Buttons */}
          <div className="grid grid-cols-2 gap-1.5 mt-3">
            <button
              onClick={onNavigateToStudio}
              className="py-1.5 rounded-lg bg-neutral-900 text-xs font-semibold hover:bg-neutral-800 transition-colors text-rose-300"
            >
              Profili Düzenle
            </button>
            <button
              onClick={onNavigateToStudio}
              className="py-1.5 rounded-lg bg-neutral-900 text-xs font-semibold hover:bg-neutral-800 transition-colors"
            >
              Öne Çıkarılanları Düzenle
            </button>
          </div>

          {/* Dynamic Story Highlights with 3-Color Ring */}
          <div className="flex items-center gap-3 mt-3 overflow-x-auto pb-1 text-[10px] text-neutral-300">
            {(highlights.length > 0
              ? highlights
              : ([
                  { id: '1', title: 'Afişler', iconName: 'Sparkles', bgColor: '#171717', iconColor: '#fff', bgType: 'solid', gradientTo: '#000' },
                  { id: '2', title: 'Ölçüler', iconName: 'Sparkles', bgColor: '#171717', iconColor: '#fff', bgType: 'solid', gradientTo: '#000' },
                  { id: '3', title: 'Rehber', iconName: 'Sparkles', bgColor: '#171717', iconColor: '#fff', bgType: 'solid', gradientTo: '#000' },
                  { id: '4', title: 'Projeler', iconName: 'Sparkles', bgColor: '#171717', iconColor: '#fff', bgType: 'solid', gradientTo: '#000' },
                ] as HighlightItem[])
            ).map((story) => (
              <div
                key={story.id}
                onClick={onNavigateToStudio}
                className="flex flex-col items-center gap-1 shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
              >
                <div
                  className="w-13 h-13 rounded-full flex items-center justify-center p-[2.5px] overflow-hidden transition-transform hover:scale-105 shadow-md"
                  style={{
                    background:
                      highlightRingEnabled !== false
                        ? getRingCssBackground(
                            (story.ringColors || highlightRingColors || DEFAULT_5_COLORS).slice(
                              0,
                              story.ringColorCount || highlightRingColorCount || 5
                            ),
                            story.ringGradientMode || highlightRingMode
                          )
                        : 'rgba(255, 255, 255, 0.15)',
                  }}
                >
                  <div className="w-full h-full rounded-full bg-black flex items-center justify-center p-0.5 overflow-hidden">
                    {story.customImageSrc ? (
                      <img
                        src={story.customImageSrc}
                        alt={story.title}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <div
                        className="w-full h-full rounded-full flex items-center justify-center font-bold text-xs"
                        style={{
                          background:
                            story.bgType === 'gradient'
                              ? `linear-gradient(to bottom, ${story.bgColor}, ${story.gradientTo})`
                              : story.bgColor,
                          color: story.iconColor,
                        }}
                      >
                        {story.title.substring(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                </div>
                <span className="truncate max-w-[55px] text-center font-medium">{story.title}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Profile Feed Tab Bar */}
        <div className="flex border-t border-neutral-900 text-neutral-400">
          <button
            onClick={() => setActiveTab('grid')}
            className={`flex-1 py-2.5 flex items-center justify-center transition-colors ${
              activeTab === 'grid' ? 'border-b-2 border-white text-white' : ''
            }`}
          >
            <Grid className="h-4 w-4" />
          </button>
          <button
            onClick={() => setActiveTab('reels')}
            className={`flex-1 py-2.5 flex items-center justify-center transition-colors ${
              activeTab === 'reels' ? 'border-b-2 border-white text-white' : ''
            }`}
          >
            <Sparkles className="h-4 w-4" />
          </button>
          <button
            onClick={() => setActiveTab('tagged')}
            className={`flex-1 py-2.5 flex items-center justify-center transition-colors ${
              activeTab === 'tagged' ? 'border-b-2 border-white text-white' : ''
            }`}
          >
            <Bookmark className="h-4 w-4" />
          </button>
        </div>

        {/* Sliced Feed Mosaic Grid */}
        <div
          className={`grid ${gapMode === 'realistic' ? 'gap-[2px] bg-neutral-900' : 'gap-0 bg-black'}`}
          style={{
            gridTemplateColumns: `repeat(${config.cols}, minmax(0, 1fr))`,
          }}
        >
          {sortedForFeed.map((tile) => (
            <div
              key={tile.id}
              onClick={() => onTileClick(tile)}
              className="relative group cursor-pointer overflow-hidden bg-neutral-950"
              style={{
                aspectRatio:
                  feedLayout === 'square-1-1'
                    ? '1 / 1'
                    : `${config.tileWidth} / ${config.tileHeight}`,
              }}
            >
              <img
                src={tile.dataUrl}
                alt={tile.fileName}
                className="w-full h-full object-cover"
              />

              {/* Upload Order Sequence Badge */}
              {showNumbers && (
                <div className="absolute top-1.5 left-1.5 bg-black/80 backdrop-blur-sm text-white font-mono text-[10px] font-bold px-1.5 py-0.5 rounded shadow flex items-center gap-1 border border-white/20">
                  <span className="text-rose-400 font-extrabold">#{tile.uploadOrder}</span>
                </div>
              )}

              {/* Hover Overlay with Quick Download & Details */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 p-2">
                <span className="text-[11px] font-bold text-white">
                  {tile.uploadOrder}. Gönderi
                </span>
                <span className="text-[10px] text-neutral-300 font-mono">
                  {config.tileWidth}×{config.tileHeight} px
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDownloadTile(tile);
                  }}
                  className="mt-1 flex items-center gap-1 px-2 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-medium shadow"
                >
                  <Download className="h-3 w-3" />
                  <span>İndir</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Mobile Bottom Home Bar */}
        <div className="h-6 flex items-center justify-center bg-black">
          <div className="w-28 h-1 bg-neutral-700 rounded-full" />
        </div>
      </div>

      {/* Helper notice below preview */}
      <div className="mt-4 max-w-sm text-center text-xs text-neutral-400 flex items-center gap-2">
        <Info className="h-4 w-4 text-rose-400 shrink-0" />
        <span>
          {feedLayout === 'vertical-4-5'
            ? "Yeni Dikey Profil Izgarası: Gönderiler tam 4:5 oranında kırpılmadan görünür."
            : "Klasik Kare Izgara: Gönderilerin ortadaki 1:1 kare kısmı profilde görünür."}
        </span>
      </div>
    </div>
  );
};
