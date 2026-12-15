// Mirror Meadow sound: every effect is synthesised with WebAudio — no audio files.
// A soft marimba-ish voice (sine + harmonic, quick decay) suits a picture-book game.
let ctx = null, master = null, muted = false;

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    return true;
  } catch { return false; }
}
function tone(freq, at, dur, vol = 0.5, type = 'sine') {
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g); g.connect(master); osc.start(t); osc.stop(t + dur + 0.05);
  const harm = ctx.createOscillator(), hg = ctx.createGain(); // wooden overtone
  harm.type = 'sine'; harm.frequency.setValueAtTime(freq * 3.01, t);
  hg.gain.setValueAtTime(vol * 0.22, t);
  hg.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.45);
  harm.connect(hg); hg.connect(master); harm.start(t); harm.stop(t + dur);
}
export const Sound = {
  get muted() { return muted; },
  toggle() { muted = !muted; if (!muted) this.click(); return muted; },
  unlock() { if (!muted) ensure(); },
  click() { if (muted || !ensure()) return; tone(660, 0, 0.09, 0.25, 'triangle'); },
  found(streak = 0) { // rising pentatonic chime, higher as the streak grows
    if (muted || !ensure()) return;
    const base = [523.25, 587.33, 659.25, 783.99, 880, 1046.5][Math.min(streak, 5)];
    tone(base, 0, 0.34, 0.5); tone(base * 1.5, 0.07, 0.4, 0.42); tone(base * 2, 0.14, 0.46, 0.3);
  },
  wrong() {
    if (muted || !ensure()) return;
    tone(196, 0, 0.22, 0.4, 'triangle'); tone(185, 0.09, 0.3, 0.4, 'triangle');
  },
  hint() {
    if (muted || !ensure()) return;
    tone(1318.5, 0, 0.3, 0.3); tone(1568, 0.1, 0.36, 0.26); tone(2093, 0.2, 0.42, 0.2);
  },
  win() {
    if (muted || !ensure()) return;
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, i * 0.13, 0.55, 0.45));
  },
  level() {
    if (muted || !ensure()) return;
    tone(392, 0, 0.24, 0.35, 'triangle'); tone(523.25, 0.1, 0.34, 0.4, 'triangle');
  },
};
