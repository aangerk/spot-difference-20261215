// Mirror Meadow — four hand-drawn paired scenes. Every scene is painted twice from the
// same code; the right-hand painting flips exactly the listed differences, so the two
// pictures are near-identical by construction and each difference has a known centre.
export const PW = 560, PH = 492; // one picture, in scene coordinates

// --- tiny painting kit -------------------------------------------------------
const TAU = Math.PI * 2;
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function circ(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function ell(c, x, y, rx, ry, col, rot = 0) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); }
function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
function rrect(c, x, y, w, h, r, col) {
  c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
}
function poly(c, pts, col) {
  c.fillStyle = col; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
}
function line(c, x1, y1, x2, y2, col, w = 2) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function arc(c, x, y, r, a0, a1, col, w = 2) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.arc(x, y, r, a0, a1); c.stroke();
}
// Deterministic scatter: same seed on both sides, so texture never fakes a difference.
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function cloud(c, x, y, s, col) {
  ell(c, x, y, 34 * s, 15 * s, col); ell(c, x - 24 * s, y + 5 * s, 24 * s, 11 * s, col);
  ell(c, x + 26 * s, y + 5 * s, 26 * s, 12 * s, col); ell(c, x + 2 * s, y - 10 * s, 22 * s, 13 * s, col);
}
function bird(c, x, y, s, col) {
  arc(c, x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95, col, 2.4 * s);
  arc(c, x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85, col, 2.4 * s);
}
function pine(c, x, y, s, dark, light) {
  rect(c, x - 3 * s, y - 14 * s, 6 * s, 16 * s, '#5b3a24');
  for (let i = 0; i < 3; i++) {
    const w = (30 - i * 7) * s, ty = y - 12 * s - i * 22 * s;
    poly(c, [[x - w, ty], [x + w, ty], [x, ty - 34 * s]], i % 2 ? light : dark);
  }
}
function flower(c, x, y, petal, s = 1) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    ell(c, x + Math.cos(a) * 5 * s, y + Math.sin(a) * 5 * s, 4.6 * s, 3.4 * s, petal, a);
  }
  circ(c, x, y, 3 * s, '#ffd94d');
}
function cat(c, x, y, s, col) {
  ell(c, x, y, 17 * s, 11 * s, col);                       // body
  circ(c, x + 15 * s, y - 9 * s, 9 * s, col);             // head
  poly(c, [[x + 8 * s, y - 15 * s], [x + 11 * s, y - 24 * s], [x + 15 * s, y - 16 * s]], col);
  poly(c, [[x + 17 * s, y - 16 * s], [x + 22 * s, y - 24 * s], [x + 24 * s, y - 14 * s]], col);
  arc(c, x - 18 * s, y - 4 * s, 12 * s, Math.PI * 0.6, Math.PI * 1.7, col, 4.5 * s); // tail
  circ(c, x + 18 * s, y - 10 * s, 1.6 * s, '#222'); circ(c, x + 12 * s, y - 10 * s, 1.6 * s, '#222');
}
function flag(c, x, y, col, flip = 1) {
  line(c, x, y, x, y + 26, '#3c2c1c', 2.5);
  poly(c, [[x, y], [x + 26 * flip, y + 6], [x, y + 13]], col);
}
function windowLit(c, x, y, w, h, lit, frame = '#4a3220') {
  rect(c, x - 3, y - 3, w + 6, h + 6, frame);
  rect(c, x, y, w, h, lit ? '#ffd94d' : '#33506b');
  line(c, x + w / 2, y, x + w / 2, y + h, frame, 2.5);
  line(c, x, y + h / 2, x + w, y + h / 2, frame, 2.5);
  if (lit) { c.globalAlpha = 0.35; ell(c, x + w / 2, y + h / 2, w * 0.9, h * 0.9, '#ffe98a'); c.globalAlpha = 1; }
}

