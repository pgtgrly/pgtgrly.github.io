/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Things people drive, eat at, sleep in and look through: cars, the diner, the drive-in, the motel, the telescope.
import * as T from '../kit/three.min.js';
import { TAU, clamp, smin, smax, smooth } from '../kit/shape.js';
import { at, ball, blob, box, can, join, pipe, ring } from '../kit/geo.js';
import { INK } from '../paint.js';
import { dab, flats, pane, sign, awning, SHINGLES, BRICKS } from './build.js';

const slab = (x, y, z, a, b, c, r) => {
  const p = Math.abs(x) - a + r,
    q = Math.abs(y) - b + r,
    s = Math.abs(z) - c + r;
  return Math.hypot(Math.max(p, 0), Math.max(q, 0), Math.max(s, 0)) + Math.min(Math.max(p, q, s), 0) - r;
};
const by = (g, f) => {
  // a colour for each point of a shape
  const P = g.attributes.position,
    C = g.attributes.color,
    M = g.attributes.aM,
    k = new T.Color();
  for (let i = 0; i < P.count; i++) {
    const c = f(P.getX(i), P.getY(i), P.getZ(i));
    if (!c) continue;
    k.set(Array.isArray(c) ? c[0] : c);
    C.setXYZ(i, k.r, k.g, k.b);
    if (Array.isArray(c)) M.setXYZ(i, c[1], c[2], 0);
  }
  return g;
};

// a long low car with fins, of no make at all. It points along +x
const shell = (cell) =>
  blob(
    (x, y, z) => {
      const nose = smooth(1.2, 2.7, x),
        tail = smooth(-1.2, -2.7, x),
        w = 0.92 - 0.1 * nose * nose - 0.05 * tail;
      let d = slab(x, y - 0.72, z, 2.65, 0.36 - 0.06 * nose, w, 0.24);
      const fin = slab(x + 1.75, y - 1.06 - (-x - 1.75) * 0.1, Math.abs(z) - 0.79, 0.95, 0.13, 0.08, 0.07);
      d = smin(d, fin, 0.12);
      const roof = slab(
        x + 0.25 - (y - 1.3) * 0.1,
        y - 1.24,
        z,
        1.32 - (y - 1) * 0.72,
        0.36,
        0.74 - (y - 1) * 0.2,
        0.16,
      );
      d = smin(d, roof, 0.07);
      for (const a of [1.62, -1.55]) d = smax(d, 0.47 - Math.hypot(x - a, y - 0.38), 0.05);
      return d;
    },
    [-2.9, 0.1, -1.15],
    [2.9, 1.8, 1.15],
    cell,
  );
let metal;
export function car(ink = INK.coral, second = INK.cream) {
  metal ??= shell(0.125);
  const body = by(dab(metal.clone(), ink, 0.55, 1), (x, y, z) => {
    if (y > 1.5) return [second, 0.6, 1];
    if (
      y > 1.09 &&
      Math.abs(x + 0.25) < 1.45 &&
      Math.abs(z) < 0.8 &&
      (Math.abs(z) > 0.6 || Math.abs(x + 0.25) > 0.85)
    )
      return Math.abs(x + 0.3) < 0.06 && Math.abs(z) > 0.6 ? null : [INK.deep, 0.2, 1];
    if (y < 0.8 && y > 0.5 && x < 0.9) return [second, 0.55, 1];
    return null;
  });
  const out = [body];
  for (const x of [1.62, -1.55])
    for (const s of [-1, 1])
      out.push(
        dab(at(can(0.38, 0.38, 0.22, 14), x, 0.38, s * 0.76, Math.PI / 2), INK.navy, 0.2),
        dab(at(ring(0.27, 0.045, 14, 4), x, 0.38, s * 0.87), INK.cream, 0.2),
        dab(at(ball(0.19, 8, 5), x, 0.38, s * 0.84, 0, 0, 0, [1, 1, 0.5]), INK.mint, 0.8, 1),
      );
  for (const s of [-1, 1])
    out.push(
      dab(at(ball(0.15, 12, 8), 2.55, 0.86, s * 0.62), INK.butter, 0.7, 1),
      dab(at(ball(0.1, 10, 7), -2.66, 0.98, s * 0.8, 0, 0, 0, [1.6, 1, 1]), INK.brick, 0.6, 1),
      dab(at(box(3.4, 0.05, 0.04, 0.02, 1), -0.7, 0.82, s * 0.925), INK.cream, 0.3, 1),
    );
  out.push(
    dab(at(box(0.16, 0.18, 1.86, 0.08, 1), 2.66, 0.46, 0), INK.stone, 0.7, 1),
    dab(at(box(0.16, 0.18, 1.84, 0.08, 1), -2.68, 0.46, 0), INK.stone, 0.7, 1),
  );
  return out;
}

