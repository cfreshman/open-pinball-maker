# Seven adversarial self-reviews

The builder reviews its own work during the run. The author of the skill and the maker should never need to notice a bare map, supply the missing design, tune a return or complete a test. Keep design and repair with the builder. Run the required independent Codex map comparison yourself. The image tool is a separate choice for the maker.

**Try to reject the work.** First inspect the real evidence with the title, concept painting, score and favorable test totals set aside. Name the strongest observable objection. Run a test that could establish it. Compare its result directly with Deep Space under the same conditions. If the objection holds, repair the cause and retest. A plausible explanation or a promise about later art cannot overcome a visible weakness. When uncertain, investigate. Treat missing evidence as unfinished work.

Read [the production contracts](production.md) before coding. Store game logic, artwork and assembly builders in the appropriate source areas so later checks can identify what changed.

## The procedure

From the prepared assignment root run the following at the start of each checkpoint.

```sh
node scripts/review.mjs next
```

This prints the active questions and creates `reviews/draft.json` if absent. Open the indicated reference AND your own evidence. Inspect the images yourself. The form records observations, counterexamples, decisions and relative file paths. Write a concise review understandable by another designer. Keep private reasoning, conversation text, identifying paths and credentials out.

- Set `verdict` to `rework` when the work fails. State the strongest objection, direct comparison and corrective action, including the specific shot or region. Attach the failing evidence. For a map rejection the `barePlan` path is required. Use a new file name for the correction. Submit before fixing the work so the failed case remains visible.
- Set `verdict` to `pass` only after investigating every listed blocker. A blocker flag asks whether the defect is present. Mark it false only after ruling it out. Give distinct concrete observations for each finding, counterevidence that answers the strongest objection, the action taken and the result of the retest. List blocking issues under `unresolved`. Passing requires that list to be empty. A known, nonblocking limitation belongs in the release notes.
- Evidence paths are relative to the assignment, under `design/`, `rules/` or `evidence/`. Use forward slashes. Freeze the evidence for each pass so later changes cannot silently replace it. Put the requested title's artwork and tests in this assignment only.

```sh
node scripts/review.mjs submit
node scripts/review.mjs status
```

A rework verdict stays on the same step. Run `next` again after the correction. The tool preserves earlier decisions. If later play exposes a structural defect, use `node scripts/review.mjs reopen map "reason for reopening"` or name the earliest affected stage. This resets the later passes. After any cartridge edit following release review, reopen at least `release`. The package command verifies the sequence, evidence and reviewed cartridge and includes the review reports.

The journal checks records. It cannot see a bad design. Inspect the evidence and make a judgment even when every automated check is green. Do not backfill reviews at packaging time. If a host issue prevents a fair trial, preserve the failure, explain the missing capability and continue independent work. Do not silently change the shared cabinet.

## 1 · Ideation and the first generated machine

Follow [ideation](ideation.md) first. Compare possible player actions and choose a lower assembly. Generate the first visual idea on top of the correct 3D render. Identify the strongest idea to keep and one physically suspect assumption to challenge. Do not turn an image into collision geometry by tracing its outlines.

## 2 · Map, before implementing a favorite

### Independent map decision

When your own judgment is yes, finish the map draft with its evidence and a provisional pass. Run `node scripts/review.mjs independent` before submitting. This step requires Playwright with Chromium and an authenticated Codex CLI on PATH with image input, structured output, ephemeral and read-only support. It sends only two 960 × 1804 plan images and the fixed question in `scripts/independent-map.mjs` for a model review. It may consume model usage. Stay within the maker’s authorization for these calls and inputs. If access, consent or budget is missing, keep the review open and explain what is needed. Never substitute another provider or approve your own map alone.

Each distinct candidate gets a fresh session. The reviewer sees Deep Space first, then the selected bare plan at the same ball scale. Include a readable symbol key on each proposal for heights, physical contacts, transfers, flippers and sensors. The reviewer receives a separate key for Deep Space. Keep art, slogans, arguments for approval, the builder’s verdict and previous feedback out of the drawings. Include the physical evidence needed to read the routes. The reviewer must independently support both design quality and playable density. Read its strongest contrary evidence. Even a yes on both cannot excuse a physical defect.

Either no records rework. Preserve the failure, inspect the actual geometry, change what the player can do, redraw the plan and comparison, and repeat both reviews. Never request a new vote on unchanged geometry or decorate a plan to change its score. Identical inputs reuse their previous result. A double yes permits `node scripts/review.mjs submit`. A later change to the layout invalidates the decision. Reopen map and repeat. Play the table to check what a drawing cannot establish. There is no round limit.

`reviews/independent/` holds the actual question, compared PNGs, verdict, objections and input hashes. The journal verifies their consistency during submission and packaging. It cannot prove that local files were written honestly or that the reviewer is correct. Status, verification and packaging never call a model.