// --- Level 1: Harbor Dawn ----------------------------------------------------
function harbor(c, alt) {
  rect(c, 0, 0, PW, PH, grad(c, 0, 0, 0, PH, [[0, '#7ec8e8'], [0.45, '#cdeef5'], [0.62, '#ffe3b3'], [1, '#ffd9a0']]));
  // sun (difference: rays) — centre 472,74
  if (!alt) for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.2;
    line(c, 472 + Math.cos(a) * 38, 74 + Math.sin(a) * 38, 472 + Math.cos(a) * 52, 74 + Math.sin(a) * 52, '#ffb340', 5);
  }
  circ(c, 472, 74, 31, '#ffcf4d'); circ(c, 472, 74, 25, '#ffe27a');
  cloud(c, 150, 58, 1, 'rgba(255,255,255,.92)');
  if (!alt) cloud(c, 330, 42, 0.72, 'rgba(255,255,255,.85)');       // difference: cloud 330,42
  cloud(c, 60, 118, 0.6, 'rgba(255,255,255,.7)');
  bird(c, 240, 96, 1, '#33506b'); bird(c, 282, 116, 0.75, '#33506b');
  if (!alt) bird(c, 386, 128, 0.9, '#33506b');                      // difference: gull 386,128
  // distant headland + harbour houses
  poly(c, [[330, 262], [430, 208], [560, 244], [560, 300], [330, 300]], '#7fae8e');
  const houses = [[392, 238, '#f6e3c5', '#c65b4e'], [438, 228, '#fdeecb', '#4e7fa0'], [486, 240, '#f3d9c8', '#c65b4e']];
  houses.forEach(([x, y, wall, roof], i) => {
    rect(c, x, y, 40, 34, wall); poly(c, [[x - 4, y], [x + 44, y], [x + 20, y - 18]], roof);
    windowLit(c, x + 13, y + 9, 14, 15, i === 1 ? !alt : false);    // difference: lit window 458,245
  });
  // sea
  rect(c, 0, 292, PW, PH - 292, grad(c, 0, 292, 0, PH, [[0, '#3f9db8'], [0.5, '#2b7f9e'], [1, '#1d5f7d']]));
  const r = rng(41);
  c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; c.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = r() * PW, y = 302 + r() * 178, w = 12 + r() * 26;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 4, x + w, y); c.stroke();
  }
  c.globalAlpha = 0.32; ell(c, 472, 322, 17, 26, '#ffd94d'); ell(c, 472, 362, 12, 18, '#ffd94d'); c.globalAlpha = 1; // sun glitter path
  // lighthouse on its rock
  poly(c, [[18, 356], [150, 356], [128, 300], [44, 300]], '#6b7c8c');
  poly(c, [[30, 356], [138, 356], [122, 322], [48, 322]], '#8496a8');
  for (let i = 0; i < 5; i++) {
    const y = 300 - i * 34, w = 44 - i * 3.4;
    poly(c, [[84 - w / 2, y], [84 + w / 2, y], [84 + (w - 3.4) / 2, y - 34], [84 - (w - 3.4) / 2, y - 34]],
      i % 2 ? '#f4f1e8' : '#d94f3d');
  }
  rect(c, 62, 118, 44, 14, '#33506b');
  windowLit(c, 74, 88, 20, 30, !alt, '#33506b');                    // difference: lamp 84,103
  poly(c, [[58, 88], [110, 88], [84, 62]], '#33506b');
  flag(c, 84, 34, alt ? '#1f9d8f' : '#d94f3d');                     // difference: flag colour 97,40
  windowLit(c, 76, 196, 16, 20, false);
  rect(c, 74, 272, 20, 28, '#4a3220'); circ(c, 89, 287, 2.4, '#ffd94d');
  // sailboat (difference: sail stripe)
  line(c, 292, 250, 292, 348, '#4a3220', 4);
  poly(c, [[298, 256], [298, 340], [352, 340]], '#fdf6e3');
  if (!alt) poly(c, [[298, 300], [298, 322], [330, 322]], '#d94f3d'); // stripe 312,312
  poly(c, [[286, 268], [286, 340], [244, 340]], '#bfe3ee');
  poly(c, [[232, 346], [362, 346], [338, 374], [254, 374]], '#8a5a33');
  rect(c, 232, 346, 130, 7, '#6e4525');
  circ(c, 282, 360, 5, '#ffd94d'); circ(c, 306, 360, 5, '#ffd94d'); circ(c, 330, 360, 5, '#ffd94d');
  flag(c, 292, 224, '#ffb340');
  ell(c, 297, 388, 74, 9, 'rgba(255,255,255,.35)');
  // little rowboat + buoy (difference: buoy stripes)
  poly(c, [[408, 392], [486, 392], [468, 414], [424, 414]], '#4e7fa0');
  rect(c, 408, 392, 78, 6, '#33506b'); line(c, 446, 392, 470, 368, '#8a5a33', 4);
  ell(c, 447, 424, 46, 7, 'rgba(255,255,255,.3)');
  circ(c, 516, 438, 17, alt ? '#1f9d8f' : '#d94f3d');               // buoy 516,438
  if (!alt) { rect(c, 499, 432, 34, 6, '#fdf6e3'); rect(c, 501, 444, 30, 6, '#fdf6e3'); }
  circ(c, 516, 416, 6, '#ffd94d'); ell(c, 516, 460, 26, 6, 'rgba(255,255,255,.35)');
  // pier with crates (difference: star crate) and a gull post
  rect(c, 0, 436, 238, 14, '#8a5a33');
  for (let x = 14; x < 238; x += 42) rect(c, x, 450, 10, 42, '#6e4525');
  for (let x = 0; x < 238; x += 34) line(c, x, 436, x, 450, '#6e4525', 2);
  rect(c, 148, 398, 38, 38, '#c98d4e'); rect(c, 148, 398, 38, 38, 'rgba(0,0,0,0)');
  c.strokeStyle = '#8a5a33'; c.lineWidth = 3; c.strokeRect(150, 400, 34, 34);
  line(c, 150, 400, 184, 434, '#8a5a33', 3); line(c, 184, 400, 150, 434, '#8a5a33', 3);
  if (!alt) { // painted star 167,417
    c.fillStyle = '#d94f3d'; c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? 6 : 13;
      const x = 167 + Math.cos(a) * rad, y = 417 + Math.sin(a) * rad;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath(); c.fill();
  }
  rect(c, 104, 408, 34, 28, '#a9713d'); c.strokeStyle = '#6e4525'; c.strokeRect(106, 410, 30, 24);
  ell(c, 66, 420, 15, 17, '#7a4a28'); rect(c, 51, 408, 30, 5, '#5b3a24'); rect(c, 51, 428, 30, 5, '#5b3a24');
  rect(c, 206, 388, 7, 48, '#6e4525'); ell(c, 210, 382, 13, 8, '#fdf6e3');
  circ(c, 221, 376, 6, '#fdf6e3'); poly(c, [[226, 376], [236, 379], [226, 381]], '#ffb340');
  circ(c, 222, 375, 1.6, '#222');
}

