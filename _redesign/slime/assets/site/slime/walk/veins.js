/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The net of tubes, as strokes with a smooth bend at every point: the two widest go through, the others flow into them.
import { clamp, mix, smooth } from '../../kit/shape.js';
import { small } from '../page.js';
import { NEVER, NEAR } from '../mould/grid.js';
import { trip, fromNet } from './trip.js';

const MOST = 14000,
  THICK = small ? 11.5 : 14.5,
  AHEAD = 2900,
  CLOSE = 700; // nearer than this a bend is drawn in more pieces
const list = new Float32Array(8 * MOST);
let n = 0;

const radius = (v) =>
  v < 0.13 ? 0 : THICK * (0.18 + 0.82 * Math.pow(v / 1.35, 0.66)) * smooth(0.06, 0.24, v);
const put = (a, b, r0, r1, kin, flow) => {
  if (n < MOST) list.set([fromNet(a[0]), -a[1], fromNet(b[0]), -b[1], r0, r1, kin, flow], n++ * 8);
};
// from a to c, bending towards b. fa, fc: which way it flows in the first half and in the second
const bend = (a, b, c, ra, rc, kin, fa, fc, pieces) => {
  let p = a,
    r = ra;
  for (let i = 1; i <= pieces; i++) {
    const u = i / pieces,
      v = 1 - u,
      q = [0, 1].map((k) => v * v * a[k] + 2 * v * u * b[k] + u * u * c[k]),
      s = mix(ra, rc, u);
    put(p, q, r, s, kin, u < 0.5 ? fa : fc);
    p = q;
    r = s;
  }
};
// the tubes at a point, the widest first: { to: halfway to the other end, r, flow: away from here }
const tubes = (a, i) => {
  const { x, y, wet, D, Q, ends, kin, cols, t } = trip.net,
    out = [],
    young = smooth(0.1, 1.5, t - wet[a]),
    add = (e, o, way) => {
      if (o < 0 || wet[o] >= NEVER || kin[o] !== kin[a]) return;
      const r = radius(D[e]) * young;
      if (r)
        out.push({
          to: [(x[a] + x[o]) / 2, (y[a] + y[o]) / 2],
          r,
          flow: way * (clamp(Q[e] * 2.2, -1, 1) || 0.02),
        });
    };
  for (let k = 0; k < NEAR.length; k++) {
    add(a * 4 + k, ends[a * 4 + k], 1);
    const o = a - NEAR[k][0] - NEAR[k][1] * cols,
      column = i - NEAR[k][0];
    if (column >= 0 && column < cols && o >= 0 && ends[o * 4 + k] === a) add(o * 4 + k, o, -1);
  }
  return out.sort((p, q) => q.r - p.r);
};
const point = (a, i, pieces) => {
  const { x, y, kin } = trip.net,
    here = [x[a], y[a]],
    whose = kin[a],
    [first, second, ...more] = tubes(a, i);
  if (!first) return;
  if (!second) return put(first.to, here, first.r, first.r * 0.7, whose, -first.flow);
  bend(first.to, here, second.to, first.r, second.r, whose, -first.flow, second.flow, pieces);
  const along = ({ to }, v) => (v[0] - here[0]) * (to[0] - here[0]) + (v[1] - here[1]) * (to[1] - here[1]);
  for (const o of more) {
    const into = along(first, o.to) < along(second, o.to) ? first.to : second.to,
      end = [0, 1].map((k) => mix(here[k], into[k], 0.55));
    bend(o.to, here, end, o.r, o.r * 0.9, whose, -o.flow, -o.flow, pieces > 2 ? 3 : 2);
  }
};
export const draw = (view) => {
  const { net, d } = trip,
    { wet, cols, rows, g } = net,
    j0 = clamp(((d - 160) / g) | 0, 1, rows - 2),
    j1 = clamp(((d + AHEAD) / g) | 0, 1, rows - 2);
  n = 0;
  for (let j = j0; j <= j1; j++)
    for (let i = 0; i < cols; i++)
      if (wet[j * cols + i] < NEVER) point(j * cols + i, i, j * g - d < CLOSE ? 4 : 2);
  view.veins(list, n);
};
