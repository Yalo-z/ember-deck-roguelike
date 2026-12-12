# Emberfall — The Ashen Stair

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Yalo-z/ember-deck-roguelike/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Yalo-z/ember-deck-roguelike/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete, original roguelike deckbuilder that runs from static files.
You are the Cinder Warden, climbing the Ashen Stair: twelve floors of
branching rooms — battles, elites, hearths, a pedlar, omens and caches —
then the Cinder Sovereign at the landing. Death ends the run; every
climb is seeded differently.

## How it plays

- **Combat:** 3 Energy per turn, draw 5 cards. Click a card, then click
  its target. Enemy intents are telegraphed in bubbles above each enemy,
  so Block is a plan, not a guess.
- **Kindle:** some cards bank Kindle; Detonate and Grand Detonation
  spend it all for burst damage, Ember Aegis turns it into Block.
- **Statuses:** Burn ticks every turn, Weak softens attacks, Vulnerable
  amplifies them. Powers (Furnace Hymn, Ashen Mantle) reshape a fight.
- **Deckbuilding:** 29 original cards, card rewards after every fight
  (skipping is a real choice), upgrades at hearths, a shop, events,
  and 8 relics from elites and the pedlar.
- **Controls:** mouse, plus keys 1–9 to select cards, arrow keys to
  cycle targets, Enter to confirm, E / Space to end the turn, D for
  your deck, H for help, Esc to cancel.

## Run it

Serve the `game/` folder with any static HTTP server and open
`index.html`, for example `npx serve game`. No network, no build step,
no external assets: every sprite, card and sound is drawn or
synthesized in code. Add `?seed=N` for a specific stair, or
`?shot=combat|map|reward|boss&seed=N` for deterministic showcase states.

`node main.ts` copies `game/` and `screenshots/` to `MAKEFUN_OUTPUT_DIR`
(or `/output`) and writes `dossier.json` via `vendor/makefun-game.ts`.

## Source layout

- `game/src/cards.js` — card definitions and reward rolls
- `game/src/enemies.js` — enemy stats, intent cycles, encounter tables
- `game/src/run-map.js` — seeded RNG and the branching map
- `game/src/combat-engine.js` — turns, energy, Kindle, statuses
- `game/src/run-flow.js` — rewards, relics, shop, hearths, events
- `game/src/render-art.js` / `render-sprites.js` / `render-screens.js`
  — canvas art, character sprites, screens and layout
- `game/src/input-controls.js`, `audio.js`, `game-main.js` — input,
  synthesized sound, boot and state machine
