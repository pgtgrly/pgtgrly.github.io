/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The front of the box: bulging glass in a moulded ring, a painted plate with screws, and the cables.
import * as T from './kit/three.min.js';
import { at, can, join, pipe, V } from './kit/geo.js';
import { turn } from './turned.js';
import { engrave } from './engraving.js';
import { controls } from './knobs.js';

const outline = (a, b, rr, n = 14) => {
  const p = [];
  for (let q = 0; q < 4; q++) {
    const cx = (q === 0 || q === 3 ? 1 : -1) * (a - rr),
      cy = (q < 2 ? 1 : -1) * (b - rr);
    for (let i = 0; i <= n; i++) {
      const t = ((q + i / n) * Math.PI) / 2;
      p.push([cx + Math.cos(t) * rr, cy + Math.sin(t) * rr]);
    }
  }
  return p;
};

// bulging glass
function glass(tube, { TW, TH }) {
  const NX = 48,
    NY = 40,
    P = [],
    N = [],
    I = [],
    z = (x, y) => 0.42 * (1 - (x / TW) ** 2 * 0.55 - (y / TH) ** 2 * 0.45) - 0.16;
  for (let j = 0; j <= NY; j++)
    for (let i = 0; i <= NX; i++) {
      const x = ((i / NX) * 2 - 1) * TW * 1.02,
        y = ((j / NY) * 2 - 1) * TH * 1.02;
      P.push(x, y, z(x, y));
      const e = 0.01,
        a = (z(x + e, y) - z(x - e, y)) / 2 / e,
        b = (z(x, y + e) - z(x, y - e)) / 2 / e,
        l = Math.hypot(a, b, 1);
      N.push(-a / l, -b / l, 1 / l);
    }
  for (let j = 0; j < NY; j++)
    for (let i = 0; i < NX; i++) {
      const a = i + j * (NX + 1);
      I.push(a, a + 1, a + NX + 2, a, a + NX + 2, a + NX + 1);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  g.setIndex(I);
  tube.screen.geometry.dispose();
  tube.screen.geometry = g;
}
// the plate, with a hole for the tube
function plate(tube, { TW, TH, r, VW, VH }, add) {
  const w = Math.max(VW, 10) * 1.2,
    h = VH * 1.1,
    s = new T.Shape(
      [
        [-w, -h],
        [w, -h],
        [w, h],
        [-w, h],
      ].map((p) => new T.Vector2(...p)),
    );
  s.holes.push(new T.Path(outline(TW + 0.1, TH + 0.1, r + 0.1).map((p) => new T.Vector2(...p))));
  add(new T.ShapeGeometry(s, 1), tube.mPanel, false);
}
// the bezel: a moulded ring, rolled from the glass out to the paint
function bezel(tube, { TW, TH, r }, add) {
  const prof = [
      [-0.16, -0.25],
      [-0.12, 0.02],
      [0.02, 0.2],
      [0.16, 0.31],
      [0.3, 0.335],
      [0.4, 0.29],
      [0.45, 0.18],
      [0.46, -0.02],
    ],
    P = [],
    I = [],
    n = 14,
    M = outline(1, 1, 0.5, n).length;
  for (const [o, z] of prof) for (const [x, y] of outline(TW + o, TH + o, r + o, n)) P.push(x, y, z);
  for (let a = 0; a < prof.length - 1; a++)
    for (let i = 0; i < M; i++) {
      const j = (i + 1) % M,
        q = a * M;
      I.push(q + i, q + M + i, q + j, q + j, q + M + i, q + M + j);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  const N = g.attributes.normal,
    C = g.attributes.position;
  let sum = 0;
  for (let i = 0; i < N.count; i++) sum += N.getZ(i);
  if (sum < 0) {
    g.setIndex(I.map((_, k) => I[k - (k % 3) + 2 - (k % 3)]));
    g.computeVertexNormals();
  }
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(C.count * 2), 2));
  add(g, tube.mBlack);
}
function wires(tube, { cables }, add) {
  for (const c of cables ?? []) {
    const pts = c.map((p) => V(...p)),
      p0 = pts[0];
    add(pipe(pts, 0.125, 12, 90), tube.mRubber);
    const plug = at(can(0.255, 0.255, 0.62, 24), 0, 0, 0),
      boot = at(can(0.17, 0.22, 0.55, 24), 0, 0.5, 0);
    for (const [g, m] of [
      [plug, tube.mSteel],
      [boot, tube.mRubber],
    ]) {
      g.rotateX(Math.PI / 2);
      g.translate(p0.x, p0.y, p0.z - 0.75);
      add(g, m);
    }
  }
}
// where the four screws are: at the corners of the plate
export const SCREW = 0.42;
function screws(tube, { VW, VH, cx, cy }, add) {
  const S = [];
  for (const [x, y] of [
    [-VW / 2 + 0.42, VH / 2 - 0.42],
    [VW / 2 - 0.42, VH / 2 - 0.42],
    [-VW / 2 + 0.42, -VH / 2 + 0.42],
    [VW / 2 - 0.42, -VH / 2 + 0.42],
  ]) {
    const g = turn(
      [
        [0, 0.09],
        [0.13, 0.085],
        [0.2, 0.04],
        [0.21, 0],
      ],
      24,
    );
    g.rotateX(Math.PI / 2);
    g.translate(x + cx, y + cy, 0);
    S.push(g);
  }
  add(join(S), tube.mSteel);
}
// everything again, for this shape of window
export function build(tube, L) {
  const { TW, TH, r, VW, VH } = L;
  Object.assign(tube, { TW, TH, VH, VW, knob: {} });
  tube.u.uTube.value.set(TW, TH, r);
  tube.box.traverse((o) => o.geometry?.dispose());
  tube.box.clear();
  const add = (g, m, cast = true) => {
    const o = new T.Mesh(g, m);
    o.castShadow = cast;
    o.receiveShadow = true;
    tube.box.add(o);
    return o;
  };

  glass(tube, L);
  plate(tube, L, add);
  bezel(tube, L, add);
  engrave(tube, L, add);
  controls(tube, L);
  wires(tube, L, add);
  screws(tube, L, add);
}
