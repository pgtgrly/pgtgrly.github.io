/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the painting is sewn into: blue silk above and below, a red and a yellow band between it and the cloth, and the roller it hangs from.
import { P, mix } from '../paint/pigments.js';
import { swell } from '../paint/brush.js';

const BAND = 0.09;
const SILK = mix(P.deep, P.indigo, 0.35);
const box = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];

// silk from y0 to y1, the painting beginning at y1 (below) or ending at y0 (above: true)
export function mount(B, w, y0, y1, { above = false } = {}) {
  B.silk(box(-w, y0, w, y1), SILK);
  const at = above ? y0 : y1;
  const s = above ? 1 : -1;
  B.dots(
    [
      [-w, at - s * 0],
      [w, at],
    ],
    0.2,
    P.indigo,
    0.8,
    { side: above ? -1 : 1 },
  );
  B.silk(box(-w, at, w, at + s * BAND), P.orpiment);
  B.silk(box(-w, at + s * BAND, w, at + s * BAND * 2), P.cinnabar);
  for (const k of [0, 1, 2])
    B.ink(
      [
        [-w, at + s * BAND * k],
        [w, at + s * BAND * k],
      ],
      0.008,
      P.indigo,
    );
  // stitches
  for (let x = -w; x < w; x += 0.16)
    B.ink(
      [
        [x, at + s * BAND * 1.5],
        [x + 0.08, at + s * BAND * 1.5],
      ],
      0.007,
      P.straw,
    );
}
// the wooden roller at the foot, with a gilt knob at each end
export function roller(B, w, y) {
  const r = 0.2;
  B.dots(
    [
      [-w, y + r],
      [w, y + r],
    ],
    0.4,
    P.soot,
    0.9,
  );
  B.flat(box(-w, y - r, w, y + r), (_, v) => mix(P.clay, P.earth, (v - y + r) / (2 * r)));
  B.dots(
    [
      [-w, y + r],
      [w, y + r],
    ],
    0.24,
    P.soot,
    0.6,
    { side: -1 },
  );
  for (let x = -w; x < w; x += 0.9)
    B.ink(
      [
        [x, y - 0.06],
        [x + 0.4, y - 0.03],
        [x + 0.9, y - 0.07],
      ],
      swell(0.008),
      P.earth,
    );
  B.ink(
    [
      [-w, y - r],
      [w, y - r],
    ],
    0.014,
    P.indigo,
  );
  B.ink(
    [
      [-w, y + r],
      [w, y + r],
    ],
    0.014,
    P.indigo,
  );
}
