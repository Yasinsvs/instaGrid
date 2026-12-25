import React, { useState, useRef } from 'react';
import {
  User,
  Sparkles,
  Camera,
  Download,
  ZoomIn,
  RotateCw,
  Plus,
  Trash2,
  Info,
  Circle,
  Copy,
  Check,
  ArrowLeftRight,
  Shuffle,
  Zap,
  Eraser,
} from 'lucide-react';
import { ProfilePictureConfig, HighlightConfig, HighlightItem, ColorCount } from '../types/grid';
import {
  renderProfilePicture,
  renderHighlightCover,
  downloadHighlightsZip,
  getRingCssBackground,
  DEFAULT_5_COLORS,
} from '../utils/profileSlicer';
import { BackgroundRemoverModal } from './BackgroundRemoverModal';

interface ProfileStudioProps {
  profileConfig: ProfilePictureConfig;
  onUpdateProfileConfig: (updater: Partial<ProfilePictureConfig>) => void;
  highlightConfig: HighlightConfig;
  onUpdateHighlightConfig: (updater: Partial<HighlightConfig>) => void;
  onApplyToMockup: () => void;
}

// Curated presets for 1, 2, 3, 4, 5 colors
export const PRESETS_BY_COUNT: Record<
  ColorCount,
  Array<{ name: string; colors: string[] }>
> = {
  1: [
    { name: 'Instagram Rose', colors: ['#e11d48'] },
    { name: 'Neon Camgöbeği', colors: ['#06b6d4'] },
    { name: 'Kraliyet Altını', colors: ['#eab308'] },
    { name: 'Zümrüt Yeşili', colors: ['#10b981'] },
    { name: 'Saf Beyaz', colors: ['#ffffff'] },
    { name: 'Koyu Grafit', colors: ['#374151'] },
  ],
  2: [
    { name: 'Sunset İkili (Amber & Fuşya)', colors: ['#f59e0b', '#e11d48'] },
    { name: 'Cyberpunk (Camgöbeği & Pembe)', colors: ['#06b6d4', '#ec4899'] },
    { name: 'Lüks Altın (Şampanya & Bronz)', colors: ['#fef08a', '#b45309'] },
    { name: 'Okyanus (Turkuaz & Kobalt)', colors: ['#10b981', '#3b82f6'] },
    { name: 'Ateş & Alev (Sarı & Kırmızı)', colors: ['#facc15', '#dc2626'] },
    { name: 'Monokrom (Beyaz & Grafit)', colors: ['#ffffff', '#1f2937'] },
  ],
  3: [
    { name: 'Klasik Instagram Sunset', colors: ['#f59e0b', '#e11d48', '#8b5cf6'] },
    { name: 'Cyberpunk Neon', colors: ['#06b6d4', '#ec4899', '#8b5cf6'] },
    { name: 'Kraliyet Altını', colors: ['#fef08a', '#eab308', '#92400e'] },
    { name: 'Zümrüt & Okyanus', colors: ['#10b981', '#06b6d4', '#3b82f6'] },
    { name: 'Ateş & Lav', colors: ['#fbbf24', '#f97316', '#dc2626'] },
    { name: 'Kozmik Gece', colors: ['#4f46e5', '#9333ea', '#f43f5e'] },
  ],
  4: [
    { name: 'Vibrant 4-Spectrum', colors: ['#fbbf24', '#f43f5e', '#8b5cf6', '#06b6d4'] },
    { name: 'Ateş & Güneş Dörtlüsü', colors: ['#fef08a', '#fb923c', '#ea580c', '#dc2626'] },
    { name: 'Altın & Bronz Miras', colors: ['#fef08a', '#f59e0b', '#d97706', '#78350f'] },
    { name: 'Derin Okyanus', colors: ['#67e8f9', '#06b6d4', '#3b82f6', '#1e3a8a'] },
    { name: 'Bahar Çiçeği', colors: ['#f472b6', '#c084fc', '#818cf8', '#38bdf8'] },
    { name: 'Çelik & Karbon', colors: ['#ffffff', '#9ca3af', '#4b5563', '#111827'] },
  ],
  5: [
    { name: 'Instagram Sunset Spektrumu', colors: ['#fbbf24', '#f97316', '#e11d48', '#8b5cf6', '#06b6d4'] },
    { name: 'Cyberpunk Neon Ateşi', colors: ['#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#f43f5e'] },
    { name: 'Kraliyet Altını & Kehribar', colors: ['#fef08a', '#facc15', '#f59e0b', '#d97706', '#92400e'] },
    { name: 'Zümrüt Okyanus Tropikal', colors: ['#34d399', '#10b981', '#059669', '#0d9488', '#0284c7'] },
    { name: 'Güneş Patlaması & Lav', colors: ['#fef08a', '#fde047', '#fb923c', '#ea580c', '#dc2626'] },
    { name: 'Kozmik Gece & Nebula', colors: ['#38bdf8', '#6366f1', '#a855f7', '#ec4899', '#f43f5e'] },
  ],
};

const STEP_LABELS = [
  '1. Renk',
  '2. Renk',
  '3. Renk',
  '4. Renk',
  '5. Renk',
];