For a running assignment prepared with an earlier skill, run `node /absolute/path/to/updated-skill/scripts/check-map.mjs design/proposal.svg` from its root with the actual selected plan path. This uses the identical review and preserves the old journal. Exit 2 means rework. Treat any execution failure as unresolved. Repeat the check after every map revision. The old journal has no automated enforcement, so verify the final plan against its independent receipt.

Compare the two bare maps at the same physical scale. Ask yourself honestly, **“Is this map as well designed and as dense in playable opportunities as Deep Space?”** Record your own yes or no as `matchesDeepSpace` in the map review. Base the comparison on actual access from both hands, consequential choices, route intersections, elevation, risk and follow-up play. Identify the most convincing counterexample on each board. When either quality or useful density falls short, answer no. A no records rework even if you initially selected pass. Preserve the failure, change the layout, redraw the comparison, then ask the whole question again. Keep iterating until you can support yes with observed evidence. If actual play overturns that decision later, reopen map and repeat. Never turn a missing piece of evidence into a yes to advance. The builder answers this question, without asking the maker or a coordinator for signoff.

Start with competing physical plans. Read [lower-field design rules](lower-field.md): reuse the exact lower flippers and slings, but derive return boundaries and inlets independently for each map. The reference's extra intake is not a default. Reject any rail or extra lane that cannot trace back to its actual upstream mechanism and endpoint. Show real dimensions, reachable ball-center routes, switches, rollover mouths, upper and lower collision surfaces, one-way gates, drops, catches, exits, misses, inlanes and drains. Draw the opening and return routes. Mark every non-obvious height transition. Use no background art, ornamental props or decorative lamps. Include a rejected alternative with genuinely different flow. A mirror or relocation of the same scoop is the same idea.

Open the [reference board](../assets/engineering/board.svg) and the [annotated physical map](../assets/engineering/physical-map.png). Put the same-size bare plans next to each other. The reference board uses a 36-unit ball and a deck from X 0–960 and Y −144–1660. The grid is three ball diameters. Blue shows elevated geometry, orange shows targets and bumpers, green shows crossings, and pink includes rule-dependent sinks and fields. Some outlines are collision data for conditional devices. Confirm them against the switch ledger.

```sh
node scripts/plan-sheet.mjs design/proposal.svg design/alternative.svg design/comparison.svg
```

Each input is a full-board SVG with `viewBox="0 -144 960 1804"` or a PNG at the matching ratio. Inspect the resulting sheet at full resolution. Use the generated sheet for the evidence slot so the source diagrams can be checked. Keep annotations outside the actual ball space. Save a separate route ledger linking physical action to consequence.

### Edit the generated picture before turning it into a map

Treat the study as a source of physical ideas. Discard generated labels, pseudo-text, random numbers, fake buttons, decorative arrows, meaningless lights and any implied rules. Never infer a game objective from a caption. Name a switch, action or state independently in the rules first. Add a short player-facing legend only when that specific action needs it. Keep any title or wording the maker explicitly required. Reject disconnected rails, false holes, impossible supports, obstructed gates, implausible scale and any other picture detail that cannot work in a manufactured machine. A shape earns a place by what a ball can do there.

**Match Deep Space’s playable density even when the study is sparse.** Compare unprinted layouts at identical ball scale across the rear, both flanks, central aiming area and lower approaches. Trace the same actions in each. How many distinct things are worth aiming at from each hand? What changes when you reach them? What can you do on the return, a weak shot, a miss or a second visit? Compare accessible mechanisms, meaningful switches, branching routes, captures, layered crossings and recoveries together. A repeated bank, bonus multiplier or decorative post cannot stand in for missing play.

If a region is thin, redesign the geometry. Reclaim space under a bridge, split a passive return into distinct playable opportunities, develop a reachable side assembly, or rearrange the landing so it feeds another decision. Pick the solution that belongs to this table. Protect full ball clearance, sight lines, the standard lower assembly and the circular illustration's open aiming fan. Keep the center quiet while enriching its surroundings. A strong visual theme never excuses a thin route network. Rework the map until the comparison holds, then verify the extra opportunities with physical feeds and normal play. No numerical quota determines parity.

**Walk the board from the player's perspective.**

