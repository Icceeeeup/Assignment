import { Coins, Crown, Star, Trophy, MessageSquare, Disc3, Lock } from 'lucide-react';
import { ACHIEVEMENT_BADGES } from '../../lib/mockData';

/**
 * AchievementBadges grid displaying unlocked (glowing) and locked player badges.
 */

const ICON_MAP = { Coins, Crown, Star, Trophy, MessageSquare, Disc3 };

const COLOR_STYLES = {
  amber: 'border-[#ffb800]/60 bg-[#ffb800]/10 text-[#ffb800] shadow-[0_0_18px_rgba(255,184,0,0.16)]',
  cyan: 'border-[#00f0ff]/60 bg-[#00f0ff]/10 text-[#00f0ff] shadow-[0_0_18px_rgba(0,240,255,0.16)]',
  magenta: 'border-[#ff2e93]/60 bg-[#ff2e93]/10 text-[#ff2e93] shadow-[0_0_18px_rgba(255,46,147,0.16)]',
  purple: 'border-[#a855f7]/60 bg-[#a855f7]/10 text-[#c084fc] shadow-[0_0_18px_rgba(168,85,247,0.16)]',
  lime: 'border-[#39ff14]/60 bg-[#39ff14]/10 text-[#39ff14] shadow-[0_0_18px_rgba(57,255,20,0.16)]',
};

export function AchievementBadges({ earnedBadgeIds = [] }) {
  const earnedSet = new Set(earnedBadgeIds);

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {ACHIEVEMENT_BADGES.map((badge) => {
        const unlocked = earnedSet.has(badge.id);
        const Icon = ICON_MAP[badge.icon] || Trophy;

        return (
          <div
            key={badge.id}
            className={`relative flex items-start gap-3 rounded-2xl border p-4 transition ${
              unlocked
                ? COLOR_STYLES[badge.color] || COLOR_STYLES.cyan
                : 'border-[#232846] bg-[#0e101c]/70 opacity-60'
            }`}
          >
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                unlocked ? 'border-current/40 bg-black/25' : 'border-slate-700 bg-slate-900 text-slate-500'
              }`}
            >
              {unlocked ? <Icon className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h4 className={`font-display text-sm font-bold ${unlocked ? 'text-white' : 'text-slate-400'}`}>
                  {badge.name}
                </h4>
                <span className="font-mono text-[10px] uppercase tracking-wider opacity-80">
                  {badge.rarity}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-300/80">
                {badge.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
