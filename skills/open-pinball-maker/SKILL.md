---
name: open-pinball-maker
description: Build, test, or revise an original playable 3D browser pinball table and portable cartridge from a title or a creative brief. Use for new pinball games, custom playfield design, physical shot tuning, mission logic, lamp choreography, and Open Pinball Maker cartridge packaging.
---

# Open Pinball Maker

Turn a name into a game with a physical identity and a shot a player will want to repeat. Deliver an independently playable build, the matching API 1 cartridge, editable source and evidence from real play.

## Start from the maker's words

A title alone is sufficient. Do not ask for ideas, art, a palette or a list of features. If the maker supplies direction, keep it. Preserve the distinction between a requirement, an example and a suggestion. For work on an existing cartridge, read its source and preserve its intent. For a new title, use only the materials provided here and any explicitly supplied by the maker. Leave unrelated projects alone.

## Ask about artwork before generating it

The image tool is the maker’s decision. A title alone is enough for the creative brief. Keep the tool decision separate. At the start of each new project check for a choice the maker explicitly gave for this work. If none, ask in chat, **“Which image generation tool would you like to use for this table’s artwork?”** Show the options actually available here, including using supplied art or proceeding without generated images. Never preselect a tool, silently inherit the computer’s default, or infer a choice from the example. Ask once and continue the physical layout, rules and tests while awaiting an answer. No answer means no image-generation call.

Run `node scripts/image-tool.mjs` from the prepared assignment to read its status. Save the maker’s explicit answer with `node scripts/image-tool.mjs "their choice"` in that folder. A previously supplied answer counts. Respect later corrections. Before any render, verify the selected tool is available and matches the maker’s cost, data sharing and usage instructions. If unavailable, explain what is blocked and ask how they want to proceed. Do not change providers, send assets or incur unrelated costs on their behalf. Record only the tool choice, never credentials.

## Create a private workspace

Resolve the skill root from this file. Use absolute paths for the destination and any optional brief. Run the following from the skill root. A parent directory for the new assignment must already exist. Use Node 24 with npm and Python 3.10 or newer. Serving the reference needs only Node.

```sh
node scripts/verify.mjs
node scripts/prepare.mjs "EXACT TITLE" "/path/to/new-assignment"
```

For additional direction, pass a UTF-8 text file as the final argument to the second command. Put only the supplied creative direction in that file. The script creates a portable assignment without copying the skill wrapper or other projects. Never edit the installed skill when building a table.

In the new folder, check the artwork choice with `node scripts/image-tool.mjs`. If the maker has answered, save the answer there. On a later explicit correction use `node scripts/image-tool.mjs --change "new choice"`. Read `PROMPT.md` in full. This is the populated version of [the master prompt](references/master-prompt.md). Study [the evidence guide](references/field-guide.md) and [the cartridge interface](references/cartridge-api.md). Run `node scripts/serve.mjs` to play the example. Use `node scripts/workspace.mjs` to create the private project once. Resume that directory on later iterations.

## You own all five reviews

The same builder designs, plays, criticizes, fixes and retests the game. Do not rely on a parent agent, another builder or the maker to rescue the layout. No outside approvals are needed for self-review. Read `references/self-review.md` before choosing a layout. Start `node scripts/review.mjs next` at each checkpoint. Try to disprove your strongest claims. Open the actual maps and player views alongside Deep Space. Record the strongest objection and the observed counterevidence. Submit `rework` or `pass` with `node scripts/review.mjs submit`. A failed checkpoint requires a correction and a retest before proceeding. Packaging requires the five recorded reviews. A script can verify evidence files, never the quality of your judgment.

1. **Map.** Before implementation, compare competing bare plans at the same ball scale. Draw the ordinary plunge and both returns. Reject a bare playfield or a perimeter ride that routinely skips it.
2. **Whitewood.** Test the complete neutral machine. Compare the actual ball paths across launch strengths, opposing flippers, misses and recoveries. Reopen the map if the physical game falls short.
3. **Rules.** Try to beat the game with a single routine. Show how deliberate choices alter later play, and verify cues, switches, rewards and meaningful access in real credits. Run `node scripts/review.mjs before-art` before generating any image. Finish all three passes and record the maker’s tool choice first.
4. **Craft.** Compare the playable object in the same camera with and without the print. Reject an illustration doing the work of the models, or an attractive assembly that gets in the way of play.
5. **Release.** Judge a cold start, a whole game and replay. Revisit the weakest experience, both viewports and both motion preferences. Resolve serious issues before handoff.

## Build and critique

1. Start with a physical shot diagram, switch ledger and scoring loop. Build the whitewood in the shipping camera. Prove entrances, misses, returns, catches, countershots and recoveries using actual flipper inputs. From the same starting position, show two deliberate shots that change the next decision. Test what players can choose early and how those choices change later opportunities. Change the geometry before investing in art.
2. Author table-specific mechanisms, print, lamps, sound cues, rules, displays, and fallback inside `project/cartridge/`. Keep the host intact. Build each playfield around its own geometry. Preserve the maker's tool, cost and media constraints. Use original or authorized materials. Keep attribution with the source.
3. Run `npm ci` and `npm test` inside the project. Add table-specific tests. Play through credit, launch, scoring, a complete objective, drain, pause, replay, and a second instance. Inspect actual desktop and 393 × 793 CSS pixel, 3× player views. Verify full motion with both OS motion preferences. Check that lamps guide the shot you can physically make.
4. Save a map, rules, reviewed player views, reproducible cases and `HANDOFF.md` in the assignment folder. From there run `python scripts/package.py` and `node scripts/serve.mjs release/game`. Test the packaged result. Deliver the preview, a first-shot tip, source, cartridge, test scope and any unresolved issue. Publish only when the maker authorizes it.

For a focused repair, reproduce it first, patch the cartridge in its private workspace and test neighboring behavior. Keep earlier creative choices intact unless the requested change requires revising them.

