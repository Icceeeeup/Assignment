import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  Pause,
  Play,
  Monitor,
  Trophy,
  Cpu,
  Gamepad2,
  CheckCircle2,
  Crown,
  Star,
} from 'lucide-react';
import { Badge } from '../../components';
import { useRetroData } from '../../lib/RetroDataContext';
import { useAuth } from '../auth';
import { FavoriteButton } from '../catalog';
import { ReviewSection } from '../social';
import { GameLeaderboard } from '../leaderboard';
import { SnakeGame } from './games/SnakeGame';
import { BreakoutGame } from './games/BreakoutGame';
import { SpaceShooterGame } from './games/SpaceShooterGame';
import { PongGame } from './games/PongGame';
import { EmulatorJSSlot } from './EmulatorJSSlot';
import { ControlsGuide } from './ControlsGuide';
import { retroAudio } from './retroAudio';

/**
 * ArcadeStagePage (`/play/:gameId`)
 * The full retro arcade cabinet viewport featuring:
 *  - Built-in playable HTML5 Canvas mini-games OR EmulatorJS ROM slot
 *  - Full-screen toggle, CRT scanline toggle, audio mute, pause
 *  - Submit Score trigger wired directly to Supabase / Demo Realtime leaderboard
 *  - Controls guide, live per-game leaderboard, and nested review/comment section
 */

const GAME_COMPONENTS = {
  snake: SnakeGame,
  breakout: BreakoutGame,
  shooter: SpaceShooterGame,
  pong: PongGame,
};

