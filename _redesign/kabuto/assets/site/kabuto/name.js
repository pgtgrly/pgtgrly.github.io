/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The great skirt of the armour, with the name laced into it. The ground is indigo; the letters are bare plates until their silk goes in.
import * as T from '../kit/three.min.js';
import { mix, rng } from '../kit/shape.js';
import { Cords } from './silk.js';
import { SCALE, Scales } from './scales.js';
import { bent, lace } from './lace.js';
import { pattern } from './pattern.js';
import { Hair } from './hair.js';

const LINES = [
  { text: 'PRANAV', wide: 15, gap: 3 },
  { text: 'GARG', wide: 23, gap: 4 },
];
// plain rows above and below the name and plain cords beside it, for a wide window and for a phone
const WIDE = { above: 4, below: 4, beside: 32 };
const NARROW = { above: 9, below: 13, beside: 5 };
const BEND = 760; // the skirt goes round somebody
// the letters fade from saffron to scarlet on their way down, the way laced colours did
const FADE = [
  [0.95, 0.63, 0.2],
  [0.94, 0.45, 0.085],
  [0.88, 0.28, 0.042],
  [0.78, 0.15, 0.026],
  [0.68, 0.075, 0.02],
];
export const INDIGO = [0.0075, 0.0195, 0.083];
export const fade = (t) => {
  const k = Math.min(FADE.length - 1.001, Math.max(0, t * (FADE.length - 1))),
    i = Math.floor(k);
  return FADE[i].map((v, j) => mix(v, FADE[i + 1][j], k - i));
};
// the corner the camera skims over is made with every thread, the rest with fewer
const NEAR = { cols: [-6, 34], rows: [2, 12] };

export function name(flame, { narrow = false } = {}) {
  const any = rng(7),
    { above, below, beside } = narrow ? NARROW : WIDE,
    plan = pattern(LINES, { above }),
    cols = plan.cols + beside * 2,
    rows = plan.rows + below,
    group = new T.Group();
  const x0 = beside - 1,
    x1 = cols - x0; // where the letters are
  const near = { scales: new Scales(flame, { fine: true }), cords: new Cords(flame, { detail: [6, 12] }) };
  const far = {
    scales: new Scales(flame, { seed: 9 }),
    cords: new Cords(flame, { detail: [4, 6], seed: 12 }),
  };
  const plain = {
      scales: new Scales(flame, { seed: 10 }),
      cords: new Cords(flame, { detail: [3, 5], seed: 13 }),
    },
    fuzz = new Hair(flame, { wide: 0.07 });
  const close = (c, r) =>
    c >= x0 + NEAR.cols[0] && c < x0 + NEAR.cols[1] && r >= above + NEAR.rows[0] && r < above + NEAR.rows[1];
  let last = 0;
  const found = (c, r, part) => plan.find((c + 0.5 - cols / 2) * SCALE.pitch, r, part);
  lace({
    cols,
    rows,
    sheet: bent({ radius: BEND }),
    dye(c, r, part) {
      const hit = found(c, r, part);
      // Keep a copper glint in the bottom row even when only the
      // moon is behind it.
      return hit ? fade((0.854 * (hit.line + hit.down)) / LINES.length) : INDIGO;
    },
    // each letter is laced from the top, and starts a little after the one before it
    when(c, r, part) {
      const hit = found(c, r, part);
      if (!hit) return -9;
      const t = hit.letter * 0.55 + hit.down * 6 + (c % 23) * 0.045;
      last = Math.max(last, t + 1);
      return t;
    },
    loose: () => (any() < 0.05 ? 1.5 * any() : 0.35 * any()),
    pick: (c, r) => (close(c, r) ? near : c < x0 || c > x1 ? plain : far),
    fuzz: (c, r) => (close(c, r) ? fuzz : null),
    any,
  });
  const parts = [near, far, plain];
  for (const p of parts) group.add(p.scales.mesh(), p.cords.mesh());
  group.add(fuzz.mesh());
  group.position.y = (above + (plan.rows - above) / 2) * SCALE.row; // the middle of the name is at 0
  return {
    group,
    size: { wide: plan.cols * SCALE.pitch, high: (plan.rows - above) * SCALE.row },
    last, // when the last cord is in
    laced: (t) => parts.forEach((p) => (p.cords.uniforms.uLaced.value = t)),
    // pull the row at (x, y) of the panel out by so many mm
    pull(x, y, by, wideness = 70) {
      const row = -(Math.round(-y / SCALE.row - 0.5) + 0.62) * SCALE.row;
      parts.forEach((p) => p.cords.uniforms.uPull.value.set(x, row, by, wideness));
    },
  };
}
