// Gulmohar, jacaranda, rain tree, coconut. The leaves are single cards the light comes through.
import * as T from '../kit/three.min.js';
import { tree, thinStuff } from '../kit/nature.js';
import { Many, V, pipe, geo } from '../kit/geo.js';
import { rng, TAU, mix } from '../kit/shape.js';
import { lampLit } from './make.js';

const crown = (tips, n, size, colours, seed, { flat = 1, droop = 0.2, long = 1 } = {}) => {
  const r = rng(seed),
    P = [],
    N = [],
    U = [],
    C = [],
    I = [],
    d = V(),
    u = V(),
    a = V(),
    c = new T.Color();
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
      z = p.z + (r() - 0.5) * 1.1;
    d.set(Math.cos(an) * Math.cos(tilt), Math.sin(tilt) - droop, Math.sin(an) * Math.cos(tilt)).normalize();
    u.set(x * 0.18 + (r() - 0.5) * 0.5, 1, z * 0.18 + (r() - 0.5) * 0.5).normalize();
    a.copy(d).cross(u).normalize();
    u.copy(a).cross(d);
    c.set(colours[Math.floor(Math.pow(r(), 1.2) * colours.length)]).offsetHSL(
      (r() - 0.5) * 0.03,
      0,
      (r() - 0.5) * 0.07,
    );
    const dark = mix(0.5, 1.12, Math.min(1, Math.max(0, (y - cy) * 0.55 + 0.6))),
      o = P.length / 3;
    for (const [e, f] of [
      [-0.5, 0.3],
      [0, 0],
      [0.5, 0.3],
      [0, 1],
    ]) {
      P.push(
        x + d.x * f * s * long + a.x * e * s * 0.8,
        y + d.y * f * s * long + a.y * e * s * 0.8,
        z + d.z * f * s * long + a.z * e * s * 0.8,
      );
      N.push(u.x, u.y, u.z);
      U.push(e + 0.5, f);
      C.push(c.r * dark, c.g * dark, c.b * dark);
    }
    I.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  const g = geo(P, N, I, U);
  g.setAttribute('color', new T.BufferAttribute(new Float32Array(C), 3));
  return g;
};
export function makeTrees(town, wind, bark, small) {
  const k = small ? 0.55 : 1,
    sort = [
      {
        t: tree({ seed: 5, height: 6.4, girth: 0.3, levels: 4, spread: 0.72, up: 0.02, bare: 0.3, sides: 5 }),
        leaf: ['#e2310f', '#f04a12', '#c9240c', '#f26a1c', '#3f6a22', '#d6300e'],
        n: 2300,
        size: [0.34, 0.66],
        flat: 0.5,
      },
      {
        t: tree({ seed: 9, height: 7, girth: 0.26, levels: 4, spread: 0.55, up: 0.1, bare: 0.3, sides: 5 }),
        leaf: ['#8a6fd0', '#7a5cc6', '#a48ce0', '#6d50b4', '#9a7fdc'],
        n: 2300,
        size: [0.32, 0.62],
        flat: 0.8,
      },
      {
        t: tree({
          seed: 14,
          height: 7.4,
          girth: 0.36,
          levels: 4,
          spread: 0.66,
          up: 0.05,
          bare: 0.26,
          sides: 5,
        }),
        leaf: ['#3d6420', '#4f7a28', '#2e5219', '#648c33', '#46701f'],
        n: 2500,
        size: [0.34, 0.68],
        flat: 0.7,
      },
    ];
  const leafM = lampLit(
      thinStuff(wind, { colours: true, vary: 0.1, rough: 0.6, sway: 0.05, back: 1.5 }),
      'leaf',
    ),
    all = town.trees,
    out = [];
  sort.forEach((s, i) => {
    const mine = all.filter((t) => t[2] === i),
      wood = new Many(s.t.wood, bark, mine.length),
      cr = new Many(crown(s.t.tips, Math.round(s.n * k), s.size, s.leaf, i + 3, s), leafM, mine.length);
    out.push({ mine, sets: [wood, cr] });
  });
  {
    // coconut palms: a leaning trunk and a crown of fronds
    const mine = all.filter((t) => t[2] === 3),
      trunk = pipe(
        [V(0, 0, 0), V(0.25, 2.2, 0.1), V(0.7, 4.6, 0.2), V(1.35, 7.2, 0.25)],
        (t) => 0.17 - 0.07 * t + 0.012 * Math.sin(t * 90),
        8,
        40,
      ),
      P = [],
      N = [],
      U = [],
      C = [],
      I = [],
      r = rng(4),
      c = new T.Color();
    for (let f = 0; f < 17; f++) {
      const a = (f / 17) * TAU * 2.4 + r() * 0.3,
        rise = mix(1.15, -0.35, f / 17),
        len = 2.7 + r() * 0.6;
      let x = 1.35,
        y = 7.2,
        z = 0.25,
        e = rise;
      for (let i = 0; i < 15; i++) {
        const t = i / 15,
          st = len / 15;
        const nx = x + Math.cos(a) * Math.cos(e) * st,
          ny = y + Math.sin(e) * st,
          nz = z + Math.sin(a) * Math.cos(e) * st;
        e -= 0.15;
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
    out.push({ mine, sets: [new Many(trunk, bark, mine.length), new Many(g, leafM, mine.length)] });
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
