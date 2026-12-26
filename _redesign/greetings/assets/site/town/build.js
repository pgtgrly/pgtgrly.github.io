/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The town's carpentry: houses, shops, a church, a bandstand, a pier. Everything faces +z and stands on y = 0.
import * as T from '../kit/three.min.js';
import { TAU, mix } from '../kit/shape.js';
import { at, ball, can, geo, paint, turn } from '../kit/geo.js';
import { INK } from '../paint.js';
import { word } from '../alphabet.js';

// ink, how round (0 to 1), gloss, and what it is made of: see paint.js
export const dab = (g, ink, soft = 0, gloss = 0, make = 0) => paint(g, ink, soft, gloss, make);
export const BOARDS = 1,
  SHINGLES = 2,
  BRICKS = 3;

// flat faces from corners, each with its own side to the light
export function flats(list) {
  const P = [];
  for (const q of list) for (let i = 1; i < q.length - 1; i++) P.push(...q[0], ...q[i], ...q[i + 1]);
  return geo(P);
}
// a roof with its ridge along x
export const gable = (w, h, d) => {
  const a = w / 2,
    b = d / 2;
  return flats([
    [
      [-a, 0, b],
      [a, 0, b],
      [a, h, 0],
      [-a, h, 0],
    ],
    [
      [a, 0, -b],
      [-a, 0, -b],
      [-a, h, 0],
      [a, h, 0],
    ],
    [
      [a, 0, b],
      [a, 0, -b],
      [a, h, 0],
    ],
    [
      [-a, 0, -b],
      [-a, 0, b],
      [-a, h, 0],
    ],
    [
      [-a, 0, -b],
      [a, 0, -b],
      [a, 0, b],
      [-a, 0, b],
    ],
  ]);
};
export function pane(x, y, z, w, h, { frame = INK.cream, shutters = null, cross = true } = {}) {
  const out = [
    dab(at(new T.BoxGeometry(w + 0.24, h + 0.24, 0.1), x, y, z), frame),
    dab(at(new T.BoxGeometry(w, h, 0.05), x, y, z + 0.05), INK.deep, 0, 0.6),
    dab(
      flats([
        [
          [x - w * 0.5, y - h * 0.1, z + 0.085],
          [x + w * 0.05, y + h * 0.5, z + 0.085],
          [x - w * 0.2, y + h * 0.5, z + 0.085],
          [x - w * 0.5, y + h * 0.18, z + 0.085],
        ],
      ]),
      INK.sky,
    ),
  ];
  if (cross)
    out.push(
      dab(at(new T.BoxGeometry(w, 0.07, 0.04), x, y, z + 0.09), frame),
      dab(at(new T.BoxGeometry(0.07, h, 0.04), x, y, z + 0.09), frame),
    );
  if (shutters)
    for (const s of [-1, 1])
      out.push(
        dab(
          at(new T.BoxGeometry(w * 0.42, h + 0.2, 0.08), x + s * (w * 0.5 + 0.12 + w * 0.21), y, z),
          shutters,
        ),
      );
  return out;
}
export const door = (x, y, z, ink, w = 1.1, h = 2.2) => [
  dab(at(new T.BoxGeometry(w + 0.3, h + 0.16, 0.1), x, y + h / 2, z), INK.cream),
  dab(at(new T.BoxGeometry(w, h, 0.1), x, y + h / 2, z + 0.04), ink, 0, 0.4),
  dab(at(ball(0.06, 6, 5), x + w * 0.34, y + h * 0.46, z + 0.13), INK.butter, 1, 1),
];