// all that its shadow needs to know
export const carShade = () => [
  shell(0.22),
  ...[1.62, -1.55].flatMap((x) =>
    [-1, 1].map((s) => at(can(0.38, 0.38, 0.22, 10), x, 0.38, s * 0.76, Math.PI / 2)),
  ),
];

export function diner() {
  const body = blob(
    (x, y, z) => slab(x, y - 1.9, z, 7.2, 1.75, 2.6, 1.05),
    [-7.5, 0, -2.9],
    [7.5, 3.9, 2.9],
    0.2,
  );
  by(dab(body, INK.mint, 0.5, 1), (x, y) =>
    y > 3.05 ? [INK.cream, 0.6, 1] : y < 1.05 ? [INK.coral, 0.5, 1] : y < 1.25 ? [INK.cream, 0.3, 1] : null,
  );
  const out = [body, dab(at(new T.BoxGeometry(14.6, 0.4, 5.6), 0, 0.2, 0), INK.stone)];
  for (let i = 0; i < 9; i++)
    if (i !== 4) out.push(...pane(-5.4 + i * 1.35, 2.1, 2.55, 1.05, 1.2, { cross: false }));
  out.push(
    dab(at(new T.BoxGeometry(1.2, 2.5, 0.2), 0, 1.6, 2.6), INK.coral, 0, 0.6),
    ...pane(0, 2.2, 2.7, 0.6, 0.8, { cross: false }),
  );
  out.push(...awning(2, 1.1, 3.25, 2.6, INK.butter, INK.cream, 5));
  out.push(
    ...sign('DINER', 1.5, 0, 4.1, 0.7, INK.coral, 0.3),
    dab(at(new T.BoxGeometry(9, 0.16, 0.5), 0, 4.02, 0.8), INK.navy),
  );
  // three scoops on the roof, the way a town says it has ice cream
  const x = 9.6;
  out.push(
    dab(can(0.16, 0.2, 4, 8).translate(x, 2, 0), INK.teal, 0.5),
    dab(new T.ConeGeometry(1.05, 3, 16).rotateX(Math.PI).translate(x, 5.4, 0), INK.orange, 0.6),
  );
  [
    [0, 7.1, INK.rose, 1.12],
    [-0.25, 8.2, INK.cream, 0.98],
    [0.1, 9.2, INK.mint, 0.82],
  ].forEach(([a, y, c, r]) => out.push(dab(ball(r, 18, 12).translate(x + a, y, 0), c, 0.9)));
  out.push(dab(ball(0.24, 10, 8).translate(x + 0.1, 10.15, 0), INK.brick, 0.8, 1));
  return out;
}

export function drivein() {
  const w = 24,
    h = 11.5,
    out = [
      dab(at(new T.BoxGeometry(w + 1.6, h + 1.6, 0.5), 0, 4 + h / 2, -0.4), INK.teal),
      dab(at(new T.BoxGeometry(w + 0.7, h + 0.7, 0.3), 0, 4 + h / 2, -0.1), INK.navy),
      dab(at(new T.PlaneGeometry(w, h), 0, 4 + h / 2, 0.1), INK.cream),
      dab(at(new T.BoxGeometry(w + 2.4, 0.4, 2), 0, 2.6, 0.6), INK.wood),
    ];
  for (let i = -3; i <= 3; i++) {
    out.push(
      dab(at(new T.BoxGeometry(0.35, 16, 0.35), i * 3.8, 8, -1), INK.wood),
      dab(at(new T.BoxGeometry(0.3, 13.6, 0.3), i * 3.8, 5.6, -4.3, 0.5), INK.wood),
    );
    if (i < 3)
      out.push(
        dab(at(new T.BoxGeometry(5, 0.2, 0.2), i * 3.8 + 1.9, 1.4, -0.9, 0, 0, 0.6), INK.wood),
        dab(at(new T.BoxGeometry(5, 0.2, 0.2), i * 3.8 + 1.9, 1.4, -0.9, 0, 0, -0.6), INK.wood),
      );
  }
  for (const s of [-1, 1])
    out.push(
      ...[0, 1, 2, 3].map((i) =>
        dab(
          new T.ConeGeometry(1.5 - i * 0.2, 3, 7).translate(s * (w / 2 + 3 + (i % 2) * 2.2), 1.5, 1 + i),
          INK.pine,
          0.8,
        ),
      ),
    );
  return out;
}

