import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Header } from './components/Header';
import { SamplePicker } from './components/SamplePicker';
import { EditorCanvas } from './components/EditorCanvas';
import { GridControls } from './components/GridControls';
import { InstagramMockup } from './components/InstagramMockup';
import { UploadGuide } from './components/UploadGuide';
import { TileModal } from './components/TileModal';
import { AntiCropModal } from './components/AntiCropModal';
import { ProfileStudio } from './components/ProfileStudio';
import { BackgroundRemoverModal } from './components/BackgroundRemoverModal';
import { SinglePhotoResizer } from './components/SinglePhotoResizer';
import { BugReportModal } from './components/BugReportModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { GridConfig, SlicedTile, SampleArtwork, ProfilePictureConfig, HighlightConfig } from './types/grid';
import { SAMPLE_ARTWORKS } from './data/samples';
import { sliceGrid, downloadTile, downloadAllTilesAsZip } from './utils/slicer';

const DEFAULT_CONFIG: GridConfig = {
  cols: 3,
  rows: 3,
  tileWidth: 1080,
  tileHeight: 1350, // 4:5 vertical portrait (Instagram's new standard)
  aspectRatioPreset: 'portrait-4-5',
  lockAspectRatio: false,
  showSafeZone: false,
  profileGridStyle: 'vertical-4-5',
  mode: 'feed-grid',
  fitMode: 'cover',
  backgroundColor: '#000000',
  backgroundType: 'solid',
  zoom: 1,
  panX: 0,
  panY: 0,
  rotation: 0,
  flipH: false,
  flipV: false,
  exportFormat: 'image/png',
  exportQuality: 0.95,
};

