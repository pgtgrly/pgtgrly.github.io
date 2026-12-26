/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One glass tube, bent into the name. Units: the tube is 1 wide from its middle to its wall, letters are 8 tall from middle to middle.
// Every point of the tube has a time: how much of the page must be loaded before the light gets there.
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
  mix = (a, b, t) => a + (b - a) * t,
  TAU = Math.PI * 2;
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const arc = (cx, cy, rx, ry, a, b, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = ((a + ((b - a) * i) / n) * Math.PI) / 180;
    return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)];
  });
// each letter: how wide, where the thin tube comes in and goes out, and its strokes with the part of the letter's time they take
const bowl = [[0, 8], [2.6, 8], ...arc(2.6, 6, 2, 2, 90, -90, 26).slice(1), [0, 4]];
const SHAPE = {
  P: {
    w: 4.6,
    i: -1.12,
    o: 1.12,
    s: [
      [
        [
          [0, 0],
          [0, 8],
        ],
        0,
        0.42,
      ],
      [bowl, 0.42, 1],
    ],
  },
  R: {
    w: 4.8,
    i: -1.12,
    o: 5.92,
    s: [
      [
        [
          [0, 0],
          [0, 8],
        ],
        0,
        0.34,
      ],
      [bowl, 0.34, 0.74],
      [
        [
          [2.1, 4],
          [4.8, 0],
        ],
        0.74,
        1,
      ],
    ],
  },
  A: {
    w: 6.4,
    i: -1.12,
    o: 7.52,
    s: [
      [
        [
          [0, 0],
          [3.2, 8],
        ],
        0,
        0.42,
      ],
      [
        [
          [3.2, 8],
          [6.4, 0],
        ],
        0.42,
        0.86,
      ],
      [
        [
          [0.8, 2],
          [5.6, 2],
        ],
        0.5,
        0.78,
      ],
    ],
  },
  N: {
    w: 5.4,
    i: -1.12,
    o: 6.52,
    s: [
      [
        [
          [0, 0],
          [0, 8],
        ],
        0,
        0.33,
      ],
      [
        [
          [0, 8],
          [5.4, 0],
        ],
        0.33,
        0.68,
      ],
      [
        [
          [5.4, 0],
          [5.4, 8],
        ],
        0.68,
        1,
      ],
    ],
  },
  V: {
    w: 6.4,
    i: 2.1,
    o: 4.3,
    s: [
      [
        [
          [3.2, 0],
          [0, 8],
        ],
        0,
        1,
      ],
      [
        [
          [3.2, 0],
          [6.4, 8],
        ],
        0,
        1,
      ],
    ],
  },
  G: {
    w: 6.2,
    i: 0.84,
    o: 5.36,
    s: [
      [arc(3.1, 4, 3.1, 4, 270, 50, 38), 0, 0.92],
      [[...arc(3.1, 4, 3.1, 4, 270, 360, 15), [3.5, 4]], 0.06, 1],
    ],
  },
};
SHAPE.g = {
  ...SHAPE.G,
  s: [
    [SHAPE.G.s[0][0], 0, 0.55],
    [SHAPE.G.s[1][0], 0.45, 1],
  ],
}; // the last one: first the way round to nowhere, then the way out
// when each letter fills. In between, the thin tubes. The page is 0 at the top and 1 at the very end
export const SPAN = [
  [0.004, 0.068],
  [0.076, 0.15],
  [0.165, 0.265],
  [0.29, 0.37],
  [0.385, 0.47],
  [0.488, 0.565],
  [0.58, 0.652],
  [0.685, 0.75],
  [0.762, 0.832],
  [0.85, 0.966],
];
export const NAME = 'PRANAVGARg',
  FLOOR = -0.55,
  STEP = 2;

