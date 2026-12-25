import React from 'react';
import {
  X,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Maximize2,
  Check,
  Smartphone,
  Sparkles,
  HelpCircle,
} from 'lucide-react';
import { GridConfig } from '../types/grid';

interface AntiCropModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: GridConfig;
  onApplyPreset: (tileWidth: number, tileHeight: number, presetId: any) => void;
}

export const AntiCropModal: React.FC<AntiCropModalProps> = ({
  isOpen,
  onClose,
  config,
  onApplyPreset,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl text-neutral-100 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-950/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Instagram Kırpılma Sorunu & Kesin Çözüm Rehberi
              </h3>
              <p className="text-xs text-neutral-400">
                Instagram'a yüklerken neden kırpıldığını ve nasıl önleyeceğinizi öğrenin
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Visual Illustration of The Instagram Upload Screen Trap */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Visual Box 1: The < > Expand button */}
            <div className="p-4 rounded-2xl bg-neutral-950 border border-rose-500/40 relative space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  1. Tehlike: Otomatik Kare Kırpma
                </span>
                <span className="text-[10px] bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded font-mono">
                  Instagram Hatası
                </span>
              </div>

              {/* Mockup Instagram Upload Composer */}
              <div className="relative rounded-xl border border-neutral-800 bg-neutral-900 p-3 overflow-hidden">
                <div className="text-[10px] text-neutral-400 flex items-center justify-between pb-2 border-b border-neutral-800">
                  <span>Yeni Gönderi</span>
                  <span className="text-rose-400 font-bold">İleri</span>
                </div>

                <div className="relative mt-2 aspect-square rounded-lg bg-neutral-950 border border-neutral-800 overflow-hidden flex items-center justify-center">
                  <div className="absolute inset-0 bg-gradient-to-tr from-rose-950/60 to-purple-950/40 flex items-center justify-center text-xs text-neutral-400">
                    Fotoğraf Önizleme
                  </div>

                  {/* Highlighted < > button */}
                  <div className="absolute bottom-2 left-2 z-10 flex items-center gap-1.5">
                    <div className="relative">
                      <div className="w-8 h-8 rounded-full bg-black/90 border-2 border-rose-400 text-rose-400 flex items-center justify-center font-bold text-xs shadow-lg animate-pulse">
                        <Maximize2 className="h-4 w-4" />
                      </div>
                      <div className="absolute -inset-1 rounded-full border border-rose-400/50 animate-ping" />
                    </div>
                    <span className="text-[10px] font-bold text-rose-300 bg-black/90 px-1.5 py-0.5 rounded border border-rose-500/40 shadow">
                      Buraya Dokunun!
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-neutral-300 leading-relaxed">
                Instagram fotoğraf seçildiğinde <strong className="text-white">varsayılan olarak kareye (1:1) yakınlaştırır</strong>.
                Sol alttaki <strong className="text-rose-400">&lt; &gt; (Genişlet)</strong> butonuna basmazsanız veya iki parmakla küçültmezseniz
                fotoğrafın üstü ve altı otomatik kesilir!
              </p>
            </div>

            {/* Visual Box 2: Profile Grid Crop */}
            <div className="p-4 rounded-2xl bg-neutral-950 border border-amber-500/40 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Smartphone className="h-3.5 w-3.5" />
                  2. Tehlike: Profil Izgarası
                </span>
                <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded font-mono">
                  Profil Formatı
                </span>
              </div>

              <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-3 space-y-2">
                <div className="text-[10px] text-neutral-400 pb-1 border-b border-neutral-800">
                  Instagram Profil Görünümü (3x3 Izgara)
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                    <div
                      key={i}
                      className="aspect-square bg-neutral-950 border border-amber-500/30 rounded flex items-center justify-center text-[10px] font-mono text-amber-300/80"
                    >
                      1:1 Kare
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-xs text-neutral-300 leading-relaxed">
                Instagram profilleri (özellikle eski düzende) gönderileri <strong className="text-white">1:1 kare</strong> kutucuklarda gösterir.
                Eğer 1080×1350 dikey yüklerseniz, profilde üst ve alt kısımlar gizlendiği için sıralar arasında 270 piksellik kopukluk meydana gelir!
              </p>
            </div>
          </div>

          {/* Solution Selector */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Sorunu Çözmek İçin Hangi Modu Kullanmak İstiyorsunuz?
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Option A: Recommended 1:1 Square */}
              <button
                onClick={() => {
                  onApplyPreset(1080, 1080, 'square-1-1');
                  onClose();
                }}
                className={`p-4 rounded-2xl border text-left transition-all relative ${
                  config.tileWidth === 1080 && config.tileHeight === 1080
                    ? 'border-emerald-500 bg-emerald-950/30 ring-2 ring-emerald-500/50'
                    : 'border-neutral-800 bg-neutral-950 hover:border-neutral-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-sm text-emerald-400 flex items-center gap-1.5">
                    <Check className="h-4 w-4" />
                    Çözüm 1: 1080 × 1080 Kare Izgara
                  </span>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-bold">
                    %100 Kırpılmasız
                  </span>
                </div>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  Tüm parçalar tam 1:1 kare kesilir. Instagram profil ızgarasında <strong>hiçbir piksel kırpılmaz</strong> ve afişiniz milimetrik olarak kusursuz birleşir.
                </p>
                <div className="mt-3 text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
                  <span>Bu Çözümü Uygula (1080×1080 px)</span>
                  <ArrowRight className="h-3 w-3" />
                </div>
              </button>

              {/* Option B: 1080x1350 with Upload instructions */}
              <button
                onClick={() => {
                  onApplyPreset(1080, 1350, 'portrait-4-5');
                  onClose();
                }}
                className={`p-4 rounded-2xl border text-left transition-all relative ${
                  config.tileWidth === 1080 && config.tileHeight === 1350
                    ? 'border-rose-500 bg-rose-950/30 ring-2 ring-rose-500/50'
                    : 'border-neutral-800 bg-neutral-950 hover:border-neutral-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-sm text-rose-400 flex items-center gap-1.5">
                    Çözüm 2: 1080 × 1350 Dikey Format
                  </span>
                  <span className="text-[10px] bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded font-mono">
                    4:5 Dikey
                  </span>
                </div>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  1080×1350 dikey kalır. Instagram'a yüklerken sol alttaki <strong>&lt; &gt;</strong> butonuna basarak tam boy yüklemeniz gerekir (Yeni dikey profiller için uygundur).
                </p>
                <div className="mt-3 text-[11px] font-semibold text-rose-400 flex items-center gap-1">
                  <span>1080×1350'yi Koru (&lt; &gt; ile yükle)</span>
                  <ArrowRight className="h-3 w-3" />
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-neutral-800 bg-neutral-950/60">
          <span className="text-xs text-neutral-400">
            İndirilen ZIP dosyası içinde yükleme talimatları metin belgesi bulunmaktadır.
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold transition-colors"
          >
            Anladım, Kapat
          </button>
        </div>
      </div>
    </div>
  );
};
