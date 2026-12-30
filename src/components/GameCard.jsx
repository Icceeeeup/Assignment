import { Link } from 'react-router-dom';
import { Play, Star, Users, Info, Heart, Cpu } from 'lucide-react';
import { Badge } from './Badge';
import { useRetroData } from '../lib/RetroDataContext';

/**
 * Reusable retro-arcade GameCard primitive with cover image, console badge,
 * rating pill, play count indicator, favorite toggle, and hover neon border.
 */

const HOVER_NEON = {
  cyan: 'hover-neon-cyan',
  magenta: 'hover-neon-magenta',
  amber: 'hover-neon-amber',
  lime: 'hover-neon-lime',
  purple: 'hover-neon-purple',
};

const TOP_ACCENT_BAR = {
  cyan: 'from-[#00f0ff]/0 via-[#00f0ff] to-[#00f0ff]/0',
  magenta: 'from-[#ff2e93]/0 via-[#ff2e93] to-[#ff2e93]/0',
  amber: 'from-[#ffb800]/0 via-[#ffb800] to-[#ffb800]/0',
  lime: 'from-[#39ff14]/0 via-[#39ff14] to-[#39ff14]/0',
  purple: 'from-[#a855f7]/0 via-[#a855f7] to-[#a855f7]/0',
};

export function GameCard({
  game,
  isFavorite = false,
  onToggleFavorite,
  onInspect,
  compact = false,
}) {
  const { activePlayersByGame } = useRetroData();
  const accent = game.accentColor || 'cyan';
  const isEmulator = game.engineType === 'emulator' || game.game_type === 'emulator';
  const playingNow = Number(activePlayersByGame?.[game.id] || 0);

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#232846] bg-[#141729]/95 transition-all duration-300 hover:-translate-y-0.5 ${HOVER_NEON[accent] || HOVER_NEON.cyan}`}
    >
      {/* Subtle neon edge sheen revealed on hover */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 z-10 h-[2px] bg-gradient-to-r opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${TOP_ACCENT_BAR[accent] || TOP_ACCENT_BAR.cyan}`}
      />

      {/* Cabinet Artwork */}
      <div className="relative aspect-[16/9] overflow-hidden bg-[#07080f]">
        <img
          src={game.coverImage}
          alt={game.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141729] via-[#141729]/15 to-black/30" />

        {/* Console & ROM Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          <Badge variant={accent} glow>
            {game.console || game.platform}
          </Badge>
          {isEmulator && (
            <Badge variant="purple" icon={Cpu}>
              ROM
            </Badge>
          )}
        </div>

        {/* Favorite / Bookmark Toggle */}
        {onToggleFavorite && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleFavorite(game.id);
            }}
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            className={`absolute top-3 right-3 rounded-full border p-2 backdrop-blur-md transition ${
              isFavorite
                ? 'border-[#ff2e93]/75 bg-[#ff2e93]/20 text-[#ff2e93] neon-glow-magenta'
                : 'border-white/15 bg-black/50 text-slate-200 hover:border-[#ff2e93]/60 hover:text-[#ff2e93]'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-[#ff2e93]' : ''}`} />
          </button>
        )}

        {/* Rating Pill & Play Count */}
        <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between font-mono text-[11px]">
          <span className="inline-flex items-center gap-1 rounded-full border border-[#ffb800]/40 bg-black/70 px-2.5 py-0.5 font-semibold text-[#ffb800] backdrop-blur-md">
            <Star className="h-3 w-3 fill-[#ffb800]" />
            {Number(game.avgRating || 0).toFixed(1)}
          </span>
          <span
            title="Players currently in this game"
            className={`inline-flex items-center gap-1.5 rounded-full border bg-black/70 px-2.5 py-0.5 backdrop-blur-md ${
              playingNow > 0
                ? 'border-[#39ff14]/45 text-[#39ff14]'
                : 'border-white/10 text-slate-400'
            }`}
          >
            {playingNow > 0 && (
              <span className="h-1.5 w-1.5 rounded-full bg-[#39ff14] animate-pulse shadow-[0_0_8px_#39ff14]" />
            )}
            <Users className={`h-3 w-3 ${playingNow > 0 ? 'text-[#39ff14]' : 'text-slate-500'}`} />
            {playingNow} playing
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        <span className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-400">
          {game.genre} • {game.releaseYear}
        </span>

        <h3 className="font-display text-base font-bold tracking-wide text-white transition group-hover:text-[#00f0ff] sm:text-[17px]">
          {game.title}
        </h3>

        {!compact && (
          <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-400">
            {game.subtitle || game.description}
          </p>
        )}

        <div
          className={`mt-4 flex items-center gap-2 ${
            compact ? 'pt-1' : 'border-t border-[#232846]/80 pt-3'
          }`}
        >
          <Link
            to={`/play/${game.id}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#00f0ff] px-3 py-2 font-display text-xs font-bold uppercase tracking-wider text-[#07080f] transition hover:bg-[#5df7ff] hover:shadow-[0_0_20px_rgba(0,240,255,0.5)]"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Play Now
          </Link>
          {onInspect && (
            <button
              type="button"
              onClick={() => onInspect(game)}
              className="inline-flex items-center justify-center rounded-xl border border-[#232846] bg-[#0e101c] p-2 text-slate-300 transition hover:border-[#00f0ff]/60 hover:text-[#00f0ff]"
              title="Game Details"
              aria-label={`View details for ${game.title}`}
            >
              <Info className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
