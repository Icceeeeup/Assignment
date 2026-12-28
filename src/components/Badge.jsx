/**
 * Reusable neon Badge component for console tags, genres, ranks, and statuses.
 */

const VARIANT_CLASSES = {
  cyan: 'border-[#00f0ff]/40 bg-[#00f0ff]/10 text-[#00f0ff]',
  magenta: 'border-[#ff2e93]/40 bg-[#ff2e93]/10 text-[#ff2e93]',
  lime: 'border-[#39ff14]/40 bg-[#39ff14]/10 text-[#39ff14]',
  amber: 'border-[#ffb800]/40 bg-[#ffb800]/10 text-[#ffb800]',
  purple: 'border-[#a855f7]/40 bg-[#a855f7]/10 text-[#c084fc]',
  slate: 'border-slate-700/70 bg-slate-800/70 text-slate-300',
};

const GLOW_CLASSES = {
  cyan: 'shadow-[0_0_12px_rgba(0,240,255,0.28)]',
  magenta: 'shadow-[0_0_12px_rgba(255,46,147,0.28)]',
  lime: 'shadow-[0_0_12px_rgba(57,255,20,0.25)]',
  amber: 'shadow-[0_0_12px_rgba(255,184,0,0.28)]',
  purple: 'shadow-[0_0_12px_rgba(168,85,247,0.28)]',
  slate: '',
};

const SIZE_CLASSES = {
  sm: 'px-2 py-0.5 text-[11px] gap-1',
  md: 'px-2.5 py-1 text-xs gap-1.5',
};

export function Badge({
  children,
  variant = 'cyan',
  size = 'sm',
  icon: Icon = null,
  glow = false,
  className = '',
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border font-mono font-semibold uppercase tracking-wide whitespace-nowrap ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.cyan} ${SIZE_CLASSES[size] || SIZE_CLASSES.sm} ${glow ? GLOW_CLASSES[variant] : ''} ${className}`}
    >
      {Icon && <Icon className={size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} />}
      {children}
    </span>
  );
}
