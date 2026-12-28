import { useEffect, useRef, useState, useCallback } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { retroAudio } from '../retroAudio';

/**
 * Built-in HTML5 Canvas Game: Cyber Breakout 2099
 * Multi-hit neon bricks, particle bursts, mouse or keyboard paddle control.
 */

const WIDTH = 624;
const HEIGHT = 468;
const PADDLE_W = 108;
const PADDLE_H = 14;
const ROW_COLORS = ['#ff2e93', '#a855f7', '#ffb800', '#00f0ff', '#39ff14'];

const isTypingTarget = () => {
  const tag = document.activeElement?.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
};

function createBricks(level) {
  const rows = Math.min(6, 4 + Math.floor((level - 1) / 2));
  const cols = 8;
  const pad = 10;
  const marginX = 28;
  const brickW = (WIDTH - marginX * 2 - pad * (cols - 1)) / cols;
  const brickH = 22;
  const bricks = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      bricks.push({
        x: marginX + c * (brickW + pad),
        y: 54 + r * (brickH + pad),
        w: brickW,
        h: brickH,
        hp: r === 0 && level >= 2 ? 2 : 1,
        color: ROW_COLORS[r % ROW_COLORS.length],
      });
    }
  }
  return bricks;
}

export function BreakoutGame({ onScoreChange, onGameOver, muted, isPaused }) {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const keysRef = useRef({ left: false, right: false });
  const [status, setStatus] = useState('idle');
  const [localScore, setLocalScore] = useState(0);
  const [localLevel, setLocalLevel] = useState(1);

  const resetGame = useCallback(() => {
    stateRef.current = {
      paddleX: (WIDTH - PADDLE_W) / 2,
      ballX: WIDTH / 2,
      ballY: HEIGHT - 54,
      vx: 3.4 * (Math.random() > 0.5 ? 1 : -1),
      vy: -4.2,
      radius: 8,
      bricks: createBricks(1),
      particles: [],
      score: 0,
      level: 1,
      lives: 3,
      attached: false,
    };
    setLocalScore(0);
    setLocalLevel(1);
    setStatus('playing');
    onScoreChange?.(0, 1);
    retroAudio.coin(muted);
  }, [muted, onScoreChange]);

  useEffect(() => {
    const down = (e) => {
      if (isTypingTarget()) return;
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') {
        e.preventDefault();
        keysRef.current.left = true;
      }
      if (k === 'arrowright' || k === 'd') {
        e.preventDefault();
        keysRef.current.right = true;
      }
      if (k === ' ' && stateRef.current?.attached) {
        e.preventDefault();
        stateRef.current.attached = false;
      }
    };
    const up = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') keysRef.current.left = false;
      if (k === 'arrowright' || k === 'd') keysRef.current.right = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  const handleMouseMove = (e) => {
    const s = stateRef.current;
    const canvas = canvasRef.current;
    if (!s || !canvas || status !== 'playing' || isPaused) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = WIDTH / rect.width;
    const x = (e.clientX - rect.left) * scaleX - PADDLE_W / 2;
    s.paddleX = Math.max(0, Math.min(WIDTH - PADDLE_W, x));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let rafId;

    const spawnBurst = (x, y, color) => {
      const s = stateRef.current;
      for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.4;
        const speed = 1.5 + Math.random() * 2.5;
        s.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 24,
          color,
        });
      }
    };

    const loop = () => {
      ctx.fillStyle = '#060613';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      const s = stateRef.current;
      if (s && status === 'playing' && !isPaused) {
        if (keysRef.current.left) s.paddleX -= 7;
        if (keysRef.current.right) s.paddleX += 7;
        s.paddleX = Math.max(0, Math.min(WIDTH - PADDLE_W, s.paddleX));

        if (s.attached) {
          s.ballX = s.paddleX + PADDLE_W / 2;
          s.ballY = HEIGHT - 42;
        } else {
          s.ballX += s.vx;
          s.ballY += s.vy;

          if (s.ballX - s.radius <= 0 || s.ballX + s.radius >= WIDTH) {
            s.vx = -s.vx;
            s.ballX = Math.max(s.radius, Math.min(WIDTH - s.radius, s.ballX));
            retroAudio.hit(muted);
          }
          if (s.ballY - s.radius <= 0) {
            s.vy = Math.abs(s.vy);
            retroAudio.hit(muted);
          }

          // Paddle collision
          const paddleY = HEIGHT - 32;
          if (
            s.vy > 0 &&
            s.ballY + s.radius >= paddleY &&
            s.ballY - s.radius <= paddleY + PADDLE_H &&
            s.ballX >= s.paddleX &&
            s.ballX <= s.paddleX + PADDLE_W
          ) {
            const rel = (s.ballX - (s.paddleX + PADDLE_W / 2)) / (PADDLE_W / 2);
            const speed = Math.min(7.5, Math.hypot(s.vx, s.vy) * 1.015);
            s.vx = rel * speed * 0.85;
            s.vy = -Math.sqrt(Math.max(9, speed * speed - s.vx * s.vx));
            retroAudio.hit(muted);
          }

          // Brick collision
          for (let i = s.bricks.length - 1; i >= 0; i--) {
            const b = s.bricks[i];
            if (
              s.ballX + s.radius > b.x &&
              s.ballX - s.radius < b.x + b.w &&
              s.ballY + s.radius > b.y &&
              s.ballY - s.radius < b.y + b.h
            ) {
              s.vy = -s.vy;
              b.hp -= 1;
              spawnBurst(b.x + b.w / 2, b.y + b.h / 2, b.color);
              if (b.hp <= 0) {
                s.bricks.splice(i, 1);
                s.score += 200 * s.level;
                retroAudio.score(muted, false);
              } else {
                s.score += 100;
                retroAudio.hit(muted);
              }
              setLocalScore(s.score);
              onScoreChange?.(s.score, s.level);
              break;
            }
          }

          // Level clear
          if (s.bricks.length === 0) {
            s.level += 1;
            s.score += 1000;
            s.bricks = createBricks(s.level);
            s.attached = true;
            setLocalLevel(s.level);
            setLocalScore(s.score);
            onScoreChange?.(s.score, s.level);
            retroAudio.fanfare(muted);
          }

          // Lost ball
          if (s.ballY - s.radius > HEIGHT) {
            s.lives -= 1;
            if (s.lives <= 0) {
              retroAudio.gameOver(muted);
              setStatus('gameover');
              onGameOver?.(s.score, s.level);
            } else {
              s.attached = true;
              s.vx = 3.6 * (Math.random() > 0.5 ? 1 : -1);
              s.vy = -4.5;
              retroAudio.hit(muted);
            }
          }
        }

        // Particles update
        for (let i = s.particles.length - 1; i >= 0; i--) {
          const p = s.particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.life -= 1;
          if (p.life <= 0) s.particles.splice(i, 1);
        }
      }

      if (s) {
        // HUD inside canvas
        ctx.font = 'bold 12px monospace';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(`LVL ${s.level}`, 16, 26);
        ctx.fillStyle = '#ff2e93';
        ctx.fillText(`LIVES: ${'♥ '.repeat(Math.max(0, s.lives))}`, WIDTH - 120, 26);

        // Bricks
        s.bricks.forEach((b) => {
          ctx.save();
          ctx.shadowColor = b.color;
          ctx.shadowBlur = 10;
          ctx.fillStyle = b.hp > 1 ? '#ffffff' : b.color;
          ctx.fillRect(b.x, b.y, b.w, b.h);
          if (b.hp > 1) {
            ctx.strokeStyle = b.color;
            ctx.lineWidth = 3;
            ctx.strokeRect(b.x + 1.5, b.y + 1.5, b.w - 3, b.h - 3);
          }
          ctx.restore();
        });

        // Particles
        s.particles.forEach((p) => {
          ctx.globalAlpha = p.life / 24;
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, 4, 4);
        });
        ctx.globalAlpha = 1;

        // Paddle
        ctx.save();
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#00f0ff';
        ctx.fillRect(s.paddleX, HEIGHT - 32, PADDLE_W, PADDLE_H);
        ctx.fillStyle = '#e0feff';
        ctx.fillRect(s.paddleX + 12, HEIGHT - 29, PADDLE_W - 24, 4);
        ctx.restore();

        // Ball
        ctx.save();
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(s.ballX, s.ballY, s.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (s.attached && status === 'playing') {
          ctx.fillStyle = '#ffb800';
          ctx.font = 'bold 13px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('CLICK OR PRESS SPACE TO LAUNCH', WIDTH / 2, HEIGHT - 84);
          ctx.textAlign = 'left';
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [status, isPaused, muted, onGameOver, onScoreChange]);

  return (
    <div className="relative flex flex-col items-center">
      <canvas
        ref={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        onMouseMove={handleMouseMove}
        onClick={() => {
          if (stateRef.current?.attached) stateRef.current.attached = false;
        }}
        className="w-full max-w-[624px] cursor-crosshair rounded-xl border border-[#232846] bg-[#060613]"
      />

      {(status !== 'playing' || isPaused) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-[#050712]/80 backdrop-blur-[2px] p-4 text-center">
          {status === 'idle' && (
            <>
              <p className="font-pixel text-xs text-[#ff2e93]">CYBER BREAKOUT 2099</p>
              <p className="mt-2 max-w-xs text-sm text-slate-300">
                Move with Mouse or A/D / Arrow Keys. Shatter every firewall brick!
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
            <p className="font-pixel text-sm text-[#ffb800]">PAUSED</p>
          )}
          {status === 'gameover' && (
            <>
              <p className="font-pixel text-sm text-[#ff2e93]">SHIELDS DEPLETED</p>
              <p className="mt-3 font-display text-3xl font-bold text-[#00f0ff]">
                {localScore.toLocaleString()} PTS
              </p>
              <p className="font-mono text-xs text-slate-400">Cleared up to Stage {localLevel}</p>
              <button
                type="button"
                onClick={resetGame}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#ff2e93] px-5 py-2.5 font-display text-sm font-bold text-white transition hover:scale-105"
              >
                <RotateCcw className="h-4 w-4" />
                Play Again
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
