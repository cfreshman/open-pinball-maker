# Open Pinball Maker

Do you remember 3D Pinball Space Cadet?

<p align="center">
  <img src="skills/open-pinball-maker/assets/player/phone-css.png" alt="Deep Space from the player's seat, showing the illustrated deck, scoring panel, flippers and plunger" width="31%">
  <img src="skills/open-pinball-maker/assets/engineering/physical-map.png" alt="Measured playfield with shot paths and switch positions" width="34%">
  <img src="skills/open-pinball-maker/assets/player/green-objective.png" alt="The active mission with the next physical objective illuminated" width="31%">
</p>

## Make a table

Ask Codex to install the skill from [this directory](https://github.com/cfreshman/open-pinball-maker/tree/main/skills/open-pinball-maker) with the skill installer. Alternatively, copy the whole `skills/open-pinball-maker` directory into your local Codex skills folder. Keep the bundled files together. Start a fresh session and try this instruction, replacing the quoted text with your title.

> Use $open-pinball-maker to build a game called “Your title”.

A title alone is enough for the design. The skill asks which image generator you want before generating any artwork. The builder can work on the layout while you decide. Finishing the table requires an available, authorized generator for the concept alternatives and a separate playfield print. You can also specify a mood, a physical mechanism, what should happen on a particular shot, or how difficult the game should be. The model designs the table, checks its geometry, builds it in the shared cabinet, then tests and packages it. You can run the same workflow yourself with the [master prompt](skills/open-pinball-maker/references/master-prompt.md). No image service or credentials are bundled.

## Play Deep Space locally

Use Node.js 24. The included build needs no package installation. Clone the repository or unzip a [release](https://github.com/cfreshman/open-pinball-maker/releases/latest), then run these from the repository root.

```sh
cd skills/open-pinball-maker
node scripts/verify.mjs
node scripts/serve.mjs
```

Open the loopback address it prints. Tap the glass to insert a credit, pull down the spring and let go. On a keyboard, hold Space to pull, release to launch, and use the left and right arrows to flip. Press P to pause. **Aim for the orange targets beside the raised deck.** They select a mission. The orange ramp starts it. Follow the illuminated shot.

## Prepare a private build by hand

From the skill folder, provide one title and a fresh directory. Add a UTF-8 text file as a third argument if you want to give extra creative direction.

```sh
node scripts/prepare.mjs "Your title" ../../../my-table
cd ../../../my-table
node scripts/workspace.mjs
node scripts/image-tool.mjs
```

The last command shows the artwork question or saved choice. Record the selected tool with `node scripts/image-tool.mjs "your choice"`. Once you have verified availability, authority and cost, include `--available --authorized`. This command only records the choice. It never starts a render. Missing access blocks the art stage.

Read `PROMPT.md` and the [adversarial self-review guide](skills/open-pinball-maker/references/self-review.md). Begin with `node scripts/review.mjs next`. The builder chooses an idea, renders its lower cabinet in 3D and uses the chosen image generator to imagine the whole playfield. It then compares competing physical plans, tests the bare machine, challenges the rules, compares generated art directions, inspects the finished hardware and plays a complete release candidate. Each checkpoint needs a reasoned verdict and observed evidence. A failed review returns to the design, and the package command checks that all seven passed.

Map approval requires a signed-in Codex CLI with image input and Playwright with Chromium. After a provisional self-review pass, run `node scripts/review.mjs independent` in the assignment. This sends the two bare maps for a read-only model review and can consume model usage. Obtain authorization for the inputs and cost. Either no requires a redesigned layout and another review. See [the independent map check](skills/open-pinball-maker/references/self-review.md#independent-map-decision).

Keep the production backing and circular illustration separate. Use the [exact circle framing](skills/open-pinball-maker/references/production.md#a-separate-circular-illustration). Check the final WebGL phone view independently with `node scripts/check-player.mjs evidence/final` after capturing the game. The same authorization rules apply to this comparison. A no requires rework and a fresh capture.

Implement the game in `project/cartridge/`. The project includes the shared renderer, ball and flipper mechanics, cabinet, sound mixer, controls, source licenses and simulator. The cartridge owns the new geometry, collision events, rules, art, hardware, lamps and animated display. It is executable code. Only load cartridges from sources you trust.

Building uses npm and the pinned dependencies. Packaging also uses Python 3.10+. Read the [field guide](skills/open-pinball-maker/references/field-guide.md) and [cartridge interface](skills/open-pinball-maker/references/cartridge-api.md) for the exact workflow and evidence files.

```sh
cd project
npm ci
npm test
npm run serve
# After playing and documenting the finished table, stop the server.
cd ..
node scripts/review.mjs verify
python scripts/package.py
node scripts/serve.mjs release/game
```

The standalone game contains exactly the same payload as `release/cartridge.zip`. The full archive includes editable source, credits, rules, a design record and playtest evidence. Use a fresh folder for each independent design. Keep private briefs and builds out of this repository.

## Begin with the idea

[The first study](skills/open-pinball-maker/references/ideation.md) uses a real 3D player view with room to invent the hardware. The builder translates that picture into working geometry. A second rendering of the playable prototype guides the production art.

## Choose the flipper arrangement

[See the three lower fields](skills/open-pinball-maker/references/lower-field.md). Use one inlane on each side unless a separate raised return supplies an additional opening. The two flippers and slings shift as a unit. Use the current host for these cartridges so the physical bat positions, player view and shot timing all agree.

<img src="skills/open-pinball-maker/assets/engineering/lower-fields.svg" width="380" alt="Three lower playfields at the same scale">

## Compare two designs

From the prepared assignment run `node scripts/plan-sheet.mjs design/proposal.svg design/alternative.svg` to compare the two diagrams with the physical reference. After the prototype plays, `node scripts/compare.mjs project/dist evidence/first-layout` renders the actual cabinets side by side, with and without playfield printing, and plots three launch strengths. The runtime comparison uses Playwright and Chromium. Both tools supply evidence for the builder to inspect. Neither gives an automatic quality score.

## Check the review workflow

From the repository root, run `node --test test/reviews.test.mjs` with Node 24. This uses disposable synthetic review records to exercise an out-of-order submission, an unresolved defect, a rejected plan resubmitted unchanged, a revision, a missing image-tool choice, stale evidence, a changed cartridge and reopening an earlier decision. For the clean build and package checks, set `OPM_TEST_PACKAGE=1` before running the same test. That variant needs npm, Python 3.10+ and access to the locked dependencies. Set `OPM_PYTHON` if the interpreter command differs from `python`.

The self-review process belongs to the builder. The journal checks order, presence of evidence, recorded objections and consistency. It cannot determine whether a criticism is honest, a map is interesting or a screenshot was inspected. Those are design judgments. The concept check requires a matching pre-art record. The tool does not intercept external services. Packaging verifies the seven local reviews.

## Inspect the hardware

Use the [studio](skills/open-pinball-maker/references/studio.md) to render named components from the real cartridge in isolation and in the cabinet. The [production guide](skills/open-pinball-maker/references/production.md) covers evidence, source changes, tool choice, generation receipts and retesting. The full integration test requires Playwright, Chromium and npm. Fixtures use historical example assets and synthetic records solely to test data flow. They make no generator calls.

## Study the example

- [Deep Space source](skills/open-pinball-maker/assets/reference/source) includes the shared engine and the individual cartridge. Copy it to a private folder before running builds or tests.
- [The mission guide](skills/open-pinball-maker/assets/reference/source/reference/MISSIONS.md) explains selection, acceptance, stages and rank progression. [The data export](skills/open-pinball-maker/assets/reference/source/reference/deep-space.json) connects missions, contact IDs and lamp positions.
- [Physical evidence](skills/open-pinball-maker/assets/engineering) includes a measured map and timing windows. The reference regression suite sweeps 2,886 flipper inputs and checks 30 ramp approaches. Use the same method to establish what a person can aim for on your own layout.
- [Process studies](skills/open-pinball-maker/assets/process) show the journey from a functional blockout to a printed playfield and physical models. [Player views](skills/open-pinball-maker/assets/player) show the result.

## Credits

Created by Cyrus Freshman. The program is licensed under [GPL-2.0-only](LICENSE). The reference uses components from VPDB / VPX-JS, adapted mechanics and mission behavior from SpaceCadetPinball, CC0 functional data from Open Cadet, Three.js and Phosphor Icons. See [credits and media terms](skills/open-pinball-maker/references/credits.md) for authors, exact source revisions, notices and artwork provenance. The software license does not cover the example art.
