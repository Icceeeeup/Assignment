import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Crown, Radio, Search, Gamepad2 } from 'lucide-react';
import { Badge } from '../../components';
import { useRetroData } from '../../lib/RetroDataContext';
import { useAuth } from '../auth';
import { RankBadge } from './RankBadge';

/**
 * LeaderboardPage (`/leaderboards`) — Global Hall of Fame
 * Features a Top 3 Podium, game & timeframe filters, search,
 * and toggle between Aggregate Player Rankings and Top Single Runs.
 */

export function LeaderboardPage() {
  const { games, scores, users, isLiveDb } = useRetroData();
  const { currentUser } = useAuth();

  const [selectedGame, setSelectedGame] = useState('all');
  const [viewMode, setViewMode] = useState('aggregate'); // aggregate | runs
  const [timeframe, setTimeframe] = useState('all'); // all | week | today
  const [query, setQuery] = useState('');

  const filteredScores = useMemo(() => {
    const now = Date.now();
    return scores.filter((s) => {
      if (selectedGame !== 'all' && s.gameId !== selectedGame) return false;
      if (timeframe === 'today' && now - new Date(s.createdAt).getTime() > 86400 * 1000) {
        return false;
      }
      if (timeframe === 'week' && now - new Date(s.createdAt).getTime() > 7 * 86400 * 1000) {
        return false;
      }
      if (
        query.trim() &&
        !s.username.toLowerCase().includes(query.trim().toLowerCase()) &&
        !s.displayName.toLowerCase().includes(query.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [scores, selectedGame, timeframe, query]);

  const rows = useMemo(() => {
    if (selectedGame !== 'all' || viewMode === 'runs') {
      return [...filteredScores]
        .sort((a, b) => b.score - a.score)
        .map((s, idx) => ({
          key: s.id,
          rank: idx + 1,
          username: s.username,
          displayName: s.displayName,
          avatarUrl: s.avatarUrl,
          gameId: s.gameId,
          score: s.score,
          level: s.level,
          createdAt: s.createdAt,
          runs: 1,
        }));
    }

    // Aggregate total score per player across all games
    const map = new Map();
    filteredScores.forEach((s) => {
      const existing = map.get(s.username) || {
        key: s.username,
        username: s.username,
        displayName: s.displayName,
        avatarUrl: s.avatarUrl,
        score: 0,
        runs: 0,
        gamesSet: new Set(),
      };
      existing.score += s.score;
      existing.runs += 1;
      existing.gamesSet.add(s.gameId);
      map.set(s.username, existing);
    });

    return Array.from(map.values())
      .sort((a, b) => b.score - a.score)
      .map((entry, idx) => ({
        ...entry,
        rank: idx + 1,
        gamesCount: entry.gamesSet.size,
      }));
  }, [filteredScores, selectedGame, viewMode]);

  const podium = rows.slice(0, 3);
  const orderedPodium =
    podium.length === 3 ? [podium[1], podium[0], podium[2]] : podium;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-[#ffb800]">
            <Trophy className="h-3.5 w-3.5" />
            Hall of Fame
          </p>
          <h1 className="font-display text-3xl font-bold text-white">Global Leaderboards</h1>
          <p className="text-sm text-slate-400">
            Compete across {games.length} cabinets with {users.length} active challengers.
          </p>
        </div>

        <Badge variant="lime" icon={Radio} glow>
          {isLiveDb ? 'Realtime Connected' : 'Demo Realtime'}
        </Badge>
      </header>

      {/* Top 3 Podium */}
      {orderedPodium.length > 0 && (
        <section className="grid gap-4 md:grid-cols-3 md:items-end">
          {orderedPodium.map((player) => {
            const isFirst = player.rank === 1;
            const isSecond = player.rank === 2;
            const borderColor = isFirst
              ? 'border-[#ffb800]/70 bg-gradient-to-b from-[#ffb800]/15 to-[#141729] shadow-[0_0_32px_rgba(255,184,0,0.2)] md:-translate-y-3'
              : isSecond
                ? 'border-slate-400/50 bg-[#141729]'
                : 'border-amber-700/60 bg-[#141729]';

            return (
              <Link
                key={player.key}
                to={`/profile/${player.username}`}
                className={`group flex flex-col items-center rounded-3xl border p-6 text-center transition hover:scale-[1.02] ${borderColor}`}
              >
                <div className="mb-3">
                  <RankBadge rank={player.rank} />
                </div>
                <div className="relative">
                  <img
                    src={player.avatarUrl}
                    alt={player.displayName}
                    className={`rounded-2xl object-cover ring-2 ${
                      isFirst
                        ? 'h-20 w-20 ring-[#ffb800]'
                        : 'h-16 w-16 ring-[#232846]'
                    }`}
                  />
                  {isFirst && (
                    <Crown className="absolute -top-4 left-1/2 h-6 w-6 -translate-x-1/2 text-[#ffb800] fill-[#ffb800]/40" />
                  )}
                </div>
                <h3 className="mt-3 font-display text-lg font-bold text-white group-hover:text-[#00f0ff]">
                  {player.displayName}
                </h3>
                <p className="font-mono text-xs text-slate-400">@{player.username}</p>
                <p
                  className={`mt-3 font-mono text-2xl font-bold ${
                    isFirst ? 'text-[#ffb800]' : 'text-[#00f0ff]'
                  }`}
                >
                  {player.score.toLocaleString()}
                </p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  {selectedGame === 'all' && viewMode === 'aggregate'
                    ? `${player.runs} runs • ${player.gamesCount} games`
                    : `Level ${player.level || 1}`}
                </p>
              </Link>
            );
          })}
        </section>
      )}

      {/* Filter Bar */}
      <section className="flex flex-col gap-3 rounded-2xl border border-[#232846] bg-[#0e101c] p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedGame}
            onChange={(e) => setSelectedGame(e.target.value)}
            className="rounded-xl border border-[#232846] bg-[#141729] px-3 py-2 font-mono text-xs text-white outline-none focus:border-[#00f0ff]"
          >
            <option value="all">All Games (Global)</option>
            {games.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>

          {selectedGame === 'all' && (
            <div className="flex rounded-xl border border-[#232846] bg-[#141729] p-0.5 font-mono text-xs">
              <button
                type="button"
                onClick={() => setViewMode('aggregate')}
                className={`rounded-lg px-3 py-1.5 transition ${
                  viewMode === 'aggregate'
                    ? 'bg-[#00f0ff] font-bold text-[#07080f]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Top Players
              </button>
              <button
                type="button"
                onClick={() => setViewMode('runs')}
                className={`rounded-lg px-3 py-1.5 transition ${
                  viewMode === 'runs'
                    ? 'bg-[#00f0ff] font-bold text-[#07080f]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Top Runs
              </button>
            </div>
          )}

          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            className="rounded-xl border border-[#232846] bg-[#141729] px-3 py-2 font-mono text-xs text-white outline-none focus:border-[#00f0ff]"
          >
            <option value="all">All Time</option>
            <option value="week">This Week</option>
            <option value="today">Last 24h</option>
          </select>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find player..."
            className="w-full rounded-xl border border-[#232846] bg-[#07080f] py-2 pr-3 pl-9 text-xs text-white placeholder-slate-500 outline-none focus:border-[#00f0ff] md:w-52"
          />
        </div>
      </section>

      {/* Ranked Table */}
      <section className="overflow-hidden rounded-2xl border border-[#232846] bg-[#141729]">
        {rows.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-400">
            No matching runs found for the selected filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#232846] bg-[#0e101c] font-mono text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3">Rank</th>
                  <th className="px-4 py-3">Player</th>
                  <th className="px-4 py-3">
                    {selectedGame === 'all' && viewMode === 'aggregate' ? 'Activity' : 'Cabinet'}
                  </th>
                  <th className="px-4 py-3 text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#232846]/70">
                {rows.map((row) => {
                  const isMe = currentUser && currentUser.username === row.username;
                  const game = row.gameId ? games.find((g) => g.id === row.gameId) : null;

                  return (
                    <tr
                      key={row.key}
                      className={`transition hover:bg-white/5 ${isMe ? 'bg-[#00f0ff]/8' : ''}`}
                    >
                      <td className="px-4 py-3">
                        <RankBadge rank={row.rank} />
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          to={`/profile/${row.username}`}
                          className="flex items-center gap-3 group"
                        >
                          <img
                            src={row.avatarUrl}
                            alt={row.displayName}
                            className="h-9 w-9 rounded-xl object-cover"
                          />
                          <div>
                            <p className="font-semibold text-white group-hover:text-[#00f0ff]">
                              {row.displayName}
                            </p>
                            <p className="font-mono text-[11px] text-slate-500">@{row.username}</p>
                          </div>
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        {game ? (
                          <Link to={`/play/${game.id}`}>
                            <Badge variant={game.accentColor || 'cyan'} icon={Gamepad2}>
                              {game.title}
                            </Badge>
                          </Link>
                        ) : (
                          <span className="font-mono text-xs text-slate-400">
                            {row.runs} run{row.runs === 1 ? '' : 's'} across {row.gamesCount} game
                            {row.gamesCount === 1 ? '' : 's'}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-base font-bold text-[#00f0ff]">
                        {row.score.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
