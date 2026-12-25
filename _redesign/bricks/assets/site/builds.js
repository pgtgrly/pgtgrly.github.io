// The one box of bricks, and everything it can be. A build is a list of places; every place takes a real brick of the right shape and colour from the box, and what is left over is stacked on the table.
import { clamp, mix, rng, TAU } from './kit/shape.js';

export const H = 1.2,
  PL = 0.4,
  COLS = 36,
  ROWS = 16; // the height of a brick and of a plate, when a stud is 1 wide; and the mosaic of little tiles that turn over
//                     long, deep, high, what is on top
export const TYPES = [
  [4, 2, H, 1],
  [4, 1, H, 1],
  [2, 2, H, 1],
  [2, 1, H, 1],
  [1, 1, H, 1],
  [4, 2, PL, 1],
  [2, 1, PL, 1],
  [1, 1, PL, 1],
  [1, 1, PL, 0],
  [2, 2, PL, 0],
  [1, 1, H, 2],
  [2, 2, PL, 3],
];
export const [B24, B14, B22, B12, B11, P24, P12, P11, T11, T22, R11, R22] = TYPES.keys();
export const PAINT = [
  '#000000',
  '#cf1f14',
  '#f6c414',
  '#0c5bc4',
  '#2f9c44',
  '#f3f2ec',
  '#191a1e',
  '#ff6a1c',
  '#aab2b8',
  '#5d656c',
  '#dfc894',
  '#6d4124',
  '#8ed3f4',
  '#a9cf38',
  '#f7a3c4',
  '#bfe6ff',
  '#ffe27a',
  '#ff9a3c',
  '#ff4a3c',
  '#f4f0e6',
];
export const [
  NONE,
  RED,
  YELLOW,
  BLUE,
  GREEN,
  WHITE,
  BLACK,
  ORANGE,
  GREY,
  DARK,
  TAN,
  BROWN,
  ICE,
  LIME,
  PINK,
  GLASS,
  BULB,
  FLAME,
  RUBY,
  IVORY,
] = PAINT.keys();
export const KIND = { plain: 0, clear: 1, bulb: 2, turn: 3, face: 4, beak: 5 };

const HALF = Math.SQRT1_2,
  YAW = [
    [0, 0, 0, 1],
    [0, HALF, 0, HALF],
    [0, 1, 0, 0],
    [0, -HALF, 0, HALF],
  ],
  qy = (a) => [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
class Out {
  constructor() {
    this.s = [];
    this.groups = [null];
    this.box = [-32, 32, 0, 44, -10, 10];
  }
  // one brick with its low corner at x, y, z. r: quarter turns
  put(t, c, x, y, z, r = 0, g = 0, k) {
    const [w, d, h] = TYPES[t],
      a = r % 2 ? d : w,
      b = r % 2 ? w : d;
    this.s.push({
      t,
      c,
      x: x + a / 2,
      y: y + h / 2,
      z: z + b / 2,
      q: YAW[r % 4],
      g,
      k: k ?? (c >= GLASS && c <= RUBY ? (c === BULB ? KIND.bulb : KIND.clear) : 0),
    });
  }
  // something that moves by itself: move(time, state, o) sets o.x o.y o.z and the turns o.rx o.ry o.rz about its foot
  group(at, move) {
    this.groups.push({ at, move });
    return this.groups.length - 1;
  }
}
/* fill a shape with bricks the way a person would: long ones first, every other layer the other way round, nothing where nobody can look */
function fill(
  out,
  [x0, x1],
  [y0, y1],
  [z0, z1],
  f,
  { base = 0, g = 0, big = 4, seed = 1, odd = 0, cut = 0.12 } = {},
) {
  const X = x1 - x0,
    Y = y1 - y0,
    Z = z1 - z0,
    A = new Uint8Array(X * Y * Z),
    r = rng(seed * 977 + 3),
    id = (x, y, z) => (y * Z + z) * X + x,
    get = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= X || y >= Y || z >= Z ? 0 : A[id(x, y, z)]);
  for (let y = 0; y < Y; y++)
    for (let z = 0; z < Z; z++)
      for (let x = 0; x < X; x++)
        A[id(x, y, z)] = f(x0 + x + 0.5, (y0 + y + 0.5) * H, z0 + z + 0.5, y0 + y) || 0;
  const done = new Uint8Array(A.length),
    SZ = [
      [4, 2, B24],
      [4, 1, B14],
      [2, 2, B22],
      [2, 1, B12],
      [1, 1, B11],
    ].filter((s) => s[0] <= big);
  for (let y = 0; y < Y; y++) {
    const turn = y & 1;
    for (let m = 0; m < (turn ? X : Z); m++)
      for (let l = 0; l < (turn ? Z : X); l++) {
        const x = turn ? m : l,
          z = turn ? l : m,
          c = A[id(x, y, z)];
        if (!c || done[id(x, y, z)]) continue;
        if (
          get(x - 1, y, z) &&
          get(x + 1, y, z) &&
          get(x, y, z - 1) &&
          get(x, y, z + 1) &&
          get(x, y + 1, z) &&
          (get(x, y - 1, z) || !y)
        )
          continue;
        const start = !(turn ? get(x, y, z - 1) : get(x - 1, y, z)),
          short = (start && (y >> 1) & 1) || r() < cut;
        for (const [L, D, t] of SZ) {
          if (short && L > 2) continue;
          let ok = true;
          for (let a = 0; a < L && ok; a++)
            for (let b = 0; b < D && ok; b++) {
              const p = turn ? x + b : x + a,
                q = turn ? z + a : z + b;
              ok = get(p, y, q) === c && !done[id(p, y, q)];
            }
          if (!ok) continue;
          for (let a = 0; a < L; a++)
            for (let b = 0; b < D; b++) done[id(turn ? x + b : x + a, y, turn ? z + a : z + b)] = 1;
          out.put(
            t,
            odd && r() < odd ? [RED, YELLOW, BLUE, GREEN, WHITE, ORANGE][Math.floor(r() * 6)] : c,
            x0 + x,
            base + (y0 + y) * H,
            z0 + z,
            turn,
            g,
          );
          break;
        }
      }
  }
}
const slab = (out, x, y, z, w, d, c, g = 0) =>
  fill(out, [x, x + w], [0, 1], [z, z + d], () => c, { base: y, g });

