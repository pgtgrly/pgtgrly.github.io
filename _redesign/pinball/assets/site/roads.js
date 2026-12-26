/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way of the ball from one stop to the next: points on the table, and what it touches there.
// A point is [x, z] or [x, z, y]. `hit` makes a sharp corner: the ball has struck something. `flip` is a flipper that sends it off again.
import { BALL, RAMP, bumpers, ramps, targets, wires } from './table.js';
import { clamp, smooth } from './sums.js';

const high = RAMP.high + BALL;
export const city = (i) => [ramps[i % ramps.length].x, 2.3, high]; // in front of the picture, so that its name can be read
// the place on a bumper's rubber that points to a, and to b
const against = ({ x, z }, a) => {
  const d = Math.hypot(a[0] - x, a[1] - z);
  return [x + ((a[0] - x) / d) * 2.02, z + ((a[1] - z) / d) * 2.02];
};
const [one, , three] = bumpers;
const hit = (what, at, more) => ({ at, hit: what, ...more });
const way = (...at) => ({ at });
const last = targets.at(-1);

export const ROADS = [
  [
    way(-2.55, -6.6),
    hit('pop', against(one, [-2.2, -4.6]), { i: 0 }),
    hit('pop', against(three, [-2.4, -2.0]), { i: 2 }),
    hit('pop', against(one, [-2.6, -1.9]), { i: 0 }),
    way(-2.35, 0.9),
    way(-3.15, 4.2),
    way(-1.7, 8.4),
    way(-1.2, 12.4),
    hit('flip', [-1.75, 16.65], { i: 0 }),
    way(0.9, 10.6),
    way(2.25, 5.0),
  ],
  [
    way(2.25, 5.0),
    way(1.3, 7.4),
    way(-0.4, 12.2),
    hit('flip', [-2.0, 16.55], { i: 0 }),
    way(2.4, 9.2),
    way(ramps[0].x, RAMP.near + 0.1),
    way(ramps[0].x, RAMP.near - 0.5, BALL + 0.17),
    way(ramps[0].x, RAMP.top, high),
    way(...city(0)),
  ],
  [
    way(...city(0)),
    way(5.2, 1.6, high + 0.75),
    ...wires.map(([x, y, z]) => way(x, z, y)),
    hit('wood', [5.9, 12.3]),
    way(5.6, 14.1),
    way(3.6, 15.4),
    hit('flip', [0.55, 16.6], { i: 1 }),
    way(-3.2, 9.6),
    hit('drop', [targets[0].x + 0.62, targets[0].z], { i: 0 }),
  ],
  [way(last.x + 0.62, last.z), way(-5.6, 7.6), hit('bomb', [-1.95, 5.0]), way(-2.75, 5.65)],
  [way(-2.75, 5.65), way(-2.3, 9.4), way(-0.95, 14.6), way(-0.7, 18.4), way(-0.7, 21.2)],
];

// a round line through points, sharp where something is hit; as many small steps
function trace(points) {
  const out = [];
  const marks = [];
  const P = points.map(({ at: [x, z, y = BALL] }) => [x, y, z]);
  const corner = (i) => i === 0 || i === P.length - 1 || Boolean(points[i].hit);
  for (let i = 0; i < P.length - 1; i++) {
    const before = corner(i) ? P[i] : P[i - 1];
    const after = corner(i + 1) ? P[i + 1] : P[i + 2];
    const n = 24;
    for (let k = i ? 1 : 0; k <= n; k++) {
      const t = k / n;
      const [t2, t3] = [t * t, t * t * t];
      const m = (a, b) => (b - a) * 0.5;
      out.push(
        P[i].map((v, j) => {
          const [va, vb] = [m(before[j], P[i + 1][j]), m(v, after[j])];
          return (
            (2 * t3 - 3 * t2 + 1) * v +
            (t3 - 2 * t2 + t) * va +
            (3 * t2 - 2 * t3) * P[i + 1][j] +
            (t3 - t2) * vb
          );
        }),
      );
    }
    if (points[i + 1].hit) marks.push({ ...points[i + 1], step: out.length - 1 });
  }
  const far = [0];
  for (let i = 1; i < out.length; i++)
    far.push(far[i - 1] + Math.hypot(...out[i].map((v, j) => v - out[i - 1][j])));
  const all = far.at(-1);
  return { out, far, all, marks: marks.map((m) => ({ ...m, t: far[m.step] / all })) };
}

// the whole ride. at(road, t): where the ball is; marks(road): what it hits, and when
export function roads(plan = ROADS) {
  const lines = plan.map(trace);
  return {
    at(i, t) {
      const { out, far, all } = lines[i];
      const goal = clamp(t) * all;
      let [a, b] = [0, far.length - 1];
      while (b - a > 1) {
        const m = (a + b) >> 1;
        if (far[m] <= goal) a = m;
        else b = m;
      }
      const f = clamp((goal - far[a]) / (far[b] - far[a] || 1));
      return out[a].map((v, j) => v + (out[b][j] - v) * f);
    },
    marks: (i) => lines[i].marks,
  };
}
// the ball sets off slowly and is quick in the middle
export const pace = (t) => 0.35 * t + 0.65 * smooth(0, 1, t);
