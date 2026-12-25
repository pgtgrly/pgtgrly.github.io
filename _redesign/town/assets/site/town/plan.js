// The map: which streets there are, who built what on them, and where everything else goes.
import { Heap, K, plan, inset, area, place, V, at, ball, can, turn, pipe, mix, rng, T } from './make.js';
import { write, ink } from '../kit/strokes.js';

export const F = 3.1,
  ROAD = 8.6; // the height of a floor; the width of a road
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
export const WORDS = [
  'Filter Coffee',
  'Tailor',
  'Books',
  'Cycle Repair',
  'Bakery',
  'Dosa Corner',
  'Sweets',
  'Flowers',
  'Tiffin Room',
  'Chai',
  'Fresh Juice',
  'Medicals',
  'Photo Studio',
  'Hardware',
  'Saloon',
  'Music School',
  'Stationery',
  'Old Paper Mart',
  'Keys',
  'Umbrellas',
  'Carrom Club',
  'Electricals',
  'Provisions',
  'Opticals',
  'Sarees',
  'Mangoes',
  'Tender Coconut',
  'Watch Repair',
  'Kites',
  'Ice Cream',
  'Typing',
  'Idli Vada',
];
const INKS = [
  ['#f3c21c', '#7a1410'],
  ['#0f5c8f', '#fff3d8'],
  ['#b3261e', '#ffe9b0'],
  ['#f6efdc', '#16406b'],
  ['#1c6b3c', '#ffe37a'],
  ['#fff', '#c21f1f'],
  ['#1a1a1c', '#ffcf33'],
  ['#e8641b', '#fff'],
  ['#6c1f55', '#ffd9ec'],
  ['#0d8078', '#fffbe6'],
];

export function signs() {
  // hand-painted shop boards, four across and eight down
  const c = document.createElement('canvas'),
    w = 512,
    h = 128;
  c.width = w * 4;
  c.height = h * 8;
  const x = c.getContext('2d'),
    r = rng(12);
  WORDS.forEach((s, i) => {
    const X = (i % 4) * w,
      Y = (i >> 2) * h,
      [bg, fg] = INKS[(i * 7) % INKS.length];
    x.fillStyle = bg;
    x.fillRect(X, Y, w, h);
    x.strokeStyle = fg;
    x.lineWidth = 5;
    x.strokeRect(X + 8, Y + 8, w - 16, h - 16);
    const t = write(s, { gap: 0.3 }),
      k = Math.min((w - 70) / t.box.w, 62);
    if (i % 3 === 0) {
      x.save();
      x.strokeStyle = 'rgba(0,0,0,.35)';
      ink(x, t, X + w / 2 + 4, Y + h / 2 + 4, k, 60, 13);
      x.restore();
    }
    x.strokeStyle = fg;
    ink(x, t, X + w / 2, Y + h / 2, k, 60, i % 4 === 1 ? 9 : 12);
    for (let j = 0; j < 260; j++) {
      x.fillStyle = `rgba(${r() < 0.5 ? '60,45,30' : '230,225,210'},${r() * 0.13})`;
      x.fillRect(X + r() * w, Y + r() * h, r() * 26, r() * 3 + 1);
    }
  });
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.NoColorSpace;
  t.anisotropy = 8;
  return t;
}

export function layout(narrow) {
  const [W, H, t, gap] = narrow ? [15.4, 29, 4.5, 2.6] : [18, 22, 4.5, 3.2],
    name = 6 * W + 5 * gap,
    hw = name / 2 + 4,
    A1 = -3.5,
    A0 = A1 - H - 5.5,
    B0 = A1 + ROAD,
    B1 = B0 + H + 5.4,
    D = 44,
    L = { W, H, t, gap, name, hw, A0, A1, B0, B1, narrow, cols: {}, rows: {} };
  L.x = [
    [-hw - 2 * ROAD - 96, -hw - 2 * ROAD - 48],
    [-hw - ROAD - 48, -hw - ROAD],
    [-hw, hw],
    [hw + ROAD, hw + ROAD + 48],
    [hw + 2 * ROAD + 48, hw + 2 * ROAD + 96],
  ];
  L.z = [
    [A0 - 3 * ROAD - 3 * D, A0 - 3 * ROAD - 2 * D],
    [A0 - 2 * ROAD - 2 * D, A0 - 2 * ROAD - D],
    [A0 - ROAD - D, A0 - ROAD],
    [A0, A1],
    [B0, B1],
    [B1 + ROAD, B1 + ROAD + D],
    [B1 + 2 * ROAD + D, B1 + 2 * ROAD + 2 * D],
    [B1 + 3 * ROAD + 2 * D, B1 + 3 * ROAD + 3 * D],
  ];
  L.end = [L.x[0][0] - ROAD, L.x[4][1] + ROAD, L.z[0][0] - ROAD, L.z[7][1] + ROAD];
  return L;
}

