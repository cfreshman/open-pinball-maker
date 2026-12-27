# Deep Space · Mission guide

The three orange targets beside the raised deck choose the next mission. The last one struck selects a task. Light all three before accepting to select the fourth option in your rank. Shoot the curved orange ramp to accept. The accepting shot does not count toward the first task.

Follow the flashing lamps and the short instruction in the score panel. Each completed mission fills part of the outer ring. Fill its 18 lights to advance one rank on the inner ring. The game keeps running after promotion. The last completed mission cannot be selected again until you complete a different one.

The fuel lights dim as the ball stays in play. Run up the left fuel lane or finish its target bank to restore fuel. Emptying the gauge ends a live mission. A normal drain clears that ball’s task, while an automatic save preserves it. Pause to see rank, progress, mission count and the current task.

## Mission selection

| Rank | Top | Middle | Bottom | All three |
| --- | --- | --- | --- | --- |
| CADET | LAUNCH TRAINING | RE-ENTRY | TARGET PRACTICE | SCIENCE |
| ENSIGN | BUG HUNT | RESCUE | ALIEN MENACE | SECRET MISSION |
| LIEUTENANT | BUG HUNT | RESCUE | ALIEN MENACE | SECRET MISSION |
| CAPTAIN | STRAY COMET | RADIATION | BLACK HOLE | COSMIC PLAGUE |
| LT COMMANDER | STRAY COMET | RADIATION | BLACK HOLE | COSMIC PLAGUE |
| COMMANDER | SATELLITE | RECON | DOOMSDAY | TIME WARP |
| COMMODORE | SATELLITE | RECON | DOOMSDAY | TIME WARP |
| ADMIRAL | COSMIC PLAGUE | SECRET MISSION | TIME WARP | MAELSTROM |
| FLEET ADMIRAL | COSMIC PLAGUE | SECRET MISSION | TIME WARP | MAELSTROM |

## Tasks and awards

| Mission | Order of play | Start | Finish | Rank lights |
| --- | --- | ---: | ---: | ---: |
| TARGET PRACTICE | ATTACK BUMPERS × 8 | 10,000 | 500,000 | 6 |
| LAUNCH TRAINING | LAUNCH RAMP × 3 | 10,000 | 500,000 | 6 |
| RE-ENTRY | TOP LANES × 3 | 10,000 | 500,000 | 6 |
| SCIENCE | DROP TARGETS × 9 | 10,000 | 750,000 | 9 |
| STRAY COMET | RIGHT HAZARDS × 3 → SHOOT HYPERSPACE | 20,000 | 1,000,000 | 8 |
| BLACK HOLE | LIGHT UPPER DECK LANES → SHOOT BLACK HOLE | 20,000 | 1,000,000 | 8 |
| RADIATION | LEFT HAZARDS × 3 → HIT A WORMHOLE | 20,000 | 1,000,000 | 8 |
| BUG HUNT | TARGETS × 15 | 20,000 | 750,000 | 7 |
| ALIEN MENACE | LIGHT ALL TOP LANES → ATTACK BUMPERS × 8 | 20,000 | 750,000 | 7 |
| RESCUE | CLEAR BOOSTER BANK → SHOOT HYPERSPACE | 20,000 | 750,000 | 7 |
| SATELLITE | REMOTE BUMPER × 3 | 20,000 | 1,250,000 | 9 |
| RECON | LANES × 15 | 20,000 | 1,250,000 | 9 |
| DOOMSDAY | OUTLANES × 3 | 20,000 | 1,250,000 | 9 |
| COSMIC PLAGUE | SPINNER TICKS × 75 → HIT SPACE WARP | 30,000 | 1,750,000 | 11 |
| SECRET MISSION | HIT YELLOW WORMHOLE → HIT RED WORMHOLE → HIT GREEN WORMHOLE | 30,000 | 1,500,000 | 10 |
| TIME WARP | REBOUNDS × 25 → HYPERSPACE OR RAMP | 30,000 | 2,000,000 | 12 |
| MAELSTROM | DROP TARGETS × 3 → SPOT TARGETS × 3 → LANES × 5 → SHOOT FUEL CHUTE → SHOOT LAUNCH RAMP → HIT A SPINNER → HIT A WORMHOLE → FINISH AT HYPERSPACE | 30,000 | 5,000,000 | 18 |

The yellow wormhole sits on the right below the spinner. The red wormhole is the small opening near the upper right. The green wormhole is at the upper left. The larger opening behind red is Hyperspace, reached through the right spinner lane. During Secret Mission it gives its own award and leaves red active.

The right drop bank upgrades spinners. The middle bank earns medals. The upper bank raises the multiplier. Complete the top rollovers to upgrade the four main bumpers, or the three raised rollovers to upgrade the deck bumpers. Both sets of lane lights rotate with the flippers.

In Time Warp the ramp advances rank and grants progress. Hyperspace goes back one rank without granting progress. The right and left hazard sets arm the corresponding outlane kickbacks. Hyperspace can light a timed center post, an extra ball and the gravity well in sequence.

## Implementation and checks

The TypeScript runner in engine/progression.ts accepts a table definition. Deep Space uses cartridge/space-missions.ts and cartridge/flight-rules.ts. Inputs come from real table switches in cartridge/field.ts. Other boards can supply independent switch maps, objectives, awards, lamp groups and timing.

The reference/deep-space.json export includes the physical map, switch IDs, lamp locations and task sequences. The source of the measured layout is [Open Cadet](https://github.com/andrewnakas/open-cadet). Mission behavior was checked against the [MIT controller](https://github.com/k4zmu2a/SpaceCadetPinball/blob/cb9b7b886244a27773f66b0b19fdc2998392565e/SpaceCadetPinball/control.cpp). All gameplay runs in our TypeScript engine. This is a progression port. Scoring outside missions, timing, presentation, launch saves, kickback behavior and the no-repeat rule retain cabinet-specific decisions.

The 36 rank choices and 29 stages are checked with switch events in test/native-mission.mjs. An additional regression uses eight independently seeded inlane feeds on the same machine. It selects and accepts Secret Mission, verifies that an intervening Hyperspace hit does not substitute for red, and finishes on green. The shot times in these tests are relative to a specific test feed. They are not universal timing cues for players.

The 139 light records in cartridge/cadet-lamps.ts are numerical sprite bounds. cartridge/signals.ts reverse-projects their centers onto the table and seats them on the physical hardware. The 3D materials, lens shapes, colors and attract sequence belong to Deep Space. Seven physical bumper cap lamps are additional to the switch-controlled inserts.
