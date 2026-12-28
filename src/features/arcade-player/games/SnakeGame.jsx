import { useEffect, useRef, useState, useCallback } from 'react';
import { Play, RotateCcw, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import { retroAudio } from '../retroAudio';

/**
 * Built-in HTML5 Canvas Game: Neon Serpent DX (Snake)
 * 24x18 glowing grid with regular plasma apples, rare golden bonus orbs,
 * progressive speed scaling, keyboard + on-screen touch controls.
 */

const COLS = 24;
const ROWS = 18;
const CELL = 26;
const WIDTH = COLS * CELL;
const HEIGHT = ROWS * CELL;

const isTypingTarget = () => {
  const tag = document.activeElement?.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
};

export function SnakeGame({ onScoreChange, onGameOver, muted, isPaused }) {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const [status, setStatus] = useState('idle'); // idle | playing | gameover
  const [localScore, setLocalScore] = useState(0);
  const [localLevel, setLocalLevel] = useState(1);

  const spawnFood = useCallback((snake, isBonus = false) => {
    const occupied = new Set(snake.map((s) => `${s.x},${s.y}`));
    let pos;
    do {
      pos = {
        x: Math.floor(Math.random() * COLS),
        y: Math.floor(Math.random() * ROWS),
        bonus: isBonus,
        ttl: isBonus ? 45 : null,
      };
    } while (occupied.has(`${pos.x},${pos.y}`));
    return pos;
  }, []);

  const resetGame = useCallback(() => {
    const initialSnake = [
      { x: 10, y: 9 },
      { x: 9, y: 9 },
      { x: 8, y: 9 },
    ];
    stateRef.current = {
      snake: initialSnake,
      dir: { x: 1, y: 0 },
      nextDir: { x: 1, y: 0 },
      food: spawnFood(initialSnake, false),
      bonusFood: null,
      score: 0,
      level: 1,
      eaten: 0,
      tickMs: 125,
      lastTick: 0,
    };
    setLocalScore(0);
    setLocalLevel(1);
    setStatus('playing');
    onScoreChange?.(0, 1);
    retroAudio.coin(muted);
  }, [spawnFood, onScoreChange, muted]);

  const setDirection = useCallback((dx, dy) => {
    const s = stateRef.current;
    if (!s) return;
    if (s.dir.x === -dx && s.dir.y === -dy) return;
    s.nextDir = { x: dx, y: dy };
  }, []);

  // Keyboard listener (ignores inputs/textareas so chat & reviews work)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (isTypingTarget()) return;
      if (status !== 'playing') return;

      const key = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        e.preventDefault();
      }
      if (key === 'arrowup' || key === 'w') setDirection(0, -1);
      if (key === 'arrowdown' || key === 's') setDirection(0, 1);
      if (key === 'arrowleft' || key === 'a') setDirection(-1, 0);
      if (key === 'arrowright' || key === 'd') setDirection(1, 0);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status, setDirection]);

  // Main render + fixed-timestep game loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let rafId;

    const draw = (time) => {
      ctx.fillStyle = '#050712';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      // Subtle neon grid
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= WIDTH; x += CELL) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, HEIGHT);
        ctx.stroke();
      }
      for (let y = 0; y <= HEIGHT; y += CELL) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(WIDTH, y);
        ctx.stroke();
      }

      const s = stateRef.current;
      if (s && status === 'playing' && !isPaused) {
        if (time - s.lastTick >= s.tickMs) {
          s.lastTick = time;
          s.dir = s.nextDir;

          const head = {
            x: s.snake[0].x + s.dir.x,
            y: s.snake[0].y + s.dir.y,
          };

          const hitWall = head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS;
          const hitSelf = s.snake.some((seg) => seg.x === head.x && seg.y === head.y);

          if (hitWall || hitSelf) {
            retroAudio.gameOver(muted);
            setStatus('gameover');
            onGameOver?.(s.score, s.level);
          } else {
            s.snake.unshift(head);

            let grew = false;
            if (head.x === s.food.x && head.y === s.food.y) {
              grew = true;
              s.eaten += 1;
              const pts = 150 + s.level * 25;
              s.score += pts;
              s.level = Math.floor(s.eaten / 4) + 1;
              s.tickMs = Math.max(58, 125 - (s.level - 1) * 7);
              s.food = spawnFood(s.snake, false);
              if (s.eaten % 5 === 0 && !s.bonusFood) {
                s.bonusFood = spawnFood(s.snake, true);
              }
              retroAudio.score(muted, false);
              setLocalScore(s.score);
              setLocalLevel(s.level);
              onScoreChange?.(s.score, s.level);
            } else if (s.bonusFood && head.x === s.bonusFood.x && head.y === s.bonusFood.y) {
              grew = true;
              const pts = 500 + s.level * 50;
              s.score += pts;
              s.bonusFood = null;
              retroAudio.score(muted, true);
              setLocalScore(s.score);
              onScoreChange?.(s.score, s.level);
            }

            if (s.bonusFood) {
              s.bonusFood.ttl -= 1;
              if (s.bonusFood.ttl <= 0) s.bonusFood = null;
            }

            if (!grew) s.snake.pop();
          }
        }
      }

      if (s) {
        // Draw regular plasma apple
        const fx = s.food.x * CELL + CELL / 2;
        const fy = s.food.y * CELL + CELL / 2;
        const pulse = 1 + Math.sin(time / 120) * 0.14;
        ctx.save();
        ctx.shadowColor = '#ff2e93';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#ff2e93';
        ctx.beginPath();
        ctx.arc(fx, fy, (CELL * 0.34) * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(fx - 2, fy - 2, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Draw golden bonus orb
        if (s.bonusFood) {
          const bx = s.bonusFood.x * CELL + CELL / 2;
          const by = s.bonusFood.y * CELL + CELL / 2;
          ctx.save();
          ctx.shadowColor = '#ffb800';
          ctx.shadowBlur = 20;
          ctx.fillStyle = '#ffb800';
          ctx.beginPath();
          ctx.arc(bx, by, CELL * 0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff7d6';
          ctx.beginPath();
          ctx.arc(bx, by, CELL * 0.16, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Draw serpent
        s.snake.forEach((seg, idx) => {
          const x = seg.x * CELL + 2;
          const y = seg.y * CELL + 2;
          const size = CELL - 4;
          ctx.save();
          if (idx === 0) {
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 18;
            ctx.fillStyle = '#00f0ff';
          } else {
            ctx.shadowColor = '#39ff14';
            ctx.shadowBlur = idx < 4 ? 10 : 4;
            const fade = Math.max(0.45, 1 - idx * 0.025);
            ctx.fillStyle = `rgba(57, 255, 20, ${fade})`;
          }
          ctx.fillRect(x, y, size, size);
          if (idx === 0) {
            ctx.fillStyle = '#050712';
            ctx.fillRect(x + 5, y + 5, 4, 4);
            ctx.fillRect(x + size - 9, y + 5, 4, 4);
          }
          ctx.restore();
        });
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [status, isPaused, muted, onGameOver, onScoreChange, spawnFood]);

  return (
    <div className="relative flex flex-col items-center">
      <canvas
        ref={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        className="w-full max-w-[624px] rounded-xl border border-[#232846] bg-[#050712] shadow-inner"
      />

      {/* Overlay for Idle / Paused / Game Over */}
      {(status !== 'playing' || isPaused) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-[#050712]/80 backdrop-blur-[2px] text-center p-4">
          {status === 'idle' && (
            <>
              <p className="font-pixel text-xs text-[#39ff14]">NEON SERPENT DX</p>
              <p className="mt-2 max-w-xs text-sm text-slate-300">
                Use WASD or Arrow Keys to devour plasma apples &amp; golden bonus orbs.
              </p>
              <button
                type="button"
                onClick={resetGame}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#00f0ff] px-6 py-3 font-display text-sm font-bold text-[#07080f] shadow-[0_0_24px_rgba(0,240,255,0.45)] transition hover:scale-105"
              >
                <Play className="h-4 w-4 fill-current" />
                Press Start
              </button>
            </>
          )}

          {status === 'playing' && isPaused && (
            <>
              <p className="font-pixel text-sm text-[#ffb800]">PAUSED</p>
              <p className="mt-2 text-xs text-slate-300">Press P or click Resume above</p>
            </>
          )}

          {status === 'gameover' && (
            <>
              <p className="font-pixel text-sm text-[#ff2e93]">GAME OVER</p>
              <p className="mt-3 font-display text-3xl font-bold text-[#00f0ff]">
                {localScore.toLocaleString()} PTS
              </p>
              <p className="font-mono text-xs text-slate-400">Reached Level {localLevel}</p>
              <button
                type="button"
                onClick={resetGame}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#ff2e93] px-5 py-2.5 font-display text-sm font-bold text-white shadow-[0_0_20px_rgba(255,46,147,0.45)] transition hover:scale-105"
              >
                <RotateCcw className="h-4 w-4" />
                Play Again
              </button>
              <p className="mt-2 font-mono text-[11px] text-[#39ff14]">
                Hit &quot;Submit Score&quot; below to lock it on the leaderboard!
              </p>
            </>
          )}
        </div>
      )}

      {/* Compact On-Screen Controls for Touch / Mouse */}
      <div className="mt-3 flex items-center gap-2 sm:hidden">
        <button type="button" onClick={() => setDirection(-1, 0)} className="rounded-lg border border-[#232846] bg-[#141729] p-3 text-[#00f0ff]" aria-label="Left">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex flex-col gap-2">
          <button type="button" onClick={() => setDirection(0, -1)} className="rounded-lg border border-[#232846] bg-[#141729] p-3 text-[#00f0ff]" aria-label="Up">
            <ArrowUp className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setDirection(0, 1)} className="rounded-lg border border-[#232846] bg-[#141729] p-3 text-[#00f0ff]" aria-label="Down">
            <ArrowDown className="h-4 w-4" />
          </button>
        </div>
        <button type="button" onClick={() => setDirection(1, 0)} className="rounded-lg border border-[#232846] bg-[#141729] p-3 text-[#00f0ff]" aria-label="Right">
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
