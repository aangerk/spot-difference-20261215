// Twinlight Atelier — all sound is synthesized with WebAudio in code.
// No audio files, no network. Sounds start on the first user gesture.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function tone(freq, dur, { type = 'sine', gain = 0.16, delay = 0, slide = 0 } = {}) {
  const ac = ensure(); if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  click() { tone(660, 0.07, { type: 'triangle', gain: 0.08 }); },
  // pitch climbs with the streak so a run of finds sings
  found(streak = 0) {
    const base = 523 * Math.pow(2, Math.min(streak, 8) / 12);
    tone(base, 0.16, { type: 'triangle', gain: 0.18 });
    tone(base * 1.25, 0.2, { type: 'triangle', gain: 0.16, delay: 0.07 });
    tone(base * 1.5, 0.28, { type: 'sine', gain: 0.14, delay: 0.14 });
  },
  wrong() { tone(185, 0.22, { type: 'sawtooth', gain: 0.065, slide: -70 }); tone(123, 0.26, { type: 'square', gain: 0.04, delay: 0.03 }); },
  hint() { [880, 1174, 1568].forEach((f, i) => tone(f, 0.22, { type: 'sine', gain: 0.1, delay: i * 0.09 })); },
  tick() { tone(1046, 0.06, { type: 'square', gain: 0.05 }); },
  complete() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) =>
      tone(f, 0.34, { type: 'triangle', gain: 0.16, delay: i * 0.13 }));
  },
  fail() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.36, { type: 'triangle', gain: 0.13, delay: i * 0.17 })); },
  unlock() { tone(784, 0.18, { type: 'triangle', gain: 0.14 }); tone(1174, 0.3, { type: 'triangle', gain: 0.14, delay: 0.1 }); },
};
