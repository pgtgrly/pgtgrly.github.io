/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The tools every island is built with: ground, roads, homes, woods, lamps, stalls and people, and a note of which spots are taken.
import { fbm, noise, rng } from '../kit/shape.js';
import { Island, hex, groundAt, stamp, lamp, road } from './engine.js';
import { house, tree, stall } from './bricks.js';
import { AT, roadAt } from './map.js';

export function builder(narrow, lost, talks) {
  const R = rng(11),
    isles = AT.map((_, i) => new Island(i)),
    smoke = [],
    paths = [],
    lamps = [],
    acts = [],
    carts = [],
    cranes = [],
    thuds = [],
    spots = {};
  const lit = (I, x, z, t = 1.6, y = groundAt(x, z)) => {
    I.put('can', x, y, z, 0.1, 1.5, 0.1, '#4a4058', 2, t);
    I.put('box', x, y + 1.5, z, 0.26, 0.32, 0.26, '#fff0c9', 8, t + 0.1);
    I.put('pyr', x, y + 1.82, z, 0.4, 0.2, 0.4, '#4a4058', 2, t + 0.1);
    lamp(x, z, 5.5);
    lamps.push([x, y + 1.6, z]);
  };
  const taken = (x, z) => keep.some(([a, b, c, d]) => x > a && x < c && z > b && z < d),
    hold = (a, b, c, d) => keep.push([a, b, c, d]),
    keep = [],
    free = (x, z, r = 0.6) => {
      for (let a = 0; a < 4; a++) {
        const X = x + [r, -r, 0, 0][a],
          Z = z + [0, 0, r, -r][a];
        if (Math.abs(groundAt(X, Z) - groundAt(x, z)) > 0.1 || taken(X, Z)) return false;
      }
      return !taken(x, z);
    };
  const act = (id, k, x, z, ry = 0.8, o = {}) =>
    acts.push({
      k,
      id,
      x,
      y: o.y ?? groundAt(x, z),
      z,
      ry,
      t: 1.7 + R() * 0.6,
      c: (R() * 8) | 0,
      ph: R() * 6,
      ...o,
    });
  // the ground, one tile at a time
  const lay = (id, f, rx = AT[id].r, rz = AT[id].r) => {
    const o = AT[id],
      I = isles[id],
      S = Math.max(rx, rz) + 3,
      H = new Map(),
      key = (i, j) => (i + 500) * 1000 + j + 500;
    for (let i = Math.floor(o.x - S); i < o.x + S; i++)
      for (let j = Math.floor(o.z - S); j < o.z + S; j++) {
        const q = f(
          i + 0.5,
          j + 0.5,
          (Math.abs((i + 0.5 - o.x) / rx) ** 3.2 + Math.abs((j + 0.5 - o.z) / rz) ** 3.2) ** (1 / 3.2) +
            0.2 * fbm(i * 0.09 + id * 9, j * 0.09, 3, 3),
        );
        if (q) {
          H.set(key(i, j), q);
          stamp(i, j, i + 1, j + 1, q.h, true);
        }
      }
    for (const [k, q] of H) {
      const i = Math.floor(k / 1000) - 500,
        j = (k % 1000) - 500;
      let low = q.h;
      for (const [a, b] of [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
      ])
        low = Math.min(low, H.get(key(i + a, j + b))?.h ?? -1.2);
      low -= 0.3;
      I.put(
        'box',
        i + 0.5,
        low,
        j + 0.5,
        1,
        q.h - low,
        1,
        q.c,
        q.k || 0,
        0.02 + (Math.hypot(i - o.x, j - o.z) / o.r) * 0.55 + R() * 0.1,
      );
    }
  };
  const pick = (l, x, z, s = 0.13) =>
      l[
        Math.min(
          l.length - 1,
          Math.floor((noise(x * s, z * s, 5) * 0.7 + 0.5 + (R() - 0.5) * 0.22) * l.length),
        )
      ] || l[0],
    cols = (l) => l.map(hex),
    step = (v, q = 0.5) => Math.round(v / q) * q;
  const way = (pts, w = 0.9, people = 10, o = {}) => {
    if (w) road(pts, w);
    const p = { pts, people, ...o };
    paths.push(p);
    return p;
  };
  const near = (x, z) => roadAt(paths, x, z);
  const homes = (I, id, n, ok, opt) => {
    const o = AT[id];
    let made = 0;
    for (let i = 0; i < 1600 && made < n; i++) {
      const x = Math.round((o.x + (R() * 2 - 1) * o.r) * 2) / 2,
        z = Math.round((o.z + (R() * 2 - 1) * o.r) * 2) / 2;
      if (groundAt(x, z) < 0.9 || !ok(x, z) || near(x, z) < 1.7 || !free(x, z, 1.25)) continue;
      const turn = R() < 0.5,
        e = opt(x, z, R);
      if (e.dome) {
        I.put('box', x, 0.6, z, 2.2, groundAt(x, z) + 1.1, 2.2, '#fffaf0', 2, e.t);
        I.put('puff', x, groundAt(x, z) + 1.7, z, 1.9, 1.9, 1.9, '#35a79c', 2, e.t + 0.15);
        I.put('box', x, groundAt(x, z), z + 1.1, 0.5, 0.95, 0.06, '#2f6fd0', 6, e.t + 0.2);
        stamp(x - 1.1, z - 1.1, x + 1.1, z + 1.1, groundAt(x, z) + 1.9);
      } else
        house(I, x, z, groundAt(x, z), {
          w: turn ? 2.2 : 1.75,
          d: turn ? 1.75 : 2.2,
          turn,
          r: R,
          smoke: R() < 0.5 ? smoke : null,
          ...e,
        });
      hold(x - 1.55, z - 1.55, x + 1.55, z + 1.55);
      made++;
    }
    return made;
  };
  const wood = (I, id, n, kinds, min = 0.8, m = [0, 0, 0, 0]) => {
    const o = AT[id];
    for (let i = 0, k = 0; i < n * 12 && k < n; i++) {
      const x = o.x + (R() * 2 - 1) * (o.r + 2),
        z = o.z + (R() * 2 - 1) * (o.r + 2),
        y = groundAt(x, z);
      if (y < min || near(x, z) < 1.3 || !free(x, z, 0.45)) continue;
      const g = noise(x * 0.2, z * 0.2, 9);
      if (g < -0.12 && R() < 0.6) continue;
      tree(
        I,
        x,
        z,
        y,
        0.72 + R() * 0.42,
        kinds[
          Math.min(kinds.length - 1, Math.floor((noise(x * 0.14, z * 0.14, 2) * 0.8 + 0.5) * kinds.length))
        ] || kinds[0],
        0.9 + R() * 1.1,
        R,
      );
      hold(x - 0.5, z - 0.5, x + 0.5, z + 0.5);
      k++;
    }
  };
  // market stalls: what they sell, and somebody to sell it to
  const fruit = [
      [['#ff5a5f'], ['#ffc93c'], ['#7cc25c']],
      [
        ['#f3cd8a', 'box', 0.24, 0.14],
        ['#c9824a', 'can', 0.2, 0.16],
      ],
      [['#8a5bc7'], ['#5fae4e'], ['#ff8a3c']],
      [
        ['#7cc6f2', 'can', 0.15, 0.3],
        ['#ff94ad', 'can', 0.15, 0.3],
      ],
      [
        ['#fff3d6', 'can', 0.3, 0.16],
        ['#ffd257', 'gable', 0.26, 0.2],
      ],
    ],
    tint = ['#ff5a5f', '#3f63d8', '#ffc93c', '#3e9d7b', '#8a5bc7'],
    booth = (I, id, x, z, face, i, t) => {
      const y = groundAt(x, z);
      stall(I, x, z, y, face, tint[i % 5], fruit[i % 5], t, R);
      hold(x - 1.6, z - 1.2, x + 1.9, z + 1.6);
      act(id, 'stand', x - (face ? 0.35 : 0), z - (face ? 0 : 0.35), face ? 1.57 : 0, { y, t: t + 0.3 });
      const n = 1 + (i % 2);
      for (let q = 0; q < n; q++)
        act(
          id,
          q ? 'wave' : 'stand',
          x + (face ? 1.35 : -0.5 + q),
          z + (face ? -0.5 + q : 1.35),
          face ? -1.57 : 3.14,
          { y, t: t + 0.4 + q * 0.1 },
        );
      lamp(x, z + 0.5, 3.5, 0.8);
    };
  return {
    narrow,
    lost, // the island of a page that isn't there
    talks, // what each talk is called: one ship for each
    R,
    isles,
    smoke,
    paths,
    lamps,
    acts,
    carts,
    cranes,
    thuds,
    spots,
    lit,
    hold,
    free,
    act,
    lay,
    pick,
    cols,
    step,
    way,
    near,
    homes,
    wood,
    booth,
  };
}
