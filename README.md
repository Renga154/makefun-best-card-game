[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Renga154/makefun-best-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Renga154/makefun-best-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

# EMBERDUEL

Out-read the Ashen Knight: play the card whose element devours his — every flame you burn is energy you cannot spend on the killing blow.

At the Ashen Pass, an armored duelist guards the road. Watch his gauntlet, read his habits, and commit one of five cards. The reveal is simultaneous. Every image is drawn with canvas paths, and every sound comes from a small Web Audio synthesizer.

## Rules

- One shared deck contains 36 unique cards: values 1–9 in EMBER, TIDE, THORN and STAR. Both duelists draw five cards and refill to five after every clash. When the draw pile empties, shuffle the discard pile back in: the ashes rekindle.
- Both begin with 24 Life and 6 Energy. Each subsequent round adds 3 Energy, capped at 10. If no card in a hand is affordable at round start, second wind raises that duelist's Energy to the cheapest card's cost.
- Values 1–3 cost 1 Energy; 4–6 cost 2; 7–9 cost 3. Gold dots on each card show its cost. Playing pays the cost immediately.
- EMBER scorches THORN; THORN entangles TIDE; TIDE drowns EMBER. The advantaged card adds 3 power. STAR is neutral against every suit and always adds 1 power from starlight.
- Power is value plus the applicable bonus. Higher power wins; the loser takes the difference as damage. Equal power costs both duelists 1 Life: a clash of sparks.
- A 9 is a BANNERLORD: win to heal 2 Life, up to 24. A 1 is a DAGGER: when it loses, the winner still takes 1 damage. A fallen duelist cannot heal back from zero.
- Zero Life ends the duel. If both fall during one clash, higher power wins; equal power is a player loss. The Knight keeps the pass.
- The Knight commits before your selection, favors cards that counter your past suits, and sometimes bluffs with a low card. His tell hints at the selected suit truthfully 65% of the time. A tell is evidence, not a promise.

## Play locally

Run `node serve.ts` with Node 22 or newer, then open `http://localhost:8080`. There is no build step, external font, image download or network dependency. `node tools/sim-test.mjs` runs the rules simulations and module parse checks.

Click or press Enter to start. Hover and click a card, or press 1–5 to play it. Left/Right moves keyboard focus; Enter or Space commits the focused card. P or Escape pauses/resumes. M toggles sound. R, Enter or click starts another duel from either ending. Sound starts after a user gesture.

## File map

| File | Responsibility |
| --- | --- |
| `game/index.html` | Responsive canvas shell and accessible status line |
| `game/src/config.js` | Suit palette, cycle, costs, rules, layout and timing |
| `game/src/random.js` | Seeded random stream |
| `game/src/cards.js` | Unique deck, shuffle, power and card descriptions |
| `game/src/opponent.js` | Habit-aware Knight and probabilistic tells |
| `game/src/duel.js` | Pure duel state, round transitions, resolution and events |
| `game/src/fx.js` | Sparks, drifting embers, damage numbers and impact shake |
| `game/src/render.js` | Vector suits, cards, table, hands and resources |
| `game/src/screens.js` | Title, pause, victory and defeat |
| `game/src/sound.js` | Gesture-unlocked synthesized effects and quiet pad |
| `game/src/input.js` | Pointer hit testing and keyboard controls |
| `game/src/shots.js` | Deterministic scenes using real clash resolution |
| `game/src/main.js` | Boot, screen flow and fixed-step animation loop |
| `tools/sim-test.mjs` | 200 complete duels, invariants, fixtures and parsing |
| `tools/render-test.mjs` | Recording-canvas boot, scene and input integration checks |
| `tools/browser-test.mjs` | Optional local Chromium captures and live-input checks |
| `tools/browser-domains.txt` | Empty WebGL domain policy for the local test browser |
| `main.ts` | Kit-compatible game and dossier packaging |
| `serve.ts` | Local static server |
| `shots.json` | Four coordinator capture recipes |

Capture `?shot=cover&seed=7`, `?shot=title&seed=7`, `?shot=win&seed=7` and `?shot=loss&seed=7`. Each paints twice before setting `window.__shotReady`. Capture the canvas at 1280×720. The supplied starter screenshots are intentionally retained for the coordinator to replace before submission.

The browser harness requires a locally runnable Chromium at `/opt/meta-chromium/chrome`; this build container denies a Chromium socket syscall, so actual browser captures were not verified here. The recording-canvas integration check runs with `node tools/render-test.mjs` and needs no browser.
