import { useEffect } from 'react';
import { X } from 'lucide-react';

/**
 * Accessible dark-mode retro-arcade Modal primitive with neon accent header,
 * Escape-to-close support, backdrop click dismiss, and body scroll lock.
 */

const MAX_WIDTHS = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

const ACCENTS = {
  cyan: 'from-[#00f0ff] via-[#a855f7] to-[#ff2e93]',
  magenta: 'from-[#ff2e93] via-[#a855f7] to-[#00f0ff]',
  amber: 'from-[#ffb800] via-[#ff2e93] to-[#a855f7]',
  lime: 'from-[#39ff14] via-[#00f0ff] to-[#a855f7]',
  purple: 'from-[#a855f7] via-[#00f0ff] to-[#ff2e93]',
};

const BORDER_GLOW = {
  cyan: 'border-[#00f0ff]/35 shadow-[0_24px_80px_rgba(0,0,0,0.85),0_0_40px_rgba(0,240,255,0.12)]',
  magenta: 'border-[#ff2e93]/35 shadow-[0_24px_80px_rgba(0,0,0,0.85),0_0_40px_rgba(255,46,147,0.12)]',
  amber: 'border-[#ffb800]/35 shadow-[0_24px_80px_rgba(0,0,0,0.85),0_0_40px_rgba(255,184,0,0.12)]',
  lime: 'border-[#39ff14]/35 shadow-[0_24px_80px_rgba(0,0,0,0.85),0_0_40px_rgba(57,255,20,0.12)]',
  purple: 'border-[#a855f7]/35 shadow-[0_24px_80px_rgba(0,0,0,0.85),0_0_40px_rgba(168,85,247,0.14)]',
};

export function Modal({
  isOpen,
  onClose,
  title,
  subtitle = null,
  maxWidth = 'md',
  accent = 'cyan',
  children,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close modal backdrop"
        className="fixed inset-0 bg-[#04050a]/80 backdrop-blur-md transition-opacity"
      />

      <div
        className={`animate-modal-in relative z-10 w-full ${MAX_WIDTHS[maxWidth] || MAX_WIDTHS.md} max-h-[90vh] overflow-hidden rounded-2xl border bg-[#0e101c]/95 backdrop-blur-xl ${BORDER_GLOW[accent] || BORDER_GLOW.cyan}`}
      >
        <div className={`h-1 w-full bg-gradient-to-r ${ACCENTS[accent] || ACCENTS.cyan}`} />

        <div className="flex items-start justify-between gap-4 border-b border-[#232846] px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-bold tracking-wider text-white uppercase sm:text-xl">
              {title}
            </h2>
            {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-transparent p-1.5 text-slate-400 transition hover:border-[#232846] hover:bg-white/5 hover:text-white"
            aria-label="Close dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[calc(90vh-92px)] overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}