// --- Level 2: Orchard Cottage ------------------------------------------------
function orchard(c, alt) {
  rect(c, 0, 0, PW, PH, grad(c, 0, 0, 0, PH, [[0, '#8fd0f2'], [0.5, '#d8f3e2'], [1, '#eaf7d8']]));
  circ(c, 74, 66, 30, '#ffcf4d'); circ(c, 74, 66, 24, '#ffe27a');
  if (!alt) for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    line(c, 74 + Math.cos(a) * 37, 66 + Math.sin(a) * 37, 74 + Math.cos(a) * 50, 66 + Math.sin(a) * 50, '#ffb340', 5);
  } // difference: sun rays 74,66
  cloud(c, 250, 52, 0.9, 'rgba(255,255,255,.92)');
  cloud(c, 452, 84, 0.75, 'rgba(255,255,255,.88)');
  bird(c, 356, 120, 0.8, '#4a6b4f');
  // rolling hills + meadow
  poly(c, [[0, 300], [150, 248], [330, 292], [560, 252], [560, PH], [0, PH]], '#8fce6e');
  poly(c, [[0, 352], [200, 316], [420, 348], [560, 330], [560, PH], [0, PH]], '#6fbf57');
  const r = rng(7);
  for (let i = 0; i < 130; i++) { // grass flecks, identical both sides
    const x = r() * PW, y = 330 + r() * 156;
    line(c, x, y, x + 2, y - 7, 'rgba(46,110,52,.5)', 1.6);
  }
  // winding path
  poly(c, [[262, PH], [300, 392], [312, 352], [338, 352], [336, 398], [356, PH]], '#e8d3a2');
  ell(c, 306, 452, 16, 6, '#d9bf86'); ell(c, 322, 414, 13, 5, '#d9bf86');
  // cottage
  rect(c, 196, 238, 168, 118, '#fdf0d5');
  rect(c, 196, 238, 168, 12, '#e8d3a2');
  poly(c, [[182, 244], [378, 244], [330, 186], [230, 186]], '#b8523f');
  for (let i = 0; i < 6; i++) line(c, 214 + i * 26, 232 - (i < 3 ? i * 9 : (5 - i) * 9), 226 + i * 26, 240 - (i < 3 ? i * 9 : (5 - i) * 9), 'rgba(0,0,0,.18)', 3);
  if (!alt) rrect(c, 300, 202, 26, 15, 3, '#8a5a33');               // difference: roof patch 313,209
  rect(c, 322, 168, 24, 40, '#9c6b4a'); rect(c, 318, 162, 32, 10, '#7a4a28');
  if (!alt) { cloud(c, 340, 138, 0.42, 'rgba(255,255,255,.9)'); cloud(c, 356, 116, 0.34, 'rgba(255,255,255,.75)'); }
  // difference: chimney smoke 348,128
  windowLit(c, 216, 268, 34, 38, true);
  rect(c, 212, 262, 42, 8, '#4e7fa0');                              // flower box
  flower(c, 220, 258, '#e86a92', 0.9); flower(c, 234, 256, '#ffd94d', 0.9); flower(c, 247, 258, '#e86a92', 0.9);
  windowLit(c, 308, 268, 34, 38, alt);                              // difference: window lit 325,287
  rect(c, 262, 282, 38, 74, '#7a4a28'); rect(c, 268, 290, 26, 26, '#8a5a33');
  circ(c, 292, 322, 3.4, '#ffd94d');
  if (!alt) { // door wreath 281,303
    arc(c, 281, 303, 11, 0, TAU, '#2e7d46', 6);
    circ(c, 272, 296, 3.4, '#d94f3d'); circ(c, 290, 296, 3.4, '#d94f3d'); circ(c, 281, 314, 3.4, '#d94f3d');
  }
  // apple tree (difference: one apple + kite)
  poly(c, [[96, 372], [112, 372], [106, 292], [100, 292]], '#6e4525');
  line(c, 103, 316, 66, 282, '#6e4525', 8); line(c, 104, 306, 142, 276, '#6e4525', 8);
  circ(c, 104, 240, 62, '#3f9e4d'); circ(c, 58, 268, 40, '#359145'); circ(c, 150, 266, 42, '#47ab57');
  circ(c, 104, 206, 44, '#4cb35e');
  const apples = [[72, 232], [118, 214], [146, 252], [88, 272], [128, 282], [52, 252], [104, 244]];
  apples.forEach(([x, y], i) => { if (alt && i === 6) return; circ(c, x, y, 7, '#d94f3d'); circ(c, x - 2, y - 2, 2.2, '#ff9d8a'); });
  // difference: centre apple 104,244
  if (!alt) { // kite caught in branches 168,196
    poly(c, [[168, 172], [188, 196], [168, 224], [148, 196]], '#e86a92');
    poly(c, [[168, 172], [188, 196], [168, 196]], '#ffd94d');
    line(c, 168, 224, 178, 252, '#4a3220', 1.8);
    poly(c, [[172, 238], [184, 242], [174, 248]], '#4e7fa0');
  }
  // fence (difference: missing picket) + gate
  for (let i = 0; i < 9; i++) {
    const x = 388 + i * 19;
    if (alt && i === 4) continue;                                   // picket 467,382
    poly(c, [[x, 402], [x + 11, 402], [x + 11, 366], [x + 5.5, 358], [x, 366]], '#fdf0d5');
  }
  rect(c, 386, 376, 168, 6, '#e8d3a2'); rect(c, 386, 392, 168, 6, '#e8d3a2');
  for (let i = 0; i < 4; i++) poly(c, [[6 + i * 19, 402], [17 + i * 19, 402], [17 + i * 19, 366], [11.5 + i * 19, 358], [6 + i * 19, 366]], '#fdf0d5');
  rect(c, 4, 376, 78, 6, '#e8d3a2'); rect(c, 4, 392, 78, 6, '#e8d3a2');
  // flower beds (difference: tulip colour), watering can, cat on the path
  const bed = [[120, 428], [152, 440], [184, 430], [216, 444], [404, 436], [440, 448], [476, 434], [508, 446]];
  bed.forEach(([x, y], i) => {
    line(c, x, y + 12, x, y, '#2e7d46', 2.4);
    flower(c, x, y - 4, i === 2 ? (alt ? '#8a6ae8' : '#e86a92') : ['#e86a92', '#ffd94d', '#ff8a5c', '#fdf6e3'][i % 4], 1.05);
  }); // difference: tulip 184,426
  if (!alt) cat(c, 318, 452, 1, '#3c3c46');                         // difference: cat 318,448
  rrect(c, 428, 398, 30, 24, 4, '#4e9db8');                        // watering can
  poly(c, [[428, 404], [408, 392], [412, 386], [430, 396]], '#4e9db8');
  arc(c, 458, 408, 11, -1.2, 1.2, '#35708a', 4);
  // beehive + sunflowers at the right edge
  ell(c, 522, 356, 20, 15, '#f2c14e'); ell(c, 522, 372, 23, 15, '#e8a93c'); ell(c, 522, 388, 25, 14, '#f2c14e');
  circ(c, 522, 384, 5, '#6e4525');
  [[36, 452], [66, 466]].forEach(([x, y]) => {
    line(c, x, y + 26, x, y, '#2e7d46', 3.4);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; ell(c, x + Math.cos(a) * 11, y + Math.sin(a) * 11, 8, 4.4, '#ffcf4d', a); }
    circ(c, x, y, 8, '#6e4525');
  });
}

