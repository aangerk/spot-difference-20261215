// Mirror Meadow — a spot-the-difference picture book.
// Two near-identical paintings sit side by side; click (or keyboard-mark) a difference
// in EITHER picture and both sides are ringed. Four scenes, 9–10 differences each,
// hints, a mistake penalty, streak scoring and a par-time bonus.
import { LEVELS, PW, PH } from './scenes.js';
import { Sound } from './audio.js';

const cv = document.getElementById('game');
const c = cv.getContext('2d');
const W = 1280, H = 720;
const LX = 36, RX = 684, PY = 122;           // picture origins; each picture is PW×PH
const q = new URLSearchParams(location.search);
const SHOT = q.has('shot');                  // deterministic screenshot state

const S = {
  level: 0, found: new Set(), score: 0, totalScore: 0, mistakes: 0, hintsLeft: 3,
  hintsUsed: 0, streak: 0, time: 0, started: false, won: false, finished: false,
  hover: null, cursor: { x: PW / 2, y: PH / 2, side: 0 }, keys: new Set(),
  toast: '', toastT: 0, wrongAt: null, wrongT: 0, hintAt: null, hintT: 0,
  popAt: null, popT: 0, done: LEVELS.map(() => false), best: LEVELS.map(() => 0),
};

function startLevel(i, keepScore = true) {
  S.level = i; S.found = new Set(); S.mistakes = 0; S.hintsLeft = 3; S.hintsUsed = 0;
  S.streak = 0; S.time = 0; S.started = false; S.won = false;
  S.toast = ''; S.wrongAt = null; S.hintAt = null; S.popAt = null;
  if (!keepScore) { S.score = 0; S.totalScore = 0; S.done = LEVELS.map(() => false); S.finished = false; }
  S.cursor = { x: PW / 2, y: PH / 2, side: 0 };
}
const level = () => LEVELS[S.level];
const remaining = () => level().diffs.length - S.found.size;

function guess(x, y) {
  if (S.won || S.finished) return;
  S.started = true;
  const hit = level().diffs.findIndex((d, i) =>
    !S.found.has(i) && Math.hypot(d.x - x, d.y - y) <= Math.max(d.r, 30));
  if (hit >= 0) {
    S.found.add(hit);
    const gain = 100 + S.streak * 25;
    S.score += gain; S.streak++;
    S.toast = `Found it — ${level().diffs[hit].label}!  +${gain}`;
    S.toastT = 3.2; S.popAt = level().diffs[hit]; S.popT = 0.55; S.hintAt = null;
    Sound.found(S.streak - 1);
    if (remaining() === 0) winLevel();
  } else {
    S.mistakes++; S.streak = 0; S.score = Math.max(0, S.score - 50); S.time += 5;
    S.wrongAt = { x, y }; S.wrongT = 0.8;
    S.toast = 'Not there — that bit matches.  −50, +5s';
    S.toastT = 2.2; Sound.wrong();
  }
}
function winLevel() {
  S.won = true; S.done[S.level] = true;
  const bonus = Math.max(0, Math.round((level().par - S.time) * 5));
  S.score += bonus; S.best[S.level] = Math.max(S.best[S.level], S.score);
  S.totalScore += S.score;
  S.toast = bonus > 0 ? `Picture complete! Par bonus +${bonus}` : 'Picture complete!';
  S.toastT = 99; Sound.win();
  if (S.done.every(Boolean)) S.finished = true;
}
function useHint() {
  if (S.won || S.hintsLeft <= 0) { if (S.hintsLeft <= 0) { S.toast = 'No hints left in this picture.'; S.toastT = 2; } return; }
  const open = level().diffs.filter((_, i) => !S.found.has(i));
  if (!open.length) return;
  S.hintsLeft--; S.hintsUsed++; S.score = Math.max(0, S.score - 75); S.started = true;
  S.hintAt = SHOT ? open[0] : open[Math.floor(Math.random() * open.length)];
  S.hintT = 2.6; S.toast = 'A hint sparkles somewhere…  −75'; S.toastT = 2.2;
  Sound.hint();
}
function nextLevel() {
  const next = LEVELS.findIndex((_, i) => !S.done[i]);
  if (next >= 0) { startLevel(next); S.score = 0; Sound.level(); }
}

