// Twinlight Atelier — renderer: header, the twin pictures with their
// markers, the remaining counter, buttons and overlay screens.
import { LEVELS } from './config.js';
import { remaining } from './world.js';
import { drawScene } from './scenes.js';

export const W = 1280, H = 720;
export const PANEL = { y: 98, w: 610, h: 442, lx: 20, rx: 650 };
export const SCENE = { dx: 13, dy: 13, w: 584, h: 416 };
export const BUTTONS = [
  { id: 'hint', x: 1046, y: 578, w: 104, h: 46, label: 'HINT' },
  { id: 'pause', x: 1160, y: 578, w: 100, h: 46, label: 'PAUSE' },
  { id: 'restart', x: 1046, y: 634, w: 104, h: 40, label: 'RESTART' },
  { id: 'levels', x: 1160, y: 634, w: 100, h: 40, label: 'LEVELS' },
];
export const LEVEL_CARDS = LEVELS.map((_, i) => ({ x: 70 + i * 195, y: 512, w: 178, h: 118 }));

const SERIF = 'Georgia, "Times New Roman", serif';
function rr(c, x, y, w, h, r, fill) { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function text(c, str, x, y, size, fill, align = 'left', weight = 'bold') {
  c.fillStyle = fill; c.font = `${weight} ${size}px ${SERIF}`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(str, x, y);
}
const fmtTime = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

function pill(c, x, y, w, label, value, colour) {
  rr(c, x, y, w, 52, 12, 'rgba(255,248,230,0.10)');
  c.strokeStyle = 'rgba(255,220,160,0.35)'; c.lineWidth = 1.5;
  c.beginPath(); c.roundRect(x, y, w, 52, 12); c.stroke();
  text(c, label, x + w / 2, y + 15, 12, '#9db8c8', 'center');
  text(c, value, x + w / 2, y + 37, 23, colour, 'center');
}

export function render(c, g, view) {
  const { t, cursor, particles, muted } = view;
  const L = LEVELS[g.levelIndex];
  // backdrop: deep ink-teal with a soft vignette and drifting dust motes
  const bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#16283a'); bg.addColorStop(0.6, '#1d3448'); bg.addColorStop(1, '#12202f');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) {
    const mx = ((i * 173) % W + Math.sin(t * 0.24 + i) * 14 + W) % W;
    const my = ((i * 97) % H + t * (4 + (i % 5)) ) % H;
    c.fillStyle = 'rgba(255,226,170,0.13)';
    c.beginPath(); c.arc(mx, my, 1.8, 0, Math.PI * 2); c.fill();
  }

  // ---- header ----
  text(c, 'TWINLIGHT ATELIER', 24, 34, 30, '#ffe8c2');
  text(c, `Level ${g.levelIndex + 1} of ${LEVELS.length} · ${L.name}`, 24, 66, 17, '#a8c5d6', 'left', 'normal');
  text(c, L.place, 24, 86, 13, '#7fa3b8', 'left', 'italic');
  pill(c, 700, 16, 128, 'REMAINING', `${remaining(g)} / ${L.diffs.length}`, '#ffd166');
  pill(c, 840, 16, 128, 'TIME', fmtTime(Math.max(0, g.timeLeft)), g.timeLeft < 20 && g.screen === 'play' ? '#ff8fa3' : '#ffe8c2');
  pill(c, 980, 16, 128, 'SCORE', String(g.score), '#a7e8bd');
  pill(c, 1120, 16, 140, 'STREAK', g.streak >= 3 ? `×${g.streak} on fire` : `×${g.streak}`, '#ffb4a2');

  // ---- twin pictures ----
  for (const side of [0, 1]) {
    const px = side === 0 ? PANEL.lx : PANEL.rx;
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 22; c.shadowOffsetY = 8;
    rr(c, px, PANEL.y, PANEL.w, PANEL.h, 16, '#f6ead2');
    c.restore();
    rr(c, px + 5, PANEL.y + 5, PANEL.w - 10, PANEL.h - 10, 13, '#e8d5ae');
    drawScene(c, L, px + SCENE.dx, PANEL.y + SCENE.dy, SCENE.w, SCENE.h, side === 1, t);
    // caption tab
    rr(c, px + 18, PANEL.y + PANEL.h - 30, 150, 22, 8, 'rgba(22,40,58,0.82)');
    text(c, side === 0 ? 'ORIGINAL' : 'THE TWIN', px + 93, PANEL.y + PANEL.h - 18, 13, '#ffe8c2', 'center');
  }
  // centre divider medallion
  c.fillStyle = '#e4572e'; c.beginPath(); c.arc(W / 2, PANEL.y + PANEL.h / 2, 21, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#ffe8c2'; c.lineWidth = 2.5; c.beginPath(); c.arc(W / 2, PANEL.y + PANEL.h / 2, 21, 0, Math.PI * 2); c.stroke();
  text(c, '≠', W / 2, PANEL.y + PANEL.h / 2 + 1, 24, '#fff7e6', 'center');

  // ---- markers on found differences (both pictures) ----
  for (const d of L.diffs) {
    if (!g.found.has(d.key)) continue;
    const pop = g.lastFound && g.lastFound.key === d.key
      ? 1 + Math.max(0, g.lastFound.until - t) * 0.55 : 1;
    for (const px of [PANEL.lx, PANEL.rx]) {
      const mx = px + SCENE.dx + d.x * SCENE.w, my = PANEL.y + SCENE.dy + d.y * SCENE.h;
      const r = 30 * pop;
      c.strokeStyle = '#e4572e'; c.lineWidth = 4;
      c.beginPath(); c.arc(mx, my, r, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = 'rgba(255,247,230,0.9)'; c.lineWidth = 1.8;
      c.beginPath(); c.arc(mx, my, r + 4, 0, Math.PI * 2); c.stroke();
      c.fillStyle = '#2a9d8f'; c.beginPath(); c.arc(mx + r * 0.72, my - r * 0.72, 11, 0, Math.PI * 2); c.fill();
      text(c, '✓', mx + r * 0.72, my - r * 0.72 + 1, 14, '#ffffff', 'center');
    }
  }
  // hint pulse
  if (g.hintKey && g.screen === 'play') {
    const d = L.diffs.find((x) => x.key === g.hintKey);
    if (d) for (const px of [PANEL.lx, PANEL.rx]) {
      const mx = px + SCENE.dx + d.x * SCENE.w, my = PANEL.y + SCENE.dy + d.y * SCENE.h;
      const r = 44 + Math.sin(t * 6) * 9;
      c.strokeStyle = 'rgba(255,209,102,0.95)'; c.lineWidth = 4; c.setLineDash([10, 8]);
      c.beginPath(); c.arc(mx, my, r, t * 1.4, t * 1.4 + Math.PI * 2); c.stroke();
      c.setLineDash([]);
    }
  }
  // wrong-click X
  if (g.lastWrong && t < g.lastWrong.until) {
    for (const px of [PANEL.lx, PANEL.rx]) {
      const mx = px + SCENE.dx + g.lastWrong.x * SCENE.w;
      const my = PANEL.y + SCENE.dy + g.lastWrong.y * SCENE.h;
      c.strokeStyle = '#ff4d6d'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(mx - 15, my - 15); c.lineTo(mx + 15, my + 15);
      c.moveTo(mx + 15, my - 15); c.lineTo(mx - 15, my + 15);
      c.stroke();
    }
  }
  // synced twin cursor: a ring on each picture at the same spot
  if (cursor && cursor.inside && g.screen === 'play' && !g.paused) {
    for (const px of [PANEL.lx, PANEL.rx]) {
      const mx = px + SCENE.dx + cursor.sx * SCENE.w;
      const my = PANEL.y + SCENE.dy + cursor.sy * SCENE.h;
      const main = (px === PANEL.lx) === (cursor.inside === 'L');
      c.strokeStyle = main ? 'rgba(255,232,194,0.95)' : 'rgba(255,209,102,0.75)';
      c.lineWidth = main ? 2.5 : 2; c.setLineDash(main ? [] : [6, 6]);
      c.beginPath(); c.arc(mx, my, 17, 0, Math.PI * 2); c.stroke();
      c.setLineDash([]);
      c.fillStyle = main ? '#ffe8c2' : '#ffd166';
      c.beginPath(); c.arc(mx, my, 2.6, 0, Math.PI * 2); c.fill();
    }
  }
  // particles
  for (const p of particles) {
    c.globalAlpha = Math.max(0, p.life);
    c.fillStyle = p.colour;
    c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1;

  // ---- bottom strip: counter, pips, found labels, message, buttons ----
  const by = 556;
  rr(c, 20, by, 1006, 146, 16, 'rgba(255,248,230,0.07)');
  c.strokeStyle = 'rgba(255,220,160,0.25)'; c.lineWidth = 1.5;
  c.beginPath(); c.roundRect(20, by, 1006, 146, 16); c.stroke();
  text(c, `${remaining(g)}`, 76, by + 44, 58, '#ffd166', 'center');
  text(c, remaining(g) === 1 ? 'difference left' : 'differences left', 76, by + 84, 13.5, '#cfe3ee', 'center', 'normal');
  // pips
  L.diffs.forEach((d, i) => {
    const px = 150 + i * 34, py = by + 36;
    c.fillStyle = g.found.has(d.key) ? '#2a9d8f' : 'rgba(255,248,230,0.18)';
    c.beginPath(); c.arc(px, py, 12, 0, Math.PI * 2); c.fill();
    text(c, g.found.has(d.key) ? '✓' : '?', px, py + 1, 14, g.found.has(d.key) ? '#fff' : '#9db8c8', 'center');
  });
  text(c, `Hints left: ${'✦'.repeat(g.hintsLeft)}${'·'.repeat(3 - g.hintsLeft)}`, 150, by + 66, 16, '#ffd166', 'left', 'normal');
  // found labels as chips (two rows)
  const foundLabels = L.diffs.filter((d) => g.found.has(d.key)).map((d) => d.label);
  let chipX = 150, chipY = by + 94;
  if (!foundLabels.length) text(c, 'Click a spot where the twin picture differs from the original — on either picture.', chipX, chipY + 8, 16, '#a8c5d6', 'left', 'italic');
  for (const label of foundLabels) {
    const wdt = 26 + label.length * 8.2;
    if (chipX + wdt > 1006) { chipX = 150; chipY += 30; }
    if (chipY > by + 124) break;
    rr(c, chipX, chipY - 12, wdt, 24, 12, 'rgba(42,157,143,0.30)');
    text(c, `✓ ${label}`, chipX + wdt / 2, chipY + 1, 13.5, '#c9f2e4', 'center', 'normal');
    chipX += wdt + 10;
  }
  if (g.message && t < g.messageUntil) {
    rr(c, 462, by + 52, 540, 34, 17, 'rgba(22,40,58,0.92)');
    text(c, g.message, 732, by + 70, 17, '#ffe8c2', 'center', 'normal');
  }
  for (const b of BUTTONS) {
    const disabled = b.id === 'hint' && (g.hintsLeft <= 0 || g.screen !== 'play');
    rr(c, b.x, b.y, b.w, b.h, 12, disabled ? 'rgba(255,248,230,0.08)' : b.id === 'hint' ? '#e4572e' : 'rgba(255,248,230,0.14)');
    c.strokeStyle = 'rgba(255,220,160,0.4)'; c.lineWidth = 1.5;
    c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, 12); c.stroke();
    text(c, b.id === 'pause' && g.paused ? 'RESUME' : b.label, b.x + b.w / 2, b.y + b.h / 2 + 1,
      16, disabled ? '#7fa3b8' : '#fff7e6', 'center');
  }
  text(c, `Arrows + Enter also play · H hint · P pause · M ${muted ? 'unmute' : 'mute'} · R restart`,
    640, 712, 13, '#7fa3b8', 'center', 'normal');

  // ---- overlays ----
  if (g.screen === 'title') drawTitle(c, g, t);
  if (g.screen === 'complete' || g.screen === 'campaign') drawComplete(c, g, t);
  if (g.screen === 'failed') drawFailed(c, g);
  if (g.paused && g.screen === 'play') {
    c.fillStyle = 'rgba(10,20,32,0.62)'; c.fillRect(0, 0, W, H);
    text(c, 'PAUSED', W / 2, H / 2 - 26, 54, '#ffe8c2', 'center');
    text(c, 'Press P or RESUME to keep looking', W / 2, H / 2 + 22, 20, '#cfe3ee', 'center', 'normal');
  }
  if (g.help) drawHelp(c);
}

function drawTitle(c, g, t) {
  c.fillStyle = 'rgba(10,20,32,0.86)'; c.fillRect(0, 0, W, H);
  text(c, 'TWINLIGHT', W / 2, 108, 76, '#ffe8c2', 'center');
  text(c, 'A T E L I E R', W / 2, 162, 30, '#ffd166', 'center');
  text(c, 'Six pairs of pictures. One of each pair has been quietly repainted.', W / 2, 208, 21, '#cfe3ee', 'center', 'italic');
  text(c, 'Click every spot where the twin differs — before the light runs out.', W / 2, 238, 21, '#cfe3ee', 'center', 'italic');
  const rules = [
    '✓  Click either picture; the ring cursor mirrors on both',
    '✦  3 hints per picture · wrong clicks cost 40 pts and 5 seconds',
    '★  Finish fast and clean for three stars · streaks raise the score',
  ];
  rules.forEach((r, i) => text(c, r, W / 2, 292 + i * 34, 19, '#a7e8bd', 'center', 'normal'));
  text(c, 'Choose a picture pair', W / 2, 462, 20, '#ffe8c2', 'center');
  LEVEL_CARDS.forEach((card, i) => {
    const L = LEVELS[i], locked = i >= g.unlocked;
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 14; c.shadowOffsetY = 5;
    rr(c, card.x, card.y, card.w, card.h, 14, locked ? '#31455a' : '#f6ead2');
    c.restore();
    if (!locked) drawScene(c, L, card.x + 9, card.y + 9, card.w - 18, 62, i % 2 === 1, t);
    else text(c, '🔒', card.x + card.w / 2, card.y + 40, 30, '#9db8c8', 'center');
    text(c, `${i + 1}. ${L.name.replace('The ', '')}`, card.x + card.w / 2, card.y + 86, 13.5,
      locked ? '#9db8c8' : '#3d2c1c', 'center');
    const stars = '★'.repeat(g.stars[i]) + '☆'.repeat(3 - g.stars[i]);
    text(c, locked ? 'finish the previous pair' : `${L.diffs.length} differences · ${stars}`,
      card.x + card.w / 2, card.y + 106, 12.5, locked ? '#7fa3b8' : '#8a6a42', 'center', 'normal');
  });
  text(c, 'An original game — every picture drawn and every sound synthesized in code. Plays offline.',
    W / 2, 678, 15, '#7fa3b8', 'center', 'italic');
}

function starRow(c, x, y, n, size = 44) {
  for (let i = 0; i < 3; i++) {
    text(c, i < n ? '★' : '☆', x + (i - 1) * (size + 14), y, size, i < n ? '#ffd166' : '#5a7186', 'center');
  }
}
function drawComplete(c, g, t) {
  const L = LEVELS[g.levelIndex];
  c.fillStyle = 'rgba(10,20,32,0.66)'; c.fillRect(0, 0, W, H);
  rr(c, 340, 150, 600, 400, 22, '#f6ead2');
  c.strokeStyle = '#e4572e'; c.lineWidth = 4;
  c.beginPath(); c.roundRect(340, 150, 600, 400, 22); c.stroke();
  const campaign = g.screen === 'campaign';
  text(c, campaign ? 'THE ATELIER IS YOURS' : 'PAIR COMPLETE', W / 2, 212, 42, '#3d2c1c', 'center');
  text(c, campaign ? 'Every twin picture found out. Bravo, sharp eyes.' : L.name,
    W / 2, 252, 20, '#8a6a42', 'center', 'italic');
  starRow(c, W / 2, 312, g.levelStars || 1, 52);
  const lines = [
    `Differences found   ${L.diffs.length} / ${L.diffs.length}`,
    `Time to spare   ${fmtTime(Math.max(0, g.timeLeft))}   (bonus +${g.timeBonus || 0})`,
    `Best streak   ×${g.bestStreak}      Mistakes   ${g.mistakes}`,
    `Level score   ${g.score}      Total   ${g.totalScore}`,
  ];
  lines.forEach((ln, i) => text(c, ln, W / 2, 372 + i * 34, 20, '#4a3524', 'center', 'normal'));
  // confetti dots scattered around the card edges, clear of the text
  for (let i = 0; i < 44; i++) {
    const px = 356 + ((Math.sin(i * 127.1) * 43758.5) % 1 + 1) % 1 * 568;
    const edge = i % 2 === 0;
    const py = edge ? 166 + ((Math.sin(i * 311.7) * 12543.2) % 1 + 1) % 1 * 34
      : 500 + ((Math.sin(i * 74.7) * 9876.5) % 1 + 1) % 1 * 34 + Math.sin(t * 3 + i) * 3;
    c.fillStyle = ['#e4572e', '#2a9d8f', '#ffd166', '#7b6fd6'][i % 4];
    c.beginPath(); c.arc(px, py, 4, 0, Math.PI * 2); c.fill();
  }
  rr(c, 470, 492, 340, 44, 14, '#e4572e');
  text(c, campaign ? 'PLAY AGAIN  (Enter)' : 'NEXT PAIR  (Enter)', W / 2, 515, 19, '#fff7e6', 'center');
}
function drawFailed(c, g) {
  c.fillStyle = 'rgba(10,20,32,0.7)'; c.fillRect(0, 0, W, H);
  rr(c, 370, 200, 540, 300, 22, '#f6ead2');
  text(c, 'THE LIGHT WENT OUT', W / 2, 262, 38, '#3d2c1c', 'center');
  text(c, `${remaining(g)} difference${remaining(g) === 1 ? '' : 's'} still hiding in ${LEVELS[g.levelIndex].name}.`,
    W / 2, 312, 19, '#8a6a42', 'center', 'italic');
  text(c, `Found ${g.found.size} of ${LEVELS[g.levelIndex].diffs.length} · score ${g.score}`,
    W / 2, 356, 20, '#4a3524', 'center', 'normal');
  rr(c, 490, 404, 300, 46, 14, '#e4572e');
  text(c, 'TRY AGAIN  (Enter)', W / 2, 428, 19, '#fff7e6', 'center');
}
function drawHelp(c) {
  c.fillStyle = 'rgba(10,20,32,0.78)'; c.fillRect(0, 0, W, H);
  rr(c, 320, 140, 640, 440, 22, '#f6ead2');
  text(c, 'HOW TO PLAY', W / 2, 196, 38, '#3d2c1c', 'center');
  const lines = [
    'Two pictures, one quietly repainted. Click each spot',
    'where the twin differs from the original — either side works.',
    '',
    'Mouse: move (the ring mirrors on both pictures), click to mark.',
    'Keyboard: arrow keys move the ring, Enter marks, H hint,',
    'P pause, M mute, R restart, 1–6 choose an unlocked pair.',
    '',
    'Found: +100, plus streak bonus. Wrong: −40 and −5 seconds.',
    'Hint: −75, three per pair. Time left becomes bonus points.',
  ];
  lines.forEach((ln, i) => text(c, ln, W / 2, 248 + i * 33, 19, '#4a3524', 'center', 'normal'));
  text(c, 'Press H or click to close', W / 2, 552, 16, '#8a6a42', 'center', 'italic');
}
export { fmtTime };