export default function App() {
  const [currentImage, setCurrentImage] = useState<string>(SAMPLE_ARTWORKS[0].url);
  const [config, setConfig] = useState<GridConfig>(DEFAULT_CONFIG);
  const [tiles, setTiles] = useState<SlicedTile[]>([]);
  const [activeTab, setActiveTab] = useState<'editor' | 'single' | 'mockup' | 'guide' | 'studio'>('editor');
  const [selectedTile, setSelectedTile] = useState<SlicedTile | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<number>(0);
  const [isSlicingPreview, setIsSlicingPreview] = useState(false);
  const [isAntiCropModalOpen, setIsAntiCropModalOpen] = useState(false);
  const [isMainBgRemoverOpen, setIsMainBgRemoverOpen] = useState(false);
  const [isBugReportOpen, setIsBugReportOpen] = useState(false);

  // Profile Picture (Avatar) Config
  const [profileConfig, setProfileConfig] = useState<ProfilePictureConfig>({
    resolution: 1080,
    zoom: 1,
    panX: 0,
    panY: 0,
    rotation: 0,
    ringStyle: 'custom',
    ringColorCount: 5,
    ringColors: ['#fbbf24', '#f97316', '#e11d48', '#8b5cf6', '#06b6d4'],
    ringGradientMode: 'sharp',
    ringThickness: 12,
    backgroundColor: '#000000',
    backgroundType: 'solid',
    imageSrc: SAMPLE_ARTWORKS[0].url,
  });

  // Story Highlights Config
  const [highlightConfig, setHighlightConfig] = useState<HighlightConfig>({
    format: 'story-9-16',
    activeItemIndex: 0,
    ringEnabled: true,
    ringColorCount: 5,
    ringColors: ['#fbbf24', '#f97316', '#e11d48', '#8b5cf6', '#06b6d4'],
    ringGradientMode: 'sharp',
    ringThickness: 10,
    items: [
      { id: 'hl-1', title: 'Afişler', iconName: 'Sparkles', bgColor: '#171717', iconColor: '#e11d48', bgType: 'gradient', gradientTo: '#000000', ringEnabled: true, ringColorCount: 5, ringColors: ['#fbbf24', '#f97316', '#e11d48', '#8b5cf6', '#06b6d4'], ringGradientMode: 'sharp', ringThickness: 10 },
      { id: 'hl-2', title: 'Tasarım', iconName: 'Palette', bgColor: '#0f172a', iconColor: '#38bdf8', bgType: 'gradient', gradientTo: '#1e3a8a', ringEnabled: true, ringColorCount: 5, ringColors: ['#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#f43f5e'], ringGradientMode: 'sharp', ringThickness: 10 },
      { id: 'hl-3', title: 'Süreç', iconName: 'Layers', bgColor: '#171717', iconColor: '#f59e0b', bgType: 'gradient', gradientTo: '#000000', ringEnabled: true, ringColorCount: 5, ringColors: ['#fef08a', '#facc15', '#f59e0b', '#d97706', '#92400e'], ringGradientMode: 'sharp', ringThickness: 10 },
      { id: 'hl-4', title: 'Projeler', iconName: 'Briefcase', bgColor: '#064e3b', iconColor: '#34d399', bgType: 'gradient', gradientTo: '#022c22', ringEnabled: true, ringColorCount: 5, ringColors: ['#34d399', '#10b981', '#059669', '#0d9488', '#0284c7'], ringGradientMode: 'sharp', ringThickness: 10 },
    ],
  });

  // Update tiles whenever config or image changes
  useEffect(() => {
    let isCancelled = false;
    const timer = setTimeout(async () => {
      try {
        setIsSlicingPreview(true);
        const sliced = await sliceGrid(currentImage, config);
        if (!isCancelled) {
          setTiles(sliced);
        }
      } catch (err) {
        console.error('Izgara kesim hatası:', err);
      } finally {
        if (!isCancelled) {
          setIsSlicingPreview(false);
        }
      }
    }, 150);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [currentImage, config]);

  const handleConfigChange = (updater: Partial<GridConfig>) => {
    setConfig((prev) => ({ ...prev, ...updater }));
  };

  const handleResetPosition = () => {
    setConfig((prev) => ({
      ...prev,
      zoom: 1,
      panX: 0,
      panY: 0,
      rotation: 0,
      flipH: false,
      flipV: false,
    }));
  };

  const handleResetAll = () => {
    setConfig(DEFAULT_CONFIG);
  };

  const handleSelectSample = (sample: SampleArtwork) => {
    setCurrentImage(sample.url);
    setConfig((prev) => ({
      ...prev,
      cols: sample.recommendedGrid.cols,
      rows: sample.recommendedGrid.rows,
      zoom: 1,
      panX: 0,
      panY: 0,
      rotation: 0,
      flipH: false,
      flipV: false,
    }));
  };

  const handleUploadFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (typeof e.target?.result === 'string') {
        setCurrentImage(e.target.result);
        handleResetPosition();
      }
    };
    reader.readAsDataURL(file);
  };

  // Handle ZIP Download of all tiles
  const handleDownloadAll = async () => {
    if (tiles.length === 0 || isProcessing) return;
    try {
      setIsProcessing(true);
      setDownloadProgress(10);

      // Re-slice with master resolution to ensure maximum fidelity
      const hdTiles = await sliceGrid(currentImage, config, (progress) => {
        setDownloadProgress(Math.round(progress * 0.7));
      });

      const zipTitle = `Instagram_Izgara_${config.cols}x${config.rows}_${config.tileWidth}x${config.tileHeight}.zip`;

      await downloadAllTilesAsZip(hdTiles, config, zipTitle, (percent) => {
        setDownloadProgress(70 + Math.round(percent * 0.3));
      });

      // Celebration confetti
      try {
        confetti({
          particleCount: 90,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {
        // ignore
      }
    } catch (err) {
      console.error('ZIP indirme hatası:', err);
    } finally {
      setIsProcessing(false);
      setDownloadProgress(0);
    }
  };

  const handleDownloadSingleTile = (tile: SlicedTile) => {
    downloadTile(tile);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans">
      {/* 1. Header */}
      <Header
        config={config}
        totalTiles={config.cols * config.rows}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onDownloadAll={handleDownloadAll}
        onReset={handleResetAll}
        onOpenAntiCropGuide={() => setIsAntiCropModalOpen(true)}
        onOpenBugReport={() => setIsBugReportOpen(true)}
        isProcessing={isProcessing}
      />

      {/* 2. Sample Artworks & File Upload Quick Bar */}
      <SamplePicker
        currentImageUrl={currentImage}
        onSelectSample={handleSelectSample}
        onUploadFile={handleUploadFile}
        onOpenBgRemover={() => setIsMainBgRemoverOpen(true)}
      />

      {/* 3. Main Workspace Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {activeTab === 'editor' && (
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
            {/* Left: Interactive Canvas Viewport */}
            <div className="lg:col-span-8 xl:col-span-9 flex flex-col border-b lg:border-b-0 lg:border-r border-neutral-800 bg-neutral-950">
              <EditorCanvas
                imageSrc={currentImage}
                config={config}
                onChangeConfig={handleConfigChange}
                onOpenAntiCropGuide={() => setIsAntiCropModalOpen(true)}
                onSwitchToSquare={() =>
                  handleConfigChange({
                    tileWidth: 1080,
                    tileHeight: 1080,
                    aspectRatioPreset: 'square-1-1',
                  })
                }
                onTileClick={(info) => {
                  const match = tiles.find(
                    (t) => t.row === info.row && t.col === info.col
                  );
                  if (match) setSelectedTile(match);
                }}
              />
            </div>

            {/* Right: Grid Controls Sidebar */}
            <div className="lg:col-span-4 xl:col-span-3 overflow-y-auto bg-neutral-950/80 backdrop-blur">
              <GridControls
                config={config}
                onChange={handleConfigChange}
                onResetPosition={handleResetPosition}
              />
            </div>
          </div>
        )}

        {activeTab === 'single' && (
          <div className="flex-1 overflow-y-auto py-4">
            <SinglePhotoResizer
              currentImageSrc={currentImage}
              onSendToGrid={(newSrc) => {
                setCurrentImage(newSrc);
                setActiveTab('editor');
              }}
              onSendToProfile={(newSrc) => {
                setProfileConfig((prev) => ({ ...prev, imageSrc: newSrc }));
                setActiveTab('studio');
              }}
              onUpdateMainImage={(newSrc) => setCurrentImage(newSrc)}
            />
          </div>
        )}

        {activeTab === 'mockup' && (
          <div className="flex-1 overflow-y-auto">
            <InstagramMockup
              tiles={tiles}
              config={config}
              profilePictureSrc={profileConfig.imageSrc}
              profileRingColors={profileConfig.ringColors}
              profileRingColorCount={profileConfig.ringColorCount}
              profileRingMode={profileConfig.ringGradientMode}
              highlights={highlightConfig.items}
              highlightRingColors={highlightConfig.ringColors}
              highlightRingColorCount={highlightConfig.ringColorCount}
              highlightRingMode={highlightConfig.ringGradientMode}
              highlightRingEnabled={highlightConfig.ringEnabled}
              onNavigateToStudio={() => setActiveTab('studio')}
              onTileClick={(tile) => setSelectedTile(tile)}
              onDownloadTile={handleDownloadSingleTile}
            />
          </div>
        )}

        {activeTab === 'guide' && (
          <div className="flex-1 overflow-y-auto py-6">
            <UploadGuide
              tiles={tiles}
              config={config}
              onDownloadTile={handleDownloadSingleTile}
              onDownloadAll={handleDownloadAll}
              isProcessing={isProcessing}
            />
          </div>
        )}

        {activeTab === 'studio' && (
          <div className="flex-1 overflow-y-auto py-4">
            <ProfileStudio
              profileConfig={profileConfig}
              onUpdateProfileConfig={(updater) => setProfileConfig((prev) => ({ ...prev, ...updater }))}
              highlightConfig={highlightConfig}
              onUpdateHighlightConfig={(updater) => setHighlightConfig((prev) => ({ ...prev, ...updater }))}
              onApplyToMockup={() => setActiveTab('mockup')}
            />
          </div>
        )}
      </main>

      {/* 4. Single Tile Detail Modal */}
      <TileModal
        tile={selectedTile}
        config={config}
        totalTiles={config.cols * config.rows}
        onClose={() => setSelectedTile(null)}
        onDownload={handleDownloadSingleTile}
      />

      {/* 5. Anti-Crop Guide Modal */}
      <AntiCropModal
        isOpen={isAntiCropModalOpen}
        onClose={() => setIsAntiCropModalOpen(false)}
        config={config}
        onApplyPreset={(w, h, preset) =>
          handleConfigChange({
            tileWidth: w,
            tileHeight: h,
            aspectRatioPreset: preset,
          })
        }
      />

      {/* 6. Main Poster Background Remover Modal */}
      <BackgroundRemoverModal
        isOpen={isMainBgRemoverOpen}
        onClose={() => setIsMainBgRemoverOpen(false)}
        imageSrc={currentImage}
        onApply={(newSrc) => setCurrentImage(newSrc)}
        title="Görselin Arka Planını Sil"
      />

      {/* 7. Bug Report & Feedback Modal */}
      <BugReportModal
        isOpen={isBugReportOpen}
        onClose={() => setIsBugReportOpen(false)}
      />

      {/* 8. Offline Connectivity Indicator */}
      <OfflineIndicator />

      {/* 5. Processing / Exporting Modal Overlay */}
      {isProcessing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-neutral-900 border border-neutral-800 p-6 shadow-2xl text-center space-y-4">
            <div className="relative mx-auto w-16 h-16 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-rose-500/20" />
              <div className="absolute inset-0 rounded-full border-4 border-rose-500 border-t-transparent animate-spin" />
              <span className="font-mono text-xs font-bold text-rose-400">
                {downloadProgress}%
              </span>
            </div>
            <div>
              <h4 className="text-base font-bold text-white">
                Instagram Afişi Hazırlanıyor
              </h4>
              <p className="text-xs text-neutral-400 mt-1">
                {config.cols * config.rows} adet yüksek çözünürlüklü ({config.tileWidth}×{config.tileHeight} px) parça kesiliyor ve ZIP arşivine ekleniyor...
              </p>
            </div>
            <div className="w-full bg-neutral-800 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-rose-500 to-amber-500 h-full rounded-full transition-all duration-200"
                style={{ width: `${downloadProgress}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
