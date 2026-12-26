/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The rails themselves: two wires, the ties between them, hoops in the letters, and brass pins into the wall.
import * as T from '../kit/three.min.js';
import { mix, smooth, TAU } from '../kit/shape.js';
import { V, at, can, ring, join, Many, geo, paint } from '../kit/geo.js';
import { GAUGE, SEAT, cross } from './track.js';
import { WALL } from './lay.js';

const X = V(),
  Y = V(),
  Z = V(),
  B = new T.Matrix4();

const hw = GAUGE + 0.24;
// the painted board under a letter's rails
function boards(W) {
  const out = [];
  let run = [];
  const end = () => {
    if (run.length > 6) {
      const P = [],
        N = [],
        I = [];
      run.forEach(([q, t], i) => {
        const bx = t[1],
          by = -t[0],
          L = Math.hypot(bx, by) || 1,
          e = i === 0 ? -0.3 : i === run.length - 1 ? 0.3 : 0;
        for (const [s, z] of [
          [-1, 0],
          [1, 0],
          [-1, -0.16],
          [1, -0.16],
        ]) {
          P.push(
            q[0] + (bx / L) * hw * s + t[0] * e,
            q[1] + (by / L) * hw * s + t[1] * e,
            q[2] - SEAT - 0.16 + z,
          );
          N.push(z ? (bx / L) * s : (bx / L) * s * 0.3, z ? (by / L) * s : (by / L) * s * 0.3, z ? 0 : 1);
        }
      });
      for (let i = 0; i < run.length - 1; i++) {
        const a = i * 4,
          b = a + 4;
        I.push(
          a,
          a + 1,
          b,
          a + 1,
          b + 1,
          b,
          a + 2,
          a,
          b + 2,
          a,
          b,
          b + 2,
          a + 1,
          a + 3,
          b + 1,
          a + 3,
          b + 3,
          b + 1,
        );
      }
      out.push(paint(geo(P, N, I), '#efe0bd', 0.32));
    }
    run = [];
  };
  for (let i = 0; i < W.q.length; i += 2) {
    if (W.q[i][2] > -0.22 && i < W.q.length - 4 && Math.abs(W.T[i][2]) < 0.5) run.push([W.q[i], W.T[i]]);
    else end();
  }
  end();
  return out;
}

export function rails(w, { put, steel, brass, rail, glossy }) {
  const { M, scene } = w,
    tr = M.track,
    narrow = w.narrow && !w.band;
  const ties = new Many(at(can(0.045, 0.045, GAUGE * 2, 6), 0, 0, 0, 0, 0, Math.PI / 2), steel, 2600),
    hoops = new Many(ring(0.47, 0.038, 22, 5), steel, 700),
    pins = new Many(can(0.07, 0.07, 1, 8), brass, 900),
    feet = new Many(at(can(0.2, 0.24, 0.1, 16), 0, 0, 0, Math.PI / 2), brass, 900),
    pts = [];
  const wire = narrow ? 0.1 : 0.085,
    strips = [];
  for (const W of tr.wires) {
    const n = W.q.length,
      st = 2;
    for (let c = 0; c < n - 1; c += 240) {
      const P = [],
        Nn = [],
        I = [],
        K = [],
        sides = w.phone ? 5 : 7;
      let row = 0;
      for (let i = c; ; i += st) {
        const j = Math.min(i, n - 1),
          q = W.q[j],
          N = W.N[j],
          b = cross(W.T[j], N);
        for (const e of [-1, 1])
          for (let k = 0; k <= sides; k++) {
            const a = (k / sides) * TAU,
              ca = Math.cos(a),
              sa = Math.sin(a),
              nx = [0, 1, 2].map((m) => b[m] * ca + N[m] * sa);
            P.push(...[0, 1, 2].map((m) => q[m] - N[m] * SEAT + b[m] * GAUGE * e + nx[m] * wire));
            Nn.push(...nx);
            const v = W.face || (q[1] > M.bottom && !w.band) ? smooth(-0.75, -0.35, q[2]) : 1;
            K.push(mix(0.05, 1, v), mix(0.13, 1, v), mix(0.12, 1, v));
          }
        if (row % 1 === 0)
          for (const e of [-1, 1]) pts.push([0, 1, 2].map((m) => q[m] - N[m] * SEAT + b[m] * GAUGE * e));
        row++;
        if (j === n - 1 || i >= c + 240) break;
      }
      const L = (sides + 1) * 2;
      for (let i = 0; i < row - 1; i++)
        for (const o of [0, sides + 1])
          for (let k = 0; k < sides; k++) {
            const a = i * L + o + k,
              d = a + L;
            I.push(a, d, a + 1, a + 1, d, d + 1);
          }
      const gg = geo(P, Nn, I);
      gg.setAttribute('color', new T.BufferAttribute(new Float32Array(K), 3));
      put(gg, rail);
    }
    if (W.face) strips.push(...boards(W));
    for (let i = 4, k = 0; i < n - 3; i += 5, k++) {
      const q = W.q[i],
        N = W.N[i],
        t = W.T[i],
        c = [0, 1, 2].map((m) => q[m] - N[m] * (SEAT + 0.05));
      if (k % 2 === 0) {
        X.set(...cross(t, N));
        Y.set(...t);
        Z.set(...N);
        B.makeBasis(X, Y, Z).setPosition(...c);
        ties.set(ties.mesh.count, B);
      }
      if (W.face && q[2] > -0.9 && k % 4 === 1) hoops.aim(...q, ...t, 1);
      if (k % (W.face ? 5 : 7) === 3 && Math.abs(q[0]) < 60) {
        const L = c[2] - WALL;
        if (L > 0.3 && L < 5.5 && N[2] > -0.3) {
          pins.put(c[0], c[1], WALL + L / 2, Math.PI / 2, 0, 0, 1, L, 1);
          feet.put(c[0], c[1], WALL + 0.05);
        }
      }
    }
  }
  if (strips.length) put(join(strips), glossy);
  for (const m of [ties, hoops, pins, feet]) scene.add(m.done().mesh);
  return pts;
}
