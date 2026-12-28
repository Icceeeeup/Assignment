/**
 * Neon arcade loading spinner with optional status caption.
 */

const SIZES = {
  sm: 'h-5 w-5 border-2',
  md: 'h-9 w-9 border-[3px]',
  lg: 'h-14 w-14 border-4',
};

export function LoadingSpinner({ label = 'Loading arcade...', size = 'md', className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 py-8 ${className}`}>
      <div className="relative flex items-center justify-center">
        <div
          className={`animate-spin rounded-full border-[#00f0ff]/20 border-t-[#00f0ff] ${SIZES[size] || SIZES.md}`}
        />
        <div
          className="absolute inset-1 animate-ping rounded-full bg-[#ff2e93]/10"
          aria-hidden="true"
        />
      </div>
      {label && (
        <p className="font-mono text-xs uppercase tracking-widest text-slate-400">{label}</p>
      )}
    </div>
  );
}
