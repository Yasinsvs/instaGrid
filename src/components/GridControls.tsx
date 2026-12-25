import React, { useState, useEffect } from 'react';
import {
  Grid3X3,
  Columns,
  RotateCw,
  FlipHorizontal,
  Maximize2,
  ZoomIn,
  Move,
  Layers,
  Sparkles,
  Sliders,
  Lock,
  Unlock,
  ShieldAlert,
  Info,
  Check,
  Smartphone,
  ExternalLink,
} from 'lucide-react';
import { GridConfig, AspectRatioPreset } from '../types/grid';

interface GridControlsProps {
  config: GridConfig;
  onChange: (updater: Partial<GridConfig>) => void;
  onResetPosition: () => void;
}

export const GridControls: React.FC<GridControlsProps> = ({
  config,
  onChange,
  onResetPosition,
}) => {
  const [showForumGuide, setShowForumGuide] = useState(false);
  const [customWidth, setCustomWidth] = useState(config.tileWidth);
  const [customHeight, setCustomHeight] = useState(config.tileHeight);
  const [presetCategory, setPresetCategory] = useState<'all' | 'instagram' | 'youtube' | 'ratios' | 'micro'>('all');

  // Sync state if config dimensions change externally
  useEffect(() => {
    setCustomWidth(config.tileWidth);
    setCustomHeight(config.tileHeight);
  }, [config.tileWidth, config.tileHeight]);

  const totalTiles = config.cols * config.rows;
  const totalWidth = config.cols * config.tileWidth;
  const totalHeight = config.rows * config.tileHeight;

  // Verified Aspect Ratio & Platform Presets
  const instagramPresets: {
    id: AspectRatioPreset;
    category: 'instagram' | 'youtube' | 'ratios' | 'micro';
    name: string;
    width: number;
    height: number;
    ratio: string;
    badge: string;
    desc: string;
    isRecommended?: boolean;
  }[] = [
    {
      id: 'portrait-4-5',
      category: 'instagram',
      name: 'Yeni Dikey Profil (4:5)',
      width: 1080,
      height: 1350,
      ratio: '4:5',
      badge: 'Güncel Standart',
      desc: "Instagram'ın yeni dikey profil ızgarası & akışta %25 daha geniş alan",
      isRecommended: true,
    },
    {
      id: 'portrait-retina-4-5',
      category: 'instagram',
      name: '2X Ultra HD Dikey (4:5)',
      width: 2160,
      height: 2700,
      ratio: '4:5',
      badge: 'Kristal Netlik',
      desc: 'Sıkıştırmayı önleyen çift çözünürlük (Retina HD)',
    },
    {
      id: 'square-1-1',
      category: 'instagram',
      name: 'Klasik Kare (1:1)',
      width: 1080,
      height: 1080,
      ratio: '1:1',
      badge: 'Geleneksel',
      desc: 'Eski tip klasik kare profil ızgaraları için',
    },
    {
      id: 'square-retina-1-1',
      category: 'instagram',
      name: '2X Ultra Kare (1:1)',
      width: 2160,
      height: 2160,
      ratio: '1:1',
      badge: '2X Kare',
      desc: '2160x2160 px yüksek yoğunluklu kare gönderi',
    },
    {
      id: 'story-reels-9-16',
      category: 'instagram',
      name: 'Reels / Hikaye (9:16)',
      width: 1080,
      height: 1920,
      ratio: '9:16',
      badge: 'Tam Boy Dikey',
      desc: 'Reels video kapakları ve tam boy hikaye ızgaraları',
    },
    {
      id: 'landscape-191-1',
      category: 'instagram',
      name: 'Sinematik Yatay (1.91:1)',
      width: 1080,
      height: 566,
      ratio: '1.91:1',
      badge: 'Manzara',
      desc: 'Geniş yatay panorama ve sinematik afişler',
    },
    // YouTube Banner & 16:9
    {
      id: 'youtube-banner-2560',
      category: 'youtube',
      name: 'YouTube Banner (TV / Standart)',
      width: 2560,
      height: 1440,
      ratio: '16:9',
      badge: 'Önerilen YT',
      desc: 'Resmi YouTube kanal kapağı ölçüsü (Güvenli alan: ortada 1546×423)',
      isRecommended: true,
    },
    {
      id: 'youtube-banner-2048',
      category: 'youtube',
      name: 'YouTube Banner (Minimum)',
      width: 2048,
      height: 1152,
      ratio: '16:9',
      badge: 'Min YT',
      desc: 'YouTube minimum kanal banner boyutu (Güvenli alan: 1235×338)',
    },
    {
      id: 'youtube-banner-safe',
      category: 'youtube',
      name: 'YouTube Banner (Mobil Güvenli Alan)',
      width: 1546,
      height: 423,
      ratio: '3.65:1',
      badge: 'Güvenli Alan',
      desc: 'Tüm cihazlarda (mobil, tablet, masaüstü, TV) kesin görünen merkez şerit',
    },
    {
      id: 'youtube-banner-desktop',
      category: 'youtube',
      name: 'YouTube Banner (Masaüstü Şeridi)',
      width: 2560,
      height: 423,
      ratio: '6.05:1',
      badge: 'Masaüstü',
      desc: 'Masaüstü ekranlarda görünen tam genişlik YouTube banner alanı',
    },
    {
      id: 'youtube-profile-800',
      category: 'youtube',
      name: 'YouTube Profil Resmi (1:1)',
      width: 800,
      height: 800,
      ratio: '1:1',
      badge: 'YT Profil',
      desc: 'Resmi YouTube kanal profil fotoğrafı ölçüsü (daire olarak görünür)',
    },
    {
      id: 'youtube-profile-98',
      category: 'youtube',
      name: 'YouTube Profil Mini / Min (1:1)',
      width: 98,
      height: 98,
      ratio: '1:1',
      badge: 'YT Mini',
      desc: 'YouTube minimum profil resmi ve yorum avatar gösterim boyutu',
    },
    {
      id: 'fhd-16-9',
      category: 'youtube',
      name: 'Full HD Geniş Ekran (16:9)',
      width: 1920,
      height: 1080,
      ratio: '16:9',
      badge: '1080p',
      desc: 'Standart 16:9 YouTube video, sunum ve masaüstü duvar kağıdı',
    },
    {
      id: 'hd-16-9',
      category: 'youtube',
      name: 'YouTube Thumbnail / HD (16:9)',
      width: 1280,
      height: 720,
      ratio: '16:9',
      badge: '720p',
      desc: 'Standart YouTube video küçük resmi ve 16:9 önizleme',
    },
    {
      id: 'landscape-16-9',
      category: 'youtube',
      name: 'Kompakt 16:9 Yatay',
      width: 1080,
      height: 608,
      ratio: '16:9',
      badge: '16:9',
      desc: 'Instagram ve sosyal akış uyumlu 16:9 yatay oran',
    },
    // Diğer Yaygın Oranlar
    {
      id: 'landscape-4-3',
      category: 'ratios',
      name: 'Klasik Yatay (4:3)',
      width: 1440,
      height: 1080,
      ratio: '4:3',
      badge: '4:3',
      desc: 'Tablet, sunum ve klasik fotoğraf makinesi yatay oranı',
    },
    {
      id: 'portrait-3-4',
      category: 'ratios',
      name: 'Klasik Dikey (3:4)',
      width: 1080,
      height: 1440,
      ratio: '3:4',
      badge: '3:4',
      desc: 'Dikey portre, poster ve dergi kapağı oranı',
    },
    {
      id: 'landscape-3-2',
      category: 'ratios',
      name: 'DSLR Fotoğraf Yatay (3:2)',
      width: 1620,
      height: 1080,
      ratio: '3:2',
      badge: '3:2',
      desc: 'Standart fotoğraf makinesi ve baskı yatay oranı',
    },
    {
      id: 'portrait-2-3',
      category: 'ratios',
      name: 'DSLR Fotoğraf Dikey (2:3)',
      width: 1080,
      height: 1620,
      ratio: '2:3',
      badge: '2:3',
      desc: 'Standart dikey fotoğraf ve Pinterest/afiş oranı',
    },
    {
      id: 'ultrawide-21-9',
      category: 'ratios',
      name: 'Ultra Geniş Sinematik (21:9)',
      width: 2560,
      height: 1097,
      ratio: '21:9',
      badge: '21:9',
      desc: 'Geniş ekran film ve panoramik başlık görseli',
    },
    // Düşük / Mikro Ölçekler
    {
      id: 'micro-120-1-1',
      category: 'micro',
      name: 'Mikro Kare (120×120)',
      width: 120,
      height: 120,
      ratio: '1:1',
      badge: '120×120 Mikro',
      desc: 'Mikro rozet, hafif test ve düşük çözünürlüklü kare ızgara',
    },
    {
      id: 'micro-120-150',
      category: 'micro',
      name: 'Mikro Dikey (120×150)',
      width: 120,
      height: 150,
      ratio: '4:5',
      badge: '120×150 Dikey',
      desc: 'Düşük ölçekli yeni 4:5 dikey profil formatı',
    },
    {
      id: 'compact-240-1-1',
      category: 'micro',
      name: 'Kompakt Önizleme (240×240)',
      width: 240,
      height: 240,
      ratio: '1:1',
      badge: '240×240',
      desc: 'Hafif dosya boyutu ve hızlı aktarım için kompakt kare',
    },
    {
      id: 'mobile-320-1-1',
      category: 'micro',
      name: 'Mobil Önizleme (320×320)',
      width: 320,
      height: 320,
      ratio: '1:1',
      badge: '320×320 Standart',
      desc: 'Instagram mobil web standart küçük önizleme boyutu',
    },
  ];

  const filteredPresets = instagramPresets.filter(
    (p) => presetCategory === 'all' || p.category === presetCategory
  );

  // Quick Grid Size Presets
  const feedPresets = [
    { cols: 1, rows: 1, label: '1×1 (1)', desc: 'Tek Fotoğraf' },
    { cols: 3, rows: 1, label: '3×1 (3)', desc: 'Yatay Banner' },
    { cols: 3, rows: 2, label: '3×2 (6)', desc: 'Orta Boy Afiş' },
    { cols: 3, rows: 3, label: '3×3 (9)', desc: 'Klasik Dev Afiş', star: true },
    { cols: 3, rows: 4, label: '3×4 (12)', desc: 'Yüksek Afiş' },
    { cols: 3, rows: 5, label: '3×5 (15)', desc: 'Geniş Seri' },
    { cols: 3, rows: 6, label: '3×6 (18)', desc: 'Maksimum Galeri' },
  ];

  const handleSelectPreset = (preset: typeof instagramPresets[0]) => {
    setCustomWidth(preset.width);
    setCustomHeight(preset.height);
    onChange({
      aspectRatioPreset: preset.id,
      tileWidth: preset.width,
      tileHeight: preset.height,
    });
  };

  const handleApplyCustomSize = (w: number, h: number) => {
    // Kaldırılan 300px sınırı: Artık 20px ile 4000/5000px arasındaki tüm düşük (120x120 vb.) ve yüksek ölçekler tam desteklenir
    const validW = Math.max(20, Math.min(4000, w || 120));
    const validH = Math.max(20, Math.min(5000, h || 120));
    setCustomWidth(validW);
    setCustomHeight(validH);
    onChange({
      aspectRatioPreset: 'custom',
      tileWidth: validW,
      tileHeight: validH,
    });
  };

  return (
    <div className="flex flex-col gap-6 p-5 text-sm text-neutral-200">
      {/* Forum & Instagram Update Notice Banner */}
      <div className="p-3.5 rounded-xl bg-gradient-to-r from-neutral-900 to-rose-950/30 border border-neutral-800 text-xs space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-semibold text-rose-300">
            <Sparkles className="h-4 w-4 text-rose-400" />
            <span>Instagram Güncel Izgara Değişimi</span>
          </div>
          <button
            onClick={() => setShowForumGuide(!showForumGuide)}
            className="text-[11px] text-rose-400 hover:text-rose-300 underline font-medium"
          >
            {showForumGuide ? 'Gizle' : 'Forum İpuçları'}
          </button>
        </div>
        <p className="text-[11px] text-neutral-300 leading-relaxed">
          Instagram profil ızgaralarını geleneksel 1:1 kareden <strong className="text-white">4:5 Dikey (1080×1350 px)</strong> formatına güncelliyor. 
          Afişlerinizi 1080×1350 px hazırlayarak hem yeni dikey profil düzeninde hem ana akışta kırpılmadan tam ekran sergileyebilirsiniz.
        </p>

        {showForumGuide && (
          <div className="mt-2.5 pt-2.5 border-t border-neutral-800 text-[11px] text-neutral-400 space-y-2 bg-black/40 p-2 rounded-lg">
            <p>
              💡 <strong className="text-neutral-200">Güvenli Alan (Safe Zone):</strong> Gönderi 4:5 (1080×1350) olsa da, eski cihazlardaki kare (1:1) görünümde önemli yazı ve yüzlerin ortadaki 1080×1080 alanında olması tavsiye edilir.
            </p>
            <p>
              🔍 <strong className="text-neutral-200">2X Retina Ölçü:</strong> 2160×2700 px seçtiğinizde Instagram'ın otomatik sıkıştırmasında detaylar maksimum keskinlikte kalır.
            </p>
          </div>
        )}
      </div>

      {/* 1. Mod Seçimi (Profil Akışı vs Carousel) */}
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2 block">
          Yayınlama Türü
        </label>
        <div className="grid grid-cols-2 gap-2 p-1 bg-neutral-900 rounded-lg border border-neutral-800">
          <button
            onClick={() => onChange({ mode: 'feed-grid', cols: 3, rows: Math.max(config.rows, 2) })}
            className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-medium transition-all ${
              config.mode === 'feed-grid'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Grid3X3 className="h-4 w-4" />
            <span>Profil Izgara Afişi</span>
          </button>
          <button
            onClick={() => onChange({ mode: 'carousel-panorama', rows: 1, cols: Math.max(config.cols, 3) })}
            className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-medium transition-all ${
              config.mode === 'carousel-panorama'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Columns className="h-4 w-4" />
            <span>Kaydırmalı Carousel</span>
          </button>
        </div>
      </div>

      {/* 2. Özel Kare & Matris Ayarlayıcı (Custom Columns & Rows) */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-neutral-400 block">
            Özel Kare & Matris Ayarı
          </label>
          <span className="text-[11px] font-mono text-rose-400 font-bold">
            {totalTiles} Parça ({config.cols}×{config.rows})
          </span>
        </div>

        {/* Quick Presets */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          {feedPresets.map((preset) => {
            const isSelected = config.cols === preset.cols && config.rows === preset.rows;
            return (
              <button
                key={preset.label}
                onClick={() => onChange({ cols: preset.cols, rows: preset.rows })}
                className={`flex flex-col items-center justify-center p-2 rounded-lg border text-center transition-all ${
                  isSelected
                    ? 'border-rose-500 bg-rose-500/15 text-white font-medium shadow-sm'
                    : 'border-neutral-800 bg-neutral-900/60 text-neutral-300 hover:bg-neutral-800 hover:border-neutral-700'
                }`}
              >
                <span className="text-xs font-semibold">{preset.label}</span>
                <span className="text-[10px] text-neutral-400 mt-0.5">{preset.desc}</span>
              </button>
            );
          })}
        </div>

        {/* Custom Columns & Rows Steppers */}
        <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-neutral-900/60 border border-neutral-800">
          {/* Sütun Ayarı */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Sütun Sayısı</span>
              <span className="font-mono text-white font-bold">{config.cols} Sütun</span>
            </div>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5, 6].map((colNum) => (
                <button
                  key={colNum}
                  onClick={() => onChange({ cols: colNum })}
                  className={`flex-1 py-1 rounded text-xs font-mono font-medium transition-colors ${
                    config.cols === colNum
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'bg-neutral-800 text-neutral-400 hover:text-white'
                  }`}
                >
                  {colNum}
                </button>
              ))}
            </div>
            <span className="text-[10px] text-neutral-500 block">
              *Instagram profili için standart: 3 sütun
            </span>
          </div>

          {/* Satır Ayarı */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Satır Sayısı</span>
              <span className="font-mono text-white font-bold">{config.rows} Satır</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={config.rows <= 1}
                onClick={() => onChange({ rows: Math.max(1, config.rows - 1) })}
                className="w-8 h-8 rounded-lg bg-neutral-800 text-white font-bold hover:bg-neutral-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                -
              </button>
              <input
                type="number"
                min="1"
                max="12"
                value={config.rows}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 1;
                  onChange({ rows: Math.max(1, Math.min(12, val)) });
                }}
                className="flex-1 text-center font-mono font-bold text-rose-400 bg-neutral-950 border border-neutral-800 rounded-lg py-1.5 text-xs focus:outline-none focus:border-rose-500"
              />
              <button
                disabled={config.rows >= 12}
                onClick={() => onChange({ rows: Math.min(12, config.rows + 1) })}
                className="w-8 h-8 rounded-lg bg-neutral-800 text-white font-bold hover:bg-neutral-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                +
              </button>
            </div>
            <span className="text-[10px] text-neutral-500 block">
              1 ile 12 satır arası serbest
            </span>
          </div>
        </div>
      </div>

      {/* 3. Güncel Instagram Ölçüleri & Şablonları */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-neutral-400 block">
            Gönderi Başına Ölçek & Çözünürlük
          </label>
          <span className="text-[11px] font-mono text-rose-400 font-medium">
            Toplam: {totalWidth} × {totalHeight} px
          </span>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-1 mb-2.5 p-1 bg-neutral-900 rounded-lg border border-neutral-800 text-[10px]">
          {[
            { id: 'all', label: 'Tümü' },
            { id: 'instagram', label: 'Instagram' },
            { id: 'youtube', label: 'YouTube & 16:9' },
            { id: 'ratios', label: 'Oranlar' },
            { id: 'micro', label: 'Mikro' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setPresetCategory(tab.id as typeof presetCategory)}
              className={`px-2 py-1 rounded font-medium transition-colors ${
                presetCategory === tab.id
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
          {filteredPresets.map((preset) => {
            const isSelected =
              config.aspectRatioPreset === preset.id ||
              (config.tileWidth === preset.width && config.tileHeight === preset.height);

            return (
              <button
                key={preset.id}
                onClick={() => handleSelectPreset(preset)}
                className={`w-full p-3 rounded-xl border text-left transition-all relative ${
                  isSelected
                    ? 'border-rose-500 bg-rose-500/10 text-white shadow-sm ring-1 ring-rose-500/40'
                    : 'border-neutral-800 bg-neutral-900/60 text-neutral-300 hover:border-neutral-700 hover:bg-neutral-900'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-white">
                      {preset.name}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300">
                      {preset.ratio}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs text-neutral-300">
                      {preset.width} × {preset.height} px
                    </span>
                    {isSelected && <Check className="h-3.5 w-3.5 text-rose-400 shrink-0" />}
                  </div>
                </div>
                <p className="text-[11px] text-neutral-400 mt-1">
                  {preset.desc}
                </p>
              </button>
            );
          })}
        </div>

        {/* 4. Manuel Özel Ölçekleme (Custom Resolution px) */}
        <div className="mt-3 p-3 rounded-xl bg-neutral-900/80 border border-neutral-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-300 flex items-center gap-1.5">
              <Sliders className="h-3.5 w-3.5 text-rose-400" />
              <span>Manuel Özel Piksel Boyutu</span>
            </span>
            <button
              onClick={() => onChange({ lockAspectRatio: !config.lockAspectRatio })}
              className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] transition-colors ${
                config.lockAspectRatio
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  : 'bg-neutral-800 text-neutral-400 hover:text-white'
              }`}
              title="En/Boy Oranını Kilitle"
            >
              {config.lockAspectRatio ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
              <span>{config.lockAspectRatio ? 'Oran Kilitli' : 'Serbest'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[10px] text-neutral-400">Genişlik (px)</label>
                <span className="text-[9px] text-rose-400/80 font-mono">Min: 20px</span>
              </div>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min="20"
                  max="4000"
                  step="5"
                  value={customWidth}
                  onChange={(e) => {
                    const w = parseInt(e.target.value) || 0;
                    setCustomWidth(w);
                    if (config.lockAspectRatio) {
                      const ratio = config.tileHeight / config.tileWidth;
                      const h = Math.round(w * ratio);
                      setCustomHeight(h);
                      handleApplyCustomSize(w, h);
                    } else {
                      handleApplyCustomSize(w, customHeight);
                    }
                  }}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-rose-500"
                  placeholder="örn: 120"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[10px] text-neutral-400">Yükseklik (px)</label>
                <span className="text-[9px] text-rose-400/80 font-mono">Min: 20px</span>
              </div>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min="20"
                  max="5000"
                  step="5"
                  value={customHeight}
                  onChange={(e) => {
                    const h = parseInt(e.target.value) || 0;
                    setCustomHeight(h);
                    if (config.lockAspectRatio) {
                      const ratio = config.tileWidth / config.tileHeight;
                      const w = Math.round(h * ratio);
                      setCustomWidth(w);
                      handleApplyCustomSize(w, h);
                    } else {
                      handleApplyCustomSize(customWidth, h);
                    }
                  }}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-rose-500"
                  placeholder="örn: 120"
                />
              </div>
            </div>
          </div>

          <p className="text-[10px] text-neutral-400 bg-black/30 p-1.5 rounded-md border border-neutral-800/80 flex items-center gap-1.5">
            <Info className="h-3 w-3 text-rose-400 shrink-0" />
            <span>300px alt sınırı kaldırıldı! <strong>120×120</strong>, <strong>120×150</strong> gibi düşük çözünürlüklü mikro ölçekleri serbestçe girebilirsiniz.</span>
          </p>

          {/* Low Scale Quick Shortcuts */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-[10px] text-neutral-400">
              <span className="font-semibold text-neutral-300">Düşük & Mikro Ölçekler:</span>
              <span className="text-neutral-500">Hızlı Butonlar</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: '120×120 Mikro Kare', w: 120, h: 120, badge: 'Mikro' },
                { label: '120×150 Mikro Dikey (4:5)', w: 120, h: 150, badge: '4:5' },
                { label: '150×150 Kompakt', w: 150, h: 150, badge: '1:1' },
                { label: '240×240 Küçük Önizleme', w: 240, h: 240, badge: '1:1' },
                { label: '320×320 Standart Mobil', w: 320, h: 320, badge: 'Mobil' },
              ].map((mult) => {
                const isActive = config.tileWidth === mult.w && config.tileHeight === mult.h;
                return (
                  <button
                    key={mult.label}
                    onClick={() => handleApplyCustomSize(mult.w, mult.h)}
                    className={`px-2 py-1 rounded text-[11px] font-mono transition-all flex items-center gap-1 ${
                      isActive
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50 font-bold'
                        : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white border border-transparent'
                    }`}
                  >
                    <span>{mult.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Standard & High Resolution Shortcuts */}
          <div className="space-y-1.5 pt-1 border-t border-neutral-800/80">
            <div className="flex items-center justify-between text-[10px] text-neutral-400">
              <span className="font-semibold text-neutral-300">Standart & Ultra HD:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: '1080×1080 Kare', w: 1080, h: 1080 },
                { label: '1080×1350 Dikey (4:5)', w: 1080, h: 1350 },
                { label: '1920×1080 (16:9 FHD)', w: 1920, h: 1080 },
                { label: '1280×720 (16:9 HD)', w: 1280, h: 720 },
                { label: '2560×1440 (YT Banner)', w: 2560, h: 1440 },
                { label: '1546×423 (YT Güvenli)', w: 1546, h: 423 },
                { label: '800×800 (YT Profil)', w: 800, h: 800 },
                { label: '98×98 (YT Mini)', w: 98, h: 98 },
                { label: '1440×1080 (4:3)', w: 1440, h: 1080 },
                { label: '1080×1440 (3:4)', w: 1080, h: 1440 },
                { label: '2160×2160 (2X Kare)', w: 2160, h: 2160 },
                { label: '2160×2700 (2X Retina)', w: 2160, h: 2700 },
                { label: '1080×1920 Reels', w: 1080, h: 1920 },
              ].map((mult) => {
                const isActive = config.tileWidth === mult.w && config.tileHeight === mult.h;
                return (
                  <button
                    key={mult.label}
                    onClick={() => handleApplyCustomSize(mult.w, mult.h)}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono transition-all ${
                      isActive
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50 font-bold'
                        : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white border border-transparent'
                    }`}
                  >
                    {mult.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 5. Güvenli Alan & Profil Düzeni Ayarları */}
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2 block">
          Rehber Çizgileri & Görünüm
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onChange({ showSafeZone: !config.showSafeZone })}
            className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs transition-colors ${
              config.showSafeZone
                ? 'border-rose-500 bg-rose-500/15 text-white font-medium'
                : 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:text-white'
            }`}
          >
            <ShieldAlert className="h-4 w-4 text-rose-400" />
            <div className="text-left">
              <span className="block font-semibold">1:1 Güvenli Alan</span>
              <span className="text-[10px] text-neutral-400">Kare kırpma kılavuzu</span>
            </div>
          </button>

          <button
            onClick={() =>
              onChange({
                profileGridStyle:
                  config.profileGridStyle === 'vertical-4-5' ? 'classic-square-1-1' : 'vertical-4-5',
              })
            }
            className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs transition-colors ${
              config.profileGridStyle === 'vertical-4-5'
                ? 'border-rose-500 bg-rose-500/15 text-white font-medium'
                : 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:text-white'
            }`}
          >
            <Smartphone className="h-4 w-4 text-rose-400" />
            <div className="text-left">
              <span className="block font-semibold">
                {config.profileGridStyle === 'vertical-4-5' ? 'Dikey Profil (4:5)' : 'Kare Profil (1:1)'}
              </span>
              <span className="text-[10px] text-neutral-400">Mockup profil stili</span>
            </div>
          </button>
        </div>
      </div>

      {/* 6. Görsel Yerleşimi & Yakınlaştırma (Zoom / Pan) */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-neutral-400 block">
            Ölçeklendirme & Sığdırma
          </label>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onChange({ fitMode: 'cover' })}
              className={`px-2.5 py-1 text-xs rounded transition-colors ${
                config.fitMode === 'cover'
                  ? 'bg-neutral-700 text-white font-medium'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Tam Doldur (Cover)
            </button>
            <button
              onClick={() => onChange({ fitMode: 'contain' })}
              className={`px-2.5 py-1 text-xs rounded transition-colors ${
                config.fitMode === 'contain'
                  ? 'bg-neutral-700 text-white font-medium'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              Sığdır (Contain)
            </button>
          </div>
        </div>

        {/* Zoom Slider */}
        <div className="space-y-3 p-3 bg-neutral-900/60 rounded-lg border border-neutral-800">
          <div>
            <div className="flex items-center justify-between text-xs text-neutral-400 mb-1">
              <span className="flex items-center gap-1.5">
                <ZoomIn className="h-3.5 w-3.5 text-neutral-400" />
                <span>Yakınlaştır (Zoom)</span>
              </span>
              <span className="font-mono text-neutral-200">
                {Math.round(config.zoom * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0.5"
              max="3"
              step="0.05"
              value={config.zoom}
              onChange={(e) => onChange({ zoom: parseFloat(e.target.value) })}
              className="w-full accent-rose-500 h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Quick Transform Buttons */}
          <div className="grid grid-cols-3 gap-2 pt-1 border-t border-neutral-800/80">
            <button
              onClick={() => onChange({ rotation: (config.rotation + 90) % 360 })}
              className="flex items-center justify-center gap-1.5 py-1.5 px-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded text-xs transition-colors"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>90° Döndür</span>
            </button>

            <button
              onClick={() => onChange({ flipH: !config.flipH })}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded text-xs transition-colors ${
                config.flipH
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300'
              }`}
            >
              <FlipHorizontal className="h-3.5 w-3.5" />
              <span>Aynala</span>
            </button>

            <button
              onClick={onResetPosition}
              className="flex items-center justify-center gap-1.5 py-1.5 px-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded text-xs transition-colors"
            >
              <Move className="h-3.5 w-3.5" />
              <span>Ortala</span>
            </button>
          </div>
        </div>
      </div>

      {/* 7. Boşluk Doldurma & Arka Plan */}
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2 block">
          Arka Plan Dolgusu (Boşluklar İçin)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onChange({ backgroundType: 'blur' })}
            className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs transition-colors ${
              config.backgroundType === 'blur'
                ? 'border-rose-500 bg-rose-500/10 text-white font-medium'
                : 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:text-white'
            }`}
          >
            <Sparkles className="h-4 w-4 text-rose-400" />
            <span>Bulanık Görsel (Blur)</span>
          </button>

          <button
            onClick={() => onChange({ backgroundType: 'solid', backgroundColor: '#000000' })}
            className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs transition-colors ${
              config.backgroundType === 'solid'
                ? 'border-rose-500 bg-rose-500/10 text-white font-medium'
                : 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:text-white'
            }`}
          >
            <div className="h-4 w-4 rounded-full border border-neutral-600 bg-black" />
            <span>Siyah / Katı Renk</span>
          </button>
        </div>

        {config.backgroundType === 'solid' && (
          <div className="flex items-center gap-2 mt-2 p-2 bg-neutral-900/60 rounded-lg border border-neutral-800">
            <span className="text-xs text-neutral-400">Renk:</span>
            {['#000000', '#ffffff', '#171717', '#0f172a', '#e11d48'].map((color) => (
              <button
                key={color}
                onClick={() => onChange({ backgroundColor: color })}
                style={{ backgroundColor: color }}
                className={`w-5 h-5 rounded-full border ${
                  config.backgroundColor === color
                    ? 'ring-2 ring-rose-500 scale-110 border-white'
                    : 'border-neutral-600'
                }`}
              />
            ))}
            <input
              type="color"
              value={config.backgroundColor}
              onChange={(e) => onChange({ backgroundColor: e.target.value })}
              className="w-6 h-6 rounded cursor-pointer bg-transparent border-0 ml-auto"
            />
          </div>
        )}
      </div>

      {/* 8. Dışa Aktarma Formatı */}
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2 block">
          Dışa Aktarma Formatı
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onChange({ exportFormat: 'image/png' })}
            className={`flex items-center justify-between p-2.5 rounded-lg border text-xs ${
              config.exportFormat === 'image/png'
                ? 'border-rose-500 bg-rose-500/15 text-white font-medium'
                : 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:text-white'
            }`}
          >
            <span>PNG (Kayıpsız / HD)</span>
            <span className="text-[10px] text-neutral-500">Maks. Netlik</span>
          </button>

          <button
            onClick={() => onChange({ exportFormat: 'image/jpeg' })}
            className={`flex items-center justify-between p-2.5 rounded-lg border text-xs ${
              config.exportFormat === 'image/jpeg'
                ? 'border-rose-500 bg-rose-500/15 text-white font-medium'
                : 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:text-white'
            }`}
          >
            <span>JPG (%95 Ultra)</span>
            <span className="text-[10px] text-neutral-500">Düşük Boyut</span>
          </button>
        </div>
      </div>
    </div>
  );
};
