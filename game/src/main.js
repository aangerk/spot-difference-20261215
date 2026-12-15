// Twinlight Atelier — boot, input and the one loop.
// Screenshot scenes (?shot=cover|title|play|end) are staged through the
// game's own click path, so the screenshots are real renders of real play.
import { LEVELS } from './config.js';
import { newGame, startLevel, clickScene, useHint, tick } from './world.js';
import { render, PANEL, SCENE, BUTTONS, LEVEL_CARDS, W, H } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const g = newGame();
let t = 0;                       // seconds, drives animation
let particles = [];
const cursor = { inside: null, sx: 0.5, sy: 0.5 };
let kbCursor = false;
let lastTickSecond = -1;

// Restore unlocks/stars from a previous visit (guarded: may be unavailable).
try {
  const saved = JSON.parse(localStorage.getItem('twinlight-atelier') || 'null');
  if (saved) {
    g.unlocked = Math.max(1, Math.min(LEVELS.length, saved.unlocked || 1));
    if (Array.isArray(saved.stars)) g.stars = LEVELS.map((_, i) => saved.stars[i] || 0);
    g.totalScore = saved.totalScore || 0;
  }
} catch { /* fresh atelier */ }
function save() {
  try {
    localStorage.setItem('twinlight-atelier',
      JSON.stringify({ unlocked: g.unlocked, stars: g.stars, totalScore: g.totalScore }));
  } catch { /* private mode */ }
}

function burst(sceneX, sceneY) {
  for (const px of [PANEL.lx, PANEL.rx]) {
    const mx = px + SCENE.dx + sceneX * SCENE.w;
    const my = PANEL.y + SCENE.dy + sceneY * SCENE.h;
    for (let i = 0; i < 22; i++) {
      const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 130;
      particles.push({
        x: mx, y: my, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 46,
        life: 0.9, r: 2 + Math.random() * 3.4,
        colour: ['#ffd166', '#e4572e', '#2a9d8f', '#fff3d6'][i % 4],
      });
    }
  }
}

function doClickScene(sx, sy) {
  const before = new Set(g.found);
  const ev = clickScene(g, sx, sy, t);
  if (ev === 'found' || ev === 'done') {
    const key = [...g.found].find((k) => !before.has(k));
    const d = LEVELS[g.levelIndex].diffs.find((x) => x.key === key);
    if (d) burst(d.x, d.y);
    if (ev === 'done') { sfx.complete(); save(); } else sfx.found(g.streak - 1);
  } else if (ev === 'wrong') sfx.wrong();
  else if (ev === 'failed') sfx.fail();
  return ev;
}
function doHint() {
  const d = useHint(g, t);
  if (d) sfx.hint();
  return d;
}
function goLevel(i) {
  startLevel(g, i, t);
  particles = [];
  sfx.click();
}

function sceneAt(mx, my) {
  for (const [side, px] of [['L', PANEL.lx], ['R', PANEL.rx]]) {
    const sx = (mx - px - SCENE.dx) / SCENE.w;
    const sy = (my - PANEL.y - SCENE.dy) / SCENE.h;
    if (sx >= 0 && sx <= 1 && sy >= 0 && sy <= 1) return { side, sx, sy };
  }
  return null;
}
function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
}

