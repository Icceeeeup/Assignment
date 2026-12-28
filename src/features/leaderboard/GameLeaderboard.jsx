import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Radio, ArrowRight } from 'lucide-react';
import { useRetroData } from '../../lib/RetroDataContext';
import { useAuth } from '../auth';
import { RankBadge } from './RankBadge';

/**
 * Compact live per-game leaderboard embedded alongside the Arcade Player Stage.
 */

export function GameLeaderboard({ gameId }) {
  const { scores } = useRetroData();
  const { currentUser } = useAuth();

  const ranked = useMemo(
    () =>
      scores
        .filter((s) => s.gameId === gameId)
        .sort((a, b) => b.score - a.score)
        .slice(0, 8),
    [scores, gameId]
  );

  return (
    <aside className="overflow-hidden rounded-3xl border border-[#232846] bg-[#141729]">
      <div className="flex items-center justify-between border-b border-[#232846] bg-[#0e101c] px-4 py-3.5">
        <div className="flex items-center gap-2">
          <Trophy className="h-4 w-4 text-[#ffb800]" />
          <h3 className="font-display text-base font-bold text-white">Live High Scores</h3>
        </div>
        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[#39ff14]">
          <Radio className="h-3 w-3 animate-pulse" />
          LIVE
        </span>
      </div>

      <div className="divide-y divide-[#232846]/70">
        {ranked.length === 0 ? (
          <p className="p-6 text-center text-xs text-slate-500">
            No scores logged yet. Set the inaugural record!
          </p>
        ) : (
          ranked.map((entry, idx) => {
            const isMe = currentUser && currentUser.username === entry.username;
            return (
              <div
                key={entry.id}
                className={`flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-white/5 ${
                  isMe ? 'bg-[#00f0ff]/8' : ''
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <RankBadge rank={idx + 1} />
                  <Link to={`/profile/${entry.username}`} className="shrink-0">
                    <img
                      src={entry.avatarUrl}
                      alt={entry.displayName}
                      className="h-8 w-8 rounded-lg object-cover"
                    />
                  </Link>
                  <div className="min-w-0">
                    <Link
                      to={`/profile/${entry.username}`}
                      className="block truncate text-xs font-bold text-white hover:text-[#00f0ff]"
                    >
                      {entry.displayName}
                    </Link>
                    <p className="truncate font-mono text-[10px] text-slate-500">
                      @{entry.username} • LV {entry.level}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-sm font-bold text-[#00f0ff]">
                  {entry.score.toLocaleString()}
                </span>
              </div>
            );
          })
        )}
      </div>

      <div className="border-t border-[#232846] bg-[#0e101c] px-4 py-2.5 text-center">
        <Link
          to="/leaderboards"
          className="inline-flex items-center gap-1 font-mono text-xs text-[#ff2e93] hover:underline"
        >
          View Global Hall of Fame
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </aside>
  );
}
