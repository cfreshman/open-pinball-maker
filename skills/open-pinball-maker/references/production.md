# Production and review files

Run all commands from the prepared assignment. The builder makes each judgment. A report describes visible results, failed experiments and fixes. Never fabricate a render, receipt, user choice, observation or pass. No model comparison or image call runs inside these scripts.

Start with [ideation](ideation.md). Select the lower arrangement and generate the full-table visual study from the real 3D player view before mapping. In the map ledger include fromImage as described there, including discarded and densityRepair. Keep generated text and unsupported shapes out of the design. Verify playable density against Deep Space even when the early image underestimates it. Keep that early image distinct from the later concepts and production print.

## Prepare the project

Use Node 24, npm and Python 3.10+. The visual inspection scripts require Playwright and Chromium. Resolve the module from your project or set `OPM_PLAYWRIGHT` to an installed Playwright or Playwright Core directory and `OPM_CHROMIUM` to a Chromium executable. You can use an isolated tooling directory. Leave the host and its lockfile alone.

Run `node scripts/workspace.mjs` once. Choose stable lowercase assembly IDs at map time. They will link the plan, behavioral art brief, construction inventory, runtime scopes, renders and per-assembly verdicts. Include every major mechanism, level, side set, launch assembly, animated toy and meaningful environmental model. Group small repeated fasteners under their owning model. Reopen the map for a missing major mechanism.

Before writing the entry point decide where later changes belong. Prewire your rendering imports early. Keep the launch, geometry, collision and routing code outside the later-stage folders. Separate the first working code from the art you will add later. For example, the entry point can import the render function from `./assemblies/board`, rules from `./rules/program` and print logic from `./art/plate`. These are local modules, initially drawing real neutral geometry. All paths below start inside `project/cartridge/`.

| Pass | Bound inputs and effect of a change |
| --- | --- |
| Ideation | Idea, choice, exact rendered lower assembly, brief and early generated image. |
| Map | Assignment identity, plans, comparison sheet and route ledger. Changes require a new map review. |
| Whitewood | Every unclassified source file including `index.ts`, table and solver, except later-stage folders and credits. A change invalidates all gameplay and downstream reviews. |
| Rules | All whitewood inputs plus `rules/`. A rule change requires renewed decisions, art review and later passes. |
| Concept | Tool choice, pre-art receipt, exact blockout, brief, each direction, selected print and inventory, plus `art/`, `assets/art/`, `assets/print/` and `assets/print.*`. |
| Craft | All cartridge files except `credits.html`. Author meshes and their shaders in `assemblies/` and other material assets in `assets/`. Capture every final model again from the same revision. |
| Release | All cartridge bytes, including credits. Generated builds are rebuilt, separate from source. |

These paths describe responsibility. Do not hide gameplay in a later folder. Any change that affects geometry, switch behavior or route feasibility must reopen the relevant earlier decision, even if a hash check does not notice its semantics. The first pre-art call also checks every cartridge byte against the rules pass.

## Evidence contracts

Use `node scripts/review.mjs next` to obtain the current questions and slots. JSON files are UTF-8 objects unless an array is specified. Names below are literal field names. Use nonempty observations for the text fields. Evidence goes under `design/`, `rules/` or `evidence/`. Use forward slashes relative to the assignment root. Captures and final generated-art review copies use PNG. If your provider returns another format, retain the original and convert a lossless review copy without redrawing, cropping or changing the composition. Record the conversion and original receipt. A file name ending in .png or a typed assertion alone is insufficient.

### Map

Use `barePlan`, `alternativePlan` and `comparisonSheet` as specified in the [review guide](self-review.md). A plan-sheet export embeds the selected and alternative images beside the measured reference. The routeLedger JSON includes the following.

- `regions` keyed by `rear`, `left`, `center`, `right`, `lower`. Each has `reference`, `proposal`, `destinations`, `branches`, `elevations`, `crossings`, `captureReturn`, `aimWindow` and `weakness`. Compare actual routes, name where a property is absent and explain its effect. Describe intended windows here, then measure them on the working prototype.
- `openCenter`, `progressDisplay`, `sideSets`, `ordinaryLaunch`, `weakLaunch`, `hardLaunch` and an `assemblies` array of objects with `id` and `role`. Additionally merge the `fixedLower` object from `node scripts/return-ledger.mjs` into this JSON and fill `returnPlans.proposal.lanes` and `returnPlans.alternative.lanes` as specified in [lower-field design rules](lower-field.md). Select the actual layout of each plan with `node scripts/return-ledger.mjs ordinary-only ordinary-only`, replacing either argument with `extra-left` or `extra-right` only for a connected elevated return. Preserve the canonical hardware in both drawings and verify the actual bat centers with compare.mjs. Append the detailed switch ledger including coordinates, trigger, physical exit, visual destination, score, lamp and failure mode.
- Compare rich upper and side networks with a deliberate open central aiming fan and a circular illustration centered above the flipper gap. Choose your own lamps. Avoid both an inert center and clutter for its own sake. Map differences must be physical. Compare practical angles, path length, branching and meaningful consequences with the Deep Space measurement of the Space Cadet layout. Counts alone cannot pass a board.