// --- Level 3: Lantern Night Market -------------------------------------------
function lantern(c, x, y, s, col, glow = true) {
  if (glow) { c.globalAlpha = 0.28; circ(c, x, y, 26 * s, col); c.globalAlpha = 1; }
  ell(c, x, y, 13 * s, 16 * s, col);
  ell(c, x, y, 7 * s, 15 * s, 'rgba(255,255,255,.35)');
  rect(c, x - 6 * s, y - 19 * s, 12 * s, 4 * s, '#3c2c1c');
  rect(c, x - 6 * s, y + 15 * s, 12 * s, 4 * s, '#3c2c1c');
  line(c, x, y + 19 * s, x, y + 30 * s, '#ffd94d', 2.4 * s);
}
function stall(c, x, y, w, awnA, awnB, goods) {
  rect(c, x, y, w, 96, '#4a3049');
  rect(c, x + 6, y + 34, w - 12, 58, '#5d3d54');
  for (let i = 0; i < 6; i++) // striped awning
    poly(c, [[x - 8 + i * (w + 16) / 6, y + 6], [x - 8 + (i + 1) * (w + 16) / 6, y + 6],
             [x + 2 + (i + 1) * (w - 4) / 6, y - 30], [x + 2 + i * (w - 4) / 6, y - 30]],
      i % 2 ? awnB : awnA);
  rect(c, x - 4, y + 62, w + 8, 10, '#8a5a33');                    // counter
  goods(c, x, y, w);
  rect(c, x + 4, y + 72, 8, 52, '#3c2c1c'); rect(c, x + w - 12, y + 72, 8, 52, '#3c2c1c');
}
function market(c, alt) {
  rect(c, 0, 0, PW, PH, grad(c, 0, 0, 0, PH, [[0, '#141b3d'], [0.55, '#2b2a5e'], [0.8, '#4a2c5e'], [1, '#33204a']]));
  const r = rng(99);
  for (let i = 0; i < 90; i++) {
    const x = r() * PW, y = r() * 240, s = r();
    c.globalAlpha = 0.35 + s * 0.65; circ(c, x, y, s < 0.12 ? 2.2 : 1.3, '#fff7d6');
  }
  c.globalAlpha = 1;
  // moon (difference: crescent flips)
  circ(c, 486, 66, 27, '#f7ead0');
  circ(c, alt ? 500 : 472, 58, 23, '#1a2150');
  // rooftops silhouette
  poly(c, [[0, 210], [70, 168], [150, 210], [230, 176], [330, 214], [420, 180], [560, 216], [560, 300], [0, 300]], '#1d1b3d');
  [[52, 196], [118, 204], [268, 202], [372, 200], [470, 206]].forEach(([x, y]) => windowLit(c, x, y, 13, 16, true, '#141b3d'));
  // string lights (difference: one bulb dark)
  for (let s = 0; s < 2; s++) {
    const y0 = 96 + s * 52;
    c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 2; c.beginPath();
    c.moveTo(-6, y0); c.quadraticCurveTo(PW / 2, y0 + 64, PW + 6, y0 - 8); c.stroke();
    for (let i = 0; i < 13; i++) {
      const t = i / 12, x = -6 + t * (PW + 12);
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + 64) + t * t * (y0 - 8);
      const dark = alt && s === 0 && i === 7;                      // bulb ~324,138
      const col = ['#ffd94d', '#ff8a5c', '#7ae0c3', '#e86a92'][i % 4];
      line(c, x, y, x, y + 7, '#111', 2);
      if (!dark) { c.globalAlpha = 0.3; circ(c, x, y + 13, 11, col); c.globalAlpha = 1; }
      circ(c, x, y + 13, 5.4, dark ? '#4a4a5e' : col);
    }
  }
  // banner between poles (difference: star vs moon emblem)
  rect(c, 196, 150, 6, 150, '#3c2c1c'); rect(c, 358, 150, 6, 150, '#3c2c1c');
  poly(c, [[202, 156], [358, 156], [358, 196], [280, 182], [202, 196]], '#b83a4e');
  if (!alt) {
    c.fillStyle = '#ffd94d'; c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? 7 : 16;
      const x = 280 + Math.cos(a) * rad, y = 172 + Math.sin(a) * rad;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath(); c.fill();
  } else { circ(c, 280, 172, 13, '#ffd94d'); circ(c, 287, 167, 11, '#b83a4e'); } // emblem 280,172
  // three stalls
  stall(c, 22, 300, 150, '#d94f3d', '#fdf0d5', (c2, x, y) => {     // fruit stall
    const cols = ['#ff8a5c', '#d94f3d', '#ffd94d', '#7ac74f'];
    for (let row = 0; row < 2; row++) for (let i = 0; i < 5; i++) {
      circ(c2, x + 24 + i * 26, y + 52 - row * 17, 10, cols[(i + row) % 4]);
      circ(c2, x + 20 + i * 26, y + 48 - row * 17, 3, 'rgba(255,255,255,.55)');
    }
    if (!alt) circ(c2, x + 76, y + 18, 10, '#8a6ae8');             // difference: plum 98,318
  });
  stall(c, 205, 312, 150, '#1f9d8f', '#fdf0d5', (c2, x, y) => {    // jar stall
    for (let i = 0; i < 4; i++) {
      const jx = x + 24 + i * 34;
      if (alt && i === 2) continue;                                 // difference: jar 317,352
      rrect(c2, jx - 11, y + 26, 22, 34, 6, ['#e86a92', '#ffd94d', '#7ae0c3', '#ff8a5c'][i]);
      rect(c2, jx - 8, y + 20, 16, 7, '#8a5a33');
      circ(c2, jx, y + 43, 5, 'rgba(255,255,255,.5)');
    }
  });
  stall(c, 388, 300, 150, '#8a6ae8', '#fdf0d5', (c2, x, y) => {    // toy stall
    for (let i = 0; i < 3; i++) {
      const tx = x + 30 + i * 44;
      circ(c2, tx, y + 44, 13, ['#e86a92', '#7ac74f', '#ffd94d'][i]);   // plush heads
      circ(c2, tx - 10, y + 33, 6, ['#e86a92', '#7ac74f', '#ffd94d'][i]);
      circ(c2, tx + 10, y + 33, 6, ['#e86a92', '#7ac74f', '#ffd94d'][i]);
      circ(c2, tx - 4, y + 42, 2, '#222'); circ(c2, tx + 4, y + 42, 2, '#222');
      ell(c2, tx, y + 50, 4, 3, '#fff');
    }
    if (!alt) flag(c2, x + 118, y + 8, '#ffd94d');                  // difference: pennant 519,314
  });
  // hanging lanterns (difference: middle colour)
  lantern(c, 96, 238, 1, '#ff8a5c');
  lantern(c, 280, 248, 1.15, alt ? '#7ae0c3' : '#e86a92');          // lantern 280,248
  lantern(c, 464, 238, 1, '#ffd94d');
  line(c, 96, 196, 96, 219, '#111', 2); line(c, 280, 196, 280, 226, '#111', 2); line(c, 464, 196, 464, 219, '#111', 2);
  // cobbled ground, crates, cat, umbrella
  rect(c, 0, 428, PW, PH - 428, '#241a3d');
  const r2 = rng(5);
  for (let i = 0; i < 42; i++) ell(c, r2() * PW, 436 + r2() * 48, 16 + r2() * 14, 5, 'rgba(255,255,255,.07)');
  c.globalAlpha = 0.16; ell(c, 96, 448, 66, 12, '#ff8a5c'); ell(c, 280, 452, 76, 12, '#e86a92'); ell(c, 464, 448, 66, 12, '#ffd94d'); c.globalAlpha = 1;
  rect(c, 176, 420, 34, 30, '#8a5a33'); c.strokeStyle = '#5b3a24'; c.lineWidth = 3; c.strokeRect(178, 422, 30, 26);
  rect(c, 356, 426, 30, 26, '#a9713d'); c.strokeRect(358, 428, 26, 22);
  if (!alt) cat(c, 150, 462, 0.95, '#15151f');                      // difference: cat 150,458
  if (!alt) { // paper umbrella leaning on the toy stall 404,440
    poly(c, [[362, 438], [404, 398], [446, 438], [425, 428], [404, 438], [383, 428]], '#d94f3d');
    poly(c, [[404, 398], [425, 428], [404, 438]], '#e86a92');
    line(c, 404, 398, 404, 466, '#3c2c1c', 3.4);
    arc(c, 398, 466, 7, 0, Math.PI, '#3c2c1c', 3.4);
  }
  // steam over a snack pot (difference: steam curls)
  ell(c, 258, 440, 22, 10, '#5d3d54'); rect(c, 238, 440, 40, 16, '#4a3049');
  if (!alt) {
    arc(c, 250, 424, 8, Math.PI, Math.PI * 1.9, 'rgba(255,255,255,.75)', 3);
    arc(c, 268, 418, 8, Math.PI, Math.PI * 1.9, 'rgba(255,255,255,.6)', 3);
  } // steam 259,420
}

