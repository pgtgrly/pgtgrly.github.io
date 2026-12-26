/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Gulmohar, jacaranda, rain tree, coconut. The leaves are single cards the light comes through.
import * as T from '../kit/three.min.js';
import { tree, thinStuff } from '../kit/nature.js';
import { Many, V, pipe, geo } from '../kit/geo.js';
import { rng, TAU, mix } from '../kit/shape.js';
import { lampLit } from './make.js';
import { choose, together } from './spare.js';

// a leaf up close is a card of four corners; further off, and in the shadow, a single triangle
const CARD = [
  [-0.5, 0.3],
  [0, 0],
  [0.5, 0.3],
  [0, 1],
];
const CHIP = [
  [-0.54, 0.16],
  [0.54, 0.16],
  [0, 1.08],
];
// some of the leaves as one shape. The fewer of them, the larger each has to be to fill the same crown
function foliage(leaves, corners, big = 1) {
  const P = [],
    N = [],
    U = [],
    C = [],
    I = [];
  for (const { x, y, z, d, u, a, s, long, c } of leaves) {
    const o = P.length / 3,
      w = s * big * 0.8,
      l = s * big * long,
      back = (s * long * (big - 1)) / 2; // a larger leaf keeps its middle where it was
    for (const [e, f] of corners) {
      const k = f * l - back;
      P.push(x + d.x * k + a.x * e * w, y + d.y * k + a.y * e * w, z + d.z * k + a.z * e * w);
      N.push(u.x, u.y, u.z);
      U.push(e + 0.5, f);
      C.push(c.r, c.g, c.b);
    }
    for (let i = 2; i < corners.length; i++) I.push(o, o + i - 1, o + i);
  }
  const g = geo(P, N, I, U);
  g.setAttribute('color', new T.BufferAttribute(new Float32Array(C), 3));
  return g;
}
function crown(tips, n, size, colours, seed, { flat = 1, droop = 0.2, long = 1 } = {}) {
  const r = rng(seed),
    leaves = [];
  let cy = 0;
  for (const [p] of tips) cy += p.y;
  cy /= tips.length;
  for (let i = 0; i < n; i++) {
    const [p] = tips[Math.floor(r() * tips.length)],
      s = mix(size[0], size[1], r()),
      an = r() * TAU,
      tilt = (r() - 0.35) * 1.3;
    const x = p.x + (r() - 0.5) * 1.1,
      y = p.y + (r() - 0.5) * 0.7 * flat,
      z = p.z + (r() - 0.5) * 1.1,
      d = V(Math.cos(an) * Math.cos(tilt), Math.sin(tilt) - droop, Math.sin(an) * Math.cos(tilt)).normalize(),
      u = V(x * 0.18 + (r() - 0.5) * 0.5, 1, z * 0.18 + (r() - 0.5) * 0.5).normalize(),
      a = d.clone().cross(u).normalize();
    u.copy(a).cross(d);
    const dark = mix(0.5, 1.12, Math.min(1, Math.max(0, (y - cy) * 0.55 + 0.6))),
      c = new T.Color(colours[Math.floor(Math.pow(r(), 1.2) * colours.length)])
        .offsetHSL((r() - 0.5) * 0.03, 0, (r() - 0.5) * 0.07)
        .multiplyScalar(dark);
    leaves.push({ x, y, z, d, u, a, s, long, c });
  }
  return leaves;
}
/* the wood again, out of the same points: every branch thicker than min, with a ring only every so often */
function boughs(wood, min, every) {
  const { position: p, uv } = wood.attributes,
    a = V(),
    b = V(),
    I = [];
  for (let i = 0; i < p.count;) {
    let sides = 0;
    while (uv.getX(i + sides) < 0.999) sides++;
    const ring = sides + 1;
    let rings = 1;
    while (i + rings * ring < p.count && uv.getY(i + rings * ring) > 0) rings++;
    a.fromBufferAttribute(p, i);
    b.fromBufferAttribute(p, i + (sides >> 1));
    if (a.distanceTo(b) / 2 > min) {
      const steps = Math.max(1, Math.round((rings - 1) / every));
      for (let k = 0; k < steps; k++) {
        const [lo, hi] = [k, k + 1].map((v) => i + Math.round((v / steps) * (rings - 1)) * ring);
        for (let j = 0; j < sides; j++) I.push(lo + j, lo + j + 1, hi + j, lo + j + 1, hi + j + 1, hi + j);
      }
    }
    i += rings * ring;
  }
  const g = wood.clone();
  g.setIndex(I);
  return g;
}
function graded(shapes, mat, n) {
  const names = Object.keys(shapes),
    { shape, parts } = together(Object.values(shapes)),
    m = new Many(shape, mat, n);
  choose(m.mesh, Object.fromEntries(names.map((k, i) => [k, parts[i]])));
  return m;
}
/* coconut palms: a leaning trunk and a crown of fronds */
const trunk = (sides, steps) =>
  pipe(
    [V(0, 0, 0), V(0.25, 2.2, 0.1), V(0.7, 4.6, 0.2), V(1.35, 7.2, 0.25)],
    (t) => 0.17 - 0.07 * t + 0.012 * Math.sin(t * 90),
    sides,
    steps,
  );
