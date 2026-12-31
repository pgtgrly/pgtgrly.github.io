/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A galloper, carved from lime wood in the middle of a leap, painted and gilded. It looks along +z, its pole goes through 0, 0.
// In three grades: 2 for the ones whose heads pass the glass, 1 for the rest, 0 for a weak card.
import { solids } from './solids.js';
import { carve, egg, limb, block, melt, less } from './carve.js';
import { OF } from './stuff.js';
import { sin, cos, abs, PI } from './paintbox.js';

const barrel = melt(
  0.22,
  egg([0, 0, 0.02], [0.25, 0.28, 0.6]),
  egg([0, 0.03, 0.44], [0.24, 0.32, 0.27]),
  egg([0, 0.07, -0.48], [0.27, 0.31, 0.32]),
);
const neck = melt(
  0.16,
  limb([0, 0.12, 0.52], [0, 0.44, 0.78], 0.23, 0.16, 0.72),
  limb([0, 0.44, 0.78], [0, 0.82, 0.84], 0.17, 0.115, 0.7),
);
const face = melt(
  0.07,
  egg([0, 0.8, 0.93], [0.088, 0.135, 0.135]),
  limb([0, 0.82, 0.95], [0, 0.63, 1.2], 0.1, 0.062, 0.8),
  egg([0, 0.605, 1.235], [0.062, 0.062, 0.075]),
  limb([0, 0.7, 0.98], [0, 0.55, 1.14], 0.062, 0.034, 0.9),
);
const head = less(face, block([0, 0.57, 1.235], [0.09, 0.011, 0.1], 0.005), 0.02);
// legs: tucked under the chest in front, thrown out behind. [y, z] from joint to joint, and how thick
const LEGS = [
  [[0.13, 0.15, 0.14, 0.13], [[-0.08, 0.5], [-0.2, 0.86], [-0.47, 0.78], [-0.56, 0.72]], [0.13, 0.062, 0.042, 0.05]],
  [[-0.13, -0.15, -0.14, -0.13], [[-0.08, 0.5], [-0.12, 0.93], [-0.33, 1.08], [-0.43, 1.09]], [0.13, 0.062, 0.042, 0.05]],
  [[0.15, 0.16, 0.15, 0.15], [[-0.04, -0.5], [-0.3, -0.52], [-0.4, -0.9], [-0.68, -1.02]], [0.17, 0.1, 0.055, 0.046]],
  [[-0.15, -0.16, -0.15, -0.15], [[-0.04, -0.5], [-0.27, -0.6], [-0.33, -1], [-0.58, -1.18]], [0.17, 0.1, 0.055, 0.046]],
]; // prettier-ignore
const HOOVES = [
  [0.13, [-0.53, 0.74], [-0.62, 0.68]],
  [-0.13, [-0.4, 1.09], [-0.5, 1.1]],
  [0.15, [-0.65, -1.01], [-0.745, -1.05]],
  [-0.15, [-0.555, -1.17], [-0.65, -1.21]],
];

