import React from 'react';
import { X, Download, Share2, Copy, Check, Hash, Grid } from 'lucide-react';
import { SlicedTile, GridConfig } from '../types/grid';

interface TileModalProps {
  tile: SlicedTile | null;
  config: GridConfig;
  totalTiles: number;
  onClose: () => void;
  onDownload: (tile: SlicedTile) => void;
}

export const TileModal: React.FC<TileModalProps> = ({
  tile,
  config,
  totalTiles,
  onClose,
  onDownload,
}) => {
  if (!tile) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-800">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-md bg-rose-500/20 text-rose-400 font-mono font-bold text-xs">
              #{tile.uploadOrder}
            </span>
            <h3 className="text-sm font-bold text-white">
              {tile.uploadOrder}. Gönderi Detayı
            </h3>
            <span className="text-xs text-neutral-400">
              ({totalTiles} parçadan biri)
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 flex flex-col items-center">
          {/* Tile Preview in Aspect Ratio */}
          <div
            className="w-64 max-w-full rounded-xl overflow-hidden shadow-lg border border-neutral-800 bg-black"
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

          {/* Metadata badges */}
          <div className="mt-4 grid grid-cols-2 gap-2 w-full text-xs">
            <div className="p-2.5 rounded-lg bg-neutral-950/60 border border-neutral-800/80">
              <span className="text-neutral-500 block text-[10px] uppercase">Çözünürlük</span>
              <span className="font-mono font-bold text-neutral-200">
                {tile.width} × {tile.height} px
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-neutral-950/60 border border-neutral-800/80">
              <span className="text-neutral-500 block text-[10px] uppercase">Konum</span>
              <span className="font-mono font-bold text-neutral-200">
                Satır {tile.row + 1}, Sütun {tile.col + 1}
              </span>
            </div>
          </div>

          <div className="mt-3 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 w-full text-center">
            {tile.uploadOrder === 1 ? (
              <p>
                🔥 <strong>DİKKAT:</strong> Bu parça Instagram'a <strong>İLK</strong> olarak yüklenmelidir!
              </p>
            ) : tile.uploadOrder === totalTiles ? (
              <p>
                🎉 <strong>SON ADIM:</strong> Bu parça en son yüklenerek afişi tamamlayacaktır!
              </p>
            ) : (
              <p>
                Instagram'a <strong>{tile.uploadOrder}. sırada</strong> yükleyin.
              </p>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-neutral-800 bg-neutral-950/40">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-medium text-neutral-400 hover:text-white transition-colors"
          >
            Kapat
          </button>
          <button
            onClick={() => onDownload(tile)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-md transition-all"
          >
            <Download className="h-4 w-4" />
            <span>Bu Parçayı İndir ({tile.width}x{tile.height})</span>
          </button>
        </div>
      </div>
    </div>
  );
};