/* block letters */
const rbox = (x, y, x0, y0, x1, y1, r) => {
  const a = Math.abs(x - (x0 + x1) / 2) - (x1 - x0) / 2 + r,
    b = Math.abs(y - (y0 + y1) / 2) - (y1 - y0) / 2 + r;
  return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r;
};
const band = (x, y, ax, ay, bx, by) => {
  const dx = bx - ax,
    dy = by - ay;
  return Math.abs((x - ax) * dy - (y - ay) * dx) / Math.abs(dy);
}; // how far off, measured sideways
const LETTER = {
  P: (x, y, w, h, t, m = h * 0.42) =>
    x < t || (rbox(x, y, -t, m, w, h, t * 1.5) < 0 && rbox(x, y, -t, m + t, w - t, h - t, t * 0.5) > 0),
  R: (x, y, w, h, t, m = h * 0.44) =>
    LETTER.P(x, y, w, h, t, m) ||
    (y < m + t * 0.6 && band(x, y, w * 0.5, m + t * 0.4, w - t * 0.56, 0) < t * 0.56 && x < w),
  A: (x, y, w, h, t) =>
    rbox(x, y, 0, -h, w, h, t * 1.6) < 0 &&
    (rbox(x, y, t, -h, w - t, h - t, t * 0.5) > 0 || (y > h * 0.28 && y < h * 0.28 + t)),
  N: (x, y, w, h, t) => x < t || x > w - t || band(x, y, t * 0.55, h, w - t * 0.55, 0) < t * 0.62,
  V: (x, y, w, h, t) =>
    (band(x, y, t * 0.56, h, w / 2, t * 0.1) < t * 0.56 && x < w / 2 + 0.1) ||
    (band(x, y, w - t * 0.56, h, w / 2, t * 0.1) < t * 0.56 && x >= w / 2 - 0.1),
  G: (x, y, w, h, t) =>
    (rbox(x, y, 0, 0, w, h, t * 1.6) < 0 &&
      rbox(x, y, t, t, w - t, h - t, t * 0.6) > 0 &&
      !(x > w - t - 0.1 && y > h * 0.54 && y < h - t * 1.45)) ||
    (x > w * 0.52 && x < w && y > h * 0.54 - t && y <= h * 0.54 && y > 0),
  C: (x, y, w, h, t) =>
    rbox(x, y, 0, 0, w, h, t * 1.5) < 0 &&
    rbox(x, y, t, t, w + t, h - t, t * 0.5) > 0 &&
    !(x > w - t && y > h * 0.34 && y < h * 0.66),
  T: (x, y, w, h, t) => y > h - t || Math.abs(x - w / 2) < t / 2,
  E: (x, y, w, h, t) => x < t || y < t || y > h - t || (Math.abs(y - h / 2) < t / 2 && x < w * 0.8),
};
function word(out, text, x, layer, z, w, h, d, t, gaps, colours, seed) {
  [...text].forEach((l, i) => {
    const at = x;
    fill(
      out,
      [at, at + w],
      [0, h],
      [z, z + d],
      (X, Y) => (LETTER[l](X - at, Y, w, h * H, t) ? colours[i] : 0),
      { base: layer * H, seed: seed + i, odd: 0.012, cut: 0.78 },
    );
    x += w + (Array.isArray(gaps) ? gaps[i] : gaps);
  });
}

/* the mosaic: 576 small tiles, white on one side and black on the other */

function mosaic(out, x, y, z, { cols = COLS, rows = ROWS, flat = false, step = 1, lean = 0 } = {}) {
  out.mos = { cols, rows, flat };
  const a = Math.PI / 2 - lean,
    q = flat ? YAW[0] : [Math.sin(a / 2), 0, 0, Math.cos(a / 2)],
    cu = Math.cos(lean),
    su = Math.sin(lean);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const h = (rows - 1 - j + 0.5) * step;
      out.s.push({
        t: T11,
        c: WHITE,
        x: x + (i + 0.5) * step,
        y: flat ? y + PL / 2 : y + h * cu,
        z: flat ? z + (j + 0.5) * step : z - h * su,
        q,
        g: 0,
        k: KIND.turn,
        m: j * cols + i,
      });
    }
}

/* small animals, a handful of bricks each. Each one is a thing of its own, so it can hop */
const ANIMAL = {
  cat: (c) => [
    [B22, c, 0, 0, 0],
    [B22, c, 0, H, 0],
    [B22, c, 0, H * 2, 0.3, 0, KIND.face],
    [P11, c, 0, H * 3, 0.3],
    [P11, c, 1, H * 3, 0.3],
    [B11, c, 0.5, 0, -1],
    [B11, c, 0.5, H, -1],
  ],
  duck: (c) => [
    [B22, c, 0, 0, 0],
    [B12, c, 0, 0, -1],
    [B11, c, 0.5, H, -1.2],
    [B22, c, 0, H, 0.4, 0, KIND.face],
    [P12, ORANGE, 0, H + 0.1, 2.4],
  ],
  dog: (c) => [
    [B11, c, 0, 0, -1.4],
    [B11, c, 1, 0, -1.4],
    [B11, c, 0, 0, 1],
    [B11, c, 1, 0, 1],
    [B24, c, 0, H, -2, 1],
    [B22, c, 0, H * 2, 1, 0, KIND.face],
    [P11, BROWN, -0.4, H * 2.5, 1.4],
    [P11, BROWN, 1.4, H * 2.5, 1.4],
    [B11, c, 0.5, H * 2, -2],
  ],
  rabbit: (c) => [
    [B22, c, 0, 0, 0],
    [B22, c, 0, H, 0.3, 0, KIND.face],
    [B11, c, 0, H * 2, 0.3],
    [B11, c, 1, H * 2, 0.3],
    [P11, PINK, 0, H * 3, 0.3],
    [P11, PINK, 1, H * 3, 0.3],
    [P11, WHITE, 0.5, 0.2, -1],
  ],
  frog: (c) => [
    [B24, c, -1, 0, 0],
    [B22, c, 0, H, 0.3, 0, KIND.face],
    [P11, WHITE, 0, H * 2, 1.2],
    [P11, WHITE, 1, H * 2, 1.2],
  ],
  penguin: (c) => [
    [P12, ORANGE, 0, 0, 1],
    [B22, c, 0, PL, 0],
    [B12, WHITE, 0, PL, 1.12],
    [B22, c, 0, PL + H, 0],
    [B12, WHITE, 0, PL + H, 1.12],
    [B22, c, 0, PL + H * 2, 0.2, 0, KIND.face],
    [P11, ORANGE, 0.5, PL + H * 2.1, 2.2],
    [B11, c, -0.6, PL + H * 0.8, 0.4],
    [B11, c, 1.6, PL + H * 0.8, 0.4],
  ],
};
function animal(
  out,
  kind,
  c,
  x,
  y,
  z,
  yaw = 0,
  { hop = 0.5, beat = 2.4, ph = x * 1.7 + z, turn = 0.25 } = {},
) {
  const g = out.group([x, y, z], (t, s, o) => {
    const k = t * beat + ph,
      b = Math.max(0, Math.sin(k)) * smoothGate(k),
      j = s.jump * (0.6 + 0.4 * Math.sin(ph * 9));
    o.y = b * hop + j * 2.6;
    o.ry = Math.sin(t * 0.7 + ph) * turn;
    o.rz = Math.sin(k * 2) * 0.05 * b;
  });
  const co = Math.cos(yaw),
    si = Math.sin(yaw),
    q0 = qy(yaw);
  for (const [t, col, a, b, d, r = 0, k = 0] of ANIMAL[kind](c)) {
    const [w, dd, h] = TYPES[t],
      X = a + (r % 2 ? dd : w) / 2 - 1,
      Z = d + (r % 2 ? w : dd) / 2 - 1;
    out.s.push({
      t,
      c: col,
      x: x + X * co + Z * si,
      y: y + b + h / 2,
      z: z - X * si + Z * co,
      q: r % 2 ? qy(yaw + Math.PI / 2) : q0,
      g,
      k,
    });
  }
  return g;
}
const smoothGate = (k) => (Math.sin(k * 0.23) > 0.2 ? 1 : 0);
function treeAt(out, x, z, s = 1, c = GREEN) {
  fill(out, [x, x + 2], [0, 3], [z, z + 2], () => BROWN);
  fill(
    out,
    [x - 5, x + 7],
    [0, Math.round(8 * s)],
    [z - 5, z + 7],
    (X, Y, Z) => {
      const h = 8 * s * H,
        k = Math.hypot(X - x - 1, Z - z - 1, (Y - h * 0.45) * 0.95);
      return k < 4.4 * s + 0.5 * Math.sin(X * 2 + Y)
        ? Math.sin(X * 3.1 + Z * 2.3 + Y) > 0.55
          ? LIME
          : c
        : 0;
    },
    { base: 3 * H, seed: x + z },
  );
}
const flower = (out, x, z, c) => {
  out.put(P11, GREEN, x, 0, z);
  out.put(R11, c, x, PL, z);
};

