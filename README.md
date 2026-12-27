# Open Pinball Maker

Give a pinball machine a title. Make the shot you’d want to play again.

Open Pinball Maker is a Codex skill for building original 3D browser pinball games. It includes **Deep Space**, a working example you can play, take apart and measure. A new project starts with an empty cartridge and a tested cabinet. The maker supplies the name and as much creative direction as they like.

<p align="center">
  <img src="skills/open-pinball-maker/assets/player/phone-css.png" alt="Deep Space from the player's seat, showing the illustrated deck, scoring panel, flippers and plunger" width="31%">
  <img src="skills/open-pinball-maker/assets/engineering/physical-map.png" alt="Measured playfield with shot paths and switch positions" width="34%">
  <img src="skills/open-pinball-maker/assets/player/green-objective.png" alt="The active mission with the next physical objective illuminated" width="31%">
</p>

## Make a table

Ask Codex to install the skill from [this directory](https://github.com/cfreshman/open-pinball-maker/tree/main/skills/open-pinball-maker) with the skill installer. Alternatively, copy the whole `skills/open-pinball-maker` directory into your local Codex skills folder. Keep the bundled files together. Start a fresh session and try this instruction, replacing the quoted text with your title.

> Use $open-pinball-maker to build a game called “Your title”.

A title alone is enough for the design. The skill asks which image generator you want before generating any artwork. It remembers your answer in that project and also supports using supplied art or declining image generation. You can also specify a mood, a physical mechanism, what should happen on a particular shot, or how difficult the game should be. The model designs the table, checks its geometry, builds it in the shared cabinet, then tests and packages it. You can run the same workflow yourself with the [master prompt](skills/open-pinball-maker/references/master-prompt.md). No image service or credentials are bundled.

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

The last command shows the current artwork question or saved choice. Record your answer with `node scripts/image-tool.mjs "your choice"`. Use `--change "new choice"` to revise it. This command only records the choice. It never starts a render.

Read `PROMPT.md`. Implement the game in `project/cartridge/`. The project includes the shared renderer, ball and flipper mechanics, cabinet, sound mixer, controls, source licenses and simulator. The cartridge owns the new geometry, collision events, rules, art, hardware, lamps and animated display. It is executable code. Only load cartridges from sources you trust.

Building uses npm and the pinned dependencies. Packaging also uses Python 3.10+. Read the [field guide](skills/open-pinball-maker/references/field-guide.md) and [cartridge interface](skills/open-pinball-maker/references/cartridge-api.md) for the exact workflow and evidence files.

```sh
cd project
npm ci
npm test
npm run serve
# After playing and documenting the finished table, stop the server.
cd ..
python scripts/package.py
node scripts/serve.mjs release/game
```

The standalone game contains exactly the same payload as `release/cartridge.zip`. The full archive includes editable source, credits, rules, a design record and playtest evidence. Use a fresh folder for each independent design. Keep private briefs and builds out of this repository.

## Study the example

- [Deep Space source](skills/open-pinball-maker/assets/reference/source) includes the shared engine and the individual cartridge. Copy it to a private folder before running builds or tests.
- [The mission guide](skills/open-pinball-maker/assets/reference/source/reference/MISSIONS.md) explains selection, acceptance, stages and rank progression. [The data export](skills/open-pinball-maker/assets/reference/source/reference/deep-space.json) connects missions, contact IDs and lamp positions.
- [Physical evidence](skills/open-pinball-maker/assets/engineering) includes a measured map and timing windows. The reference regression suite sweeps 2,886 flipper inputs and checks 30 ramp approaches. Use the same method to establish what a person can aim for on your own layout.
- [Process studies](skills/open-pinball-maker/assets/process) show the journey from a functional blockout to a printed playfield and physical models. [Player views](skills/open-pinball-maker/assets/player) show the result.

## Credits

Created by Cyrus Freshman. The program is licensed under [GPL-2.0-only](LICENSE). The reference uses components from VPDB / VPX-JS, adapted mechanics and mission behavior from SpaceCadetPinball, CC0 functional data from Open Cadet, Three.js and Phosphor Icons. See [credits and media terms](skills/open-pinball-maker/references/credits.md) for authors, exact source revisions, notices and artwork provenance. The software license does not cover the example art.

