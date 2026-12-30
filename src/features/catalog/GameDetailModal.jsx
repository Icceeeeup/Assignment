import { Link } from 'react-router-dom';
import { Play, Star, Users, Trophy, Cpu, Calendar, Code2 } from 'lucide-react';
import { Modal, Badge } from '../../components';
import { useRetroData } from '../../lib/RetroDataContext';
import { FavoriteButton } from './FavoriteButton';

/**
 * Rich Game Detail Modal displaying synopsis, controls preview, top 3 scores,
 * and direct launch button to the Arcade Player Stage.
 */

export function GameDetailModal({ game, isOpen, onClose }) {
  const { scores, activePlayersByGame } = useRetroData();

  if (!game) return null;

  const playingNow = Number(activePlayersByGame?.[game.id] || 0);

  const topScores = scores
    .filter((s) => s.gameId === game.id)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={game.title}
      subtitle={`${game.developer} • ${game.releaseYear}`}
      accent={game.accentColor || 'cyan'}
      maxWidth="lg"
    >
      <div className="space-y-5">
        {/* Cover */}
        <div className="relative overflow-hidden rounded-2xl border border-[#232846]">
          <img src={game.coverImage} alt={game.title} className="aspect-[16/9] w-full object-cover" />
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <Badge variant={game.accentColor || 'cyan'} glow>
              {game.console}
            </Badge>
            <Badge variant="slate">{game.genre}</Badge>
            {game.engineType === 'emulator' && (
              <Badge variant="purple" icon={Cpu}>
                EmulatorJS ROM Slot
              </Badge>
            )}
          </div>
        </div>

        {/* Meta strip */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl border border-[#232846] bg-[#141729] p-3">
            <Star className="mx-auto h-4 w-4 text-[#ffb800] fill-[#ffb800]" />
            <p className="mt-1 font-display text-lg font-bold text-white">
              {Number(game.avgRating || 0).toFixed(1)}
            </p>
            <p className="font-mono text-[10px] text-slate-400">RATING</p>
          </div>
          <div className="rounded-xl border border-[#232846] bg-[#141729] p-3">
            <Users
              className={`mx-auto h-4 w-4 ${playingNow > 0 ? 'text-[#39ff14]' : 'text-slate-500'}`}
            />
            <p
              className={`mt-1 font-display text-lg font-bold ${
                playingNow > 0 ? 'text-[#39ff14]' : 'text-white'
              }`}
            >
              {playingNow}
            </p>
            <p className="font-mono text-[10px] text-slate-400">PLAYING NOW</p>
          </div>
          <div className="rounded-xl border border-[#232846] bg-[#141729] p-3">
            <Calendar className="mx-auto h-4 w-4 text-[#39ff14]" />
            <p className="mt-1 font-display text-lg font-bold text-white">{game.releaseYear}</p>
            <p className="font-mono text-[10px] text-slate-400">RELEASE</p>
          </div>
        </div>

        {/* Synopsis */}
        <div>
          <h4 className="mb-1.5 flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-slate-400">
            <Code2 className="h-3.5 w-3.5 text-[#00f0ff]" />
            About this Cabinet
          </h4>
          <p className="text-sm leading-relaxed text-slate-300">{game.description}</p>
        </div>

        {/* Controls + Top 3 Scores */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[#232846] bg-[#141729] p-4">
            <h4 className="mb-2.5 font-mono text-xs uppercase tracking-wider text-slate-400">
              Controls
            </h4>
            <ul className="space-y-2 text-xs">
              {(game.controls || []).map((ctrl) => (
                <li key={ctrl.keys} className="flex items-center justify-between gap-2">
                  <kbd className="rounded border border-[#00f0ff]/40 bg-[#07080f] px-2 py-0.5 font-mono text-[11px] text-[#00f0ff]">
                    {ctrl.keys}
                  </kbd>
                  <span className="text-slate-300">{ctrl.action}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[#232846] bg-[#141729] p-4">
            <h4 className="mb-2.5 flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-slate-400">
              <Trophy className="h-3.5 w-3.5 text-[#ffb800]" />
              Top 3 High Scores
            </h4>
            {topScores.length === 0 ? (
              <p className="text-xs text-slate-500">Be the first to claim #1!</p>
            ) : (
              <ul className="space-y-2 text-xs">
                {topScores.map((s, idx) => (
                  <li key={s.id} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-slate-200">
                      <span className="font-mono font-bold text-[#ffb800]">#{idx + 1}</span>
                      <span className="truncate font-mono">@{s.username}</span>
                    </span>
                    <span className="font-mono font-bold text-[#00f0ff]">
                      {s.score.toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3 border-t border-[#232846] pt-4">
          <Link
            to={`/play/${game.id}`}
            onClick={onClose}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#00f0ff] px-5 py-3 font-display text-sm font-bold text-[#07080f] transition hover:bg-[#5df7ff] hover:shadow-[0_0_20px_rgba(0,240,255,0.45)]"
          >
            <Play className="h-4 w-4 fill-current" />
            Launch in Arcade Stage
          </Link>
          <FavoriteButton gameId={game.id} showLabel />
        </div>
      </div>
    </Modal>
  );
}
