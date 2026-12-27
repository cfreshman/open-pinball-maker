# The Deep Space workbench

Paths here start at the folder containing `scripts/` and `assets/`. The example plays entirely on the computer. Use a local HTTP server so module URLs resolve.

```sh
node scripts/verify.mjs
node scripts/serve.mjs
```

Open the printed address. Watch a full attract cycle, then tap the cabinet, drag down on the spring and release. Flip with either side of the apron, the arrow keys or Shift. Try to hit the three orange targets near the raised deck, then take the orange ramp to accept the selected mission. Notice what the next flashing insert indicates. Compare a miss, a weak spillback, and a successful shot. Use pause to inspect progression and open credits.

## What to open and why

| Question | Evidence under `assets/` |
| --- | --- |
| What does the player actually see? | `player/phone-css.png`, `phone-3x.png`, `desktop.png` and `after-credit.png` capture the reference. Compare with the live build. |
| Can I tell where to aim? | Compare `player/mission-selection.png` and `green-objective.png` with `all-lamps-diagnostic.png`. The last one forces insert visibility. Use the paired lamp records under `engineering/`. |
| What does a mechanism look and sound like? | `player/greenhouse-detail.png`, `plunger-and-buttons.png`, `coin.wav` and `final-ball.wav`. Samples document the reference. The runtime builds its own short effects. |
| How did geometry turn into art? | `process/01-structure.png` through `06-print-only.png`. Compare the underlying structure to the manufactured hardware in play. Study the occlusion and rejected examples. Earlier concept drawings may contradict the finished mechanism. The archived prompt is historical evidence only. |
| How does it actually play? | `engineering/physical-map.png` and `timing-windows.png` have companion PDFs. Study `lane-outcomes.png`, `shot-tests.json`, `timing-sweep.json`, `approach-trials.json`, `raised-deck-trials.json` and `games.json`. Fixture and whole-game populations differ. |
| Which rule causes which light? | `reference/source/reference/MISSIONS.md`, `deep-space.json`, and `cadet-functional-geometry.json` link selection, mission stages, contacts, numerical geometry and lamp placement. Read `cartridge/flight-rules.ts` and `cartridge/signals.ts` alongside them. |
| What runs today? | `reference/play/` holds the playable example. `reference/source/` contains its editable, split source. Use these for current behavior. The physical evidence records benchmarks across the development of Deep Space. |

## Repeatable tests

Make a disposable copy of `assets/reference/source/` outside the read-only bundle. From that copy run `npm ci`, `npm test`, then `npm run serve`. Allow time for the physical sweep. A default build has one seat. Run `node configure.mjs main main` and reload to inspect independent instances, then `node configure.mjs main` to return. In a multi-seat build use bracket keys, a click on a neighboring cabinet, or a horizontal swipe on mobile. The moving camera on desktop and closer phone view share one simulation model.

| Test in `test/` | What it establishes |
| --- | --- |
| `native-ramp-narrow.mjs` | Thirty controlled approaches across two layer transitions. |
| `native-mission.mjs` | Thirty-six selector outcomes, seventeen mission definitions and twenty-nine stages. One persistent game receives eight separately seeded flipper feeds. |
| `native-table-windows.mjs` and `handoff-checks.mjs` | 2,886 side, speed and press combinations. 696 have a tracked first switch. The current progression trace is the full-run comparison. |
| `rules-audit.mjs`, `kick-return.mjs` | Twelve sets, repeat credit, safety and tilt, plus 100 returns per side with a separate check for failed assisted returns. |

Recreate the test method for your own playfield. Include a paired replay from the same ordinary starting position. Change the input, record which switch the ball reaches first and show what becomes available next. Report which goals an ordinary playthrough actually reaches and what you only proved with fixtures. Choose your own shots and expected outcomes. Preserve input traces. Tests of switches alone cannot prove a human can hit one. A replay of seeded feeds cannot establish how long normal games last.

## Independent critique

Use [the seven self-reviews](self-review.md) from [ideation](ideation.md) onward. After the workspace is ready, run `node scripts/review.mjs next`. The plan sheet tool compares equal-scale bare diagrams. The comparison tool captures the working candidate beside the example and projects measured launch paths. Follow the Playwright setup below for the automated capture, and add manual evidence from actual play. The builder must inspect it directly.

## A complete handoff

In a prepared assignment run `node scripts/workspace.mjs` once. The editable project contains the common host, a headless simulator, a contract check and one starter plunge test. It begins with no game art or logic in its cartridge. Put handmade tests in `project/test/*.test.mjs`. Add your own license and content details to `project/cartridge/credits.html` and build notes to `project/README.md`. Place your design, rules, test evidence and HANDOFF.md next to the project.

After seven passing self-reviews, use `python scripts/package.py` from the assignment root. It checks the shared files, rebuilds in a fresh directory using the locked npm dependencies, runs tests, creates `release/game/source.zip`, exports the same cartridge in `release/cartridge/` and `release/cartridge.zip`, and wraps the complete delivery in `release.zip`. For a later pass, use a new folder name such as `python scripts/package.py release-2`. Inspect the output yourself, including the source and credits links. This tool packages trusted inputs. Inspect files for personal material and third-party rights before sharing.

The kit contains code and artwork under different terms. See [Credits](credits.md).


## Browser setup and checks

With Playwright and its Chromium browser available in your test environment, run `node scripts/check-view.mjs` against the bundled reference or `node scripts/check-view.mjs release/game` against a packaged standalone build. Set `OPM_PLAYWRIGHT` to an absolute Playwright module directory and `OPM_CHROMIUM` to a Chromium executable when using an external installation. It checks the active playfield is visible and the whole cabinet fits before and after credit on phone and desktop, with motion preferences on and off, in 3D and with WebGL disabled. Still inspect the actual screenshots and play the game.
