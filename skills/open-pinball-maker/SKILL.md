---
name: open-pinball-maker
description: Build an original playable 3D pinball game and portable API 1 cartridge from a title or creative brief; use for new themed pinball tables, or focused repairs of existing Open Pinball Maker cartridges.
---

# Open Pinball Maker

Turn a name into a game with a physical identity and a shot a player will want to repeat. Deliver an independently playable build, the matching API 1 cartridge, editable source and evidence from real play.

## Start from the maker's words

A title alone is sufficient. Do not ask for ideas, art, a palette or a list of features. If the maker supplies direction, keep it. Preserve the distinction between a requirement, an example and a suggestion. For work on an existing cartridge, read its source and preserve its intent. For a new title, use only the materials provided here and any explicitly supplied by the maker. Leave unrelated projects alone.

## Ask about artwork before generating it

The maker chooses the image generator. A title alone is enough to begin designing the game. If the maker has not explicitly chosen an available provider for this project, ask in chat, **“Which image generation tool would you like to use for this table’s artwork?”** Present only real available options. Never inherit a default or switch providers. Check availability, authorized cost and permission to share the inputs. Continue independent physical work while waiting. Without an authorized, working tool, explain the blocker and ask the maker. A complete release requires multiple genuinely generated full-board concepts and a separate generated print. Supplied materials may inform the design. They cannot replace these generation steps.

Run `node scripts/image-tool.mjs` in the prepared assignment to read the choice. Record the explicit answer by passing the provider name. Only after verifying both facts use `node scripts/image-tool.mjs "chosen name" --available --authorized`. Use `--change` for a new explicit choice or `--blocked` if access is lost. Never put credentials here. These records do not grant permissions.

## Create a private workspace

Resolve the skill root from this file. Use absolute paths for the destination and any optional brief. Run the following from the skill root. A parent directory for the new assignment must already exist. Use Node 24 with npm and Python 3.10 or newer. Serving the reference needs only Node.

```sh
node scripts/verify.mjs
node scripts/prepare.mjs "EXACT TITLE" "/path/to/new-assignment"
```

For additional direction, pass a UTF-8 text file as the final argument to the second command. Put only the supplied creative direction in that file. The script creates a portable assignment without copying the skill wrapper or other projects. Never edit the installed skill when building a table.

In the new folder, check the artwork choice with `node scripts/image-tool.mjs`. If the maker has answered, save the answer there. On a later explicit correction use `node scripts/image-tool.mjs --change "new choice"`. Read `PROMPT.md` in full. This is the populated version of [the master prompt](references/master-prompt.md). Study [the evidence guide](references/field-guide.md) and [the cartridge interface](references/cartridge-api.md). Run `node scripts/serve.mjs` to play the example. Use `node scripts/workspace.mjs` to create the private project once. Resume that directory on later iterations.

When testing this skill or an image prompt, use the tested version verbatim and only the inputs defined for that step. Do not append special fixes, scene directions, preferred solutions or follow-up hints. Preserve failures. Change the reusable prompt and test that change in a fresh authorized run. In a comparison, vary only the requested input and disclose any other intervention. A guided build is not an independent evaluation.

## You own all seven reviews

The same independent builder designs, plays, criticizes, repairs and retests the game. Never depend on a coordinator or the maker to catch flaws. No outside approval is needed for self-review. Read `references/self-review.md` and `references/production.md` before sketching. Run `node scripts/review.mjs next` at each checkpoint. Try to disprove your strongest claim with an actual comparison. Record the objection and evidence. Use `node scripts/review.mjs submit` for rework or pass. A failure requires correction and retesting. The package checks seven records, linked artifacts and source revisions. Your judgment determines whether this game deserves a pass.

