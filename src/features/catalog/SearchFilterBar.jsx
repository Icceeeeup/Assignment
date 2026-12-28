import { Search, X, Heart, SlidersHorizontal } from 'lucide-react';
import { GAME_GENRES, GAME_CONSOLES } from '../../lib/mockData';

/**
 * Search + Genre + Console + Favorites + Sort bar for the game catalog.
 */

export function SearchFilterBar({
  searchQuery,
  onSearchChange,
  selectedGenre,
  onGenreChange,
  selectedConsole,
  onConsoleChange,
  favoritesOnly,
  onToggleFavoritesOnly,
  sortBy,
  onSortChange,
  resultCount,
}) {
  return (
    <div className="space-y-4 rounded-2xl border border-[#232846] bg-[#0e101c]/90 p-4 sm:p-5">
      {/* Row 1: Search, Favorites Toggle, Sort */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search retro cabinets, genres, developers..."
            className="w-full rounded-xl border border-[#232846] bg-[#07080f] py-2.5 pr-9 pl-10 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#00f0ff]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-white"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleFavoritesOnly}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition ${
              favoritesOnly
                ? 'border-[#ff2e93]/60 bg-[#ff2e93]/15 text-[#ff2e93]'
                : 'border-[#232846] bg-[#141729] text-slate-300 hover:border-[#ff2e93]/40 hover:text-white'
            }`}
          >
            <Heart className={`h-4 w-4 ${favoritesOnly ? 'fill-[#ff2e93]' : ''}`} />
            Favorites
          </button>

          <div className="flex items-center gap-2 rounded-xl border border-[#232846] bg-[#141729] px-3 py-2">
            <SlidersHorizontal className="h-4 w-4 text-[#00f0ff]" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              aria-label="Sort games"
              className="bg-transparent font-mono text-xs text-white outline-none"
            >
              <option value="popular" className="bg-[#0e101c]">Most Played</option>
              <option value="rating" className="bg-[#0e101c]">Highest Rated</option>
              <option value="newest" className="bg-[#0e101c]">Newest Release</option>
              <option value="title" className="bg-[#0e101c]">Title A–Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Row 2: Genre Pills */}
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Genre:
          </span>
          {GAME_GENRES.map((genre) => (
            <button
              key={genre}
              type="button"
              onClick={() => onGenreChange(genre)}
              className={`rounded-full border px-3 py-1 font-mono text-xs transition ${
                selectedGenre === genre
                  ? 'border-[#00f0ff]/60 bg-[#00f0ff]/15 text-[#00f0ff] shadow-[0_0_12px_rgba(0,240,255,0.2)]'
                  : 'border-[#232846] bg-[#141729] text-slate-400 hover:border-slate-500 hover:text-white'
              }`}
            >
              {genre}
            </button>
          ))}
        </div>

        <span className="font-mono text-xs text-slate-500">
          Showing <span className="font-bold text-white">{resultCount}</span> cabinets
        </span>
      </div>

      {/* Row 3: Console Pills */}
      <div className="flex flex-wrap items-center gap-1.5 border-t border-[#232846]/70 pt-3">
        <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-slate-500">
          System:
        </span>
        {GAME_CONSOLES.map((system) => (
          <button
            key={system}
            type="button"
            onClick={() => onConsoleChange(system)}
            className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] transition ${
              selectedConsole === system
                ? 'border-[#ff2e93]/60 bg-[#ff2e93]/15 text-[#ff2e93]'
                : 'border-[#232846] bg-[#07080f] text-slate-400 hover:border-slate-500 hover:text-white'
            }`}
          >
            {system}
          </button>
        ))}
      </div>
    </div>
  );
}
