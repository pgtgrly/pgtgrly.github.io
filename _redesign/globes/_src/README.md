<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->

# Lighting the snow globes

The carving recipes in `assets/site/tiny/` are the source. A globe in the hand uses its real geometry, spinning water, snow and shadow. Two small tables of numbers spare visitors the work of setting up and painting every distant carving, then finding a place for each one along the copper pipe.

Run this from the repository root with Node, the tools’ Playwright installation and Chromium available.

```sh
node _redesign/globes/_src/prelight.mjs
```

Chromium needs WebGL 2 and floating-point colour buffers. Its page loads local modules through a private Playwright route. The script writes `assets/site/glass/lights.js` and `assets/site/room/notches.js`. Keep both in source control. Run it again after changing the roster, the carving recipes, the name, the shape of the lettering, or how the glass catches the light. Different renderers can round the last few bits of the lighting differently.

## How it works

- The compiler renders each miniature on a square 128 samples across with the same materials and shadow as the live scene. Every four samples contribute to one cell of a 64 by 64 table. A cube root keeps the detail in dark corners. The first 192 characters hold a local palette of 64 RGB triples, each channel six bits. The next 4096 characters select one colour per cell. The shader returns the readings to linear light before painting the moving reflections.
- Each entry belongs to its world by slug. A partial or reordered collection packs just the entries on its wall into one texture. A new slug without a carving gets the winter cabin. If the archive cannot load, the workshop can still draw little winter landscapes and a globe can still be taken down.
- The notches are indices into samples along the strokes of the name. They match the name, the number of globes and the length of the copper. Anything else uses the full spacing calculation. Portrait and wide views have different sets.

## Cost

For 131 worlds plus the winter spare, the lighting table added about 168 KB gzipped in the original build. It loads separately while the room opens. One texture serves both the wall and the store. It takes 2.06 MiB at 64 samples across each globe, or 0.52 MiB at 32 on a small machine. The previous half-float colour target for a collection that size took 25.78 MiB on a desktop or 9.28 MiB on a phone, before its depth buffer.

In a reduced-motion phone check on a shared software renderer, the previous wall with 110 carvings created 1,255 WebGL buffers and 387 programs before it filled. The precomputed wall with 131 carvings needed 257 buffers and 55 programs in the same check. The wall and all rows finished in about 65 seconds instead of 80 on that busy test machine. The counts are more useful than the timing for comparing other devices. Visitor interaction and the first view need not wait for the wall to finish.
