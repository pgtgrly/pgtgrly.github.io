/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The letters as places: boards, turf, roots, windows with a light in them, and what somebody has left lying about on top.
import { dice, mix, thin, path, shape, stroke, disc, shaky, sides } from './guide.js';

const LIGHT = [-0.93, 0.36]; // from low on the left
const DEEP = [0.23, -0.15]; // how thick the letters are, and which way one sees it
const BOARD = 0.235; // height of a board
const C = {
  wall: ['#efe2bd', '#e6d5ab', '#f2e7c8', '#dccba2', '#eadcb6'],
  odd: ['#86aaa0', '#d08a5c', '#a9b58c'],
  bit: ['#c05a3f', '#b8523c', '#c96a4a'], // the parts that can come off are painted red
  low: '#a68f86',
  seam: '#8d7567',
  side: '#51404c',
  under: '#2b2835',
  rim: '#ffe9b4',
  turf: ['#1c3734', '#2b4f40', '#466546', '#7f8a4c', '#bfa95c'],
  earth: '#3d3038',
  root: '#5b4640',
  tape: '#f7efd6',
  lamp: '#ffd27c',
};

/** Draws one letter with everything that belongs to it. */
export const paintLetter = (g, L) => {
  const r = dice(L.seed * 31);
  const out = shaky(L.face, 0.012, r, 0.22);
  const faces = [
    { out, holes: L.holes },
    ...L.bits.filter((b) => !b.gone).map((b) => ({ out: b.shape, holes: [], bit: true })),
  ];
  roots(g, L, r);
  for (const f of faces) thickness(g, f);
  for (const f of faces) front(g, f, r);
  turf(g, out, r);
  for (const b of L.bits) if (b.gone) gap(g, b.shape);
};

const thickness = (g, f) => {
  const n = 14;
  for (let i = n; i > 0; i--) {
    const k = i / n;
    g.save();
    g.translate(DEEP[0] * k, DEEP[1] * k);
    g.beginPath();
    path(g, f.out);
    for (const h of f.holes) path(g, h);
    g.fillStyle = mix(C.side, C.under, k * 0.8);
    g.fill('evenodd');
    g.restore();
  }
};

