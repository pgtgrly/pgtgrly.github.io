// The drawing of this design's own typeface. makeFont() builds a TrueType file from it; the finished files are in assets/site/type/. Not part of the page.
// The city's lettering: a broad chisel held at a slant, cut wider where a stroke ends. It is a real font, put together while the page loads.
const TAU = Math.PI * 2;
const O = 'M6.8 6.6A3.4 3.4 0 1 1 0 6.6A3.4 3.4 0 1 1 6.8 6.6',
  OO = 'M9.4 5A4.7 5 0 1 1 0 5A4.7 5 0 1 1 9.4 5';
export const GL = {
  a: [6.8, O + 'M6.8 3.2V10'],
  b: [6.8, 'M0 0V10' + O],
  c: [5.8, 'M5.8 4.2A3.4 3.4 0 1 0 5.8 9'],
  d: [6.8, O + 'M6.8 0V10'],
  e: [
    6.6,
    'M.2 7L6.5 5.7C6 4 4.8 3.2 3.4 3.2A3.4 3.4 0 0 0 0 6.7C0 8.7 1.5 10.1 3.6 10.1C4.8 10.1 5.8 9.6 6.5 8.7',
  ],
  f: [4.2, 'M4.6 .6A2.4 2.4 0 0 0 1.4 2.8V10M-.4 3.6H4'],
  g: [6.8, O + 'M6.8 3.2V10.4A3.2 3.2 0 0 1 .9 12'],
  h: [6, 'M0 -.2V10M0 6.6C.9 4.4 2.2 3.3 3.5 3.3C5.2 3.3 6 4.6 6 6.6V10'],
  i: [0, 'M0 3.4V10M0 .2V.9'],
  j: [1.6, 'M1.6 3.4V11A2 2 0 0 1 -.6 12.6M1.6 .2V.9'],
  k: [5.8, 'M0 0V10M5.2 3.2L.4 7.2L5.8 10'],
  l: [0, 'M0 0V10'],
  m: [
    10.6,
    'M0 3.2V10M0 6.6C.8 4.4 1.9 3.3 3 3.3C4.6 3.3 5.3 4.6 5.3 6.6V10M5.3 6.6C6.1 4.4 7.2 3.3 8.3 3.3C9.9 3.3 10.6 4.6 10.6 6.6V10',
  ],
  n: [6, 'M0 3.2V10M0 6.6C.9 4.4 2.2 3.3 3.5 3.3C5.2 3.3 6 4.6 6 6.6V10'],
  o: [6.8, O],
  p: [6.8, 'M0 3.2V13.4' + O],
  q: [6.8, O + 'M6.8 3.2V13.4'],
  r: [3.9, 'M0 3.2V10M0 6.6C.8 4.6 2 3.5 4 3.6'],
  s: [5.2, 'M5 4.3C4 2.8 .4 2.8 .4 5C.4 7.2 5.2 6 5.2 8.2C5.2 10.5 1 10.5 0 8.8'],
  t: [4.2, 'M1.6 .8V8A2 2 0 0 0 4.4 9.6M-.4 3.5H4'],
  u: [6, 'M0 3.2V6.8C0 8.8 .8 10 2.5 10C3.8 10 5.1 8.9 6 6.8M6 3.2V10'],
  v: [6.6, 'M0 3.2L3.3 10L6.6 3.2'],
  w: [10.4, 'M0 3.2L2.6 10L5.2 4L7.8 10L10.4 3.2'],
  x: [6, 'M0 3.2L6 10M6 3.2L0 10'],
  y: [6.6, 'M0 3.2L3.3 10M6.6 3.2L2.2 13'],
  z: [5.4, 'M0 3.2H5.4L0 10H5.6'],
  A: [8, 'M0 10L4 0L8 10M1.4 6.8H6.6'],
  B: [6.1, 'M0 0V10H3.4A2.7 2.7 0 0 0 3.4 4.6H0M0 0H3A2.3 2.3 0 0 1 3 4.6'],
  C: [8.2, 'M8.2 1.6A4.8 5 0 1 0 8.2 8.4'],
  D: [7.6, 'M0 0V10H2.6A5 5 0 0 0 2.6 0H0'],
  E: [5.6, 'M5.6 0H0V10H5.6M0 4.8H4.6'],
  F: [5.4, 'M5.4 0H0V10M0 4.8H4.4'],
  G: [9.2, 'M8.4 1.6A4.8 5 0 1 0 9.2 5.6H5.6M9.2 5.6V10'],
  H: [7, 'M0 0V10M7 0V10M0 4.8H7'],
  I: [0, 'M0 0V10'],
  J: [4.4, 'M4.4 0V7.2A2.6 2.6 0 0 1 -.2 8.6'],
  K: [6.8, 'M0 0V10M6.4 0L.4 5.4L6.8 10'],
  L: [5.2, 'M0 0V10H5.2'],
  M: [9.2, 'M0 10V0L4.6 7L9.2 0V10'],
  N: [7.2, 'M0 10V0L7.2 10V0'],
  O: [9.4, OO],
  P: [6.3, 'M0 10V0H3.2A3 3 0 0 1 3.2 6H0'],
  Q: [9.4, OO + 'M6 6.8L9.2 10.6'],
  R: [6.6, 'M0 10V0H3.2A2.9 2.9 0 0 1 3.2 5.8H0M3 5.8L6.6 10'],
  S: [6.4, 'M6 1.6C4.8 -.4 .5 -.5 .5 2.5C.5 5.6 6.4 4.4 6.4 7.5C6.4 10.7 1 10.7 0 8.3'],
  T: [7.6, 'M0 0H7.6M3.8 0V10'],
  U: [7, 'M0 0V6.6A3.5 3.5 0 0 0 7 6.6V0'],
  V: [7.8, 'M0 0L3.9 10L7.8 0'],
  W: [12, 'M0 0L3 10L6 1.8L9 10L12 0'],
  X: [6.8, 'M0 0L6.8 10M6.8 0L0 10'],
  Y: [7.4, 'M0 0L3.7 5V10M7.4 0L3.7 5'],
  Z: [6.8, 'M0 0H6.6L0 10H6.8'],
  0: [6.4, 'M6.4 5A3.2 5 0 1 1 0 5A3.2 5 0 1 1 6.4 5'],
  1: [2.4, 'M0 1.8L2.4 0V10'],
  2: [6.2, 'M.2 2.4C.6 -.8 6 -.8 6 2.7C6 5 2.6 7 0 10H6.2'],
  3: [
    6.1,
    'M.3 1.4C2 -.8 5.6 -.2 5.6 2.4C5.6 4.6 3.6 4.8 2.4 4.8C4 4.8 6.1 5.2 6.1 7.3C6.1 10.6 1.4 10.8 0 8.6',
  ],
  4: [6.6, 'M4.8 10V0L0 7H6.6'],
  5: [6.2, 'M5.6 0H1L.6 4.4C2.4 3.2 6.2 3.6 6.2 6.8C6.2 10.4 1.4 10.8 0 8.6'],
  6: [6.3, 'M5 .2C1.6 1.2 .1 4 .1 6.9A3.1 3.1 0 1 0 .3 5.8'],
  7: [6, 'M0 0H6L2 10'],
  8: [6, 'M3 4.6A2.4 2.3 0 1 1 3.1 4.6A2.9 2.7 0 1 1 3 4.6'],
  9: [6.3, 'M1.3 9.8C4.7 8.8 6.2 6 6.2 3.1A3.1 3.1 0 1 0 6 4.2'],
  '.': [0, 'M0 9.4V10'],
  ',': [0.5, 'M.5 9.4L0 11.6'],
  ':': [0, 'M0 3.7V4.7M0 9V10'],
  '!': [0, 'M0 0V6.4M0 9.4V10'],
  '?': [5, 'M0 2.2C.4 -.8 5 -.7 5 2.4C5 4.4 2.5 4.6 2.5 6.6M2.5 9.4V10'],
  '-': [3, 'M0 6.4H3'],
  '–': [5, 'M0 6.4H5'],
  '’': [0.3, 'M.3 0L0 2.4'],
  '‘': [0.3, 'M0 0L.3 2.4'],
  '“': [2.4, 'M0 0L.3 2.4M2.1 0L2.4 2.4'],
  '”': [2.4, 'M.3 0L0 2.4M2.4 0L2.1 2.4'],
  "'": [0, 'M0 0V2.4'],
  '&': [
    7.6,
    'M7.6 10L1.8 3.2C.4 1 2 -.2 3.2 -.2C4.8 -.2 5.6 2 3.8 3.4L1.8 4.9C-1.4 7.4 .6 10 3 10C5.4 10 7 8 7.2 5.6',
  ],
  '+': [5, 'M0 6H5M2.5 3.5V8.5'],
  '/': [4, 'M4 -.6L0 11'],
  '(': [2, 'M2 -.6C-.6 2.6 -.6 7.6 2 11'],
  ')': [2, 'M0 -.6C2.6 2.6 2.6 7.6 0 11'],
  'é': [6.8, 'M.1 6.6H6.8A3.4 3.4 0 1 0 5.6 9.2M3 1.8L5 -.4'],
  ' ': [1.8, ''],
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
const reach = (p) => {
  let s = 0;
  return p.map((q, i) => (s += i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0));
};
function space(p, n, L = reach(p), from = 0, to = L.at(-1)) {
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
const runs = new Map(),
  shapes = new Map();
function strokes(d) {
  // split a path wherever it turns a corner, so corners stay square
  if (runs.has(d)) return runs.get(d);
  const out = [];
  for (const sub of d.split(/(?=M)/)) {
    if (!sub) continue;
    const cmd = sub.match(/[MLHVAQC][^MLHVAQC]*/g);
    let head = cmd[0],
      from = 0,
      now = null;
    const parts = [];
    for (let k = 1; k < cmd.length; k++) {
      const whole = head + cmd[k],
        line = walk(whole),
        far = reach(line),
        to = far.at(-1);
      if (to - from < 0.01) {
        head = whole;
        continue;
      }
      const straight = /[LHV]/.test(cmd[k][0]),
        n = Math.max(1, Math.ceil((to - from) / (straight ? 1.2 : 0.45))),
        pts = space(line, n, far, from, to);
      const a = now && now[now.length - 1],
        turn = now
          ? Math.abs(
              Math.atan2(
                Math.sin(ang(pts[0], pts[1]) - ang(now[now.length - 2], a)),
                Math.cos(ang(pts[0], pts[1]) - ang(now[now.length - 2], a)),
              ),
            )
          : 9;
      if (turn < 0.5) now.push(...pts.slice(1));
      else {
        now = pts;
        parts.push(now);
      }
      head = whole;
      from = to;
    }
    const first = parts[0][0],
      end = parts[parts.length - 1],
      z = end[end.length - 1],
      loop = Math.hypot(first[0] - z[0], first[1] - z[1]) < 0.05;
    parts.forEach((p, i) =>
      out.push({
        p,
        a: !loop && i === 0,
        b: !loop && i === parts.length - 1,
        ring: loop && parts.length === 1,
        corner: i > 0 || (loop && parts.length > 1),
      }),
    );
  }
  runs.set(d, out);
  return out;
}
const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
export function shape(ch, half, thin, flare) {
  // the outline of one letter, as polygons
  const key = ch + half + thin + flare;
  if (shapes.has(key)) return shapes.get(key);
  const out = [];
  for (const { p, a, b, ring, corner } of strokes(GL[ch][1])) {
    const n = p.length;
    let L = 0;
    const at = p.map((q, i) => (i ? (L += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1])) : 0)),
      l = [],
      r = [];
    for (let i = 0; i < n; i++) {
      const q = p[Math.max(0, i - 1)],
        w = p[Math.min(n - 1, i + 1)];
      let t = ang(q, w);
      if (ring && (i === 0 || i === n - 1)) t = ang(p[n - 2], p[1]);
      const lie = Math.cos(t + 0.42);
      let h = half * (1 - thin * lie * lie);
      const short = L < 1.4;
      if (!short)
        h +=
          half *
          flare *
          ((a ? Math.exp(-((at[i] / 1.0) ** 2)) : 0) + (b ? Math.exp(-(((L - at[i]) / 1.0) ** 2)) : 0));
      l.push([p[i][0] - Math.sin(t) * h, p[i][1] + Math.cos(t) * h]);
      r.push([p[i][0] + Math.sin(t) * h, p[i][1] - Math.cos(t) * h]);
    }
    out.push([...l, ...r.reverse()]);
    if (corner) {
      const c = p[0],
        h = half * 0.96,
        sq = Math.abs(Math.sin(2 * ang(p[0], p[1]))) < 0.05;
      out.push(
        sq
          ? [
              [c[0] - h, c[1] - h * (1 - thin)],
              [c[0] + h, c[1] - h * (1 - thin)],
              [c[0] + h, c[1] + h * (1 - thin)],
              [c[0] - h, c[1] + h * (1 - thin)],
            ]
          : Array.from({ length: 12 }, (_, i) => [
              c[0] + Math.cos((i / 12) * TAU) * h,
              c[1] + Math.sin((i / 12) * TAU) * h,
            ]),
      );
    }
  }
  for (const s of out) {
    let area = 0;
    for (let i = 0; i < s.length; i++) {
      const [x, y] = s[i],
        [u, v] = s[(i + 1) % s.length];
      area += x * v - u * y;
    }
    if (area < 0) s.reverse();
  }
  shapes.set(key, out);
  return out;
}
const POST_R = 'adghijlmnquGHIJMNU1',
  POST_L = 'bhiklmnprBDEFHIKLMNPR';
