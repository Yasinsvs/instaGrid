import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Smartphone,
  Download,
  X,
  Share,
  MoreVertical,
  Check,
  Copy,
  ExternalLink,
  Info,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

/**
 * Gerçek bir Android .apk dosyası oluşturup (örn. PWABuilder veya Android Studio ile)
 * bir yere yüklediğinizde (GitHub Releases, kendi sunucunuz vb.) bağlantıyı buraya yazın.
 * Örnek: 'https://ornek-site.com/instagrid-studio.apk'
 */
const APK_DOWNLOAD_URL = '';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [isOpen, setIsOpen] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (isInstalled) {
    return null;
  }

  const currentAppUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(currentAppUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2500);
    } catch {
      setCopiedUrl(false);
    }
  };

  const handleDirectInstall = async () => {
    const installed = await install();
    if (installed) {
      setIsOpen(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        title="Android / Telefon Uygulaması Kur veya APK İndir"
        className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 text-xs font-medium transition-colors whitespace-nowrap"
      >
        <Smartphone className="h-3.5 w-3.5 text-emerald-400" />
        <span className="hidden lg:inline">APK / Yükle</span>
      </button>

      {isOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          >
            <div
              className="relative w-full max-w-md rounded-2xl bg-neutral-900 border border-neutral-800 overflow-hidden shadow-2xl text-neutral-100"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-800 bg-neutral-950/60">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400">
                    <Smartphone className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">
                      Uygulamayı İndir / Telefona Kur
                    </h3>
                    <p className="text-[11px] text-neutral-400">
                      Android APK ve hızlı uygulama kurulumu
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
                  aria-label="Kapat"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Content */}
              <div className="p-5 space-y-4">
                {/* 1. Hızlı Kurulum (PWA) */}
                <div className="p-4 rounded-xl bg-neutral-950 border border-emerald-500/25 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-300">
                      1. Tek Tıkla Kurulum (Önerilen)
                    </span>
                    <span className="text-[10px] font-mono bg-emerald-500/15 text-emerald-300 px-1.5 py-0.5 rounded">
                      Hızlı & Güvenli
                    </span>
                  </div>

                  {isInstallable ? (
                    <>
                      <p className="text-xs text-neutral-300 leading-relaxed">
                        Beklemeden ve APK dosyasıyla uğraşmadan uygulamayı doğrudan cihazınıza kurabilirsiniz.
                      </p>
                      <button
                        onClick={handleDirectInstall}
                        className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm shadow-lg shadow-emerald-950/40 transition-all flex items-center justify-center gap-2"
                      >
                        <Download className="h-4 w-4" />
                        <span>Hemen Cihaza Kur</span>
                      </button>
                    </>
                  ) : isIOS ? (
                    <div className="text-xs text-neutral-300 leading-relaxed space-y-1.5">
                      <p className="flex items-center gap-1.5">
                        1. Safari'de <Share className="h-3.5 w-3.5 text-rose-400 inline" /> <strong className="text-white">Paylaş</strong> simgesine dokunun.
                      </p>
                      <p>
                        2. <strong className="text-white">Ana Ekrana Ekle</strong> seçeneğini seçin.
                      </p>
                    </div>
                  ) : (
                    <div className="text-xs text-neutral-300 leading-relaxed space-y-1.5">
                      <p className="flex items-center gap-1.5">
                        1. Tarayıcınızın sağ üst <MoreVertical className="h-3.5 w-3.5 text-emerald-400 inline" /> <strong className="text-white">Menü</strong> simgesine dokunun.
                      </p>
                      <p>
                        2. <strong className="text-white">"Uygulamayı yükle"</strong> veya <strong className="text-white">"Ana ekrana ekle"</strong> seçeneğine dokunun.
                      </p>
                    </div>
                  )}
                </div>

                {/* 2. Android APK Dosyası */}
                <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">
                      2. Android APK Dosyası
                    </span>
                    <span className="text-[10px] font-mono bg-neutral-800 text-neutral-300 px-1.5 py-0.5 rounded">
                      .apk
                    </span>
                  </div>

                  {APK_DOWNLOAD_URL ? (
                    <>
                      <p className="text-xs text-neutral-300 leading-relaxed">
                        Android cihazınıza doğrudan kurulum için imzalı APK dosyasını indirebilirsiniz.
                      </p>
                      <a
                        href={APK_DOWNLOAD_URL}
                        download
                        className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-semibold text-xs sm:text-sm shadow-lg shadow-rose-950/40 transition-all flex items-center justify-center gap-2"
                      >
                        <Download className="h-4 w-4" />
                        <span>Android APK İndir</span>
                      </a>
                    </>
                  ) : (
                    <>
                      <div className="flex items-start gap-2 text-[11px] text-amber-200/90 bg-amber-500/10 border border-amber-500/25 rounded-lg p-2.5 leading-relaxed">
                        <Info className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                        <span>
                          Hazır <strong className="text-amber-100">.apk</strong> paketi henüz eklenmemiş. Uygulama PWA olarak hazır olduğundan yukarıdan hemen kurabilir veya aşağıdaki araçla gerçek Android <strong className="text-amber-100">.apk / .aab</strong> paketini oluşturabilirsiniz.
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleCopyUrl}
                          className="flex-1 py-2 px-3 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 hover:text-white text-[11px] font-medium transition-colors flex items-center justify-center gap-1.5"
                        >
                          {copiedUrl ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                              <span>Bağlantı Kopyalandı</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Uygulama URL'sini Kopyala</span>
                            </>
                          )}
                        </button>

                        <a
                          href="https://www.pwabuilder.com/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 py-2 px-3 rounded-lg border border-neutral-700 bg-neutral-900 hover:bg-neutral-800 text-neutral-200 hover:text-white text-[11px] font-medium transition-colors flex items-center justify-center gap-1.5"
                        >
                          <ExternalLink className="h-3.5 w-3.5 text-rose-400" />
                          <span>PWABuilder'da APK Üret</span>
                        </a>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