const front = (g, f, r) => {
  const xs = f.out.map((p) => p[0]);
  const ys = f.out.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  g.save();
  g.beginPath();
  path(g, f.out);
  for (const h of f.holes) path(g, h);
  g.clip('evenodd');
  for (let y = y0 - r(0.2); y < y1; y += BOARD) {
    let x = x0 - r(1.2);
    while (x < x1) {
      const w = r(1.1, 3.4);
      const odd = r() < 0.075;
      const tins = f.bit ? C.bit : (f.tins ?? (odd ? C.odd : C.wall));
      const c = tins[Math.floor(r(tins.length))];
      const lean = r(-0.02, 0.02);
      shape(
        g,
        [
          [x, y],
          [x + w, y + lean],
          [x + w, y + BOARD + lean],
          [x, y + BOARD],
        ],
        mix(c, C.low, r(0, 0.16)),
      );
      stroke(
        g,
        [
          [x, y + 0.012],
          [x + w, y + lean + 0.012],
        ],
        0.02,
        thin(C.seam, 0.62),
      );
      stroke(
        g,
        [
          [x, y + BOARD - 0.02],
          [x + w, y + lean + BOARD - 0.02],
        ],
        0.022,
        thin('#fff4d2', 0.55),
      );
      stroke(
        g,
        [
          [x, y],
          [x, y + BOARD],
        ],
        0.026,
        thin(C.seam, 0.8),
      );
      for (const s of [0.06, w - 0.06]) disc(g, x + s, y + BOARD * 0.5, 0.013, 0.013, thin('#5d4a48', 0.8));
      for (let i = 0; i < 3; i++) {
        const [u, v] = [x + r(w), y + r(0.05, BOARD - 0.05)];
        stroke(
          g,
          [
            [u, v],
            [u + r(0.2, 0.9), v + r(-0.015, 0.015)],
          ],
          0.014,
          thin(C.seam, 0.28),
        ); // the grain
      }
      x += w;
    }
  }
  // the light goes from left to right, and gives out towards the foot
  const a = g.createLinearGradient(x0, 0, x1, 0);
  a.addColorStop(0, thin('#ffc27a', 0.42));
  a.addColorStop(0.42, thin('#ffc27a', 0.04));
  a.addColorStop(1, thin('#45546f', 0.5));
  g.fillStyle = a;
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  const b = g.createLinearGradient(0, y0, 0, y1);
  b.addColorStop(0, thin('#3c4560', 0.5));
  b.addColorStop(0.45, thin('#3c4560', 0.08));
  b.addColorStop(1, thin('#3c4560', 0));
  g.fillStyle = b;
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let i = 0; i < 5; i++) {
    const x = r(x0, x1);
    stroke(
      g,
      [
        [x, y1],
        [x + r(-0.04, 0.04), y1 - r(0.4, 1.1)],
      ],
      r(0.04, 0.12),
      thin('#6d6a5c', 0.22),
    ); // where the rain ran down
  }
  g.restore();
  for (const p of [f.out, ...f.holes])
    for (const [u, v, n] of sides(p)) {
      const hole = p !== f.out;
      const k = (n[0] * LIGHT[0] + n[1] * LIGHT[1]) * (hole ? -1 : 1);
      if (k > 0.3)
        stroke(
          g,
          [u, v].map((q) => [q[0] - n[0] * 0.02 * (hole ? -1 : 1), q[1] - n[1] * 0.02 * (hole ? -1 : 1)]),
          0.05,
          thin(C.rim, Math.min(1, k)),
        );
      else if (k < -0.3) stroke(g, [u, v], 0.03, thin('#5a4854', 0.7));
    }
};

/** Anything knocked together from boards. `bit` paints it red, `tins` gives other colours. */
export const wood = (g, points, seed, { holes = [], ...more } = {}) => {
  const r = dice(seed);
  const f = { out: shaky(points, 0.012, r, 0.22), holes, ...more };
  if (!more.flat) thickness(g, f);
  front(g, f, r);
};

/** Grass on whatever points up, hanging over the edge. */
export const turf = (g, out, r) => {
  const all = sides(out);
  const up = all.map(([, , n]) => n[1] > 0.62);
  const along = [];
  all.forEach(([a, b, n, l], i) => {
    // only where there is room for a sod: a run of edges that all point up
    if (!up[i]) return;
    let run = l;
    for (const d of [1, -1])
      for (let j = i + d; up[(j + up.length) % up.length] && Math.abs(j - i) < 40; j += d)
        run += all[(j + up.length) % up.length][3];
    if (run < 0.27) return;
    for (let s = 0; s < l; s += 0.045)
      along.push([a[0] + ((b[0] - a[0]) * s) / l, a[1] + ((b[1] - a[1]) * s) / l, n]);
  });
  const deep = (x) => 0.13 + 0.05 * Math.sin(x * 5.1) + 0.035 * Math.sin(x * 13.7 + 1);
  for (const [x, y, n] of along)
    disc(g, x - n[0] * 0.05, y - deep(x) * 0.62 - 0.03, 0.07, deep(x) * 0.72, thin('#4b4a44', 0.35));
  for (const [c, k, up] of [
    [0, 1, 0],
    [1, 0.8, 0.02],
    [2, 0.55, 0.035],
  ])
    for (const [x, y] of along)
      if (r() < 0.95)
        disc(g, x + r(-0.02, 0.02), y + up - deep(x) * k * 0.5, 0.055, deep(x) * k * 0.62, C.turf[c]);
  for (const [x, y] of along) {
    if (r() < 0.55)
      stroke(
        g,
        blade(x, y - 0.02, r(0.08, 0.2), r(-0.05, 0.09)),
        0.026,
        C.turf[Math.floor(r() < 0.12 ? 4 : r(1, 3.6))],
      );
    if (r() < 0.22)
      stroke(
        g,
        blade(x, y - deep(x) * 0.7, -r(0.06, 0.2), r(-0.05, 0.04)),
        0.024,
        C.turf[Math.floor(r(0, 3))],
      );
    if (r() < 0.05) disc(g, x, y + r(0.08, 0.17), 0.026, 0.026, r() < 0.6 ? '#f6ecd2' : '#e8935a');
  }
};
const blade = (x, y, h, lean) => [
  [x, y],
  [x + lean * 0.4, y + h * 0.6],
  [x + lean, y + h],
];