export const step = (s, i, half) =>
    s[i] === ' ' || s[i + 1] === ' '
      ? half * 2.35
      : half * 2.02 + 0.75 + (POST_R.includes(s[i]) ? 0.75 : 0) + (POST_L.includes(s[i + 1]) ? 0.75 : 0),
  span = (s, half) =>
    [...s].reduce((n, q, i) => n + (GL[q] || GL[' '])[0] + (i < s.length - 1 ? step(s, i, half) : 0), 0);

/* ---------- the same letters as a font, built in memory, for all the ordinary text ---------- */
export function makeFont(half, weight) {
  const U = 60,
    chars = [' ', ...Object.keys(GL).filter((c) => c !== ' ')].sort(
      (a, b) => a.charCodeAt(0) - b.charCodeAt(0),
    ),
    W2 = (n) => [(n >> 8) & 255, n & 255],
    W4 = (n) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255],
    glyphs = [{ w: 400, d: [] }];
  let maxP = 0,
    maxC = 0;
  const side = half + 0.62;
  for (const c of chars) {
    const cs =
        c === ' '
          ? []
          : shape(c, half, 0.52, 0.62).map((l) =>
              l.map(([x, y]) => [Math.round((x + side) * U), Math.round((10 - y) * U)]),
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
    glyphs.push({
      w: Math.round(
        (GL[c][0] + side * 2 - ({ T: 1.5, L: 0.8, P: 0.5, V: 0.7, Y: 1, F: 0.6, r: 0.45, f: 0.3 }[c] || 0)) *
          U,
      ),
      d: data,
    });
  }
  const n = glyphs.length,
    loca = [0];
  for (const q of glyphs) loca.push(loca[loca.length - 1] + q.d.length);
  const seg = chars.length + 1,
    pow = 2 ** Math.floor(Math.log2(seg)),
    codes = chars.map((c) => c.charCodeAt(0)),
    sub = [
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
    bold = weight > 600,
    nm = [...'Lapidary'].flatMap((c) => W2(c.charCodeAt(0)));
  const T = {
    'OS/2': [
      ...W2(4),
      ...W2(480),
      ...W2(weight),
      ...W2(5),
      0,
      0,
      ...[650, 600, 0, 75, 650, 600, 0, 350, 50, 250].flatMap(W2),
      0,
      0,
      ...Array(26).fill(0),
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
      ...W2(65436),
      ...W2(65236),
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
      ...W2(65236),
      0,
      0,
      ...W2(1000),
      ...W2(65486),
      ...W2(65486),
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
    p2 = 2 ** Math.floor(Math.log2(tags.length)),
    sum = (d) => {
      let t = 0;
      for (let i = 0; i < d.length; i += 4)
        t =
          (t +
            (((d[i] << 24) | ((d[i + 1] || 0) << 16) | ((d[i + 2] || 0) << 8) | (d[i + 3] || 0)) >>> 0)) >>>
          0;
      return t;
    },
    out = [
      ...W4(65536),
      ...W2(tags.length),
      ...W2(p2 * 16),
      ...W2(Math.log2(p2)),
      ...W2((tags.length - p2) * 16),
    ];
  let off = 12 + tags.length * 16;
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
export const fonts = Promise.all(
  [
    [0.6, 400],
    [0.86, 700],
  ].map(([h, w]) => {
    try {
      const f = new FontFace('Lapidary', makeFont(h, w), { weight: String(w) });
      document.fonts.add(f);
      return f.load();
    } catch (e) {
      return null;
    }
  }),
);
/* the big letters: the edge of a letter, "grow" units fatter than it was drawn, as closed loops. Outer edges run one way and holes the other. y goes up, capitals are 10 tall */
const traced = new Map();
export const edges = (ch, o = {}) => {
  const k = ch + JSON.stringify(o);
  if (!traced.has(k)) traced.set(k, trace(ch, o));
  return traced.get(k);
}; // each letter is only traced once
function trace(ch, { half = 0.92, thin = 0.46, flare = 0.62, grow = 0, k = 40 } = {}) {
  const [wide] = GL[ch],
    pad = 3,
    W = Math.ceil((wide + pad * 2) * k),
    H = Math.ceil((10 + pad * 2) * k),
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = x.strokeStyle = '#fff';
  x.scale(k, k);
  x.translate(pad, pad);
  x.lineJoin = 'miter';
  x.miterLimit = 3;
  x.lineWidth = Math.abs(grow) * 2;
  const run = (f) => {
    for (const l of shape(ch, half, thin, flare)) {
      x.beginPath();
      l.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p));
      x.closePath();
      f();
    }
  };
  run(() => x.fill());
  if (grow > 0) run(() => x.stroke());
  const d = x.getImageData(0, 0, W, H).data,
    v = (i, j) => 0.5 - d[(i + j * W) * 4 + 3] / 255,
    next = new Map(),
    pt = new Map(),
    E = (i, j, h) => {
      const q = (i + j * W) * 2 + h;
      if (!pt.has(q)) {
        const a = v(i, j),
          b = h ? v(i, j + 1) : v(i + 1, j),
          t = a / (a - b);
        pt.set(q, [(i + (h ? 0 : t) + 0.5) / k - pad, 10 - ((j + (h ? t : 0) + 0.5) / k - pad)]);
      }
      return q;
    };
  for (let j = 0; j < H - 1; j++)
    for (let i = 0; i < W - 1; i++) {
      const m =
        (v(i, j) < 0 ? 1 : 0) |
        (v(i + 1, j) < 0 ? 2 : 0) |
        (v(i + 1, j + 1) < 0 ? 4 : 0) |
        (v(i, j + 1) < 0 ? 8 : 0);
      if (!m || m === 15) continue;
      const T = () => E(i, j, 0),
        R = () => E(i + 1, j, 1),
        B = () => E(i, j + 1, 0),
        L = () => E(i, j, 1),
        go = (a, b) => next.set(a, b);
      ({
        1: () => go(T(), L()),
        2: () => go(R(), T()),
        3: () => go(R(), L()),
        4: () => go(B(), R()),
        5: () => {
          go(T(), R());
          go(B(), L());
        },
        6: () => go(B(), T()),
        7: () => go(B(), L()),
        8: () => go(L(), B()),
        9: () => go(T(), B()),
        10: () => {
          go(L(), T());
          go(R(), B());
        },
        11: () => go(R(), B()),
        12: () => go(L(), R()),
        13: () => go(T(), R()),
        14: () => go(L(), T()),
      })[m]();
    }
  const loops = [];
  while (next.size) {
    const [s] = next.keys(),
      p = [];
    let q = s;
    while (next.has(q)) {
      p.push(pt.get(q));
      const n = next.get(q);
      next.delete(q);
      q = n;
    }
    if (p.length > 8) loops.push(thinned(p, 0.022));
  }
  const area = (p) =>
    p.reduce((s, a, i) => {
      const b = p[(i + 1) % p.length];
      return s + a[0] * b[1] - b[0] * a[1];
    }, 0) / 2;
  const sized = loops.map((p) => [area(p), p]);
  return {
    wide,
    outer: sized.filter((q) => q[0] < 0).map((q) => [...q[1]].reverse()),
    holes: sized.filter((q) => q[0] > 0).map((q) => q[1]),
  };
}
function thinned(p, e) {
  const n = p.length,
    keep = new Uint8Array(n),
    go = (a, b) => {
      let m = 0,
        k = -1;
      const [ax, ay] = p[a],
        [bx, by] = p[b % n],
        l = Math.hypot(bx - ax, by - ay) || 1e-9;
      for (let i = a + 1; i < b; i++) {
        const d = Math.abs((p[i][0] - ax) * (by - ay) - (p[i][1] - ay) * (bx - ax)) / l;
        if (d > m) {
          m = d;
          k = i;
        }
      }
      if (m > e) {
        keep[k] = 1;
        go(a, k);
        go(k, b);
      }
    };
  keep[0] = keep[n >> 1] = 1;
  go(0, n >> 1);
  go(n >> 1, n);
  return p.filter((_, i) => keep[i]);
}