export function* build(town) {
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
  const tank = turn(
      [
        [0, 1.28],
        [0.2, 1.3],
        [0.24, 1.2],
        [0.52, 1.08],
        [0.6, 1.0],
        [0.6, 0.8],
        [0.63, 0.76],
        [0.6, 0.72],
        [0.6, 0.5],
        [0.63, 0.46],
        [0.6, 0.42],
        [0.6, 0.1],
        [0.56, 0],
        [0, 0],
      ],
      14,
    ),
    dish = turn(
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
    pot = turn(
      [
        [0, 0.3],
        [0.17, 0.3],
        [0.2, 0.34],
        [0.16, 0.1],
        [0.12, 0],
        [0, 0],
      ],
      9,
    ),
    bushy = new T.IcosahedronGeometry(0.3, 1),
    pole = can(0.05, 0.07, 1, 8),
    blobs = ball(1, 10, 7);
  {
    const p = bushy.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const k = 0.8 + 0.5 * (Math.sin(p.getX(i) * 31) * Math.cos(p.getZ(i) * 27) * 0.5 + 0.5);
      p.setXYZ(i, p.getX(i) * k, p.getY(i) * k + 0.1, p.getZ(i) * k);
    }
    bushy.computeVertexNormals();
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

  /* the ground: tar everywhere, then blocks with footpaths */
  const [ex0, ex1, ez0, ez1] = L.end;
  H(0, 0).flat(ex0 - 60, ez0 - 60, ex1 + 60, ez1 + 60, 0, '#6a645c', K.tar);
  const paved = (town.paved = []);
  const block = (x0, z0, x1, z1, inner = K.soil, ic = '#93694a', path = 2.1) => {
    paved.push([x0, z0, x1, z1]);
    const nx = Math.max(1, Math.round((x1 - x0) / 46)),
      nz = Math.max(1, Math.round((z1 - z0) / 46)),
      P = (a, b, c, d) => {
        for (let i = 0; i < nx; i++)
          for (let j = 0; j < nz; j++) {
            const X0 = mix(x0, x1, i / nx),
              X1 = mix(x0, x1, (i + 1) / nx),
              Z0 = mix(z0, z1, j / nz),
              Z1 = mix(z0, z1, (j + 1) / nz);
            const h = H((X0 + X1) / 2, (Z0 + Z1) / 2),
              ax = i ? X0 : X0 + path,
              bx = i < nx - 1 ? X1 : X1 - path,
              az = j ? Z0 : Z0 + path,
              bz = j < nz - 1 ? Z1 : Z1 - path;
            h.flat(ax, az, bx, bz, 0.16, ic, inner);
            if (!i) h.flat(X0, Z0, X0 + path, Z1, 0.165, '#b0a493', K.paving);
            if (i === nx - 1) h.flat(X1 - path, Z0, X1, Z1, 0.165, '#b0a493', K.paving);
            if (!j) h.flat(ax, Z0, bx, Z0 + path, 0.165, '#b0a493', K.paving);
            if (j === nz - 1) h.flat(ax, Z1 - path, bx, Z1, 0.165, '#b0a493', K.paving);
          }
      };
    P();
    const c = [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ],
      h = H((x0 + x1) / 2, (z0 + z1) / 2);
    for (let i = 0; i < 4; i++) {
      const a = c[i],
        b = c[(i + 1) % 4];
      h.wall(a, b, 0, 0.17, '#e9e4d6', K.stripe, 0, 0);
    }
  };
  // paint on the road
  const lines = (x0, z0, x1, z1) => {
      const along = x1 - x0 > z1 - z0,
        l = along ? x1 - x0 : z1 - z0;
      for (let s = 6; s < l - 8; s += 4.6) {
        const m = along ? [x0 + s, (z0 + z1) / 2] : [(x0 + x1) / 2, z0 + s],
          h = H(...m);
        along
          ? h.flat(m[0], m[1] - 0.07, m[0] + 2.2, m[1] + 0.07, 0.012, '#e8e4d8', K.paint)
          : h.flat(m[0] - 0.07, m[1], m[0] + 0.07, m[1] + 2.2, 0.012, '#e8e4d8', K.paint);
      }
    },
    zebra = (x, z, along) => {
      for (let i = 0; i < 8; i++) {
        const o = -ROAD / 2 + 0.6 + i * 1.02,
          h = H(x, z);
        along
          ? h.flat(x - 1.4, z + o, x + 1.4, z + o + 0.5, 0.013, '#eeeae0', K.paint)
          : h.flat(x + o, z - 1.4, x + o + 0.5, z + 1.4, 0.013, '#eeeae0', K.paint);
      }
    };
  const xs = L.x,
    zs = L.z;
  for (let j = 0; j < zs.length - 1; j++) {
    const z0 = zs[j][1],
      z1 = zs[j + 1][0];
    for (const [a, b] of xs) lines(a, z0, b, z1);
  }
  for (let i = 0; i < xs.length - 1; i++) {
    const x0 = xs[i][1],
      x1 = xs[i + 1][0];
    for (const [a, b] of zs) lines(x0, a, x1, b);
  }
  town.zebras = [
    [-L.hw + 3.4, (L.A1 + L.B0) / 2, true],
    [L.hw - 3.4, (L.A1 + L.B0) / 2, true],
    [L.hw - 3.4, L.B1 + ROAD / 2, true],
    [-L.hw + 3.4, L.B1 + ROAD / 2, true],
    [L.hw + ROAD / 2, L.B1 - 3, false],
    [-L.hw - ROAD / 2, L.A0 + 3, false],
    [-6, L.A0 - ROAD / 2, true],
  ];
  for (const z of town.zebras) zebra(...z);
  yield;

  // street lamps along a kerb
  const lampPost = (x, z, dx, dz) => {
    const h = H(x, z);
    h.put(pole, x, 3.2, z, 0, [1, 6.1, 1], '#59605f', K.shine);
    h.box(x + dx * 0.8, 6.1, z + dz * 0.8, dx ? 1.7 : 0.07, 0.07, dz ? 1.7 : 0.07, '#59605f', K.shine);
    h.box(x + dx * 1.6, 5.98, z + dz * 1.6, dx ? 0.6 : 0.24, 0.1, dz ? 0.6 : 0.24, '#ffd8a0', K.lamp, {
      foot: true,
      seed: 0,
    });
    lamps.push([x + dx * 1.9, z + dz * 1.9, 9.5, '#ffb765', 0.85]);
  };
  const near = [2, 3, 4, 5];
  for (const j of near)
    for (const i of [1, 2, 3]) {
      const [x0, x1] = xs[i],
        [z0, z1] = zs[j];
      for (let x = x0 + 5; x < x1; x += 17) {
        lampPost(x, z1 - 0.5, 0, 1);
        if (j === 3 || j === 2) continue;
        lampPost(x + 8, z0 + 0.5, 0, -1);
      }
    }
  const wires = (x0, x1, z) => {
    for (let x = x0; x <= x1; x += 21) {
      const h = H(x, z);
      h.put(can(0.09, 0.13, 1, 8), x, 3.9, z, 0, [1, 7.8, 1], '#8a857b', K.raw);
      h.box(x, 7.1, z, 0.1, 0.1, 1.5, '#6f6a60', K.raw);
      h.box(x, 6.4, z, 0.1, 0.1, 1.2, '#6f6a60', K.raw);
      if (r() < 0.3) h.put(can(0.35, 0.35, 0.9, 10), x, 5.4, z + 0.3, 0, 1, '#7f8a88', K.shine);
      if (x + 21 <= x1)
        for (const [y, o] of [
          [7.18, -0.7],
          [7.18, 0],
          [7.18, 0.7],
          [6.48, -0.5],
          [6.48, 0.5],
        ])
          H(x + 10, z).add(
            pipe(
              [
                V(x, y, z + o),
                V(x + 7, y - 0.5 - r() * 0.3, z + o),
                V(x + 14, y - 0.5 - r() * 0.3, z + o),
                V(x + 21, y, z + o),
              ],
              0.018,
              3,
              7,
            ),
            place(0, 0, 0),
            '#141312',
            K.matt,
          );
    }
  };
  wires(xs[1][0] + 4, xs[3][1], zs[5][0] + 0.7);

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
  row('PRANAV', x0, L.A0 + 2.9, 0);
  row('GARG', x0, L.B0 + 2.6, 6);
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

  /* other people's houses, back to back along each block */
  const no = (town.keep = []);
  const free = (a, b, c, d) => !no.some(([x0, z0, x1, z1]) => a < x1 && c > x0 && b < z1 && d > z0);
  const fill = (x0, z0, x1, z1, { tall = [1, 4], open = true, shops = 0.6 } = {}) => {
    const d = (z1 - z0) / 2,
      rows = d > 12 ? 2 : 1;
    for (let j = 0; j < rows; j++) {
      let x = x0 + 2.4;
      while (x < x1 - 8) {
        const w = Math.min(8 + r() * 6.5, x1 - 2.4 - x),
          dp = (rows > 1 ? d : d * 2) - 4.4,
          back = 1.6 + r() * 2.2,
          za = rows > 1 ? (j ? z0 + d + back * 0.4 : z0 + 2.5) : z0 + 2.5,
          zb = za + dp - (j ? 0 : back * 0.3);
        if (w > 6 && free(x, za, x + w, zb)) {
          const n = Math.floor(mix(tall[0], tall[1] + 0.99, Math.pow(r(), 1.3))),
            a = x + 0.35,
            b = x + w - 0.35,
            s = r() < shops ? [2] : [];
          const back2 = r() * (dp > 14 ? 3 : 1.2);
          if (r() < 0.13 && open) {
            town.greens.push([a, za, b, zb]);
            trees.push([(a + b) / 2, (za + zb) / 2, pick([0, 1, 2]), 0.9 + r() * 0.4]);
            for (let i = 0; i < 5; i++) plant(H(a, za), mix(a, b, r()), 0.16, mix(za, zb, r()), 1.3 + r());
            H(a, za).flat(a, za, b, zb, 0.175, '#4f6a26', K.lawn);
          } else home(a, za + (j ? 0 : back2), b, zb - (j ? back2 : 0), n, { shop: s, open });
          if (r() < 0.3 && back > 2)
            trees.push([
              x + w / 2 + (r() - 0.5) * w * 0.7,
              j ? za - 1.2 : zb + 1.2,
              pick([2, 2, 1, 3, 3]),
              0.7 + r() * 0.4,
            ]);
        }
        x += w + 0.3;
      }
    }
  };
  town.greens = [];

  /* places worth stopping at. Each keeps its land free; places.js builds on it */
  const N1 = zs[2][1],
    S0 = zs[5][0],
    S1 = zs[5][1],
    E0 = xs[3][0],
    W1 = xs[1][1];
  town.spots = {
    ground: [x0 + 4 * L.W + 3 * L.gap + 5, L.B0 + 2.4, L.hw - 2.4, L.B1 - 2.4],
    coffee: [L.hw - 15, L.B1 - 5.4],
    studio: [W1 - 27, S0 + 18, W1 - 7, S0 + 32],
    cinema: [-33, S1 - 24, -7, S1 - 4],
    work: [E0 + 7, L.A0 + 2.6, E0 + 35, L.A0 + 13],
    books: [W1 - 25, L.A1 - 15, W1 - 7, L.A1 - 4],
    gantry: [xs[2][1] + ROAD / 2, S1 - 7],
    temple: [28, S1 - 34, 50, S1 - 8],
    station: [-L.hw + 6, -L.hw + 34],
    site: [E0 + 8, zs[5][0] + 14, E0 + 26, zs[5][0] + 30],
  };
  const sp = town.spots;
  for (const k of ['studio', 'cinema', 'books', 'temple', 'site'])
    no.push([sp[k][0] - 1.5, sp[k][1] - 1.5, sp[k][2] + 1.5, sp[k][3] + 3]);
  no.push([sp.work[0] - 3, L.A0, sp.work[2] + 3, L.A1]);
  no.push([sp.books[0] - 5, L.A1 - 16, sp.books[2] + 5, L.A1]);
  no.push(
    [sp.cinema[0] - 7, zs[6][0], sp.cinema[2] + 9, zs[6][0] + 15],
    [sp.studio[2], sp.studio[1] - 3, W1, sp.studio[3]],
    [sp.studio[0] - 2, sp.studio[3], sp.studio[2] + 2, S1],
    [sp.temple[0], zs[6][0], sp.temple[2] - 8, zs[6][0] + 12],
  );
  zs.forEach(([z0, z1], j) =>
    xs.forEach(([a, b], i) => {
      if (i === 2 && (j === 3 || j === 4)) {
        block(a, z0, b, z1, K.paving, '#cdb99c');
        if (j === 4) {
          const g = sp.ground;
          H(g[0], g[1]).flat(g[0], g[1], g[2], g[3], 0.175, '#6f8a3a', K.lawn);
        }
        return;
      }
      const far = j < 2 || j > 6 || i === 0 || i === 4;
      const cut =
        i === 2
          ? [
              [a, -4],
              [4, b],
            ]
          : [[a, b]];
      for (const [p, q] of cut) {
        block(p, z0, q, z1);
        fill(p, z0, q, z1, { open: !far, tall: far ? [1, 5] : j === 2 || j === 5 ? [1, 3] : [1, 3] });
      }
    }),
  );
  yield;

  /* trees along the footpaths, away from the letters' faces */
  for (let x = xs[1][0] + 6; x < xs[3][1]; x += 9 + r() * 4) {
    trees.push([x, zs[2][1] - 1.6, r() < 0.6 ? 1 : 3, 0.8 + r() * 0.35]);
  }
  for (let x = xs[1][0] + 6; x < xs[3][1]; x += 10 + r() * 5)
    if (
      Math.abs(x - sp.gantry[0]) > 12 &&
      (x < sp.cinema[0] - 6 || x > sp.cinema[2] + 9) &&
      (x < sp.studio[0] - 1 || x > sp.studio[2] + 1) &&
      (x < sp.temple[0] || x > sp.temple[2] - 7)
    )
      trees.push([x, S1 - 1.1 + 0, r() < 0.55 ? 0 : 2, 0.75 + r() * 0.35]);
  for (let x = -L.hw + 6; x < L.hw; x += 13 + r() * 6)
    if (free(x - 2, S0, x + 2, S0 + 3)) trees.push([x, S0 + 1.1, r() < 0.6 ? 0 : 2, 0.72 + r() * 0.3]);
  {
    const g = sp.ground;
    trees.push([g[2] + 0.3, g[1] + 0.6, 0, 1.0], [g[0] + 0.5, g[1] - 0.4, 1, 0.7]);
  }
  for (const [i, dx] of [
    [1, -1.2],
    [3, 1.2],
  ])
    for (let z = zs[2][0]; z < zs[5][1]; z += 12 + r() * 5)
      trees.push([i === 1 ? xs[1][1] - 1 : xs[3][0] + 1, z, pick([0, 1, 2, 3]), 0.8 + r() * 0.3]);
  Object.assign(town, {
    H,
    heaps,
    home,
    lid,
    washing,
    plant,
    board,
    tank,
    dish,
    pot,
    pole,
    blobs,
    lampPost,
    r,
    pick,
    tint,
    block,
    trim: '#e8e2d2',
  });
}