/** What hangs from the foot of a letter that used to be fixed to something. */
const roots = (g, L, r) => {
  for (const [a, b, n, l] of sides(L.face)) {
    if (n[1] > -0.9 || l < 0.2 || a[1] > L.y + L.tall * 0.3) continue;
    const [x0, x1] = [Math.min(a[0], b[0]), Math.max(a[0], b[0])];
    const y = (a[1] + b[1]) / 2;
    const w = x1 - x0;
    shape(
      g,
      shaky(
        [
          [x0 + 0.02, y + 0.05],
          [x1 + 0.12, y + 0.05],
          [x1 + 0.02, y - 0.16],
          [x0 + w * 0.62, y - 0.34 * Math.min(1, w)],
          [x0 + w * 0.3, y - 0.2],
        ],
        0.03,
        r,
        0.09,
      ),
      C.earth,
    );
    shape(
      g,
      shaky(
        [
          [x0 + 0.02, y + 0.02],
          [x0 + w * 0.4, y + 0.02],
          [x0 + w * 0.32, y - 0.17],
          [x0 + 0.1, y - 0.1],
        ],
        0.02,
        r,
        0.09,
      ),
      '#77564c',
    );
    for (let i = 0; i < 3 + w * 4; i++) {
      const x = r(x0 + 0.05, x1);
      const h = r(0.2, 0.75);
      stroke(
        g,
        [
          [x, y - 0.08],
          [x + r(-0.08, 0.08), y - 0.1 - h * 0.5],
          [x + r(-0.16, 0.16), y - 0.1 - h],
        ],
        r(0.012, 0.034),
        mix(C.root, C.under, r(0.6)),
      );
    }
  }
};

/** Where a piece is missing: broken board ends, and tape that did not hold. */
const gap = (g, p) => {
  const [a, b, c, d] = p;
  for (const [u, v, s] of [
    [d, a, 1],
    [c, b, -1],
  ]) {
    for (let i = 0; i < 4; i++) {
      const k = (i + 0.5) / 4;
      const [x, y] = [u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k];
      const h = [0.13, 0.05, 0.1, 0.04][i];
      shape(
        g,
        [
          [x - 0.05 * s, y - 0.055],
          [x - 0.05 * s, y + 0.055],
          [x + h * s, y + 0.02],
          [x + h * 0.7 * s, y - 0.04],
        ],
        i % 2 ? '#cbb58f' : '#8f7565',
      );
    }
  }
  const [x, y] = [(b[0] + c[0]) / 2, c[1]];
  stroke(
    g,
    [
      [x + 0.02, y + 0.02],
      [x - 0.06, y - 0.14],
      [x - 0.02, y - 0.3],
    ],
    0.05,
    C.tape,
  );
};

/* ---- what is on them ---- */

