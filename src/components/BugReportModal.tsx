import React, { useState } from 'react';
import { X, Bug, Mail, Copy, Check, Heart } from 'lucide-react';

interface BugReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SUPPORT_EMAIL = 'yasin-savas18@hotmail.com';

export const BugReportModal: React.FC<BugReportModalProps> = ({ isOpen, onClose }) => {
  const [category, setCategory] = useState<'Hata Bildirimi' | 'Özellik Önerisi' | 'Genel Görüş'>('Hata Bildirimi');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const subject = encodeURIComponent(`[InstaGrid Studio] ${category}`);
  const body = encodeURIComponent(
    `${message ? message : 'Karşılaştığım sorunu / önerimi buraya yazıyorum:'}\n\n---\nEkran: ${window.innerWidth}x${window.innerHeight}\nTarih: ${new Date().toLocaleString('tr-TR')}`
  );
  const mailtoHref = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopied(true);
      setSubmitted(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback if clipboard API is unavailable
      setCopied(false);
    }
  };

  const handleClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl bg-neutral-900 border border-neutral-800 overflow-hidden shadow-2xl text-neutral-100">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-800 bg-neutral-950/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400">
              <Bug className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Hata Bildir & Geri Bildirim</h3>
              <p className="text-[11px] text-neutral-400">
                Uygulamayı geliştirmemize yardımcı olun
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
            aria-label="Kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {submitted && (
            <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-start gap-2.5 text-xs text-emerald-200">
              <Heart className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5 fill-emerald-400/30" />
              <div>
                <p className="font-bold text-emerald-300">Çok teşekkür ederiz!</p>
                <p className="mt-0.5 text-emerald-100/90 leading-relaxed">
                  Geri bildiriminiz bizim için çok değerli. En kısa sürede inceleyip iyileştirmeleri yapacağız.
                </p>
              </div>
            </div>
          )}

          {/* Direct Email Card */}
          <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
            <p className="text-[11px] text-neutral-400">
              Herhangi bir hata, eksik veya öneriniz için aşağıdaki e-posta adresine yazabilirsiniz:
            </p>
            <div className="flex items-center justify-between gap-2 bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2">
              <span className="font-mono text-xs sm:text-sm font-semibold text-rose-300 select-all break-all">
                {SUPPORT_EMAIL}
              </span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-neutral-800 hover:bg-neutral-700 text-[11px] font-medium text-neutral-200 hover:text-white transition-colors shrink-0"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Kopyalandı' : 'Kopyala'}</span>
              </button>
            </div>
          </div>

          {/* Category Selector */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider block">
              Konu Seçin
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['Hata Bildirimi', 'Özellik Önerisi', 'Genel Görüş'] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-medium border transition-colors ${
                    category === item
                      ? 'bg-rose-500/20 border-rose-500/50 text-rose-200'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Optional Message */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider block">
              Mesajınız (İsteğe Bağlı)
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Karşılaştığınız hatayı veya önerinizi kısaca yazabilirsiniz..."
              className="w-full rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500 resize-none"
            />
          </div>

          {/* Mailto Action Button */}
          <a
            href={mailtoHref}
            onClick={() => setSubmitted(true)}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-semibold text-xs sm:text-sm shadow-lg shadow-rose-950/40 transition-all flex items-center justify-center gap-2"
          >
            <Mail className="h-4 w-4" />
            <span>E-posta Uygulamasında Gönder</span>
          </a>

          {/* Thank you note */}
          <p className="text-center text-[11px] text-neutral-400 leading-relaxed pt-1">
            Uygulamamızı kullandığınız ve geri bildirimde bulunduğunuz için <strong className="text-neutral-200">teşekkür ederiz!</strong>
          </p>
        </div>
      </div>
    </div>
  );
};
