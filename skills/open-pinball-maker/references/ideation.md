# From an idea to a playable map

The first image helps you imagine what could happen. You do not have to solve a complete table before you can see one. The two image inputs serve different purposes.

| When | Starting image | What the builder learns |
| --- | --- | --- |
| Before drawing a map | Actual WebGL cabinet with the chosen flippers, slings, shooter and returns. The upper field is open. | What world, physical toy, signature shot and route network could live here? |
| After map, whitewood and rules reviews | A fresh capture of the actual working 3D blockout in the same camera. | What should every real mechanism and surface look like while preserving play? |

## 1. Find an idea

Read the title and any maker direction. Imagine several interpretations and choose the one with the most interesting *physical action*. Start with something the player could tell a friend. What does a well-aimed ball change? What can the player decide next? Picture a manufactured toy that visibly responds. Decide where it might send a ball and why. Record this as a working hypothesis before drawing an upper map. It helps choose the cabinet base. Keep the builder’s imagined features and routes out of the early generator prompt. An atmosphere alone or a sequence of themed score awards is insufficient.

From the prepared assignment run `node scripts/workspace.mjs` once and then `node scripts/review.mjs next`. Fill the new `design/idea.json` fields. Use prose suitable for a production designer.

- **premise** describes the world and what happens in it.
- **playerAction** identifies an intentional shot and a decision the player can control.
- **mechanism** describes the physical structure and its visible movement.
- **consequence** explains the ball's next opportunity, risk and possible return.
- **choice** explains why one direction has more promise than the other interpretations.
- **template** chooses `ordinary-only`, `extra-left` or `extra-right`. Use [the lower-field guide](lower-field.md). Describe why the layout fits in **bottomReason**. Use **returnSource** for a genuine elevated supplier to the extra port. Leave that field empty for ordinary-only.
- **visualDirection** describes the intended construction, silhouette, scale, materials, focal hierarchy and atmosphere. Include how to distribute physical detail around an open aiming area. These are provisional notes. The generator should be free to invent a different solution.

Keep the central illustration flat and centered on the midpoint of the two actual flipper pivots, exactly 363.78 board units above them. That means Y 1133.22 with X 480, 442.2 or 404.4 for extra-left, ordinary-only or extra-right respectively. Use the template’s illustration field. The starting render shows an R206 reference guide. The lights, number of inserts, their positions and logic are yours to design. Never impose the example’s lamp pattern.

## 2. Make the first image

Ask which image generator the maker wants if no explicit project choice exists. After checking the tool, authorization and cost, record it with `node scripts/image-tool.mjs "chosen name" --available --authorized`. Run:

```sh
node scripts/review.mjs before-idea
```

The command selects the verified, theme-free 3D render for that arrangement and prepares an image-specific prompt in a fresh study folder. It fills the evidence paths in `reviews/draft.json`. Read that draft again before editing. The three base PNGs are real views taken by `scripts/build-bases.mjs` through the same WebGL scene, glass, player camera and 393 × 793, 3× viewport as the working game. Do not use an overhead drawing, a different machine or a previous painting as the image input. A separate top-down comparison comes later.

Use the generated prompt verbatim. With only a title it contains no extra direction. When the maker supplies a creative brief, pass just their creative directions in the optional UTF-8 file at preparation. Those words go into the first prompt unchanged. Never add builder ideas, proposed solutions, operational instructions or private conversation to the brief. Check the saved prompt against the original request before generating. Keep guided runs separate from title-only experiments. The detailed engineering brief belongs to the later production pass.

Inspect the selected `base.png` and read `prompt.md`. **Actually pass that exact 3D PNG as the reference** to the selected generator with the full prompt. Require a photorealistic, buildable machine. Ask the generator to build out the blank space into a complete physical machine in this view. The CLI prepares the input. It never makes the external call for you. Save the real output as `vision.png`. Record its model, unique receipt or artifact ID, actual ISO UTC generation time, `sha256` from `node scripts/hash.mjs path/to/vision.png`, and honest inspection plus a `physicalReview` of supports, travel, clearances and credible materials in `generation.json`. Keep the original provider metadata privately. Never invent a receipt or mark a diagram as generated art.