/** A window in a hole of a letter, with somebody's light on. */
export const paintWindow = (g, hole, seed) => {
  const r = dice(seed);
  g.save();
  g.beginPath();
  path(g, hole);
  g.clip();
  const xs = hole.map((p) => p[0]);
  const ys = hole.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const f = g.createRadialGradient((x0 + x1) / 2, y1 - 0.15, 0.05, (x0 + x1) / 2, (y0 + y1) / 2, 0.75);
  f.addColorStop(0, '#fff0b8');
  f.addColorStop(0.5, '#f7b95c');
  f.addColorStop(1, '#b8663a');
  g.fillStyle = f;
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let i = 0; i < 3; i++) {
    const [x, h] = [x0 + ((i + 0.6) / 3.4) * (x1 - x0), r(0.14, 0.27)];
    shape(
      g,
      [
        [x - 0.08, y0],
        [x + 0.08, y0],
        [x + 0.06, y0 + h],
        [x - 0.06, y0 + h],
      ],
      ['#5b4038', '#44525a', '#7c4a38'][i],
    ); // jars and tins on the sill
  }
  stroke(
    g,
    [
      [x0, y0],
      [x0, y1],
      [x1, y1],
    ],
    0.13,
    '#5a4450',
  );
  g.restore();
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2 + 0.03;
  stroke(
    g,
    [
      [mx, y0],
      [mx, y1],
    ],
    0.045,
    '#4a3a42',
  );
  stroke(
    g,
    [
      [x0, my],
      [x1, my],
    ],
    0.045,
    '#4a3a42',
  );
};

/** A wind-bent tree. `piece` is an outline caught in it. */
export const paintTree = (g, x, y, size, seed) => {
  const r = dice(seed);
  const trunk = [
    [0, -0.1],
    [0.02, 0.35],
    [-0.12, 0.7],
    [0.06, 1.05],
    [0.34, 1.3],
  ].map(([a, b]) => [x + a * size, y + b * size]);
  for (const [w, c, d] of [
    [0.2, '#2b2630', 0],
    [0.12, '#4d3b3c', -0.03],
    [0.05, '#b17a55', -0.07],
  ])
    stroke(
      g,
      trunk.map(([a, b], i) => [a + d * size, b, i]).map(([a, b]) => [a, b]),
      w * size,
      c,
    );
  for (const [a, b, c, d] of [
    [-0.1, 0.7, -0.6, 1.08],
    [0.06, 1.0, 0.62, 1.1],
  ])
    stroke(
      g,
      [
        [x + a * size, y + b * size],
        [x + ((a + c) / 2) * size, y + ((b + d) / 2 - 0.03) * size],
        [x + c * size, y + d * size],
      ],
      0.075 * size,
      '#2b2630',
    );
  // foliage in flat shelves, as the wind leaves it; the light only catches the left end of each
  const shelves = [
    [-0.62, 1.08, 0.5, 0.17],
    [0.86, 1.12, 0.52, 0.17],
    [-0.2, 1.34, 0.62, 0.2],
    [0.56, 1.44, 0.6, 0.2],
    [0.2, 1.66, 0.5, 0.17],
  ];
  for (const [a, b, w, h] of shelves)
    for (const [c, dx, dy, k, n] of [
      ['#10282c', 0.05, -0.07, 1.04, 60],
      ['#1b3d39', 0, 0, 1, 80],
      ['#2f5644', -0.05, 0.05, 0.86, 60],
      ['#5f7046', -0.16, 0.08, 0.6, 26],
      ['#b98a4f', -0.27, 0.085, 0.38, 12],
    ])
      for (let i = 0; i < n; i++) {
        const t = r(Math.PI * 2);
        const m = Math.sqrt(r()) * k;
        const u = Math.cos(t) * m;
        disc(
          g,
          x + (a + dx + u * w) * size,
          y + (b + dy + Math.sin(t) * m * h - u * u * 0.08) * size,
          r(0.04, 0.1) * size,
          r(0.02, 0.045) * size,
          c,
          r(-0.4, 0.4),
        );
      }
};

