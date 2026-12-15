// Twinlight Atelier — game rules, kept free of canvas/DOM so they can be
// exercised headlessly. The renderer and input layer drive this state.
import { LEVELS, SCORE, HINTS_PER_LEVEL, WRONG_TIME_PENALTY } from './config.js';

export function newGame() {
  return {
    screen: 'title',          // title | play | complete | failed | campaign
    levelIndex: 0,
    unlocked: 1,              // levels 0..unlocked-1 are selectable
    stars: LEVELS.map(() => 0),
    totalScore: 0,
    found: new Set(),         // difference keys found this level
    hintsLeft: HINTS_PER_LEVEL,
    hintKey: null,            // key currently being hinted (renderer pulses it)
    hintUntil: 0,
    timeLeft: 0,
    score: 0,                 // this level
    streak: 0,
    bestStreak: 0,
    mistakes: 0,
    message: '',
    messageUntil: 0,
    lastWrong: null,          // {x,y,until} in scene coords, for the red X
    lastFound: null,          // {key,until} ring pop animation
    paused: false,
    help: false,
    elapsed: 0,
  };
}

export function startLevel(g, index, now = 0) {
  g.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  const L = LEVELS[g.levelIndex];
  g.screen = 'play';
  g.found = new Set();
  g.hintsLeft = HINTS_PER_LEVEL;
  g.hintKey = null;
  g.timeLeft = L.time;
  g.score = 0; g.streak = 0; g.bestStreak = 0; g.mistakes = 0;
  g.paused = false; g.help = false; g.elapsed = 0;
  g.lastWrong = null; g.lastFound = null;
  g.message = `${L.name} — find ${L.diffs.length} differences`;
  g.messageUntil = now + 3.2;
  return L;
}

export const remaining = (g) => LEVELS[g.levelIndex].diffs.length - g.found.size;

// Click at scene-normalised (x, y) on either picture. Returns an event
// string the caller turns into sound/particles: 'found' | 'wrong' | 'done'
// | 'already' | 'ignored'.
export function clickScene(g, x, y, now = 0) {
  if (g.screen !== 'play' || g.paused) return 'ignored';
  const L = LEVELS[g.levelIndex];
  let best = null, bestD = Infinity;
  for (const d of L.diffs) {
    const dist = Math.hypot((x - d.x) * 1.42, y - d.y); // scene is wider than tall
    if (dist < d.r && dist < bestD) { best = d; bestD = dist; }
  }
  if (best && g.found.has(best.key)) return 'already';
  if (best) {
    g.found.add(best.key);
    g.streak += 1;
    g.bestStreak = Math.max(g.bestStreak, g.streak);
    const gained = SCORE.find + SCORE.streakBonus * (g.streak - 1);
    g.score += gained;
    if (g.hintKey === best.key) g.hintKey = null;
    g.lastFound = { key: best.key, until: now + 0.9 };
    g.message = `Found: ${best.label}  +${gained}`;
    g.messageUntil = now + 2.4;
    if (remaining(g) === 0) { finishLevel(g, now); return 'done'; }
    return 'found';
  }
  g.streak = 0;
  g.mistakes += 1;
  g.score = Math.max(0, g.score + SCORE.wrong);
  g.timeLeft = Math.max(0, g.timeLeft - WRONG_TIME_PENALTY);
  g.lastWrong = { x, y, until: now + 0.8 };
  g.message = `Not a difference  ${SCORE.wrong} pts, −${WRONG_TIME_PENALTY}s`;
  g.messageUntil = now + 2.0;
  if (g.timeLeft <= 0) { g.screen = 'failed'; return 'failed'; }
  return 'wrong';
}

export function useHint(g, now = 0) {
  if (g.screen !== 'play' || g.paused || g.hintsLeft <= 0) return null;
  const L = LEVELS[g.levelIndex];
  const open = L.diffs.filter((d) => !g.found.has(d.key));
  if (!open.length) return null;
  // Hint the difference nearest the centre of the picture first — the one
  // players most often stare straight past.
  open.sort((a, b) => Math.hypot(a.x - 0.5, a.y - 0.5) - Math.hypot(b.x - 0.5, b.y - 0.5));
  const d = open[0];
  g.hintsLeft -= 1;
  g.score = Math.max(0, g.score + SCORE.hint);
  g.hintKey = d.key;
  g.hintUntil = now + 2.6;
  g.message = `Hint: look ${d.y < 0.4 ? 'up high' : d.y > 0.68 ? 'down low' : 'mid-picture'}, ` +
    `${d.x < 0.36 ? 'on the left' : d.x > 0.64 ? 'on the right' : 'in the middle'}  (${SCORE.hint} pts)`;
  g.messageUntil = now + 2.6;
  return d;
}

export function finishLevel(g, now = 0) {
  const bonus = Math.round(g.timeLeft) * SCORE.timeBonusPerSec;
  g.score += bonus;
  g.totalScore += g.score;
  const L = LEVELS[g.levelIndex];
  const frac = g.timeLeft / L.time;
  const stars = g.mistakes === 0 && frac > 0.35 ? 3 : frac > 0.15 && g.mistakes <= 3 ? 2 : 1;
  g.stars[g.levelIndex] = Math.max(g.stars[g.levelIndex], stars);
  g.unlocked = Math.max(g.unlocked, Math.min(LEVELS.length, g.levelIndex + 2));
  g.levelStars = stars;
  g.timeBonus = bonus;
  g.screen = g.levelIndex === LEVELS.length - 1 ? 'campaign' : 'complete';
  g.message = '';
  void now;
  return stars;
}

// Advance the clock. Returns 'timeout' once when time runs out.
export function tick(g, dt, now = 0) {
  if (g.screen !== 'play' || g.paused) return null;
  g.elapsed += dt;
  g.timeLeft -= dt;
  if (g.hintKey && now > g.hintUntil) g.hintKey = null;
  if (g.timeLeft <= 0) {
    g.timeLeft = 0;
    g.screen = 'failed';
    return 'timeout';
  }
  return null;
}
