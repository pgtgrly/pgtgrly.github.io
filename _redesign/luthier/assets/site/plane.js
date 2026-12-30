/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The big wooden plane, with a horn at its bow like a ship. It goes along the sheet towards us, and out of its mouth comes one
// long shaving, so thin that the lamp shines through.
//
//   const p = yield* plane(shop);
//   p.put(z, sung)        where its bow is, and how much of the shaving is out, 0 to 1
//   PLANE                 its measures: where somebody can sit, and where to push
import {
  gather,
  box,
  peg,
  ball,
  tube,
  lathe,
  grid,
  cutout,
  at,
  on,
  spin,
  scaled,
  METAL,
  THIN,
  X,
  Z,
} from './solids.js';
import { sin, cos, PI, TAU, mix, clip, max, hypot } from './paintbox.js';

export const PLANE = { long: 15, wide: 5.4, high: 3.2, seat: [0, 3.2, -4.4], push: [0, 5.4, -13.2] };

export function* plane(shop) {
  const g = gather();
  const BEECH = { dye: [0.93, 0.62, 0.34], grain: 0.45, flame: 0.25, gloss: 0.62, along: Z },
    HORN = { dye: [0.6, 0.24, 0.1], grain: 0.5, gloss: 0.85 };
  const { long, wide, high } = PLANE;
  // the block: a front, two cheeks and a back, so that its mouth is really open
  g.put(box(wide, high, 5.6, 0.18), at(0, high / 2, -2.8), BEECH);
  g.put(box(wide, high, long - 8.4, 0.18), at(0, high / 2, -(long + 8.4) / 2), BEECH);
  for (const s of [-1, 1]) g.put(box(0.55, high, 3.2, 0.1), at(s * (wide / 2 - 0.275), high / 2, -7), BEECH);
  g.put(box(wide + 0.02, 0.5, long + 0.02, 0.1), at(0, 0.25, -long / 2), {
    ...BEECH,
    dye: [0.4, 0.16, 0.08],
  });
  // iron, wedge, and a brass button to knock it loose
  const lean = on(at(0, 0.3, -6.5), spin(-0.78, 0, 0));
  g.put(box(3.9, 7, 0.22, 0.05), on(lean, at(0, 3.5, 0)), { dye: [0.8, 0.83, 0.9], kind: METAL, gloss: 0.8 });
  g.put(box(3.7, 5.2, 0.7, 0.2), on(lean, at(0, 3.4, 0.45)), HORN);
  g.put(ball(0.42, 14, 10), at(0, high, -11.2), { dye: [0.95, 0.72, 0.3], kind: METAL, gloss: 0.8 });
  // the horn that a hand holds
  const horn = Array.from({ length: 15 }, (_, i) => {
    const t = i / 14;
    return [0, high - 0.4 + 4.6 * sin(t * 1.75), -1.5 + 1.7 * (1 - cos(t * 2.2)) - 0.2 * t];
  });
  g.put(tube(horn, (t) => mix(0.95, 0.34, t ** 0.8), 14), at(0, 0, 0), HORN).put(ball(0.36, 12, 8), at(...horn.at(-1)), HORN); // prettier-ignore
  g.put(peg(1.25, 0.35, 20, 0.3), at(0, high - 0.05, -1.5), HORN);
  yield;
  // the grip behind
  const far = (x, z) => {
    const y = -z;
    return max(hypot(x * 0.8, y - 2) - 2, -(hypot(x * 1.1 + 0.2, y - 2.1) - 0.95), 0.1 - y);
  };
  g.put(cutout({ x0: -2.7, x1: 2.7, z0: -4.2, z1: 0.1, step: 0.2, far, thick: 0.9 }), on(at(0.45, high - 0.1, -12.9), spin(0, PI / 2, 0), spin(PI / 2, 0, 0)), { ...HORN, along: X }); // prettier-ignore
  // inlaid lines on the cheeks, because somebody had a long winter
  for (const s of [-1, 1])
    for (const z of [-2.6, -9.6, -13])
      g.put(lathe([[0, 0.05], [0.42, 0]], 16), on(at(s * (wide / 2 + 0.01), high * 0.55, z), spin(0, 0, (-s * PI) / 2)), { dye: [0.93, 0.92, 0.86], gloss: 1 }); // prettier-ignore
  yield;
  const body = yield* shop.build(g);
  yield;

  // The shaving: straight up out of the mouth, then it rolls. Three lengths of it are enough, the last one goes on growing
  function* ribbon(turns) {
    const g = gather()
      .put(...strip(turns, 1))
      .put(...strip(turns, -1));
    yield;
    return yield* shop.build(g);
  }
  function strip(turns, side) {
    const n = 90,
      dye = [1, 0.86, 0.58];
    const line = (t) => {
      // from the mouth, up over the iron, and then a spiral that leans to one side
      const a = t * turns * TAU,
        r = 2.7 * (1 - 0.62 * t) + 0.25 * sin(t * 17);
      return [2.4 * t * t, 3.6 + 2.7 - r * cos(a), 0.2 + r * sin(a)];
    };
    const s = grid(6, n, (i, j) => {
      const p = line(j),
        q = line(j + 0.004),
        l = hypot(q[1] - p[1], q[2] - p[2]) || 1,
        w = 3.5 * mix(1, 0.82, j);
      return [
        [p[0] + (i - 0.5) * w * side + 0.12 * sin(i * 9 + j * 40), p[1], p[2]],
        [0, (-(q[2] - p[2]) / l) * side, ((q[1] - p[1]) / l) * side],
      ];
    });
    return [s, at(0, 0, 0), { dye, grain: 0.6, gloss: 0.35, kind: THIN, along: [0, 0.7, 0.7], fine: 1.3 }];
  }
  const shavings = [];
  for (const turns of [0.45, 0.85, 1.35, 1.9, 2.5]) shavings.push(yield* ribbon(turns));
  return {
    put(z, out, x = 0) {
      const m = at(x, 0.02, z);
      shop.put(body, m);
      if (out <= 0.02) return;
      const k = clip(out) * shavings.length,
        i = Math.min(shavings.length - 1, Math.floor(k));
      shop.put(shavings[i], on(m, at(0, 0.3, -6.1), scaled(1, mix(0.86, 1, k - i), mix(0.86, 1, k - i))), { two: false }); // prettier-ignore
    },
  };
}
