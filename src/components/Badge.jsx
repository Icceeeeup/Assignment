/**
 * Reusable neon Badge component for console tags, genres, ranks, and statuses.
 */

const VARIANT_CLASSES = {
  cyan: 'border-[#00f0ff]/45 bg-[#00f0ff]/10 text-[#00f0ff]',
  magenta: 'border-[#ff2e93]/45 bg-[#ff2e93]/10 text-[#ff2e93]',
  lime: 'border-[#39ff14]/45 bg-[#39ff14]/10 text-[#39ff14]',
  amber: 'border-[#ffb800]/45 bg-[#ffb800]/10 text-[#ffb800]',
  purple: 'border-[#a855f7]/45 bg-[#a855f7]/10 text-[#c084fc]',
  slate: 'border-slate-700/80 bg-slate-800/70 text-slate-300',
};

const GLOW_CLASSES = {
  cyan: 'neon-glow-cyan',
  magenta: 'neon-glow-magenta',
  lime: 'neon-glow-lime',
  amber: 'neon-glow-amber',
  purple: 'neon-glow-purple',
  slate: '',
};

const SIZE_CLASSES = {
  sm: 'px-2 py-0.5 text-[10px] gap-1',
  md: 'px-2.5 py-1 text-xs gap-1.5',
  lg: 'px-3 py-1.5 text-xs gap-1.5',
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
      className={`inline-flex items-center rounded-full border font-mono font-semibold uppercase tracking-wider whitespace-nowrap backdrop-blur-sm ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.cyan} ${SIZE_CLASSES[size] || SIZE_CLASSES.sm} ${glow ? GLOW_CLASSES[variant] : ''} ${className}`}
    >
      {Icon && <Icon className={size === 'sm' ? 'h-3 w-3 shrink-0' : 'h-3.5 w-3.5 shrink-0'} />}
      {children}
    </span>
  );
}