canvas.addEventListener('pointermove', (e) => {
  const p = canvasPos(e);
  const hit = sceneAt(p.x, p.y);
  kbCursor = false;
  if (hit) { cursor.inside = hit.side; cursor.sx = hit.sx; cursor.sy = hit.sy; }
  else cursor.inside = null;
});
canvas.addEventListener('pointerdown', (e) => {
  const p = canvasPos(e);
  if (g.help) { g.help = false; return; }
  if (g.screen === 'title') {
    LEVEL_CARDS.forEach((card, i) => {
      if (i < g.unlocked && p.x >= card.x && p.x <= card.x + card.w &&
          p.y >= card.y && p.y <= card.y + card.h) goLevel(i);
    });
    return;
  }
  if (g.screen === 'complete') { goLevel(g.levelIndex + 1); return; }
  if (g.screen === 'campaign') { g.screen = 'title'; return; }
  if (g.screen === 'failed') { goLevel(g.levelIndex); return; }
  for (const b of BUTTONS) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      if (b.id === 'hint') doHint();
      else if (b.id === 'pause') { g.paused = !g.paused; sfx.click(); }
      else if (b.id === 'restart') goLevel(g.levelIndex);
      else if (b.id === 'levels') { g.screen = 'title'; sfx.click(); }
      return;
    }
  }
  const hit = sceneAt(p.x, p.y);
  if (hit) doClickScene(hit.sx, hit.sy);
});

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (k === 'm') { setMuted(!isMuted()); return; }
  if (g.help) { g.help = false; return; }
  if (g.screen === 'title') {
    const n = parseInt(k, 10);
    if (n >= 1 && n <= g.unlocked) goLevel(n - 1);
    else if (k === 'enter' || k === ' ') goLevel(Math.min(g.unlocked - 1, LEVELS.length - 1));
    return;
  }
  if (g.screen === 'complete') { if (k === 'enter' || k === ' ') goLevel(g.levelIndex + 1); return; }
  if (g.screen === 'campaign') { if (k === 'enter' || k === ' ') g.screen = 'title'; return; }
  if (g.screen === 'failed') { if (k === 'enter' || k === ' ') goLevel(g.levelIndex); return; }
  // play screen
  const step = e.shiftKey ? 0.012 : 0.035;
  if (k.startsWith('arrow')) {
    kbCursor = true;
    if (!cursor.inside) cursor.inside = 'L';
    if (k === 'arrowleft') cursor.sx = Math.max(0, cursor.sx - step);
    if (k === 'arrowright') cursor.sx = Math.min(1, cursor.sx + step);
    if (k === 'arrowup') cursor.sy = Math.max(0, cursor.sy - step);
    if (k === 'arrowdown') cursor.sy = Math.min(1, cursor.sy + step);
  } else if (k === 'enter' || k === ' ') {
    if (!cursor.inside) cursor.inside = 'L';
    doClickScene(cursor.sx, cursor.sy);
  } else if (k === 'h') doHint();
  else if (k === '?') g.help = true;
  else if (k === 'p') g.paused = !g.paused;
  else if (k === 'r') goLevel(g.levelIndex);
  else if (k === 'escape') g.screen = 'title';
  else {
    const n = parseInt(k, 10);
    if (n >= 1 && n <= g.unlocked) goLevel(n - 1);
  }
});

// ---- screenshot staging (real clicks through doClickScene) ----
function stageShot(name) {
  if (name === 'title') {
    g.unlocked = LEVELS.length;
    g.stars = [3, 2, 3, 0, 0, 0];
    g.screen = 'title';
    startLevel(g, 0, 0); g.screen = 'title'; // paint a lively pair behind
    return;
  }
  if (name === 'cover') {
    // Night Observatory mid-hunt: 4 marked, 5 still hiding, hint pulsing.
    g.unlocked = LEVELS.length;
    startLevel(g, 2, 0);
    for (const key of ['moon', 'window', 'lamp', 'cat']) {
      const d = LEVELS[2].diffs.find((x) => x.key === key);
      doClickScene(d.x, d.y);
    }
    g.timeLeft = 96; g.message = ''; g.messageUntil = 0;
    doHint();
    cursor.inside = 'R'; cursor.sx = 0.66; cursor.sy = 0.48;
    return;
  }
  if (name === 'play') {
    startLevel(g, 0, 0);
    for (const key of ['sun', 'flowers']) {
      const d = LEVELS[0].diffs.find((x) => x.key === key);
      doClickScene(d.x, d.y);
    }
    g.timeLeft = 121;
    cursor.inside = 'L'; cursor.sx = 0.5; cursor.sy = 0.3;
    return;
  }
  if (name === 'end') {
    g.unlocked = LEVELS.length;
    startLevel(g, 1, 0);
    g.timeLeft = 74; // finished with time to spare; bonus computed from this
    for (const d of LEVELS[1].diffs) doClickScene(d.x, d.y);
    return;
  }
}
const shot = params.get('shot');
if (shot) stageShot(shot);
else if (params.get('level')) goLevel(Math.max(0, Math.min(LEVELS.length - 1, +params.get('level') - 1)));

let last = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - last) / 1000);
  last = nowMs;
  t += dt;
  if (!shot) {
    const ev = tick(g, dt, t);
    if (ev === 'timeout') sfx.fail();
    const sec = Math.ceil(g.timeLeft);
    if (g.screen === 'play' && !g.paused && sec <= 10 && sec !== lastTickSecond && sec > 0) {
      lastTickSecond = sec; sfx.tick();
    }
  } else {
    // keep hint/message alive for the still frame
    if (g.hintKey) g.hintUntil = t + 2;
    if (g.message) g.messageUntil = t + 2;
    if (g.lastFound) g.lastFound.until = Math.max(g.lastFound.until, t - 0.4);
  }
  particles = particles.filter((p) => (p.life -= dt * 1.1) > 0);
  for (const p of particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt; }
  void kbCursor; // keyboard and mouse share the one mirrored ring cursor
  render(ctx, g, { t, cursor, particles, muted: isMuted() });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
