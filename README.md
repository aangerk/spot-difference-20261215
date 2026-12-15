# Twinlight Atelier

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/aangerk/spot-difference-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/aangerk/spot-difference-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

An original spot-the-difference game. Six pairs of pictures hang in the
Twinlight Atelier, and one of each pair has been quietly repainted: a sun
turns pale, a window goes dark, the cat slips away. Click every spot where
the twin differs from the original — on either picture — before the light
runs out. Found differences are ringed on both pictures, named in the ledger
below, and counted down in the big remaining counter.

See the bounty: https://make.fun/bounty/best-spot-the-difference-game-20261215-0400

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts` and open
http://localhost:8080). No network request, no build step.

- **Mouse:** move over either picture — a ring cursor mirrors at the same
  spot on both, so your eyes can compare without darting — and click to mark
  a difference. Correct marks ring both pictures with a burst of sparks;
  wrong clicks flash a red ✗, cost 40 points and shave 5 seconds off.
- **Keyboard:** arrow keys move the ring (Shift for fine steps), **Enter**
  marks, **H** hint, **P** pause, **M** mute, **R** restart, **1–6** choose
  an unlocked pair, **Esc** back to the gallery.
- **Hints:** three per pair. A hint pulses a dashed ring around a hiding
  difference and names its quadrant ("look up high, on the left"), for
  −75 points.
- **Score:** 100 per find plus a streak bonus that grows with consecutive
  finds; leftover time converts to bonus points. Finish fast and clean for
  three stars; stars and unlocks persist between visits.

## The six pairs

1. **The Glass Conservatory** (7) — dawn among the orchids.
2. **Harbour Market Morning** (8) — sails, crates and gulls.
3. **The Night Observatory** (9) — brass, glass and starlight.
4. **Alpine Tea House** (9) — snow, steam and pine smoke.
5. **Desert Caravan Camp** (10) — dunes at golden hour.
6. **The Moonlit Library** (10) — the final pair of pictures.

Differences are semantic, not pixel noise: colours change, lamps go out, a
telescope tilts, a snowman loses its scarf, a globe turns, a clock's hands
move — each one is a thing a painter would actually repaint, and each found
one is named in the ledger ("the cat slips away").

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the kit's library.
- `game/index.html` — the page; `game/src/` holds the game, one job per file:
  - `config.js` — the six pairs: palettes and every difference (key,
    position, tolerance, ledger label) plus scoring constants.
  - `scenes.js` — the painter: every picture drawn in code on canvas
    (conservatory glass, harbour sails, observatory dome, chalet, tents and
    camel, library shelves); the twin is the same painting with the level's
    difference keys flipped.
  - `world.js` — the rules, DOM-free: clicks, streaks, hints, timer,
    stars, unlocks.
  - `render.js` — header pills, the twin framed pictures with markers, the
    remaining counter and pips, buttons, title/complete/failed/help screens.
  - `audio.js` — WebAudio-synthesized sounds (found chimes climb in pitch
    with your streak); no audio files.
  - `main.js` — boot, mouse/keyboard input, particles, and the screenshot
    scenes (`?shot=cover|title|play|end`) staged through the real click path.
- `screenshots/` — four real renders of the game's own code: the Night
  Observatory mid-hunt (4 ringed, 5 still hiding, hint pulsing, counter
  showing), the title gallery, the Conservatory in play, and a completed
  Harbour pair with three stars.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `serve.ts` — a tiny static server for local play.

## Art & sound

All art is drawn in code on canvas and every sound is synthesized with
WebAudio. No external images, fonts, or audio files; the game says so on its
title screen.

## Tests

Verified locally: headless runs of the real rules complete all six pairs
through the click path (scores 1525–2545, campaign screen after the
library), wrong clicks/hints/already-found/timeout behave as specified, and
no two differences overlap within click tolerance. `main.ts` writes a
byte-identical `dossier.json` on back-to-back runs (see STATUS.md).

## License

MIT — see `LICENSE`. Copyright (c) 2026 aangerk.
