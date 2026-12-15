# Lantern Row — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/0xtrava/lantern-row-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/0xtrava/lantern-row-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A cozy harbor night-market spot-the-difference game, built for
[make.fun](https://make.fun) — competition
`best-spot-the-difference-game-20261215-0400`.

Two near-identical pictures of the same lantern-lit market street sit side by
side. A handful of details quietly changed between them: a tea-shop sign that
now reads SEA, a lantern that turned teal, a cat whose tail went up, a moon
that filled in. Click a difference on **either** picture and it rings on both.

## Play

Open `game/index.html` in a desktop browser — static files only, no build
step, no network requests, no assets. Everything is drawn with canvas shapes
and the sounds are tiny WebAudio chimes.

- **3 levels, rising difficulty** — Harbor Dawn (7 differences), Night Market
  (8), Festival Finale (9), each with its own palette, weather of light and
  set of sneaky changes.
- **Lantern clock** — a countdown with time pressure you can feel; wrong
  clicks burn 8 seconds.
- **Hints** — a sonar pulse around one unfound spot, for 150 points.
- **Combos** — find differences in a row to multiply your score up to ×8.
- **Markers & counter** — found differences ring green with a check badge on
  both pictures; the HUD always shows how many remain, with progress dots.
- **Keyboard play** — arrow keys move a brass crosshair, Enter marks the
  spot, Tab swaps picture, H hint, P pause, R restart, 1–3 level, M sound.
- **Feel** — particle bursts, floating score popups, screen shake on a miss,
  star ratings and a time bonus on a clear.

## Layout

- `game/` — the playable game (`index.html`, `style.css`, `src/scene.js`,
  `src/game.js`). The scene painter uses a seeded generator so both pictures
  are identical except for the intended differences.
- `screenshots/` — real renders of the game in a browser.
- `main.ts` — Node 22 entrypoint that copies `game/` and `screenshots/` to
  the output directory and writes `dossier.json` via `vendor/makefun-game.ts`.
- `vendor/makefun-game.ts` — the make.fun kit library, unmodified.
- `shots.json` — the screenshot staging queries used to capture the shots.

## License

MIT — see `LICENSE`.