export const BUILDS = [
  /* the name: a sign tall enough to have bulbs on it */
  (o, { tall }) => {
    const L = tall
        ? { x: -33, w1: 10, h1: 25, t1: 3, g1: 1, w2: 15, h2: 23, t2: 4, g2: 2 }
        : { x: -65, w1: 20, h1: 22, t1: 5.8, g1: 2, w2: 30, h2: 21, t2: 7.4, g2: [3, 4, 3, 0] },
      wide = tall ? 66 : 130,
      x = (L.x + (tall ? 0.5 : 0)) | 0;
    word(o, 'GARG', x, 1, -3, L.w2, L.h2, 6, L.t2, L.g2, [YELLOW, RED, BLUE, GREEN], 40);
    slab(o, x - 1, 0, -4, wide + 2, 8, DARK);
    const by = 1 + L.h2;
    fill(o, [x - 1, x + wide + 1], [0, 2], [-3, 3], () => WHITE, { base: by * H, seed: 5 });
    for (let i = 0; i < wide / 2; i++) o.put(R11, BULB, x + i * 2 + 0.5, by * H + 0.55, 3, 0, 0, KIND.bulb);
    word(
      o,
      'PRANAV',
      x + (tall ? 1 : 0),
      by + 2,
      -2,
      L.w1,
      L.h1,
      5,
      L.t1,
      L.g1,
      [RED, BLUE, ORANGE, YELLOW, GREEN, RED],
      10,
    );
    const top = (by + 2 + L.h1) * H;
    mosaic(o, x + (tall ? 9 : 17), 0, tall ? 6 : 6, {
      cols: tall ? 48 : 96,
      rows: tall ? 12 : 6,
      flat: true,
    });
    if (tall) {
      animal(o, 'cat', ORANGE, x + 28, top, 0, 0.4);
      animal(o, 'penguin', BLUE, x + 50, top, 0, -0.3);
      animal(o, 'duck', YELLOW, x + 3, 0, 14, 0.5);
      animal(o, 'dog', TAN, x + 61, 0, 14, -0.5);
    } else {
      animal(o, 'cat', ORANGE, x + 53, top, 0, 0.35);
      animal(o, 'penguin', BLUE, x + 10, top, 0, 0.3);
      animal(o, 'duck', YELLOW, x + 98, top, 0, -0.4);
      animal(o, 'dog', TAN, x + 3, 0, 10, 0.6);
      animal(o, 'rabbit', WHITE, x + 126, 0, 10, -0.6);
      animal(o, 'frog', LIME, x + 73, by * H + 2.4, 1.2, 0);
      animal(o, 'frog', GREEN, x + 127, top, 0, -0.2);
    }
    for (let i = 0; i < (tall ? 10 : 34); i++) {
      const r = rng(i * 91 + 7),
        X = Math.floor(x + r() * wide),
        Z = Math.floor(13 + r() * 5);
      if (Math.abs(X - x) > 6 && Math.abs(X - x - wide) > 6)
        flower(o, X, Z, [RED, YELLOW, PINK, WHITE][Math.floor(r() * 4)]);
    }
    o.box = [x - 1, x + wide + 1, 0, top + 1, -3, 4];
  },

  /* the day job: a rocket workshop */
  (o) => {
    const RX = 19;
    fill(
      o,
      [-32, 6],
      [0, 6],
      [-13, -4],
      (x, y, z, l) =>
        l === 5 ? BLUE : z > -5 && l > 0 && l < 4 && (x + 32) % 8 > 1.5 && (x + 32) % 8 < 6.5 ? GLASS : WHITE,
      { seed: 2 },
    );
    fill(o, [-33, 7], [6, 7], [-14, -3], () => BLUE, { seed: 3 });
    for (const X of [-29, 0]) fill(o, [X, X + 2], [7, 22], [-10, -8], () => DARK);
    fill(o, [-33, 7], [8, 22], [-9, -8], (x, y, z, l) => (l === 8 || l === 21 || x < -32 || x > 6 ? RED : 0));
    mosaic(o, -31, 9 * H - 0.4, -7.6);
    // the tower that holds it
    fill(
      o,
      [8, 12],
      [0, 34],
      [-6, -2],
      (x, y, z, l) =>
        ((x < 9 || x > 11) && (z < -5 || z > -3)) ||
        l % 5 === 0 ||
        (l % 5 === ((x - 8) | 0) + 1 && (z < -5 || z > -3))
          ? RED
          : 0,
      { seed: 4 },
    );
    for (const l of [11, 22, 31]) fill(o, [12, 15], [l, l + 1], [-5, -3], () => YELLOW);
    fill(o, [9, 11], [34, 36], [-5, -3], () => WHITE);
    o.put(R11, RUBY, 9.5, 36 * H, -4.5, 0, 0, KIND.bulb);
    slab(o, RX - 9, 0, -9, 18, 18, GREY);
    fill(o, [RX - 8, RX + 8], [1, 2], [-8, 8], (x, y, z) => {
      const d = Math.hypot(x - RX, z);
      return d < 8 && d > 4.6 ? DARK : 0;
    });
    const g = o.group([RX, 0, 0], (t, s, k) => {
      k.y = s.rise;
      k.x = s.shake * Math.sin(t * 71) * 0.12;
      k.z = s.shake * Math.cos(t * 63) * 0.1;
      k.rz = s.rise > 2 ? Math.sin(t * 1.3) * 0.03 : 0;
    });
    fill(
      o,
      [RX - 13, RX + 13],
      [2, 38],
      [-13, 13],
      (x, y, z, l) => {
        const X = x - RX,
          d = Math.hypot(X, z),
          n =
            l < 6
              ? 3.6 + (l - 2) * 0.75
              : l < 26
                ? 6.2
                : 6.2 * Math.sqrt(Math.max(0, 1 - ((l - 26) / 11.6) ** 2)),
          fin =
            (Math.abs(z) < 1 || Math.abs(X) < 1) &&
            d < 12.4 - Math.max(0, l - 5) * 0.95 &&
            l > 1 &&
            d > 5 &&
            l < 13;
        if (fin) return RED;
        if (d > n) return 0;
        if (l < 5) return DARK;
        if (l > 25) return RED;
        if (l === 24 || l === 25) return BLACK;
        if (l === 9) return BLUE;
        if (z > 3 && l > 15 && l < 22) {
          const e = Math.hypot(X, (l - 18.5) * H);
          if (e < 1.9) return GLASS;
          if (e < 3.4) return BLUE;
        }
        return l > 9 && l < 13 && (Math.floor(Math.atan2(z, X) * 2.6) + l) & 1 ? BLACK : WHITE;
      },
      { g, seed: 8 },
    );
    for (let i = 0; i < 46; i++) {
      const a = i * 2.4,
        r = 0.5 + 2.6 * Math.sqrt(i / 46);
      o.put(
        R11,
        i % 3 ? FLAME : RUBY,
        RX + r * Math.cos(a) - 0.5,
        H * 2 - PL * 2 - (i % 4) * 0.55,
        r * Math.sin(a) - 0.5,
        0,
        g,
        KIND.bulb,
      );
    }
    // a glass to look at it closely
    const m = o.group([0, 0, 14], (t, s, k) => {
      k.x = Math.sin(t * 0.5) * 3.4;
      k.y = 1 + Math.sin(t * 0.9) * 0.5 + s.rise * 0.12;
      k.rz = Math.sin(t * 0.5 + 1) * 0.12;
    });
    fill(
      o,
      [-8, 8],
      [0, 17],
      [13, 15],
      (x, y) => {
        const d = Math.hypot(x, y - 13);
        return d < 6.4 && d > 4.3
          ? BLUE
          : d <= 4.3
            ? d > 3.5
              ? GLASS
              : 0
            : Math.abs(x) < 1 && y < 7
              ? y < 1.3
                ? YELLOW
                : BLACK
              : 0;
      },
      { g: m, seed: 6 },
    );
    for (const [x, z, c] of [
      [-28, 4, ORANGE],
      [-25, 5, ORANGE],
      [-27, 8, YELLOW],
    ])
      fill(o, [x, x + 2], [0, 2], [z, z + 2], () => c);
    fill(o, [-20, -10], [1, 3], [6, 12], (x, y, z, l) =>
      l === 1 || x < -19 || x > -11 || z < 7 || z > 11 ? GREEN : 0,
    );
    for (const x of [-19, -12])
      for (const z of [5, 12])
        for (const k of [0, 1]) o.put(R22, BLACK, x - 0.5, 0.1 + k * 0.4, z - (z > 8 ? 1 : 0));
    for (const [x, c] of [
      [-18, RED],
      [-16, YELLOW],
      [-14, BLUE],
    ])
      o.put(B22, c, x, 2 * H, 8);
    animal(o, 'dog', TAN, -5, 0, 9, 0.5);
    animal(o, 'cat', BLACK, -23, 7 * H, -5, 0.2);
    animal(o, 'duck', YELLOW, 29, 0, 11, -0.6);
    animal(o, 'rabbit', WHITE, -29, 0, 13, 0.5);
    o.box = [-33, 33, 0, 46, -8, 10];
  },

  /* the talks: a square in a city, with a stage in it */
  (o) => {
    const house = (x, w, h, d, c, roof, seed) => {
      fill(
        o,
        [x, x + w],
        [0, h],
        [-18, -18 + d],
        (X, y, z, l) => {
          const a = X - x;
          if (l === 0) return DARK;
          if (l === h - 1 && roof < 1) return WHITE;
          const i = Math.floor(a - 1) % 4,
            win = l % 5 > 1 && l % 5 < 4 && i > 0 && i < 3 && a > 1 && a < w - 1;
          return win && z > -18 + d - 1
            ? Math.sin(l * 7 + Math.floor(a / 4) * 13 + seed) > 0.1
              ? BULB
              : GLASS
            : l % 5 === 1 && z > -18 + d - 1
              ? WHITE
              : c;
        },
        { seed },
      );
      if (roof)
        for (let k = 0; k < Math.min(d, 8) / 2; k++)
          fill(o, [x, x + w], [0, 1], [-18 + k, -18 + d - k], () => roof, { base: (h + k) * H, seed: k });
    };
    house(-33, 13, 20, 9, YELLOW, 0, 1);
    house(-20, 9, 15, 8, BLUE, RED, 2);
    house(-11, 13, 27, 8, RED, 0, 3);
    house(2, 9, 31, 9, WHITE, 0, 4);
    house(11, 10, 22, 8, GREEN, BROWN, 5);
    house(21, 12, 25, 9, ORANGE, 0, 6);
    fill(o, [5, 8], [31, 36], [-15, -12], (x, y, z, l) =>
      l < 33 ? GREY : Math.abs(x - 6.5) < 1 && Math.abs(z + 13.5) < 1 ? RED : 0,
    );
    slab(o, -22, 0, -7, 44, 12, BROWN);
    fill(o, [-21, 21], [1, 2], [-7, 4], () => TAN, { seed: 9 });
    fill(
      o,
      [-20, 20],
      [2, 17],
      [-7, -6],
      (x, y, z, l) => (l === 16 || l === 2 || Math.abs(x) > 18.9 ? BLACK : 0),
      { seed: 10 },
    );
    mosaic(o, -18, 3 * H + 0.1, -5.8);
    for (const s of [-1, 1])
      fill(
        o,
        s < 0 ? [-22, -18] : [18, 22],
        [2, 18],
        [-6, -3],
        (x, y, z) => ((Math.floor(x) & 1 ? z < -4 : z < -3) ? RED : 0),
        { seed: 11, big: 2 },
      );
    fill(o, [-23, 23], [17, 19], [-7, -3], (x, y, z, l) => (l === 18 ? YELLOW : RED), { seed: 12 });
    for (let i = 0; i < 20; i++) o.put(R11, BULB, -20 + i * 2.05, 2 * H, 3, 0, 0, KIND.bulb);
    fill(o, [10, 14], [2, 5], [-1, 1], (x, y, z, l) => (l === 4 ? DARK : BROWN));
    animal(o, 'cat', ORANGE, 12, 2 * H + 0.1, -2.6, -0.1, { hop: 0.8, beat: 5 });
    const K = ['rabbit', 'cat', 'frog', 'dog', 'penguin', 'duck'],
      C = [WHITE, BLACK, LIME, TAN, BLUE, YELLOW, PINK, GREY, ORANGE];
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 9 - r; i++) {
        const k = (i * 5 + r * 2) % 6;
        animal(
          o,
          K[k],
          k === 5 ? YELLOW : k === 4 ? BLUE : k === 2 ? LIME : C[(i + r * 4) % 9],
          (i - (8 - r) / 2) * 5.6 + (r % 2 ? 1 : 0),
          0,
          8.5 + r * 5,
          Math.PI + (i - 4) * 0.06,
          { hop: 0.7, beat: 3.1, ph: i * 0.7 + r * 2, turn: 0.18 },
        );
      }
    for (const s of [-1, 1]) {
      const x = s * 28;
      fill(o, [x - 1, x + 1], [0, 1], [5, 7], () => DARK);
      fill(o, [x, x + 1], [1, 10], [6, 7], () => DARK, { big: 1 });
      fill(o, [x - 1, x + 2], [10, 11], [5, 8], () => BLACK);
      o.put(R11, BULB, x, 9 * H - 0.2, 5, 0, 0, KIND.bulb);
      o.put(R11, BULB, x, 9 * H - 0.2, 7, 0, 0, KIND.bulb);
      treeAt(o, s * 28 - 1, -4, 0.8);
    }
    o.box = [-33, 33, 0, 38, -10, 8];
  },

  /* the posts: a typewriter */
  (o) => {
    fill(
      o,
      [-24, 24],
      [0, 12],
      [-12, 14],
      (x, y, z, l) => {
        const top = z > 0 ? 7.6 - z * 0.42 : 11.6 - Math.max(0, -z - 9) * 1.2;
        if (l > top) return 0;
        if (Math.abs(x) > 23.2 && (l === 0 || l > top - 1)) return 0;
        if (l === 0) return DARK;
        if (z > 0 && Math.abs(x) < 20 && l > top - 1.05) return BLACK;
        return l === 9 && z > -1 && Math.abs(x) < 9 ? IVORY : RED;
      },
      { seed: 3 },
    );
    fill(
      o,
      [-27, 27],
      [0, 5],
      [-10, -4],
      (x, y, z) => {
        const d = Math.hypot(y - 3, z + 7);
        return d < 2.9 ? (Math.abs(x) > 25 ? BLACK : Math.abs(x) > 23.6 ? GREY : DARK) : 0;
      },
      { base: 12 * H - 1, seed: 4 },
    );
    fill(o, [-20, 20], [0, 1], [-12, -11], () => GREY, { base: 16 * H });
    mosaic(o, -18, 19 * H, -10.2, { lean: 0.2 });
    for (const x of [-20.5, 19.5])
      for (let k = 0; k < 7; k++) o.put(B11, GREY, x, (15 + k) * H, -10.2 - k * 0.24);
    o.keys = [];
    [10, 9, 8].forEach((n, r) => {
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * 3.7 + r * 0.5,
          z = 2.2 + r * 3.6,
          y = (7.6 - z * 0.42) * H + 0.5,
          id = o.keys.length,
          g = o.group([x, y, z], (t, s, k) => {
            k.y = -(s.key[id] || 0) * 0.9;
          });
        o.keys.push(g);
        o.put(B11, DARK, x - 0.5, y - 0.6, z - 0.5, 0, g);
        o.put(R22, IVORY, x - 1, y + 0.6, z - 1, 0, g);
      }
    });
    {
      const g = o.group([0, 0, 0], (t, s, k) => {
        k.y = -(s.key[27] || 0) * 0.8;
      });
      for (let i = 0; i < 5; i++) o.put(B14, IVORY, i * 4 - 10, 3.6, 12.6, 0, g);
      o.keys.push(g);
    }
    let y = 0;
    [
      [13, 9, BLUE],
      [12, 10, YELLOW],
      [14, 8, GREEN],
      [11, 9, ORANGE],
      [12, 8, WHITE],
    ].forEach(([w, d, c], i) => {
      fill(
        o,
        [-45, -45 + w],
        [0, 2],
        [-6, -6 + d],
        (x, Y, z, l) => (z > -7 + d || x > -46 + w ? (l ? c : c) : x < -44 || l === 1 || z < -5 ? c : WHITE),
        { base: y, seed: 20 + i },
      );
      y += 2 * H;
    });
    animal(o, 'cat', BLACK, -39, y, -2, 0.4);
    fill(
      o,
      [31, 41],
      [0, 8],
      [-5, 5],
      (x, Y, z, l) => {
        const d = Math.hypot(x - 36, z);
        return d < 5 && (d > 3.6 || l === 0)
          ? l === 5 || l === 2
            ? WHITE
            : ICE
          : d <= 3.6 && l === 6
            ? BROWN
            : 0;
      },
      { seed: 30 },
    );
    fill(o, [41, 44], [2, 7], [-1, 1], (x, Y, z, l) => (x > 43 || l === 2 || l === 6 ? ICE : 0), {
      seed: 31,
    });
    fill(o, [26, 46], [0, 1], [10, 12], (x) => (x > 44 ? PINK : x > 43 ? GREY : x < 28 ? TAN : YELLOW));
    animal(o, 'duck', YELLOW, 34, 0, 16, -0.5);
    animal(o, 'rabbit', WHITE, -33, 0, 10, 0.5);
    o.box = [-34, 38, 0, 43, -8, 12];
  },

  /* the studio: its mark, its bomb, and the next game being made at its feet. "wrong" is how it all goes back together after the bang */
  (o, { wrong }) => {
    const cx = -5,
      cy = 20,
      bx = cx - 2.2,
      by = 17.4,
      r0 = wrong ? rng(99) : null,
      slip = (c) => (r0 && r0() < 0.1 ? [BLUE, LIME, PINK, YELLOW, GREEN][Math.floor(r0() * 5)] : c);
    fill(
      o,
      [cx - 20, cx + 20],
      [0, 34],
      [-9, -7],
      (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        return d < 19.4 ? (d > 15.8 ? IVORY : ORANGE) : 0;
      },
      { seed: 1, odd: wrong ? 0.22 : 0 },
    );
    fill(
      o,
      [cx - 13, cx + 9],
      [0, 34],
      [-9, 9],
      (x, y, z) => {
        const X = x - bx,
          Y = y - by,
          d = Math.hypot(X, Y, z + 1);
        if (d > 10.2) return 0;
        if (z > 4) {
          const P = [
            [4.6, 6.4],
            [2.2, 3.2],
            [5, 0.8],
            [2.6, -2.4],
          ];
          for (let i = 0; i < 3; i++) {
            const [ax, ay] = P[i],
              [ex, ey] = P[i + 1],
              l = (ex - ax) ** 2 + (ey - ay) ** 2,
              k = clamp(((X - ax) * (ex - ax) + (Y - ay) * (ey - ay)) / l);
            if (Math.hypot(X - ax - (ex - ax) * k, Y - ay - (ey - ay) * k) < 0.8) return IVORY;
          }
        }
        return slip(BLACK);
      },
      { seed: 2 },
    );
    const a = 0.84,
      C = (m, s = 0) => [bx + Math.cos(a) * m - Math.sin(a) * s, by + Math.sin(a) * m + Math.cos(a) * s];
    fill(
      o,
      [cx, cx + 14],
      [16, 34],
      [-4, 2],
      (x, y, z) => {
        const X = x - bx,
          Y = y - by,
          m = X * Math.cos(a) + Y * Math.sin(a),
          s = -X * Math.sin(a) + Y * Math.cos(a);
        return m > 9.6 && m < 13 && Math.hypot(s, z + 1) < 2.8 ? slip(BLACK) : 0;
      },
      { seed: 3 },
    );
    const star = [cx + 14.6, cy + 13.4],
      f0 = C(13),
      f1 = [f0[0] + 1.4, f0[1] + 5];
    for (let i = 0; i <= 13; i++) {
      const t = i / 13,
        u = 1 - t;
      o.put(
        R11,
        i % 2 ? TAN : BROWN,
        u * u * f0[0] + 2 * u * t * f1[0] + t * t * star[0] - 0.5,
        u * u * f0[1] + 2 * u * t * f1[1] + t * t * star[1] - 0.6,
        -1.5 + t * 2,
      );
    }
    const sg = o.group([star[0], star[1], 1.5], (t, s, k) => {
      k.rz = wrong ? 0 : t * (1 + s.lit * 9);
      const b = 1 + s.lit * 0.1 * Math.sin(t * 40);
      k.y = b - 1;
    });
    for (let i = 0; i < 6; i++)
      for (let k = 1; k <= 3; k++) {
        const q = (i * Math.PI) / 3 + 0.26;
        o.s.push({
          t: B11,
          c: wrong ? [RED, YELLOW, GREEN, BLUE, PINK, LIME][i] : IVORY,
          x: star[0] + Math.cos(q) * k * 1.12,
          y: star[1] + Math.sin(q) * k * 1.12,
          z: 1.5,
          q: [0, 0, Math.sin(q / 2), Math.cos(q / 2)],
          g: sg,
          k: 0,
        });
      }
    o.put(R11, BULB, star[0] - 0.5, star[1] - 0.6, 1.6, 0, sg, KIND.bulb);
    // the letters of the next game
    [...'CATER'].forEach((l, i) => {
      if (!wrong && i > 2) return;
      const x = -34 + i * 10,
        gold = i % 3 === 1,
        g = o.group([x + 4.5, 0, 11], (t, s, k) => {
          k.y = Math.max(0, Math.sin(t * 2.2 - i * 0.7)) ** 6 * 0.9;
          k.rz = Math.sin(t * 2.2 - i * 0.7) * 0.02;
        });
      fill(
        o,
        [x, x + 9],
        [0, 8],
        [9, 12],
        (X, y, z) => {
          const a = X - x,
            e = rbox(a, y, 0, 0, 9, 9.6, 1.4);
          if (e > 0) return 0;
          return z > 11 &&
            a > 1.4 &&
            a < 7.6 &&
            y > 1.2 &&
            y < 8.4 &&
            LETTER[l](a - 1.5, y - 1.2, 6, 7.2, l === 'C' || l === 'E' ? 1.9 : 2)
            ? BLUE
            : gold
              ? YELLOW
              : WHITE;
        },
        { g, seed: 50 + i },
      );
    });
    // Fizz
    {
      const px = 24,
        fz = 2,
        up = wrong ? 3 : 0,
        g = o.group([px, 0, fz], (t, s, k) => {
          k.rz = Math.sin(t * 2.6) * 0.05;
          k.y = Math.abs(Math.sin(t * 2.6)) * 0.5 + s.jump * 5;
          k.ry = -0.25 + Math.sin(t * 0.6) * 0.15;
        });
      fill(
        o,
        [px - 8, px + 8],
        [0, 20],
        [fz - 6, fz + 8],
        (x, y, z, l) => {
          const X = x - px,
            Z = z - fz;
          if (l === 0) return Math.abs(Math.abs(X) - 2.6) < 2 && Z > -1 && Z < 6.4 ? ORANGE : 0;
          const w = Math.min(1, (24 - y) / 9),
            R = 5.9 * Math.sqrt(Math.max(0, 1 - ((y - 11) / 12.6) ** 2)) * mix(0.92, 1, clamp(w)),
            d = Math.hypot(X, Z * 1.12),
            wing =
              Math.abs(X) > 4.6 &&
              Math.abs(X) < 7 - Math.max(0, y - 10) * 0.2 &&
              Math.abs(Z) < 2 &&
              y > 6 &&
              y < 14.4;
          if (wing && d > R) return BLUE;
          if (y > 15.4 && y < 16.8 && Math.abs(X) < 1.5 && Z > 2 && Z < 6.6) return ORANGE;
          if (d > R) return 0;
          if (Z > 1.6 && y > 17 && y < 20 && Math.abs(Math.abs(X) - 2.2) < 1.3)
            return Math.abs(Math.abs(X) - 1.7) < 0.55 && y < 18.6 ? BLACK : WHITE;
          return Z > 0.6 && Math.abs(X) < 4 - Math.max(0, y - 11) * 0.55 && y < 16 ? WHITE : BLUE;
        },
        { g, seed: 70 },
      );
      if (wrong) {
        for (const s of [-1, 1]) o.put(B22, ORANGE, px - 1 + s * 2.4, 19.2 * H, fz - 1, 0, g);
      } else o.put(B22, YELLOW, px - 1, 0, fz + 12);
    }
    mosaic(o, -30, 0, 13.5, { cols: 64, rows: 9, flat: true });
    if (wrong) animal(o, 'frog', LIME, cx - 1, 33.6 * H * 0.98, -8, 0);
    else animal(o, 'cat', ORANGE, 34, 0, 9, -0.6);
    animal(o, 'duck', wrong ? BLUE : YELLOW, 19, 0, 17, -0.3);
    o.box = [-34, 34, 0, 40, -8, 12];
  },

  /* the end: all of it, sorted */
  null,
];