export function plan(two) {
  const L = [],
    links = [];
  let x = 0,
    y = 0;
  const gap = 2.9;
  [...NAME].forEach((c, k) => {
    const S = SHAPE[c];
    if (k === 6) {
      if (two) {
        x = 5.2;
        y = -12.6;
      } else x += 2.7;
    }
    if (k === 5) x += -3.1 + 1.0 - 0.75;
    const [t0, t1] = SPAN[k];
    L.push({
      k,
      c,
      x,
      y,
      w: S.w,
      in: x + S.i,
      out: x + S.o,
      t0,
      t1,
      strokes: S.s.map(([pts, a, b]) => {
        const P = pts.map((p) => [p[0] + x, p[1] + y]),
          len = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])),
          all = len.reduce((a, b) => a + b, 0);
        let s = 0;
        const T = [mix(t0, t1, a)];
        for (const l of len) {
          s += l;
          T.push(mix(t0, t1, mix(a, b, s / all)));
        }
        return { P, T, r: 1, all };
      }),
    });
    x += S.w + gap;
  });
  const thin = (k, P, a, b) => {
      const len = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])),
        all = len.reduce((a, b) => a + b, 0);
      let s = 0;
      const T = [a];
      for (const l of len) {
        s += l;
        T.push(mix(a, b, s / all));
      }
      links.push({ k, P, T, r: 0.34 });
    },
    h = -0.29;
  thin(
    0,
    [
      [-60, h],
      [L[0].in, h],
    ],
    -0.2,
    0.002,
  );
  for (let k = 1; k < 10; k++) {
    const a = L[k - 1],
      b = L[k];
    if (two && k === 6)
      thin(
        k,
        [
          [a.x + 3.2, a.y - 1.12],
          [a.x + 3.2, a.y - 1.9],
          [a.x + 2.9, a.y - 2.2],
          [2.3, a.y - 2.2],
          [2, a.y - 2.5],
          [2, b.y + h + 0.3],
          [2.3, b.y + h],
          [b.in, b.y + h],
        ],
        a.t1,
        b.t0,
      );
    else
      thin(
        k,
        [
          [a.out, a.y + h],
          [b.in, b.y + h],
        ],
        a.t1,
        b.t0,
      );
  }
  const wide = Math.max(L[5].x + 6.4, L[9].x + 6.2),
    low = L[9].y;
  // the last tube stops flat: that is where the cork is
  const last = L[9].strokes[1].P,
    end = last[last.length - 1];
  return {
    two,
    L,
    links,
    end,
    x0: -1,
    x1: wide + 1,
    y0: low - 1,
    y1: 9,
    box: [-5, low - 5, wide + 5, 13.5],
  };
}
// which strokes can matter for letter k: its own and the thin tubes on both sides
export const near = (pl, k) => [...pl.L[k].strokes, ...pl.links.filter((l) => l.k === k || l.k === k + 1)];
export function probe(pl, x, y, own) {
  // the same sum as the shader's, for the script: how far out (1 is the wall), when, and which letter
  let q = 9,
    t = 0,
    k = 0,
    ox = 0,
    r = 1;
  for (const L of pl.L) {
    if ((own != null && own !== L.k) || x < L.x - 6 || x > L.x + L.w + 6 || Math.abs(y - L.y - 4) > 9)
      continue;
    for (const s of own != null ? L.strokes : near(pl, L.k))
      for (let i = 0; i < s.P.length - 1; i++) {
        const [ax, ay] = s.P[i],
          [bx, by] = s.P[i + 1],
          dx = bx - ax,
          dy = by - ay,
          h = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)),
          vx = x - ax - dx * h,
          vy = y - ay - dy * h,
          d = Math.hypot(vx, vy),
          e = d < s.r ? d / s.r : 1 + d - s.r;
        if (e < q) {
          q = e;
          t = mix(s.T[i], s.T[i + 1], h);
          k = L.k;
          ox = vx;
          r = s.r;
        }
      }
  }
  return { q, t, k, ox, r };
}
// the floors: wherever the glass is wide enough at the height of a storey, there is somewhere to stand
export function storeys(pl) {
  const cells = [];
  for (const L of pl.L)
    for (let j = 0; j < 5; j++) {
      const y = L.y + FLOOR + j * STEP,
        at = (x, h) => probe(pl, x, y + h, L.k),
        runs = [];
      let a = null;
      for (let x = L.x - 1.2; x < L.x + L.w + 1.4; x += 0.04) {
        const inn = x < L.x + L.w + 1.3 && at(x, 0.5).q < 0.88 && at(x, 0.1).q < 0.9;
        if (inn && a === null) a = x;
        if (!inn && a !== null) {
          const z = runs[runs.length - 1];
          if (z && a - z[1] < 0.3) z[1] = x - 0.04;
          else runs.push([a, x - 0.04]);
          a = null;
        }
      }
      runs
        .filter((r) => r[1] - r[0] > 0.8)
        .forEach(([x0, x1], n) => {
          const c = (x0 + x1) / 2;
          cells.push({
            k: L.k,
            j,
            n,
            id: L.k + '.' + j + '.' + n,
            x0,
            x1,
            x: c,
            y,
            w: x1 - x0,
            t0: Math.min(at(c, 0.5).t, at(x0 + 0.3, 0.5).t, at(x1 - 0.3, 0.5).t),
            t: Math.max(at(c, 0.5).t, at(x0 + 0.3, 0.5).t, at(x1 - 0.3, 0.5).t),
          });
        });
    }
  return cells;
}