export function horse(grade) {
  const s = solids(),
    cell = [0.115, 0.07, 0.046][grade],
    pick = (...v) => v[grade];
  const make = (d, a, b, of, k = 1, paint) => s.mesh(carve(d, a, b, cell * k), of, paint);
  const coat = (p) => ({ of: OF.horse, u: p[2], v: p[1] });
  const bones = LEGS.map(([x, line, r]) =>
    line.slice(1).map((b, i) => limb([x[i], ...line[i]], [x[i + 1], ...b], r[i], r[i + 1])),
  );
  if (grade)
    make(melt(0.1, melt(0.12, barrel, neck), melt(0.07, ...bones.flat())), [-0.34, -0.74, -1.26], [0.34, 0.98, 1.18], 0, 1, coat); // prettier-ignore
  else {
    make(melt(0.12, barrel, neck), [-0.34, -0.42, -0.9], [0.34, 0.98, 1.05], 0, 1, coat);
    // thin legs would get lost between the points
    s.marked(([, y, z]) => [z, y], () => {
      for (const [x, line, r] of LEGS) s.pipe(line.map((p, i) => [x[i], ...p]), (t) => r[Math.round(t * 3)] * 1.05, OF.horse, { round: 5 }); // prettier-ignore
    }); // prettier-ignore
  }
  make(head, [-0.13, 0.48, 0.74], [0.13, 1, 1.34], 0, pick(0.58, 0.6, 0.5), coat);
  for (const x of [-1, 1])
    s.marked(([, y, z]) => [z, y], () => s.pipe([[x * 0.055, 0.9, 0.86], [x * 0.064, 0.98, 0.885], [x * 0.08, 1.07, 0.9]], (t) => 0.036 * (1 - t * 0.85), OF.horse, { round: pick(4, 5, 8) })); // prettier-ignore
  for (const [x, a, b] of HOOVES) s.pipe([[x, ...a], [x, ...b]], (t) => 0.052 + 0.018 * t, OF.gold, { round: pick(5, 7, 12), ends: grade > 0 }); // prettier-ignore

  // the mane streams back in locks, all of them on one side; forelock and tail as well
  const lock = (points, r) =>
    points.slice(1).map((b, i) => limb(points[i], b, r * (1 - i / points.length), r * (1 - (i + 1) / points.length) + 0.006, 0.8)); // prettier-ignore
  const manes = [],
    tails = [],
    many = pick(6, 8, 8);
  for (let i = 0; i < many; i++) {
    const t = i / (many - 1),
      y = 0.98 - 0.72 * t,
      z = 0.86 - 0.16 * t - 0.16 * sin(t * PI),
      w = 0.05 * sin(i * 2.4);
    manes.push([[[0, y, z], [0.09, y + 0.03, z - 0.13], [0.15 + w, y - 0.09 + w, z - 0.25], [0.13, y - 0.13, z - 0.38 - w]], 0.062]); // prettier-ignore
  }
  manes.push([[[0, 1, 0.9], [0.03, 0.96, 1], [0.05, 0.86, 1.06]], 0.045]); // prettier-ignore
  for (let i = 0; i < pick(4, 6, 6); i++) {
    const a = (i / pick(4, 6, 6)) * PI * 2;
    tails.push([[[0, 0.16, -0.76], [0.04 * sin(a), 0.17 + 0.03 * cos(a), -0.95], [0.09 * sin(a), 0.02 + 0.07 * cos(a), -1.14], [0.11 * sin(a + 0.5), -0.26 + 0.09 * cos(a), -1.24 - 0.05 * cos(a)], [0.06 * sin(a), -0.44 + 0.12 * cos(a), -1.38]], 0.06]); // prettier-ignore
  }
  if (grade < 2) {
    // each lock a flat horn
    for (const [line, r] of [...manes, ...tails]) s.pipe(line, (t) => r * 1.35 * (1 - t * 0.94), OF.mane, { round: pick(3, 5), flat: 0.7 }); // prettier-ignore
  } else {
    make(
      melt(0.035, ...manes.flatMap((m) => lock(...m))),
      [-0.1, 0.05, 0.2],
      [0.3, 1.08, 1.14],
      OF.mane,
      0.62,
    );
    make(melt(0.04, ...tails.flatMap((m) => lock(...m))), [-0.2, -0.66, -1.5], [0.2, 0.28, -0.7], OF.mane, 0.75); // prettier-ignore
  }

  // saddle cloth, saddle, straps, bridle
  const trunk = melt(0.12, barrel, neck),
    on = (k) => (x, y, z) => trunk(x, y, z) - k;
  // a piece of cloth lies on the back: rows across it, each point pushed out until it is on the skin
  const drape = (z0, z1, low, k, of, rows, columns) =>
    s.grid(rows, columns, (i, j) => {
      const z = z0 + (z1 - z0) * i,
        a = (j - 0.5) * 2 * low,
        d = [sin(a), cos(a)];
      let r = 0.6;
      for (let n = 0; n < 14; n++) r -= on(k)(d[0] * r, d[1] * r, z) * 0.9;
      const e = 0.02,
        p = [d[0] * r, d[1] * r, z],
        f = on(k),
        n = [f(p[0] + e, p[1], z) - f(p[0] - e, p[1], z), f(p[0], p[1] + e, z) - f(p[0], p[1] - e, z), f(p[0], p[1], z + e) - f(p[0], p[1], z - e)]; // prettier-ignore
      s.put(p, n, of, j, i);
    });
  drape(-0.36, 0.26, 1.72, 0.022, OF.tint2, pick(3, 6, 10), pick(6, 12, 22));
  for (const [a, b] of [[-0.39, -0.34], [0.24, 0.29]]) drape(a, b, 1.75, 0.034, OF.gold, 1, pick(6, 12, 22)); // prettier-ignore
  for (const x of [-1, 1]) {
    const line = [];
    for (let i = 0; i <= 5; i++) {
      const z = -0.36 + 0.62 * (i / 5);
      let r = 0.6;
      for (let n = 0; n < 14; n++) r -= on(0.03)(x * sin(1.73) * r, cos(1.73) * r, z) * 0.9;
      line.push([x * sin(1.73) * r, cos(1.73) * r, z]);
    }
    s.pipe(line, 0.02, OF.gold, { round: pick(3, 5, 6) });
  }
  if (grade > 1)
    make(melt(0.09, egg([0, 0.3, -0.04], [0.2, 0.075, 0.24]), egg([0, 0.4, -0.27], [0.17, 0.1, 0.05]), egg([0, 0.4, 0.15], [0.07, 0.1, 0.05])), [-0.24, 0.18, -0.36], [0.24, 0.54, 0.24], OF.crimson, 0.75); // prettier-ignore
  else {
    s.egg([0, 0.31, -0.04], [0.19, 0.09, 0.25], OF.crimson, { fine: pick(4, 6) });
    s.egg([0, 0.4, -0.27], [0.17, 0.1, 0.05], OF.crimson, { fine: pick(3, 5) });
  }
  const chest = [],
    n = pick(5, 9, 11);
  for (let i = 0; i <= n; i++) {
    const a = (i / n - 0.5) * 2.5;
    chest.push([0.272 * sin(a), 0.1 + 0.1 * abs(sin(a)), 0.44 + 0.3 * cos(a)]);
  }
  s.pipe(chest, 0.022, OF.gold, { round: pick(3, 5, 6) });
  if (grade) for (const [i, p] of chest.entries()) if (i % 2) s.egg(p, [0.04, 0.04, 0.04], i % 4 === 1 ? OF.jewel : OF.gold, { fine: pick(3, 4, 6) }); // prettier-ignore
  const strap = (from, to, r = 0.012) => s.pipe([from, to], r, OF.gold, { round: pick(3, 4, 5) });
  for (const x of [-1, 1]) {
    strap([x * 0.082, 0.9, 0.86], [x * 0.092, 0.7, 0.99]);
    strap([x * 0.092, 0.72, 0.98], [x * 0.066, 0.62, 1.17]);
    s.egg([x * 0.079, 0.825, 1.005], [0.018, 0.026, 0.026], OF.screen, { fine: pick(3, 5, 8) });
    if (!grade) continue;
    s.egg([x * 0.09, 0.71, 0.99], [0.026, 0.026, 0.026], OF.jewel, { fine: pick(3, 4, 6) });
    s.egg([x * 0.042, 0.628, 1.285], [0.012, 0.016, 0.012], OF.hoof, { fine: 4 });
    s.pipe([[x * 0.066, 0.61, 1.17], [x * 0.17, 0.42, 0.78], [x * 0.1, 0.42, 0.2]], 0.011, OF.crimson, { round: 5 }); // prettier-ignore
  }
  s.pipe([[-0.085, 0.9, 0.96], [0, 0.95, 0.985], [0.085, 0.9, 0.96]], 0.014, OF.gold, { round: pick(3, 5, 5) }); // prettier-ignore
  s.pipe([[-0.07, 0.68, 1.12], [0, 0.735, 1.16], [0.07, 0.68, 1.12]], 0.013, OF.gold, { round: pick(3, 5, 5) }); // prettier-ignore
  s.egg([0, 0.965, 0.98], [0.035, 0.05, 0.02], OF.jewel, { fine: pick(3, 4, 6) });
  // the pole, twisted brass
  const turns = 26;
  s.grid(pick(10, 34, 90), pick(4, 6, 10), (i, j) => {
    const a = j * PI * 2,
      t = i * turns,
      k = grade ? 0.16 : 0,
      r = 0.034 * (1 + k * cos(2 * a - t * 2));
    s.put([r * sin(a), -1.9 + 5.3 * i, 0.02 + r * cos(a)], [sin(a) + 2 * k * sin(2 * a - t * 2) * cos(a), 0.2, cos(a) - 2 * k * sin(2 * a - t * 2) * sin(a)], OF.brass); // prettier-ignore
  });
  return s;
}