function fronds(joints) {
  const P = [],
    N = [],
    U = [],
    C = [],
    I = [],
    r = rng(4),
    c = new T.Color(),
    step = 15 / joints;
  for (let f = 0; f < 17; f++) {
    const a = (f / 17) * TAU * 2.4 + r() * 0.3,
      rise = mix(1.15, -0.35, f / 17),
      len = 2.7 + r() * 0.6;
    let x = 1.35,
      y = 7.2,
      z = 0.25,
      e = rise;
    for (let i = 0; i < joints; i++) {
      const t = i / joints,
        st = len / joints;
      const nx = x + Math.cos(a) * Math.cos(e) * st,
        ny = y + Math.sin(e) * st,
        nz = z + Math.sin(a) * Math.cos(e) * st;
      e -= 0.15 * step;
      for (const s of [-1, 1]) {
        const l = 0.95 * Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.18)) + 0.06,
          sx = -Math.sin(a) * s,
          sz = Math.cos(a) * s,
          o = P.length / 3;
        const tip = [
          nx + sx * l * 0.85 + Math.cos(a) * l * 0.5,
          ny - l * 0.5,
          nz + sz * l * 0.85 + Math.sin(a) * l * 0.5,
        ];
        c.set(['#4c7a24', '#5f8d2c', '#3c641c'][i % 3]).multiplyScalar(f > 13 ? 0.7 : 1);
        P.push(x, y, z, nx, ny, nz, ...tip);
        for (let q = 0; q < 3; q++) {
          N.push(sx * 0.3, 1, sz * 0.3);
          U.push(0.5, t);
          C.push(c.r, c.g, c.b);
        }
        I.push(o, o + 1, o + 2);
      }
      x = nx;
      y = ny;
      z = nz;
    }
  }
  const g = geo(P, N, I, U);
  g.setAttribute('color', new T.BufferAttribute(new Float32Array(C), 3));
  return g;
}
const SORTS = [
  {
    wood: { seed: 5, height: 6.4, girth: 0.3, spread: 0.72, up: 0.02, bare: 0.3 },
    leaf: ['#e2310f', '#f04a12', '#c9240c', '#f26a1c', '#3f6a22', '#d6300e'],
    n: 2300,
    size: [0.34, 0.66],
    flat: 0.5,
  },
  {
    wood: { seed: 9, height: 7, girth: 0.26, spread: 0.55, up: 0.1, bare: 0.3 },
    leaf: ['#8a6fd0', '#7a5cc6', '#a48ce0', '#6d50b4', '#9a7fdc'],
    n: 2300,
    size: [0.32, 0.62],
    flat: 0.8,
  },
  {
    wood: { seed: 14, height: 7.4, girth: 0.36, spread: 0.66, up: 0.05, bare: 0.26 },
    leaf: ['#3d6420', '#4f7a28', '#2e5219', '#648c33', '#46701f'],
    n: 2500,
    size: [0.34, 0.68],
    flat: 0.7,
  },
];
export function makeTrees(town, wind, bark, small) {
  const leafM = lampLit(
      thinStuff(wind, { colours: true, vary: 0.1, rough: 0.6, sway: 0.05, back: 1.5 }),
      'leaf',
    ),
    out = [];
  SORTS.forEach((s, i) => {
    const mine = town.trees.filter((t) => t[2] === i),
      { wood, tips } = tree({ levels: 4, sides: 5, ...s.wood }),
      n = Math.round(s.n * (small ? 0.55 : 1)),
      leaves = crown(tips, n, s.size, s.leaf, i + 3, s),
      some = (part) => leaves.slice(0, Math.round(n * part)), // they lie in no order, so any part of them fills the crown
      trunks = { near: wood, away: boughs(wood, 0.03, 2.5), awayShadow: boughs(wood, 0.07, 4) },
      green = {
        near: foliage(leaves, CARD),
        away: small ? foliage(some(0.5), CHIP, 1.4) : foliage(leaves, CHIP),
        shadow: foliage(leaves, CHIP),
        awayShadow: foliage(some(0.25), CHIP, 1.9),
      };
    out.push({ mine, sets: [graded(trunks, bark, mine.length), graded(green, leafM, mine.length)] });
  });
  {
    const mine = town.trees.filter((t) => t[2] === 3),
      stem = { near: trunk(8, 40), away: trunk(5, 7) },
      leaf = { near: fronds(15), away: fronds(8) };
    out.push({ mine, sets: [graded(stem, bark, mine.length), graded(leaf, leafM, mine.length)] });
  }
  const r = rng(8);
  for (const o of out) for (const t of o.mine) t.push(r() * 6.3, t[3] * (0.95 + r() * 0.15));
  for (const o of out) for (const m of o.sets) town.scene.add(m.mesh);
  // only the trees near the picture are drawn
  let was = '';
  town.every(() => {
    const e = town.eye,
      k = [(e.x / 3) | 0, (e.z / 3) | 0, (e.w / 4) | 0, (e.d / 4) | 0, (e.s * 20) | 0].join();
    if (k === was) return;
    was = k;
    for (const o of out) {
      for (const m of o.sets) m.clear();
      for (const [x, z, , , yaw, q] of o.mine)
        if (town.sees(x, z, 9)) for (const m of o.sets) m.put(x, 0.1, z, 0, yaw, 0, q, q, q);
      for (const m of o.sets) m.done();
    }
  });
  return out;
}
