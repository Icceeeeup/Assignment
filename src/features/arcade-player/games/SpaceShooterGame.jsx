import { useEffect, useRef, useState, useCallback } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { retroAudio } from '../retroAudio';

/**
 * Built-in HTML5 Canvas Game: Star Vanguard (Space Shooter)
 * Parallax starfield, diving drone waves, plasma lasers & explosions.
 */

const WIDTH = 624;
const HEIGHT = 468;

const isTypingTarget = () => {
  const tag = document.activeElement?.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
};

function spawnWave(wave) {
  const enemies = [];
  const count = Math.min(10, 5 + wave);
  const cols = Math.min(6, count);
  for (let i = 0; i < count; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    enemies.push({
      x: 80 + col * 86,
      y: 52 + row * 48,
      vx: (1.2 + wave * 0.18) * (row % 2 === 0 ? 1 : -1),
      size: 16,
      color: row % 2 === 0 ? '#ff2e93' : '#ffb800',
      cooldown: 60 + Math.random() * 140,
    });
  }
  return enemies;
}

export function SpaceShooterGame({ onScoreChange, onGameOver, muted, isPaused }) {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const keysRef = useRef({ left: false, right: false, fire: false });
  const [status, setStatus] = useState('idle');
  const [localScore, setLocalScore] = useState(0);
  const [localWave, setLocalWave] = useState(1);

  const resetGame = useCallback(() => {
    stateRef.current = {
      px: WIDTH / 2,
      py: HEIGHT - 50,
      bullets: [],
      enemyBullets: [],
      enemies: spawnWave(1),
      particles: [],
      stars: Array.from({ length: 50 }, () => ({
        x: Math.random() * WIDTH,
        y: Math.random() * HEIGHT,
        s: 0.6 + Math.random() * 2,
      })),
      fireTimer: 0,
      score: 0,
      wave: 1,
      lives: 3,
    };
    setLocalScore(0);
    setLocalWave(1);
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
      if (k === ' ') {
        e.preventDefault();
        keysRef.current.fire = true;
      }
    };
    const up = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') keysRef.current.left = false;
      if (k === 'arrowright' || k === 'd') keysRef.current.right = false;
      if (k === ' ') keysRef.current.fire = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let rafId;

    const explode = (x, y, color) => {
      const s = stateRef.current;
      for (let i = 0; i < 10; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 1 + Math.random() * 3.5;
        s.particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 22, color });
      }
    };

    const loop = () => {
      ctx.fillStyle = '#040510';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      const s = stateRef.current;
      if (s) {
        // Stars always drift nicely
        s.stars.forEach((st) => {
          if (!isPaused) {
            st.y += st.s;
            if (st.y > HEIGHT) {
              st.y = 0;
              st.x = Math.random() * WIDTH;
            }
          }
          ctx.fillStyle = `rgba(255,255,255,${0.25 + st.s * 0.25})`;
          ctx.fillRect(st.x, st.y, st.s, st.s);
        });

        if (status === 'playing' && !isPaused) {
          if (keysRef.current.left) s.px -= 6;
          if (keysRef.current.right) s.px += 6;
          s.px = Math.max(24, Math.min(WIDTH - 24, s.px));

          s.fireTimer -= 1;
          if (keysRef.current.fire && s.fireTimer <= 0) {
            s.bullets.push({ x: s.px, y: s.py - 18, vy: -9 });
            s.fireTimer = 11;
            retroAudio.laser(muted);
          }

          s.bullets.forEach((b) => (b.y += b.vy));
          s.bullets = s.bullets.filter((b) => b.y > -20);

          s.enemyBullets.forEach((b) => (b.y += b.vy));
          s.enemyBullets = s.enemyBullets.filter((b) => b.y < HEIGHT + 20);

          // Enemies patrol & fire
          s.enemies.forEach((en) => {
            en.x += en.vx;
            if (en.x < 28 || en.x > WIDTH - 28) {
              en.vx = -en.vx;
              en.y += 14;
            }
            en.cooldown -= 1;
            if (en.cooldown <= 0) {
              s.enemyBullets.push({ x: en.x, y: en.y + 12, vy: 3.4 + s.wave * 0.2 });
              en.cooldown = Math.max(55, 160 - s.wave * 10) + Math.random() * 120;
            }
          });

          // Player bullet hits enemy
          for (let bi = s.bullets.length - 1; bi >= 0; bi--) {
            const b = s.bullets[bi];
            for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
              const en = s.enemies[ei];
              if (Math.abs(b.x - en.x) < en.size + 4 && Math.abs(b.y - en.y) < en.size + 4) {
                explode(en.x, en.y, en.color);
                s.enemies.splice(ei, 1);
                s.bullets.splice(bi, 1);
                s.score += 300 + s.wave * 50;
                retroAudio.score(muted, false);
                setLocalScore(s.score);
                onScoreChange?.(s.score, s.wave);
                break;
              }
            }
          }

          // Enemy bullet hits player
          for (let i = s.enemyBullets.length - 1; i >= 0; i--) {
            const b = s.enemyBullets[i];
            if (Math.abs(b.x - s.px) < 18 && Math.abs(b.y - s.py) < 16) {
              s.enemyBullets.splice(i, 1);
              explode(s.px, s.py, '#00f0ff');
              s.lives -= 1;
              retroAudio.hit(muted);
              if (s.lives <= 0) {
                retroAudio.gameOver(muted);
                setStatus('gameover');
                onGameOver?.(s.score, s.wave);
              }
            }
          }

          // Wave cleared
          if (s.enemies.length === 0) {
            s.wave += 1;
            s.score += 750;
            s.enemies = spawnWave(s.wave);
            setLocalWave(s.wave);
            setLocalScore(s.score);
            onScoreChange?.(s.score, s.wave);
            retroAudio.fanfare(muted);
          }

          // Enemies reach player line
          if (s.enemies.some((en) => en.y > HEIGHT - 70)) {
            retroAudio.gameOver(muted);
            setStatus('gameover');
            onGameOver?.(s.score, s.wave);
          }

          for (let i = s.particles.length - 1; i >= 0; i--) {
            const p = s.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.life -= 1;
            if (p.life <= 0) s.particles.splice(i, 1);
          }
        }

        // Draw HUD
        ctx.font = 'bold 12px monospace';
        ctx.fillStyle = '#ffb800';
        ctx.fillText(`WAVE ${s.wave}`, 16, 26);
        ctx.fillStyle = '#00f0ff';
        ctx.fillText(`SHIELD: ${'■ '.repeat(Math.max(0, s.lives))}`, WIDTH - 135, 26);

        // Bullets
        ctx.fillStyle = '#39ff14';
        s.bullets.forEach((b) => ctx.fillRect(b.x - 2, b.y - 10, 4, 16));
        ctx.fillStyle = '#ff2e93';
        s.enemyBullets.forEach((b) => ctx.fillRect(b.x - 3, b.y - 4, 6, 10));

        // Enemies
        s.enemies.forEach((en) => {
          ctx.save();
          ctx.shadowColor = en.color;
          ctx.shadowBlur = 12;
          ctx.fillStyle = en.color;
          ctx.beginPath();
          ctx.moveTo(en.x, en.y + 14);
          ctx.lineTo(en.x - 16, en.y - 12);
          ctx.lineTo(en.x, en.y - 4);
          ctx.lineTo(en.x + 16, en.y - 12);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        });

        // Player starfighter
        ctx.save();
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#00f0ff';
        ctx.beginPath();
        ctx.moveTo(s.px, s.py - 20);
        ctx.lineTo(s.px - 20, s.py + 16);
        ctx.lineTo(s.px, s.py + 8);
        ctx.lineTo(s.px + 20, s.py + 16);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(s.px, s.py, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Particles
        s.particles.forEach((p) => {
          ctx.globalAlpha = p.life / 22;
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, 4, 4);
        });
        ctx.globalAlpha = 1;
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
        className="w-full max-w-[624px] rounded-xl border border-[#232846] bg-[#040510]"
      />

      {(status !== 'playing' || isPaused) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-[#050712]/80 backdrop-blur-[2px] p-4 text-center">
          {status === 'idle' && (
            <>
              <p className="font-pixel text-xs text-[#ffb800]">STAR VANGUARD</p>
              <p className="mt-2 max-w-xs text-sm text-slate-300">
                Steer with A/D or Arrow Keys. Hold SPACE to fire plasma lasers!
              </p>
              <button
                type="button"
                onClick={resetGame}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#00f0ff] px-6 py-3 font-display text-sm font-bold text-[#07080f] shadow-[0_0_24px_rgba(0,240,255,0.45)] transition hover:scale-105"
              >
                <Play className="h-4 w-4 fill-current" />
                Launch Fighter
              </button>
            </>
          )}
          {status === 'playing' && isPaused && (
            <p className="font-pixel text-sm text-[#ffb800]">PAUSED</p>
          )}
          {status === 'gameover' && (
            <>
              <p className="font-pixel text-sm text-[#ff2e93]">SHIP DESTROYED</p>
              <p className="mt-3 font-display text-3xl font-bold text-[#00f0ff]">
                {localScore.toLocaleString()} PTS
              </p>
              <p className="font-mono text-xs text-slate-400">Survived to Wave {localWave}</p>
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
