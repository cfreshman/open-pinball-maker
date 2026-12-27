# Cartridge API 1

Read `assets/reference/source/cartridge/index.ts` in the reference. You own the contents of `project/cartridge/`. Write source there and tests under `project/test/`. The room imports a trusted ES module. It calls the default factory once per seat, including repeated IDs. The JS module itself is cached.

## Files and build

`index.ts` exports a default zero-argument factory. Keep `credits.html` and `assets/` beside it. Bundle local modules freely. The one runtime import outside this folder is `@kit`, resolved by the builder to the shared SDK. Type-only references to the shared host disappear at build time. Reference your own assets via `new URL('./assets/print.png', import.meta.url).href`. No root-relative paths, external scripts, CDN dependencies, extra WebGL renderers or input listeners. Never treat untrusted cartridges as inert data. They execute JavaScript with the host page's privileges.

Run these in the private project.

```sh
npm ci
npm run engine
npm run cartridge
npm test
npm run serve
```

The engine build creates the shared room under `dist/engine/`. The cartridge build writes `dist/cartridges/main/` with an API manifest, module digest, JS, credits and assets. The digest checks file consistency and does not authenticate the publisher. Packaging rebuilds from scratch. For a local integration check a maintainer can run `node build.mjs cartridge path/to/cartridge sample` then `node configure.mjs main sample`. To check seat isolation with just your own creation use `node configure.mjs main main` and reload. Restore `node configure.mjs main` before delivery. The owner manages any shared lineup.

## Return value of the factory

| Key | Contract |
| --- | --- |
| `api`, `id`, `title` | Numeric 1, a stable lowercase ASCII slug using letters, digits, hyphens or underscores starting with a letter or digit, and the exact display name. |
| `trim`, `coat` | Numeric RGB colors for cabinet finishes. |
| `art`, `credits`, `creditLine` | Local URLs for the flat print and credits page plus a concise on-machine art credit. Optional `byline` and `dataCredit` customize the credit panel. Keep all notices on the full page. From there use `../../source.zip` and `../../license.txt`. |
| `table` | The table module. Supply its actual geometry, color strings, ID and playfield properties. See below. |
| `launchY`, `pullTravel` | Resting ball center Y and positive spring travel, both in board units. The host serves on the common shooter X. Align the chute and spring to the numerical simulation. |
| `createRules()` | Return a fresh rules instance on every call. |
| `advanceBall(machine, ball)` | Advance one ball for one fixed 1 ms step. Own playfield contacts, transports, triggers, acceleration, rebound, rolling, holds, releases, and marking a real drain. |
| `build(h)` | Construct physical hardware in the host scene. Register dynamic updates once per seat. |
| `paint(ctx, image, physical)` | Paint the lit-independent playfield print using the provided 2D context in table coordinates. Handle an image that is still loading. |
| `paintFallback(canvas, image)` | Return a draw function receiving the current machine. Preserve play with the same simulation if WebGL initialization fails. |
| `marquee(ctx, frame)` | Draw a title-specific animated panel. The shared display owns the credit prompt and score clocks. |
| `voice(event, gain, time)` | Optional mapping to an array of [cue, gain] pairs on the shared mixer. Return undefined for the normal effect. Use `machine.emit` on the simulation clock for timed mechanical responses. See `engine/media.ts` for the bank. |

## The table module

For new builds, start with [the lower-field templates](lower-field.md). Export the selected `lowerField` from the table module. Its origin translates the whole mechanism while the shooter stays fixed. Use the shared lower solver and hardware instead of copying the example’s legacy lower-lane solver. The host passes upper play back to the cartridge.

Export the shared constants from `@kit` as the reference does. Inspect `engine/table.ts` for destructuring, `engine/geometry.ts` for the Design type and `cartridge/table.ts` for an example. The origin is near the upper left of the deck. X points right, Y toward the player and Z up. Width is 960, deck height 1660, center X 480, rear extension 144, ball radius 18, bats at Y 1497. The host owns the shooter and front trough. Build everything between them to your own design.

- Provide `board` and its `slug, name, index, hue, alt, shell, deep, trim, routes`. Match `slug` and `name` to the factory. Board palette fields are CSS colors.
- Provide `pivot, arm, heel, tip, rest, stroke` for the main flippers. Angles use degrees. Provide `aux` with x, y, length, and side, using length zero if absent. Inspect the renderer and sweep together if changing dimensions.
- Provide `bumpers, rollovers, tracks, posts, rubbers, banks, feedY, feeds, segments`. Empty collections are valid for absent mechanisms. The table's field code must actually resolve contacts against its geometry. A list of points will never create collisions by itself.

## Simulation and feedback

The host drives the bats, calls `rules.tick(m)`, invokes the cartridge solver on each ball, sweeps the moving flippers, handles a pair of colliding balls and accounts for drains, saves and extra balls. Review the precise order in `engine/machine.ts`. Skip unlaunched balls. Velocity is in board units per 10 ms. Use `DT` for motion. The reference field performs its own unit transforms for its numerical dataset. Do not apply those transforms to your own board coordinates. Use swept tests, finite clearances, layer masks and contact de-duplication. Set `ball.mode='gone'` only on a real loss. Keep playable balls on `deck` for flipper contact. Prove the return to ordinary play after every hold.

Rules provide `tick(m), deploy(m), endBall(), hint(m), description(m)`, numeric `extraBalls, comboEnd, stage`, and optionally `rotateLanes(direction)`. Supply `top(m,index)` if using the host top-lane handler. Use the machine's `add`, `flash`, `notify`, and `emit` for effects. Keep a single source of truth for armed, hit, completed and reset states. The optional `Progression` helper accepts a program, rank ladder, selector and acceptance switches, grouped tasks and awards. Supply your own `prompts`. Empty `reserveMs` disables the reserve timer. If your logic differs, implement it inside the cartridge. The pause page reads `rules.course` when present, otherwise `rules.description(m)`.

The scene provides `h.fixed` for batched static meshes, `h.scene` for moving parts, material and geometry helpers, and `h.light(x,y,z,r,color,condition,ring)` for up to 192 shared bulb instances. Custom geometry can use additional lights. Use `h.liveLamps.push((m,t)=>{…})` for dynamic changes and mark affected normalized screen regions with `h.dirty(x,y,w,h)`. Review the active camera, shadows, animated parts and unlit visibility. The `THREE` namespace, geometry helpers and progression code come from `@kit`. All mutable resources belong to a seat or a game instance.

Use the built-in headless model from `test/agency-model.mjs` for deterministic physical tests. Use the real browser for touch, sound, motion, camera, score, game over and accessibility checks. Preserve the QA evidence separately. Never publish a test fixture in place of actual play.
