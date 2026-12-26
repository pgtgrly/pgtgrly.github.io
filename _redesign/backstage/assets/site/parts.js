/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The stock room: timber, rope, lamps, sandbags and everything a stagehand leaves lying about.
import * as T from './kit/three.min.js';
import { V, at, ball, box, can, turn, geo } from './kit/geo.js';
import { TAU, rng } from './kit/shape.js';
import { piece, join, stock } from './wood.js';
import { loaded } from './faces.js';
await loaded;
const X = V(),
  Y = V(),
  Z = V(),
  M = new T.Matrix4();
export const wood = (w, h, d, o = {}) =>
  piece(box(w, h, d, o.r ?? 0.012, 1), {
    k: 'pine',
    rough: 0.74,
    dir: w >= h && w >= d ? 'x' : h >= d ? 'y' : 'z',
    ...o,
  });
// a length of timber from a to b, w wide and h deep. "over" is the way its wide face looks
export function beam(a, b, w = 0.12, h = 0.12, o = {}) {
  a = V(...a);
  b = V(...b);
  X.subVectors(b, a);
  const L = X.length();
  X.normalize();
  Z.set(...(o.over || (Math.abs(X.z) > 0.9 ? [0, 1, 0] : [0, 0, 1])));
  Y.crossVectors(Z, X).normalize();
  Z.crossVectors(X, Y);
  const g = piece(box(L, w, h, o.r ?? 0.012, 1), { k: 'pine', rough: 0.74, dir: 'x', ...o });
  g.applyMatrix4(M.makeBasis(X, Y, Z).setPosition(a.add(b).multiplyScalar(0.5)));
  return g;
}
export const iron = (g, o = {}) => piece(g, { k: 'iron', c: '#4b4d52', rough: 0.42, metal: 0.85, ...o }),
  dull = (g, c, o = {}) => piece(g, { k: 'paint', c, rough: 0.6, ...o });
export const bolt = (x, y, z) => iron(at(can(0.035, 0.035, 0.04, 6), x, y, z, Math.PI / 2, 0, 0)); // looks along z
export const castor = (x, y, z) =>
  join([
    dull(at(can(0.13, 0.13, 0.08, 22), x, y + 0.13, z, 0, 0, Math.PI / 2), '#1b1a1c', { rough: 0.85 }),
    iron(at(can(0.05, 0.05, 0.1, 12), x, y + 0.13, z, 0, 0, Math.PI / 2)),
    iron(at(box(0.13, 0.12, 0.03), x, y + 0.23, z + 0.02)),
  ]);
export const ladder = (x, y0, y1, z, w = 0.42) => {
  const g = [
    beam([x - w / 2, y0, z], [x - w / 2, y1, z], 0.06, 0.09),
    beam([x + w / 2, y0, z], [x + w / 2, y1, z], 0.06, 0.09),
  ];
  for (let y = y0 + 0.22; y < y1; y += 0.24)
    g.push(piece(at(can(0.024, 0.024, w, 8), x, y, z, 0, 0, Math.PI / 2), { k: 'pine', dir: 'x' }));
  return g;
};
export const bag = (x, y, z, s = 1, ry = 0) => {
  const g = ball(1, 26, 18),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i),
      b = p.getY(i),
      c = p.getZ(i),
      pinch = b > 0.55 ? 1 - (b - 0.55) * 1.55 : 1;
    p.setXYZ(
      i,
      a * 0.23 * pinch * (1 + 0.05 * Math.sin(b * 9 + a * 5)),
      (b < 0 ? b * 0.75 : b) * 0.2 + 0.15,
      c * 0.16 * pinch * (1 + 0.06 * Math.sin(b * 7 + c * 6 + 1)),
    );
  }
  g.computeVertexNormals();
  return [
    piece(at(g, x, y, z, 0, ry, 0, s), { k: 'sack', c: '#a08455', rough: 0.95, dir: 'y' }),
    piece(at(new T.TorusGeometry(0.055, 0.018, 8, 16), x, y + 0.33 * s, z, Math.PI / 2 - 0.2, 0, 0, s), {
      k: 'rope',
      c: '#b99763',
      rough: 0.9,
    }),
  ];
};
export const coil = (x, y, z, s = 1) =>
  [0, 1, 2, 3].map((i) =>
    piece(
      at(
        new T.TorusGeometry(0.2 - i * 0.012, 0.032, 7, 30),
        x + Math.sin(i * 2) * 0.014,
        y + 0.03 + i * 0.05,
        z + Math.cos(i * 3) * 0.014,
        Math.PI / 2 + Math.sin(i * 5) * 0.05,
        0,
        0,
        s,
      ),
      { k: 'rope', c: '#c39e66', rough: 0.9 },
    ),
  );