export const ProfileStudio: React.FC<ProfileStudioProps> = ({
  profileConfig,
  onUpdateProfileConfig,
  highlightConfig,
  onUpdateHighlightConfig,
  onApplyToMockup,
}) => {
  const [subTab, setSubTab] = useState<'profile' | 'highlights'>('profile');
  const [isDownloading, setIsDownloading] = useState(false);
  const [activeHighlightIndex, setActiveHighlightIndex] = useState(0);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);
  const [isProfileBgRemoverOpen, setIsProfileBgRemoverOpen] = useState(false);
  const [isHighlightBgRemoverOpen, setIsHighlightBgRemoverOpen] = useState(false);

  // File upload refs
  const profileFileInputRef = useRef<HTMLInputElement>(null);
  const highlightFileInputRef = useRef<HTMLInputElement>(null);

  const activeHighlight = highlightConfig.items[activeHighlightIndex] || highlightConfig.items[0];

  // Active color count for profile (1 | 2 | 3 | 4 | 5)
  const profileColorCount: ColorCount = profileConfig.ringColorCount || 5;
  const profileAllColors: string[] =
    profileConfig.ringColors && profileConfig.ringColors.length > 0
      ? profileConfig.ringColors
      : DEFAULT_5_COLORS;
  const profileActiveColors: string[] = profileAllColors.slice(0, profileColorCount);
  const profileGradientMode = profileConfig.ringGradientMode || 'sharp';

  // Active color count for highlights
  const highlightColorCount: ColorCount =
    activeHighlight.ringColorCount || highlightConfig.ringColorCount || 5;
  const highlightAllColors: string[] =
    activeHighlight.ringColors && activeHighlight.ringColors.length > 0
      ? activeHighlight.ringColors
      : highlightConfig.ringColors && highlightConfig.ringColors.length > 0
      ? highlightConfig.ringColors
      : DEFAULT_5_COLORS;
  const highlightActiveColors: string[] = highlightAllColors.slice(0, highlightColorCount);
  const highlightThickness = activeHighlight.ringThickness || highlightConfig.ringThickness || 12;
  const highlightGradientMode =
    activeHighlight.ringGradientMode || highlightConfig.ringGradientMode || 'sharp';
  const isHighlightRingEnabled =
    activeHighlight.ringEnabled !== undefined
      ? activeHighlight.ringEnabled
      : highlightConfig.ringEnabled;

  // Handle uploading custom photo for Profile Picture
  const handleProfilePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (typeof ev.target?.result === 'string') {
          onUpdateProfileConfig({
            imageSrc: ev.target.result,
            zoom: 1,
            panX: 0,
            panY: 0,
            rotation: 0,
          });
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  // Handle uploading custom photo for Active Highlight
  const handleHighlightPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (typeof ev.target?.result === 'string') {
          const updated = [...highlightConfig.items];
          updated[activeHighlightIndex] = {
            ...updated[activeHighlightIndex],
            customImageSrc: ev.target.result,
          };
          onUpdateHighlightConfig({ items: updated });
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  // Download Profile Picture
  const handleDownloadProfile = async () => {
    try {
      setIsDownloading(true);
      const { dataUrl } = await renderProfilePicture(profileConfig, 'circle');
      const link = document.createElement('a');
      link.download = `instagram_profil_foto_${profileColorCount}renk_${profileConfig.resolution}x${profileConfig.resolution}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error(e);
    } finally {
      setIsDownloading(false);
    }
  };

  // Download Active Highlight Cover
  const handleDownloadSingleHighlight = async () => {
    try {
      setIsDownloading(true);
      const ringSettings = {
        enabled: isHighlightRingEnabled,
        colorCount: highlightColorCount,
        colors: highlightActiveColors,
        thickness: highlightThickness,
        mode: highlightGradientMode,
      };
      const { dataUrl } = await renderHighlightCover(
        activeHighlight,
        highlightConfig.format,
        ringSettings
      );
      const link = document.createElement('a');
      const filename = `instagram_one_cikarilan_${highlightColorCount}renk_${activeHighlight.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.png`;
      link.download = filename;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error(e);
    } finally {
      setIsDownloading(false);
    }
  };

  // Download All Highlights as ZIP
  const handleDownloadAllHighlightsZip = async () => {
    try {
      setIsDownloading(true);
      const ringSettings = {
        enabled: highlightConfig.ringEnabled,
        colorCount: highlightConfig.ringColorCount,
        colors: highlightConfig.ringColors.slice(0, highlightConfig.ringColorCount),
        thickness: highlightConfig.ringThickness,
        mode: highlightConfig.ringGradientMode,
      };
      await downloadHighlightsZip(highlightConfig.items, highlightConfig.format, ringSettings);
    } catch (e) {
      console.error(e);
    } finally {
      setIsDownloading(false);
    }
  };

  // Add new highlight
  const handleAddHighlight = () => {
    const newId = `hl-${Date.now()}`;
    const newTitle = `Yeni ${highlightConfig.items.length + 1}`;
    const newItem: HighlightItem = {
      id: newId,
      title: newTitle,
      iconName: 'Sparkles',
      bgColor: '#171717',
      iconColor: '#f43f5e',
      bgType: 'solid',
      gradientTo: '#000000',
      ringEnabled: highlightConfig.ringEnabled,
      ringColorCount: highlightConfig.ringColorCount,
      ringColors: [...highlightConfig.ringColors],
      ringGradientMode: highlightConfig.ringGradientMode,
      ringThickness: highlightConfig.ringThickness,
    };
    const updated = [...highlightConfig.items, newItem];
    onUpdateHighlightConfig({ items: updated });
    setActiveHighlightIndex(updated.length - 1);
  };

  // Delete highlight
  const handleDeleteHighlight = (index: number) => {
    if (highlightConfig.items.length <= 1) return;
    const updated = highlightConfig.items.filter((_, i) => i !== index);
    onUpdateHighlightConfig({ items: updated });
    setActiveHighlightIndex(Math.max(0, index - 1));
  };

  // Set Profile Color Count (1, 2, 3, 4, or 5)
  const handleSetProfileColorCount = (count: ColorCount) => {
    // If expanding and colors list is shorter, fill with defaults
    let newColors = [...profileAllColors];
    while (newColors.length < count) {
      newColors.push(DEFAULT_5_COLORS[newColors.length % DEFAULT_5_COLORS.length]);
    }
    onUpdateProfileConfig({
      ringColorCount: count,
      ringColors: newColors,
      ringStyle: 'custom',
    });
  };

  // Update profile color at specific index
  const handleProfileColorChange = (index: number, color: string) => {
    const newColors = [...profileAllColors];
    newColors[index] = color;
    onUpdateProfileConfig({ ringColors: newColors, ringStyle: 'custom' });
  };

  // Reverse profile colors order
  const handleReverseProfileColors = () => {
    const active = profileAllColors.slice(0, profileColorCount).reverse();
    const remaining = profileAllColors.slice(profileColorCount);
    onUpdateProfileConfig({ ringColors: [...active, ...remaining], ringStyle: 'custom' });
  };

  // Rotate profile colors
  const handleRotateProfileColors = () => {
    const active = profileAllColors.slice(0, profileColorCount);
    if (active.length <= 1) return;
    const cycled = [...active.slice(1), active[0]];
    const remaining = profileAllColors.slice(profileColorCount);
    onUpdateProfileConfig({ ringColors: [...cycled, ...remaining], ringStyle: 'custom' });
  };

  // Set Highlight Color Count (1, 2, 3, 4, or 5)
  const handleSetHighlightColorCount = (count: ColorCount) => {
    let newColors = [...highlightAllColors];
    while (newColors.length < count) {
      newColors.push(DEFAULT_5_COLORS[newColors.length % DEFAULT_5_COLORS.length]);
    }
    const updatedItems = [...highlightConfig.items];
    updatedItems[activeHighlightIndex] = {
      ...updatedItems[activeHighlightIndex],
      ringColorCount: count,
      ringColors: newColors,
    };
    onUpdateHighlightConfig({
      ringColorCount: count,
      ringColors: newColors,
      items: updatedItems,
    });
  };

  // Update highlight color at specific index
  const handleHighlightColorChange = (index: number, color: string) => {
    const newColors = [...highlightAllColors];
    newColors[index] = color;
    const updatedItems = [...highlightConfig.items];
    updatedItems[activeHighlightIndex] = {
      ...updatedItems[activeHighlightIndex],
      ringColors: newColors,
    };
    onUpdateHighlightConfig({
      ringColors: newColors,
      items: updatedItems,
    });
  };

  // Reverse highlight colors order
  const handleReverseHighlightColors = () => {
    const active = highlightAllColors.slice(0, highlightColorCount).reverse();
    const remaining = highlightAllColors.slice(highlightColorCount);
    const updatedItems = [...highlightConfig.items];
    updatedItems[activeHighlightIndex] = {
      ...updatedItems[activeHighlightIndex],
      ringColors: [...active, ...remaining],
    };
    onUpdateHighlightConfig({
      ringColors: [...active, ...remaining],
      items: updatedItems,
    });
  };

  // Rotate highlight colors
  const handleRotateHighlightColors = () => {
    const active = highlightAllColors.slice(0, highlightColorCount);
    if (active.length <= 1) return;
    const cycled = [...active.slice(1), active[0]];
    const remaining = highlightAllColors.slice(highlightColorCount);
    const updatedItems = [...highlightConfig.items];
    updatedItems[activeHighlightIndex] = {
      ...updatedItems[activeHighlightIndex],
      ringColors: [...cycled, ...remaining],
    };
    onUpdateHighlightConfig({
      ringColors: [...cycled, ...remaining],
      items: updatedItems,
    });
  };

  // Copy colors from Profile Picture to Highlights
  const handleCopyFromProfile = () => {
    const pCount = profileConfig.ringColorCount || 5;
    const pColors = profileConfig.ringColors || DEFAULT_5_COLORS;
    const pThickness = profileConfig.ringThickness || 12;
    const pMode = profileConfig.ringGradientMode || 'sharp';
    const updatedItems = highlightConfig.items.map((item) => ({
      ...item,
      ringEnabled: true,
      ringColorCount: pCount,
      ringColors: [...pColors],
      ringGradientMode: pMode,
      ringThickness: Math.min(20, Math.max(6, pThickness)),
    }));
    onUpdateHighlightConfig({
      ringEnabled: true,
      ringColorCount: pCount,
      ringColors: [...pColors],
      ringGradientMode: pMode,
      ringThickness: Math.min(20, Math.max(6, pThickness)),
      items: updatedItems,
    });
    setCopyFeedback(`${pCount} renk profilden başarıyla kopyalandı!`);
    setTimeout(() => setCopyFeedback(null), 2500);
  };

  // Apply active colors to ALL highlight covers
  const handleApplyToAllHighlights = () => {
    const currentCount = highlightColorCount;
    const currentCols = highlightAllColors;
    const currentThick = highlightThickness;
    const currentMode = highlightGradientMode;
    const updatedItems = highlightConfig.items.map((item) => ({
      ...item,
      ringEnabled: isHighlightRingEnabled,
      ringColorCount: currentCount,
      ringColors: [...currentCols],
      ringGradientMode: currentMode,
      ringThickness: currentThick,
    }));
    onUpdateHighlightConfig({
      ringEnabled: isHighlightRingEnabled,
      ringColorCount: currentCount,
      ringColors: [...currentCols],
      ringGradientMode: currentMode,
      ringThickness: currentThick,
      items: updatedItems,
    });
    setCopyFeedback(`${currentCount} renk tüm öne çıkarılan kapaklara uygulandı!`);
    setTimeout(() => setCopyFeedback(null), 2500);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Sub navigation bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-800 pb-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Camera className="h-5 w-5 text-rose-500" />
            <span>Instagram Profil & Öne Çıkarılanlar Stüdyosu</span>
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            1'den 5'e kadar istediğiniz sayıda renk seçin; keskin, net ve belirgin çerçeveler tasarlayın
          </p>
        </div>

        <div className="flex items-center gap-2 p-1 bg-neutral-900 rounded-xl border border-neutral-800 text-xs">
          <button
            onClick={() => setSubTab('profile')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${
              subTab === 'profile'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <User className="h-4 w-4" />
            <span>Profil Fotoğrafı</span>
          </button>

          <button
            onClick={() => setSubTab('highlights')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${
              subTab === 'highlights'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span>Öne Çıkarılanlar Kapağı</span>
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 1. PROFİL FOTOĞRAFI STÜDYOSU (AVATAR MAKER)              */}
      {/* ======================================================== */}
      {subTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Canvas Preview Area */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center p-6 sm:p-10 rounded-2xl bg-neutral-900/60 border border-neutral-800 relative">
            {/* Live Circular Frame Container */}
            <div
              className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-full shadow-2xl flex items-center justify-center select-none transition-all duration-200"
              style={{
                padding:
                  profileConfig.ringStyle !== 'none'
                    ? `${profileConfig.ringThickness || 12}px`
                    : '0px',
                background:
                  profileConfig.ringStyle === 'none'
                    ? 'transparent'
                    : profileConfig.ringStyle === 'gold'
                    ? getRingCssBackground(
                        ['#fef08a', '#facc15', '#f59e0b', '#d97706', '#92400e'],
                        'sharp'
                      )
                    : profileConfig.ringStyle === 'white'
                    ? '#ffffff'
                    : profileConfig.ringStyle === 'dark'
                    ? '#262626'
                    : getRingCssBackground(profileActiveColors, profileGradientMode),
              }}
            >
              {/* Inner clipped circle containing the avatar */}
              <div className="relative w-full h-full rounded-full overflow-hidden bg-black flex items-center justify-center shadow-inner">
                {/* Background */}
                {profileConfig.backgroundType === 'blur' ? (
                  <div
                    className="absolute inset-0 bg-cover bg-center filter blur-xl scale-125 opacity-70"
                    style={{ backgroundImage: `url(${profileConfig.imageSrc})` }}
                  />
                ) : (
                  <div
                    className="absolute inset-0"
                    style={{ backgroundColor: profileConfig.backgroundColor }}
                  />
                )}

                {/* Transformable User Image */}
                <div
                  className="absolute inset-0 flex items-center justify-center"
                  style={{
                    transform: `translate(${profileConfig.panX}%, ${profileConfig.panY}%) scale(${profileConfig.zoom}) rotate(${profileConfig.rotation}deg)`,
                  }}
                >
                  <img
                    src={profileConfig.imageSrc}
                    alt="Profil Önizleme"
                    className="w-full h-full object-cover pointer-events-none"
                  />
                </div>
              </div>
            </div>

            {/* Circular Safe Zone Guide indicator */}
            <div className="mt-4 flex items-center gap-2 text-xs text-neutral-400">
              <Circle className="h-3.5 w-3.5 text-rose-400" />
              <span>
                {profileColorCount} Renkli Çerçeve ({profileColorCount === 1 ? 'Tek Düz Renk' : profileGradientMode === 'sharp' ? 'Keskin & Belirgin Geçiş' : 'Akıcı Dairesel'})
              </span>
            </div>

            {/* Upload image button */}
            <input
              ref={profileFileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleProfilePhotoUpload}
            />
            <div className="mt-6 flex flex-wrap gap-2 justify-center">
              <button
                onClick={() => profileFileInputRef.current?.click()}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold border border-neutral-700 transition-colors"
              >
                <Camera className="h-4 w-4 text-rose-400" />
                <span>Fotoğraf Değiştir</span>
              </button>

              <button
                onClick={() => setIsProfileBgRemoverOpen(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 hover:text-white text-xs font-semibold border border-rose-500/40 transition-colors shadow-sm"
                title="Profil fotoğrafının arka planını sil ve şeffaflaştır"
              >
                <Eraser className="h-4 w-4 text-rose-400" />
                <span>Arka Planı Sil</span>
              </button>

              <button
                onClick={handleDownloadProfile}
                disabled={isDownloading}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-rose-600 via-amber-600 to-indigo-600 hover:opacity-95 text-white text-xs font-bold shadow-lg transition-all"
              >
                <Download className="h-4 w-4" />
                <span>{profileColorCount} Renkli Profil Fotosunu İndir ({profileConfig.resolution}×{profileConfig.resolution})</span>
              </button>

              <button
                onClick={onApplyToMockup}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white text-xs font-semibold border border-neutral-700 transition-colors"
              >
                <span>Mockup'ta İncele</span>
              </button>
            </div>
          </div>

          {/* Right Controls Panel */}
          <div className="lg:col-span-5 space-y-5 bg-neutral-900/60 p-5 rounded-2xl border border-neutral-800 text-xs">
            {/* 1. Renk Sayısı Seçimi (1, 2, 3, 4, 5 Renk) - User Requested Core Feature */}
            <div className="p-4 rounded-xl bg-neutral-950/80 border border-neutral-800 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <label className="font-bold uppercase tracking-wider text-white flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                    <span>Çerçeve Renk Sayısı (1 - 5)</span>
                  </label>
                  <p className="text-[11px] text-neutral-400 mt-0.5">
                    Kaç farklı renk kullanmak istediğinizi seçin
                  </p>
                </div>
                {profileColorCount > 1 && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={handleReverseProfileColors}
                      title="Renk Sırasını Ters Çevir"
                      className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white transition-colors"
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={handleRotateProfileColors}
                      title="Renkleri 1 Adım Döndür"
                      className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white transition-colors"
                    >
                      <Shuffle className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Segmented Button: 1, 2, 3, 4, 5 Renk */}
              <div className="grid grid-cols-5 gap-1.5 p-1 bg-neutral-900 rounded-xl border border-neutral-800">
                {([1, 2, 3, 4, 5] as ColorCount[]).map((count) => (
                  <button
                    key={count}
                    onClick={() => handleSetProfileColorCount(count)}
                    className={`py-2 px-1 rounded-lg text-xs font-bold transition-all text-center ${
                      profileColorCount === count
                        ? 'bg-rose-600 text-white shadow-md'
                        : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
                    }`}
                  >
                    {count} Renk
                  </button>
                ))}
              </div>

              {/* Transition Sharpness Switch (Only shown when 2+ colors are chosen) */}
              {profileColorCount > 1 && (
                <div>
                  <div className="flex items-center justify-between text-[11px] text-neutral-400 mb-1.5">
                    <span className="font-semibold text-neutral-300 flex items-center gap-1">
                      <Zap className="h-3.5 w-3.5 text-amber-400" />
                      <span>Renk Geçiş Netliği</span>
                    </span>
                    <span className="text-[10px] text-rose-400 font-medium">
                      {profileGradientMode === 'sharp' ? 'Belirgin & Keskin Duraklar' : 'Yumuşak Akıcı'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 p-1 bg-neutral-900 rounded-lg border border-neutral-800">
                    <button
                      onClick={() =>
                        onUpdateProfileConfig({ ringGradientMode: 'sharp', ringStyle: 'custom' })
                      }
                      className={`py-1.5 px-2 rounded-md font-medium text-center transition-all ${
                        profileGradientMode === 'sharp'
                          ? 'bg-rose-600 text-white font-bold shadow-sm'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      ⚡ Keskin & Belirgin (Önerilen)
                    </button>
                    <button
                      onClick={() =>
                        onUpdateProfileConfig({ ringGradientMode: 'smooth', ringStyle: 'custom' })
                      }
                      className={`py-1.5 px-2 rounded-md font-medium text-center transition-all ${
                        profileGradientMode === 'smooth'
                          ? 'bg-rose-600 text-white font-bold shadow-sm'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      🌊 Akıcı Dairesel
                    </button>
                  </div>
                </div>
              )}

              {/* Dynamic Color Cards based on profileColorCount */}
              <div className="space-y-2">
                <span className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold block">
                  Aktif {profileColorCount} Renk Yuvası
                </span>
                <div
                  className="grid gap-2"
                  style={{
                    gridTemplateColumns: `repeat(${profileColorCount}, minmax(0, 1fr))`,
                  }}
                >
                  {profileActiveColors.map((color, idx) => (
                    <div
                      key={idx}
                      className="p-2 rounded-lg bg-neutral-900 border border-neutral-800 flex flex-col items-center gap-1.5 hover:border-neutral-700 transition-colors"
                    >
                      <div className="flex items-center justify-between w-full px-1">
                        <span className="text-[10px] font-bold text-rose-400 font-mono">
                          #{idx + 1}
                        </span>
                        <span className="text-[9px] text-neutral-400 truncate">
                          {STEP_LABELS[idx]}
                        </span>
                      </div>
                      <div className="relative w-8 h-8 rounded-full shadow-md overflow-hidden cursor-pointer border-2 border-white/20 hover:scale-105 transition-transform">
                        <input
                          type="color"
                          value={color}
                          onChange={(e) => handleProfileColorChange(idx, e.target.value)}
                          className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                        />
                        <div className="w-full h-full" style={{ backgroundColor: color }} />
                      </div>
                      <input
                        type="text"
                        value={color}
                        onChange={(e) => handleProfileColorChange(idx, e.target.value)}
                        maxLength={7}
                        className="w-full bg-neutral-950 border border-neutral-800 rounded px-1 py-1 text-[10px] font-mono text-center text-white focus:outline-none focus:border-rose-500 uppercase"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Live Spectrum / Color Preview Bar */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-[10px] text-neutral-400">
                  <span>Canlı Önizleme Çubuğu</span>
                  <span className="font-mono text-neutral-300">
                    {profileColorCount === 1 ? 'Tek Renk' : `${profileColorCount} Renkli Gradyan`}
                  </span>
                </div>
                <div
                  className="h-3.5 w-full rounded-md shadow-inner border border-neutral-800 relative overflow-hidden"
                  style={{
                    background:
                      profileColorCount === 1
                        ? profileActiveColors[0]
                        : profileGradientMode === 'sharp'
                        ? `linear-gradient(90deg, ${profileActiveColors
                            .map((c, i) => `${c} ${(i / profileColorCount) * 100}% ${((i + 1) / profileColorCount) * 100}%`)
                            .join(', ')})`
                        : `linear-gradient(90deg, ${profileActiveColors.join(', ')})`,
                  }}
                />
              </div>

              {/* Ring Thickness Slider & Quick Buttons */}
              <div className="pt-2 border-t border-neutral-800/80 space-y-2">
                <div className="flex items-center justify-between text-neutral-400">
                  <span className="font-semibold text-neutral-300">Çerçeve Kalınlığı</span>
                  <span className="font-mono text-white font-bold text-xs">
                    {profileConfig.ringThickness || 12} px
                  </span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="28"
                  value={profileConfig.ringThickness || 12}
                  onChange={(e) =>
                    onUpdateProfileConfig({ ringThickness: parseInt(e.target.value) })
                  }
                  className="w-full accent-rose-500 h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
                />
                <div className="grid grid-cols-4 gap-1.5 pt-1">
                  {[
                    { label: '8 px (İnce)', val: 8 },
                    { label: '12 px (Standart)', val: 12 },
                    { label: '18 px (Belirgin)', val: 18 },
                    { label: '24 px (Kalın)', val: 24 },
                  ].map((t) => (
                    <button
                      key={t.val}
                      onClick={() => onUpdateProfileConfig({ ringThickness: t.val })}
                      className={`py-1 rounded text-[10px] font-medium transition-colors ${
                        (profileConfig.ringThickness || 12) === t.val
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Curated Presets for Current Color Count */}
              <div className="pt-2 border-t border-neutral-800">
                <span className="text-[10px] text-neutral-400 font-semibold block mb-2">
                  {profileColorCount} Renk İçin Hazır Paletler (Tek Tıkla Uygula)
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {PRESETS_BY_COUNT[profileColorCount].map((p) => (
                    <button
                      key={p.name}
                      onClick={() => {
                        let newCols = [...p.colors];
                        while (newCols.length < 5) {
                          newCols.push(DEFAULT_5_COLORS[newCols.length]);
                        }
                        onUpdateProfileConfig({
                          ringColorCount: profileColorCount,
                          ringColors: newCols,
                          ringStyle: 'custom',
                        });
                      }}
                      className="flex items-center gap-2 p-2 rounded-lg bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 hover:border-neutral-700 transition-colors text-left group"
                    >
                      <div className="flex -space-x-1 shrink-0">
                        {p.colors.map((c, i) => (
                          <div
                            key={i}
                            className="w-3.5 h-3.5 rounded-full border border-black"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] text-neutral-300 font-medium truncate group-hover:text-white">
                        {p.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Ring Style Toggle: Özel vs Altın vs Yok */}
              <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-neutral-800">
                <button
                  onClick={() => onUpdateProfileConfig({ ringStyle: 'custom' })}
                  className={`py-1.5 px-2 rounded-lg text-center font-medium transition-all ${
                    profileConfig.ringStyle === 'custom' ||
                    profileConfig.ringStyle === 'custom-5' ||
                    profileConfig.ringStyle === 'custom-3' ||
                    profileConfig.ringStyle === 'gradient'
                      ? 'bg-rose-600 text-white shadow-sm font-bold'
                      : 'bg-neutral-900 text-neutral-400 hover:text-white'
                  }`}
                >
                  {profileColorCount} Renkli Çerçeve
                </button>
                <button
                  onClick={() => onUpdateProfileConfig({ ringStyle: 'gold' })}
                  className={`py-1.5 px-2 rounded-lg text-center font-medium transition-all ${
                    profileConfig.ringStyle === 'gold'
                      ? 'bg-rose-600 text-white shadow-sm font-bold'
                      : 'bg-neutral-900 text-neutral-400 hover:text-white'
                  }`}
                >
                  Altın Çerçeve
                </button>
                <button
                  onClick={() => onUpdateProfileConfig({ ringStyle: 'none' })}
                  className={`py-1.5 px-2 rounded-lg text-center font-medium transition-all ${
                    profileConfig.ringStyle === 'none'
                      ? 'bg-rose-600 text-white shadow-sm font-bold'
                      : 'bg-neutral-900 text-neutral-400 hover:text-white'
                  }`}
                >
                  Çerçeve Yok
                </button>
              </div>
            </div>

            {/* 2. Çözünürlük Seçimi */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="font-semibold uppercase tracking-wider text-neutral-400 block">
                  Profil Fotoğrafı Ölçüsü (Instagram & YouTube)
                </label>
                <span className="text-[10px] text-rose-400 font-mono">
                  Seçili: {profileConfig.resolution}×{profileConfig.resolution} px
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button
                  onClick={() => onUpdateProfileConfig({ resolution: 1080 })}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    profileConfig.resolution === 1080
                      ? 'border-rose-500 bg-rose-500/15 text-white font-medium ring-1 ring-rose-500/30'
                      : 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-xs">1080 × 1080</span>
                    <span className="text-[9px] bg-rose-500/20 text-rose-300 px-1 py-0.5 rounded font-mono">
                      Ultra HD
                    </span>
                  </div>
                  <p className="text-[10px] text-neutral-400 mt-1">
                    En keskin retina profil boyutu
                  </p>
                </button>

                <button
                  onClick={() => onUpdateProfileConfig({ resolution: 800 })}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    profileConfig.resolution === 800
                      ? 'border-red-500 bg-red-500/15 text-white font-medium ring-1 ring-red-500/30'
                      : 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-xs">800 × 800</span>
                    <span className="text-[9px] bg-red-500/20 text-red-300 px-1 py-0.5 rounded font-mono">
                      YouTube
                    </span>
                  </div>
                  <p className="text-[10px] text-neutral-400 mt-1">
                    Resmi YouTube profil fotoğrafı ölçüsü
                  </p>
                </button>

                <button
                  onClick={() => onUpdateProfileConfig({ resolution: 320 })}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    profileConfig.resolution === 320
                      ? 'border-rose-500 bg-rose-500/15 text-white font-medium ring-1 ring-rose-500/30'
                      : 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-xs">320 × 320</span>
                    <span className="text-[9px] bg-neutral-800 text-neutral-300 px-1 py-0.5 rounded font-mono">
                      IG Standart
                    </span>
                  </div>
                  <p className="text-[10px] text-neutral-400 mt-1">
                    Instagram mobil standart gösterim
                  </p>
                </button>

                <button
                  onClick={() => onUpdateProfileConfig({ resolution: 150 })}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    profileConfig.resolution === 150
                      ? 'border-rose-500 bg-rose-500/15 text-white font-medium ring-1 ring-rose-500/30'
                      : 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-xs">150 × 150</span>
                    <span className="text-[9px] bg-neutral-800 text-amber-300 px-1 py-0.5 rounded font-mono">
                      Kompakt
                    </span>
                  </div>
                  <p className="text-[10px] text-neutral-400 mt-1">
                    Düşük dosya boyutu & kompakt rozet
                  </p>
                </button>

                <button
                  onClick={() => onUpdateProfileConfig({ resolution: 120 })}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    profileConfig.resolution === 120
                      ? 'border-rose-500 bg-rose-500/15 text-white font-medium ring-1 ring-rose-500/30'
                      : 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-xs">120 × 120</span>
                    <span className="text-[9px] bg-neutral-800 text-emerald-300 px-1 py-0.5 rounded font-mono">
                      Mikro 120
                    </span>
                  </div>
                  <p className="text-[10px] text-neutral-400 mt-1">
                    Düşük ölçekli mikro avatar & rozet
                  </p>
                </button>

                <button
                  onClick={() => onUpdateProfileConfig({ resolution: 98 })}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    profileConfig.resolution === 98
                      ? 'border-red-500 bg-red-500/15 text-white font-medium ring-1 ring-red-500/30'
                      : 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-xs">98 × 98</span>
                    <span className="text-[9px] bg-red-500/20 text-red-300 px-1 py-0.5 rounded font-mono">
                      YT Mini
                    </span>
                  </div>
                  <p className="text-[10px] text-neutral-400 mt-1">
                    YouTube yorum & minimum gösterim
                  </p>
                </button>
              </div>
            </div>

            {/* 3. Yakınlaştırma & Konumlandırma */}
            <div className="space-y-3 p-3 bg-neutral-950/60 rounded-xl border border-neutral-800">
              <div>
                <div className="flex items-center justify-between text-neutral-400 mb-1">
                  <span className="flex items-center gap-1.5">
                    <ZoomIn className="h-3.5 w-3.5 text-rose-400" />
                    <span>Yakınlaştır</span>
                  </span>
                  <span className="font-mono text-white">{Math.round(profileConfig.zoom * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="3"
                  step="0.05"
                  value={profileConfig.zoom}
                  onChange={(e) => onUpdateProfileConfig({ zoom: parseFloat(e.target.value) })}
                  className="w-full accent-rose-500 h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              {/* Horizontal / Vertical Pan Sliders */}
              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-neutral-800/80">
                <div>
                  <span className="text-[10px] text-neutral-400 block mb-1">Yatay Kaydır (X)</span>
                  <input
                    type="range"
                    min="-50"
                    max="50"
                    value={profileConfig.panX}
                    onChange={(e) => onUpdateProfileConfig({ panX: parseInt(e.target.value) })}
                    className="w-full accent-rose-500 h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-neutral-400 block mb-1">Dikey Kaydır (Y)</span>
                  <input
                    type="range"
                    min="-50"
                    max="50"
                    value={profileConfig.panY}
                    onChange={(e) => onUpdateProfileConfig({ panY: parseInt(e.target.value) })}
                    className="w-full accent-rose-500 h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>

              {/* Quick actions */}
              <div className="flex items-center gap-2 pt-2 border-t border-neutral-800/80">
                <button
                  onClick={() =>
                    onUpdateProfileConfig({ rotation: (profileConfig.rotation + 90) % 360 })
                  }
                  className="flex-1 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>90° Döndür</span>
                </button>
                <button
                  onClick={() => onUpdateProfileConfig({ zoom: 1, panX: 0, panY: 0, rotation: 0 })}
                  className="flex-1 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg text-xs transition-colors"
                >
                  Sıfırla
                </button>
              </div>
            </div>

            {/* 4. Arka Plan Dolgusu */}
            <div>
              <label className="font-semibold uppercase tracking-wider text-neutral-400 block mb-2">
                Arka Plan Dolgusu
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => onUpdateProfileConfig({ backgroundType: 'blur' })}
                  className={`p-2.5 rounded-lg border text-xs text-center transition-colors ${
                    profileConfig.backgroundType === 'blur'
                      ? 'border-rose-500 bg-rose-500/20 text-white font-bold'
                      : 'border-neutral-800 bg-neutral-900/50 text-neutral-400 hover:text-white'
                  }`}
                >
                  Bulanık Görsel (Blur)
                </button>
                <button
                  onClick={() => onUpdateProfileConfig({ backgroundType: 'solid', backgroundColor: '#000000' })}
                  className={`p-2.5 rounded-lg border text-xs text-center transition-colors ${
                    profileConfig.backgroundType === 'solid'
                      ? 'border-rose-500 bg-rose-500/20 text-white font-bold'
                      : 'border-neutral-800 bg-neutral-900/50 text-neutral-400 hover:text-white'
                  }`}
                >
                  Siyah / Dolgu Renk
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. ÖNE ÇIKARILANLAR KAPAK STÜDYOSU (HIGHLIGHTS MAKER)   */}
      {/* ======================================================== */}
      {subTab === 'highlights' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Canvas Preview Area */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center p-6 sm:p-10 rounded-2xl bg-neutral-900/60 border border-neutral-800 relative">
            {/* Story / Square Frame Preview */}
            <div
              className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-neutral-800 bg-black flex items-center justify-center select-none"
              style={{
                width: highlightConfig.format === 'story-9-16' ? '250px' : '300px',
                height: highlightConfig.format === 'story-9-16' ? '444px' : '300px',
                background:
                  activeHighlight.bgType === 'gradient'
                    ? `linear-gradient(to bottom, ${activeHighlight.bgColor}, ${activeHighlight.gradientTo})`
                    : activeHighlight.bgColor,
              }}
            >
              {/* Highlight Circle with Dynamic Color Frame Ring */}
              <div
                className="relative rounded-full flex items-center justify-center overflow-hidden shadow-2xl transition-all duration-200"
                style={{
                  width: highlightConfig.format === 'story-9-16' ? '140px' : '170px',
                  height: highlightConfig.format === 'story-9-16' ? '140px' : '170px',
                  padding: isHighlightRingEnabled ? `${highlightThickness}px` : '2px',
                  background: isHighlightRingEnabled
                    ? getRingCssBackground(highlightActiveColors, highlightGradientMode)
                    : 'rgba(255, 255, 255, 0.25)',
                }}
              >
                {/* Inner Highlight Circle */}
                <div className="w-full h-full rounded-full bg-black flex items-center justify-center overflow-hidden">
                  {activeHighlight.customImageSrc ? (
                    <img
                      src={activeHighlight.customImageSrc}
                      alt={activeHighlight.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className="w-full h-full rounded-full flex items-center justify-center"
                      style={{
                        background:
                          activeHighlight.bgType === 'gradient'
                            ? `linear-gradient(to bottom, ${activeHighlight.bgColor}, ${activeHighlight.gradientTo})`
                            : activeHighlight.bgColor,
                      }}
                    >
                      <span
                        className="font-bold text-2xl font-sans"
                        style={{ color: activeHighlight.iconColor }}
                      >
                        {activeHighlight.title.substring(0, 2).toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Story top indicator */}
              {highlightConfig.format === 'story-9-16' && (
                <div className="absolute top-3 inset-x-4 flex items-center gap-1">
                  <div className="h-0.5 flex-1 bg-white/40 rounded-full" />
                </div>
              )}

              {/* Bottom Label Tag */}
              <div className="absolute bottom-4 inset-x-4 text-center">
                <span className="text-[11px] font-semibold text-white/90 bg-black/60 px-2.5 py-1 rounded-full backdrop-blur">
                  {activeHighlight.title}
                </span>
              </div>
            </div>

            {/* Notice */}
            <div className="mt-4 text-xs text-neutral-400 flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 text-rose-400" />
              <span>
                {highlightColorCount} renkli çerçeve kapağın ortasındaki güvenli daireye basılır, Instagram profilinde tam oturur.
              </span>
            </div>

            {/* Custom photo for active highlight */}
            <input
              ref={highlightFileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleHighlightPhotoUpload}
            />

            {/* Download Buttons */}
            <div className="mt-6 flex flex-wrap gap-2 justify-center">
              <button
                onClick={() => highlightFileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold border border-neutral-700 transition-colors"
              >
                <Camera className="h-4 w-4 text-rose-400" />
                <span>Bu Kapağa Görsel Yükle</span>
              </button>

              {activeHighlight.customImageSrc && (
                <button
                  onClick={() => setIsHighlightBgRemoverOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 hover:text-white text-xs font-semibold border border-rose-500/40 transition-colors shadow-sm"
                  title="Öne çıkarılan kapağın arka planını sil"
                >
                  <Eraser className="h-4 w-4 text-rose-400" />
                  <span>Arka Planı Sil</span>
                </button>
              )}

              <button
                onClick={handleDownloadSingleHighlight}
                disabled={isDownloading}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold border border-neutral-700 transition-colors"
              >
                <Download className="h-4 w-4 text-rose-400" />
                <span>Tek Bu Kapağı İndir</span>
              </button>

              <button
                onClick={handleDownloadAllHighlightsZip}
                disabled={isDownloading}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 via-amber-600 to-indigo-600 hover:opacity-95 text-white text-xs font-bold shadow-lg transition-all"
              >
                <Download className="h-4 w-4" />
                <span>Tüm Seti ZIP İndir ({highlightConfig.items.length} Kapak)</span>
              </button>

              <button
                onClick={onApplyToMockup}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white text-xs font-semibold border border-neutral-700 transition-colors"
              >
                <span>Mockup'ta Gör</span>
              </button>
            </div>
          </div>

          {/* Right Controls Panel */}
          <div className="lg:col-span-5 space-y-5 bg-neutral-900/60 p-5 rounded-2xl border border-neutral-800 text-xs">
            {/* 1. Öne Çıkarılanlar Renk Sayısı (1 - 5) ve Ayarları */}
            <div className="p-4 rounded-xl bg-neutral-950/80 border border-neutral-800 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <label className="font-bold uppercase tracking-wider text-white flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                    <span>Öne Çıkarılanlar Renk Sayısı (1 - 5)</span>
                  </label>
                  <p className="text-[11px] text-neutral-400 mt-0.5">
                    Kapaklar için kaç renkli çerçeve kullanmak istediğinizi belirleyin
                  </p>
                </div>
                <button
                  onClick={() => {
                    const toggled = !isHighlightRingEnabled;
                    const updated = [...highlightConfig.items];
                    updated[activeHighlightIndex] = {
                      ...updated[activeHighlightIndex],
                      ringEnabled: toggled,
                    };
                    onUpdateHighlightConfig({
                      ringEnabled: toggled,
                      items: updated,
                    });
                  }}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
                    isHighlightRingEnabled
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      : 'bg-neutral-800 text-neutral-400'
                  }`}
                >
                  {isHighlightRingEnabled ? 'Açık' : 'Kapalı'}
                </button>
              </div>

              {/* Segmented Button: 1, 2, 3, 4, 5 Renk */}
              <div className="grid grid-cols-5 gap-1.5 p-1 bg-neutral-900 rounded-xl border border-neutral-800">
                {([1, 2, 3, 4, 5] as ColorCount[]).map((count) => (
                  <button
                    key={count}
                    onClick={() => handleSetHighlightColorCount(count)}
                    className={`py-2 px-1 rounded-lg text-xs font-bold transition-all text-center ${
                      highlightColorCount === count
                        ? 'bg-rose-600 text-white shadow-md'
                        : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
                    }`}
                  >
                    {count} Renk
                  </button>
                ))}
              </div>

              {/* Transition Sharpness Switch (Only shown when 2+ colors) */}
              {highlightColorCount > 1 && (
                <div>
                  <div className="flex items-center justify-between text-[11px] text-neutral-400 mb-1.5">
                    <span className="font-semibold text-neutral-300 flex items-center gap-1">
                      <Zap className="h-3.5 w-3.5 text-amber-400" />
                      <span>Renk Geçiş Netliği</span>
                    </span>
                    <span className="text-[10px] text-rose-400 font-medium">
                      {highlightGradientMode === 'sharp' ? 'Belirgin & Keskin Duraklar' : 'Yumuşak Akıcı'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 p-1 bg-neutral-900 rounded-lg border border-neutral-800">
                    <button
                      onClick={() => {
                        const updated = [...highlightConfig.items];
                        updated[activeHighlightIndex] = {
                          ...updated[activeHighlightIndex],
                          ringGradientMode: 'sharp',
                        };
                        onUpdateHighlightConfig({
                          ringGradientMode: 'sharp',
                          items: updated,
                        });
                      }}
                      className={`py-1.5 px-2 rounded-md font-medium text-center transition-all ${
                        highlightGradientMode === 'sharp'
                          ? 'bg-rose-600 text-white font-bold shadow-sm'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      ⚡ Keskin & Belirgin (Önerilen)
                    </button>
                    <button
                      onClick={() => {
                        const updated = [...highlightConfig.items];
                        updated[activeHighlightIndex] = {
                          ...updated[activeHighlightIndex],
                          ringGradientMode: 'smooth',
                        };
                        onUpdateHighlightConfig({
                          ringGradientMode: 'smooth',
                          items: updated,
                        });
                      }}
                      className={`py-1.5 px-2 rounded-md font-medium text-center transition-all ${
                        highlightGradientMode === 'smooth'
                          ? 'bg-rose-600 text-white font-bold shadow-sm'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      🌊 Akıcı Dairesel
                    </button>
                  </div>
                </div>
              )}

              {/* Dynamic Color Cards based on highlightColorCount */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-wider text-neutral-400 font-semibold block">
                    Aktif {highlightColorCount} Renk Yuvası
                  </span>
                  {highlightColorCount > 1 && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={handleReverseHighlightColors}
                        title="Renk Sırasını Ters Çevir"
                        className="p-1 rounded bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 transition-colors"
                      >
                        <ArrowLeftRight className="h-3 w-3" />
                      </button>
                      <button
                        onClick={handleRotateHighlightColors}
                        title="Renkleri 1 Adım Döndür"
                        className="p-1 rounded bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 transition-colors"
                      >
                        <Shuffle className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>

                <div
                  className="grid gap-2"
                  style={{
                    gridTemplateColumns: `repeat(${highlightColorCount}, minmax(0, 1fr))`,
                  }}
                >
                  {highlightActiveColors.map((color, idx) => (
                    <div
                      key={idx}
                      className="p-2 rounded-lg bg-neutral-900 border border-neutral-800 flex flex-col items-center gap-1.5 hover:border-neutral-700 transition-colors"
                    >
                      <div className="flex items-center justify-between w-full px-1">
                        <span className="text-[10px] font-bold text-rose-400 font-mono">
                          #{idx + 1}
                        </span>
                        <span className="text-[9px] text-neutral-400 truncate">
                          {STEP_LABELS[idx]}
                        </span>
                      </div>
                      <div className="relative w-8 h-8 rounded-full shadow-md overflow-hidden cursor-pointer border-2 border-white/20 hover:scale-105 transition-transform">
                        <input
                          type="color"
                          value={color}
                          onChange={(e) => handleHighlightColorChange(idx, e.target.value)}
                          className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                        />
                        <div className="w-full h-full" style={{ backgroundColor: color }} />
                      </div>
                      <input
                        type="text"
                        value={color}
                        onChange={(e) => handleHighlightColorChange(idx, e.target.value)}
                        maxLength={7}
                        className="w-full bg-neutral-950 border border-neutral-800 rounded px-1 py-1 text-[10px] font-mono text-center text-white focus:outline-none focus:border-rose-500 uppercase"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Live Spectrum / Color Preview Bar */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-[10px] text-neutral-400">
                  <span>Kapak Çerçevesi Önizlemesi</span>
                  <span className="font-mono text-neutral-300">
                    {highlightColorCount === 1 ? 'Tek Renk' : `${highlightColorCount} Renkli Gradyan`}
                  </span>
                </div>
                <div
                  className="h-3.5 w-full rounded-md shadow-inner border border-neutral-800 relative overflow-hidden"
                  style={{
                    background:
                      highlightColorCount === 1
                        ? highlightActiveColors[0]
                        : highlightGradientMode === 'sharp'
                        ? `linear-gradient(90deg, ${highlightActiveColors
                            .map((c, i) => `${c} ${(i / highlightColorCount) * 100}% ${((i + 1) / highlightColorCount) * 100}%`)
                            .join(', ')})`
                        : `linear-gradient(90deg, ${highlightActiveColors.join(', ')})`,
                  }}
                />
              </div>

              {/* Ring Thickness Slider */}
              <div className="pt-2 border-t border-neutral-800/80 space-y-2">
                <div className="flex items-center justify-between text-neutral-400">
                  <span className="font-semibold text-neutral-300">Çerçeve Kalınlığı</span>
                  <span className="font-mono text-white font-bold">{highlightThickness} px</span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="24"
                  value={highlightThickness}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    const updated = [...highlightConfig.items];
                    updated[activeHighlightIndex] = {
                      ...updated[activeHighlightIndex],
                      ringThickness: val,
                    };
                    onUpdateHighlightConfig({
                      ringThickness: val,
                      items: updated,
                    });
                  }}
                  className="w-full accent-rose-500 h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              {/* Quick Actions: Sync from Profile & Apply to All */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-neutral-800">
                <button
                  onClick={handleCopyFromProfile}
                  className="flex items-center justify-center gap-1.5 p-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-neutral-800 transition-colors text-[11px] font-semibold"
                >
                  <Copy className="h-3.5 w-3.5 text-rose-400" />
                  <span>Profilden {profileColorCount} Rengi Al</span>
                </button>
                <button
                  onClick={handleApplyToAllHighlights}
                  className="flex items-center justify-center gap-1.5 p-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-neutral-800 transition-colors text-[11px] font-semibold"
                >
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Tüm Kapaklara Uygula</span>
                </button>
              </div>

              {copyFeedback && (
                <div className="p-2 rounded bg-emerald-500/20 text-emerald-300 text-[11px] text-center font-medium border border-emerald-500/30">
                  {copyFeedback}
                </div>
              )}

              {/* Curated Presets for Current Color Count */}
              <div className="pt-2 border-t border-neutral-800">
                <span className="text-[10px] text-neutral-400 font-semibold block mb-2">
                  {highlightColorCount} Renk İçin Hazır Paletler
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {PRESETS_BY_COUNT[highlightColorCount].map((p) => (
                    <button
                      key={p.name}
                      onClick={() => {
                        let newCols = [...p.colors];
                        while (newCols.length < 5) {
                          newCols.push(DEFAULT_5_COLORS[newCols.length]);
                        }
                        const updated = [...highlightConfig.items];
                        updated[activeHighlightIndex] = {
                          ...updated[activeHighlightIndex],
                          ringColorCount: highlightColorCount,
                          ringColors: newCols,
                        };
                        onUpdateHighlightConfig({
                          ringColorCount: highlightColorCount,
                          ringColors: newCols,
                          items: updated,
                        });
                      }}
                      className="flex items-center gap-2 p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 hover:border-neutral-700 transition-colors text-left group"
                    >
                      <div className="flex -space-x-1 shrink-0">
                        {p.colors.map((c, i) => (
                          <div
                            key={i}
                            className="w-3.5 h-3.5 rounded-full border border-black"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] text-neutral-300 font-medium truncate group-hover:text-white">
                        {p.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 2. Format & Ölçü Seçimi */}
            <div>
              <label className="font-semibold uppercase tracking-wider text-neutral-400 block mb-2">
                Öne Çıkarılan Kapak Formatı
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => onUpdateHighlightConfig({ format: 'story-9-16' })}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    highlightConfig.format === 'story-9-16'
                      ? 'border-rose-500 bg-rose-500/15 text-white font-medium ring-1 ring-rose-500/30'
                      : 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">1080 × 1920 px</span>
                    <span className="text-[10px] bg-rose-500/20 text-rose-300 px-1.5 py-0.5 rounded font-mono">
                      9:16 Hikaye
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-400 mt-1">
                    Instagram'ın tam boy hikaye kapak formatı
                  </p>
                </button>

                <button
                  onClick={() => onUpdateHighlightConfig({ format: 'square-1-1' })}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    highlightConfig.format === 'square-1-1'
                      ? 'border-rose-500 bg-rose-500/15 text-white font-medium ring-1 ring-rose-500/30'
                      : 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">1080 × 1080 px</span>
                    <span className="text-[10px] bg-neutral-800 text-neutral-300 px-1.5 py-0.5 rounded font-mono">
                      1:1 Kare
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-400 mt-1">
                    Ortalanmış kare kapak formatı
                  </p>
                </button>
              </div>
            </div>

            {/* 3. Kapak Seti Listesi & Düzenleme */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="font-semibold uppercase tracking-wider text-neutral-400 block">
                  Kapak Setiniz ({highlightConfig.items.length})
                </label>
                <button
                  onClick={handleAddHighlight}
                  className="flex items-center gap-1 text-[11px] text-rose-400 hover:text-rose-300 font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Kapak Ekle</span>
                </button>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                {highlightConfig.items.map((item, idx) => {
                  const ringCount = item.ringColorCount || highlightConfig.ringColorCount || 5;
                  const ringCols = (item.ringColors || highlightConfig.ringColors || DEFAULT_5_COLORS).slice(0, ringCount);
                  const ringMode = item.ringGradientMode || highlightConfig.ringGradientMode || 'sharp';
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveHighlightIndex(idx)}
                      className={`flex flex-col items-center gap-1 p-2 rounded-xl border shrink-0 transition-all ${
                        activeHighlightIndex === idx
                          ? 'border-rose-500 bg-rose-500/20 text-white ring-1 ring-rose-500'
                          : 'border-neutral-800 bg-neutral-900 text-neutral-400 hover:text-white'
                      }`}
                    >
                      <div
                        className="w-10 h-10 rounded-full p-[2.5px] flex items-center justify-center font-bold text-xs overflow-hidden"
                        style={{
                          background: getRingCssBackground(ringCols, ringMode),
                        }}
                      >
                        <div
                          className="w-full h-full rounded-full flex items-center justify-center"
                          style={{
                            background:
                              item.bgType === 'gradient'
                                ? `linear-gradient(to bottom, ${item.bgColor}, ${item.gradientTo})`
                                : item.bgColor,
                            color: item.iconColor,
                          }}
                        >
                          {item.title.substring(0, 2).toUpperCase()}
                        </div>
                      </div>
                      <span className="text-[10px] font-medium truncate max-w-[60px]">
                        {item.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Seçili Kapak Ayarları */}
            <div className="p-4 rounded-xl bg-neutral-950/60 border border-neutral-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">
                  Kapak #{activeHighlightIndex + 1}: {activeHighlight.title}
                </span>
                {highlightConfig.items.length > 1 && (
                  <button
                    onClick={() => handleDeleteHighlight(activeHighlightIndex)}
                    className="p-1 rounded text-neutral-500 hover:text-rose-400 transition-colors"
                    title="Kapağı Sil"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Title input */}
              <div>
                <label className="text-[10px] text-neutral-400 block mb-1">Kapak Başlığı</label>
                <input
                  type="text"
                  value={activeHighlight.title}
                  maxLength={15}
                  onChange={(e) => {
                    const updated = [...highlightConfig.items];
                    updated[activeHighlightIndex] = {
                      ...updated[activeHighlightIndex],
                      title: e.target.value,
                    };
                    onUpdateHighlightConfig({ items: updated });
                  }}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              {/* Background Color Presets */}
              <div>
                <label className="text-[10px] text-neutral-400 block mb-1">
                  Arka Plan Rengi / Gradyan
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { bg: '#171717', grad: '#000000', label: 'Koyu Füme' },
                    { bg: '#e11d48', grad: '#9333ea', label: 'Rose / Mor' },
                    { bg: '#0f172a', grad: '#1e3a8a', label: 'Gece Mavisi' },
                    { bg: '#f59e0b', grad: '#b45309', label: 'Altın / Amber' },
                    { bg: '#047857', grad: '#064e3b', label: 'Zümrüt Yeşil' },
                    { bg: '#ffffff', grad: '#e2e8f0', label: 'Temiz Beyaz' },
                  ].map((theme) => (
                    <button
                      key={theme.label}
                      onClick={() => {
                        const updated = [...highlightConfig.items];
                        updated[activeHighlightIndex] = {
                          ...updated[activeHighlightIndex],
                          bgType: 'gradient',
                          bgColor: theme.bg,
                          gradientTo: theme.grad,
                          iconColor: theme.bg === '#ffffff' ? '#000000' : '#ffffff',
                        };
                        onUpdateHighlightConfig({ items: updated });
                      }}
                      className="px-2 py-1 rounded text-[10px] bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition-colors flex items-center gap-1.5"
                    >
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{
                          background: `linear-gradient(to right, ${theme.bg}, ${theme.grad})`,
                        }}
                      />
                      <span>{theme.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Background Remover Modals */}
      <BackgroundRemoverModal
        isOpen={isProfileBgRemoverOpen}
        onClose={() => setIsProfileBgRemoverOpen(false)}
        imageSrc={profileConfig.imageSrc}
        onApply={(newSrc) => onUpdateProfileConfig({ imageSrc: newSrc })}
        title="Profil Fotoğrafı Arka Planını Sil"
      />

      {activeHighlight.customImageSrc && (
        <BackgroundRemoverModal
          isOpen={isHighlightBgRemoverOpen}
          onClose={() => setIsHighlightBgRemoverOpen(false)}
          imageSrc={activeHighlight.customImageSrc}
          onApply={(newSrc) => {
            const updated = [...highlightConfig.items];
            updated[activeHighlightIndex] = {
              ...updated[activeHighlightIndex],
              customImageSrc: newSrc,
            };
            onUpdateHighlightConfig({ items: updated });
          }}
          title={`Kapak #${activeHighlightIndex + 1} Arka Planını Sil`}
        />
      )}
    </div>
  );
};
