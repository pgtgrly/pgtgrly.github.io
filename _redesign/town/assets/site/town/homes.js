/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A building, and what stands on and around one: tanks, washing, balconies, shop fronts, plants, poles.
import { Heap, K, inset, area, place, at, can, turn, rng, T } from './make.js';
import { F, WORDS } from './plan.js';
import { bead, lean, plain } from './spare.js';

// the height of a floor; the width of a road
const PAINT = [
  '#d8836a',
  '#e0b25a',
  '#6fa58b',
  '#6f9fb0',
  '#d99aa8',
  '#e6d8b4',
  '#8aa3c4',
  '#b7a0c6',
  '#c96a70',
  '#a3b878',
  '#e9c39a',
  '#cf8a4c',
  '#e2dccb',
  '#c9b8a0',
  '#93b7ae',
  '#d9c27a',
];

export function homes(town, land) {
  const L = town.L,
    r = rng(41),
    heaps = new Map(),
    H = (x, z) => {
      const k = Math.floor(x / 46) + ',' + Math.floor(z / 46);
      let h = heaps.get(k);
      if (!h) heaps.set(k, (h = new Heap()));
      return h;
    },
    B = (town.homes = []),
    lamps = (town.lamps = []),
    trees = (town.trees = []),
    bulbs = (town.bulbs = []);
  let next = 11;
  const pick = (a) => a[Math.floor(r() * a.length)],
    tint = (c, k = 0.12) => {
      const q = new T.Color(c).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * k);
      return '#' + q.getHexString();
    };
  // round things on roofs. The points go from the foot up, so that the outside is out
  const tank = plain(
      lean(
        turn(
          [
            [0.56, 0],
            [0.6, 0.1],
            [0.6, 0.42],
            [0.63, 0.46],
            [0.6, 0.5],
            [0.6, 0.72],
            [0.63, 0.76],
            [0.6, 0.8],
            [0.6, 1.0],
            [0.52, 1.08],
            [0.24, 1.2],
            [0.2, 1.3],
            [0, 1.28],
          ],
          14,
        ),
      ),
      lean(
        turn(
          [
            [0.61, 0],
            [0.62, 1.0],
            [0.24, 1.24],
            [0, 1.29],
          ],
          9,
        ),
      ),
      1.2,
    ),
    dish = plain(
      lean(
        turn(
          [
            [0, 0.06],
            [0.2, 0.09],
            [0.38, 0.2],
            [0.42, 0.26],
            [0.39, 0.22],
            [0.2, 0.12],
            [0, 0.09],
          ],
          14,
        ),
      ),
      lean(
        turn(
          [
            [0, 0.06],
            [0.42, 0.25],
            [0, 0.09],
          ],
          9,
        ),
      ),
      1.5,
    ),
    pot = plain(
      lean(
        turn(
          [
            [0.12, 0],
            [0.16, 0.1],
            [0.2, 0.34],
            [0.17, 0.3],
            [0, 0.3],
          ],
          9,
        ),
      ),
      turn(
        [
          [0.13, 0],
          [0.2, 0.34],
        ],
        6,
      ),
      3,
    ),
    bushy = plain(new T.IcosahedronGeometry(0.3, 1), new T.IcosahedronGeometry(0.31, 0), 1.4),
    pole = plain(can(0.05, 0.07, 1, 8), can(0.053, 0.074, 1, 5, true), 3),
    blobs = plain(bead(20), bead(8));
  for (const g of [bushy, bushy.plain]) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const k = 0.8 + 0.5 * (Math.sin(p.getX(i) * 31) * Math.cos(p.getZ(i) * 27) * 0.5 + 0.5);
      p.setXYZ(i, p.getX(i) * k, p.getY(i) * k + 0.1, p.getZ(i) * k);
    }
    g.computeVertexNormals();
  }
  const plant = (h, x, y, z, s, id = 0) => {
    h.put(pot, x, y, z, 0, s, pick(['#a4492a', '#8f3f25', '#c9c2b4', '#355d7a']), K.matt, 0, id);
    h.put(
      bushy,
      x,
      y + 0.38 * s,
      z,
      r() * 6,
      [s, s * (1 + r() * 0.8), s],
      pick(['#2f5a22', '#406d28', '#567a30', '#2b4d2a']),
      K.matt,
      0,
      id,
    );
    if (r() < 0.4)
      for (let i = 0; i < 4; i++)
        h.put(
          blobs,
          x + (r() - 0.5) * 0.4 * s,
          y + (0.5 + r() * 0.4) * s,
          z + (r() - 0.5) * 0.4 * s,
          0,
          0.05 * s,
          pick(['#e23a55', '#f2c12e', '#f0f0ea', '#e06ac0']),
          K.matt,
          0,
          id,
        );
  };
  // a washing line, with a day's washing
  const washing = (h, x0, z0, x1, z1, y, id) => {
    const l = Math.hypot(x1 - x0, z1 - z0),
      ux = (x1 - x0) / l,
      uz = (z1 - z0) / l;
    for (const [x, z] of [
      [x0, z0],
      [x1, z1],
    ])
      h.box(x, y, z, 0.07, 1.75, 0.07, '#8b8f92', K.shine, { id });
    h.box((x0 + x1) / 2, y + 1.68, (z0 + z1) / 2, l, 0.02, 0.02, '#dedede', K.matt, {
      id,
      yaw: -Math.atan2(uz, ux),
    });
    let s = 0.25;
    while (s < l - 0.5) {
      const w = pick([0.5, 0.55, 0.7, 0.9, 1.5, 1.9]),
        d = w > 1.2 ? 1.35 : 0.55 + r() * 0.4;
      if (s + w > l) break;
      const a = [x0 + ux * s, z0 + uz * s],
        b = [x0 + ux * (s + w), z0 + uz * (s + w)],
        q = r(),
        c = tint(
          pick([
            '#d43a3a',
            '#f0a11e',
            '#2f6fc0',
            '#f5f2e8',
            '#e4588f',
            '#29936e',
            '#7a4bb0',
            '#f2dd4a',
            '#e9713a',
            '#4bb3c9',
          ]),
          0.16,
        );
      h.quad(
        [a[0], y + 1.68 - d, a[1]],
        [b[0], y + 1.68 - d, b[1]],
        [b[0], y + 1.68, b[1]],
        [a[0], y + 1.68, a[1]],
        [
          [0, 0],
          [w, 0],
          [w, 1],
          [0, 1],
        ],
        c,
        K.cloth,
        q,
        id,
      );
      s += w + 0.06 + r() * 0.2;
    }
  };
  const board = (h, n, x, y, z, w, hh, yaw, id = 0) => {
    const c = Math.cos(yaw),
      s = Math.sin(yaw),
      u = (n % 4) / 4,
      v = 1 - (n >> 2) / 8;
    h.box(x - s * 0.06, y, z - c * 0.06, w + 0.1, hh + 0.1, 0.1, '#3a332b', K.matt, { yaw, id });
    h.quad(
      [x - (c * w) / 2, y + 0.05, z + (s * w) / 2],
      [x + (c * w) / 2, y + 0.05, z - (s * w) / 2],
      [x + (c * w) / 2, y + hh, z - (s * w) / 2],
      [x - (c * w) / 2, y + hh, z + (s * w) / 2],
      [
        [u, v - 0.125],
        [u + 0.25, v - 0.125],
        [u + 0.25, v],
        [u, v],
      ],
      '#fff',
      K.sign,
      r(),
      id,
    );
  };
  // everything that ends up on a flat roof
  const clutter = (h, x0, z0, x1, z1, y, id, seed) => {
    const w = x1 - x0,
      d = z1 - z0,
      cx = (x0 + x1) / 2,
      cz = (z0 + z1) / 2;
    const m = r() < 0.72 && w > 6 && d > 6;
    let taken = 0;
    if (m) {
      const mx = r() < 0.5 ? x0 + 1.9 : x1 - 1.9,
        mz = z0 + 2,
        c = tint('#cfc6b4');
      taken = mx < cx ? -1 : 1;
      h.box(mx, y, mz, 2.7, 2.35, 3, c, K.plaster, { id, top: K.roof, topc: '#8d877c' });
      h.quad(
        [mx - 0.5, y, mz + 1.52],
        [mx + 0.4, y, mz + 1.52],
        [mx + 0.4, y + 1.95, mz + 1.52],
        [mx - 0.5, y + 1.95, mz + 1.52],
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ],
        pick(['#2d6a80', '#7a3b22', '#3f7d56']),
        K.matt,
        0,
        id,
      );
      if (r() < 0.85)
        h.put(
          tank,
          mx,
          y + 2.35,
          mz,
          r() * 6,
          [1, 1 + r() * 0.3, 1],
          r() < 0.7 ? '#101113' : pick(['#e8e6dc', '#2d5fa8']),
          K.shine,
          0,
          id,
        );
    }
    if (r() < 0.55) {
      const tx = taken > 0 ? x0 + 1 : x1 - 1,
        tz = z0 + 1.1;
      for (const [a, b] of [
        [-0.5, -0.5],
        [0.5, -0.5],
        [-0.5, 0.5],
        [0.5, 0.5],
      ])
        h.box(tx + a, y, tz + b, 0.12, 1.1, 0.12, '#8f8a80', K.raw, { id });
      h.box(tx, y + 1.1, tz, 1.3, 0.1, 1.3, '#8f8a80', K.raw, { id });
      h.put(tank, tx, y + 1.2, tz, 0, 1, '#101113', K.shine, 0, id);
    }
    if (r() < 0.62 && w > 5)
      washing(h, x0 + 0.8, z1 - 1.2 - r() * d * 0.3, x1 - 0.8, z1 - 1.2 - r() * d * 0.3, y, id);
    if (r() < 0.4 && d > 7 && w > 6) washing(h, x0 + 1, cz, x1 - 1 - r() * 2, cz + 0.4, y, id);
    if (r() < 0.5) h.put(dish, x1 - 0.7, y + 0.8, z1 - 0.8, r() * 2, 1, '#c5c9cb', K.shine, 0, id);
    if (r() < 0.4)
      for (let i = 0, n = 2 + r() * 4; i < n; i++)
        plant(h, x0 + 0.6 + i * 0.75, y, z1 - 0.55, 0.75 + r() * 0.4, id);
    if (r() < 0.2) {
      h.box(cx, y, cz - 0.5, 1.9, 0.7, 1.0, '#101820', K.shine, { id, yaw: 0.3 });
      h.add(
        at(can(0.28, 0.28, 2.0, 12), 0, 0, 0, 0, 0, Math.PI / 2),
        place(cx, y + 0.95, cz - 0.95, 0.3),
        '#dfe3e6',
        K.shine,
        0,
        id,
      );
    }
    if (r() < 0.16)
      h.box(cx + 1, y + 1.9, cz, Math.min(w - 2, 5), 0.05, 3.2, pick(['#2a62b5', '#2a7a4d']), K.tin, { id });
  };
  /* a building. ways: which sides face a street and have shops */
  const home = (x0, z0, x1, z1, n, o = {}) => {
    const h = H((x0 + x1) / 2, (z0 + z1) / 2),
      id = o.open === false ? 0 : next < 250 ? next++ : 0,
      y1 = 0.17 + n * F,
      c = o.colour || tint(pick(PAINT)),
      seed = r(),
      P = [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ],
      shop = o.shop || [],
      roof = o.roof || (n < 3 && r() < 0.3 ? 'tile' : 'flat'),
      trim = r() < 0.5 ? '#e8e2d2' : tint(c, 0.3),
      low = !!id;
    for (let i = 0; i < 4; i++) {
      const a = P[i],
        b = P[(i + 1) % 4],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        k = Math.max(1, Math.round(l / 3)),
        s = shop.includes(i),
        nx = (b[1] - a[1]) / l,
        nz = -(b[0] - a[0]) / l,
        tx = (b[0] - a[0]) / l,
        tz = (b[1] - a[1]) / l;
      if (s) {
        h.wall(a, b, 0.17, 0.17 + F, c, K.shop, seed + i * 0.17, 0, k, 1);
        if (n > 1) h.wall(a, b, 0.17 + F, y1, c, K.wall, seed + i * 0.17, 0, k, n - 1);
        for (let j = 0; j < k; j++) {
          const m = ((j + 0.5) * l) / k,
            X = a[0] + tx * m,
            Z = a[1] + tz * m;
          board(
            h,
            o.names ? WORDS.indexOf(o.names[j % o.names.length]) : Math.floor(r() * 32),
            X + nx * 0.14,
            0.17 + F - 0.62,
            Z + nz * 0.14,
            l / k - 0.3,
            0.72,
            Math.atan2(nx, nz),
          );
          if (r() < 0.55) {
            const cc = pick(['#c43c2f', '#2d7a55', '#2f62a5', '#d99a22', '#e7e2d4']),
              d = 1.1 + r() * 0.5,
              w = l / k / 2 - 0.1;
            h.quad(
              [X - tx * w + nx * d, 2.05, Z - tz * w + nz * d],
              [X + tx * w + nx * d, 2.05, Z + tz * w + nz * d],
              [X + tx * w, 2.6, Z + tz * w],
              [X - tx * w, 2.6, Z - tz * w],
              [
                [0, 0],
                [2 * w, 0],
                [2 * w, d],
                [0, d],
              ].map((q) => [q[0], q[1]]),
              cc,
              K.tin,
              r(),
            );
            h.quad(
              [X + tx * w + nx * d, 2.05, Z + tz * w + nz * d],
              [X - tx * w + nx * d, 2.05, Z - tz * w + nz * d],
              [X - tx * w, 2.6, Z - tz * w],
              [X + tx * w, 2.6, Z + tz * w],
              [
                [0, 0],
                [2 * w, 0],
                [2 * w, d],
                [0, d],
              ],
              cc,
              K.tin,
              r(),
            );
          }
        }
        lamps.push([(a[0] + b[0]) / 2 + nx * 2, (a[1] + b[1]) / 2 + nz * 2, l * 0.62, '#ffb45e', 0.8]);
      } else h.wall(a, b, 0.17, y1, c, K.wall, seed + i * 0.17, 0, k, n);
      if (low)
        for (let f = s ? 1 : 0; f < n; f++)
          for (let j = 0; j < k; j++) {
            const m = ((j + 0.5) * l) / k,
              X = a[0] + tx * m,
              Z = a[1] + tz * m,
              y = 0.17 + f * F,
              yaw = Math.atan2(nx, nz);
            if (i === 2 && r() < 0.3 && f) {
              h.box(X + nx * 0.55, y - 0.06, Z + nz * 0.55, (l / k) * 0.86, 0.12, 1.1, trim, K.plaster, {
                yaw,
                foot: true,
              });
              for (let v = 0; v < 3; v++)
                h.box(
                  X + nx * 1.06,
                  y + 0.3 + v * 0.3,
                  Z + nz * 1.06,
                  (l / k) * 0.84,
                  0.04,
                  0.04,
                  '#2b2b2b',
                  K.shine,
                  { yaw },
                );
              for (const e of [-1, -0.5, 0, 0.5, 1])
                h.box(
                  X + nx * 1.06 + ((tx * e * l) / k) * 0.41,
                  y,
                  Z + nz * 1.06 + ((tz * e * l) / k) * 0.41,
                  0.05,
                  0.92,
                  0.05,
                  '#2b2b2b',
                  K.shine,
                  { yaw },
                );
              if (r() < 0.5) plant(h, X + nx * 0.8 + tx * 0.9, y + 0.06, Z + nz * 0.8 + tz * 0.9, 0.7);
              if (r() < 0.4) washing2(h, X + nx * 0.9, y + 0.9, Z + nz * 0.9, tx, tz, (l / k) * 0.7);
            } else
              h.box(X + nx * 0.24, y + F * 0.83, Z + nz * 0.24, (l / k) * 0.7, 0.07, 0.48, trim, K.plaster, {
                yaw,
                foot: true,
              });
            if (r() < 0.13 && f)
              h.box(
                X + nx * 0.22 + tx * 1.1,
                y + 0.5,
                Z + nz * 0.22 + tz * 1.1,
                0.8,
                0.55,
                0.32,
                '#d9dcdc',
                K.shine,
                { yaw },
              );
          }
    }
    if (roof === 'tile') {
      const e = 0.55,
        X0 = x0 - e,
        X1 = x1 + e,
        Z0 = z0 - e,
        Z1 = z1 + e,
        wide = x1 - x0 > z1 - z0,
        rise = Math.min(x1 - x0, z1 - z0) * 0.3,
        y = y1 - 0.05,
        c = pick(['#a5472a', '#96402a', '#b35330']);
      if (wide) {
        const m = (Z0 + Z1) / 2,
          l = Math.hypot(m - Z0, rise);
        h.quad(
          [X0, y, Z1],
          [X1, y, Z1],
          [X1, y + rise, m],
          [X0, y + rise, m],
          [
            [X0, l],
            [X1, l],
            [X1, 0],
            [X0, 0],
          ],
          c,
          K.tile,
          seed,
          id,
        );
        h.quad(
          [X1, y, Z0],
          [X0, y, Z0],
          [X0, y + rise, m],
          [X1, y + rise, m],
          [
            [X1, l],
            [X0, l],
            [X0, 0],
            [X1, 0],
          ],
          c,
          K.tile,
          seed,
          id,
        );
        for (const [X, s] of [
          [x0, -1],
          [x1, 1],
        ])
          h.quad(
            ...(s > 0
              ? [
                  [X, y, z1],
                  [X, y, z0],
                  [X, y + rise, m],
                  [X, y + rise, m],
                ]
              : [
                  [X, y, z0],
                  [X, y, z1],
                  [X, y + rise, m],
                  [X, y + rise, m],
                ]),
            [
              [0, 0],
              [1, 0],
              [0.5, 1],
              [0.5, 1],
            ],
            colourOf(c),
            K.plaster,
            seed,
            id,
          );
        h.box((X0 + X1) / 2, y + rise - 0.08, m, X1 - X0, 0.2, 0.3, '#7d3320', K.matt, { id });
      } else {
        const m = (X0 + X1) / 2,
          l = Math.hypot(m - X0, rise);
        h.quad(
          [X1, y, Z1],
          [X1, y, Z0],
          [m, y + rise, Z0],
          [m, y + rise, Z1],
          [
            [Z1, l],
            [Z0, l],
            [Z0, 0],
            [Z1, 0],
          ],
          c,
          K.tile,
          seed,
          id,
        );
        h.quad(
          [X0, y, Z0],
          [X0, y, Z1],
          [m, y + rise, Z1],
          [m, y + rise, Z0],
          [
            [Z0, l],
            [Z1, l],
            [Z1, 0],
            [Z0, 0],
          ],
          c,
          K.tile,
          seed,
          id,
        );
        for (const [Z, s] of [
          [z0, -1],
          [z1, 1],
        ])
          h.quad(
            ...(s > 0
              ? [
                  [x0, y, Z],
                  [x1, y, Z],
                  [m, y + rise, Z],
                  [m, y + rise, Z],
                ]
              : [
                  [x1, y, Z],
                  [x0, y, Z],
                  [m, y + rise, Z],
                  [m, y + rise, Z],
                ]),
            [
              [0, 0],
              [1, 0],
              [0.5, 1],
              [0.5, 1],
            ],
            '#e2dccb',
            K.plaster,
            seed,
            id,
          );
        h.box(m, y + rise - 0.08, (Z0 + Z1) / 2, 0.3, 0.2, Z1 - Z0, '#7d3320', K.matt, { id });
      }
    } else {
      lid(
        h,
        P,
        [],
        y1,
        o.roofc || pick(['#a49c8d', '#b0a898', '#a5523c', '#cfc9ba', '#99503d', '#8f8c86', '#c3bbab']),
        trim,
        id,
        seed,
      );
      if (o.clear !== true) clutter(h, x0 + 0.3, z0 + 0.3, x1 - 0.3, z1 - 0.3, y1 + 0.12, id, seed);
    }
    const q = {
      x: (x0 + x1) / 2,
      z: (z0 + z1) / 2,
      outer: P,
      holes: [],
      h: y1,
      id,
      colour: c,
      floor: y1 - F,
      seed,
    };
    B.push(q);
    if (id) h.flat(x0, z0, x1, z1, q.floor + 0.01, '#8d8272', K.roof, seed);
    return q;
  };
  const colourOf = () => '#e2dccb';
  const washing2 = (h, x, y, z, tx, tz, w) => {
    const c = tint(pick(['#d43a3a', '#f0a11e', '#2f6fc0', '#f5f2e8', '#e4588f', '#29936e', '#f2dd4a']), 0.1);
    h.quad(
      [x - (tx * -w) / 2, y - 0.8, z - (tz * -w) / 2].map((v, i) => v),
      [x - (tx * w) / 2, y - 0.8, z - (tz * w) / 2],
      [x - (tx * w) / 2, y, z - (tz * w) / 2],
      [x + (tx * w) / 2, y, z + (tz * w) / 2],
      [
        [0, 0],
        [w, 0],
        [w, 1],
        [0, 1],
      ],
      c,
      K.cloth,
      r(),
    );
  };
  const lid = (h, outer, holes, y, top, trim, id, seed, high = 0.85) => {
    h.slab(outer, holes, y + 0.1, top, K.roof, seed, id);
    for (const p of [outer, ...holes]) {
      const sgn = Math.sign(area(p)),
        hole = p !== outer,
        q = inset(p, hole ? -0.22 : 0.22),
        n = p.length;
      for (let i = 0; i < n; i++) {
        let a = p[i],
          b = p[(i + 1) % n],
          c = q[i],
          d = q[(i + 1) % n];
        const fwd = hole ? sgn < 0 : sgn > 0;
        if (!fwd) {
          [a, b] = [b, a];
          [c, d] = [d, c];
        }
        h.wall(a, b, y - 0.12, y + high, trim, K.plaster, seed, id);
        h.wall(d, c, y, y + high, trim, K.plaster, seed, id);
        h.quad(
          [a[0], y + high, a[1]],
          [c[0], y + high, c[1]],
          [d[0], y + high, d[1]],
          [b[0], y + high, b[1]],
          [
            [0, 0],
            [0, 1],
            [1, 1],
            [1, 0],
          ],
          trim,
          K.plaster,
          seed,
          id,
        );
      }
    }
  };
  Object.assign(land, {
    L,
    r,
    heaps,
    H,
    B,
    lamps,
    trees,
    bulbs,
    pick,
    tint,
    tank,
    dish,
    pot,
    pole,
    blobs,
    plant,
    washing,
    board,
    home,
    lid,
  });
}
