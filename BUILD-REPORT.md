# EMBERDUEL build report

The entry is implemented in this directory as an original, offline 1280×720 canvas card battler. Both requested build passes are complete. No makefun submit, bundle or check command, and no git command, was run. All source writes and revisions used the patch/edit tool. No files outside the entry directory were intentionally written or edited.

## Implemented rules

There are 36 unique cards, values 1–9 across EMBER, TIDE, THORN and STAR, in one shared draw pile. Each side has a five-card hand, 24 Life and an opening 6 Energy. Subsequent rounds grant 3 Energy, capped at 10. Second wind raises an unaffordable hand's bank to its cheapest card. Values 1–3, 4–6 and 7–9 cost 1, 2 and 3 Energy respectively. The opening six is the first round's bank; income begins at round two.

EMBER beats THORN, THORN beats TIDE, and TIDE beats EMBER for +3 power. STAR is neutral and always adds 1. Both choices commit before the reveal; higher power deals the difference, while equal power deals 1 to both. Winning 9s heal 2, capped at 24; losing 1s deal 1 to the winner. Zero Life is terminal, including a dagger taking the winner down; healing cannot revive a fallen side. Simultaneous falls use higher power, with a true tie awarded to the Knight. Both hands refill after resolution and the discard reshuffles when needed. Cards stay unique through reshuffles.

The Knight commits without reading the current player choice. It scores affordable cards against prior player suits and bluffs low 22% of the time; each round's tell names its selected suit with 65% probability. Stats track rounds fought, greatest power difference, and the player's cards burned.

## Presentation and files

- `game/index.html`: responsive shell, local module entry and live status line.
- `game/src/config.js`: suit colors, cycle, rule numbers, cost table, layout and animation timing.
- `game/src/random.js`: seeded random stream.
- `game/src/cards.js`: deck, shuffle, naming, special descriptions, power and advantage banner.
- `game/src/opponent.js`: habit-aware selection, low bluffs and tell lines.
- `game/src/duel.js`: pure duel transitions, resources, specials, terminal resolution and events.
- `game/src/fx.js`: sparks, floating numbers, screen shake and rising embers.
- `game/src/render.js`: green felt, gold trim, vector suit icons, patterned backs, big cards, hands, bars, energy pips, round and focused-card details.
- `game/src/screens.js`: title, pause, win and loss screens, ending stats and restart prompts.
- `game/src/sound.js`: original oscillator effects, win/loss phrases and quiet ambient pad; gesture unlock and M mute.
- `game/src/input.js`: mouse hover/click with rotated hit testing; 1–5, arrows, Enter/Space, pause, mute and restart.
- `game/src/shots.js`: deterministic scenes staged through the real card and clash logic.
- `game/src/main.js`: fixed-step simulation, screen flow, slide/flip/impact timing, life-bar tween and double-painted shot readiness.
- `tools/sim-test.mjs`: 200-duel simulation and module parsing.
- `tools/render-test.mjs`: recording-canvas runtime/input integration.
- `tools/browser-test.mjs`, `tools/browser-domains.txt`: optional local Chromium verification harness and startup policy.
- `shots.json`: the four required capture names and queries.
- `README.md`: exact badge prefix, hook, full rules, launch instructions, controls and file map.
- `main.ts`: EMBERDUEL header and authored GAME_TITLE startup log; existing packaging and dossier-refusal block retained.
- `serve.ts`, `LICENSE`, `screenshots/`, `vendor/makefun-game.ts`: retained starter infrastructure/assets. Unused Block Dodger `game/src/world.js` was removed.

Pass 2 re-read and revised `render.js`, `duel.js` and `main.js`: opening resources, terminal input guard, actual healing amounts, reset result state, timed card travel before flip, quicker result hold, clearer tells, larger values, printed special effects, hand/banner separation, focused-card details, rising victory embers and quieter status updates.

## Smoke-test results

Pass 1 and final Pass 2: **200 / 200 duels ended with a winner**. Mean length **10.89 rounds**, range **4–18**; the mean meets the requested roughly 6–12-round target without changing the specified rules. Across these deterministic duels: **544 Bannerlord healing events, 381 dagger events, 40 discard reshuffles**.

Every clash checked Life in 0–24, Energy in 0–10, five-card refills, exactly 36 conserved cards and 36 unique IDs. Additional fixtures check opening energy, invalid/unaffordable input, second wind, elemental power, combined Bannerlord/Dagger resolution, double falls, true-tie loss, exact cover resources and all four staged screens. **All 12 game JavaScript modules passed ES-module parse checks.** The optional browser harness parses, and `main.ts` passes syntax checking after Node's standard TypeScript stripping (plain `node --check main.ts` does not strip its existing type-only imports).

