/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A piece of cloisonné for the plinth. Each coloured area is cut to the app's outline and edged in gold.
import { loops, strips } from '../marks.js';
import { Mason, M } from './mason.js';
import { lin } from './halls.js';
import { Q, mat } from './players.js';
import { TAU } from './clay.js';

const gild = lin('#f8bf46'),
  dark = lin('#5a3113');
const dyes = { attract: '#9d0518', orbit: '#30146f', pour: '#006894' };
export function casting(app) {
  const b = new Mason(),
    scale = 2.03,
    step = 2.4,
    rings = loops(app, step),
    front = lin(dyes[app.motion] || '#195d39');
  for (const ring of rings) {
    const expanded = ring.map(([x, y]) => [scale * x, scale * y]);
    for (let j = 0; j < expanded.length; j++) {
      const [x, y] = expanded[j],
        [u, v] = expanded.at(j - 1);
      if (Math.hypot(u - x, v - y) < 1e-5) continue;
      const wall = [
        [x, y, -0.14],
        [u, v, -0.14],
        [u, v, 0.11],
        [x, y, 0.11],
      ];
      b.as(M.gilt, dark, 0.6).face(wall);
      b.face(wall.reverse());
    }
    b.as(M.gilt, gild, 0.94).tube(
      [...expanded, expanded[0]].map(([x, y]) => [x, y, 0.108, 0.027]),
      { seg: 7 },
    );
  }
  // Cut through both faces of the casting, keeping even a fine interior hole.
  strips(app, step, [], (strip) => {
    const quad = (z) => strip.map(([x, y]) => [scale * x, scale * y, z]);
    b.as(M.plain, front, 0.93).face(quad(0.11), { n: [0, 0, 1] });
    b.as(M.gilt, dark, 0.58).face(quad(-0.14).reverse(), { n: [0, 0, -1] });
  });
  return b.done();
}
export function pearl() {
  const b = new Mason();
  b.as(M.gilt, gild, 0.95).lathe(
    Array.from({ length: 10 }, (_, j) => {
      const a = (j * Math.PI) / 9;
      return [Math.max(0.002, Math.sin(a)), -Math.cos(a)];
    }),
    { seg: 12 },
  );
  return b.done();
}
export function show(origin, app, index, T, c, fetchAt, botAt) {
  const [x, y, z] = origin,
    still = c.fixed,
    time = still ? (c.answer ? 2.76 : 0.3) : T,
    elapsed = Math.max(0, T - (c.opened ?? -20)),
    kick = still ? 0 : Math.exp(-elapsed * 2.8),
    walk = still && c.answer ? 0.48 : kick * Math.sin(elapsed * 9),
    arc = app.motion === 'orbit',
    pour = app.motion === 'pour',
    field = app.motion === 'attract',
    tilt = arc ? 0.12 : 0.035;
  const out = [
    {
      k: 'enamel' + index,
      m: mat({
        t: [x, y + 0.08 + 0.048 * Math.sin(time * 2.1) + 0.28 * walk, z + 0.15],
        q: Q.xyz(
          0.035 * Math.sin(time * 2),
          -0.16 + 0.095 * Math.cos(time * 1.6) + kick * (c.dir || 1),
          tilt * Math.sin(time * 1.7) + (still && c.answer ? -0.23 : 0),
        ),
      }),
    },
    {
      k: 'fetch',
      m: mat({
        t: [fetchAt[0], fetchAt[1] + Math.abs(walk) * 0.28, fetchAt[2]],
        q: Q.xyz(0, -0.44, 0.06 * Math.sin(time * 2)),
      }),
    },
    {
      k: 'botch',
      m: mat(
        {
          t: [botAt[0], botAt[1] + Math.max(0, walk) * 0.28, botAt[2]],
          q: Q.xyz(0, 0.39, -0.075 * Math.sin(time * 2.5)),
        },
        0.96,
      ),
    },
  ];
  // The beads on the ice counter come to the poles, trace a path or rain down.
  for (let i = 0; i < 10; i++) {
    const u = (i * 0.57 + time * 0.61) % 1,
      a = (i * TAU) / 10 + time,
      at = pour
        ? [x + 0.96 * Math.cos(i * 3.93), y + 1.32 - u * u * 2.79, z + 1.12]
        : field
          ? [
              x + (i & 1 ? 1 : -1) * (0.59 + 0.43 * (1 - u) * Math.cos(a)),
              y + 0.84 + (1 - u) * 0.57,
              z + 0.4 + 0.21 * Math.sin(a),
            ]
          : [x + 1.21 * Math.cos(a), y + (arc ? 0.93 : 1.15) * Math.sin(a), z + 0.34 + 0.4 * Math.cos(a)];
    out.push({
      k: 'pearl',
      m: mat(
        { t: at, q: Q.xyz(0, 0, 0) },
        0.03 + 0.047 * (i % 3 === 0 ? 1 : 0.45) * (pour || field ? Math.sin(u * Math.PI) : 1),
      ),
    });
  }
  for (let i = 0; i < 6; i++) {
    const hop = still ? 0 : Math.max(0, Math.sin(i + time * 3.8));
    out.push({
      k: 'pearl',
      m: mat({ t: [0.6 + i * 0.39, 1.46 + hop * 0.125, -3.06], q: Q.xyz(0, 0, 0) }, 0.091),
    });
  }
  return out;
}
