import { Link } from 'react-router-dom';
import { Play, Star, Users, Info, Heart, Cpu } from 'lucide-react';
import { Badge } from './Badge';

/**
 * Reusable GameCard representing a retro cabinet / indie cartridge.
 * Keeps favorite toggling decoupled via `onToggleFavorite` callback.
 */

const ACCENT_BORDER = {
  cyan: 'hover:border-[#00f0ff]/60 hover:shadow-[0_0_24px_rgba(0,240,255,0.18)]',
  magenta: 'hover:border-[#ff2e93]/60 hover:shadow-[0_0_24px_rgba(255,46,147,0.18)]',
  amber: 'hover:border-[#ffb800]/60 hover:shadow-[0_0_24px_rgba(255,184,0,0.18)]',
  lime: 'hover:border-[#39ff14]/60 hover:shadow-[0_0_24px_rgba(57,255,20,0.16)]',
  purple: 'hover:border-[#a855f7]/60 hover:shadow-[0_0_24px_rgba(168,85,247,0.18)]',
};

export function GameCard({
  game,
  isFavorite = false,
  onToggleFavorite,
  onInspect,
  compact = false,
}) {
  const accent = game.accentColor || 'cyan';
  const isEmulator = game.engineType === 'emulator';

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-[#232846] bg-[#141729] transition-all duration-300 ${ACCENT_BORDER[accent] || ACCENT_BORDER.cyan}`}
    >
      {/* Cabinet Artwork */}
      <div className="relative aspect-[16/9] overflow-hidden bg-[#07080f]">
        <img
          src={game.coverImage}
          alt={game.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141729] via-transparent to-black/25" />

        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          <Badge variant={accent} glow>
            {game.console}
          </Badge>
          {isEmulator && (
            <Badge variant="purple" icon={Cpu}>
              ROM Slot
            </Badge>
          )}
        </div>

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
                ? 'border-[#ff2e93]/70 bg-[#ff2e93]/20 text-[#ff2e93] shadow-[0_0_12px_rgba(255,46,147,0.4)]'
                : 'border-white/15 bg-black/45 text-slate-200 hover:border-[#ff2e93]/60 hover:text-[#ff2e93]'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-[#ff2e93]' : ''}`} />
          </button>
        )}

        <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between text-xs font-mono">
          <span className="inline-flex items-center gap-1 rounded-md bg-black/60 px-2 py-0.5 text-[#ffb800] backdrop-blur-sm">
            <Star className="h-3.5 w-3.5 fill-[#ffb800]" />
            {Number(game.avgRating || 0).toFixed(1)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-black/60 px-2 py-0.5 text-slate-200 backdrop-blur-sm">
            <Users className="h-3 w-3 text-[#00f0ff]" />
            {Number(game.plays || 0).toLocaleString()}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            {game.genre} • {game.releaseYear}
          </span>
        </div>

        <h3 className="font-display text-lg font-bold text-white transition group-hover:text-[#00f0ff]">
          {game.title}
        </h3>

        {!compact && (
          <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-400">
            {game.subtitle || game.description}
          </p>
        )}

        <div className={`mt-4 flex items-center gap-2 ${compact ? 'pt-1' : 'pt-2 border-t border-[#232846]/80'}`}>
          <Link
            to={`/play/${game.id}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#00f0ff] px-3 py-2 font-display text-sm font-bold text-[#07080f] transition hover:bg-[#5df7ff] hover:shadow-[0_0_16px_rgba(0,240,255,0.45)]"
          >
            <Play className="h-4 w-4 fill-current" />
            Play Now
          </Link>
          {onInspect && (
            <button
              type="button"
              onClick={() => onInspect(game)}
              className="inline-flex items-center justify-center rounded-xl border border-[#232846] bg-[#0e101c] p-2 text-slate-300 transition hover:border-[#00f0ff]/50 hover:text-white"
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
