# WAVEZ Rider Lab
Independent character art prototype. The published game is unchanged.
- Open rider-lab.html on GitHub Pages to generate and inspect the three native animated characters.
- Run `node tools/build-riders.mjs` with Node 20+ and network access to export persistent GLBs and a manifest. The script checks GLB headers, skins, meshes, textures and animation count. It does not claim to verify appearance.
- Source: Ara 3D Gen 0.22.0 (MIT); MakeHuman CC0; CMU motion capture free for use in products (not for resale as standalone data). See https://github.com/olatunde85/3d-gen#licensing.
- Do not replace the live rider before comparing model silhouette, facial textures, material alpha, foot contacts, board grip and surf/paddle/skim animations in-engine. Generic locomotion is not surf-specific animation.