export function boxOfBricks({ tall = false } = {}) {
  const outs = BUILDS.map((f) => {
      if (!f) return null;
      const o = new Out();
      f(o, { tall });
      return o;
    }),
    wrong = new Out();
  BUILDS[4](wrong, { tall, wrong: true });
  const all = [...outs.slice(0, 5), wrong],
    key = (s) => s.t * 32 + s.c,
    need = new Map();
  for (const o of all) {
    const n = new Map();
    for (const s of o.s) n.set(key(s), (n.get(key(s)) || 0) + 1);
    for (const [k, v] of n) need.set(k, Math.max(need.get(k) || 0, v));
  }
  const keys = [...need.keys()].sort((a, b) => a - b),
    N = keys.reduce((a, k) => a + need.get(k), 0),
    T = new Uint8Array(N),
    C = new Uint8Array(N),
    first = new Map();
  let n = 0;
  for (const k of keys) {
    first.set(k, n);
    for (let i = 0; i < need.get(k); i++) {
      T[n] = k >> 5;
      C[n] = k & 31;
      n++;
    }
  }
  const range = TYPES.map((_, t) => {
    let a = N,
      b = 0;
    for (let i = 0; i < N; i++)
      if (T[i] === t) {
        a = Math.min(a, i);
        b = Math.max(b, i + 1);
      }
    return [Math.min(a, b), b];
  });
  const sheet = (o) => ({
    P: new Float32Array(N * 3),
    Q: new Float32Array(N * 4),
    G: new Uint8Array(N),
    K: new Uint8Array(N),
    up: new Float32Array(N),
    used: 0,
    groups: o?.groups || [null],
    box: o?.box || [-52, 52, 0, 44, -6, 8],
    mos: null,
    keys: o?.keys,
    spare: new Uint8Array(N),
  });
  const built = [...outs, wrong].map((o, bi) => {
    const S = sheet(o),
      set = (i, x, y, z, q, g = 0, k = 0) => {
        S.P[i * 3] = x;
        S.P[i * 3 + 1] = y;
        S.P[i * 3 + 2] = z;
        S.Q.set(q, i * 4);
        S.G[i] = g;
        S.K[i] = k;
        S.up[i] = y;
      };
    if (!o) {
      sorted(S, set, T, C, N, tall);
      return S;
    }
    const by = new Map();
    for (const s of o.s) {
      const k = key(s);
      by.has(k) ? by.get(k).push(s) : by.set(k, [s]);
    }
    const left = [];
    S.used = o.s.length;
    for (const k of keys) {
      const L = by.get(k) || [],
        a = first.get(k),
        m = need.get(k);
      if (k >> 5 === T11) L.sort((p, q) => (p.m ?? 1e4) - (q.m ?? 1e4));
      else L.sort((p, q) => p.x - q.x || p.y - q.y);
      L.forEach((s, j) => {
        const i = a + Math.floor(j * (m / L.length));
        set(i, s.x, s.y, s.z, s.q, s.g, s.k);
        if (s.m != null) {
          (S.mos ||= { ...o.mos, id: [] }).id[s.m] = i;
        }
        S.up[i] = s.y;
      });
      const taken = new Uint8Array(m);
      L.forEach((_, j) => {
        taken[Math.floor(j * (m / L.length))] = 1;
      });
      for (let j = 0; j < m; j++) if (!taken[j]) left.push(a + j);
    }
    stacks(S, set, left, T, C, tall, bi);
    return S;
  });
  return { N, T, C, range, built, wrong: built[6], outs };
}
// what a build does not need waits on the table behind it, in piles by colour, with a few lying about in front
function stacks(S, set, left, T, C, tall, seed) {
  const r = rng(seed * 31 + 5),
    W = tall ? 62 : 96;
  let lie = 0;
  left.sort((a, b) => ORDER[C[a]] - ORDER[C[b]] || T[a] - T[b]);
  let x = -W,
    z = -27,
    y = 0,
    was = -1,
    deep = 0,
    n = 0;
  for (const i of left) {
    S.spare[i] = 1;
    const [w, d, h] = TYPES[T[i]],
      k = T[i] * 32 + C[i];
    if (lie < (tall ? 26 : 70) && r() < 0.03) {
      lie++;
      const s = r() < 0.5 ? -1 : 1,
        X = s * (34 + r() * 44),
        Z = s < 0 && seed && !tall ? 2 + r() * 6 : 6 + r() * 26,
        a = r() * TAU,
        f = r();
      set(i, X, -0.34 + (f < 0.25 ? d / 2 : h / 2), Z, f < 0.25 ? mulq(qy(a), [HALF, 0, 0, HALF]) : qy(a));
      S.up[i] = 0;
      continue;
    }
    if (k !== was || n >= (h > 0.5 ? 7 : 16)) {
      x += k !== was && was >= 0 ? deep : was >= 0 ? deep : 0;
      if (x + w > W) {
        x = -W;
        z -= 5;
      }
      y = -0.34;
      n = 0;
      was = k;
      deep = w + 1;
    }
    set(i, x + w / 2 + (r() - 0.5) * 0.16, y + h / 2, z + (r() - 0.5) * 0.16, qy((r() - 0.5) * 0.06));
    y += h;
    n++;
  }
}
const ORDER = [0, 1, 5, 9, 7, 18, 20, 3, 13, 14, 15, 16, 10, 6, 2, 11, 4, 8, 17, 12].map(
  (v, i) => [0, 1, 4, 8, 6, 12, 18, 3, 14, 15, 11, 16, 9, 5, 2, 10, 13, 7, 17, 0][i],
);
export const mulq = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
// all of it, sorted: a rainbow, two clouds at its feet, and the greys, browns and blacks as the ground it stands on
const WITH = { [PINK]: RED, [RUBY]: RED, [FLAME]: ORANGE, [BULB]: YELLOW, [GLASS]: ICE, [IVORY]: WHITE };
function sorted(S, set, T, C, N, tall) {
  S.used = N;
  const r = rng(77),
    pool = (c) => {
      const L = [[], [], [], [], []];
      for (let i = 0; i < N; i++) if (T[i] < 5 && (WITH[C[i]] ?? C[i]) === c) L[T[i]].push(i);
      for (const l of L)
        for (let i = l.length - 1; i > 0; i--) {
          const j = Math.floor(r() * (i + 1));
          [l[i], l[j]] = [l[j], l[i]];
        }
      L.size = L.reduce((a, l, t) => a + l.length * TYPES[t][0] * TYPES[t][1], 0);
      return L;
    },
    bits = [],
    look = (i) =>
      C[i] === BULB || C[i] === FLAME ? KIND.bulb : C[i] === GLASS || C[i] === RUBY ? KIND.clear : 0,
    X = 64,
    Y = 70;
  // cells is a list of x and layer; every one is filled from z0 to z0 + D with whatever the pool still has
  const build = (cells, z0, D, base, L) => {
    const A = new Uint8Array(X * 2 * Y * D),
      id = (x, y, z) => (y * D + z) * X * 2 + x + X;
    let y1 = 0;
    for (const [x, y] of cells) {
      for (let z = 0; z < D; z++) A[id(x, y, z)] = 1;
      y1 = Math.max(y1, y);
    }
    const on = (x, y, z) => x >= -X && x < X && z >= 0 && z < D && A[id(x, y, z)];
    for (let y = 0; y <= y1; y++) {
      const turn = y & 1;
      for (let m = 0; m < (turn ? X * 2 : D); m++)
        for (let l = 0; l < (turn ? D : X * 2); l++) {
          const x = (turn ? m : l) - X,
            z = turn ? l : m;
          if (!A[id(x, y, z)]) continue;
          let k = r() * L.size,
            t0 = 0;
          while (t0 < 4 && (k -= L[t0].length * TYPES[t0][0] * TYPES[t0][1]) > 0) t0++;
          for (const t of [
            t0,
            ...[0, 1, 2, 3, 4].filter((t) => t > t0),
            ...[3, 2, 1, 0].filter((t) => t < t0),
          ]) {
            if (!L[t].length) continue;
            const [w, d] = TYPES[t],
              a = turn ? d : w,
              b = turn ? w : d;
            let ok = true;
            for (let q = 0; q < b && ok; q++) for (let p = 0; p < a && ok; p++) ok = on(x + p, y, z + q);
            if (!ok) continue;
            for (let q = 0; q < b; q++) for (let p = 0; p < a; p++) A[id(x + p, y, z + q)] = 0;
            const i = L[t].pop();
            L.size -= w * d;
            set(i, x + a / 2, base + (y + 0.5) * H, z0 + z + b / 2, YAW[turn], 0, look(i));
            break;
          }
        }
    }
    for (const l of L) bits.push(...l);
  };
  // the ground, widest at the bottom
  let foot = 0;
  const ground = [BLACK, DARK, BROWN, GREY, TAN]
    .map(pool)
    .map((L) => {
      const n = (L.size * 0.97) / 14;
      return { L, n, h: Math.ceil(n / 116) };
    })
    .sort((a, b) => b.n / b.h - a.n / a.h);
  for (const { L, n, h } of ground) {
    const w = Math.floor(n / h / 2),
      cells = [];
    for (let y = 0; y < h; y++) for (let x = -w; x < w; x++) cells.push([x, y]);
    build(cells, -9, 14, foot * H, L);
    foot += h;
  }
  const D = 7,
    bands = [RED, ORANGE, YELLOW, LIME, GREEN, BLUE, ICE].map(pool),
    need = bands.map((L) => Math.floor((L.size * 0.965) / D)),
    all = need.reduce((a, n) => a + n, 0),
    e = 1.16,
    inner = 13;
  const R = Math.sqrt((all * H * 2) / Math.PI / e + inner * inner),
    cells = [];
  for (let y = 0; y < Y; y++)
    for (let x = -X; x < X; x++) cells.push([x, y, Math.hypot(x + 0.5, ((y + 0.3) * H) / e)]);
  const arch = cells
    .filter((c) => c[2] < R + 1)
    .sort((a, b) => b[2] - a[2])
    .slice(-1e6);
  let at = arch.findIndex((c) => c[2] <= R);
  bands.forEach((L, k) => {
    build(arch.slice(at, at + need[k]), -8, D, foot * H, L);
    at += need[k];
  });
  {
    const L = pool(WHITE),
      n = Math.floor((L.size * 0.97) / 6),
      c0 = R - 6,
      puff = [
        [0, 0, 7],
        [-7, 0, 5.4],
        [7, -0.5, 5.6],
        [2, 5, 5],
      ];
    const fluff = cells
      .map(([x, y]) => {
        const a = Math.abs(x + 0.5) - c0;
        let d = 9;
        for (const [cx, cy, s] of puff) d = Math.min(d, Math.hypot(a - cx, (y + 0.5) * H - cy) / s);
        return [x, y, d];
      })
      .sort((a, b) => a[2] - b[2])
      .slice(0, n);
    build(fluff, -1, 6, foot * H, L);
  }
  for (let i = 0; i < N; i++) if (T[i] >= 5 && T[i] !== T11) bits.push(i);
  bits.sort((a, b) => ORDER[C[a]] - ORDER[C[b]] || T[a] - T[b]);
  let x = -57,
    z = 9,
    y = 0,
    was = -1,
    n = 0;
  for (const i of bits) {
    const [w, d, h] = TYPES[T[i]],
      k = T[i] * 32 + C[i];
    if (was >= 0 && (k !== was || n >= 5)) {
      x += TYPES[was >> 5][0] + 0.6;
      if (x > -23 && x < 21) x = 21;
      if (x > 55) {
        x = -57;
        z += 3;
      }
      y = 0;
      n = 0;
    }
    was = k;
    set(i, x + w / 2, y + h / 2, z + d / 2, YAW[0], 0, look(i));
    y += h;
    n++;
  }
  S.mos = { cols: COLS, rows: ROWS, id: [], board: true };
  const lean = 0.85,
    a = Math.PI / 2 - lean,
    q = [Math.sin(a / 2), 0, 0, Math.cos(a / 2)];
  let j = 0;
  for (let i = 0; i < N; i++)
    if (T[i] === T11) {
      const c = j % COLS,
        w = Math.floor(j / COLS),
        up = ROWS - 1 - w + 0.5;
      set(i, c - COLS / 2 + 0.5, 0.3 + up * Math.cos(lean), 20 - up * Math.sin(lean), q, 0, KIND.turn);
      S.mos.id[j] = i;
      j++;
    }
  S.box = [-R - 5, R + 5, 0, foot * H + R * e, -4, 12];
}