1. Trace a weak launch, a normal launch and a hard launch with no input. Mark the first meaningful interaction and everything each route misses. Try to skirt the entire game along a perimeter wall.
2. Work around the back, both flanks, middle third and lower returns. For each region name what can actually happen, how to enter, whether it changes the next shot and what happens when a ball arrives at the wrong speed. Mark routes behind and beneath other objects separately.
3. Trace an intentional attack from each bat. Follow both the made shot and a near miss until the next decision. Look for routes that intersect or feed other mechanisms, changes of level or direction, delayed openings, moving targets, difficult saves and opportunities for control. Choose mechanisms that fit the theme.
4. Find the largest space that contains no interaction. Measure it in ball diameters. Some space is valuable for aiming and catching. Prove what it enables. Remove the intended art and count only meaningful physical differences. Could an unrelated illustration replace the theme without changing play?
5. Compare the strongest alternative with the selected plan, region by region, against Deep Space. Identify a concrete reason the winner is worth learning. A reference flaw is a warning to improve, never a target to copy.

**Reject** an ordinary launch that repeatedly races around the rim and feeds a bat without bringing the upper field into play. Reject a broad empty central or side region justified only by future illustration. Reject a solitary featured shot with passive borders and interchangeable banks when it leaves the rest of the playfield inert. Reject a plan that makes the ball look busy without giving the player distinct opportunities. Redesign the route network. Extra pegs, score multipliers, lamps, or random scattering cannot rescue the same failed plan.

## 3 · Whitewood, before production artwork

Build a fully playable neutral board with every functional collision piece. Use the actual 393 × 793 camera at 3×. Challenge the approved schematic with real balls. Inspect the normal picture, then suppress the print and inspect again.

```sh
cd project
npm ci
npm run build
cd ..
node scripts/compare.mjs project/dist evidence/first-layout
```

With Playwright and Chromium available as described in the field guide, the comparison tool runs both built cartridges locally with the same camera. It writes paired bare and printed SVG views plus full, half and light plunge paths and a JSON record. It draws a ball path every 16 ms up to the first downward approach at Y 1380, a return to the shooter, a drain or 15 seconds. Each color fixes the simulation's random draw at a different value. Coincident lines overlap. Dots are effect cues and may represent several different physical events. The plots cannot replace a contact ledger. The neutral render removes the flat print and retains modeled hardware and lamps.

Use more strengths, real starts, multiple seeds, different approach speeds and both flippers. Use the headless simulator for further experiments. The actual browser comparison is required. If tooling is unavailable, restore it before passing. Do not claim a visual review if you cannot inspect the screen.

Run the headless diagnostic from the assignment root after building:

```sh
node scripts/play-trace.mjs --targets design/shot-targets.json --out evidence/whitewood-trace.json
```

It records ordinary seeded credits using real spring and delayed flipper controls, actual powered `cadetImpact` contacts, and subsequent returns; its separate timing sweeps reconstruct observed feeds in fresh Machines, with adjacent timing offsets and lateral perturbations. See [play traces](play-traces.md) for mapping destinations and reproducing a miss. Inspect the adjacent generated `-timing.svg` in both elapsed-time and visible ball-position panels against the [Space Cadet timing chart](../assets/engineering/timing-windows.png), compare contiguous practical windows at similar normalized feed speeds, and account for every required target (including unproved and unreachable shots). Attach trace and chart to the whitewood review, repeat after substantive rules changes for the rules review, and explain actual choices and limitations. Never count a reconstructed feed as a successful ordinary credit.

Look for plateaus in the launch response, repeated empty orbits, dead-end channels and weak shots that fail to roll back. A consistently controlled skill shot is valuable when the player can also choose a meaningfully different result. A noisy bounce through a bare area is still bare. Show contiguous timing ranges and useful returns under modest input error. Test the actual failed feed after each repair. Reopen the map if the lived routes are materially simpler than the diagram.

## 4 · Rules and feedback, before finishing the presentation

Make a serious attempt to trivialize the game. Use the safest shot repeatedly, ignore instructions, shoot a neighboring switch and let automatic feeds play without intervention. Compare two controlled replays from the same attainable situation and identify a consequence each leaves for a later shot. A different point total by itself is weak evidence. Compare goals offered versus attempted versus actually reached during ordinary credits. State the strategy, where it stalled and which late branches remain fixture-only. Inspect a real objective in the player view and follow its visual cue to the intended physical entrance.

Reject a disposable sequence of renamed errands, a system with no meaningful choice, or goals carried by accidental repeated contacts. Reopen the physical design if the logic needs opportunities that the board cannot offer. Finish the map, whitewood and rules reviews before production image generation. Immediately before the production concept calls run `node scripts/review.mjs before-art`. It checks the preceding verdicts and the recorded tool choice without running a generator. If the tool is unavailable, stop image work and ask the maker. A complete release requires generated artwork. The maker's tool choice can be recorded earlier.

## 5 · Concept, before production modeling

