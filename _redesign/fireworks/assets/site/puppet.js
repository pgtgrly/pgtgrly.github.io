/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What Botch and Fetch are made of. "Living fireworks" is a real old trade: performers in black, hung with small burning tubes, so that only the fire draws them.
// A figure is a handful of black solids. Every solid is outlined, from wherever you stand, by a row of lances along its own edge.
// Lengths are metres on the raft: x to the right, y up, z towards you.
import { mix, TAU } from './kit/shape.js';

/* what a lance burns with: the whole number says which, the fraction how brightly */
export const BURN = { gold: 0, pale: 1, ember: 2, white: 3 };

/* a place with three directions of its own */
export const place = (x = 0, y = 0, z = 0) => ({ o: [x, y, z], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] });
export const on = (f, x, y, z) => [0, 1, 2].map((i) => f.o[i] + f.x[i] * x + f.y[i] * y + f.z[i] * z);
const spin = (a, b, t) => {
  const c = Math.cos(t),
    s = Math.sin(t);
  return [a.map((v, i) => v * c + b[i] * s), b.map((v, i) => v * c - a[i] * s)];
};
// the same place moved, then turned: yaw to its left, pitch nose up, roll to its own right
export const joint = (f, [x, y, z], yaw = 0, pitch = 0, roll = 0) => {
  const g = { o: on(f, x, y, z), x: f.x, y: f.y, z: f.z };
  if (yaw) [g.z, g.x] = spin(g.z, g.x, yaw);
  if (pitch) [g.z, g.y] = spin(g.z, g.y, pitch);
  if (roll) [g.x, g.y] = spin(g.x, g.y, roll);
  return g;
};
// a place at a, with its y pointing at b
const along = (a, b) => {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d) || 1e-6,
    y = d.map((v) => v / l),
    k = Math.abs(y[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0],
    cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]],
    n = cross(y, k),
    m = Math.hypot(...n),
    x = n.map((v) => v / m);
  return [{ o: a, x, y, z: cross(x, y) }, l];
};
// where the elbow goes when a hand has to be there
export const elbow = (a, b, reach, side) => {
  const d = b.map((v, i) => v - a[i]),
    l = Math.min(Math.hypot(...d), reach * 0.999),
    out = Math.sqrt(Math.max(0, (reach * reach - l * l) / 4));
  return a.map((v, i) => (v + b[i]) / 2 + side[i] * out);
};

/* the three solids, as points on their skin: a box gone soft, a ball, a rod from 0 to 1 */
const skin = (p, nu, nv) => {
  const out = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i < (j % nv ? nu : 1); i++) {
      const a = (i / nu) * TAU,
        b = (j / nv - 0.5) * Math.PI,
        d = [Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)],
        k = d.reduce((s, v) => s + Math.abs(v) ** p, 0) ** (-1 / p);
      out.push(d.map((v) => v * k));
    }
  return out;
};
const ends = Array.from({ length: 28 }, (_, i) => {
  const a = ((i >> 1) / 14) * TAU;
  return [Math.cos(a), i & 1, Math.sin(a)];
});
export const SOFTNESS = 4.2;
const SKIN = { soft: skin(SOFTNESS, 28, 16), orb: skin(2, 20, 12), rod: ends };

/* the outline of a cloud of points, seen from the eye: the points on it, in order, the topmost first */
function edge(points, eye) {
  const P = points
      .map((p) => {
        const d = eye[2] - p[2];
        return [(p[0] - eye[0]) / d, (p[1] - eye[1]) / d, p];
      })
      .sort((a, b) => a[0] - b[0] || a[1] - b[1]),
    side = (list) => {
      const h = [];
      for (const p of list) {
        while (h.length > 1) {
          const [a, b] = h.slice(-2);
          if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
          h.pop();
        }
        h.push(p);
      }
      h.pop();
      return h;
    },
    h = [...side(P), ...side([...P].reverse())];
  let top = 0;
  h.forEach((p, i) => p[1] > h[top][1] && (top = i));
  return [...h.slice(top), ...h.slice(0, top)].map((p) => p[2]);
}

/* one frame's worth of figures: the solids to draw and the lances to burn */
export class Figures {
  constructor(max) {
    this.lances = new Float32Array(max * 4);
    this.max = max;
    this.solids = [];
    this.n = 0;
  }
  begin(eye) {
    this.eye = eye;
    this.n = 0;
    this.solids.length = 0;
  }
  // who burns next, and how: a function of the height above the deck and of the lance's number that says how brightly, from 0 to 1
  lit(f) {
    this.how = f;
  }
  spot([x, y, z], burn = BURN.gold, gain = 1) {
    if (this.n >= this.max) return;
    const [b, ember] = this.how(y, this.n);
    this.lances.set([x, y, z, b > 0.01 ? burn + 0.98 * b * gain : BURN.ember + 0.98 * ember], this.n++ * 4);
  }
  // n lances, evenly along a line
  row(line, n, burn, gain, closed) {
    const P = closed ? [...line, line[0]] : line,
      L = [0];
    for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(...P[i].map((v, k) => v - P[i - 1][k])));
    const all = L.at(-1) || 1,
      last = closed ? n : Math.max(1, n - 1);
    for (let i = 0, j = 1; i < n; i++) {
      const d = (all * i) / last;
      while (j < P.length - 1 && L[j] < d) j++;
      const t = (d - L[j - 1]) / (L[j] - L[j - 1] || 1);
      this.spot(
        P[j - 1].map((v, k) => mix(v, P[j][k], t)),
        burn,
        gain,
      );
    }
  }
  // a black solid, and n lances along the edge you see of it
  solid(shape, f, [a, b, c], n = 0, burn, gain, stuff) {
    this.solids.push([shape, f, a, b, c, stuff]);
    if (n)
      this.row(
        edge(
          SKIN[shape].map(([x, y, z]) => on(f, x * a, y * b, z * c)),
          this.eye,
        ),
        n,
        burn,
        gain,
        true,
      );
  }
  limb(a, b, r, n = 0, burn, gain) {
    const [f, l] = along(a, b);
    this.solid('rod', f, [r, l, r], n, burn, gain);
  }
}
/* flat shapes on a face: x and y as they are drawn, z how far out they stand */
export const loop = (f, w, h, r, z, x = 0, y = 0) => {
  const out = [];
  for (const [cx, cy, a] of [
    [w - r, h - r, 0],
    [r - w, h - r, 1],
    [r - w, r - h, 2],
    [w - r, r - h, 3],
  ])
    for (let i = 0; i <= 4; i++) {
      const t = ((a + i / 4) * TAU) / 4;
      out.push(on(f, x + cx + Math.cos(t) * r, y + cy + Math.sin(t) * r, z));
    }
  return out;
};
// an eye: a tall bar that closes to a line, and bends to a ^ when its owner is pleased
export const eye = (fig, f, [x, y, z], w, h, cols, rows, { open = 1, glad = 0, dx = 0, dy = 0 }) => {
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const u = cols > 1 ? (i / (cols - 1)) * 2 - 1 : 0,
        v = (j / (rows - 1)) * 2 - 1;
      fig.spot(
        on(
          f,
          x + dx + mix(u * w, v * h * 0.72, glad),
          y + dy + mix(v * h * Math.max(0.1, open), h * (0.42 - 0.85 * Math.abs(v)) + u * w * 0.8, glad),
          z,
        ),
        BURN.white,
      );
    }
};