// --- Level 4: Alpine Lake ----------------------------------------------------
function alpine(c, alt) {
  rect(c, 0, 0, PW, PH, grad(c, 0, 0, 0, PH, [[0, '#a8d8f0'], [0.42, '#e3f2e8'], [0.62, '#fdf3d8'], [1, '#fdf3d8']]));
  circ(c, 498, 62, 26, '#ffcf4d'); circ(c, 498, 62, 20, '#ffe27a');
  cloud(c, 120, 54, 0.85, 'rgba(255,255,255,.92)');
  if (!alt) cloud(c, 316, 40, 0.62, 'rgba(255,255,255,.85)');       // difference: cloud 316,40
  bird(c, 212, 92, 0.85, '#33506b'); bird(c, 252, 110, 0.65, '#33506b');
  // peaks (difference: snowcap on the middle peak)
  poly(c, [[-20, 300], [120, 118], [262, 300]], '#6b8cae');
  poly(c, [[120, 118], [92, 162], [112, 150], [128, 168], [150, 152]], '#ffffff');
  poly(c, [[150, 300], [300, 92], [452, 300]], '#5d7fa3');
  if (!alt) poly(c, [[300, 92], [264, 146], [288, 132], [306, 154], [326, 134], [340, 148]], '#ffffff');
  // snowcap 300,118
  poly(c, [[380, 300], [492, 150], [580, 300]], '#7496b5');
  poly(c, [[492, 150], [468, 186], [488, 176], [502, 192], [518, 180]], '#ffffff');
  poly(c, [[-20, 300], [120, 118], [180, 300]], 'rgba(255,255,255,.14)');
  poly(c, [[150, 300], [300, 92], [372, 300]], 'rgba(255,255,255,.12)');
  // pine slopes
  poly(c, [[0, 332], [190, 282], [330, 322], [560, 288], [560, 360], [0, 360]], '#4e8f5a');
  const r = rng(23);
  for (let i = 0; i < 34; i++) {
    const x = r() * PW, y = 296 + r() * 52;
    pine(c, x, y, 0.42 + r() * 0.4, '#2e6b3e', '#3f8a50');
  }
  if (!alt) pine(c, 436, 330, 1.05, '#245c34', '#357a46');          // difference: tall pine 436,300
  pine(c, 44, 356, 1.25, '#245c34', '#357a46');
  pine(c, 522, 362, 1.1, '#245c34', '#357a46');
  // lake + reflections
  rect(c, 0, 352, PW, PH - 352, grad(c, 0, 352, 0, PH, [[0, '#7fc4d8'], [1, '#3f8fae']]));
  c.globalAlpha = 0.35;
  poly(c, [[210, 352], [300, 452], [392, 352]], '#5d7fa3');
  poly(c, [[40, 352], [120, 432], [200, 352]], '#6b8cae');
  c.globalAlpha = 1;
  const r2 = rng(31);
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const x = r2() * PW, y = 362 + r2() * 118, w = 12 + r2() * 30;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 3.4, x + w, y); c.stroke();
  }
  // cabin on the shore (differences: window, smoke, flag)
  rect(c, 150, 292, 104, 62, '#8a5a33');
  for (let i = 0; i < 4; i++) line(c, 150, 306 + i * 14, 254, 306 + i * 14, 'rgba(0,0,0,.22)', 3);
  poly(c, [[138, 296], [266, 296], [202, 252]], '#5b3a24');
  poly(c, [[138, 296], [266, 296], [252, 284], [152, 284]], '#ffffff'); // snow on eaves
  rect(c, 228, 256, 16, 30, '#6b4a30');
  if (!alt) { cloud(c, 242, 238, 0.36, 'rgba(255,255,255,.9)'); cloud(c, 256, 220, 0.28, 'rgba(255,255,255,.7)'); }
  // smoke 248,230
  windowLit(c, 164, 308, 24, 26, !alt);                             // window 176,321
  rect(c, 210, 310, 28, 44, '#4a3220'); circ(c, 232, 334, 3, '#ffd94d');
  flag(c, 202, 226, alt ? '#1f9d8f' : '#d94f3d');                   // flag 215,232
  // jetty + boat (difference: boat flag / lantern)
  rect(c, 268, 392, 128, 9, '#8a5a33');
  for (let x = 282; x < 396; x += 36) rect(c, x, 401, 8, 26, '#6e4525');
  poly(c, [[404, 408], [496, 408], [476, 434], [422, 434]], '#b8523f');
  rect(c, 404, 408, 92, 7, '#8a3b2c');
  line(c, 450, 408, 450, 356, '#4a3220', 3.6);
  poly(c, [[455, 362], [455, 402], [486, 402]], '#fdf6e3');
  if (!alt) flag(c, 450, 336, '#ffd94d');                           // boat flag 463,342
  ell(c, 450, 444, 54, 8, 'rgba(255,255,255,.35)');
  // grassy point the deer stands on, jutting into the lake
  poly(c, [[0, 398], [148, 398], [196, 458], [150, PH], [0, PH]], '#5da865');
  poly(c, [[0, 398], [148, 398], [168, 428], [0, 428]], '#6fbf57');
  // deer at the water's edge (difference: antlers)
  ell(c, 96, 414, 26, 15, '#a9713d');
  line(c, 80, 424, 76, 452, '#8a5a33', 5); line(c, 92, 426, 90, 452, '#8a5a33', 5);
  line(c, 108, 426, 110, 452, '#8a5a33', 5); line(c, 118, 422, 124, 452, '#8a5a33', 5);
  poly(c, [[112, 406], [132, 380], [142, 386], [124, 414]], '#a9713d');
  ell(c, 142, 382, 12, 8, '#b9824a', -0.5);
  circ(c, 148, 378, 2.2, '#222'); circ(c, 152, 386, 3, '#5b3a24');
  poly(c, [[130, 374], [124, 360], [136, 368]], '#a9713d');
  if (!alt) { // antlers 140,356
    line(c, 138, 372, 132, 344, '#6e4525', 3.4); line(c, 134, 356, 122, 348, '#6e4525', 3);
    line(c, 133, 350, 138, 338, '#6e4525', 3);
    line(c, 146, 372, 148, 346, '#6e4525', 3.4); line(c, 148, 354, 160, 346, '#6e4525', 3);
  }
  circ(c, 70, 408, 6, '#fdf6e3');                                   // tail
  // shore flowers (difference: one colour) + stepping stones
  const fl = [[30, 470], [58, 480], [150, 474], [182, 484], [330, 472], [362, 482], [508, 474]];
  fl.forEach(([x, y], i) => flower(c, x, y, i === 4 ? (alt ? '#e86a92' : '#8a6ae8') : ['#ffd94d', '#fdf6e3', '#e86a92'][i % 3], 1));
  // flower 330,472
  ell(c, 240, 462, 22, 7, '#9db3c4'); ell(c, 286, 476, 18, 6, '#8aa5ba');
  if (!alt) { // duck with ducklings 210,430
    ell(c, 210, 430, 15, 9, '#fdf6e3'); circ(c, 223, 422, 7, '#fdf6e3');
    poly(c, [[229, 422], [238, 425], [229, 427]], '#ffb340'); circ(c, 225, 421, 1.6, '#222');
    ell(c, 184, 438, 9, 6, '#ffe27a'); circ(c, 191, 433, 4.6, '#ffe27a');
    ell(c, 162, 444, 9, 6, '#ffe27a'); circ(c, 169, 439, 4.6, '#ffe27a');
  }
}

