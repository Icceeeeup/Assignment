import { Link } from 'react-router-dom';
import { Crown, Trophy, Star, Award, Radio } from 'lucide-react';
import { useRetroData } from '../../lib/RetroDataContext';

/**
 * Global Community Activity Feed.
 * Supports two layouts:
 *  - `variant="ticker"` : Compact horizontal live marquee for the Home Discovery Feed
 *  - `variant="list"`   : Detailed vertical timeline for the Community Hub
 */

const TYPE_META = {
  high_score: { icon: Crown, color: 'text-[#ffb800]', bg: 'bg-[#ffb800]/15 border-[#ffb800]/40' },
  score: { icon: Trophy, color: 'text-[#00f0ff]', bg: 'bg-[#00f0ff]/15 border-[#00f0ff]/40' },
  review: { icon: Star, color: 'text-[#ff2e93]', bg: 'bg-[#ff2e93]/15 border-[#ff2e93]/40' },
  badge: { icon: Award, color: 'text-[#a855f7]', bg: 'bg-[#a855f7]/15 border-[#a855f7]/40' },
};

export function ActivityFeed({ variant = 'list', limit = 12 }) {
  const { activities } = useRetroData();
  const items = activities.slice(0, limit);

  if (variant === 'ticker') {
    const loopItems = [...items, ...items];
    return (
      <div className="flex items-center overflow-hidden rounded-2xl border border-[#232846] bg-[#0e101c]/95">
        <div className="z-10 flex shrink-0 items-center gap-2 border-r border-[#232846] bg-[#141729] px-3.5 py-2.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#39ff14]">
          <Radio className="h-3.5 w-3.5 animate-pulse" />
          Live Feed
        </div>
        <div className="relative min-w-0 flex-1 overflow-hidden py-2">
          <div className="animate-ticker flex items-center gap-6 px-4">
            {loopItems.map((act, idx) => {
              const meta = TYPE_META[act.type] || TYPE_META.score;
              const Icon = meta.icon;
              return (
                <Link
                  key={`${act.id}-${idx}`}
                  to={act.gameId ? `/play/${act.gameId}` : `/profile/${act.username}`}
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-xs text-slate-300 transition hover:text-white"
                >
                  <Icon className={`h-3.5 w-3.5 ${meta.color}`} />
                  <span className="font-mono font-bold text-[#00f0ff]">@{act.username}</span>
                  <span>{act.message}</span>
                  {act.value && (
                    <span className={`font-mono font-bold ${meta.color}`}>({act.value})</span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((act) => {
        const meta = TYPE_META[act.type] || TYPE_META.score;
        const Icon = meta.icon;
        return (
          <div
            key={act.id}
            className="flex items-start gap-3.5 rounded-2xl border border-[#232846] bg-[#141729] p-4 transition hover:border-[#00f0ff]/40"
          >
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${meta.bg}`}>
              <Icon className={`h-5 w-5 ${meta.color}`} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-slate-200">
                <Link
                  to={`/profile/${act.username}`}
                  className="font-mono font-bold text-[#00f0ff] hover:underline"
                >
                  @{act.username}
                </Link>{' '}
                {act.message}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 font-mono text-[11px] text-slate-500">
                {act.value && <span className={`font-bold ${meta.color}`}>{act.value}</span>}
                {act.gameId && (
                  <Link to={`/play/${act.gameId}`} className="text-[#ff2e93] hover:underline">
                    Launch Cabinet →
                  </Link>
                )}
                <span>{new Date(act.createdAt).toLocaleString()}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
