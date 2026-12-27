# Lower fields

Use the layout that fits the actual return paths. Start with **ordinary-only**. Reserve a second intake for a real elevated return that reaches that side. The shared bat pair and both slings move as a unit. The ball, flipper spacing, sling faces, stroke, response, table width and launch lane stay the same.

![Three lower fields at the same scale](../assets/engineering/lower-fields.svg)

| Template | Left pivot | Right pivot | Drain axis | Ordinary inlane centers | Dedicated elevated port XYZ |
| --- | ---: | ---: | ---: | --- | --- |
| extra-left | 330.6711 | 629.3289 | 480 | 195 and 765 | 127.79, 1100, 65 |
| ordinary-only | 292.8711 | 591.5289 | 442.2 | 157.2 and 727.2 | None |
| extra-right | 255.0711 | 553.7289 | 404.4 | 119.4 and 689.4 | 756.61, 1100, 65 |

XYZ gives the running surface in board units. The ball center is 18 above it. The 36-unit ball fits the ordinary throats (at least 54.296 units) and the dedicated throat (46.5 units). The playing width between the left wall at 29.4 and the shooter wall at 855 centers on 442.2. The asymmetrical options offset that center by 37.8 in opposite directions. They preserve the original pivot separation of 298.6578. The launcher stays at X 901.256. Do not mirror the plunger or squeeze a new divider against it.

Keep the central illustration flat and centered on the midpoint of the two actual flipper pivots, exactly 363.78 board units above them. That means Y 1133.22 with X 480, 442.2 or 404.4 for extra-left, ordinary-only or extra-right respectively. Use the template’s illustration field. The starting render shows an R206 reference guide. The lights, number of inserts, their positions and logic are yours to design. Never impose the example’s lamp pattern.

The project contains `cartridge/art/registration.mjs`. Use `illustrationFor(lowerField.layout)` when registering the full print. For an isolated illustration use `paintIllustration(ctx,image,lowerField.layout)` on the wood texture. Verify the center in the real camera after projection.

## How to choose

Trace the real ball backward from each bat. An open deck approach leads into an ordinary inlane. The outlane beside it must lead to a drain or an earned recovery. If two paths have already merged or can share the ordinary inlane, use one. If a raised playfield or wireform needs a separate return all the way down, use the matching extra version. A theme, marker or attractive second opening does not count as a source.

In Deep Space the ramp numbered 101 climbs to layer 2. The raised rails in group 103 guide the ball to opening 104 at (127.79,1229.678). It drops to rollover 524 before reaching the left bat. The separate ordinary switch is 525 and the outlane is 523. The mirrored right template ends at (756.61,1229.678). It keeps 524 for the elevated return, 526 for the ordinary right feed and 527 for the right outlane. World X is never reflected at the cabinet edge. The mirror is across the playable width. Both special layouts add short raised guide liners and a deck-level guard so that the drop clears the lower divider.

A conventional single return per side and examples with dual returns are documented in [Kineticist’s lower-playfield survey](https://www.kineticist.com/news/understanding-the-italian-bottom). [Big Buck Hunter](https://www.pinballnews.com/games/bigbuckhunter/index6.html) illustrates a leftward centerline shift with two right inlanes. [TRON](https://www.pinballnews.com/games/tron/low/index6a.html) illustrates a real ramp feeding the outer right lane. The dimensions in this kit come from the supplied numerical reference and our own layout work.

## Build both bare plans

Run this inside the private assignment.

```sh
node scripts/return-ledger.mjs ordinary-only ordinary-only
```

The two arguments are the proposal and alternative. Select either independently. Merge the returned `fixedLower` and `returnPlans` into the map ledger, retaining all exact positions. The fixedLower values use the untranslated source frame. For plan drawings use `layouts[template]` from `assets/reference/source/engine/lower-data.mjs`. The pivots, cap and mount positions, objects and switches there are already translated. Use these same primitives to draw the two plans and the hardware. Do not apply the shift twice. Avoid copying any part of the example's upper layout.

For each lane trace the real upstream route to the exact mouth. Fill in its unique source ID, source type, specific description, upstream XYZ path, boundaries, direction, reason and outcome. Source types are open-deck, ramp, raised-deck, wireform, mechanism or kickout. The dedicated feed must have an independent supplier. Its last upstream coordinate is the specified layer-2 port and its direction leads down the channel. Include the full route and release behavior. A copied list, an unconnected extra feed, or any entry narrower than a ball fails review.

## Use the mechanism directly

In `project/cartridge/table.ts` export the normal table interface plus these values. Do not also export conflicting constants. The two argument form is only for an actual elevated supplier.

```ts
import {makeLowerField} from '@kit'
export const lowerField = makeLowerField('ordinary-only')
// For a real raised exit use makeLowerField('extra-right', 'your-route-id')
export const pivot = 330.6711, arm = 111.86, heel = 18.66, tip = 11.598
export const rest = 124.96, stroke = 55.33
export const rubbers = lowerField.layout.objects
  .filter(o => o.group === 288 || o.group === 301).map(o => o.pts)
```

Your entry point supplies `table`, `launchY: 1378.311` and `pullTravel: 62`. In your hardware builder call `buildLowerHardware(h, lowerField)` from `@kit` once inside an appropriate inspection scope. It draws the fixed assembly, return rails, posts, switches and raised terminal. Finish options in its third argument include steel, lip, body, rubber, cap and accent materials. Theme the finish and mounted detail. Keep the contact geometry. Use `lowerField.layout.pivots` in the fallback view and for aim measurements. Preserve sight lines and avoid duplicate meshes.

The host moves the two bats to the selected X positions at Y 1497. Geometry, 124.96° to 55.33° sweep, 40/80 ms rise and return, ball radius and solver match the reference. Groups 288 and 301 are the complete sling solids. Powered faces 469 and 470 have threshold 0.6, boost 10.8, elasticity 0.6 and smoothness 0.95. The surrounding rubber boundary uses 0.5 and 0.8. The optional upper bat is separate.

The shared solver handles an in-play deck ball for Y ≥ 1160, the tagged layer-2 handoff from Y 1100, and earned kickbacks. The cartridge remains responsible for the shooter, upper board, complete upstream mechanism and other layers. Join your board borders at the seam, leave the lower envelope clear and never integrate a handled ball twice. For an elevated handoff, set `b.nativeLayer = 2`, `b.nativeHeight = 65` and `b.returnRoute` to the actual declared route ID while it is on the upstream deck. The ball must roll into the port with its existing velocity and Z 83 in deck mode. Do not teleport, trigger 524 manually or fake the drop. Route IDs on unconnected layers must never claim the port. Use `rules.contact(m, group)` for 523–527 and sling events and `rules.lowerExit(m, routeID)` for the exit if desired.

Compare actual launch, normal approaches and both sides at several lateral offsets and speeds. Trace every optional inbound path from a real prior shot, physically down the chute, through the right switch and onto its intended bat. Check a near miss, a soft return, loss and earned kickback, the tip gap, both flippers raised and the fallback drawing. Save the evidence in the whitewood and rules reports. The reference source contains `npm run test:lower` for repeatable controlled geometry checks. That test uses the original upper ramp and a reflected test path. The builder must still demonstrate the real new route in its own game.
