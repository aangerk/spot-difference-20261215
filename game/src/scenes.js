// Twinlight Atelier — the painter. Every picture is drawn in code on canvas:
// no images, no fonts, no network. drawScene paints one picture; when
// `flipped` is true the semantic difference keys for the level are applied,
// so the right-hand picture differs from the left in exactly those places.
const TAU = Math.PI * 2;

function circle(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill();
}
function rr(c, x, y, w, h, r, fill) {
  c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
}
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.fillStyle = fill; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3);
  c.closePath(); c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
// Deterministic pseudo-random from an integer seed (stable scenery speckles).
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function cloud(c, x, y, s, fill) {
  ellipse(c, x, y, 34 * s, 15 * s, fill);
  ellipse(c, x - 24 * s, y + 5 * s, 24 * s, 11 * s, fill);
  ellipse(c, x + 26 * s, y + 5 * s, 26 * s, 12 * s, fill);
  ellipse(c, x + 2 * s, y - 10 * s, 24 * s, 14 * s, fill);
}
function bird(c, x, y, s, stroke) {
  c.strokeStyle = stroke; c.lineWidth = 2.4 * s; c.lineCap = 'round';
  c.beginPath(); c.arc(x - 8 * s, y, 8 * s, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
  c.beginPath(); c.arc(x + 8 * s, y, 8 * s, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
}
function tree(c, x, y, s, leaf, trunk = '#6b4a2f') {
  rr(c, x - 4 * s, y - 34 * s, 8 * s, 36 * s, 3 * s, trunk);
  circle(c, x, y - 58 * s, 30 * s, leaf);
  circle(c, x - 24 * s, y - 40 * s, 21 * s, leaf);
  circle(c, x + 24 * s, y - 42 * s, 22 * s, leaf);
  circle(c, x - 8 * s, y - 68 * s, 16 * s, 'rgba(255,255,255,0.16)');
}
function pine(c, x, y, s, leaf) {
  rr(c, x - 3 * s, y - 16 * s, 6 * s, 18 * s, 2 * s, '#5b3a24');
  tri(c, x - 24 * s, y - 14 * s, x + 24 * s, y - 14 * s, x, y - 58 * s, leaf);
  tri(c, x - 18 * s, y - 40 * s, x + 18 * s, y - 40 * s, x, y - 80 * s, leaf);
  tri(c, x - 12 * s, y - 64 * s, x + 12 * s, y - 64 * s, x, y - 98 * s, leaf);
}
function lampPost(c, x, y, s, lit) {
  line(c, x, y, x, y - 52 * s, '#33313b', 4 * s);
  line(c, x - 10 * s, y, x + 10 * s, y, '#33313b', 4 * s);
  if (lit) {
    const g = c.createRadialGradient(x, y - 60 * s, 2, x, y - 60 * s, 34 * s);
    g.addColorStop(0, 'rgba(255,214,120,0.85)'); g.addColorStop(1, 'rgba(255,214,120,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y - 60 * s, 34 * s, 0, TAU); c.fill();
  }
  rr(c, x - 8 * s, y - 70 * s, 16 * s, 20 * s, 4 * s, lit ? '#ffd166' : '#5a5a66');
  tri(c, x - 11 * s, y - 70 * s, x + 11 * s, y - 70 * s, x, y - 80 * s, '#33313b');
}
function flowerBed(c, x, y, s, petal, seed) {
  ellipse(c, x, y + 8 * s, 52 * s, 13 * s, 'rgba(0,0,0,0.14)');
  const r = rng(seed);
  for (let i = 0; i < 26; i++) {
    const fx = x + (r() - 0.5) * 96 * s, fy = y + (r() - 0.5) * 16 * s;
    line(c, fx, fy + 8 * s, fx, fy, '#3e7d4e', 1.6 * s);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * TAU;
      circle(c, fx + Math.cos(a) * 4 * s, fy + Math.sin(a) * 4 * s, 3.4 * s, petal);
    }
    circle(c, fx, fy, 2.6 * s, '#fff3b0');
  }
}
function cat(c, x, y, s, fur = '#3a3a44') {
  ellipse(c, x, y, 20 * s, 11 * s, fur);                       // body
  circle(c, x + 18 * s, y - 10 * s, 10 * s, fur);              // head
  tri(c, x + 11 * s, y - 17 * s, x + 15 * s, y - 26 * s, x + 19 * s, y - 17 * s, fur);
  tri(c, x + 19 * s, y - 18 * s, x + 24 * s, y - 26 * s, x + 27 * s, y - 16 * s, fur);
  c.strokeStyle = fur; c.lineWidth = 4.5 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 18 * s, y - 2 * s);
  c.quadraticCurveTo(x - 32 * s, y - 14 * s, x - 26 * s, y - 28 * s); c.stroke();
  circle(c, x + 21 * s, y - 11 * s, 1.8 * s, '#ffd166');       // eye
  line(c, x - 8 * s, y + 9 * s, x - 8 * s, y + 15 * s, fur, 4 * s);
  line(c, x + 10 * s, y + 9 * s, x + 10 * s, y + 15 * s, fur, 4 * s);
}
function crate(c, x, y, s, fill) {
  rr(c, x - 20 * s, y - 20 * s, 40 * s, 40 * s, 3 * s, fill);
  c.strokeStyle = 'rgba(90,55,20,0.65)'; c.lineWidth = 3 * s;
  c.strokeRect(x - 20 * s, y - 20 * s, 40 * s, 40 * s);
  line(c, x - 20 * s, y - 20 * s, x + 20 * s, y + 20 * s, 'rgba(90,55,20,0.5)', 3 * s);
  line(c, x + 20 * s, y - 20 * s, x - 20 * s, y + 20 * s, 'rgba(90,55,20,0.5)', 3 * s);
}
function windowPane(c, x, y, s, lit, frame = '#4a3524') {
  rr(c, x - 17 * s, y - 22 * s, 34 * s, 44 * s, 5 * s, frame);
  rr(c, x - 13 * s, y - 18 * s, 26 * s, 36 * s, 3 * s, lit ? '#ffd98a' : '#2e3440');
  line(c, x, y - 18 * s, x, y + 18 * s, frame, 3 * s);
  line(c, x - 13 * s, y, x + 13 * s, y, frame, 3 * s);
  if (lit) ellipse(c, x - 5 * s, y - 9 * s, 5 * s, 9 * s, 'rgba(255,255,255,0.5)', -0.4);
}
function flagPole(c, x, y, s, colour) {
  line(c, x, y + 44 * s, x, y - 26 * s, '#5b4632', 3.5 * s);
  circle(c, x, y - 29 * s, 4 * s, '#e9c46a');
  c.fillStyle = colour; c.beginPath();
  c.moveTo(x, y - 26 * s);
  c.quadraticCurveTo(x + 22 * s, y - 30 * s, x + 40 * s, y - 19 * s);
  c.quadraticCurveTo(x + 20 * s, y - 12 * s, x, y - 8 * s);
  c.closePath(); c.fill();
}

function backdrop(c, L, X, Y, W, H, t) {
  const sky = c.createLinearGradient(0, Y, 0, Y + H);
  sky.addColorStop(0, L.sky[0]); sky.addColorStop(0.55, L.sky[1]); sky.addColorStop(1, L.sky[2]);
  c.fillStyle = sky; c.fillRect(X, Y, W, H);
  const u = (fx) => X + fx * W, v = (fy) => Y + fy * H, s = W / 584;
  if (L.theme === 5) { // library interior
    c.fillStyle = '#4a3524'; c.fillRect(X, v(0.78), W, H * 0.22);
    for (let i = 0; i < 9; i++) line(c, u(i / 8), v(0.78), u(i / 8 - 0.06), v(1), 'rgba(0,0,0,0.25)', 2);
    // arched window
    rr(c, u(0.38), v(0.05), W * 0.24, H * 0.62, 60 * s, '#1d2440');
    c.strokeStyle = '#8a6a42'; c.lineWidth = 7 * s;
    c.beginPath(); c.roundRect(u(0.38), v(0.05), W * 0.24, H * 0.62, 60 * s); c.stroke();
    line(c, u(0.5), v(0.05), u(0.5), v(0.67), '#8a6a42', 5 * s);
    line(c, u(0.38), v(0.36), u(0.62), v(0.36), '#8a6a42', 5 * s);
    const r = rng(77);
    for (let i = 0; i < 40; i++) circle(c, u(0.4 + r() * 0.2), v(0.08 + r() * 0.55), 1.6, 'rgba(255,240,200,0.8)');
    // shelves both sides
    for (const sx of [0.03, 0.68]) {
      rr(c, u(sx), v(0.30), W * 0.29, H * 0.5, 6 * s, '#5b3a24');
      const cols = ['#9b2226', '#264653', '#2a9d8f', '#e9c46a', '#7f5539', '#5e548e'];
      const br = rng(sx * 1000 | 0);
      for (let shelf = 0; shelf < 3; shelf++) {
        let bx = u(sx) + 10 * s;
        const by = v(0.36 + shelf * 0.16);
        while (bx < u(sx) + W * 0.29 - 16 * s) {
          const bw = (8 + br() * 9) * s, bh = (34 + br() * 14) * s;
          rr(c, bx, by + 52 * s - bh, bw, bh, 2 * s, cols[(br() * cols.length) | 0]);
          bx += bw + 2.5 * s;
        }
        rr(c, u(sx) + 5 * s, by + 52 * s, W * 0.29 - 10 * s, 6 * s, 2 * s, '#3e2a18');
      }
    }
    ellipse(c, u(0.5), v(0.93), W * 0.3, H * 0.055, '#7f1d2d'); // rug
    ellipse(c, u(0.5), v(0.93), W * 0.24, H * 0.04, '#9b2c3f');
    return;
  }
  // distant hills / dunes / peaks
  c.fillStyle = L.hill; c.globalAlpha = 0.55;
  c.beginPath(); c.moveTo(X, v(0.62));
  for (let i = 0; i <= 8; i++) c.lineTo(u(i / 8), v(0.62 - Math.abs(Math.sin(i * 1.7 + L.theme)) * 0.20));
  c.lineTo(X + W, v(0.78)); c.lineTo(X, v(0.78)); c.closePath(); c.fill();
  c.globalAlpha = 1;
  if (L.theme === 3) { // snowy peaks
    for (const [px, ph] of [[0.16, 0.42], [0.5, 0.52], [0.84, 0.4]]) {
      tri(c, u(px - 0.2), v(0.66), u(px + 0.2), v(0.66), u(px), v(0.66 - ph), '#a9cbe4');
      tri(c, u(px - 0.07), v(0.66 - ph * 0.62), u(px + 0.07), v(0.66 - ph * 0.62), u(px), v(0.66 - ph), '#ffffff');
    }
  }
  if (L.theme === 1) { // sea
    c.fillStyle = '#2e86ab'; c.fillRect(X, v(0.52), W, H * 0.26);
    const r = rng(31);
    for (let i = 0; i < 46; i++) {
      const wx = u(r()), wy = v(0.55 + r() * 0.2);
      line(c, wx, wy, wx + (14 + r() * 22) * s, wy, 'rgba(255,255,255,0.45)', 2 * s);
    }
  }
  // ground
  c.fillStyle = L.ground; c.fillRect(X, v(0.78), W, H * 0.22);
  ellipse(c, u(0.5), v(0.80), W * 0.55, H * 0.07, L.ground);
  const r = rng(100 + L.theme);
  for (let i = 0; i < 70; i++) {
    const gx = u(r()), gy = v(0.82 + r() * 0.16);
    line(c, gx, gy, gx + 2 * s, gy - 6 * s, 'rgba(0,0,0,0.16)', 1.6 * s);
  }
  // central building per theme
  const bx = u(0.5), by = v(0.78);
  if (L.theme === 0) { // glass conservatory
    rr(c, bx - 120 * s, by - 120 * s, 240 * s, 120 * s, 8 * s, 'rgba(220,245,235,0.75)');
    c.strokeStyle = '#2a9d8f'; c.lineWidth = 4 * s;
    c.beginPath(); c.arc(bx, by - 118 * s, 120 * s, Math.PI, 0); c.stroke();
    for (let i = -3; i <= 3; i++) {
      c.beginPath(); c.arc(bx, by - 118 * s, Math.abs(i) * 34 * s + 8 * s, Math.PI, 0); c.stroke();
      line(c, bx + i * 34 * s, by, bx + i * 34 * s, by - 118 * s - Math.sqrt(Math.max(0, 120 ** 2 - (i * 34) ** 2)) * s, 'rgba(42,157,143,0.7)', 2.5 * s);
    }
    rr(c, bx - 24 * s, by - 74 * s, 48 * s, 74 * s, 20 * s, '#1d6f63');
    circle(c, bx + 14 * s, by - 38 * s, 4 * s, '#ffd166');
    tree(c, u(0.10), v(0.80), 1.05 * s, '#4e9a51');
    tree(c, u(0.93), v(0.80), 0.9 * s, '#67b26a');
  } else if (L.theme === 1) { // harbour houses + stalls
    for (const [hx, hw, hc] of [[0.60, 0.15, '#f4a261'], [0.76, 0.13, '#e76f51'], [0.40, 0.12, '#e9c46a']]) {
      rr(c, u(hx), v(0.52), W * hw, H * 0.26, 4 * s, hc);
      tri(c, u(hx) - 8 * s, v(0.52), u(hx + hw) + 8 * s, v(0.52), u(hx + hw / 2), v(0.40), '#8a4b2a');
      windowPane(c, u(hx + hw / 2), v(0.63), 0.8 * s, true);
    }
    for (const sx of [0.06, 0.88]) { // market stall awning
      rr(c, u(sx), v(0.70), W * 0.11, H * 0.09, 3 * s, '#8a5a33');
      for (let i = 0; i < 5; i++) rr(c, u(sx) + i * W * 0.022, v(0.645), W * 0.022, H * 0.055, 2 * s, i % 2 ? '#fff3d6' : '#d1495b');
    }
  } else if (L.theme === 2) { // observatory dome
    rr(c, bx - 105 * s, by - 105 * s, 210 * s, 105 * s, 8 * s, '#cfd3dc');
    c.fillStyle = '#8ecae6'; c.beginPath(); c.arc(bx, by - 105 * s, 105 * s, Math.PI, 0); c.fill();
    c.strokeStyle = 'rgba(40,60,90,0.5)'; c.lineWidth = 3 * s;
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(bx, by - 105 * s, 105 * s, Math.PI + i * 0.5, Math.PI + i * 0.5 + 0.02); c.stroke(); }
    rr(c, bx + 18 * s, by - 218 * s, 44 * s, 60 * s, 6 * s, '#5b7a99'); // dome slit
    rr(c, bx - 22 * s, by - 66 * s, 44 * s, 66 * s, 18 * s, '#3d405b');
    circle(c, bx + 12 * s, by - 34 * s, 4 * s, '#ffd166');
    pine(c, u(0.08), v(0.82), 1.0 * s, '#2f5233');
    pine(c, u(0.95), v(0.82), 1.15 * s, '#274a2e');
  } else if (L.theme === 3) { // chalet
    rr(c, bx - 110 * s, by - 105 * s, 220 * s, 105 * s, 6 * s, L.wall);
    for (let i = 0; i < 5; i++) line(c, bx - 110 * s, by - 20 * s - i * 20 * s, bx + 110 * s, by - 20 * s - i * 20 * s, 'rgba(122,74,43,0.35)', 3 * s);
    tri(c, bx - 135 * s, by - 100 * s, bx + 135 * s, by - 100 * s, bx, by - 185 * s, L.roof);
    tri(c, bx - 135 * s, by - 100 * s, bx + 135 * s, by - 100 * s, bx, by - 185 * s, 'rgba(255,255,255,0.0)');
    line(c, bx - 135 * s, by - 100 * s, bx, by - 185 * s, '#ffffff', 9 * s);
    line(c, bx + 135 * s, by - 100 * s, bx, by - 185 * s, '#ffffff', 9 * s);
    rr(c, bx + 58 * s, by - 168 * s, 26 * s, 52 * s, 3 * s, '#9c6644'); // chimney
    rr(c, bx - 22 * s, by - 70 * s, 44 * s, 70 * s, 16 * s, '#7a4a2b');
    pine(c, u(0.07), v(0.84), 1.25 * s, '#2f6b4f');
    pine(c, u(0.94), v(0.84), 1.05 * s, '#35795a');
  } else if (L.theme === 4) { // tents
    for (const [tx, ts, tc] of [[0.30, 1.0, '#fff3d6'], [0.62, 1.25, '#ffe8c2'], [0.86, 0.8, '#fff3d6']]) {
      tri(c, u(tx - 0.11 * ts), v(0.80), u(tx + 0.11 * ts), v(0.80), u(tx), v(0.80 - 0.30 * ts), tc);
      tri(c, u(tx - 0.035 * ts), v(0.80), u(tx + 0.035 * ts), v(0.80), u(tx), v(0.80 - 0.17 * ts), '#7a4a2b');
      line(c, u(tx), v(0.80 - 0.30 * ts), u(tx), v(0.80 - 0.37 * ts), '#5b4632', 3 * s);
    }
    // palm
    c.strokeStyle = '#8a5a33'; c.lineWidth = 7 * s; c.lineCap = 'round';
    c.beginPath(); c.moveTo(u(0.06), v(0.82)); c.quadraticCurveTo(u(0.08), v(0.55), u(0.13), v(0.42)); c.stroke();
    for (let i = 0; i < 6; i++) {
      const a = -0.3 - i * 0.42;
      c.strokeStyle = '#4e9a51'; c.lineWidth = 4 * s;
      c.beginPath(); c.moveTo(u(0.13), v(0.42));
      c.quadraticCurveTo(u(0.13) + Math.cos(a) * 46 * s, v(0.42) + Math.sin(a) * 30 * s - 14 * s,
        u(0.13) + Math.cos(a) * 72 * s, v(0.42) + Math.sin(a) * 44 * s + 16 * s); c.stroke();
    }
  }
  void t;
}

