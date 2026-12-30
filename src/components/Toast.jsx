import { createContext, useContext, useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { CheckCircle2, Info, AlertTriangle, XCircle, Trophy, X } from 'lucide-react';

/**
 * Reusable retro-arcade Toast notification alert & global ToastProvider.
 *
 * Usage inside any teammate's feature:
 *   import { useToast } from '../../components';
 *   const { toast, addToast } = useToast();
 *   toast.success('New High Score Saved!');
 *   toast.score('New #1 Record!', '14,850 pts in Neon Serpent DX');
 *   addToast({ title: 'Saved', message: 'Profile updated.', variant: 'info', duration: 4000 });
 */

const TOAST_STYLES = {
  success: {
    container: 'border-[#39ff14]/50 bg-[#0b1710]/95 neon-glow-lime',
    accentBar: 'bg-[#39ff14]',
    iconColor: 'text-[#39ff14]',
    icon: CheckCircle2,
  },
  score: {
    container: 'border-[#ffb800]/60 bg-[#1a1409]/95 neon-glow-amber',
    accentBar: 'bg-gradient-to-b from-[#ffb800] to-[#ff2e93]',
    iconColor: 'text-[#ffb800]',
    icon: Trophy,
  },
  info: {
    container: 'border-[#00f0ff]/50 bg-[#091520]/95 neon-glow-cyan',
    accentBar: 'bg-[#00f0ff]',
    iconColor: 'text-[#00f0ff]',
    icon: Info,
  },
  warning: {
    container: 'border-[#ffb800]/50 bg-[#19130a]/95 neon-glow-amber',
    accentBar: 'bg-[#ffb800]',
    iconColor: 'text-[#ffb800]',
    icon: AlertTriangle,
  },
  error: {
    container: 'border-[#ff2e93]/60 bg-[#1c0b15]/95 neon-glow-magenta',
    accentBar: 'bg-[#ff2e93]',
    iconColor: 'text-[#ff2e93]',
    icon: XCircle,
  },
};

export function Toast({
  title,
  message = null,
  variant = 'info',
  onClose,
  className = '',
}) {
  const style = TOAST_STYLES[variant] || TOAST_STYLES.info;
  const Icon = style.icon;

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      aria-live={variant === 'error' ? 'assertive' : 'polite'}
      className={`animate-toast-in pointer-events-auto relative flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-2xl border p-3.5 pr-9 backdrop-blur-xl ${style.container} ${className}`}
    >
      <span className={`absolute inset-y-0 left-0 w-1 ${style.accentBar}`} aria-hidden="true" />

      <div className={`mt-0.5 shrink-0 pl-1 ${style.iconColor}`}>
        <Icon className="h-5 w-5" />
      </div>

      <div className="min-w-0 flex-1">
        {title && (
          <p className="font-display text-sm font-bold tracking-wide text-white">{title}</p>
        )}
        {message && (
          <p className={`${title ? 'mt-0.5' : ''} text-xs leading-relaxed text-slate-300`}>
            {message}
          </p>
        )}
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="absolute top-2.5 right-2.5 rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const removeToast = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToast = useCallback(
    ({ title, message = null, variant = 'info', duration = 4200 } = {}) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const entry = { id, title, message, variant };

      setToasts((prev) => [...prev.slice(-4), entry]);

      if (duration > 0) {
        const timer = setTimeout(() => {
          removeToast(id);
        }, duration);
        timersRef.current.set(id, timer);
      }

      return id;
    },
    [removeToast]
  );

  // Clear all pending timers on unmount
  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const toast = useMemo(() => {
    const makeHelper = (variant) => (titleOrOptions, message) => {
      if (typeof titleOrOptions === 'object' && titleOrOptions !== null) {
        return addToast({ variant, ...titleOrOptions });
      }
      return addToast({ title: titleOrOptions, message, variant });
    };

    return {
      success: makeHelper('success'),
      info: makeHelper('info'),
      warning: makeHelper('warning'),
      error: makeHelper('error'),
      score: makeHelper('score'),
    };
  }, [addToast]);

  const value = useMemo(
    () => ({ toasts, addToast, removeToast, toast }),
    [toasts, addToast, removeToast, toast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      {/* Global floating toast container */}
      <div
        aria-label="Notifications"
        className="pointer-events-none fixed right-4 bottom-4 z-[70] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6"
      >
        {toasts.map((item) => (
          <Toast
            key={item.id}
            title={item.title}
            message={item.message}
            variant={item.variant}
            onClose={() => removeToast(item.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside <ToastProvider>.');
  }
  return ctx;
}