### Whitewood and rules

Build with `npm ci` then `npm run build` inside project. Run `node scripts/compare.mjs project/dist evidence/first-layout`. Inspect the actual pair of bare boards, the print comparison and all launch plots. Use `blockout.png`, `launch-100.svg` and `trials.json` for playerBlockout, launchPaths and launchData. The record includes all three plunge strengths, a fixed spring spread, measured paths and the matching screenshot and source hashes. Preserve this exact player-camera blockout for concept generation. Retain the additional cases you actually tested.

The flipperTrials JSON has `left` and `right` objects with `feed`, `success`, `miss`, `window` and `recovery` plus top-level `overUnder`, `ordinaryPlay` and `referenceDifference`. Include measured timings and reproducible trace files. Compare a catch, a miss and a recovery on each hand. Judge how early decisions arrive and whether a player can anticipate the exits. Reopen the map if ordinary play routinely sails past its interesting parts.

The decisionReplays JSON has `start` and objects `a` and `b` with `input`, `contact`, `return` and `consequence`. wholeGames is an array of ordinary credits with `input`, `observed`, `reached` and `missed`. Supply the actual liveObjective PNG. Preserve a tested case where a neighboring miss receives no accidental mission credit.

### Generated direction and production print

Ask which available image generator the maker wants. Use its real name. Record the answer with `node scripts/image-tool.mjs "tool name"`. Confirm availability and the maker’s authorization for the scope, price and sharing of these materials. Only when true, record those facts together with `node scripts/image-tool.mjs "tool name" --available --authorized`. This records existing authorization. It never grants it. Use `--change` before the new name for a real change. If blocked, run `node scripts/image-tool.mjs --blocked`, stop generation, explain the obstacle and ask the maker. Continue the layout work that does not depend on generation. No implied fallback, substitute artwork or publication.

After all three physical passes run `node scripts/review.mjs before-art`. Keep the resulting pre-art record. It binds the generator, rules decision and blockout. Assemble a substantial behavioral brief in Markdown or text. Mention every major assembly ID and explain each function, launch, return, clearance, lamp and material in the real map. The brief must match the neutral board. No instructions based on a previous title's decorative arrangement.

Keep the central illustration flat and centered on the midpoint of the two actual flipper pivots, exactly 363.78 board units above them. That means Y 1133.22 with X 480, 442.2 or 404.4 for extra-left, ordinary-only or extra-right respectively. Use the template’s illustration field. The starting render shows an R206 reference guide. The lights, number of inserts, their positions and logic are yours to design. Never impose the example’s lamp pattern.

Include this physical requirement in the common brief for all full-machine concepts.

> Create a photorealistic view of a real, physically buildable commercial pinball machine under glass. The imagined world lives in flat printed ink, translucent inserts, molded miniatures, physical mechanisms and controlled light. Every object occupies space. Bolt heavy parts to bases. Support raised decks, hinge moving doors and mount shafts and pivots. Show rails with real entries and exits, traversable slopes, room under each crossing and full ball clearance at every throat. Respect gravity, the depth under the glass, the ball diameter and sight lines. No free-floating objects, levitating features, smoke, open flames or scenery growing out of the game. Depict those effects only as ink, shaped plastic or practical illumination. Preserve the marked flush circular illustration centered directly above the gap between the bats. Its contents belong to this title. Design the lamps for this game.

Use the approved generator on that same exact image and common brief in independent full-board calls. Vary silhouette, construction, focal hierarchy and lighting. Review all results side by side. Retain rejected outputs. If none meets the benchmark, revise and generate again within scope. Make a separate print-only call from the selected direction. Check its physical projection, central circular illustration and quiet aiming region, sparse small labels, and registration with the hardware.

The artDirection JSON includes the exact `illustration` object from `returnPlans.proposal`. For each concept add `physicalReview` naming its credible construction and the weakest mount, ball clearance or transition. The remaining fields are grouped below.