export const tin = (x, y, z, c, s = 1) => [
  iron(at(can(0.1, 0.1, 0.2, 22), x, y + 0.1 * s, z, 0, 0, 0, s), { c: '#8b8c90', rough: 0.35 }),
  dull(at(can(0.092, 0.092, 0.01, 20), x, y + 0.197 * s, z, 0, 0, 0, s), c, { rough: 0.2 }),
  dull(at(box(0.03, 0.09, 0.012), x + 0.06 * s, y + 0.15 * s, z + 0.085 * s, 0, 0.6, 0, s), c, {
    rough: 0.25,
  }),
];
export const crate = (x, y, z, w = 0.5, h = 0.4, d = 0.42, ry = 0) => {
  const g = [];
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      g.push(wood(w, h / 3 - 0.02, 0.03, { c: '#d9b98a' }).translate(0, ((i + 0.5) * h) / 3, (s * d) / 2));
      g.push(
        wood(0.03, h / 3 - 0.02, d, { c: '#d3b284' }).translate(s * (w / 2 - 0.02), ((i + 0.5) * h) / 3, 0),
      );
    }
  for (let i = 0; i < 4; i++)
    g.push(wood(w, 0.025, d / 4 - 0.015, { c: '#dcbc8c' }).translate(0, h, ((i - 1.5) * d) / 4));
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      g.push(wood(0.05, h, 0.05).translate(a * (w / 2 - 0.05), h / 2, b * (d / 2 - 0.04)));
  return g.map((q) => at(q, x, y, z, 0, ry, 0));
};
export const pulley = (x, y, z) => [
  iron(at(can(0.1, 0.1, 0.05, 20), x, y, z, 0, 0, Math.PI / 2), { c: '#6d5a3a', rough: 0.5, metal: 0.3 }),
  ...[-1, 1].map((s) => dull(at(box(0.012, 0.3, 0.11, 0.005, 1), x + s * 0.034, y + 0.04, z), '#3c2a1a')),
  iron(at(new T.TorusGeometry(0.04, 0.011, 6, 14), x, y + 0.22, z)),
];
// a tin lamp that looks along +z. The bulb is separate, because it glows
export const lampShade = () =>
  join([
    piece(
      at(
        turn(
          [
            [0.05, -0.2],
            [0.06, -0.2],
            [0.07, -0.12],
            [0.19, 0.05],
            [0.205, 0.06],
            [0.196, 0.06],
            [0.06, -0.11],
            [0.05, -0.19],
          ],
          28,
        ),
        0,
        0,
        0,
        Math.PI / 2,
        0,
        0,
      ),
      { k: 'paint', c: '#23262b', rough: 0.4, metal: 0.3 },
    ),
    iron(at(can(0.05, 0.055, 0.12, 14), 0, 0, -0.24, Math.PI / 2, 0, 0)),
    iron(at(box(0.03, 0.3, 0.03), 0, -0.16, -0.2)),
  ]);