export function house({
  w = 8,
  d = 7,
  floors = 1,
  wall = INK.cream,
  roof = INK.brick,
  trim = INK.teal,
  porch = true,
} = {}) {
  const h = 0.5 + floors * 2.9,
    f = d / 2,
    out = [
      dab(at(new T.BoxGeometry(w, h, d), 0, h / 2, 0), wall, 0, 0, BOARDS),
      dab(at(new T.BoxGeometry(w + 0.2, 0.5, d + 0.2), 0, 0.2, 0), INK.stone),
      dab(at(gable(d + 0.0, d * 0.42, w), 0, h, 0, 0, Math.PI / 2), wall, 0, 0, BOARDS),
    ];
  // the slopes stand out past the walls
  const o = 0.6,
    r = d * 0.42,
    k = r / (d / 2);
  out.push(
    dab(
      flats(
        [1, -1].flatMap((s) => {
          const e = [w / 2 + o, h - k * o, s * (d / 2 + o)],
            t = [w / 2 + o, h + r, 0],
            m = ([x, y, z], dy = 0) => [-x, y + dy, z],
            u = ([x, y, z], dy = 0.22) => [x, y + dy, z];
          const q = [u(e), u(t), m(t, 0.22), m(e, 0.22)],
            edge = [e, u(e), m(e, 0.22), m(e)],
            g1 = [e, t, u(t), u(e)],
            g2 = [m(t), m(e), m(e, 0.22), m(t, 0.22)];
          return s > 0 ? [q, edge, g1, g2] : [q, edge, g1, g2].map((l) => [...l].reverse());
        }),
      ),
      roof,
      0,
      0,
      SHINGLES,
    ),
  );
  for (let i = 0; i < floors; i++) {
    const y = 0.6 + i * 2.9 + 1.5;
    for (const x of [-w * 0.3, w * 0.3]) out.push(...pane(x, y, f, 1.2, 1.5, { shutters: trim }));
    if (i) out.push(...pane(0, y, f, 1.1, 1.5));
    for (const s of [-1, 1])
      for (const z of [-d * 0.22, d * 0.22])
        out.push(...pane(z, y, 0, 1.1, 1.4).map((g) => at(g, s * (w / 2), 0, 0, 0, (s * Math.PI) / 2)));
  }
  out.push(...pane(0, 0, 0, 0.9, 1).map((g) => at(g, w / 2, h + r * 0.35, 0, 0, Math.PI / 2)));
  out.push(...door(0, 0.4, f, trim));
  if (porch) {
    out.push(
      dab(at(new T.BoxGeometry(w * 0.9, 0.4, 2.2), 0, 0.2, f + 1.1), INK.stone),
      dab(at(new T.BoxGeometry(w * 0.96, 0.16, 2.5), 0, 2.95, f + 1.15, 0.12), roof),
    );
    for (const x of [-1, -0.36, 0.36, 1])
      out.push(dab(at(can(0.09, 0.09, 2.6, 8), x * w * 0.42, 1.6, f + 2), INK.cream, 0.6));
  }
  out.push(
    dab(at(new T.BoxGeometry(0.8, 2.2, 0.8), -w * 0.28, h + r * 0.9, -d * 0.12), INK.brick, 0, 0, BRICKS),
  );
  return out;
}

export function awning(w, deep, y, z, a = INK.coral, b = INK.cream, n = Math.round(w / 0.55)) {
  const out = [],
    s = w / n;
  for (let i = 0; i < n; i++) {
    const x0 = -w / 2 + i * s,
      x1 = x0 + s,
      ink = i % 2 ? b : a,
      top = [
        [x0, y - deep * 0.55, z + deep],
        [x1, y - deep * 0.55, z + deep],
        [x1, y, z],
        [x0, y, z],
      ],
      lip = [
        [x0, y - deep * 0.55 - 0.28, z + deep],
        [(x0 + x1) / 2, y - deep * 0.55 - 0.42, z + deep],
        [x1, y - deep * 0.55 - 0.28, z + deep],
        [x1, y - deep * 0.55, z + deep],
        [x0, y - deep * 0.55, z + deep],
      ];
    out.push(
      dab(flats([top, lip]), ink),
      dab(flats([[...top].reverse().map(([p, q, r]) => [p, q - 0.03, r])]), INK.rose),
    );
  }
  return out;
}
export function sign(text, high, x, y, z, ink = INK.coral, deep = 0.12) {
  const { shapes } = word(text, high),
    out = [];
  for (const g of shapes)
    out.push(
      dab(at(g.clone(), x, y, z + deep), ink, 0, 0.5),
      dab(at(g, x + deep * 0.6, y - deep * 0.6, z + 0.02), INK.navy),
    );
  return out;
}

