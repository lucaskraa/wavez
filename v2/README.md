# WAVEZ 2.0.5 — Summer 2004
Public entry point: https://lucaskraa.github.io/wavez/v2/205.html
The classic 0.22 game remains available. Its menu has a new link to this build.

## Included
- Three.js r170, MakeHuman/CharacterCreator base and modular garment assets, original WAVEZ hair scalp underlay and clothing fit, 12 curated surfwear looks, 12 boards (5 skimboards), 4 caps.
- Walking, running, board carrying, sequential sandal removal, skim launch and glide, paddle, take-off, surf, cutback, aerial, wipeout and barrel scoring.
- Wave height and moving crest shared by gameplay and ocean geometry; curved lip mesh, shore swash, wet sand, kiosks, vegetation and beach house.
- Original synthesized 74 BPM roots-reggae arrangement and water ambience, breaking/splash feedback and speed-dependent water rush. No external recording copied.
- Separate ocean.js, audio.js, player.js and animations.js modules. The main scene, controls, board and gameplay state remain in the HTML; this is not a complete modular rewrite.

## Controls
WASD / arrows: move, paddle, steer. Shift: run. Space: launch skimboard on wet sand while running; take off near a wave crest; jump on a board. C: crouch and seek the barrel lane. X: cutback. ESC: return home. Choose SKIMBOARD in the house; walk toward the water, remove sandals, then run and press Space near the shoreline.

## Validation
JavaScript syntax and control IDs checked. The gameplay state machine was run with simulated Three.js vectors and audio, exercising walking, individual sandal removals, skim mount/glide/hop/return, paddle/takeoff/ride, barrel score, cutback and aerial. The wave module was sampled for finite height and valid hollow-wave zones. Model deformation, shader rendering, audio playback, collisions, actual barrel appearance and overall PS2 visual quality have NOT been approved in a real browser. The public Pages URL could not be independently opened here. External MakeHuman GLB and Three.js dependencies still need a successful network load; a local scalp is available if the external hair fails.

## Asset sources
CharacterCreator CC0 assets: https://github.com/kblood/CharacterCreator/blob/852e48f316b90a0937234886630e4fb4cdfd1f78/LICENSE-NOTES.md
Three.js MIT: https://github.com/mrdoob/three.js/tree/r170
Original WAVEZ graphics, synthesized audio and gameplay code. No assets extracted from commercial PS2 games.