export const bulb = () => at(ball(0.075, 16, 12), 0, 0, -0.01);
export const G = {
  // things for hands
  mug: () =>
    join([
      dull(
        at(
          turn(
            [
              [0, 0],
              [0.045, 0],
              [0.05, 0.01],
              [0.05, 0.1],
              [0.043, 0.1],
              [0.042, 0.02],
              [0, 0.02],
            ],
            20,
          ),
          0,
          -0.05,
          0,
        ),
        '#e8e1d2',
        { rough: 0.3 },
      ),
      dull(at(new T.TorusGeometry(0.03, 0.009, 6, 14), 0.056, 0, 0), '#e8e1d2', { rough: 0.3 }),
      dull(at(can(0.043, 0.043, 0.005, 16), 0, 0.035, 0), '#2a1509', { rough: 0.1 }),
    ]),
  bread: () =>
    join([
      piece(at(box(0.2, 0.03, 0.15, 0.014, 2), 0, 0.032, 0), { k: 'paint', c: '#c98f4c', rough: 0.9 }),
      dull(at(box(0.205, 0.012, 0.155, 0.005, 1), 0, 0.008, 0), '#7fae3c'),
      dull(at(box(0.2, 0.014, 0.15, 0.005, 1), 0, -0.006, 0), '#d8472c', { rough: 0.4 }),
      piece(at(box(0.2, 0.03, 0.15, 0.014, 2), 0, -0.03, 0), { k: 'paint', c: '#c98f4c', rough: 0.9 }),
    ]),
  board: () =>
    join([
      wood(0.2, 0.28, 0.012, { k: 'ply', c: '#a8794e' }),
      dull(at(box(0.17, 0.23, 0.004), 0, -0.01, 0.008), '#f4f1e8', { rough: 0.9 }),
      iron(at(box(0.07, 0.03, 0.014), 0, 0.13, 0.01)),
      ...[0, 1, 2, 3, 4].map((i) =>
        dull(
          at(box(0.12 - (i % 2) * 0.04, 0.006, 0.002), -0.01 - (i % 2) * 0.02, 0.06 - i * 0.035, 0.011),
          '#4a4a50',
        ),
      ),
    ]),
  paper: () => {
    const g = [];
    for (const s of [-1, 1]) {
      g.push(dull(at(box(0.17, 0.25, 0.004), s * 0.083, 0, 0, 0, s * -0.32, 0), '#e9e4d6', { rough: 0.95 }));
      for (let i = 0; i < 9; i++)
        g.push(
          dull(
            at(
              box(i < 2 ? 0.13 : 0.12 - ((i * 7) % 3) * 0.012, i < 2 ? 0.014 : 0.006, 0.002),
              s * 0.083,
              0.095 - i * 0.023,
              0,
              0,
              s * -0.32,
              0,
            ).translate(0, 0, -0.004),
            '#55524c',
          ),
        );
      for (let i = 0; i < 6; i++)
        g.push(
          dull(
            at(box(0.13, 0.012, 0.002), s * 0.083, 0.09 - i * 0.035, 0, 0, s * -0.32, 0).translate(
              0,
              0,
              0.004,
            ),
            i ? '#77736a' : '#222',
          ),
        );
    }
    return join(g);
  },
  broom: () =>
    join([
      piece(at(can(0.016, 0.016, 1.05, 8), 0, 0.5, 0), { k: 'pine', dir: 'y' }),
      wood(0.3, 0.05, 0.07).translate(0, -0.03, 0),
      piece(at(box(0.29, 0.12, 0.06, 0.01, 1), 0, -0.11, 0), { k: 'sack', c: '#c79a4d', dir: 'y' }),
    ]),
  hammer: () =>
    join([
      piece(at(can(0.014, 0.016, 0.3, 8), 0, 0.08, 0), { k: 'pine', dir: 'y' }),
      iron(at(box(0.05, 0.05, 0.14, 0.01, 1), 0, 0.24, 0)),
    ]),
  saw: () =>
    join([
      iron(at(box(0.5, 0.1, 0.008), 0.28, 0, 0), { c: '#b9bdc4', rough: 0.25 }),
      wood(0.12, 0.13, 0.03, { c: '#a85f2e' }),
    ]),
  horn: () =>
    join([
      dull(
        at(
          turn(
            [
              [0.012, 0],
              [0.02, 0.05],
              [0.03, 0.16],
              [0.09, 0.3],
              [0.1, 0.31],
              [0.085, 0.3],
              [0.02, 0.15],
              [0, 0.02],
            ],
            22,
          ),
          0,
          0,
          0,
          Math.PI / 2,
          0,
          0,
        ),
        '#b3240f',
        { rough: 0.35 },
      ),
      dull(at(box(0.02, 0.09, 0.03), 0, -0.05, 0.08), '#1b1b1e'),
    ]),
  brush: () =>
    join([
      piece(at(can(0.012, 0.009, 0.2, 8), 0, 0.06, 0), { k: 'pine', dir: 'y' }),
      iron(at(box(0.05, 0.05, 0.02), 0, 0.17, 0)),
      dull(at(box(0.048, 0.07, 0.016), 0, 0.225, 0), '#f3f1ea', { rough: 0.5 }),
    ]),
  book: () =>
    join([
      dull(at(box(0.14, 0.2, 0.012), -0.07, 0, 0, 0, 0.3, 0), '#2f5a3a'),
      dull(at(box(0.14, 0.2, 0.012), 0.07, 0, 0, 0, -0.3, 0), '#2f5a3a'),
      dull(at(box(0.125, 0.18, 0.012), -0.066, 0, 0.01, 0, 0.3, 0), '#f2ecdc'),
      dull(at(box(0.125, 0.18, 0.012), 0.066, 0, 0.01, 0, -0.3, 0), '#f2ecdc'),
    ]),
  tape: () =>
    join([
      dull(at(box(0.09, 0.09, 0.05, 0.012, 2), 0, 0, 0), '#d59a1c', { rough: 0.35 }),
      dull(at(can(0.03, 0.03, 0.054, 14), 0, 0, 0, Math.PI / 2, 0, 0), '#1b1b1e'),
    ]),
  match: () => join([piece(at(can(0.006, 0.006, 0.16, 5), 0, 0.06, 0), { k: 'pine', dir: 'y' })]),
};
// writing in chalk or pencil on whatever is there. A picture drawn by code, laid a hair above the wood
export class Mark {
  constructor(w, h, draw, { px = 90, c = '#f3efe4', mat = {} } = {}) {
    const k = (this.k = document.createElement('canvas'));
    k.width = Math.round(w * px);
    k.height = Math.round(h * px);
    this.x = k.getContext('2d');
    this.px = px;
    this.w = w;
    this.h = h;
    this.c = c;
    this.t = new T.CanvasTexture(k);
    this.t.colorSpace = T.SRGBColorSpace;
    this.t.anisotropy = 8;
    this.mesh = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshStandardMaterial({
        map: this.t,
        transparent: true,
        roughness: 1,
        metalness: 0,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
        ...mat,
      }),
    );
    this.mesh.receiveShadow = true;
    this.redo(draw);
  }
  redo(draw) {
    const { x, px, w, h } = this;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, x.canvas.width, x.canvas.height);
    x.setTransform(px, 0, 0, px, 0, 0);
    x.fillStyle = x.strokeStyle = this.c;
    x.lineCap = x.lineJoin = 'round';
    draw(x, w, h);
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'destination-out';
    const r = rng(7);
    for (let i = 0; i < (x.canvas.width * x.canvas.height) / 26; i++) {
      x.fillStyle = `rgba(0,0,0,${0.25 + r() * 0.6})`;
      x.fillRect(r() * x.canvas.width, r() * x.canvas.height, 1 + r() * 2.4, 1);
    }
    x.globalCompositeOperation = 'source-over';
    this.t.needsUpdate = true;
  }
}
export const HANDWRITING = "'Shadows Into Light Two', cursive";

