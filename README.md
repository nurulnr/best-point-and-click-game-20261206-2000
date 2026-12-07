# The Lantern Keeper's Attic

[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![make.fun rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/nurulnr/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![make.fun reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/nurulnr/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A small original point-and-click adventure. Dusk is settling over the rooftops,
the attic lantern has gone dark, and Mara the Keeper needs a hand: find the brass
key where the floor creaks, open the old oak drawer, and carry the beeswax candle
to the lantern so the attic glows warm again.

Mara remembers what you have done — talk to her after each discovery and her
advice changes. Click the portrait, the round window, the rug, the drawer, the
lantern, or Mara herself; Tab cycles the spots, Enter uses one, keys 1–6 jump
straight to a spot, and R restarts after the ending.

## Run it

Serve `game/` with any static server and open `index.html` in a desktop browser:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

No build step, no libraries, no network requests — plain Canvas 2D and the
Web Audio API for a few soft chimes. The entry program `main.ts` (Node 22)
copies `game/` and `screenshots/` to `/output` and writes `dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `game/index.html` — the page; `game/src/` holds one module per job:
  `config.js` (stage, hotspots, story text), `state.js` (inventory, flags,
  what a click does), `painter.js` (every pixel of the attic), `input.js`
  (mouse and keyboard), `shots.js` (staged screenshot scenes and the
  self-test), `main.js` (boot and render loop), `rng.js` (seeded dust motes).
- `screenshots/` — real renders of the game's own code in headless Chrome.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

MIT licensed. Built for the [make.fun bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).