- `briefSha256` for the common brief, `selected` for the chosen ID, and observations in `registration`, `quietCenter`, `circularImage`, `labelAudit`, `hardwareScale`, `selectionReason`, `revision`. Record why the winner survived and where you changed it.
- `concepts`, an array with a separate record for each independently generated direction. Give each a unique `id`, `composition`, `directionPrompt` and `decision` equal to select or reject. Use the actual blockout hash for each input.
- `print`, a distinct generated record with the chosen direction’s output hash as input, its own `prompt` and the booleans `noHardware`, `noLamps`, `noPerspective` and `noCastShadows` checked by eye. Use the actual local print PNG in `project/cartridge/assets/` as the output. Keep the graphic separate from the models.

Every generated record contains `provider` matching the maker's choice, `model`, a distinct real non-secret `receipt` or provider artifact ID, `generatedAt` as UTC ISO time, `inputSha256`, `output` as an assignment-relative path, `sha256` for that exact file and `inspection`. Use a hash of a saved provider receipt or provider-created artifact when only a local file is returned. Keep the original securely. Never record keys or private URLs. Use `node scripts/hash.mjs path/to/file` to read hashes.

### A separate circular illustration

Generate the backing as continuous flat ink. Leave a quiet registration area where the circle will sit. Exclude the center subject from that image. Save the square illustration and backing as independent files and register the circle over the print in the cartridge using the actual template center. Keep working hardware, switches, lamps and the title out of the square. Preserve the original source, including its framing. Test the assembled view with the lamps on and off, and inspect the rim for padding, clipping and double edges.

The maker’s original circle is optional unless the maker requires it. Judge the whole table in the player camera. The central subject should belong to the same scene as the backing and the three-dimensional hardware. Compare palette, light direction, illustration style, materials and recurring shapes at actual phone size. If they clash, change the surrounding design or create a matching independent circle. Keep the failed composite and document the improvement in the registration review.

If the maker supplied a separate original illustration for this game, it may be used directly. Otherwise, have the authorized image tool make a new square image independently of the backing. Describe the chosen subject, then use this exact framing instruction.

> A perfect circle centered in the square, with diameter equal to the image width and height. Zero padding. The circle must touch the top, bottom, left and right edges at their exact midpoints. The entire subject must fit within the largest inscribed circle of the square image, without any part being cropped. Fill the circle as much as possible. Only the background may extend beyond it. Generate the circle separately from the rest of the backing.

In the art-direction JSON set `print.separateCenter` to true only after visually checking the two layers. Include a `circle` record with `origin` equal to `generated` or `supplied`, `output` under `project/cartridge/assets/art/`, its exact `sha256`, and a specific `inspection`. For supplied artwork, identify the maker-provided `source` without private paths. For newly generated artwork, record `provider`, `model`, a separate `receipt`, `generatedAt` and the exact `prompt` including the framing instruction. Only record a supplied original when it really came from the maker. Keep the separate concept and print generation steps in both cases.

The inventory JSON is the `assemblies` array inside `design/assemblies.json`. Follow the [studio guide](studio.md). It must cover the map roster exactly. Each major model gets its own render history.

### Assembly and release records

The craft form points to `assemblyReviews`, a JSON object with an `assemblies` array. Give every item its declared `id`, `before` and `after` render.json paths, and the observations in [the studio guide](studio.md). Use the same framing, scale, ball placement and assembly specification on each pass. Inspect each item rather than relying on a single impressive centerpiece. Archive the before views, including every real flaw. Rebuild the after views from the final model source and the approved print.

Release takes a real 1179 × 2379 phone PNG, a landscape desktop PNG, a playthrough JSON with `credit`, `launch`, `decision`, `miss`, `recovery`, `end`, `replay`, and a checks JSON with `touch`, `keyboard`, `audio`, `pause`, `seats`, `rendering`, `motion`, `limitations`. Record what actually happened. Include the original inputs and measurement traces alongside the review.

### Rework and limits

A rework decision saves failure bytes by hash under `reviews/frozen/`. Put individual captures and any other failure inputs in `additionalFailures` as relative file names. Preserve that directory. Use `node scripts/review.mjs reopen whitewood "explain the observed regression"` with the earliest affected stage. Later passes must be earned again. Adjusting model geometry alone reopens craft. Replacing the selected print reopens concept.

The scripts can reject an incoherent record, missing file, duplicate image, stale revision or missing model. They cannot authenticate an external service receipt, certify that a person chose the provider, establish whether two concepts are compositionally independent, or judge play and taste. A source hash is a consistency check. The builder must inspect the actual work, disclose uncertainty and reject weak results.