export function shop({
  w = 8,
  h = 7.4,
  d = 10,
  wall = INK.mint,
  band = INK.coral,
  cloth = INK.coral,
  name = '',
  kind = 0,
} = {}) {
  const f = d / 2,
    out = [
      dab(at(new T.BoxGeometry(w, h, d), 0, h / 2, 0), wall, 0, 0, kind),
      dab(at(new T.BoxGeometry(w + 0.5, 0.42, 0.9), 0, h + 0.1, f), INK.cream),
      dab(at(new T.BoxGeometry(w + 0.16, 0.3, 0.6), 0, h - 0.35, f), band),
      dab(at(new T.BoxGeometry(w * 0.94, 1, 0.24), 0, 4.05, f), INK.cream),
      dab(at(new T.BoxGeometry(w * 0.94, 0.55, 0.3), 0, 0.28, f), band),
    ];
  out.push(
    ...pane(-w * 0.2, 1.65, f + 0.02, w * 0.44, 2, { cross: false }),
    ...door(w * 0.27, 0.05, f + 0.02, band, 1.1, 2.6),
  );
  for (const x of [-w * 0.3, 0, w * 0.3]) out.push(...pane(x, 5.75, f, w * 0.15, 1.5));
  for (const s of [-1, 1])
    for (const z of [-d * 0.25, d * 0.2])
      out.push(...pane(z, 5.4, 0, 1.2, 1.5).map((g) => at(g, (s * w) / 2, 0, 0, 0, (s * Math.PI) / 2)));
  out.push(...awning(w * 0.96, 1.7, 3.5, f + 0.12, cloth));
  if (name) out.push(...sign(name, 0.7, 0, 3.72, f + 0.12, INK.teal, 0.08));
  return out;
}

export function church() {
  const w = 8.5,
    d = 15,
    h = 6.2,
    f = d / 2 + 3.6,
    out = [
      dab(at(new T.BoxGeometry(w, h, d), 0, h / 2, 0), INK.cream, 0, 0, BOARDS),
      dab(at(gable(d + 0.9, 4.6, w + 1.2), 0, h - 0.1, 0, 0, Math.PI / 2), INK.teal, 0, 0, SHINGLES),
      dab(at(new T.BoxGeometry(3.9, 13, 3.9), 0, 6.5, d / 2 + 1.6), INK.cream, 0, 0, BOARDS),
      dab(at(new T.BoxGeometry(4.6, 0.4, 4.6), 0, 13, d / 2 + 1.6), INK.cream),
      dab(at(new T.BoxGeometry(2.9, 3.2, 2.9), 0, 14.7, d / 2 + 1.6), INK.cream),
      dab(at(new T.BoxGeometry(3.4, 0.3, 3.4), 0, 16.4, d / 2 + 1.6), INK.cream),
      dab(
        at(new T.ConeGeometry(2.25, 9.5, 4).toNonIndexed(), 0, 21.2, d / 2 + 1.6, 0, Math.PI / 4),
        INK.teal,
        0,
        0,
        SHINGLES,
      ),
      dab(at(ball(0.34, 12, 8), 0, 26.1, d / 2 + 1.6), INK.butter, 1, 1),
    ];
  out[6].computeVertexNormals();
  const arch = (x, y, z, k, ry) => [
    dab(at(new T.BoxGeometry(1.3 * k, 2.4 * k, 0.14), x, y, z, 0, ry), INK.stone),
    dab(at(new T.BoxGeometry(1.02 * k, 2.3 * k, 0.2), x, y, z, 0, ry), INK.deep, 0, 0.6),
    dab(
      at(
        new T.CircleGeometry(0.51 * k, 12, 0, Math.PI),
        x + Math.sin(ry) * 0.1,
        y + 1.15 * k,
        z + Math.cos(ry) * 0.1,
        0,
        ry,
      ),
      INK.deep,
    ),
  ];
  for (const s of [-1, 1])
    for (const z of [-5, -1.7, 1.6, 4.9]) out.push(...arch((s * w) / 2, 3, z, 1.1, (s * Math.PI) / 2));
  out.push(
    ...arch(0, 8.4, f, 1, 0),
    ...arch(0, 14.4, d / 2 + 3.06, 0.8, 0),
    ...door(0, 0.3, f - 0.02, INK.coral, 1.9, 3.2),
  );
  out.push(dab(at(new T.BoxGeometry(5, 0.35, 2.4), 0, 0.17, f + 1), INK.stone));
  return out;
}

