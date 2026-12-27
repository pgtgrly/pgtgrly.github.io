/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name: ten blocks of flats.
import person from '../words.js';
import { K, plan, area, mix } from './make.js';
import { F } from './plan.js';

const [firstName, lastName] = person.name.toUpperCase().split(/\s+/);

const LETTER = [
  '#d9523f',
  '#eba42b',
  '#2f8f6b',
  '#2a7f9e',
  '#d56a8c',
  '#7a62ad',
  '#e0762c',
  '#3a78c2',
  '#c23f5b',
  '#5e9a3c',
];

export function* name(town, land) {
  const { L, r, H, B, bulbs, tank, dish, plant, washing, lid } = land;
  /* the name: ten blocks of flats */
  const letters = (town.letters = []);
  const row = (word, x, z, first) => {
    [...word].forEach((ch, i) => {
      const p = plan(ch, L.W, L.H, L.t),
        ox = x + i * (L.W + L.gap),
        M = (p) => p.map(([a, b]) => [ox + a, z + b]),
        outer = M(p.outer),
        holes = p.holes.map(M),
        n = first + i,
        id = n + 1,
        c = LETTER[n],
        seed = 0.11 + n * 0.083,
        fl = 2,
        y = 0.17 + fl * F,
        h = H(ox + L.W / 2, z + L.H / 2);
      for (const poly of [outer, ...holes]) {
        const s = Math.sign(area(poly)),
          hole = poly !== outer,
          N = poly.length;
        for (let k = 0; k < N; k++) {
          let a = poly[k],
            b = poly[(k + 1) % N];
          if (hole ? s > 0 : s < 0) [a, b] = [b, a];
          const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
          if (l < 1.7) h.wall(a, b, 0.17, y, c, K.plaster, seed);
          else {
            const m = Math.max(1, Math.round(l / 2.9)),
              tx = (b[0] - a[0]) / l,
              tz = (b[1] - a[1]) / l,
              nx = tz,
              nz = -tx;
            h.wall(a, b, 0.17, y, c, K.wall, seed + k * 0.07, 0, m, fl);
            const yaw = Math.atan2(nx, nz);
            for (let f = 0; f < fl; f++)
              for (let j = 0; j < m; j++) {
                const q = ((j + 0.5) * l) / m,
                  X = a[0] + tx * q,
                  Z = a[1] + tz * q,
                  Y = 0.17 + f * F;
                if (f && nz > 0.3 && (j + k) % 2 === 0) {
                  h.box(X + nx * 0.5, Y - 0.06, Z + nz * 0.5, (l / m) * 0.84, 0.12, 1, '#f2ead8', K.plaster, {
                    yaw,
                    foot: true,
                  });
                  for (let v = 0; v < 3; v++)
                    h.box(
                      X + nx * 0.96,
                      Y + 0.28 + v * 0.3,
                      Z + nz * 0.96,
                      (l / m) * 0.82,
                      0.04,
                      0.04,
                      '#f2ead8',
                      K.matt,
                      { yaw },
                    );
                  for (const e of [-1, -0.5, 0, 0.5, 1])
                    h.box(
                      X + nx * 0.96 + ((tx * e * l) / m) * 0.4,
                      Y,
                      Z + nz * 0.96 + ((tz * e * l) / m) * 0.4,
                      0.05,
                      0.9,
                      0.05,
                      '#f2ead8',
                      K.matt,
                      { yaw },
                    );
                  if (r() < 0.6) plant(h, X + nx * 0.7 + tx * 0.7, Y + 0.06, Z + nz * 0.7 + tz * 0.7, 0.7);
                } else
                  h.box(
                    X + nx * 0.2,
                    Y + F * 0.83,
                    Z + nz * 0.2,
                    (l / m) * 0.66,
                    0.07,
                    0.42,
                    '#f2ead8',
                    K.plaster,
                    { yaw, foot: true },
                  );
              }
          }
        }
      }
      lid(h, outer, holes, y, '#f1ead9', '#fff8e8', id, seed, 0.75);
      for (const poly of [outer, ...holes])
        for (let k = 0; k < poly.length; k++) {
          const a = poly[k],
            b = poly[(k + 1) % poly.length],
            l = Math.hypot(b[0] - a[0], b[1] - a[1]),
            m = Math.max(1, Math.round(l / 0.62));
          for (let j = 0; j < m; j++)
            bulbs.push([mix(a[0], b[0], j / m), y + 0.82, mix(a[1], b[1], j / m), id]);
        }
      const q = {
        x: ox + L.W / 2,
        z: z + L.H / 2,
        outer,
        holes,
        h: y,
        id,
        colour: c,
        floor: y - F,
        letter: ch,
        seed,
        ox,
        oz: z,
      };
      letters.push(q);
      B.push(q);
      h.slab(outer, holes, q.floor + 0.01, '#8d8272', K.roof, seed);
    });
  };
  const x0 = -L.name / 2;
  row(firstName, x0, L.A0 + 2.9, 0);
  row(lastName, x0, L.B0 + 2.6, firstName.length);
  yield;
  // what people keep up there. Little enough that the letters stay letters
  {
    const T0 = 0.17 + 2 * F + 0.1,
      on = (n, u, v, f) => {
        const q = letters[n],
          h = H(q.x, q.z);
        f(h, q.ox + u * L.W, q.oz + v * L.H, q.id);
      },
      tk = (n, u, v, c = '#101113') =>
        on(n, u, v, (h, x, z, id) => {
          h.box(x, T0, z, 1.5, 0.5, 1.5, '#b9b2a3', K.raw, { id });
          h.put(tank, x, T0 + 0.5, z, 0, 1.05, c, K.shine, 0, id);
        }),
      t = L.t / L.W / 2,
      th = L.t / L.H / 2;
    tk(0, t, 0.9);
    tk(1, t, 0.92, '#2d5fa8');
    tk(3, t, 0.08);
    tk(3, 1 - t, 0.93, '#e8e6dc');
    tk(5, 0.5, 0.9);
    tk(6, t, 0.5);
    tk(8, 1 - t, 0.2, '#2d5fa8');
    tk(9, 0.5, 1 - th);
    tk(7, 0.5, th * 1.25, '#e8e6dc');
    const wl = (n, u0, v0, u1, v1) => {
      const q = letters[n],
        h = H(q.x, q.z);
      washing(h, q.ox + u0 * L.W, q.oz + v0 * L.H, q.ox + u1 * L.W, q.oz + v1 * L.H, T0, q.id);
    };
    wl(0, 0.08, 0.74, 0.08 + t * 1.6, 0.74);
    wl(0, t * 1.7, 0.13, 0.8, 0.13);
    wl(2, 0.4, 0.7, 0.62, 0.7);
    wl(3, t * 0.4, 0.3, t * 1.7, 0.34);
    wl(4, 0.33, 0.72, 0.67, 0.72);
    wl(5, 0.1, 0.1, 0.26, 0.1);
    wl(6, 0.3, 1 - th * 1.4, 0.8, 1 - th * 1.4);
    wl(8, t * 0.3, 0.8, t * 1.7, 0.8);
    wl(9, 0.3, th, 0.75, th);
    wl(7, 0.38, 0.71, 0.64, 0.71);
    const po = (n, l) => {
      for (const [u, v] of l) on(n, u, v, (h, x, z, id) => plant(h, x, T0, z, 0.8 + r() * 0.5, id));
    };
    po(1, [
      [0.9, 0.97],
      [0.84, 0.97],
      [0.05, 0.5],
      [0.05, 0.55],
    ]);
    po(4, [
      [0.06, 0.96],
      [0.11, 0.96],
      [0.94, 0.96],
    ]);
    po(9, [
      [0.55, 0.5],
      [0.62, 0.5],
      [0.7, 0.5],
      [0.06, 0.4],
    ]);
    po(2, [
      [0.95, 0.97],
      [0.89, 0.97],
    ]);
    on(5, 0.9, 0.06, (h, x, z, id) => h.put(dish, x, T0 + 0.7, z, -0.5, 1.3, '#d5d9db', K.shine, 0, id));
    on(3, 0.93, 0.1, (h, x, z, id) => h.put(dish, x, T0 + 0.7, z, -0.7, 1.2, '#d5d9db', K.shine, 0, id));
  }
  Object.assign(land, { x0 });
}
