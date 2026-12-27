# Open Pinball Maker · Engine and Deep Space cartridge

Run the following from this folder with Node 24 and npm.

    npm ci
    npm run build
    npm run serve

The server prints a local address. With a fresh dist folder this loads one cabinet. Run `npm test` in a private copy to replay the Deep Space fixtures. To see two separate instances run `node configure.mjs main main` and reload. Run `node configure.mjs main` to return to one cabinet. Select an adjacent cabinet on desktop or use [ and ]. On a phone, swipe the middle of the glass or tap the small side arrows. Insert a free credit, drag the spring down and release. The two bottom controls flip. Leaving live play pauses that seat.

## Cartridges

`engine/` contains the room, camera, cabinet, controls, audio, shared rules primitives, ball simulation and flipper and collision helpers. `cartridge/` contains Deep Space's physical map, rules, rendering procedures, lamps, display animation, artwork and credits. The two use the versioned interface in `cartridge/index.ts`. Each call to the exported factory creates a cabinet instance. Do not store mutable game or rendering state in module globals.

`npm run engine` builds the shared runtime. `npm run cartridge` builds only `dist/cartridges/main/`. Run `node build.mjs cartridge /path/to/cartridge my-id` to package a different local cartridge under a fresh ID. Use `node configure.mjs main my-id` to set the lineup in a private build. Repeating an ID creates independent seats. Serve the resulting directory over HTTP. Audio and rendering are local. Installs and source builds require the locked npm packages.

To regenerate the bundled collision helper after a clean install, run `node vendor/upstream-build.cjs`. The unminified inputs are in `vendor/package/` and the associated original TypeScript is retained in `vendor/upstream.json`. Regenerate the data guide with `node test/export-progression.mjs`.

The code is provided under GPL-2.0-only. See LICENSE and the included vendor notices for Three.js, Phosphor, VPX-JS and the MIT-licensed SpaceCadetPinball reference. Open Cadet provided CC0 functional data. The Deep Space artwork is separate from code licensing. Preserve all notices and use your own artwork for a new title.