export function ArcadeStagePage() {
  const { gameId } = useParams();
  const { games, scores, submitScore, incrementGamePlays, setActiveGame } = useRetroData();
  const { currentUser, openAuthModal } = useAuth();
  const viewportRef = useRef(null);
  const countedGameRef = useRef(null);

  const game = useMemo(() => games.find((g) => g.id === gameId), [games, gameId]);

  const [engineMode, setEngineMode] = useState('html5');
  const [scanlines, setScanlines] = useState(true);
  const [muted, setMuted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [currentScore, setCurrentScore] = useState(0);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [sessionBest, setSessionBest] = useState(0);
  const [submitStatus, setSubmitStatus] = useState(null); // { ok, message, isNewRecord }
  const [submitting, setSubmitting] = useState(false);

  // Broadcast live presence while user is inside this game cabinet
  useEffect(() => {
    if (!game?.id || !setActiveGame) return;
    setActiveGame(game.id);
    const handleUnload = () => setActiveGame(null);
    window.addEventListener('beforeunload', handleUnload);
    return () => {
      window.removeEventListener('beforeunload', handleUnload);
      setActiveGame(null);
    };
  }, [game?.id, setActiveGame]);

  // Reset stage state when switching games
  useEffect(() => {
    if (!game) return;
    setEngineMode(
      game.engineType === 'emulator' ||
        game.game_type === 'emulator' ||
        game.rom_url ||
        game.embed_url
        ? 'emulator'
        : 'html5'
    );
    setCurrentScore(0);
    setCurrentLevel(1);
    setSessionBest(0);
    setIsPaused(false);
    setSubmitStatus(null);
    if (countedGameRef.current !== game.id) {
      countedGameRef.current = game.id;
      incrementGamePlays(game.id);
    }
  }, [game?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Re-sync engine mode if game metadata hydrates after mount
  useEffect(() => {
    if (!game) return;
    if (
      game.engineType === 'emulator' ||
      game.game_type === 'emulator' ||
      game.rom_url ||
      game.embed_url
    ) {
      setEngineMode('emulator');
    }
  }, [game?.engineType, game?.game_type, game?.rom_url, game?.embed_url]); // eslint-disable-line react-hooks/exhaustive-deps

  // Track native Fullscreen API changes
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement && viewportRef.current) {
        await viewportRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if browser rejects fullscreen
    }
  }, []);

  // Keyboard shortcuts: P to pause, F to toggle fullscreen
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const k = e.key.toLowerCase();
      if (k === 'p') setIsPaused((prev) => !prev);
      if (k === 'f') toggleFullscreen();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleFullscreen]);

  const handleScoreChange = useCallback((score, level = 1) => {
    setCurrentScore(score);
    setCurrentLevel(level);
    setSessionBest((prev) => Math.max(prev, score));
  }, []);

  const handleGameOver = useCallback((score, level = 1) => {
    setCurrentScore(score);
    setCurrentLevel(level);
    setSessionBest((prev) => Math.max(prev, score));
  }, []);

  const topRecord = useMemo(() => {
    if (!game) return 0;
    return scores
      .filter((s) => s.gameId === game.id)
      .reduce((max, s) => Math.max(max, s.score), 0);
  }, [game, scores]);

  const scoreToSubmit = Math.max(currentScore, sessionBest);

  const handleSubmitScore = async () => {
    if (!currentUser) {
      openAuthModal('login');
      return;
    }
    if (!scoreToSubmit || scoreToSubmit <= 0) {
      setSubmitStatus({
        ok: false,
        message: 'Play a round first to earn points before submitting!',
      });
      return;
    }

    setSubmitting(true);
    const result = await submitScore({
      gameId: game.id,
      score: scoreToSubmit,
      level: currentLevel,
      user: currentUser,
    });
    setSubmitting(false);

    if (result.ok) {
      retroAudio.fanfare(muted);
      setSubmitStatus({
        ok: true,
        isNewRecord: result.isNewRecord,
        message: result.isNewRecord
          ? `NEW #1 RECORD! ${scoreToSubmit.toLocaleString()} pts posted to the live leaderboard!`
          : `Submitted ${scoreToSubmit.toLocaleString()} pts to the leaderboard!`,
      });
    } else {
      setSubmitStatus({ ok: false, message: result.error || 'Score submission failed.' });
    }
  };

  if (!game) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[#232846] bg-[#141729] p-10 text-center">
        <p className="font-pixel text-xs text-[#ff2e93]">CABINET OFFLINE</p>
        <h1 className="mt-3 font-display text-2xl font-bold text-white">Game Not Found</h1>
        <p className="mt-2 text-sm text-slate-400">
          We couldn&apos;t locate cabinet <span className="font-mono text-[#00f0ff]">{gameId}</span>.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#00f0ff] px-5 py-2.5 font-display text-sm font-bold text-[#07080f]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Discovery Feed
        </Link>
      </div>
    );
  }

  const ActiveCanvasGame =
    GAME_COMPONENTS[game.engineType] || GAME_COMPONENTS[game.fallbackEngine] || SnakeGame;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Stage Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <Link
            to="/"
            className="mb-2 inline-flex items-center gap-1.5 font-mono text-xs text-slate-400 transition hover:text-[#00f0ff]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Arcade Floor
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">{game.title}</h1>
            <Badge variant={game.accentColor || 'cyan'} glow>
              {game.console}
            </Badge>
            <Badge variant="slate">{game.genre}</Badge>
            <span className="inline-flex items-center gap-1 font-mono text-xs text-[#ffb800]">
              <Star className="h-3.5 w-3.5 fill-[#ffb800]" />
              {Number(game.avgRating || 0).toFixed(1)}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-400">{game.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Engine Mode Switch */}
          <div className="flex rounded-xl border border-[#232846] bg-[#0e101c] p-1">
            <button
              type="button"
              onClick={() => setEngineMode('html5')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition ${
                engineMode === 'html5'
                  ? 'bg-[#00f0ff] text-[#07080f]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Gamepad2 className="h-3.5 w-3.5" />
              HTML5 Arcade
            </button>
            <button
              type="button"
              onClick={() => setEngineMode('emulator')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition ${
                engineMode === 'emulator'
                  ? 'bg-[#a855f7] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Cpu className="h-3.5 w-3.5" />
              EmulatorJS ROM
            </button>
          </div>
          <FavoriteButton gameId={game.id} />
        </div>
      </div>

      {/* Cabinet Viewport Container (Fullscreen target) */}
      <section
        ref={viewportRef}
        className={`overflow-hidden rounded-3xl border border-[#232846] bg-[#0a0c16] shadow-[0_24px_70px_rgba(0,0,0,0.65)] ${
          isFullscreen ? 'flex flex-col justify-between p-6' : ''
        }`}
      >
        {/* Top Cabinet HUD Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#232846] bg-[#0e101c] px-4 py-3 sm:px-5">
          {engineMode === 'emulator' ? (
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#c084fc]">
              <Cpu className="h-3.5 w-3.5" />
              <span>{game.console || game.platform || 'ROM'} Emulator</span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-4 font-mono text-xs">
              <div>
                <span className="text-slate-500">SCORE </span>
                <span className="font-bold text-[#00f0ff]">{currentScore.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-slate-500">BEST </span>
                <span className="font-bold text-[#39ff14]">{sessionBest.toLocaleString()}</span>
              </div>
              <div className="hidden sm:block">
                <span className="text-slate-500">RECORD </span>
                <span className="inline-flex items-center gap-1 font-bold text-[#ffb800]">
                  <Crown className="h-3 w-3" />
                  {topRecord.toLocaleString()}
                </span>
              </div>
            </div>
          )}

          <div className="flex items-center gap-1.5">
            {engineMode === 'html5' && (
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                title={isPaused ? 'Resume (P)' : 'Pause (P)'}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-xs transition ${
                  isPaused
                    ? 'border-[#ffb800]/60 bg-[#ffb800]/15 text-[#ffb800]'
                    : 'border-[#232846] bg-[#141729] text-slate-300 hover:text-white'
                }`}
              >
                {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">{isPaused ? 'Resume' : 'Pause'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setScanlines((s) => !s)}
              title="Toggle CRT Scanlines"
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-xs transition ${
                scanlines
                  ? 'border-[#00f0ff]/50 bg-[#00f0ff]/10 text-[#00f0ff]'
                  : 'border-[#232846] bg-[#141729] text-slate-400 hover:text-white'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">CRT</span>
            </button>

            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              title={muted ? 'Unmute Audio' : 'Mute Audio'}
              className="rounded-lg border border-[#232846] bg-[#141729] p-1.5 text-slate-300 transition hover:text-white"
            >
              {muted ? <VolumeX className="h-4 w-4 text-[#ff2e93]" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              title="Toggle Fullscreen (F)"
              className="inline-flex items-center gap-1 rounded-lg border border-[#232846] bg-[#141729] px-2.5 py-1.5 font-mono text-xs text-slate-200 transition hover:border-[#00f0ff]/50 hover:text-[#00f0ff]"
            >
              {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
            </button>
          </div>
        </div>

        {/* Viewport Stage */}
        <div
          className={`flex min-h-[420px] items-center justify-center bg-gradient-to-b from-[#07080f] to-[#0a0c18] p-4 sm:p-6 ${
            scanlines ? 'crt-scanlines' : ''
          }`}
        >
          <div className="relative z-0 w-full max-w-2xl">
            {engineMode === 'html5' ? (
              <ActiveCanvasGame
                onScoreChange={handleScoreChange}
                onGameOver={handleGameOver}
                muted={muted}
                isPaused={isPaused}
              />
            ) : (
              <EmulatorJSSlot
                game={game}
                defaultCore={game.core || game.emulatorCore || 'gba'}
                gameTitle={game.title}
                onSwitchToHtml5={() => setEngineMode('html5')}
              />
            )}
          </div>
        </div>

        {/* Submit Score Action Bar (HTML5 Arcade only) */}
        {engineMode === 'html5' && (
          <div className="border-t border-[#232846] bg-[#0e101c] px-4 py-3.5 sm:px-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#ffb800]/40 bg-[#ffb800]/10 text-[#ffb800]">
                  <Trophy className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-mono text-[11px] uppercase text-slate-400">
                    Ready to Submit Best Run
                  </p>
                  <p className="font-display text-lg font-bold text-white">
                    {Math.max(currentScore, sessionBest).toLocaleString()} PTS{' '}
                    <span className="font-mono text-xs font-normal text-slate-400">
                      (LV {currentLevel})
                    </span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSubmitScore}
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#ff2e93] to-[#a855f7] px-5 py-2.5 font-display text-sm font-bold text-white shadow-[0_0_20px_rgba(255,46,147,0.35)] transition hover:scale-[1.02] disabled:opacity-60"
              >
                <Trophy className="h-4 w-4" />
                {submitting ? 'Posting...' : 'Submit Score'}
              </button>
            </div>

            {submitStatus && (
              <div
                className={`mt-3 flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-mono ${
                  submitStatus.ok
                    ? submitStatus.isNewRecord
                      ? 'border-[#ffb800]/60 bg-[#ffb800]/15 text-[#ffb800]'
                      : 'border-[#39ff14]/50 bg-[#39ff14]/10 text-[#39ff14]'
                    : 'border-[#ff2e93]/50 bg-[#ff2e93]/10 text-[#ff8ac4]'
                }`}
              >
                {submitStatus.ok && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                <span>{submitStatus.message}</span>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Controls Guide */}
      <ControlsGuide controls={game.controls} />

      {/* Reviews & Live Per-Game Leaderboard (HTML5 Arcade only) */}
      {engineMode === 'emulator' ? (
        <div>
          <ReviewSection gameId={game.id} />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ReviewSection gameId={game.id} />
          </div>
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-20">
              <GameLeaderboard gameId={game.id} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