Use the [working blockout](../assets/process/03-real-player-blockout.png), [direction study](../assets/process/04-art-directions.png), [selected treatment](../assets/process/05-selected-direction.png) and [print](../assets/process/06-print-only.png) as examples of the sequence. Build the equivalents for this title from its own working table. Require photorealistic manufactured hardware with believable joints, supports and paths. Use one identical approved neutral player image and common physical brief in multiple independent generations. The brief must cover every named assembly, the reachable shot, the motion and the return. Ask for believable finished constructions that exploit this geometry. Vary the artistic composition, silhouette, materials and spatial hierarchy. Changing color alone fails.

Reject any direction that disguises passive space or promises a path the working model cannot deliver. Compare alternatives at player size before selection. Revise as required. Only then generate a separate flat print without baked hardware, lamps, cast shadows or perspective. Project it on the working board and verify the central circular image, quiet aiming space, sparse labels and registration under small hardware. Keep the central illustration flat and centered on the midpoint of the two actual flipper pivots, exactly 363.78 board units above them. That means Y 1133.22 with X 480, 442.2 or 404.4 for extra-left, ordinary-only or extra-right respectively. Use the template’s illustration field. The starting render shows an R206 reference guide. The lights, number of inserts, their positions and logic are yours to design. Never impose the example’s lamp pattern. Inspect the print with the working pieces hidden and restored. Preserve actual render provenance, matching inputs and a complete inventory in the [production records](production.md). If the provider cannot deliver, pause the art step and ask. Never pass with missing artwork.

## 6 · Craft, after the real machine is assembled

Follow [the assembly studio workflow](studio.md) on every major ID, including small gameplay-critical gates, catches, lamps, secondary targets and return hardware. Judge an isolated front, side and oblique rendering before returning to the player close-up and whole machine. Compare before and after at identical size. Check a stationary ball and real contact and motion, with print and lighting both enabled and disabled. Reject a model if the structure only reads from one angle, its mount floats, or the camera loses the ball or necessary cue. Judge composition and hardware together at each revision.

Place an after-credit view, the powered board with the print hidden, and the finished player view beside their reference counterparts. Inspect at true size, zoom into the weakest working assembly, and watch the ball cross it. Compare light hierarchy, silhouette, physical articulation, readable depth, transitions, manufacture and how the ball stands out. Inspect the least developed corner as carefully as the centerpiece. Compare the final machine with the strongest concept. Call out where a promising model became a painted symbol.

Reject a great poster surrounded by generic rails, empty expanses masked by a logo, miniature props with no physical story, cues pointing at the wrong entrance or a ball lost in highlights. Fix the model, route or materials responsible. Preserve both the before and after evidence.

## 7 · Release, with the sales pitch removed

Build the exact candidate in a clean folder. Play a full credit and replay with ordinary input. Try both controls at once, missed plunges, cancellation, pause, sound, lost focus, changing seats and late-game recovery. Inspect desktop and phone, with both OS motion settings. Compare the weakest stretch of ordinary play and the weakest visual area directly with Deep Space. Ask whether an unfamiliar player has a good reason to launch again. A demo, successful fixture, large test suite or polished concept is insufficient evidence.

Capture the final private build with `node scripts/check-view.mjs project/dist evidence/final` (choose a new directory on each retest). Inspect its actual phone and desktop PNGs and use those paths plus `capture.json` as the captureReceipt. The receipt binds both image hashes, the reviewed cartridge source and the complete served runtime; packaging independently rebuilds and verifies those bytes.

Record a candid verdict. The package tool will refuse an unfinished sequence. After packaging, open the actual archive, retest the entry and check the cartridge against the standalone payload. If anything changed, reopen the affected checkpoint.

### Independent review of the finished 3D player view

Run `node scripts/check-player.mjs evidence/final` on the fresh directory created by `check-view.mjs` before submitting a release pass. This sends two actual ready-to-launch WebGL phone captures to a new read-only Codex CLI session. Check authorization for model use and the two images. Use the same 393 × 793 CSS viewport, device scale 3, normal player framing and credit state for both boards. The supplied Deep Space reference is `assets/player/ready-3x.png`. The other image must be the candidate’s original `phone.png`. Keep concept art, work notes, builder arguments, old verdicts and synthetic studio views out of this comparison.

Read the independent evidence and contrary observations. On a no (exit 2), preserve the receipt, reopen the affected stage, improve the actual game, replay, capture again in a new directory and repeat. A failed call leaves the check open. Never seek another vote on an unchanged scene. Continue until both the independent comparison and your own critical review support a pass. This phone check cannot establish physics, motion quality, desktop behavior or game feel. Test them in the game. The package verifies the player review against the chosen phone capture, source and compiled game without invoking a model. Include the comparison under `reviews/player/`.


When an obsolete asset remains in the build directory, preserve the old build outside the project and rebuild cleanly before capture. A previously approved source with the same compiled module may need a new capture if the packaged runtime changed. Exactly identical frames retain the original judgment and link to it. Changed frames require a fresh comparison. A prior rejection always requires a source revision.
