import React, { useRef } from 'react';
import { Upload, Image as ImageIcon, Sparkles, Check, Eraser } from 'lucide-react';
import { SAMPLE_ARTWORKS } from '../data/samples';
import { SampleArtwork } from '../types/grid';

interface SamplePickerProps {
  currentImageUrl: string;
  onSelectSample: (sample: SampleArtwork) => void;
  onUploadFile: (file: File) => void;
  onOpenBgRemover?: () => void;
}

export const SamplePicker: React.FC<SamplePickerProps> = ({
  currentImageUrl,
  onSelectSample,
  onUploadFile,
  onOpenBgRemover,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onUploadFile(e.target.files[0]);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800/80 bg-neutral-900/50 px-4 py-2.5 text-xs">
      <div className="flex items-center gap-2 text-neutral-400">
        <Sparkles className="h-4 w-4 text-rose-400" />
        <span className="font-medium text-neutral-300">Hazır Örnek Afişler:</span>
        <div className="flex flex-wrap items-center gap-1.5 ml-1">
          {SAMPLE_ARTWORKS.map((sample) => {
            const isSelected = currentImageUrl === sample.url;
            return (
              <button
                key={sample.id}
                onClick={() => onSelectSample(sample)}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs transition-all ${
                  isSelected
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 font-medium'
                    : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700 hover:text-white border border-neutral-700/60'
                }`}
              >
                {isSelected && <Check className="h-3 w-3 text-rose-400" />}
                <span>{sample.title}</span>
                <span className="text-[10px] text-neutral-400 font-mono">({sample.recommendedGrid.cols}x{sample.recommendedGrid.rows})</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2">
        {onOpenBgRemover && (
          <button
            onClick={onOpenBgRemover}
            className="flex items-center gap-1.5 rounded-md bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 hover:text-white px-3 py-1 font-semibold transition-colors border border-rose-500/40 shadow-sm"
            title="Mevcut afişin arka planını sil ve şeffaflaştır"
          >
            <Eraser className="h-3.5 w-3.5 text-rose-400" />
            <span>Arka Planı Sil</span>
          </button>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1.5 rounded-md bg-neutral-800 hover:bg-neutral-700 text-white px-3 py-1 font-medium transition-colors border border-neutral-700"
        >
          <Upload className="h-3.5 w-3.5 text-rose-400" />
          <span>Kendi Görselini Yükle</span>
        </button>
      </div>
    </div>
  );
};
