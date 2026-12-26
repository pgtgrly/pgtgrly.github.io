/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The outline of every kind of thing, from the front and from the back and tilted a few ways, as points spread evenly over it. solve.js tries these against the picture.
import * as T from './kit/three.min.js';
import { THINGS, build, stock } from './things.js';
import { SMALLER } from './picture.js';
import { rng } from './kit/shape.js';

export const V = (x, y, z) => new T.Vector3(x, y, z);
export const items = stock();
export const say = (...a) => console.log(...a);
export const TILTS = [
  [0, 0],
  [0.22, 0.08],
  [-0.22, 0.1],
  [0.4, -0.12],
  [-0.4, -0.1],
  [0.08, 0.3],
  [-0.12, -0.32],
  [0.18, -0.26],
];
const types = Object.keys(THINGS),
  MG = 44;
const cv = document.createElement('canvas'),
  SS = 176;
cv.width = cv.height = SS;
const cx = cv.getContext('2d', { willReadFrequently: true }),
  shape = {};
for (const t of types) {
  const g = build(t),
    p = g.attributes.position,
    I = g.index.array,
    bb = g.boundingBox,
    hx = bb.max.x,
    hy = bb.max.y,
    hz = bb.max.z,
    R = g.boundingSphere.radius,
    ln = hy > hx ? 1 : 0,
    L = Math.max(hx, hy),
    rr = Math.max(Math.min(hx, hy), hz),
    n = Math.max(1, Math.min(6, Math.round(L / rr))),
    balls = [];
  for (let i = 0; i < n; i++) {
    const c = n === 1 ? 0 : -L + rr + ((2 * L - 2 * rr) * i) / (n - 1);
    balls.push([ln ? 0 : c, ln ? c : 0, 0, rr * 0.8]);
  }
  shape[t] = {
    R,
    balls,
    sides: [0, 1].map((flip) =>
      TILTS.map(([a, b]) => {
        const q = new T.Quaternion().setFromEuler(new T.Euler(b, a, 0));
        if (flip) q.multiply(new T.Quaternion(0, 1, 0, 0));
        const v = V(),
          pts = new Float32Array(p.count * 2),
          r = R * 1.02,
          S = SS;
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i).applyQuaternion(q);
          pts[i * 2] = ((v.x / r) * 0.5 + 0.5) * S;
          pts[i * 2 + 1] = (0.5 - (v.y / r) * 0.5) * S;
        }
        cx.clearRect(0, 0, S, S);
        cx.fillStyle = cx.strokeStyle = '#000';
        cx.lineWidth = 0.5;
        cx.beginPath();
        for (let i = 0; i < I.length; i += 3) {
          const a = I[i] * 2,
            b = I[i + 1] * 2,
            c = I[i + 2] * 2,
            ar =
              (pts[b] - pts[a]) * (pts[c + 1] - pts[a + 1]) - (pts[c] - pts[a]) * (pts[b + 1] - pts[a + 1]),
            [d, e] = ar > 0 ? [b, c] : [c, b];
          cx.moveTo(pts[a], pts[a + 1]);
          cx.lineTo(pts[d], pts[d + 1]);
          cx.lineTo(pts[e], pts[e + 1]);
          cx.closePath();
        }
        cx.fill();
        cx.stroke();
        const d = cx.getImageData(0, 0, S, S).data,
          k = S / MG,
          out = [];
        for (let y = 0; y < MG; y++)
          for (let x = 0; x < MG; x++) {
            let s = 0;
            for (let j = 0; j < k; j++)
              for (let i = 0; i < k; i++) s += d[((y * k + j) * S + x * k + i) * 4 + 3] > 100;
            if (s > k * k * 0.4) out.push([(((x + 0.5) / MG) * 2 - 1) * r, (1 - ((y + 0.5) / MG) * 2) * r]);
          }
        const rn = rng(5);
        for (let i = out.length - 1; i > 0; i--) {
          const j = (rn() * (i + 1)) | 0;
          [out[i], out[j]] = [out[j], out[i]];
        }
        const f = new Float32Array(out.length * 2);
        out.forEach((o, i) => {
          f[i * 2] = o[0];
          f[i * 2 + 1] = o[1];
        });
        return { q, pts: f, n: out.length, area: out.length * ((2 * r) / MG) ** 2, cell: (2 * r) / MG };
      }),
    ),
  };
}
for (const s of Object.values(shape)) {
  const m = s.sides[0][0],
    xs = [],
    ys = [];
  for (let i = 0; i < m.n; i++) {
    xs.push(m.pts[i * 2]);
    ys.push(m.pts[i * 2 + 1]);
  }
  s.solid = m.area / ((Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys))) > 0.6;
}
say('solid:', types.filter((t) => shape[t].solid).join(' '));
const cutDown = (o, k) =>
  Object.fromEntries(
    Object.entries(o).map(([t, s]) => [
      t,
      {
        ...s,
        R: s.R * k,
        balls: s.balls.map((b) => b.map((v) => v * k)),
        sides: s.sides.map((a) =>
          a.map((m) => ({ ...m, pts: m.pts.map((v) => v * k), area: m.area * k * k, cell: m.cell * k })),
        ),
      },
    ]),
  );
export const shapes = { wide: shape, tall: cutDown(shape, SMALLER) };
