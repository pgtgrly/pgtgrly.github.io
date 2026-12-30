/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How a silent film goes from one place to the next: the blades of the lens close to a small round hole, and open on something else.
import { shapes } from './mesh.js';
import { TAU } from './sums.js';

const BLADE = { c: [0.4, 0.34, 0.36], gloss: 0.5, metal: 0.75 },
  EDGE = { c: [1, 0.8, 0.5], gloss: 0.7, metal: 1 },
  N = 9;
export function iris(w) {
  const { S, s } = w,
    b = shapes(),
    far = 400;
  // the hole has as many sides as there are blades. Along each side lies the edge of one, and goes on past the corner
  const at = (k) => [
      Math.cos((k / N) * TAU) / Math.cos(Math.PI / N),
      Math.sin((k / N) * TAU) / Math.cos(Math.PI / N),
    ],
    past = (k, l) => {
      const [x, y] = at(k),
        [x0, y0] = at(k - 1),
        d = Math.hypot(x - x0, y - y0);
      return [x + ((x - x0) / d) * l, y + ((y - y0) / d) * l];
    };
  for (let k = 0; k < N; k++) {
    const a = ((k + 0.9) / N) * TAU,
      // each one leans a little, so each has a brightness of its own, and the light goes round when they turn
      n = (lean) => [Math.cos(a) * lean, Math.sin(a) * lean, 1];
    const put = (q, z, lean, o, open = 1) => b.corner([...q, z], n(lean), 0, 0, o, open);
    let was = null;
    for (const [l, lean, open] of [
      [0, 0.5, 0.35],
      [0.7, 0.36, 0.75],
      [2.5, 0.3, 1],
      [12, 0.26, 1],
      [far, 0.2, 1],
    ]) {
      // prettier-ignore
      const now = [put(l ? past(k, l) : at(k), 0, lean, BLADE, open), put(l ? past(k + 1, l) : at(k + 1), 0, lean * 0.55, BLADE, open * 0.5)]; // prettier-ignore
      if (was) {
        b.face(was[0], now[0], was[1]);
        b.face(was[1], now[0], now[1]);
      }
      was = now;
    }
    // the edge that catches the light
    const [x0, y0] = at(k - 1),
      [x1, y1] = past(k, far),
      l = Math.hypot(x1 - x0, y1 - y0),
      out = [(y1 - y0) / l, -(x1 - x0) / l];
    const e = [
      [x0, y0, 0.012],
      [x1, y1, 1.2],
    ].map(([x, y, d]) => [put([x, y], 0.03, 0.1, EDGE), put([x + out[0] * d, y + out[1] * d], 0.03, 0.9, EDGE)]); // prettier-ignore
    b.face(e[0][0], e[0][1], e[1][0]);
    b.face(e[0][1], e[1][1], e[1][0]);
  }
  const it = S.many(b, 1);
  return {
    // shut: 0 is wide open, 1 is dark. `at`: where the hole is, in px
    draw(shut, frame, at = [s.W / 2, s.H / 2]) {
      if (shut <= 0.001) return;
      const { W, H } = s,
        r = Math.max(1.5, (1 - shut) ** 1.4 * Math.hypot(W, H) * 0.56);
      const rows = [
        2 / W,
        0,
        0,
        (2 * at[0]) / W - 1,
        0,
        2 / H,
        0,
        1 - (2 * at[1]) / H,
        0,
        0,
        -0.0001,
        0,
        0,
        0,
        0,
        1,
      ];
      S.light({ ...frame, rows, eye: [0, 0, 2000], haze: [0, 0, 0, 0], throwA: [0, 0, 0, 0], lampK: [0, 0, 0, 1], spot: [-W * 0.4, H * 0.5, 500, 3000], spotK: [1, 0.76, 0.5, 1.15], above: [0.2, 0.12, 0.09], below: [0.1, 0.12, 0.2] }); // prettier-ignore
      it.n = 0;
      const a = 1.5 * shut,
        c = Math.cos(a) * r,
        q = Math.sin(a) * r;
      it.add([c, -q, 0, 0, q, c, 0, 0, 0, 0, r, 0]);
      S.draw(it);
    },
  };
}