// ropes that hang and pull. Give each one its two ends and how slack it is; or a list of points to run through
export class Ropes {
  constructor(n, seg = 22, sides = 6) {
    this.n = n;
    this.seg = seg;
    this.sides = sides;
    const nv = n * (seg + 1) * (sides + 1),
      I = [];
    for (let r = 0; r < n; r++)
      for (let i = 0; i < seg; i++)
        for (let j = 0; j < sides; j++) {
          const a = r * (seg + 1) * (sides + 1) + i * (sides + 1) + j,
            b = a + sides + 1;
          I.push(a, a + 1, b, a + 1, b + 1, b);
        }
    const g = (this.g = geo(new Float32Array(nv * 3), new Float32Array(nv * 3), I, new Float32Array(nv * 2)));
    piece(g, { k: 'rope', c: '#c9a56c', rough: 0.92 });
    this.mesh = new T.Mesh(g, stock({ key: 'rope' }));
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.i = 0;
    this.pts = Array.from({ length: seg + 1 }, () => V());
  }
  start() {
    this.i = 0;
    this.g.attributes.position.array.fill(0);
    return this;
  }
  put(points, slack = 0, r = 0.026, swing = 0) {
    // points: list of [x,y,z]; the last stretch hangs if slack is given
    if (this.i >= this.n) return;
    const { seg, sides, pts } = this,
      L = [0];
    for (let i = 1; i < points.length; i++)
      L.push(
        L[i - 1] +
          Math.hypot(
            points[i][0] - points[i - 1][0],
            points[i][1] - points[i - 1][1],
            points[i][2] - points[i - 1][2],
          ),
      );
    const all = L.at(-1) || 1;
    let k = 0;
    for (let i = 0; i <= seg; i++) {
      const s = (i / seg) * all;
      while (k < points.length - 2 && s > L[k + 1]) k++;
      const t = (s - L[k]) / (L[k + 1] - L[k] || 1),
        a = points[k],
        b = points[k + 1],
        hang = 4 * t * (1 - t);
      pts[i].set(
        a[0] + (b[0] - a[0]) * t + swing * hang,
        a[1] + (b[1] - a[1]) * t - slack * hang,
        a[2] + (b[2] - a[2]) * t,
      );
    }
    const P = this.g.attributes.position.array,
      N = this.g.attributes.normal.array,
      U = this.g.attributes.uv.array;
    let o = this.i * (seg + 1) * (sides + 1),
      run = 0;
    for (let i = 0; i <= seg; i++) {
      X.subVectors(pts[Math.min(seg, i + 1)], pts[Math.max(0, i - 1)]).normalize();
      Y.set(0.31, 0.12, 1).cross(X).normalize();
      Z.crossVectors(X, Y);
      if (i) run += pts[i].distanceTo(pts[i - 1]);
      for (let j = 0; j <= sides; j++, o++) {
        const q = (j / sides) * TAU,
          c = Math.cos(q),
          s = Math.sin(q);
        for (const [d, e] of [
          [0, 'x'],
          [1, 'y'],
          [2, 'z'],
        ]) {
          const n = Y[e] * c + Z[e] * s;
          N[o * 3 + d] = n;
          P[o * 3 + d] = pts[i][e] + n * r;
        }
        U[o * 2] = j / sides;
        U[o * 2 + 1] = run;
      }
    }
    this.i++;
  }
  done() {
    for (const k of ['position', 'normal', 'uv']) this.g.attributes[k].needsUpdate = true;
  }
}