// Draw one picture. `diffAt` maps key -> {x,y} for this level's differences;
// `flipped` applies the change. Decorative defaults keep every scene rich
// even where a key is not one of this level's differences.
export function drawScene(c, level, X, Y, W, H, flipped, t = 0) {
  c.save();
  c.beginPath(); c.roundRect(X, Y, W, H, 10); c.clip();
  const u = (fx) => X + fx * W, v = (fy) => Y + fy * H, s = W / 584;
  const at = {};
  for (const d of level.diffs) at[d.key] = d;
  const pos = (key, dx, dy) => at[key] ? [u(at[key].x), v(at[key].y)] : [u(dx), v(dy)];
  const flip = (key) => flipped && !!at[key];
  backdrop(c, level, X, Y, W, H, t);

  // --- sky furniture ---
  if (level.theme === 2 || level.theme === 5) {
    const [mx, my] = pos('moon', 0.84, 0.16);
    const g = c.createRadialGradient(mx, my, 4, mx, my, 52 * s);
    g.addColorStop(0, 'rgba(244,211,94,0.5)'); g.addColorStop(1, 'rgba(244,211,94,0)');
    c.fillStyle = g; c.beginPath(); c.arc(mx, my, 52 * s, 0, TAU); c.fill();
    circle(c, mx, my, 27 * s, '#f6e7b8');
    circle(c, mx - 9 * s, my - 6 * s, 6 * s, '#e3d09a');
    if (!flip('moon')) circle(c, mx + 10 * s, my + 9 * s, 7.5 * s, '#e3d09a');
    circle(c, mx + 4 * s, my - 14 * s, 4 * s, '#e3d09a');
  } else {
    const [sx, sy] = pos('sun', 0.13, 0.16);
    const g = c.createRadialGradient(sx, sy, 4, sx, sy, 58 * s);
    g.addColorStop(0, flip('sun') ? 'rgba(255,240,200,0.35)' : 'rgba(255,190,80,0.65)');
    g.addColorStop(1, 'rgba(255,190,80,0)');
    c.fillStyle = g; c.beginPath(); c.arc(sx, sy, 58 * s, 0, TAU); c.fill();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + t * 0.02;
      line(c, sx + Math.cos(a) * 34 * s, sy + Math.sin(a) * 34 * s,
        sx + Math.cos(a) * 44 * s, sy + Math.sin(a) * 44 * s,
        flip('sun') ? '#f2dfae' : '#ffb703', 4 * s);
    }
    circle(c, sx, sy, 29 * s, flip('sun') ? '#f7ecc8' : '#ffd166');
    circle(c, sx - 8 * s, sy - 8 * s, 10 * s, 'rgba(255,255,255,0.45)');
  }
  const [clx, cly] = pos('cloud', 0.72, 0.13);
  if (!flip('cloud')) cloud(c, clx, cly, s, level.theme >= 2 && level.theme !== 3 ? 'rgba(200,205,240,0.35)' : 'rgba(255,255,255,0.92)');
  cloud(c, u(0.30), v(0.09), 0.8 * s, 'rgba(255,255,255,0.55)');
  cloud(c, u(0.93), v(0.30), 0.65 * s, 'rgba(255,255,255,0.45)');
  const [bdx, bdy] = pos('birds', 0.44, 0.18);
  const birdCol = level.theme === 2 ? '#cfd6ff' : '#3d405b';
  bird(c, bdx - 34 * s, bdy, s, birdCol);
  bird(c, bdx, bdy - 12 * s, 1.15 * s, birdCol);
  if (!flip('birds')) bird(c, bdx + 36 * s, bdy + 2 * s, 0.9 * s, birdCol);
  // stars (night + first desert star)
  const [stx, sty] = pos('stars', 0.22, 0.14);
  const sr = rng(9);
  for (let i = 0; i < 34; i++) {
    const px = u(sr()), py = v(sr() * 0.42);
    if (level.theme === 2 || level.theme === 5) circle(c, px, py, 1.7, 'rgba(255,244,214,0.85)');
  }
  if (level.theme === 2 || level.theme === 4) {
    if (!flip('stars')) { // the bright one
      circle(c, stx, sty, 5 * s, '#fff3b0');
      line(c, stx - 13 * s, sty, stx + 13 * s, sty, '#fff3b0', 2.4 * s);
      line(c, stx, sty - 13 * s, stx, sty + 13 * s, '#fff3b0', 2.4 * s);
    } else circle(c, stx, sty, 2 * s, 'rgba(255,243,176,0.6)');
  }
  if (level.theme === 2) { // comet
    const [cmx, cmy] = pos('comet', 0.52, 0.20);
    const tail = flip('comet') ? 34 * s : 78 * s;
    const g = c.createLinearGradient(cmx, cmy, cmx - tail, cmy - tail * 0.45);
    g.addColorStop(0, 'rgba(190,240,255,0.95)'); g.addColorStop(1, 'rgba(190,240,255,0)');
    c.strokeStyle = g; c.lineWidth = 7 * s; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cmx, cmy); c.lineTo(cmx - tail, cmy - tail * 0.45); c.stroke();
    circle(c, cmx, cmy, 7 * s, '#eafcff');
  }

  // --- mid-ground props ---
  const [flx, fly] = pos('flag', 0.5, 0.3);
  flagPole(c, flx, fly, s, flip('flag') ? '#2a9d8f' : level.accent);
  const [wnx, wny] = pos('window', 0.36, 0.52);
  windowPane(c, wnx, wny, s, !flip('window'));
  const [lpx, lpy] = pos('lamp', 0.9, 0.62);
  lampPost(c, lpx, lpy + 44 * s, s, !flip('lamp'));
  if (level.theme === 1) { // boat with sail
    const [sax, say] = pos('sail', 0.24, 0.55);
    line(c, sax, say + 52 * s, sax, say - 62 * s, '#5b4632', 4 * s);
    tri(c, sax + 4 * s, say - 60 * s, sax + 4 * s, say + 34 * s, sax + 52 * s, say + 34 * s, '#ffffff');
    if (!flip('sail')) { c.save(); c.beginPath(); c.moveTo(sax + 4 * s, say - 60 * s); c.lineTo(sax + 4 * s, say + 34 * s); c.lineTo(sax + 52 * s, say + 34 * s); c.closePath(); c.clip(); rr(c, sax, say - 14 * s, 60 * s, 16 * s, 0, '#d1495b'); c.restore(); }
    tri(c, sax - 4 * s, say - 44 * s, sax - 4 * s, say + 34 * s, sax - 38 * s, say + 34 * s, '#ffe8c2');
    c.fillStyle = '#8a4b2a'; c.beginPath();
    c.moveTo(sax - 52 * s, say + 40 * s); c.lineTo(sax + 58 * s, say + 40 * s);
    c.lineTo(sax + 40 * s, say + 62 * s); c.lineTo(sax - 34 * s, say + 62 * s); c.closePath(); c.fill();
    ellipse(c, sax, say + 68 * s, 58 * s, 6 * s, 'rgba(255,255,255,0.35)');
  }
  if (level.theme === 2) { // telescope on tripod
    const [txx, txy] = pos('telescope', 0.66, 0.48);
    const tilt = flip('telescope') ? -0.15 : -0.62;
    c.save(); c.translate(txx, txy); c.rotate(tilt);
    rr(c, -46 * s, -11 * s, 92 * s, 22 * s, 10 * s, '#b08968');
    rr(c, 34 * s, -14 * s, 16 * s, 28 * s, 5 * s, '#e9c46a');
    rr(c, -56 * s, -7 * s, 14 * s, 14 * s, 4 * s, '#7f5539');
    c.restore();
    line(c, txx, txy + 8 * s, txx - 26 * s, txy + 66 * s, '#5b4632', 5 * s);
    line(c, txx, txy + 8 * s, txx + 26 * s, txy + 66 * s, '#5b4632', 5 * s);
    line(c, txx, txy + 8 * s, txx, txy + 66 * s, '#5b4632', 5 * s);
  }
  if (level.theme === 3) {
    const [smx, smy] = pos('smoke', 0.58, 0.30);
    const puffs = flip('smoke') ? 2 : 5;
    for (let i = 0; i < puffs; i++) {
      circle(c, smx + i * 13 * s, smy - i * 17 * s, (9 + i * 3.5) * s, `rgba(255,255,255,${0.75 - i * 0.1})`);
    }
    const [sgx, sgy] = pos('sign', 0.74, 0.62);
    line(c, sgx, sgy + 44 * s, sgx, sgy - 6 * s, '#5b4632', 5 * s);
    c.save(); c.translate(sgx, sgy - 18 * s); c.rotate(flip('sign') ? 0.22 : -0.05);
    rr(c, -38 * s, -17 * s, 76 * s, 34 * s, 6 * s, '#7a4a2b');
    c.fillStyle = '#ffe8c2'; c.font = `bold ${19 * s}px Georgia, serif`;
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TEA', 0, 1 * s);
    c.restore();
    const [snx, sny] = pos('snowman', 0.86, 0.84);
    circle(c, snx, sny + 16 * s, 24 * s, '#ffffff');
    circle(c, snx, sny - 18 * s, 16 * s, '#ffffff');
    circle(c, snx - 5 * s, sny - 22 * s, 2.4 * s, '#333'); circle(c, snx + 5 * s, sny - 22 * s, 2.4 * s, '#333');
    tri(c, snx, sny - 18 * s, snx + 16 * s, sny - 15 * s, snx, sny - 13 * s, '#f4842c');
    if (!flip('snowman')) { rr(c, snx - 15 * s, sny - 8 * s, 30 * s, 9 * s, 4 * s, '#c0392b'); rr(c, snx + 6 * s, sny, 9 * s, 22 * s, 4 * s, '#c0392b'); }
    line(c, snx - 20 * s, sny + 8 * s, snx - 40 * s, sny - 10 * s, '#7a4a2b', 4 * s);
    line(c, snx + 20 * s, sny + 8 * s, snx + 40 * s, sny - 12 * s, '#7a4a2b', 4 * s);
  }
  if (level.theme === 4) {
    const [tsx, tsy] = pos('tentstripe', 0.62, 0.62);
    c.save(); c.beginPath();
    c.moveTo(u(0.62 - 0.1375), v(0.80)); c.lineTo(u(0.62 + 0.1375), v(0.80)); c.lineTo(u(0.62), v(0.425));
    c.closePath(); c.clip();
    rr(c, tsx - 90 * s, tsy - 12 * s, 180 * s, 24 * s, 0, flip('tentstripe') ? '#2a9d8f' : '#9b2226');
    c.restore();
    const [cmx, cmy] = pos('camel', 0.84, 0.76);
    ellipse(c, cmx, cmy, 40 * s, 20 * s, '#c98d4e');
    ellipse(c, cmx - 8 * s, cmy - 20 * s, 17 * s, 13 * s, '#c98d4e'); // hump
    rr(c, cmx - 24 * s, cmy - 26 * s, 34 * s, 20 * s, 5 * s, flip('camel') ? '#2a9d8f' : '#9b2226'); // blanket
    c.strokeStyle = '#c98d4e'; c.lineWidth = 11 * s; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cmx + 34 * s, cmy - 8 * s);
    c.quadraticCurveTo(cmx + 52 * s, cmy - 30 * s, cmx + 50 * s, cmy - 46 * s); c.stroke();
    ellipse(c, cmx + 56 * s, cmy - 50 * s, 13 * s, 8 * s, '#c98d4e');
    circle(c, cmx + 58 * s, cmy - 52 * s, 2.2 * s, '#333');
    for (const lx of [-26, -14, 20, 32]) line(c, cmx + lx * s, cmy + 14 * s, cmx + lx * s, cmy + 46 * s, '#b57e42', 6 * s);
    line(c, cmx - 40 * s, cmy - 6 * s, cmx - 48 * s, cmy + 22 * s, '#b57e42', 4 * s);
  }
  if (level.theme === 5) {
    const [ckx, cky] = pos('clock', 0.16, 0.24);
    circle(c, ckx, cky, 30 * s, '#f1e3c6');
    c.strokeStyle = '#8a6a42'; c.lineWidth = 6 * s;
    c.beginPath(); c.arc(ckx, cky, 30 * s, 0, TAU); c.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      line(c, ckx + Math.cos(a) * 23 * s, cky + Math.sin(a) * 23 * s,
        ckx + Math.cos(a) * 27 * s, cky + Math.sin(a) * 27 * s, '#5b4632', 2.4 * s);
    }
    const ha = flip('clock') ? -2.2 : -0.9, ma = flip('clock') ? 0.6 : 2.4;
    line(c, ckx, cky, ckx + Math.cos(ha) * 15 * s, cky + Math.sin(ha) * 15 * s, '#333', 4 * s);
    line(c, ckx, cky, ckx + Math.cos(ma) * 22 * s, cky + Math.sin(ma) * 22 * s, '#333', 3 * s);
    const [bxx, bxy] = pos('books', 0.24, 0.58);
    const spineCols = ['#9b2226', '#264653', flip('books') ? '#e9c46a' : '#2a9d8f', '#7f5539', '#5e548e'];
    spineCols.forEach((col, i) => rr(c, bxx - 34 * s + i * 15 * s, bxy - 26 * s, 12 * s, 52 * s, 2 * s, col));
    const [glx, gly] = pos('globe', 0.72, 0.66);
    line(c, glx, gly + 26 * s, glx, gly + 48 * s, '#8a6a42', 6 * s);
    ellipse(c, glx, gly + 50 * s, 24 * s, 6 * s, '#8a6a42');
    circle(c, glx, gly, 30 * s, '#7fc8bc');
    const land = flip('globe') ? [[-14, -8, 11], [10, 12, 9], [16, -14, 7]] : [[8, -12, 12], [-14, 10, 10], [-4, -20, 6]];
    for (const [lx, ly, lr] of land) ellipse(c, glx + lx * s, gly + ly * s, lr * s, lr * 0.7 * s, '#e9c46a', 0.5);
    c.strokeStyle = 'rgba(38,70,83,0.6)'; c.lineWidth = 2.4 * s;
    c.beginPath(); c.arc(glx, gly, 30 * s, 0, TAU); c.stroke();
    c.beginPath(); c.ellipse(glx, gly, 13 * s, 30 * s, 0.35, 0, TAU); c.stroke();
  }
  // fruit / cone tree
  const [tfx, tfy] = pos('treefruit', 0.90, 0.70);
  if (at.treefruit) {
    tree(c, tfx, tfy + 52 * s, 1.0 * s, level.theme === 3 ? '#2f6b4f' : '#3e7d4e');
    const fr = rng(55);
    for (let i = 0; i < 9; i++) {
      const fx = tfx + (fr() - 0.5) * 74 * s, fy = tfy - 6 * s + (fr() - 0.5) * 52 * s;
      circle(c, fx, fy, 5.5 * s, flip('treefruit') ? '#ffd166' : (level.theme === 2 ? '#f4d35e' : '#e4572e'));
    }
  }
  // --- foreground ---
  const [crx, cry] = pos('crates', 0.55, 0.84);
  if (at.crates) {
    crate(c, crx - 24 * s, cry + 8 * s, s, '#c98d4e');
    if (!flip('crates')) crate(c, crx + 22 * s, cry + 10 * s, 0.92 * s, '#b57e42');
    crate(c, crx - 2 * s, cry - 30 * s, 0.85 * s, '#d9a05b');
  }
  const [fwx, fwy] = pos('flowers', 0.18, 0.86);
  flowerBed(c, fwx, fwy, s, flip('flowers') ? '#7b6fd6' : '#ef6f9c', 200 + level.theme);
  flowerBed(c, u(0.5), v(0.94), 0.8 * s, '#f4a261', 300 + level.theme);
  const [ctx2, cty] = pos('cat', 0.82, 0.84);
  ellipse(c, ctx2, cty + 17 * s, 30 * s, 6 * s, 'rgba(0,0,0,0.18)');
  if (!flip('cat')) cat(c, ctx2, cty, s, level.theme === 5 ? '#2b2b33' : '#3a3a44');
  // butterflies / fireflies for life
  const br2 = rng(400 + level.theme);
  for (let i = 0; i < 5; i++) {
    const bx2 = u(0.12 + br2() * 0.76), by2 = v(0.55 + br2() * 0.3) + Math.sin(t * 1.6 + i * 2) * 5 * s;
    if (level.theme === 2 || level.theme === 5) {
      circle(c, bx2, by2, 3 * s, 'rgba(255,230,150,0.9)');
    } else {
      const flap = Math.abs(Math.sin(t * 7 + i * 1.7)) * 0.7 + 0.3;
      ellipse(c, bx2 - 6 * s * flap, by2, 7 * s * flap, 5 * s, '#f2a65a', -0.5);
      ellipse(c, bx2 + 6 * s * flap, by2, 7 * s * flap, 5 * s, '#f2a65a', 0.5);
      line(c, bx2, by2 - 5 * s, bx2, by2 + 5 * s, '#5b4632', 2.4 * s);
    }
  }
  // soft inner vignette so the picture feels printed, not pasted
  const vg = c.createRadialGradient(X + W / 2, Y + H / 2, H * 0.42, X + W / 2, Y + H / 2, H * 0.95);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(30,18,8,0.16)');
  c.fillStyle = vg; c.fillRect(X, Y, W, H);
  c.restore();
  // frame
  c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 2;
  c.beginPath(); c.roundRect(X, Y, W, H, 10); c.stroke();
}
