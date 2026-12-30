/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The cabinet: walnut, with trays of plum velvet. It stands flat in front of us and goes by with the page, so that the words
// can lie on its labels. Its places are given in px of the page, and `spot` says where that is.
import {
  gather,
  grid,
  box,
  ball,
  tube,
  peg,
  at,
  on,
  roll,
  tilt,
  scaled,
  WOOD,
  VELVET,
  PAPER,
  METAL,
} from './forms.js';
import { PI, min, abs } from './paintbox.js';

const WALNUT = { kind: WOOD, dye: [0.52, 0.36, 0.27], gloss: 0.7 }, // prettier-ignore
  BRASS = { kind: METAL, dye: [1, 0.77, 0.38], gloss: 0.75 };
export function cabinet(shop) {
  const g = gather(),
    make = (how, ...parts) => {
      for (const p of parts) g.put(...p);
      return shop.build(g.done(), how);
    };
  // one wide, one long, one thick: its front at z 0
  const plank = make({}, [
    box(1, 4, 1, 0.05),
    on(at(0, 0, -0.5), scaled(1, 0.25, 1)),
    { ...WALNUT, tile: [0.45, 0.5] },
  ]);
  // a hollow: a floor at -1 that is dark near its walls, and the walls
  const edge = (v) => min(1, 0.34 + 2.6 * (0.5 - abs(v)));
  const tray = make(
    { dim: false },
    [grid(14, 14, (u, v) => [u - 0.5, 0.5 - v, -1], { flip: true, skin: (u, v) => [u * 3, v * 3] }), at(0, 0, 0), { kind: VELVET, dye: [0.27, 0.15, 0.43], shade: (x, y) => edge(x) * edge(y) ** 0.8 }], // prettier-ignore
    ...[0, 1, 2, 3].map((k) => [
      grid(1, 4, (u, v) => [u - 0.5, 0.5, -v], { flip: false, skin: (u, v) => [v * 0.3, u * 2] }),
      roll((k * PI) / 2),
      { ...WALNUT, dye: [0.36, 0.24, 0.18], shade: (x, y, z) => 1 + 0.75 * z },
    ]),
  );
  const paper = make(
    {},
    [grid(8, 8, (u, v) => [u - 0.5, 0.5 - v, 0.02 + 0.05 * (2 * u - 1) ** 4 * (2 * v - 1) ** 2], { flip: true, skin: (u, v) => [u * 3, v * 3] }), at(0, 0, 0), { kind: PAPER, dye: [0.98, 0.92, 0.79], gloss: 0.2 }], // prettier-ignore
  );
  const pin = make(
    {},
    [ball(1, 14, 9), on(at(0, 0, 0.8), scaled(1, 1, 0.9)), BRASS],
    [peg(0.32, 0.8, 8), tilt(PI / 2), BRASS],
  );
  const knob = make({}, [ball(1, 18, 12), on(at(0, 0, 1.2), scaled(1, 1, 0.72)), BRASS], [peg(0.5, 1, 12), tilt(PI / 2), BRASS], [peg(1.15, 0.24, 18), tilt(PI / 2), BRASS]); // prettier-ignore
  const thread = make({}, [
    tube(
      [
        [0, 0, 0],
        [0, 1, 0],
      ],
      1,
      5,
    ),
    at(0, 0, 0),
    { dye: [0.9, 0.82, 0.62], gloss: 0.3 },
  ]);
  return {
    knob,
    thread,
    // from (x, y), as wide and as high, `front` before the back wall of the cabinet. Standing, or lying
    plank(x, y, w, h, z, thick, own) {
      const lying = w > h;
      shop.put(plank, lying ? on(at(x, y, z), roll(PI / 2), scaled(h, w, thick)) : on(at(x, y, z), scaled(w, h, thick)), own); // prettier-ignore
    },
    tray: (x, y, w, h, z, deep, own) => shop.put(tray, on(at(x, y, z), scaled(w, h, deep)), own),
    paper(x, y, w, h, z, own, r = 0.16, lean = 0) {
      const m = on(at(x, y, z), roll(lean));
      shop.put(paper, on(m, scaled(w, h, 1)), own);
      for (const a of [-1, 1]) for (const b of [-1, 1]) shop.put(pin, on(m, at(a * (w / 2 - r * 1.7), b * (h / 2 - r * 1.7), 0.03, r))); // prettier-ignore
    },
  };
}