Inspect the vision at player scale, then close up. Follow the steel ball from the spring to the first deliberate shot. Identify what is physically exciting and what would never work as drawn. Reject weak inspiration, a painted theme with no real subassemblies, or a result whose essential idea cannot be built. A clever mechanism with a misplaced post can be an excellent starting point. Name the compromises, fill the draft, then `node scripts/review.mjs submit`. Preserve rejected images and change the underlying idea before repeating the study when necessary.

## 3. Translate the picture into a real map

Reopen the chosen vision. Draw two genuinely different physical interpretations, starting with the best working moments it suggests. Use its visual hierarchy, height changes, distinctive models and relationships as design evidence. Treat every coordinate as provisional. Recover the true template dimensions from the geometry files. Reposition entrances, regrade ramps, separate crossing levels and reject impossible paths. Do not trace an attractive collision outline without checking clearance. Reopen ideation if you change the proposed bottom. The alternative can use its own justified arrangement.

### Edit the generated picture before turning it into a map

Compare the two bare maps at the same physical scale. Ask yourself honestly, **“Is this map as well designed and as dense in playable opportunities as Deep Space?”** Record your own yes or no as `matchesDeepSpace` in the map review. Base the comparison on actual access from both hands, consequential choices, route intersections, elevation, risk and follow-up play. Identify the most convincing counterexample on each board. When either quality or useful density falls short, answer no. A no records rework even if you initially selected pass. Preserve the failure, change the layout, redraw the comparison, then ask the whole question again. Keep iterating until you can support yes with observed evidence. If actual play overturns that decision later, reopen map and repeat. Never turn a missing piece of evidence into a yes to advance. The builder answers this question, without asking the maker or a coordinator for signoff.

Treat the study as a source of physical ideas. Discard generated labels, pseudo-text, random numbers, fake buttons, decorative arrows, meaningless lights and any implied rules. Never infer a game objective from a caption. Name a switch, action or state independently in the rules first. Add a short player-facing legend only when that specific action needs it. Keep any title or wording the maker explicitly required. Reject disconnected rails, false holes, impossible supports, obstructed gates, implausible scale and any other picture detail that cannot work in a manufactured machine. A shape earns a place by what a ball can do there.

**Match Deep Space’s playable density even when the study is sparse.** Compare unprinted layouts at identical ball scale across the rear, both flanks, central aiming area and lower approaches. Trace the same actions in each. How many distinct things are worth aiming at from each hand? What changes when you reach them? What can you do on the return, a weak shot, a miss or a second visit? Compare accessible mechanisms, meaningful switches, branching routes, captures, layered crossings and recoveries together. A repeated bank, bonus multiplier or decorative post cannot stand in for missing play.

If a region is thin, redesign the geometry. Reclaim space under a bridge, split a passive return into distinct playable opportunities, develop a reachable side assembly, or rearrange the landing so it feeds another decision. Pick the solution that belongs to this table. Protect full ball clearance, sight lines, the standard lower assembly and the circular illustration's open aiming fan. Keep the center quiet while enriching its surroundings. A strong visual theme never excuses a thin route network. Rework the map until the comparison holds, then verify the extra opportunities with physical feeds and normal play. No numerical quota determines parity.

In the map's routeLedger add `fromImage` with `imageSha256` of the chosen vision and specific observations for `kept`, `reworked` and `physicalReason`. Record `discarded` for unusable text, cues or hardware, and `densityRepair` for the gap you filled or the evidence that no gap remains. Show how the generated image contributed something to play. The aim is a better game, not pixel alignment. Compare both dimensioned maps to Deep Space. Build the chosen layout, play it, measure its shots and correct its physical problems. Do not commission the later production concepts or print until those checks pass.

## 4. Return to the artist after testing

Run `node scripts/review.mjs before-art` only after the approved map, complete playable neutral machine and rules. Supply the tested neutral 3D player image to each independent full-board production concept. The early vision informs the design brief but cannot stand in for that capture or count as a production direction. Generate a separate flat backing from the selected direction. Reserve the center for the independent illustration described in `production.md`. Proceed through the assembly studio and release checks as described in [production](production.md).