export const LEVELS = [
  { name: 'Harbor Dawn', place: 'the lighthouse point', par: 90, draw: harbor, diffs: [
    { x: 472, y: 74, r: 44, label: 'the sun lost its rays' },
    { x: 330, y: 42, r: 40, label: 'a cloud drifted away' },
    { x: 386, y: 128, r: 30, label: 'a gull flew off' },
    { x: 97, y: 40, r: 30, label: 'the lighthouse flag changed colour' },
    { x: 84, y: 103, r: 30, label: 'the lamp went dark' },
    { x: 458, y: 245, r: 30, label: 'a harbour window lit up' },
    { x: 312, y: 312, r: 36, label: 'the sail lost its red stripe' },
    { x: 167, y: 417, r: 34, label: 'the star left the crate' },
    { x: 516, y: 438, r: 34, label: 'the buoy changed colour and stripes' },
  ] },
  { name: 'Orchard Cottage', place: 'the apple-tree lane', par: 105, draw: orchard, diffs: [
    { x: 74, y: 66, r: 44, label: 'the sun lost its rays' },
    { x: 348, y: 128, r: 38, label: 'the chimney stopped smoking' },
    { x: 168, y: 196, r: 40, label: 'the kite came down' },
    { x: 313, y: 209, r: 32, label: 'the roof patch vanished' },
    { x: 104, y: 244, r: 30, label: 'an apple was picked' },
    { x: 281, y: 303, r: 30, label: 'the door wreath is gone' },
    { x: 325, y: 287, r: 34, label: 'a cottage window lit up' },
    { x: 467, y: 382, r: 30, label: 'a fence picket is missing' },
    { x: 184, y: 426, r: 30, label: 'a tulip changed colour' },
    { x: 318, y: 448, r: 36, label: 'the cat wandered off' },
  ] },
  { name: 'Lantern Night Market', place: 'the old-town stalls', par: 120, draw: market, diffs: [
    { x: 486, y: 66, r: 40, label: 'the crescent moon flipped' },
    { x: 324, y: 138, r: 32, label: 'a string-light bulb went dark' },
    { x: 280, y: 172, r: 36, label: 'the banner emblem changed' },
    { x: 98, y: 318, r: 32, label: 'the purple plum is gone' },
    { x: 317, y: 352, r: 34, label: 'a jar left the shelf' },
    { x: 519, y: 314, r: 32, label: 'the toy-stall pennant vanished' },
    { x: 280, y: 248, r: 38, label: 'the middle lantern changed colour' },
    { x: 259, y: 420, r: 34, label: 'the snack pot stopped steaming' },
    { x: 404, y: 440, r: 42, label: 'the paper umbrella is gone' },
    { x: 150, y: 458, r: 36, label: 'the market cat slipped away' },
  ] },
  { name: 'Alpine Lake', place: 'the cabin shore', par: 120, draw: alpine, diffs: [
    { x: 316, y: 40, r: 40, label: 'a cloud drifted away' },
    { x: 300, y: 118, r: 46, label: 'the middle peak lost its snowcap' },
    { x: 215, y: 232, r: 32, label: 'the cabin flag changed colour' },
    { x: 248, y: 230, r: 36, label: 'the cabin chimney stopped smoking' },
    { x: 176, y: 321, r: 32, label: 'the cabin window went dark' },
    { x: 436, y: 300, r: 42, label: 'a tall pine is missing' },
    { x: 463, y: 342, r: 32, label: 'the boat flag vanished' },
    { x: 140, y: 356, r: 38, label: 'the deer lost its antlers' },
    { x: 210, y: 430, r: 44, label: 'the duck family swam away' },
    { x: 330, y: 472, r: 30, label: 'a shore flower changed colour' },
  ] },
];
