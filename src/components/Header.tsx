import React from 'react';
import { Download, Sparkles, Grid3X3, Smartphone, ListOrdered, RefreshCw, Camera, Maximize2, Bug } from 'lucide-react';
import { GridConfig } from '../types/grid';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  config: GridConfig;
  totalTiles: number;
  activeTab: 'editor' | 'single' | 'mockup' | 'guide' | 'studio';
  setActiveTab: (tab: 'editor' | 'single' | 'mockup' | 'guide' | 'studio') => void;
  onDownloadAll: () => void;
  onReset: () => void;
  onOpenAntiCropGuide: () => void;
  onOpenBugReport: () => void;
  isProcessing: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  config,
  totalTiles,
  activeTab,
  setActiveTab,
  onDownloadAll,
  onReset,
  onOpenAntiCropGuide,
  onOpenBugReport,
  isProcessing,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-neutral-800 bg-neutral-950/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-3 sm:px-5">
        {/* Zone 1: Brand title & single-line resolution indicator */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white shadow-md shadow-rose-950/50">
            <Grid3X3 className="h-5 w-5" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-base font-bold tracking-tight text-white whitespace-nowrap">
              InstaGrid Studio
            </span>
            <span className="hidden 2xl:inline-block text-xs font-mono text-neutral-400 border border-neutral-800 rounded px-2 py-0.5">
              {config.tileWidth}×{config.tileHeight} px
            </span>
          </div>
        </div>

        {/* Zone 2: Navigation tabs */}
        <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto py-1">
          <button
            onClick={() => setActiveTab('editor')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'editor'
                ? 'bg-neutral-800 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
            }`}
          >
            <Grid3X3 className="h-4 w-4" />
            <span>Izgara Editörü</span>
          </button>

          <button
            onClick={() => setActiveTab('single')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'single'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
            }`}
          >
            <Maximize2 className="h-4 w-4" />
            <span>Tek Fotoğraf Boyutlandır</span>
          </button>

          <button
            onClick={() => setActiveTab('mockup')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'mockup'
                ? 'bg-neutral-800 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
            }`}
          >
            <Smartphone className="h-4 w-4" />
            <span>Profil Önizleme</span>
          </button>

          <button
            onClick={() => setActiveTab('guide')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'guide'
                ? 'bg-neutral-800 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
            }`}
          >
            <ListOrdered className="h-4 w-4" />
            <span>Yükleme Sırası</span>
            <span className="text-[11px] font-mono text-rose-400 font-semibold ml-0.5">
              ({totalTiles})
            </span>
          </button>

          <button
            onClick={() => setActiveTab('studio')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'studio'
                ? 'bg-neutral-800 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
            }`}
          >
            <Camera className="h-4 w-4" />
            <span>Profil & Öne Çıkarma</span>
          </button>
        </nav>

        {/* Zone 3: Primary action button, Install, Bug Report, Anti-Crop Guide & Reset */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <PWAInstallButton />

          <button
            onClick={onOpenBugReport}
            title="Hata Bildir / Geri Bildirim (yasin-savas18@hotmail.com)"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-medium transition-colors whitespace-nowrap"
          >
            <Bug className="h-3.5 w-3.5 text-amber-400" />
            <span className="hidden sm:inline">Hata Bildir</span>
          </button>

          <button
            onClick={onOpenAntiCropGuide}
            title="Instagram Kırpılma Önleme Rehberi"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-medium transition-colors whitespace-nowrap"
          >
            <Sparkles className="h-3.5 w-3.5 text-rose-400" />
            <span className="hidden xl:inline">Kırpılma Çözümü</span>
          </button>

          <button
            onClick={onReset}
            title="Ayarları Sıfırla"
            className="hidden md:flex items-center justify-center h-9 w-9 rounded-lg border border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
          </button>

          <button
            onClick={onDownloadAll}
            disabled={isProcessing}
            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-rose-600 to-amber-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-rose-950/40 hover:from-rose-500 hover:to-amber-500 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            <span>{isProcessing ? 'İşleniyor...' : `Tümünü İndir (${totalTiles} Parça ZIP)`}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