export function bandstand() {
  const out = [
      dab(can(5.3, 5.5, 1.5, 8).toNonIndexed().translate(0, 0.75, 0), INK.cream),
      dab(can(5.7, 5.7, 0.22, 8).toNonIndexed().translate(0, 1.6, 0), INK.coral),
      dab(new T.ConeGeometry(6.7, 3.4, 8, 1).toNonIndexed().translate(0, 6.9, 0), INK.coral),
      dab(can(6.72, 6.72, 0.34, 8).toNonIndexed().translate(0, 5.1, 0), INK.cream),
      dab(can(1.1, 1.3, 1.1, 8).toNonIndexed().translate(0, 8.4, 0), INK.cream),
      dab(new T.ConeGeometry(1.7, 1.3, 8).toNonIndexed().translate(0, 9.5, 0), INK.teal),
      dab(ball(0.3, 10, 8).translate(0, 10.4, 0), INK.butter, 1, 1),
    ],
    R = 5.1;
  for (const g of out.slice(0, 6)) g.computeVertexNormals();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + TAU / 16,
      b = a + TAU / 8,
      p = [Math.sin(a) * R, Math.cos(a) * R],
      q = [Math.sin(b) * R, Math.cos(b) * R];
    out.push(dab(can(0.13, 0.13, 3.6, 8).translate(p[0], 3.4, p[1]), INK.cream, 0.6));
    // cloth hangs from post to post
    for (let k = 0; k < 7; k++) {
      const t0 = k / 7,
        t1 = (k + 1) / 7,
        y = (t) => 4.95 - Math.sin(t * Math.PI) * 0.7,
        m = (t) => [mix(p[0], q[0], t), y(t), mix(p[1], q[1], t)],
        e = m((t0 + t1) / 2);
      out.push(
        dab(flats([[m(t0), [e[0], e[1] - 0.62, e[2]], m(t1)]]), [INK.coral, INK.butter, INK.mint][k % 3]),
      );
    }
    if (i !== 7) {
      const x = (p[0] + q[0]) / 2,
        z = (p[1] + q[1]) / 2,
        l = Math.hypot(p[0] - q[0], p[1] - q[1]),
        ry = Math.atan2(-(q[1] - p[1]), q[0] - p[0]);
      out.push(dab(at(new T.BoxGeometry(l, 0.12, 0.12), x, 2.65, z, 0, ry), INK.cream));
      for (let k = 1; k < 7; k++)
        out.push(
          dab(
            can(0.045, 0.045, 1, 5).translate(mix(p[0], q[0], k / 7), 2.15, mix(p[1], q[1], k / 7)),
            INK.cream,
            0.5,
          ),
        );
    }
  }
  // the front stage, out in the sun, and the step up to it
  out.push(
    dab(at(new T.BoxGeometry(4.6, 1.02, 2.1), 0, 0.51, 6.1), INK.stone),
    dab(at(new T.BoxGeometry(4.8, 0.12, 2.2), 0, 1.02, 6.1), INK.coral),
    dab(at(new T.BoxGeometry(2, 0.5, 0.7), 0, 0.25, 7.45), INK.stone),
  );
  return out;
}

export function parasol(a = INK.coral, b = INK.cream) {
  const out = [dab(can(0.03, 0.03, 2.4, 5).translate(0, 1.2, 0), INK.cream)],
    n = 10;
  for (let i = 0; i < n; i++) {
    const p = (k, y, r) => [Math.cos((k / n) * TAU) * r, y, Math.sin((k / n) * TAU) * r];
    out.push(
      dab(
        flats([
          [p(i + 1, 1.95, 1.45), p(i, 1.95, 1.45), p(i, 2.36, 0.85), p(i + 1, 2.36, 0.85)],
          [p(i + 1, 2.36, 0.85), p(i, 2.36, 0.85), [0, 2.55, 0]],
        ]),
        i % 2 ? b : a,
      ),
    );
  }
  return out;
}
export const towel = (a, b) =>
  [0, 1, 2, 3, 4].map((i) =>
    dab(at(new T.BoxGeometry(0.2, 0.04, 1.9), (i - 2) * 0.2, 0.03, 0), i % 2 ? a : b),
  );
export const lamp = () => [
  dab(can(0.06, 0.1, 3.6, 8).translate(0, 1.8, 0), INK.teal, 0.5),
  dab(ball(0.3, 12, 9).translate(0, 3.8, 0), INK.cream, 0.8),
  dab(can(0.2, 0.12, 0.16, 8).translate(0, 3.55, 0), INK.teal, 0.5),
];
export const turned = turn;
