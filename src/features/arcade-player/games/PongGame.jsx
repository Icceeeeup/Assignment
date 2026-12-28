import { useEffect, useRef, useState, useCallback } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { retroAudio } from '../retroAudio';

/**
 * Built-in HTML5 Canvas Game: Hyper Pong Turbo
 * High-speed neon duel vs adaptive AI with rally multiplier scoring.
 */

const WIDTH = 624;
const HEIGHT = 420;
const PADDLE_H = 88;
const PADDLE_W = 14;

const isTypingTarget = () => {
  const tag = document.activeElement?.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
};

export function PongGame({ onScoreChange, onGameOver, muted, isPaused }) {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const keysRef = useRef({ up: false, down: false });
  const [status, setStatus] = useState('idle');
  const [localScore, setLocalScore] = useState(0);

  const resetGame = useCallback(() => {
    stateRef.current = {
      playerY: (HEIGHT - PADDLE_H) / 2,
      aiY: (HEIGHT - PADDLE_H) / 2,
      ballX: WIDTH / 2,
      ballY: HEIGHT / 2,
      vx: 4.5,
      vy: (Math.random() - 0.5) * 4.5,
      score: 0,
      rally: 0,
      aiPoints: 0,
    };
    setLocalScore(0);
    setStatus('playing');
    onScoreChange?.(0, 1);
    retroAudio.coin(muted);
  }, [muted, onScoreChange]);

  useEffect(() => {
    const down = (e) => {
      if (isTypingTarget()) return;
      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') {
        e.preventDefault();
        keysRef.current.up = true;
      }
      if (k === 'arrowdown' || k === 's') {
        e.preventDefault();
        keysRef.current.down = true;
      }
    };
    const up = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') keysRef.current.up = false;
      if (k === 'arrowdown' || k === 's') keysRef.current.down = false;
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
    const y = (e.clientY - rect.top) * (HEIGHT / rect.height) - PADDLE_H / 2;
    s.playerY = Math.max(0, Math.min(HEIGHT - PADDLE_H, y));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let rafId;

    const resetBall = (s, dir) => {
      s.ballX = WIDTH / 2;
      s.ballY = HEIGHT / 2;
      s.vx = dir * 4.5;
      s.vy = (Math.random() - 0.5) * 4.5;
      s.rally = 0;
    };

    const loop = () => {
      ctx.fillStyle = '#050912';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      // Center dashed line
      ctx.strokeStyle = 'rgba(148,163,184,0.28)';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 12]);
      ctx.beginPath();
      ctx.moveTo(WIDTH / 2, 0);
      ctx.lineTo(WIDTH / 2, HEIGHT);
      ctx.stroke();
      ctx.setLineDash([]);

      const s = stateRef.current;
      if (s && status === 'playing' && !isPaused) {
        if (keysRef.current.up) s.playerY -= 7;
        if (keysRef.current.down) s.playerY += 7;
        s.playerY = Math.max(0, Math.min(HEIGHT - PADDLE_H, s.playerY));

        // Adaptive AI
        const target = s.ballY - PADDLE_H / 2;
        const aiSpeed = Math.min(5.2, 3.3 + s.rally * 0.14);
        if (s.aiY < target - 8) s.aiY += aiSpeed;
        else if (s.aiY > target + 8) s.aiY -= aiSpeed;
        s.aiY = Math.max(0, Math.min(HEIGHT - PADDLE_H, s.aiY));

        s.ballX += s.vx;
        s.ballY += s.vy;

        if (s.ballY - 9 <= 0 || s.ballY + 9 >= HEIGHT) {
          s.vy = -s.vy;
          retroAudio.hit(muted);
        }

        // Player paddle hit
        if (
          s.vx < 0 &&
          s.ballX - 9 <= 34 &&
          s.ballX >= 18 &&
          s.ballY >= s.playerY &&
          s.ballY <= s.playerY + PADDLE_H
        ) {
          const offset = (s.ballY - (s.playerY + PADDLE_H / 2)) / (PADDLE_H / 2);
          s.vx = Math.min(10.5, Math.abs(s.vx) * 1.08);
          s.vy = offset * 6.5;
          s.rally += 1;
          s.score += 150 + s.rally * 40;
          setLocalScore(s.score);
          onScoreChange?.(s.score, Math.max(1, Math.floor(s.rally / 3) + 1));
          retroAudio.score(muted, false);
        }

        // AI paddle hit
        if (
          s.vx > 0 &&
          s.ballX + 9 >= WIDTH - 34 &&
          s.ballX <= WIDTH - 18 &&
          s.ballY >= s.aiY &&
          s.ballY <= s.aiY + PADDLE_H
        ) {
          const offset = (s.ballY - (s.aiY + PADDLE_H / 2)) / (PADDLE_H / 2);
          s.vx = -Math.min(10.5, Math.abs(s.vx) * 1.06);
          s.vy = offset * 6.2;
          retroAudio.hit(muted);
        }

        // Player scored
        if (s.ballX > WIDTH + 12) {
          s.score += 1000;
          setLocalScore(s.score);
          onScoreChange?.(s.score, Math.max(1, Math.floor(s.score / 2000) + 1));
          retroAudio.fanfare(muted);
          resetBall(s, -1);
        }

        // AI scored
        if (s.ballX < -12) {
          s.aiPoints += 1;
          retroAudio.hit(muted);
          if (s.aiPoints >= 3) {
            retroAudio.gameOver(muted);
            setStatus('gameover');
            onGameOver?.(s.score, Math.max(1, Math.floor(s.score / 2000) + 1));
          } else {
            resetBall(s, 1);
          }
        }
      }

      if (s) {
        ctx.font = 'bold 12px monospace';
        ctx.fillStyle = '#00f0ff';
        ctx.fillText(`RALLY x${Math.max(1, s.rally)}`, 20, 26);
        ctx.fillStyle = '#ff2e93';
        ctx.fillText(`LIVES: ${'♥ '.repeat(Math.max(0, 3 - s.aiPoints))}`, WIDTH - 115, 26);

        // Player paddle
        ctx.save();
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#00f0ff';
        ctx.fillRect(20, s.playerY, PADDLE_W, PADDLE_H);
        ctx.restore();

        // AI paddle
        ctx.save();
        ctx.shadowColor = '#ff2e93';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#ff2e93';
        ctx.fillRect(WIDTH - 34, s.aiY, PADDLE_W, PADDLE_H);
        ctx.restore();

        // Ball
        ctx.save();
        ctx.shadowColor = '#39ff14';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#39ff14';
        ctx.beginPath();
        ctx.arc(s.ballX, s.ballY, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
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
        className="w-full max-w-[624px] cursor-ns-resize rounded-xl border border-[#232846] bg-[#050912]"
      />

      {(status !== 'playing' || isPaused) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-[#050712]/80 backdrop-blur-[2px] p-4 text-center">
          {status === 'idle' && (
            <>
              <p className="font-pixel text-xs text-[#39ff14]">HYPER PONG TURBO</p>
              <p className="mt-2 max-w-xs text-sm text-slate-300">
                Use W/S, Arrow Up/Down, or Mouse to out-rally the cyber AI!
              </p>
              <button
                type="button"
                onClick={resetGame}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#00f0ff] px-6 py-3 font-display text-sm font-bold text-[#07080f] shadow-[0_0_24px_rgba(0,240,255,0.45)] transition hover:scale-105"
              >
                <Play className="h-4 w-4 fill-current" />
                Start Duel
              </button>
            </>
          )}
          {status === 'playing' && isPaused && (
            <p className="font-pixel text-sm text-[#ffb800]">PAUSED</p>
          )}
          {status === 'gameover' && (
            <>
              <p className="font-pixel text-sm text-[#ff2e93]">MATCH OVER</p>
              <p className="mt-3 font-display text-3xl font-bold text-[#00f0ff]">
                {localScore.toLocaleString()} PTS
              </p>
              <button
                type="button"
                onClick={resetGame}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#ff2e93] px-5 py-2.5 font-display text-sm font-bold text-white transition hover:scale-105"
              >
                <RotateCcw className="h-4 w-4" />
                Rematch
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