1. **Ideation.** Start with a playable idea before designing a map. Read `references/ideation.md`. Decide what the player controls, what moves and what choice changes the next shot. Choose the matching flipper arrangement. Run `node scripts/review.mjs next`, write `design/idea.json` and run `node scripts/review.mjs before-idea`. Use the selected real 3D player-camera render as input to the maker’s chosen generator. Generate a photorealistic study of a real, buildable commercial machine filling the open area. Use the exact generated prompt including any supplied creative brief. Keep builder inventions out of this first image prompt. Let the generator propose those. Preserve the marked illustration center. The lights are custom. Review the actual result, then translate its ideas into a functional map. Treat exact positions as suggestions. Preserve the chosen lower hardware.
2. **Map.** Compare in a loop. Your own yes must also pass an independent Codex CLI review. Complete the draft and run `node scripts/review.mjs independent` before submitting. This sends the two bare plans for a fresh read-only review and can consume model usage. Check authorization first. Either no requires physical redesign and a fresh comparison. See the independent map decision in `references/self-review.md`. Ask yourself honestly, “Is this map as well designed and as dense in playable opportunities as Deep Space?” A no requires rework and the same comparison again. See the self-review guide. Discard nonsense labels, invented controls and impossible hardware from the study. Match Deep Space’s playable density even if the picture is sparse. Add real reachable mechanisms and connected decisions wherever needed. Compare genuinely different bare plans with the measured Space Cadet layout used by Deep Space at the same ball scale. Start with [the three bottom arrangements](references/lower-field.md). Choose ordinary-only unless a distinct raised return actually supplies a second intake on its own side. Use the supplied geometry and move the whole flipper and sling pair together only as the template specifies. Derive every inlane, outlane and optional additional intake from the actual route network. Challenge every region for destinations, branches, changes of level, crossings, captures, returns, side sets, launch contacts and realistic aiming angles. Keep an open control area and center the circular illustration over the flipper gap. The lamps are custom. Reject a bypass launch, giant passive zone or reward-only difference.
3. **Whitewood.** Build the entire playable neutral machine before production art. Play both boards side by side. Compare ordinary, weak and hard starts, both flippers, misses, underpasses, decks and recoveries. Judge how the routes feel, what choices arise and which parts of the playfield are actually used.
4. **Rules.** Try to trivialize the game. Show how choices alter later play. Verify cues, switches, rewards and access in real credits. Run `node scripts/review.mjs before-art` only after the three physical reviews following ideation and tool authorization.
5. **Concept.** Request a photorealistic, physically buildable pinball machine. Use the same actual neutral 3D player-camera capture and a substantial map-specific brief to generate multiple compositionally independent full-board alternatives. Inspect, reject, revise and select. Generate a separate unlit flat print from the winner. Verify registration and remove printed hardware, shadows, lamps and perspective. Preserve generation provenance and the model inventory.
6. **Craft.** Read `references/studio.md`. Build real meshes for each major assembly. Render every item alone, in the player camera and in the full board, before and after revision. Verify moving subparts, materials, mounts, ball contact, clearance and occlusion with print and lamp states varied. Reject an attractive scene that hides poor hardware or dull play.
7. **Release.** Play a fresh credit through replay. Check both viewports, motion preferences and the weakest stretches of real play. Reopen earlier decisions for late failures.

## Build and critique

1. Begin with the player idea, chosen 3D base and generated whole-machine vision. Derive a physical shot diagram, switch ledger and scoring loop from it. Build the whitewood in the shipping camera. Prove entrances, misses, returns, catches, countershots and recoveries using actual flipper inputs. From the same starting position, show two deliberate shots that change the next decision. Test what players can choose early and how those choices change later opportunities. Change the geometry before final art.
2. Author table-specific mechanisms, print, lamps, sound cues, rules, displays, and fallback inside `project/cartridge/`. Keep the host intact. Build each playfield around its own geometry. Preserve the maker's tool, cost and media constraints. Use original or authorized materials. Keep attribution with the source.
3. Run `npm ci` and `npm test` inside the project. Add table-specific tests. Play through credit, launch, scoring, a complete objective, drain, pause, replay, and a second instance. Inspect actual desktop and 393 × 793 CSS pixel, 3× player views. Run `node scripts/check-view.mjs project/dist evidence/final` for fresh paired captures and their source/build receipt. Verify full motion with both OS motion preferences. Check that lamps guide the shot you can physically make.
4. Save a map, rules, reviewed player views, reproducible cases and `HANDOFF.md` in the assignment folder. From there run `python scripts/package.py` and `node scripts/serve.mjs release/game`. Test the packaged result. Deliver the preview, a first-shot tip, source, cartridge, test scope and any unresolved issue. Publish only when the maker authorizes it.

For a focused repair, reproduce it first, patch the cartridge in its private workspace and test neighboring behavior. Keep earlier creative choices intact unless the requested change requires revising them.