/** A lantern on a hook. */
export const paintLantern = (g, x, y, long, size = 1) => {
  stroke(
    g,
    [
      [x, y],
      [x, y - long],
    ],
    0.022,
    '#2a2530',
  );
  const b = y - long;
  shape(
    g,
    [
      [x - 0.09 * size, b],
      [x + 0.09 * size, b],
      [x + 0.13 * size, b - 0.3 * size],
      [x - 0.13 * size, b - 0.3 * size],
    ],
    '#ffe2a0',
  );
  shape(
    g,
    [
      [x - 0.05 * size, b - 0.06 * size],
      [x + 0.05 * size, b - 0.06 * size],
      [x + 0.06 * size, b - 0.26 * size],
      [x - 0.06 * size, b - 0.26 * size],
    ],
    '#fffbe0',
  );
  for (const [w, yy] of [
    [0.12, b],
    [0.15, b - 0.31 * size],
  ])
    stroke(
      g,
      [
        [x - w * size, yy],
        [x + w * size, yy],
      ],
      0.05 * size,
      '#3a2c34',
    );
};

export const paintLadder = (g, a, b, w = 0.17) => {
  const n = [b[1] - a[1], a[0] - b[0]].map((v) => (v / Math.hypot(b[0] - a[0], b[1] - a[1])) * w);
  for (const s of [-1, 1])
    stroke(
      g,
      [
        [a[0] + n[0] * s, a[1] + n[1] * s],
        [b[0] + n[0] * s, b[1] + n[1] * s],
      ],
      0.055,
      s < 0 ? '#a8714e' : '#5b4248',
    );
  const steps = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.24);
  for (let i = 1; i < steps; i++) {
    const [x, y] = [a[0] + ((b[0] - a[0]) * i) / steps, a[1] + ((b[1] - a[1]) * i) / steps];
    stroke(
      g,
      [
        [x - n[0], y - n[1]],
        [x + n[0], y + n[1]],
      ],
      0.045,
      '#8a5f4a',
    );
  }
};

/** A stovepipe with a hat, and its smoke. */
export const paintPipe = (g, x, y, h, seed) => {
  const r = dice(seed);
  for (let i = 0; i < 16; i++) {
    const t = i / 16;
    disc(
      g,
      x + 0.1 + t * 1.5 + r(-0.1, 0.1),
      y + h + 0.16 + Math.sqrt(t) * 0.75 + r(-0.05, 0.05),
      0.08 + t * 0.2,
      0.06 + t * 0.12,
      thin(mix('#9c8a86', '#4c6a70', t), 0.5 * (1 - t)),
    );
  }
  shape(
    g,
    [
      [x - 0.09, y - 0.05],
      [x + 0.09, y - 0.05],
      [x + 0.09, y + h],
      [x - 0.09, y + h],
    ],
    '#4a4650',
  );
  shape(
    g,
    [
      [x - 0.09, y - 0.05],
      [x - 0.04, y - 0.05],
      [x - 0.04, y + h],
      [x - 0.09, y + h],
    ],
    '#c08560',
  );
  shape(
    g,
    [
      [x - 0.17, y + h + 0.03],
      [x + 0.17, y + h + 0.03],
      [x, y + h + 0.17],
    ],
    '#35323e',
  );
};

/** A string of small flags from a to b. */
export const paintFlags = (g, a, b, sag, seed) => {
  const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag];
  stroke(
    g,
    Array.from({ length: 13 }, (_, i) => at(i / 12)),
    0.02,
    '#2b2832',
  );
  const n = Math.round((b[0] - a[0]) / 0.27);
  for (let i = 1; i < n; i++) {
    const [x, y] = at(i / n);
    shape(
      g,
      [
        [x - 0.09, y],
        [x + 0.09, y],
        [x + 0.02, y - 0.21],
      ],
      ['#d5703e', '#e9d7a8', '#4f8a86', '#c99a4b'][(i + seed) % 4],
    );
  }
};

export { C as COLOURS };