// --- input -------------------------------------------------------------------
const BUTTONS = [
  { id: 'hint', x: 36, y: 640, w: 196, h: 52, label: () => `✦ Hint  (H)  ×${S.hintsLeft}` },
  { id: 'restart', x: 246, y: 640, w: 196, h: 52, label: () => '↺ Restart  (R)' },
  { id: 'next', x: 838, y: 640, w: 196, h: 52, label: () => S.won ? 'Next picture →  (N)' : 'Skip picture →  (N)' },
  { id: 'sound', x: 1048, y: 640, w: 196, h: 52, label: () => Sound.muted ? '♪ Sound off  (M)' : '♪ Sound on  (M)' },
];
function toGame(e) {
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
function pictureAt(p) {
  if (p.y < PY || p.y > PY + PH) return null;
  if (p.x >= LX && p.x <= LX + PW) return { x: p.x - LX, y: p.y - PY, side: 0 };
  if (p.x >= RX && p.x <= RX + PW) return { x: p.x - RX, y: p.y - PY, side: 1 };
  return null;
}
cv.addEventListener('pointermove', (e) => { S.hover = pictureAt(toGame(e)); });
cv.addEventListener('pointerleave', () => { S.hover = null; });
cv.addEventListener('pointerdown', (e) => {
  cv.focus(); Sound.unlock();
  const p = toGame(e);
  for (let i = 0; i < LEVELS.length; i++) {           // level pills in the header
    const x = 852 + i * 102;
    if (p.x >= x && p.x <= x + 94 && p.y >= 30 && p.y <= 66) {
      if (i !== S.level) { startLevel(i); S.score = 0; Sound.level(); }
      return;
    }
  }
  const btn = BUTTONS.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (btn) { press(btn.id); return; }
  const pic = pictureAt(p);
  if (pic) { S.cursor = pic; guess(pic.x, pic.y); }
});
function press(id) {
  Sound.unlock();
  if (id === 'hint') useHint();
  else if (id === 'restart') { const sc = S.score; startLevel(S.level); S.score = 0; Sound.click(); }
  else if (id === 'next') { if (S.finished) { startLevel(0, false); } else nextLevel(); }
  else if (id === 'sound') Sound.toggle();
}
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  Sound.unlock(); S.keys.add(k);
  if (k === 'enter' || k === ' ') guess(S.cursor.x, S.cursor.y);
  else if (k === 'h') useHint();
  else if (k === 'r') press('restart');
  else if (k === 'n') press('next');
  else if (k === 'm') Sound.toggle();
  else if (k === 'tab') { e.preventDefault(); S.cursor.side = 1 - S.cursor.side; }
  else if (k >= '1' && k <= '4') { const i = +k - 1; if (i !== S.level) { startLevel(i); S.score = 0; Sound.level(); } }
});
addEventListener('keyup', (e) => S.keys.delete(e.key.toLowerCase()));

