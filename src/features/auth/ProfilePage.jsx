import { useState, useMemo, useEffect } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import {
  Edit3,
  Trophy,
  Gamepad2,
  Crown,
  Heart,
  Star,
  Calendar,
  ArrowLeft,
  Award,
} from 'lucide-react';
import { Badge, GameCard } from '../../components';
import { useRetroData } from '../../lib/RetroDataContext';
import { useAuth } from './AuthContext';
import { AchievementBadges } from './AchievementBadges';
import { ProfileEditorModal } from './ProfileEditorModal';

/**
 * ProfilePage (`/profile/:username`)
 * Displays a player's retro arcade passport: stats, earned badges,
 * favorite games, high-score runs, and recent reviews.
 */

export function ProfilePage() {
  const { username } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { getUserByUsername, games, scores, reviews, toggleFavorite } = useRetroData();
  const { currentUser, openAuthModal } = useAuth();
  const [activeTab, setActiveTab] = useState('scores');
  const [editorOpen, setEditorOpen] = useState(false);

  const player = getUserByUsername(username);
  const isOwnProfile = Boolean(currentUser && player && currentUser.id === player.id);

  useEffect(() => {
    if (isOwnProfile && searchParams.get('edit') === '1') {
      setEditorOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [isOwnProfile, searchParams, setSearchParams]);

  const playerScores = useMemo(() => {
    if (!player) return [];
    return scores
      .filter((s) => s.userId === player.id || s.username === player.username)
      .sort((a, b) => b.score - a.score);
  }, [player, scores]);

  const playerReviews = useMemo(() => {
    if (!player) return [];
    return reviews.filter((r) => r.userId === player.id || r.username === player.username);
  }, [player, reviews]);

  const favoriteGames = useMemo(() => {
    if (!player) return [];
    return games.filter((g) => (player.favoriteGameIds || []).includes(g.id));
  }, [player, games]);

  const stats = useMemo(() => {
    const totalScore = playerScores.reduce((sum, s) => sum + s.score, 0);
    const crownCount = games.reduce((count, game) => {
      const top = scores
        .filter((s) => s.gameId === game.id)
        .sort((a, b) => b.score - a.score)[0];
      return count + (top && top.username === player?.username ? 1 : 0);
    }, 0);
    return { totalScore, crownCount };
  }, [playerScores, games, scores, player]);

  if (!player) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[#232846] bg-[#141729] p-10 text-center">
        <p className="font-pixel text-xs text-[#ff2e93]">ERROR 404</p>
        <h1 className="mt-3 font-display text-2xl font-bold text-white">Player Not Found</h1>
        <p className="mt-2 text-sm text-slate-400">
          No challenger named <span className="font-mono text-[#00f0ff]">@{username}</span> has
          dropped a quarter in RetroVerse yet.
        </p>
        <Link
          to="/leaderboards"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#00f0ff] px-5 py-2.5 font-display text-sm font-bold text-[#07080f] hover:bg-[#5df7ff]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Hall of Fame
        </Link>
      </div>
    );
  }

  const tabs = [
    { id: 'scores', label: 'High Scores', count: playerScores.length, icon: Trophy },
    { id: 'badges', label: 'Achievements', count: player.badges?.length || 0, icon: Award },
    { id: 'favorites', label: 'Favorites', count: favoriteGames.length, icon: Heart },
    { id: 'reviews', label: 'Reviews', count: playerReviews.length, icon: Star },
  ];

  const handleToggleFav = (gameId) => {
    if (!currentUser) {
      openAuthModal('login');
      return;
    }
    toggleFavorite(gameId, currentUser.id);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Player Card Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[#232846] bg-gradient-to-br from-[#141729] via-[#0e101c] to-[#1a0d2e] p-6 sm:p-8">
        <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-[#00f0ff]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#ff2e93]/10 blur-3xl" />

        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <img
              src={player.avatarUrl}
              alt={player.displayName}
              className="h-24 w-24 rounded-2xl border-2 border-[#00f0ff]/60 object-cover shadow-[0_0_24px_rgba(0,240,255,0.28)] sm:h-28 sm:w-28"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-3xl font-bold text-white">{player.displayName}</h1>
                <Badge variant="amber" icon={Crown} glow>
                  {player.title || 'Challenger'}
                </Badge>
              </div>
              <p className="mt-1 font-mono text-sm text-[#00f0ff]">@{player.username}</p>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-slate-300">
                {player.bio || 'No player bio yet.'}
              </p>
              <p className="mt-2.5 inline-flex items-center gap-1.5 font-mono text-xs text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                Joined{' '}
                {new Date(player.joinedAt).toLocaleDateString(undefined, {
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>

          {isOwnProfile && (
            <button
              type="button"
              onClick={() => setEditorOpen(true)}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#00f0ff]/50 bg-[#00f0ff]/10 px-4 py-2.5 font-display text-sm font-bold text-[#00f0ff] transition hover:bg-[#00f0ff] hover:text-[#07080f]"
            >
              <Edit3 className="h-4 w-4" />
              Edit Profile
            </button>
          )}
        </div>
      </section>

      {/* Player Stats Grid */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Cumulative Score"
          value={stats.totalScore.toLocaleString()}
          icon={Trophy}
          accent="text-[#00f0ff]"
        />
        <StatCard
          label="#1 Cabinet Records"
          value={stats.crownCount}
          icon={Crown}
          accent="text-[#ffb800]"
        />
        <StatCard
          label="Games Played"
          value={player.totalPlays || playerScores.length}
          icon={Gamepad2}
          accent="text-[#39ff14]"
        />
        <StatCard
          label="Reviews Written"
          value={playerReviews.length}
          icon={Star}
          accent="text-[#ff2e93]"
        />
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#232846] pb-3">
        {tabs.map(({ id, label, count, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 font-display text-sm font-semibold transition ${
              activeTab === id
                ? 'border-[#00f0ff]/50 bg-[#00f0ff]/15 text-[#00f0ff]'
                : 'border-[#232846] bg-[#141729] text-slate-300 hover:text-white'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
            <span className="rounded-md bg-black/40 px-1.5 py-0.5 font-mono text-[11px]">
              {count}
            </span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'scores' && (
        <div className="overflow-hidden rounded-2xl border border-[#232846] bg-[#141729]">
          {playerScores.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-400">
              No scores submitted yet. Launch a cabinet from the Discovery Feed!
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#232846] bg-[#0e101c] font-mono text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Game</th>
                    <th className="px-4 py-3">Console</th>
                    <th className="px-4 py-3 text-right">Score</th>
                    <th className="px-4 py-3 text-center">Level</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#232846]/70">
                  {playerScores.map((s) => {
                    const game = games.find((g) => g.id === s.gameId);
                    return (
                      <tr key={s.id} className="transition hover:bg-white/5">
                        <td className="px-4 py-3 font-semibold text-white">
                          {game?.title || s.gameId}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={game?.accentColor || 'cyan'}>
                            {game?.console || 'ARCADE'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold text-[#00f0ff]">
                          {s.score.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-center font-mono text-slate-300">
                          LV {s.level}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            to={`/play/${s.gameId}`}
                            className="font-mono text-xs text-[#ff2e93] hover:underline"
                          >
                            Play Again →
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'badges' && <AchievementBadges earnedBadgeIds={player.badges || []} />}

      {activeTab === 'favorites' &&
        (favoriteGames.length === 0 ? (
          <div className="rounded-2xl border border-[#232846] bg-[#141729] p-8 text-center text-sm text-slate-400">
            No favorite games bookmarked yet.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {favoriteGames.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                isFavorite={(currentUser?.favoriteGameIds || []).includes(game.id)}
                onToggleFavorite={handleToggleFav}
              />
            ))}
          </div>
        ))}

      {activeTab === 'reviews' && (
        <div className="space-y-4">
          {playerReviews.length === 0 ? (
            <div className="rounded-2xl border border-[#232846] bg-[#141729] p-8 text-center text-sm text-slate-400">
              No reviews written yet.
            </div>
          ) : (
            playerReviews.map((review) => {
              const game = games.find((g) => g.id === review.gameId);
              return (
                <div
                  key={review.id}
                  className="rounded-2xl border border-[#232846] bg-[#141729] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      to={`/play/${review.gameId}`}
                      className="font-display text-lg font-bold text-[#00f0ff] hover:underline"
                    >
                      {game?.title || review.gameId}
                    </Link>
                    <div className="flex items-center gap-0.5 text-[#ffb800]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${i < review.rating ? 'fill-[#ffb800]' : 'text-slate-700'}`}
                        />
                      ))}
                    </div>
                  </div>
                  <h4 className="mt-2 font-semibold text-white">{review.title}</h4>
                  <p className="mt-1 text-sm text-slate-300">{review.content}</p>
                </div>
              );
            })
          )}
        </div>
      )}

      <ProfileEditorModal isOpen={editorOpen} onClose={() => setEditorOpen(false)} />
    </div>
  );
}

function StatCard({ label, value, icon: Icon, accent }) {
  return (
    <div className="rounded-2xl border border-[#232846] bg-[#141729] p-4">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
          {label}
        </span>
        <Icon className={`h-4 w-4 ${accent}`} />
      </div>
      <p className={`mt-2 font-display text-2xl font-bold ${accent}`}>{value}</p>
    </div>
  );
}
