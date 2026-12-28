import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Play, Crown, Star, Flame, RotateCcw, Sparkles } from 'lucide-react';
import { Badge, GameCard, LoadingSpinner } from '../../components';
import { useRetroData } from '../../lib/RetroDataContext';
import { useAuth } from '../auth';
import { ActivityFeed } from '../social';
import { SearchFilterBar } from './SearchFilterBar';
import { GameDetailModal } from './GameDetailModal';
import { FavoriteButton } from './FavoriteButton';

/**
 * HomePage (`/`) — Discovery Feed
 * Includes the Featured Game hero spotlight, live community activity ticker,
 * filterable arcade catalog, and rich Game Detail modal.
 */

export function HomePage() {
  const { games, scores, loading, toggleFavorite } = useRetroData();
  const { currentUser, openAuthModal } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [selectedConsole, setSelectedConsole] = useState(searchParams.get('console') || 'All');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState('popular');
  const [inspectedGame, setInspectedGame] = useState(null);

  // Sync console filter when sidebar quick-links change the URL query
  useEffect(() => {
    const paramConsole = searchParams.get('console');
    setSelectedConsole(paramConsole || 'All');
  }, [searchParams]);

  const handleConsoleChange = (consoleName) => {
    setSelectedConsole(consoleName);
    if (consoleName === 'All') {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ console: consoleName }, { replace: true });
    }
  };

  const featuredGame = useMemo(() => games.find((g) => g.featured) || games[0], [games]);
  const featuredTopScore = useMemo(() => {
    if (!featuredGame) return null;
    return scores
      .filter((s) => s.gameId === featuredGame.id)
      .sort((a, b) => b.score - a.score)[0];
  }, [featuredGame, scores]);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const favIds = currentUser?.favoriteGameIds || [];

    return games
      .filter((game) => {
        if (selectedGenre !== 'All' && game.genre !== selectedGenre) return false;
        if (selectedConsole !== 'All' && game.console !== selectedConsole) return false;
        if (favoritesOnly && !favIds.includes(game.id)) return false;
        if (
          q &&
          !game.title.toLowerCase().includes(q) &&
          !game.description.toLowerCase().includes(q) &&
          !game.developer.toLowerCase().includes(q) &&
          !game.genre.toLowerCase().includes(q) &&
          !game.console.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.avgRating - a.avgRating;
        if (sortBy === 'newest') return b.releaseYear - a.releaseYear;
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        return b.plays - a.plays;
      });
  }, [games, searchQuery, selectedGenre, selectedConsole, favoritesOnly, sortBy, currentUser]);

  const handleToggleFavorite = (gameId) => {
    if (!currentUser) {
      openAuthModal('login');
      return;
    }
    toggleFavorite(gameId, currentUser.id);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedGenre('All');
    setFavoritesOnly(false);
    handleConsoleChange('All');
  };

  if (loading) return <LoadingSpinner label="Powering up cabinets..." size="lg" />;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Live Community Activity Ticker */}
      <ActivityFeed variant="ticker" />

      {/* Featured Game Spotlight Banner */}
      {featuredGame && (
        <section className="relative overflow-hidden rounded-3xl border border-[#232846] bg-[#0e101c] shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
          <img
            src={featuredGame.coverImage}
            alt={featuredGame.title}
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#07080f] via-[#07080f]/85 to-transparent" />
          <div className="pointer-events-none absolute -bottom-24 right-10 h-64 w-64 rounded-full bg-[#00f0ff]/15 blur-3xl" />

          <div className="relative grid gap-6 p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="amber" icon={Flame} glow>
                  Featured Cabinet
                </Badge>
                <Badge variant="cyan">{featuredGame.console}</Badge>
                <Badge variant="slate">{featuredGame.genre}</Badge>
              </div>

              <div>
                <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
                  {featuredGame.title}
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  {featuredGame.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 font-mono text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#ffb800]">
                  <Star className="h-4 w-4 fill-[#ffb800]" />
                  <strong className="text-white">{featuredGame.avgRating.toFixed(1)}</strong> Rating
                </span>
                {featuredTopScore && (
                  <Link
                    to={`/profile/${featuredTopScore.username}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#ffb800]/40 bg-[#ffb800]/10 px-2.5 py-1 text-[#ffb800] hover:bg-[#ffb800]/20"
                  >
                    <Crown className="h-3.5 w-3.5" />
                    Record: {featuredTopScore.score.toLocaleString()} (@{featuredTopScore.username})
                  </Link>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to={`/play/${featuredGame.id}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#00f0ff] px-6 py-3 font-display text-sm font-bold text-[#07080f] shadow-[0_0_24px_rgba(0,240,255,0.4)] transition hover:scale-[1.02] hover:bg-[#5df7ff]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Insert Coin — Play Now
                </Link>
                <button
                  type="button"
                  onClick={() => setInspectedGame(featuredGame)}
                  className="rounded-xl border border-[#232846] bg-[#141729]/90 px-4 py-3 font-display text-sm font-semibold text-white transition hover:border-[#00f0ff]/50"
                >
                  Cabinet Info
                </button>
                <FavoriteButton gameId={featuredGame.id} />
              </div>
            </div>

            <div className="hidden lg:col-span-5 lg:block">
              <div className="overflow-hidden rounded-2xl border-2 border-[#00f0ff]/40 shadow-[0_0_36px_rgba(0,240,255,0.2)]">
                <img
                  src={featuredGame.coverImage}
                  alt={featuredGame.title}
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Catalog Heading */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-[#ff2e93]">
              <Sparkles className="h-3.5 w-3.5" />
              Arcade Floor
            </p>
            <h2 className="font-display text-2xl font-bold text-white">Explore Cabinets</h2>
          </div>
        </div>

        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedGenre={selectedGenre}
          onGenreChange={setSelectedGenre}
          selectedConsole={selectedConsole}
          onConsoleChange={handleConsoleChange}
          favoritesOnly={favoritesOnly}
          onToggleFavoritesOnly={() => setFavoritesOnly((prev) => !prev)}
          sortBy={sortBy}
          onSortChange={setSortBy}
          resultCount={filteredGames.length}
        />

        {filteredGames.length === 0 ? (
          <div className="rounded-2xl border border-[#232846] bg-[#141729] p-12 text-center">
            <p className="font-display text-xl font-bold text-white">No cabinets match those filters</p>
            <p className="mt-1 text-sm text-slate-400">
              Try clearing your search query or switching back to all systems.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#00f0ff] px-4 py-2 font-display text-sm font-bold text-[#07080f] hover:bg-[#5df7ff]"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredGames.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                isFavorite={(currentUser?.favoriteGameIds || []).includes(game.id)}
                onToggleFavorite={handleToggleFavorite}
                onInspect={setInspectedGame}
              />
            ))}
          </div>
        )}
      </section>

      <GameDetailModal
        game={inspectedGame}
        isOpen={Boolean(inspectedGame)}
        onClose={() => setInspectedGame(null)}
      />
    </div>
  );
}