// --- painting ----------------------------------------------------------------
function rrect(x, y, w, h, r, col) { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function text(str, x, y, size, col, align = 'left', weight = '700', font = 'Georgia, serif') {
  c.fillStyle = col; c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(str, x, y);
}
function fmtTime(s) { return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`; }

function drawPicture(ox, alt, now) {
  c.save();
  c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 22; c.shadowOffsetY = 8;
  rrect(ox - 7, PY - 7, PW + 14, PH + 14, 14, '#f3e5c3');          // picture-book frame
  c.restore();
  rrect(ox - 7, PY - 7, PW + 14, PH + 14, 14, 'rgba(0,0,0,0)');
  c.save(); c.beginPath(); c.roundRect(ox, PY, PW, PH, 8); c.clip();
  c.translate(ox, PY);
  level().draw(c, alt);
  // found markers, mirrored on both pictures
  level().diffs.forEach((d, i) => {
    if (!S.found.has(i)) return;
    const pulse = S.popAt === d && S.popT > 0 ? 1 + S.popT * 0.9 : 1;
    c.strokeStyle = '#22c55e'; c.lineWidth = 4.5;
    c.beginPath(); c.arc(d.x, d.y, Math.max(d.r * 0.82, 26) * pulse, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.8;
    c.beginPath(); c.arc(d.x, d.y, Math.max(d.r * 0.82, 26) * pulse + 4, 0, Math.PI * 2); c.stroke();
    const bx = d.x + Math.max(d.r * 0.82, 26) * 0.72, by = d.y - Math.max(d.r * 0.82, 26) * 0.72;
    c.fillStyle = '#22c55e'; c.beginPath(); c.arc(bx, by, 12, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(bx - 5.5, by); c.lineTo(bx - 1.5, by + 4.5); c.lineTo(bx + 6, by - 4.5); c.stroke();
  });
  if (S.hintAt && S.hintT > 0) {                                    // sparkling hint ring
    const d = S.hintAt, rr = 40 + Math.sin(now * 6) * 7;
    c.strokeStyle = '#ffd94d'; c.lineWidth = 4; c.setLineDash([10, 8]);
    c.beginPath(); c.arc(d.x, d.y, rr, now * 1.6, now * 1.6 + Math.PI * 2); c.stroke();
    c.setLineDash([]);
    for (let i = 0; i < 6; i++) {
      const a = now * 2.4 + i * Math.PI / 3;
      text('✦', d.x + Math.cos(a) * (rr + 12), d.y + Math.sin(a) * (rr + 12), 17, '#ffd94d', 'center');
    }
  }
  if (S.wrongAt && S.wrongT > 0) {
    c.globalAlpha = Math.min(1, S.wrongT * 1.8);
    c.strokeStyle = '#ef4444'; c.lineWidth = 6; c.lineCap = 'round';
    const { x, y } = S.wrongAt;
    c.beginPath(); c.moveTo(x - 15, y - 15); c.lineTo(x + 15, y + 15);
    c.moveTo(x + 15, y - 15); c.lineTo(x - 15, y + 15); c.stroke();
    c.globalAlpha = 1;
  }
  // magnifier ring: mouse hover, else the keyboard cursor — shown on both pictures
  const ring = S.hover || S.cursor;
  if (ring && !S.won) {
    const active = (S.hover ? S.hover.side : S.cursor.side) === (alt ? 1 : 0);
    c.strokeStyle = active ? 'rgba(255,217,77,.95)' : 'rgba(255,217,77,.45)';
    c.lineWidth = active ? 3.4 : 2.4; c.setLineDash([7, 6]);
    c.beginPath(); c.arc(ring.x, ring.y, 30, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
    c.fillStyle = active ? '#ffd94d' : 'rgba(255,217,77,.6)';
    c.beginPath(); c.arc(ring.x, ring.y, 3.4, 0, Math.PI * 2); c.fill();
  }
  c.restore();
  rrect(ox + 12, PY + 10, 118, 26, 13, 'rgba(16,20,46,.72)');
  text(alt ? 'THE COPY' : 'THE ORIGINAL', ox + 71, PY + 23.5, 13.5, '#fdf0d5', 'center', '800', 'Verdana, sans-serif');
}

function draw(now) {
  const bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1b2148'); bg.addColorStop(0.6, '#232058'); bg.addColorStop(1, '#2e1e4e');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  // scattered gilt stars on the cover-board
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W, y = (i * 97) % H;
    c.globalAlpha = 0.1 + ((i * 37) % 10) / 60;
    text('✦', x, y, 11 + (i % 3) * 4, '#ffd94d', 'center');
  }
  c.globalAlpha = 1;
  text('Mirror Meadow', 36, 40, 40, '#fdf0d5', 'left', '700');
  text('spot the difference', 38, 76, 19, '#e8b4c8', 'left', 'italic 400');
  text(`${S.level + 1}. ${level().name} — ${level().place}`, 38, 102, 18, '#cbbd93', 'left', '400');
  // the big remaining counter, dead centre where no one can miss it
  const left = remaining();
  rrect(492, 18, 296, 82, 41, left === 0 ? '#22c55e' : '#d94f3d');
  rrect(492, 18, 296, 82, 41, 'rgba(0,0,0,0)');
  c.strokeStyle = '#ffd94d'; c.lineWidth = 3;
  c.beginPath(); c.roundRect(492, 18, 296, 82, 41); c.stroke();
  text(left === 0 ? 'ALL FOUND!' : `${left} LEFT`, 640, 52, 46, '#ffffff', 'center', '900', 'Verdana, sans-serif');
  // progress dots under the counter
  level().diffs.forEach((_, i) => {
    const x = 640 + (i - (level().diffs.length - 1) / 2) * 24;
    c.fillStyle = S.found.has(i) ? '#22c55e' : 'rgba(255,255,255,.28)';
    c.beginPath(); c.arc(x, 88, 7, 0, Math.PI * 2); c.fill();
    if (S.found.has(i)) text('✓', x, 88.5, 10, '#fff', 'center', '900', 'Verdana, sans-serif');
  });
  // level pills
  LEVELS.forEach((lv, i) => {
    const x = 852 + i * 102;
    rrect(x, 30, 94, 36, 18, i === S.level ? '#ffd94d' : 'rgba(255,255,255,.13)');
    text(`${i + 1}${S.done[i] ? ' ✓' : ''} · ${lv.diffs.length}`, x + 47, 48, 17,
      i === S.level ? '#33204a' : '#fdf0d5', 'center', '800', 'Verdana, sans-serif');
  });
  text(`Score ${S.score}${S.totalScore ? `   ·   Book total ${S.totalScore}` : ''}`, 1244, 84, 19, '#fdf0d5', 'right', '700', 'Verdana, sans-serif');
  text(`⏱ ${fmtTime(S.time)}  (par ${fmtTime(level().par)})   ✗ ${S.mistakes}   streak ×${S.streak}`,
    1244, 106, 16, '#cbbd93', 'right', '400', 'Verdana, sans-serif');

  drawPicture(LX, false, now);
  drawPicture(RX, true, now);
  text('≋', 640, PY + PH / 2, 44, '#ffd94d', 'center', '700');

  if (S.toast && S.toastT > 0 && !S.won) {
    c.font = '700 20px Verdana, sans-serif';
    const w = c.measureText(S.toast).width + 44;
    rrect(640 - w / 2, 618, w, 38, 19, 'rgba(16,20,46,.88)');
    c.strokeStyle = 'rgba(255,217,77,.6)'; c.lineWidth = 1.6;
    c.beginPath(); c.roundRect(640 - w / 2, 618, w, 38, 19); c.stroke();
    text(S.toast, 640, 637, 20, '#fdf0d5', 'center', '700', 'Verdana, sans-serif');
  }
  for (const b of BUTTONS) {
    const dim = b.id === 'hint' && S.hintsLeft <= 0;
    rrect(b.x, b.y, b.w, b.h, 14, dim ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.16)');
    c.strokeStyle = 'rgba(255,217,77,.45)'; c.lineWidth = 1.6;
    c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, 14); c.stroke();
    text(b.label(), b.x + b.w / 2, b.y + b.h / 2 + 1, 18, dim ? '#8a84a8' : '#fdf0d5', 'center', '700', 'Verdana, sans-serif');
  }
  text('Click a difference in either picture · Arrows + Enter mark · Tab swaps side · H hint · R restart · N next · 1–4 picture',
    640, 708, 15, '#9a92bd', 'center', '400', 'Verdana, sans-serif');

  if (S.won) { // completion card over the middle seam, pictures still visible
    const stars = S.mistakes === 0 && S.hintsUsed === 0 ? 3 : S.mistakes <= 3 ? 2 : 1;
    rrect(390, 238, 500, 252, 22, 'rgba(22,26,58,.96)');
    c.strokeStyle = '#ffd94d'; c.lineWidth = 3;
    c.beginPath(); c.roundRect(390, 238, 500, 252, 22); c.stroke();
    text(S.finished ? 'The whole book is complete!' : `${level().name} complete!`, 640, 284, 32, '#fdf0d5', 'center');
    text('★'.repeat(stars) + '☆'.repeat(3 - stars), 640, 330, 44, '#ffd94d', 'center');
    text(`Time ${fmtTime(S.time)} · mistakes ${S.mistakes} · hints ${S.hintsUsed}`, 640, 372, 19, '#cbbd93', 'center', '400', 'Verdana, sans-serif');
    text(S.finished ? `Book total ${S.totalScore} points` : `Picture score ${S.score} points`, 640, 404, 24, '#7ae0c3', 'center', '800', 'Verdana, sans-serif');
    text(S.finished ? 'Press N to read the book again' : 'Press N for the next picture', 640, 448, 18, '#fdf0d5', 'center', '400', 'Verdana, sans-serif');
  }
}

// --- boot + loop -------------------------------------------------------------
startLevel(Math.min(3, Math.max(0, (+q.get('level') || 1) - 1)), false);
if (SHOT) { // a real mid-game state for screenshots: some found, several still hiding
  const n = Math.min(level().diffs.length - 3, Math.max(0, +q.get('found') || 3));
  for (let i = 0; i < n; i++) S.found.add(i);
  S.score = +q.get('score') || 350; S.time = +q.get('time') || 47;
  S.mistakes = +q.get('mistakes') || 1; S.streak = n; S.started = true;
  S.hover = { x: 300, y: 250, side: 1 };
  if (n > 0) { S.toast = `Found it — ${level().diffs[n - 1].label}!  +${100 + (n - 1) * 25}`; S.toastT = 99; }
  if (q.has('hint')) { S.hintAt = level().diffs[n]; S.hintT = 99; S.hintsLeft = 2; }
}
let last = performance.now();
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000); last = t;
  if (!SHOT) {
    if (S.started && !S.won) S.time += dt;
    S.toastT = Math.max(0, S.toastT - dt);
    S.wrongT = Math.max(0, S.wrongT - dt);
    S.hintT = Math.max(0, S.hintT - dt);
    S.popT = Math.max(0, S.popT - dt);
    const sp = 340 * dt; // keyboard ring
    if (S.keys.has('arrowleft')) S.cursor.x -= sp;
    if (S.keys.has('arrowright')) S.cursor.x += sp;
    if (S.keys.has('arrowup')) S.cursor.y -= sp;
    if (S.keys.has('arrowdown')) S.cursor.y += sp;
    S.cursor.x = Math.max(8, Math.min(PW - 8, S.cursor.x));
    S.cursor.y = Math.max(8, Math.min(PH - 8, S.cursor.y));
  }
  draw(SHOT ? 1.25 : t / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
cv.focus();