`node tools/render-test.mjs` passed: actual main-module boot, four staged scene render paths, two-paint readiness, exact cover banner/powers, keyboard start, pointer play, arrows/Space play, frozen pause/resume, visible mute indicator, a complete live-input duel, ending and restart. This uses a recording Canvas API, not a browser or pixel renderer.

Vendor SHA-256 before and after: `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129` (unchanged). The static game occupies about 56 KiB on disk and has no external assets or imports.

## Screenshot scenes

| Capture | Query | Scene |
| --- | --- | --- |
| `1-cover.jpg` | `?shot=cover&seed=7` | Round 7, Life 16 vs 11, player Energy 6, both hands full, EMBER 8 vs THORN 6, power 11:6, EMBER SCORCHES THORN +3, frozen sparks and +5 floater |
| `2-title.jpg` | `?shot=title&seed=7` | Huge title, four suit cards, hook, controls and deterministic drifting embers |
| `3-win.jpg` | `?shot=win&seed=7` | Actual scripted victory, stats, restart prompt and rising ember flourish |
| `4-loss.jpg` | `?shot=loss&seed=7` | Actual scripted defeat, stats and restart prompt |

The director conserves cards while moving scripted draws into hand, plays six setup rounds and resolves the featured clashes through `playCard`/`resolveClash`. The cover explicitly fixtures the bank at nine before its three-Energy play to match the requested six-Energy snapshot. Neither ending directly assigns a winner. Scenes freeze and paint twice before `window.__shotReady = true`.

## Remaining coordinator work and limitations

The game implementation and required Node smoke tests are complete. **Actual browser rendering, pixel-level visual review and audible sound review remain unverified.** Chromium startup was attempted, but this container rejects a required socket shutdown syscall (`sandbox_host_linux.cc:41`, Operation not permitted), even in headless/no-sandbox mode. The optional browser harness therefore did not pass here; it is not included in the passed-test counts.

As requested, the starter images in `screenshots/` remain untouched. The coordinator must replace them with real captures of the four configured scenes, then perform their own bundle/check/submission workflow. No finished screenshot images are claimed by this build report.

## Targeted presentation fixes — 2026-12-18

- `game/src/shots.js`: finalized the cover damage floater as `−5` in `#ff9b70` at (865,289), matching the live hurt floater and fitting the original layout; `THE KNIGHT TAKES 5` supplies the meaning. Moved the cover burst to (640,260) and advanced it by 0.9 seconds, retaining sparks while clearing the score numerals. Live FX behavior is unchanged.
- `game/src/render.js`: added a gold, 14px result summary at (58,492): `BOTH SIDES TAKE 1`, `THE KNIGHT TAKES <difference>`, or `YOU TAKE <difference>`. The line is absent without a result; all other layout is unchanged.
- `tools/render-test.mjs`: updated the cover floater fixture to `−5`.

`node tools/sim-test.mjs` **passed**: 200/200 duels, mean 10.89 rounds (range 4–18), all fixtures and 12 module parse checks. `node tools/render-test.mjs` **passed**: four staged scenes and the complete recorded input/render flow. Additional recording/particle checks passed for all three summary branches, absence without a result, floater text/color/position, retained sparks and no particle rectangles over the seed-7 cover score numerals. These checks do not constitute a browser pixel review.

No rules, balance, AI or duel logic changed. `vendor/makefun-game.ts` remains byte-identical, with SHA-256 `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129` before and after. No git or makefun submit/bundle/check commands were run, and no files outside this entry directory were edited.

## v3

- The title shows EMBER > THORN > TIDE > EMBER for +3 and a separate neutral STAR for +1. Both hook lines moved down 3 pixels to clear the icons.
- The cover’s CLASH LOG shows the six setup rounds in order, with both suits and the result of each clash. All four fixtures record the same history. The title uses a separate seeded duel to preserve its opening state. Live duels have no log.
- Card backs now show a size-36 flame in the existing diamond frame. The initials were removed.

Rules, balance, AI and fixture outcomes are unchanged. The simulation (`node tools/sim-test.mjs`, 200 duels averaging 10.89 rounds) and recording Canvas test (`node tools/render-test.mjs`) passed in both passes. Additional geometry checks covered the title spacing, the card back, all six rows and clearance from the specials and focused card. Screenshots were left untouched.
