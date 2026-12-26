/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hall's masonry: the tracery the glass sits in, the wall round it, the floor, the columns and the ribs of the vault.
import * as T from '../kit/three.min.js';
import { V, at, join, box, can, turn, pipe, sheet, paint } from '../kit/geo.js';
import { mix, TAU } from '../kit/shape.js';

const PALE = [0.52, 0.47, 0.41],
  DIM = [0.3, 0.27, 0.245];
export const tone = (g, c, rough, kind) => paint(g, new T.Color(...c), rough, kind, 0);

// one slab of stone with a hole for every light
function tracery(pl) {
  const { half, sill, arch } = pl,
    M = 0.1,
    s = new T.Shape();
  s.moveTo(-half - M, sill - M);
  s.lineTo(half + M, sill - M);
  for (let i = 0; i <= 90; i++) {
    const x = half - (2 * half * i) / 90;
    s.lineTo(x + (Math.sign(x) * M * Math.abs(x)) / half, sill + arch(x) + M);
  }
  s.closePath();
  for (const o of pl.open) {
    const h = new T.Path();
    o.pts.forEach(([x, y], i) => (i ? h.lineTo(x, sill + y) : h.moveTo(x, sill + y)));
    h.closePath();
    s.holes.push(h);
  }
  const g = new T.ExtrudeGeometry(s, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.034,
    bevelOffset: -0.034,
    bevelSegments: 2,
    curveSegments: 1,
  });
  return tone(g, PALE, 0.7, 0);
}
// a line round the window, this much bigger than it
function outline({ half, sill, arch }, grow, z) {
  const over = Array.from({ length: 81 }, (_, i) => {
    const x = half - (2 * half * i) / 80;
    return V(x * (1 + grow / half), sill + arch(x) + grow, z);
  });
  return [
    V(half + grow, sill - 0.3, z),
    V(half + grow, sill + 1.6, z),
    ...over,
    V(-half - grow, sill + 1.6, z),
    V(-half - grow, sill - 0.3, z),
  ];
}
// the wall, with a deep splay and three rolls of moulding
function wall(pl) {
  const inner = outline(pl, 0.05, 0.14),
    outer = outline(pl, 0.62, 0.92),
    pos = [];
  for (let i = 0; i < inner.length - 1; i++)
    for (const q of [inner[i], outer[i + 1], inner[i + 1], inner[i], outer[i], outer[i + 1]])
      pos.push(q.x, q.y, q.z);
  const splay = new T.BufferGeometry();
  splay.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3));
  splay.setAttribute('uv', new T.BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  splay.computeVertexNormals();
  const rolls = [
    [0.12, 0.26, 0.06],
    [0.33, 0.55, 0.085],
    [0.6, 0.92, 0.11],
  ].map(([grow, z, r]) => tone(pipe(outline(pl, grow, z), r, 8, 170), PALE, 0.7, 0));
  const flat = new T.Shape();
  flat.moveTo(-16, -0.5);
  flat.lineTo(16, -0.5);
  flat.lineTo(16, 15);
  flat.lineTo(-16, 15);
  flat.closePath();
  const hole = new T.Path();
  outer.forEach((q, i) => (i ? hole.lineTo(q.x, q.y) : hole.moveTo(q.x, q.y)));
  hole.closePath();
  flat.holes.push(hole);
  const g = new T.ShapeGeometry(flat);
  g.translate(0, 0, 0.92);
  return [tone(splay, PALE, 0.75, 0), ...rolls, tone(g, DIM, 0.85, 1)];
}
// the sill, a string course under it, a step, and the floor
function floor({ half, sill, tall }) {
  const wide = half + 0.75,
    paving = new T.PlaneGeometry(34, 26);
  paving.rotateX(-Math.PI / 2);
  paving.translate(0, 0, 11);
  const out = [
    tone(at(box(wide * 2, 0.16, 0.95, 0.04), 0, sill - 0.06, 0.62), PALE, 0.6, 0),
    tone(at(box(wide * 2 + 0.2, 0.11, 0.34, 0.05), 0, sill - 0.24, 1.02), PALE, 0.7, 0),
    tone(paving, [0.6, 0.55, 0.5], 0.3, 2),
  ];
  if (!tall) out.push(tone(at(box(half * 2 + 2.4, 0.17, 1.9, 0.03), 0, 0.085, 1.3), PALE, 0.5, 0));
  return out;
}
/* a column: a bundle of shafts on a turned base, with a leafy cap */
const BASE = [
  [0.62, 0],
  [0.62, 0.22],
  [0.56, 0.26],
  [0.56, 0.42],
  [0.6, 0.46],
  [0.6, 0.54],
  [0.5, 0.6],
  [0.47, 0.66],
];
const CAP = [
  [0.44, 0],
  [0.5, 0.03],
  [0.46, 0.08],
  [0.47, 0.16],
  [0.58, 0.46],
  [0.7, 0.58],
  [0.74, 0.6],
  [0.74, 0.72],
  [0.66, 0.76],
];
function column(x, z, H, k) {
  const sized = (p) => p.map((q) => [q[0] * k, q[1] * k]),
    t = [
      at(turn(sized(BASE), 28), x, 0, z),
      at(can(0.33 * k, 0.34 * k, H, 20, true), x, H / 2, z),
      at(turn(sized(CAP), 32), x, H - 0.5 * k, z),
    ];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + TAU / 16;
    t.push(
      at(can(0.095 * k, 0.1 * k, H, 10, true), x + Math.cos(a) * 0.36 * k, H / 2, z + Math.sin(a) * 0.36 * k),
    );
  }
  for (let i = 0; i < 16; i++) {
    const [c, s] = [Math.cos((i / 16) * TAU), Math.sin((i / 16) * TAU)];
    t.push(
      sheet(3, 5, (u, v) => {
        const q = (u - 0.5) * 0.24 * Math.sin(Math.min(1, v * 1.25) * 2.4),
          l = 0.48 + v * 0.16 + Math.pow(v, 5) * 0.13;
        return [
          (c * l - s * q) * k + x,
          H + (-0.36 + v * 0.46 - Math.pow(v, 6) * 0.1) * k,
          (s * l + c * q) * k + z,
        ];
      }),
    );
  }
  return t.map((g) => tone(g, PALE, 0.6, 0));
}
// arches from column to column, and ribs that climb towards the middle
function vault(side, X, H, z, z2) {
  const out = [];
  for (const o of [-0.17, 0.17]) {
    const p = Array.from({ length: 15 }, (_, j) => {
      const a = (j / 14) * Math.PI;
      return V(side * X + o, H + 0.25 + Math.sin(a) * 2.1, mix(z, z2, 0.5 - Math.cos(a) * 0.5));
    });
    out.push(pipe(p, 0.15, 8, 26));
  }
  for (const e of [-1, 0, 1]) {
    const p = Array.from({ length: 13 }, (_, j) => {
      const t = j / 12;
      return V(side * X * (1 - t), H + 0.25 + (1 - Math.pow(1 - t, 2.1)) * 4.6, z + e * t * 2.3);
    });
    out.push(pipe(p, e ? 0.09 : 0.13, 8, 24));
  }
  return out.map((g) => tone(g, PALE, 0.7, 0));
}

export function masonry(pl) {
  const { tall } = pl,
    X = tall ? 2.75 : 6.75,
    H = tall ? 6.4 : 5.9,
    rows = tall ? [3.1, 7.4] : [3.0, 7.6, 12.2],
    out = [tracery(pl), ...wall(pl), ...floor(pl)];
  for (const side of [-1, 1]) {
    rows.forEach((z, i) =>
      out.push(...column(side * X, z, H, tall ? 0.62 : 1), ...vault(side, X, H, z, rows[i + 1] ?? z + 4.6)),
    );
    const g = new T.PlaneGeometry(24, 15);
    g.rotateY((-side * Math.PI) / 2);
    g.translate(side * (X + (tall ? 1.6 : 2.6)), 7, 12);
    out.push(tone(g, DIM, 0.85, 1));
  }
  return join(out);
}
