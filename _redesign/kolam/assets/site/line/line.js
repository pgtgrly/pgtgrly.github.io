/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The one line: made ready part by part, and poured as far as it should have got.
import { fill } from './colours.js';
import { foot } from '../floor/steps.js';
import { Q, raw, POWDER, WHITE, quiet } from '../page.js';
import { live } from '../live.js';
import { strip, pinch } from '../floor/flour.js';
import { T, rng } from '../floor/things.js';
import { flour, slowCard } from '../stage.js';
import { stencil, release } from './pour.js';
import { noises } from '../voice.js';

/* the one line */
export const BEAM = +(Q.get('beam') ?? 2.6);
export const line = { drawn: 0, want: 0, tip: [0, 0], speed: 0, len: 1 };
const PETALS = ['yellow', 'orange', 'pink', 'red', 'violet'].map((c) => raw(POWDER[c]));
// turn one more part of the plan into something that can be poured
export function ready(p) {
  if (p.geo) return;
  const m = (p.m = new Float32Array(p.pts.length * 2));
  p.pts.forEach((q, i) => {
    m[i * 2] = q[0] * live.U;
    m[i * 2 + 1] = q[1] * live.U;
  });
  const i = live.plan.parts.indexOf(p),
    before = live.plan.parts[i - 1];
  if (before) ready(before);
  p.m0 = before ? before.m1 : 0;
  p.geo = strip(m, p.m0);
  p.len0 = p.len;
  p.len = p.geo.L[p.geo.n - 1];
  p.m1 = p.m0 + p.len;
  line.len = p.m1;
  p.poured = 0;
  if (p.chain) {
    const v = [],
      c = [];
    p.ends = [];
    p.loops.forEach((l, k) => {
      const q = l.poly.map((a) => [a[0] * live.U, a[1] * live.U]),
        cx = q.reduce((a, b) => a + b[0], 0) / q.length,
        cz = q.reduce((a, b) => a + b[1], 0) / q.length,
        C = PETALS[(k + (p.id === 'rim' ? k * 2 : i)) % (p.id === 'rim' ? 3 : 5)],
        s = q.map((a) => [cx + (a[0] - cx) * 0.84, cz + (a[1] - cz) * 0.84]);
      if (q.length)
        for (let j = 0; j < s.length; j++) {
          const a = s[j],
            b = s[(j + 1) % s.length];
          v.push(cx, cz, ...a, ...b);
          c.push(...C, ...C, ...C);
        }
      p.ends.push([l.s * p.len, v.length / 2]);
    });
    const g = (p.petals = new T.BufferGeometry());
    g.boundingSphere = new T.Sphere();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 2));
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(c), 3));
    p.done = 0;
  } else p.D = p.g.dots.map((d) => [(p.cx + d[0]) * live.U, (p.cz - d[1]) * live.U]);
}
export const find = (L, v) => {
  let a = 0,
    b = L.length - 1;
  while (a < b) {
    const m = (a + b) >> 1;
    L[m] < v ? (a = m + 1) : (b = m);
  }
  return a;
};
// the dots come first, everywhere, before any line: that is how it is done
const layDots = (p, n = 1e9) => {
  p.laid ??= 0;
  if (p.laid >= p.D.length) return 0;
  const rr = rng(p.laid + 4),
    to = Math.min(p.D.length, p.laid + n),
    did = to - p.laid;
  flour.to();
  for (; p.laid < to; p.laid++) pinch(flour, ...p.D[p.laid], live.U * 0.1, WHITE, 60, rr);
  flour.send();
  return did;
};
export function sowDots() {
  let n = quiet ? 1e9 : slowCard ? 30 : 70;
  for (const p of live.plan.parts) if (p.D && n > 0) n -= layDots(p, n);
}
// the first grain of a pattern: its dots are all there, and its powder is cut out, ready to go down with the line
function open(p) {
  p.begun = true;
  if (p.chain) return;
  const colours = (p.id === 'name' ? null : fill(p)) || p.fill;
  if (colours) {
    const X = p.D.map((d) => d[0]),
      Z = p.D.map((d) => d[1]),
      k = live.U * 0.6,
      [x1, x2, z1, z2] = [Math.min(...X) - k, Math.max(...X) + k, Math.min(...Z) - k, Math.max(...Z) + k],
      r = { x: (x1 + x2) / 2, z: (z1 + z2) / 2, w: x2 - x1, h: z2 - z1, x1, x2, z1, z2 };
    p.path = new Path2D();
    for (let i = 0; i < p.m.length; i += 2) p.path[i ? 'lineTo' : 'moveTo'](p.m[i], p.m[i + 1]);
    p.path.closePath();
    const draw = (x) => {
      colours(x, r, p.path);
      x.globalCompositeOperation = 'destination-out';
      x.lineWidth = live.U * 0.1;
      x.stroke(p.path);
    };
    p.pic = stencil(r, draw, 0.7);
  }
  layDots(p);
}
// every loop of a string that the line has closed gets its powder and its dot
function hang(p, b) {
  let k = p.done;
  while (k < p.ends.length && p.ends[k][0] <= b + 1e-4) k++;
  if (k === p.done) return;
  flour.tint(p.petals, p.done ? p.ends[p.done - 1][1] : 0, p.ends[k - 1][1], p.geo.box);
  flour.to();
  const rand = rng(k);
  for (const d of p.dots.slice(p.done, k))
    pinch(flour, d[0] * live.U, d[1] * live.U, live.U * 0.085, WHITE, 50, rand);
  flour.send();
  p.done = k;
}
// whoever draws it leaves a footprint now and then
function walk(p, b) {
  const near = p.steps.slice(p.step).filter((q) => q.s <= b);
  if (!near.length) return;
  flour.to();
  for (const q of near) foot(q.x, q.z, q.d, q.left);
  flour.send();
  p.step += near.length;
}
// the line itself, from one of its points to another
function run(p, i0, i1, last, seed) {
  let box = p.geo.box;
  if (i1 - i0 < 900) {
    box = [1e9, 1e9, -1e9, -1e9];
    for (let i = i0; i <= i1; i++)
      for (const k of [0, 1]) {
        box[k] = Math.min(box[k], p.m[i * 2 + k]);
        box[k + 2] = Math.max(box[k + 2], p.m[i * 2 + k]);
      }
  }
  if (p.pic) {
    flour.brush(p.geo.g, i0, i1, box, p.pic, live.U * 0.98, seed);
    if (last) {
      for (const s of [1, 2]) flour.shake(p.pic, 0.5, seed + s, 0.8);
      release(p.pic);
      p.pic = null;
    }
  }
  flour.run(p.geo.g, i0, i1, box, { w: live.U * 0.052, seed: 2.7 });
  p.poured = i1;
  line.tip = [p.m[i1 * 2], p.m[i1 * 2 + 1]];
}
// let it run on to a certain length, in metres from where it began
export function pourLine(to) {
  to = Math.min(to, line.len);
  if (to <= line.drawn + 1e-5) return;
  const from = line.drawn;
  for (const [i, p] of live.plan.parts.entries()) {
    if (!p.geo || p.m1 <= from || p.m0 >= to) continue;
    const b = Math.min(p.len, to - p.m0),
      last = b >= p.len - 1e-4,
      i0 = p.poured,
      i1 = last ? p.geo.n - 1 : Math.max(i0, find(p.geo.L, b) - 1);
    if (!p.begun) open(p);
    if (p.chain) hang(p, b);
    if (p.steps) walk(p, b);
    if (i1 > i0) run(p, i0, i1, last, i);
  }
  line.drawn = to;
  noises.pour(Math.min(0.4, to - from));
}
