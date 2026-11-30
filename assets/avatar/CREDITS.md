# WAVEZ — humanoid character credits

## Base model (CC0 1.0)
Quaternius — Universal Base Characters, Standard: Superhero Male.
Official pack: https://quaternius.com/packs/universalbasecharacters.html
License: https://creativecommons.org/publicdomain/zero/1.0/
Source copy: https://github.com/programasweights/avatar/blob/main/public/assets/character.glb
Source blob: b3fd79533fdb9fcedd077744f7e120920eb6cc97
Source provenance: https://github.com/programasweights/avatar/blob/main/ASSETS.md

The source topology is retained: 8,483 vertices (including seams and eye/brow meshes), 14,318 triangles, 65 source joints. WAVEZ stores quantized geometry, original UV coordinates and skin influences, with a pose adapter and shaped garment regions. The runtime uses the existing WAVEZ procedural pose curves and additional finger articulation for board carrying; it does not import animation clips from a commercial game. Hair geometry, clothing materials and accessory meshes are WAVEZ adaptations.

## Original textures
Eye texture: Quaternius, T_Eye_Brown.png (256 × 256), embedded.
Optional skin texture: T_Superhero_Male_Dark.png, loaded from the public source copy and resized to 512 × 512 in the browser; the embedded WAVEZ material atlas is the offline fallback.
Source: https://github.com/olccamy/CanvasPro/tree/master/assets/characters/quaternius/universal-base
Source license record: https://github.com/olccamy/CanvasPro/blob/master/assets/characters/quaternius/universal-base/SOURCE.md
Eye source blob: 0d037febc2789c86fdb40d7ccd4c0a1d0591cfbe

## Visual references, not extracted assets
- Kelly Slater's Pro Surfer (2002), https://www.gamespot.com/reviews/kelly-slaters-pro-surfer-review/1900-2880636/
- Transworld Surf, early-2000s console surfing art direction.

No original PS2 game models or textures were copied.

## Validation and limitations
Build 0.21: 24 pose samples, all 13 bottom choices, transition to beach and paddle tested with a recording/mock WebGL implementation. Software-rasterized previews were inspected for the standing and surfing poses before final grip/neckline corrections. The new shader compiled and linked using native Mesa OpenGL ES 3.2. Full browser rendering and the remote skin texture could not be verified in this environment. Clothing is shaped and shaded on the imported base mesh, not a full set of independently rigged garments. First-person arms retain the previous implementation. Commercial PS2 visual equivalence is not certified.
