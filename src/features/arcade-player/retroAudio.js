/**
 * Lightweight Web Audio API retro sound synthesizer.
 * Zero external audio files required; respects mute state gracefully.
 */

let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, duration = 0.08, type = 'square', volume = 0.06, endFreq = null) {
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + duration);
    }
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Ignore audio errors when autoplay is blocked
  }
}

export const retroAudio = {
  coin(muted) {
    if (muted) return;
    playTone(987, 0.08, 'square', 0.06);
    setTimeout(() => playTone(1318, 0.18, 'square', 0.06), 75);
  },
  score(muted, bonus = false) {
    if (muted) return;
    playTone(bonus ? 880 : 520, 0.09, 'triangle', 0.07, bonus ? 1320 : 780);
  },
  laser(muted) {
    if (muted) return;
    playTone(900, 0.07, 'sawtooth', 0.035, 220);
  },
  hit(muted) {
    if (muted) return;
    playTone(220, 0.1, 'sawtooth', 0.06, 90);
  },
  gameOver(muted) {
    if (muted) return;
    playTone(340, 0.16, 'sawtooth', 0.06, 260);
    setTimeout(() => playTone(260, 0.18, 'sawtooth', 0.06, 180), 140);
    setTimeout(() => playTone(180, 0.28, 'sawtooth', 0.06, 100), 280);
  },
  fanfare(muted) {
    if (muted) return;
    [523, 659, 784, 1046].forEach((freq, i) => {
      setTimeout(() => playTone(freq, 0.15, 'square', 0.05), i * 85);
    });
  },
};
