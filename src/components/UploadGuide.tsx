import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Copy,
  Check,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { GridConfig, SlicedTile } from '../types/grid';

interface UploadGuideProps {
  tiles: SlicedTile[];
  config: GridConfig;
  onDownloadTile: (tile: SlicedTile) => void;
  onDownloadAll: () => void;
  isProcessing: boolean;
}

export const UploadGuide: React.FC<UploadGuideProps> = ({
  tiles,
  config,
  onDownloadTile,
  onDownloadAll,
  isProcessing,
}) => {
  const [completedTiles, setCompletedTiles] = useState<Record<number, boolean>>({});
  const [copiedCaption, setCopiedCaption] = useState(false);

  // Toggle completed status for a post
  const toggleTileCompleted = (order: number) => {
    setCompletedTiles((prev) => ({
      ...prev,
      [order]: !prev[order],
    }));
  };

  const sampleCaption = `Büyük afiş serimizin parçası! 🎨✨ (${tiles.length} parça)\nBütün görseli tek parça halinde görmek için profilime göz atın 👉\n.\n.\n#instagramgrid #puzzlefeed #afis #${config.tileWidth}x${config.tileHeight} #instamosaic #gridmaker`;

  const handleCopyCaption = () => {
    navigator.clipboard.writeText(sampleCaption);
    setCopiedCaption(true);
    setTimeout(() => setCopiedCaption(false), 2000);
  };

  const completedCount = Object.values(completedTiles).filter(Boolean).length;
  const progressPercent = tiles.length > 0 ? Math.round((completedCount / tiles.length) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      {/* 1. Critical Explanation Box */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-rose-950/40 via-neutral-900 to-amber-950/30 border border-rose-500/30 shadow-lg">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 shrink-0 mt-0.5">
            <AlertCircle className="h-6 w-6" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-base font-bold text-white">
              Instagram Yükleme Sırası Neden Tersine İşler?
            </h3>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              Instagram profil akışında paylaştığınız en yeni gönderi daima <strong className="text-white">sol üst köşede</strong> yer alır.
              Daha önce paylaştığınız gönderiler ise sağa ve aşağıya doğru kayar. Bu yüzden afişinizin doğru birleşmesi için
              gönderileri <strong className="text-rose-400">1. Parça'dan (En Sağ Alt)</strong> başlayıp{' '}
              <strong className="text-rose-400">{tiles.length}. Parça'ya (En Sol Üst)</strong> kadar sırayla yüklemelisiniz.
            </p>
          </div>
        </div>
      </div>

      {/* Anti-Crop Banner */}
      <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/40 flex items-start gap-3">
        <span className="text-xl">⚠️</span>
        <div className="space-y-1 text-xs text-amber-200">
          <p className="font-bold text-amber-100 text-sm">
            Instagram'da Fotoğrafın Kırpılmasını Engelleme Kuralı:
          </p>
          <p className="leading-relaxed">
            Instagram uygulamasında (+) ile fotoğrafı seçtiğinizde sol alt köşedeki <strong>&lt; &gt; (Genişlet / İki yana ok)</strong> simgesine dokunmayı unutmayın!
            Dokunmadığınızda Instagram dikey fotoğrafları otomatik olarak 1:1 kareye kırpar. Profil sayfasında da sıfır kırpılma için <strong>1080×1080 Kare Izgara</strong> modunu kullanabilirsiniz.
          </p>
        </div>
      </div>

      {/* 2. Ready-to-copy Caption & Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Caption Box */}
        <div className="md:col-span-2 p-4 rounded-xl bg-neutral-900/70 border border-neutral-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Hazır Gönderi Açıklaması & Etiketler
            </span>
            <button
              onClick={handleCopyCaption}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-medium transition-colors border border-neutral-700"
            >
              {copiedCaption ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedCaption ? 'Kopyalandı!' : 'Metni Kopyala'}</span>
            </button>
          </div>
          <p className="text-xs text-neutral-300 bg-black/40 p-2.5 rounded-lg border border-neutral-800/80 font-mono whitespace-pre-line">
            {sampleCaption}
          </p>
        </div>

        {/* Progress & ZIP Download */}
        <div className="p-4 rounded-xl bg-neutral-900/70 border border-neutral-800 flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-neutral-400 font-medium">Yükleme İlerlemesi</span>
              <span className="font-mono text-rose-400 font-bold">
                {completedCount} / {tiles.length} ({progressPercent}%)
              </span>
            </div>
            <div className="w-full bg-neutral-800 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-rose-500 to-amber-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <button
            onClick={onDownloadAll}
            disabled={isProcessing}
            className="w-full py-2.5 px-3 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2"
          >
            <Download className="h-4 w-4" />
            <span>Tümünü ZIP İndir</span>
          </button>
        </div>
      </div>

      {/* 3. Sequential Post List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">
            Yükleme Sırasına Göre Gönderi Listesi
          </h4>
          <span className="text-xs text-neutral-400">
            Telefonunuzdan yükledikçe yanındaki kutucuğu işaretleyin
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {tiles.map((tile) => {
            const isCompleted = !!completedTiles[tile.uploadOrder];
            return (
              <div
                key={tile.id}
                onClick={() => toggleTileCompleted(tile.uploadOrder)}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                  isCompleted
                    ? 'border-emerald-500/40 bg-emerald-950/20 opacity-80'
                    : 'border-neutral-800 bg-neutral-900/60 hover:border-neutral-700'
                }`}
              >
                {/* Checkbox */}
                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors shrink-0 ${
                    isCompleted
                      ? 'bg-emerald-600 text-white'
                      : 'border-2 border-neutral-600 text-transparent hover:border-neutral-400'
                  }`}
                >
                  <Check className="h-4 w-4" />
                </div>

                {/* Thumbnail */}
                <div
                  className="w-14 shrink-0 rounded-lg overflow-hidden bg-black border border-neutral-800"
                  style={{
                    aspectRatio: `${tile.width} / ${tile.height}`,
                  }}
                >
                  <img
                    src={tile.dataUrl}
                    alt={tile.fileName}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-rose-400 text-xs">
                      #{tile.uploadOrder}. Gönderi
                    </span>
                    {tile.uploadOrder === 1 && (
                      <span className="text-[9px] bg-rose-500/20 text-rose-300 font-bold px-1.5 py-0.2 rounded">
                        İLK
                      </span>
                    )}
                    {tile.uploadOrder === tiles.length && (
                      <span className="text-[9px] bg-amber-500/20 text-amber-300 font-bold px-1.5 py-0.2 rounded">
                        SON
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-neutral-400 font-mono truncate mt-0.5">
                    {tile.fileName}
                  </div>
                  <div className="text-[10px] text-neutral-500">
                    {tile.width} × {tile.height} px
                  </div>
                </div>

                {/* Individual Download Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDownloadTile(tile);
                  }}
                  title="Bu parçayı indir"
                  className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-colors shrink-0"
                >
                  <Download className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
