# Inspect each assembly in the player’s machine

Start with the [greenhouse close-up](../assets/player/greenhouse-detail.png). Follow the individual leaf forms, bent roof ribs, feet, fasteners, glazing and strip light. Compare the loaded view with the actual assembly mesh and note where clearances depend on the viewing angle. The greenhouse is a benchmark for construction detail. It is not a prescription for the subject of another game.

## Name the major parts before art

At map review, put all major mechanism and environment IDs in the route ledger. At concept review, write `design/assemblies.json` as an object containing an `assemblies` array. Use the [example entries](../assets/reference/assembly-examples.json) for the field format. Include these fields in each entry.

- `id` as a stable, unique slug that appears in the map ledger and in the real render code.
- `footprint` as [left, top, width, depth] in board units, `height` in the same units and `span` as the size of the square orthographic frame. Allow room for the complete moving envelope, support structure and adjacent ball. Use the same framing throughout the comparison.
- `ball` as a legal [x, y, z] ball center near the working feature, normally 18 above its running surface. Place it to expose a possible conflict. Also play an actual ball through the device. A marker is not proof of motion or collision.
- `silhouette`, `materials`, `construction`, `mounting`, `action`, `clearance` explaining the specific intended design and where it can fail. Model mounts, seams, exposed bearings, contact faces, cables, stops, fasteners, lenses and working subparts as appropriate for this assembly. Check their visual weight from the player’s seat.

Use real meshes from the cartridge. In the module you import from the entry point, scope the actual construction calls once per ID. Keep those names live in the normal build. The ordinary cabinet invokes the same builder directly.

```ts
function assembly(h: any, id: string, make: () => void) {
  if (h.inspect) return h.inspect(id, make)
  return make()
}
export function build(h: any) {
  assembly(h, 'gate', () => buildGate(h))
  assembly(h, 'return', () => buildReturn(h))
}
```

Keep scopes flat and synchronous. Create complete meshes and top-level groups inside their scope, including the materials, moving parts and bulbs specific to it. Use the provided h.box, h.tube, h.combine, h.light, h.scene and h.fixed helpers normally. Each scope must produce real geometry. Do not include a separate high-detail model used only for the inspection. For more complicated active states, expose an optional `inspectionState(machine,{id,lit,printed})` on the cartridge to set reproducible conditions for the actual updates. Simulation must work without this callback. The inspection fixture sets a steady clock, controls common lamps and glow signals, and draws the actual game twice to settle state changes. This does not automatically turn every custom material on.

## Run a comparison

After npm ci and an engine build, run these commands from the assignment root. Pick unused output directories. The installed Playwright and Chromium instructions are in [production.md](production.md).

```sh
node scripts/studio.mjs evidence/first
node scripts/studio.mjs evidence/try-02 gate
node scripts/studio.mjs evidence/final
```

The first and last commands capture the full declared inventory. The middle command only captures one ID for quick iteration. The IDs of all scopes must match the inventory even when a subset is selected. Use `--project` and `--manifest` for other paths. To exercise the supplied example, make a disposable copy of `assets/reference/source`, run npm ci and npm run build there, and use:

```sh
node scripts/studio.mjs --reference --project path/to/copy evidence/benchmark greenhouse receiver
```

The reference adapter identifies its original greenhouse and receiver construction functions in memory. It separates the reservoir from the canopy. No game assets are written back. The studio compiles an in-memory inspection view from the same engine code, gathers static pieces before batching and preserves moving groups. Isolated views use consistent studio lighting and an orthographic camera. The contextual view uses the actual player camera. It includes the real score and controls with a plain surround. The close-up is a native pixel crop of that frame. Use normal browser captures for the exact full page and interaction checks.

Each ID gets `render.json` and 14 PNGs. Compare front, side and oblique views off and on. Inspect the player crop and board at 393 × 793 at 3×, for the four combinations of visible or suppressed print and inactive or active lighting. Watch the working assembly again in real play. Look for missing or floating mounts, ball clipping, false apertures, misleading lamp locations, glare, buried paths, poor scale, intersecting bodies and camera-only tricks. Check the underside and shadow path on raised pieces.

## Earn the craft verdict

For every major assembly, render the first real attempt. Record a strong objection. Refine its model or materials and render it again at identical scale. Review both the individual assembly and the entire composition at each iteration. Preserve the best before evidence as well as failed work. Re-render the entire inventory on the final source revision. Reopen earlier decisions for structural changes. If the reference itself shows a defect, fix that defect in the new design.

Use a JSON object with an `assemblies` array for the assemblyReviews slot. For every ID include `before` and `after` as relative paths to the matching render.json files. Give specific observations for `silhouette`, `construction`, `mounting`, `materials`, `clearance`, `contact`, `occlusion`, `interaction`, `composition`, `objection`, `revision` and `retest`. Include the real ball-contact case or trace identifier. Set `verdict` to `pass` only after the individual result and whole board both survive scrutiny. Report a failed model as rework. The tool checks the roster, camera, source, image dimensions and hashes, changes in the working model and its context, and print correspondence. It cannot tell whether unsigned evidence is genuine or the result is attractive.