export function motel() {
  const out = [],
    inks = [INK.coral, INK.butter, INK.teal, INK.orange, INK.mint];
  out.push(
    dab(at(new T.BoxGeometry(30, 3.4, 6.5), 0, 1.7, 0), INK.cream),
    dab(at(new T.BoxGeometry(32, 0.35, 10), 0, 3.6, 0.9, 0.05), INK.teal, 0, 0, SHINGLES),
  );
  for (let i = 0; i < 6; i++) {
    const x = -12.5 + i * 5;
    out.push(
      dab(at(new T.BoxGeometry(1.15, 2.3, 0.12), x - 1.2, 1.2, 3.28), inks[i % 5], 0, 0.5),
      ...pane(x + 0.75, 1.7, 3.26, 1.9, 1.3, { cross: false }),
    );
    out.push(dab(can(0.08, 0.08, 3.3, 7).translate(x - 2.4, 1.7, 5.3), INK.cream, 0.5));
    // a chair by every door
    out.push(
      dab(at(box(0.6, 0.08, 0.6, 0.03), x + 0.7, 0.48, 4.3), inks[(i + 2) % 5], 0.4),
      dab(at(box(0.6, 0.7, 0.08, 0.03), x + 0.7, 0.85, 4.04, -0.25), inks[(i + 2) % 5], 0.4),
    );
    for (const a of [-0.25, 0.25])
      out.push(
        dab(can(0.025, 0.025, 0.48, 5).translate(x + 0.7 + a, 0.24, 4.5), INK.navy),
        dab(can(0.025, 0.025, 0.48, 5).translate(x + 0.7 + a, 0.24, 4.1), INK.navy),
      );
  }
  out.push(dab(at(new T.BoxGeometry(31, 0.24, 3), 0, 0.12, 4.6), INK.stone));
  return out;
}
export function motelSign() {
  const out = [
    dab(can(0.16, 0.2, 9, 8).translate(-1.6, 4.5, 0), INK.navy, 0.5),
    dab(can(0.16, 0.2, 9, 8).translate(1.6, 4.5, 0), INK.navy, 0.5),
    dab(at(box(7, 2.5, 0.6, 0.3), 0, 7.4, 0), INK.coral, 0.2, 0.7),
    dab(at(box(4.6, 1.3, 0.5, 0.2), 0.6, 5.1, 0), INK.butter, 0.2, 0.7),
    ...sign('MOTEL', 1.45, 0, 6.7, 0.32, INK.cream, 0.14),
    ...sign('VACANCY', 0.6, 0.6, 4.8, 0.27, INK.navy, 0.05),
  ];
  for (let i = 0; i < 12; i++)
    out.push(
      dab(
        at(
          new T.ConeGeometry(0.16, i % 2 ? 1 : 1.7, 5),
          Math.sin((i / 12) * TAU) * 0.8,
          9.9 + Math.cos((i / 12) * TAU) * 0.8,
          0,
          0,
          0,
          (-i / 12) * TAU,
        ),
        INK.butter,
        0.4,
      ),
    );
  out.push(dab(ball(0.55, 14, 10).translate(0, 9.9, 0), INK.coral, 0.8, 1));
  return out;
}

// a coin telescope: a post, a head with two eyes, and a slot. The head turns, so it comes on its own
export function telescope() {
  const post = [
    dab(can(0.34, 0.42, 0.12, 20).translate(0, 0.06, 0), INK.stone, 0.2),
    dab(can(0.085, 0.11, 1.05, 16).translate(0, 0.6, 0), INK.coral, 0.7, 1),
    dab(can(0.16, 0.13, 0.1, 18).translate(0, 1.13, 0), INK.cream, 0.5, 1),
  ];
  const f = (x, y, z) => {
    const q = Math.abs(x) - 0.17;
    let d = Math.hypot(Math.max(Math.abs(q) - 0.02, 0), y, 0) - 0.15 - 0.012 * z;
    d = smax(d, Math.abs(z) - 0.46, 0.05);
    d = smin(d, slab(x, y + 0.02, z + 0.02, 0.2, 0.15, 0.3, 0.1), 0.06);
    d = smin(d, Math.hypot(x / 0.24, (y + 0.2) / 0.12, z / 0.2) * 0.14 - 0.14, 0.06);
    return d;
  };
  const head = by(dab(blob(f, [-0.5, -0.4, -0.6], [0.5, 0.32, 0.6], 0.026), INK.teal, 0.6, 1), (x, y, z) =>
      Math.abs(z) > 0.4 ? [INK.cream, 0.4, 1] : null,
    ),
    top = [head];
  for (const s of [-1, 1])
    top.push(
      dab(at(new T.CircleGeometry(0.125, 22), s * 0.17, 0, -0.468, 0, Math.PI), INK.navy, 0, 1),
      dab(at(ring(0.075, 0.03, 20, 8), s * 0.15, 0, 0.47), INK.navy, 0.6),
      dab(at(new T.CircleGeometry(0.06, 18), s * 0.15, 0, 0.475), INK.deep, 0, 1),
    );
  top.push(
    dab(at(box(0.22, 0.2, 0.06, 0.03), 0, -0.05, 0.32), INK.butter, 0.3, 1),
    dab(at(box(0.09, 0.016, 0.02), 0, 0, 0.358), INK.navy),
  );
  for (const s of [-1, 1])
    top.push(
      dab(
        at(
          pipe(
            [
              [s * 0.3, -0.02, 0],
              [s * 0.42, -0.02, 0.05],
              [s * 0.42, -0.02, 0.24],
            ],
            0.028,
            8,
            12,
          ),
          0,
          0,
          0,
        ),
        INK.coral,
        0.6,
        1,
      ),
    );
  return { post, top };
}

