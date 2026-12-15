# spot-difference-20261215

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/aangerk/spot-difference-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/aangerk/spot-difference-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Mirror Meadow** — a spot-the-difference picture book. Two near-identical paintings sit
side by side; click a difference in *either* picture and both sides are ringed with a
green check while the big counter at the top ticks down. Four original hand-drawn
(canvas-painted, no image assets) scenes — Harbor Dawn, Orchard Cottage, Lantern Night
Market and Alpine Lake — hide 9–10 differences each: a lamp gone dark, a cat that
wandered off, a crescent moon flipped, a deer that lost its antlers. Every find is named
in a toast ("Found it — the middle lantern changed colour!"), streaks raise the score,
a wrong click costs 50 points and 5 seconds, and three sparkling hints per picture cost
75 each. Beat the par time for a bonus and earn up to three stars per picture; finish
all four for a book total. All sound is synthesised with WebAudio — no audio files, no
fonts, no network requests.

## Play it

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser. Controls: mouse click in either
picture, or arrow keys to move the magnifier ring and Enter/Space to mark (Tab swaps
sides); H hint, R restart, N next picture, M sound, 1–4 jump to a picture.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22) copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with `buildDossier` from the vendored `vendor/makefun-game.ts`.

Entered in the make.fun bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