/* a small alphabet for the mosaic: five columns a letter, lowest bit at the top */
const F = {
  A: '7C1211127C',
  B: '7F49494936',
  C: '3E41414122',
  D: '7F4141413E',
  E: '7F49494941',
  F: '7F09090901',
  G: '3E41415173',
  H: '7F0808087F',
  I: '00417F4100',
  J: '2040413F01',
  K: '7F08142241',
  L: '7F40404040',
  M: '7F021C027F',
  N: '7F0408107F',
  O: '3E4141413E',
  P: '7F09090906',
  Q: '3E4151215E',
  R: '7F09192946',
  S: '2649494932',
  T: '03017F0103',
  U: '3F4040403F',
  V: '1F2040201F',
  W: '3F4038403F',
  X: '6314081463',
  Y: '0304780403',
  Z: '6159494D43',
  0: '3E5149453E',
  1: '00427F4000',
  2: '7249494946',
  3: '2141494D33',
  4: '1814127F10',
  5: '2745454539',
  6: '3C4A494931',
  7: '4121110907',
  8: '3649494936',
  9: '464949291E',
  '.': '0000606000',
  '!': '00005F0000',
  '?': '0201590906',
  '-': '0808080808',
  ':': '0000140000',
  '+': '08083E0808',
  "'": '0004030000',
  ',': '0050300000',
  '&': '3649562050',
};
export const lit = (ch, x, y) => {
  const g = F[ch];
  return g && x >= 0 && x < 5 && y >= 0 && y < 7 ? (parseInt(g.slice(x * 2, x * 2 + 2), 16) >> y) & 1 : 0;
};
export const print = (lines) => (x, y) => {
  if (lines.length > 1) y--;
  if (y < 0) return 0;
  const l = y >> 3,
    s = lines[l] || '',
    n = s.length * 6 - 1,
    a = x - Math.floor((COLS - n) / 2);
  return a < 0 ? 0 : lit(s[Math.floor(a / 6)], a % 6, y & 7);
};