// a low wall of round stones along an arc of the terrace
export function wall(cx, cz, r, a, b, h, r2 = Math.random) {
  const out = [];
  const n = Math.round(((b - a) * r) / 0.52);
  for (let i = 0; i < n; i++)
    for (let k = 0; k < 2; k++) {
      const t = a + ((i + 0.5 * k + 0.5) / n) * (b - a),
        s = 0.22 + r2() * 0.08;
      const g = ball(s, 8, 6);
      at(g, 0, 0, 0, r2() * 3, r2() * 3, 0, [1.25, 0.85, 0.95]);
      out.push(
        dab(
          at(g, cx + Math.sin(t) * r, h + 0.16 + k * 0.26, cz - Math.cos(t) * r, 0, -t),
          ['#d9cbbd', '#c9b3a6', '#e6d8c4', '#b9a5a5'][(r2() * 4) | 0],
          0.75,
        ),
      );
    }
  for (let i = 0; i < n / 2; i++) {
    const t = a + ((i + 0.5) / (n / 2)) * (b - a);
    out.push(
      dab(
        at(box(1.03, 0.14, 0.66, 0.05), cx + Math.sin(t) * r, h + 0.63, cz - Math.cos(t) * r, 0, -t),
        i % 2 ? '#eee0ca' : '#e6d5c0',
        0.3,
      ),
    );
  }
  return out;
}
// a low pier of dressed stone with a step in front, for the telescope to stand on
export const block = (h, r = Math.random) => {
  const out = [];
  for (const [w, y, z] of [
    [0.92, h * 0.25, 0],
    [0.86, h * 0.72, 0],
  ])
    for (let i = 0; i < 9; i++) {
      const t = ((i + r() * 0.2) / 9) * TAU;
      out.push(
        dab(
          at(
            ball(0.3, 8, 6),
            Math.sin(t) * w * 0.86,
            y,
            z + Math.cos(t) * w * 0.86,
            0,
            t,
            r() * 0.3,
            [1.1, 0.86, 0.7],
          ),
          ['#d9cbbd', '#c9b3a6', '#e6d8c4', '#b9a5a5'][(r() * 4) | 0],
          0.75,
        ),
      );
    }
  out.push(dab(can(0.98, 0.98, 0.13, 28).translate(0, h - 0.065, 0), '#eee0ca', 0.2));
  out.push(dab(at(box(1.1, h * 0.46, 0.55, 0.05), 0, h * 0.23, 1.15), '#e6d5c0', 0.3));
  return out;
};
export const bench = () => [
  ...[0, 1, 2].map((i) => dab(at(box(2, 0.06, 0.14, 0.02), 0, 0.46, -0.16 + i * 0.17), INK.coral, 0.3)),
  ...[0, 1].map((i) =>
    dab(at(box(2, 0.14, 0.05, 0.02), 0, 0.68 + i * 0.2, -0.28 - i * 0.05, -0.2), INK.coral, 0.3),
  ),
  ...[-1, 1].flatMap((s) => [
    dab(at(box(0.08, 0.46, 0.44, 0.02), s * 0.8, 0.23, 0), INK.navy),
    dab(at(box(0.08, 0.55, 0.06, 0.02), s * 0.8, 0.7, -0.33, -0.2), INK.navy),
  ]),
];
export const basket = () => [
  dab(at(box(0.6, 0.3, 0.4, 0.05), 0, 0.17, 0), INK.wood, 0.4),
  dab(at(box(0.62, 0.07, 0.42, 0.03), 0, 0.33, 0), INK.coral, 0.2),
  dab(at(ring(0.24, 0.025, 20, 6), 0, 0.34, 0, 0, Math.PI / 2, 0, [1, 1.1, 1]), INK.bark, 0.4),
];
export { clamp, flats, join, BRICKS };
