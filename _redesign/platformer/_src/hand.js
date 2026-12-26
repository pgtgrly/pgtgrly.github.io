/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The drawing of this design's own typeface. makeFont() builds a TrueType file from it; the finished files are in assets/site/type/. Not part of the page.
// Handwriting. Every letter is a centre line, so the same letters can be a real font for the page's text and pencil strokes for the drawn one.
const seeded = (s) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const O = 'M6.8 6.6A3.4 3.4 0 1 1 0 6.6A3.4 3.4 0 1 1 6.8 6.6',
  OO = 'M10 5A5 5 0 1 1 0 5A5 5 0 1 1 10 5';
export const GL = {
  a: [6.8, O + 'M6.8 3.2V10'],
  b: [6.8, 'M0 0V10' + O],
  c: [5.8, 'M5.8 4.2A3.4 3.4 0 1 0 5.8 9'],
  d: [6.8, O + 'M6.8 0V10'],
  e: [6.8, 'M.6 6.6H6.8A3.4 3.4 0 1 0 5.6 9.2'],
  f: [4, 'M4.6 .4Q1.6 -.8 1.6 2.8V10M0 3.6H4.2'],
  g: [6.8, O + 'M6.8 3.2V10.4A3.2 3.2 0 0 1 .9 12'],
  h: [6, 'M0 0V10M0 6.2A3 3 0 0 1 6 6.2V10'],
  i: [0, 'M0 3.4V10M0 .2V.4'],
  j: [1.6, 'M1.6 3.4V11A2 2 0 0 1 -.4 13M1.6 .2V.4'],
  k: [5.6, 'M0 0V10M5.2 3.2L.4 7.2L5.6 10'],
  l: [0, 'M0 0V10'],
  m: [11, 'M0 3.2V10M0 6A2.75 2.75 0 0 1 5.5 6V10M5.5 6A2.75 2.75 0 0 1 11 6V10'],
  n: [6, 'M0 3.2V10M0 6.2A3 3 0 0 1 6 6.2V10'],
  o: [6.8, O],
  p: [6.8, 'M0 3.2V13.4' + O],
  q: [6.8, O + 'M6.8 3.2V13.4'],
  r: [3.9, 'M0 3.2V10M0 6.4A3.2 3.2 0 0 1 4 3.5'],
  s: [5.4, 'M5 4.3C4 2.8 .4 2.8 .4 5C.4 7.2 5.4 6 5.4 8.2C5.4 10.5 1 10.5 0 8.8'],
  t: [4.2, 'M1.6 .8V8A2 2 0 0 0 4.4 9.7M0 3.5H4.2'],
  u: [6, 'M0 3.2V7A3 3 0 0 0 6 7V3.2M6 3.2V10'],
  v: [6.4, 'M0 3.2L3.2 10L6.4 3.2'],
  w: [10, 'M0 3.2L2.5 10L5 4L7.5 10L10 3.2'],
  x: [5.8, 'M0 3.2L5.8 10M5.8 3.2L0 10'],
  y: [6.4, 'M0 3.2L3.2 10M6.4 3.2L2.2 13'],
  z: [5.6, 'M0 3.2H5.4L0 10H5.6'],
  A: [8, 'M0 10L4 0L8 10M1.4 6.8H6.6'],
  B: [6.1, 'M0 0V10H3.4A2.7 2.7 0 0 0 3.4 4.6H0M0 0H3A2.3 2.3 0 0 1 3 4.6'],
  C: [8.6, 'M8.6 1.5A5 5 0 1 0 8.6 8.5'],
  D: [7.6, 'M0 0V10H2.6A5 5 0 0 0 2.6 0H0'],
  E: [5.4, 'M5.4 0H0V10H5.4M0 4.8H4.6'],
  F: [5.2, 'M5.2 0H0V10M0 4.8H4.4'],
  G: [10, 'M8.6 1.5A5 5 0 1 0 9.98 5.6H6'],
  H: [7, 'M0 0V10M7 0V10M0 4.8H7'],
  I: [0, 'M0 0V10'],
  J: [4.4, 'M4.4 0V7.2A2.6 2.6 0 0 1 0 8.9'],
  K: [6.6, 'M0 0V10M6.2 0L.4 5.4L6.6 10'],
  L: [5, 'M0 0V10H5'],
  M: [9.2, 'M0 10V0L4.6 6.6L9.2 0V10'],
  N: [7, 'M0 10V0L7 10V0'],
  O: [10, OO],
  P: [6.3, 'M0 10V0H3.2A3 3 0 0 1 3.2 6H0'],
  Q: [10, OO + 'M6.4 6.8L9.4 10.2'],
  R: [6.4, 'M0 10V0H3.2A2.9 2.9 0 0 1 3.2 5.8H0M3 5.8L6.4 10'],
  S: [6.4, 'M6 1.6C4.8 -.4 .5 -.5 .5 2.5C.5 5.6 6.4 4.4 6.4 7.5C6.4 10.7 1 10.7 0 8.3'],
  T: [7.4, 'M0 0H7.4M3.7 0V10'],
  U: [7, 'M0 0V6.6A3.5 3.5 0 0 0 7 6.6V0'],
  V: [7.8, 'M0 0L3.9 10L7.8 0'],
  W: [12, 'M0 0L3 10L6 1.8L9 10L12 0'],
  X: [6.6, 'M0 0L6.6 10M6.6 0L0 10'],
  Y: [7.2, 'M0 0L3.6 5V10M7.2 0L3.6 5'],
  Z: [6.8, 'M0 0H6.6L0 10H6.8'],
  0: [6.4, 'M3.2 0A3.2 5 0 1 0 3.2 10A3.2 5 0 1 0 3.2 0'],
  1: [2.4, 'M0 1.8L2.4 0V10'],
  2: [6.2, 'M.2 2.4C.6 -.8 6 -.8 6 2.7C6 5 2.6 7 0 10H6.2'],
  3: [
    6.1,
    'M.3 1.4C2 -.8 5.6 -.2 5.6 2.4C5.6 4.6 3.6 4.8 2.4 4.8C4 4.8 6.1 5.2 6.1 7.3C6.1 10.6 1.4 10.8 0 8.6',
  ],
  4: [6.4, 'M4.6 10V0L0 7H6.4'],
  5: [6.2, 'M5.6 0H1L.6 4.4C2.4 3.2 6.2 3.6 6.2 6.8C6.2 10.4 1.4 10.8 0 8.6'],
  6: [6.3, 'M5 .2C1.6 1.2 .1 4 .1 6.9A3.1 3.1 0 1 0 .3 5.8'],
  7: [6, 'M0 0H6L2 10'],
  8: [6, 'M3 4.6A2.4 2.3 0 1 1 3.1 4.6A2.9 2.7 0 1 1 3 4.6'],
  9: [6.3, 'M1.3 9.8C4.7 8.8 6.2 6 6.2 3.1A3.1 3.1 0 1 0 6 4.2'],
  '.': [0, 'M0 9.8V10'],
  ',': [0.5, 'M.8 9.4L-.3 12.2'],
  ':': [0, 'M0 4.6V4.8M0 9.8V10'],
  '!': [0, 'M0 0V6.4M0 9.8V10'],
  '?': [5, 'M0 2.2C.4 -.8 5 -.7 5 2.4C5 4.4 2.5 4.6 2.5 6.6M2.5 9.8V10'],
  '-': [3, 'M0 6.4H3'],
  '–': [5, 'M0 6.4H5'],
  '’': [0, 'M0 0L-.4 2'],
  "'": [0, 'M0 0V2'],
  '&': [
    7.6,
    'M7.6 10L1.8 3.2C.4 1 2-.2 3.2-.2C4.8-.2 5.6 2 3.8 3.4L1.8 4.9C-1.4 7.4 .6 10 3 10C5.4 10 7 8 7.2 5.6',
  ],
  '+': [5, 'M0 6H5M2.5 3.5V8.5'],
  '/': [4, 'M4 -.6L0 11'],
  '(': [2, 'M2 -.6C-.6 2.6 -.6 7.6 2 11'],
  ')': [2, 'M0 -.6C2.6 2.6 2.6 7.6 0 11'],
  '×': [4, 'M0 4L4 8.4M4 4L0 8.4'],
  '“': [2, 'M0 0L-.4 2M2 0L1.6 2'],
  '”': [2, 'M.4 0L0 2M2.4 0L2 2'],
  '‘': [0.4, 'M0 0L.4 2'],
  'é': [6.8, 'M.6 6.6H6.8A3.4 3.4 0 1 0 5.6 9.2M3 1.6L5 -.4'],
  ';': [0.5, 'M.5 4.6V4.8M.5 9.8L0 11.4'],
  '=': [5, 'M0 4.6H5M0 7.4H5'],
  '*': [4, 'M2 0V4M.2 1L3.8 3M3.8 1L.2 3'],
  '#': [6, 'M2 1L1 10M5 1L4 10M0 3.8H6M0 7H6'],
  '…': [4.4, 'M0 9.8V10M2.2 9.8V10M4.4 9.8V10'],
  ' ': [2.6, ''],
};
// Reads a path into evenly spaced points. The browser can do this as well, but it starts from the beginning again for every point.
const ARGS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7 };
function walk(d) {
  const out = [];
  let x = 0,
    y = 0,
    hx = 0,
    hy = 0,
    was = '';
  const put = (a, b) => out.push([(x = a), (y = b)]);
  let start = [0, 0];
  for (const [, raw, rest] of d.matchAll(/([MLHVCSQTAZ])([^MLHVCSQTAZ]*)/gi)) {
    const c = raw.toUpperCase(),
      rel = raw !== c;
    if (c === 'Z') {
      put(...start);
      continue;
    }
    const v = (rest.match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || []).map(Number);
    for (let i = 0; i < v.length; i += ARGS[c]) {
      const X = x,
        Y = y;
      let [a, b, e, f, g, h, j] = v
        .slice(i, i + ARGS[c])
        .map((q, k) =>
          !rel || (c === 'A' && k < 5) ? q : q + (c === 'V' || (c === 'A' ? k === 6 : k % 2) ? Y : X),
        );
      if (c === 'T') {
        [e, f] = [a, b];
        [a, b] = 'QT'.includes(was) && was ? [2 * X - hx, 2 * Y - hy] : [X, Y];
      }
      if (c === 'S') {
        [g, h] = [e, f];
        [e, f] = [a, b];
        [a, b] = 'CS'.includes(was) && was ? [2 * X - hx, 2 * Y - hy] : [X, Y];
      } // the smooth ones carry on from the last handle
      if (c === 'H') put(a, y);
      else if (c === 'V') put(x, a);
      else if (c === 'M' || c === 'L') {
        if (c === 'M' && !i) {
          start = [a, b];
          if (out.length < 2) out.length = 0;
        }
        put(a, b);
      } else if (c === 'Q' || c === 'T')
        for (let k = 1; k <= 32; k++) {
          const t = k / 32,
            u = 1 - t;
          put(u * u * X + 2 * u * t * a + t * t * e, u * u * Y + 2 * u * t * b + t * t * f);
        }
      else if (c === 'C' || c === 'S')
        for (let k = 1; k <= 40; k++) {
          const t = k / 40,
            u = 1 - t;
          put(
            u * u * u * X + 3 * u * u * t * a + 3 * u * t * t * e + t * t * t * g,
            u * u * u * Y + 3 * u * u * t * b + 3 * u * t * t * f + t * t * t * h,
          );
        }
      else {
        const r = (e * Math.PI) / 180,
          C = Math.cos(r),
          S = Math.sin(r),
          p = (C * (X - h) + S * (Y - j)) / 2,
          q = (C * (Y - j) - S * (X - h)) / 2;
        let A = Math.abs(a),
          B = Math.abs(b);
        const o = Math.hypot(p / A, q / B);
        if (o > 1) {
          A *= o;
          B *= o;
        }
        const m =
            (f === g ? -1 : 1) *
            Math.sqrt(
              Math.max(0, (A * A * B * B - A * A * q * q - B * B * p * p) / (A * A * q * q + B * B * p * p)),
            ),
          P = (m * A * q) / B,
          Q = (-m * B * p) / A,
          ox = C * P - S * Q + (X + h) / 2,
          oy = S * P + C * Q + (Y + j) / 2,
          t0 = Math.atan2((q - Q) / B, (p - P) / A);
        let dt = Math.atan2((-q - Q) / B, (-p - P) / A) - t0;
        if (g && dt < 0) dt += 2 * Math.PI;
        if (!g && dt > 0) dt -= 2 * Math.PI;
        for (let k = 1; k <= 48; k++) {
          const t = t0 + (dt * k) / 48,
            u = A * Math.cos(t),
            w = B * Math.sin(t);
          put(ox + C * u - S * w, oy + S * u + C * w);
        }
      }
      was = c;
      [hx, hy] = c === 'Q' || c === 'T' ? [a, b] : [e, f];
    }
  }
  return out;
}
export const reach = (p) => {
  let s = 0;
  return p.map((q, i) => (s += i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0));
};
export function space(p, n, L = reach(p), from = 0, to = L.at(-1)) {
  const out = [];
  for (let i = 0, k = 1; i <= n; i++) {
    const s = from + ((to - from) * i) / n;
    while (k < p.length - 1 && L[k] < s) k++;
    const a = p[k - 1],
      b = p[k] || a,
      f = L[k] > L[k - 1] ? Math.min(1, Math.max(0, (s - L[k - 1]) / (L[k] - L[k - 1]))) : 0;
    out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
  }
  return out;
}
const flats = new Map();
export function flat(d, gap = 0.5) {
  const key = d + gap;
  let out = flats.get(key);
  if (!out) {
    out = d
      .split(/(?=M)/)
      .filter((s) => s.trim())
      .map((s) => {
        const p = walk(s),
          l = reach(p);
        return space(p, Math.max(2, Math.ceil(l.at(-1) / gap)), l);
      });
    flats.set(key, out);
  }
  return out;
}
// A line drawn by hand: slow drift plus a little shake, never quite the same twice.
export const shake = (pts, amp, seed) => {
  const r = seeded(seed * 7919 + pts.length),
    a = r() * 9,
    b = r() * 9,
    f = 0.35 + r() * 0.2;
  return pts.map(([x, y], i) => [
    x + amp * (Math.sin(i * f + a) + 0.5 * Math.sin(i * 1.3 + b)),
    y + amp * (Math.cos(i * f * 0.9 + b) + 0.5 * Math.sin(i * 1.1 + a)),
  ]);
};
export function makeFont(half, lean) {
  const U = 60,
    r = seeded(5),
    chars = [' ', ...Object.keys(GL).filter((c) => c !== ' ')].sort(
      (a, b) => a.charCodeAt(0) - b.charCodeAt(0),
    ),
    W2 = (n) => [(n >> 8) & 255, n & 255],
    W4 = (n) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255],
    glyphs = [{ w: 500, d: [] }];
  let maxP = 0,
    maxC = 0;
  for (const c of chars) {
    const [w, d] = GL[c],
      loops = [],
      amp = 0.13,
      tip = (r() - 0.5) * 0.09,
      lift = (r() - 0.5) * 0.5;
    for (const pts of flat(d || 'M0 0', 0.7)) {
      if (!d) break;
      const q = shake(pts, amp, c.charCodeAt(0) * 3 + loops.length),
        L = [],
        R = [],
        n = q.length;
      for (let i = 0; i < n; i++) {
        const a = q[Math.max(0, i - 1)],
          b = q[Math.min(n - 1, i + 1)],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
          nx = -(b[1] - a[1]) / l,
          ny = (b[0] - a[0]) / l,
          h = half * (0.92 + 0.12 * Math.sin(i * 0.7 + c.charCodeAt(0)));
        L.push([q[i][0] + nx * h, q[i][1] + ny * h]);
        R.push([q[i][0] - nx * h, q[i][1] - ny * h]);
      }
      const cap = (p, from, sign) =>
          [1, 2, 3].map((k) => {
            const t = from + (sign * k * Math.PI) / 4;
            return [p[0] + Math.cos(t) * half, p[1] + Math.sin(t) * half];
          }),
        an = (p, o) => Math.atan2(p[1] - o[1], p[0] - o[0]);
      loops.push([
        ...L,
        ...cap(q[n - 1], an(L[n - 1], q[n - 1]), -1),
        ...R.reverse(),
        ...cap(q[0], an(R[n - 1], q[0]), -1),
      ]);
    }
    const cs = loops.map((l) =>
        l.map(([x, y]) => [
          Math.round((x + 1.1 + (10 - y) * (lean + tip)) * U),
          Math.round((10 - y + lift + (x - w / 2) * tip * 0.5) * U),
        ]),
      ),
      all = cs.flat();
    maxP = Math.max(maxP, all.length);
    maxC = Math.max(maxC, cs.length);
    let data = [];
    if (all.length) {
      const xs = all.map((p) => p[0]),
        ys = all.map((p) => p[1]);
      data = [
        ...W2(cs.length),
        ...W2(Math.min(...xs)),
        ...W2(Math.min(...ys)),
        ...W2(Math.max(...xs)),
        ...W2(Math.max(...ys)),
      ];
      let e = -1;
      for (const l of cs) data.push(...W2((e += l.length)));
      data.push(0, 0, ...all.map(() => 1));
      for (const k of [0, 1]) {
        let old = 0;
        for (const p of all) {
          data.push(...W2(p[k] - old));
          old = p[k];
        }
      }
      while (data.length % 4) data.push(0);
    }
    glyphs.push({ w: Math.round((w + 2.25) * U), d: data });
  }
  const n = glyphs.length,
    loca = [0];
  for (const q of glyphs) loca.push(loca[loca.length - 1] + q.d.length);
  const seg = chars.length + 1,
    pow = 2 ** Math.floor(Math.log2(seg)),
    codes = chars.map((c) => c.charCodeAt(0));
  const sub = [
      ...W2(4),
      ...W2(16 + seg * 8),
      0,
      0,
      ...W2(seg * 2),
      ...W2(pow * 2),
      ...W2(Math.log2(pow)),
      ...W2((seg - pow) * 2),
      ...codes.flatMap(W2),
      255,
      255,
      0,
      0,
      ...codes.flatMap(W2),
      255,
      255,
      ...codes.flatMap((c, i) => W2(i + 1 - c)),
      0,
      1,
      ...Array(seg * 2).fill(0),
    ],
    bold = half > 0.6,
    nm = [...'Hand'].flatMap((c) => W2(c.charCodeAt(0)));
  const T = {
    'OS/2': [
      ...W2(4),
      ...W2(480),
      ...W2(bold ? 700 : 400),
      ...W2(5),
      0,
      0,
      ...[650, 600, 0, 75, 650, 600, 0, 350, 50, 250].flatMap(W2),
      0,
      0,
      ...Array(10).fill(0),
      ...Array(16).fill(0),
      32,
      32,
      32,
      32,
      ...W2(bold ? 32 : 64),
      ...W2(32),
      ...W2(8230),
      ...W2(780),
      ...W2(65536 - 260),
      0,
      0,
      ...W2(860),
      ...W2(300),
      ...Array(8).fill(0),
      ...W2(420),
      ...W2(600),
      0,
      0,
      ...W2(32),
      ...W2(1),
    ],
    cmap: [0, 0, ...W2(1), ...W2(3), ...W2(1), ...W4(12), ...sub],
    glyf: glyphs.flatMap((q) => q.d),
    head: [
      ...W4(65536),
      ...W4(65536),
      0,
      0,
      0,
      0,
      ...W4(0x5f0f3cf5),
      ...W2(3),
      ...W2(1000),
      ...Array(16).fill(0),
      ...W2(65536 - 100),
      ...W2(65536 - 300),
      ...W2(1000),
      ...W2(900),
      ...W2(bold ? 1 : 0),
      ...W2(8),
      ...W2(2),
      ...W2(1),
      0,
      0,
    ],
    hhea: [
      ...W4(65536),
      ...W2(860),
      ...W2(65536 - 300),
      0,
      0,
      ...W2(1000),
      ...W2(65536 - 50),
      ...W2(65536 - 50),
      ...W2(1000),
      ...W2(1),
      ...Array(14).fill(0),
      ...W2(n),
    ],
    hmtx: glyphs.flatMap((q) => [...W2(q.w), 0, 0]),
    loca: loca.flatMap(W4),
    maxp: [...W4(65536), ...W2(n), ...W2(maxP), ...W2(maxC), 0, 0, 0, 0, ...W2(1), ...Array(16).fill(0)],
    name: [
      0,
      0,
      ...W2(4),
      ...W2(54),
      ...[1, 2, 4, 6].flatMap((id) => [...W2(3), ...W2(1), ...W2(1033), ...W2(id), ...W2(nm.length), 0, 0]),
      ...nm,
    ],
    post: [...W4(196608), ...Array(28).fill(0)],
  };
  const tags = Object.keys(T).sort(),
    out = [],
    p2 = 2 ** Math.floor(Math.log2(tags.length));
  let off = 12 + tags.length * 16;
  const sum = (d) => {
    let t = 0;
    for (let i = 0; i < d.length; i += 4)
      t =
        (t + (((d[i] << 24) | ((d[i + 1] || 0) << 16) | ((d[i + 2] || 0) << 8) | (d[i + 3] || 0)) >>> 0)) >>>
        0;
    return t;
  };
  out.push(
    ...W4(65536),
    ...W2(tags.length),
    ...W2(p2 * 16),
    ...W2(Math.log2(p2)),
    ...W2((tags.length - p2) * 16),
  );
  for (const t of tags) {
    const d = T[t];
    out.push(...[...t].map((c) => c.charCodeAt(0)), ...W4(sum(d)), ...W4(off), ...W4(d.length));
    off += (d.length + 3) & ~3;
  }
  const buf = new Uint8Array(off);
  buf.set(out);
  let o = out.length;
  for (const t of tags) {
    buf.set(T[t], o);
    o += (T[t].length + 3) & ~3;
  }
  return buf.buffer;
}
