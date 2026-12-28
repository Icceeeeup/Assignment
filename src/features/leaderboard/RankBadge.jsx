import { Crown, Medal } from 'lucide-react';

/**
 * Distinct rank badge component for Top 1 / 2 / 3 and numbered placements.
 */

export function RankBadge({ rank }) {
  if (rank === 1) {
    return (
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#ffb800]/70 bg-[#ffb800]/20 text-[#ffb800] shadow-[0_0_16px_rgba(255,184,0,0.35)]">
        <Crown className="h-4 w-4 fill-[#ffb800]/30" />
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-300/60 bg-slate-300/15 text-slate-200">
        <Medal className="h-4 w-4" />
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-amber-600/70 bg-amber-700/20 text-amber-400">
        <Medal className="h-4 w-4" />
      </span>
    );
  }
  return (
    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#232846] bg-[#0e101c] font-mono text-xs font-bold text-slate-400">
      #{rank}
    </span>
  );
}
