/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The drawing of this design's own typeface. makeFont() builds a TrueType file from it; the finished files are in assets/site/type/. Not part of the page.
// Turns the brush alphabet into a TrueType font, in memory. Each stroke becomes an outline whose width follows the pressure of the hand and the slant of the brush.
import { FONT, trace, rng } from '../assets/site/brush.js';
const W2 = (n) => [(n >> 8) & 255, n & 255],
  W4 = (n) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255],
  NIB = 0.75;

export function makeFont(name, { weight = 400, width = 6.2, wander = 1 } = {}) {
  const U = 10,
    R = rng(weight + 3),
    chars = [' ', ...Object.keys(FONT)]
      .filter((c, i, a) => c.length === 1 && a.indexOf(c) === i)
      .sort((a, b) => a.charCodeAt(0) - b.charCodeAt(0)),
    glyphs = [{ w: 500, d: [] }];
  let maxP = 0,
    maxC = 0;
  for (const c of chars) {
    if (c === ' ') {
      glyphs.push({ w: 270, d: [] });
      continue;
    }
    const f = FONT[c],
      loops = [];
    for (const s of f.strokes) {
      const jx = (R() - 0.5) * wander,
        jy = (R() - 0.5) * wander,
        q = trace(
          s.map(([x, y, p]) => [x + jx + y * 0.06, y + jy, p]),
          2.6,
        ),
        n = q.length,
        L = [],
        Rr = [],
        half = (i) => {
          const a = q[Math.max(0, i - 1)],
            b = q[Math.min(n - 1, i + 1)],
            th = Math.atan2(b[1] - a[1], b[0] - a[0]);
          return [
            width * (0.2 + 0.8 * Math.min(1.05, q[i][2] / 10)) * (0.8 + 0.28 * Math.abs(Math.sin(th - NIB))),
            th,
          ];
        };
      for (let i = 0; i < n; i++) {
        const [h, th] = half(i),
          nx = -Math.sin(th),
          ny = Math.cos(th);
        L.push([q[i][0] + nx * h, q[i][1] + ny * h]);
        Rr.push([q[i][0] - nx * h, q[i][1] - ny * h]);
      }
      const cap = (i, dir) => {
        const [h, th] = half(i),
          a0 = th + (dir > 0 ? Math.PI / 2 : -Math.PI / 2);
        return [1, 2, 3].map((k) => {
          const a = a0 - (k * Math.PI) / 4,
            m = k === 2 ? 1.05 : 1;
          return [q[i][0] + Math.cos(a) * h * m, q[i][1] + Math.sin(a) * h * m];
        });
      };
      loops.push([...L, ...cap(n - 1, 1), ...Rr.reverse(), ...cap(0, -1)]);
    }
    const cs = loops.map((l) => l.map(([x, y]) => [Math.round((x + 3) * U), Math.round(y * U)])),
      all = cs.flat();
    maxP = Math.max(maxP, all.length);
    maxC = Math.max(maxC, cs.length);
    const xs = all.map((p) => p[0]),
      ys = all.map((p) => p[1]),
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
    glyphs.push({ w: Math.round((f.adv + 5.5) * U), l: Math.min(...xs), d: data });
  }
  const n = glyphs.length,
    loca = [0];
  for (const q of glyphs) loca.push(loca[loca.length - 1] + q.d.length);
  const seg = chars.length + 1,
    pow = 2 ** Math.floor(Math.log2(seg)),
    codes = chars.map((c) => c.charCodeAt(0)),
    nm = [...name].flatMap((c) => W2(c.charCodeAt(0))),
    bold = weight > 550;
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
  ];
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
      ...Array(10).fill(0),
      ...Array(16).fill(0),
      32,
      32,
      32,
      32,
      ...W2(bold ? 32 : 64),
      ...W2(32),
      ...W2(8230),
      ...W2(860),
      ...W2(65536 - 300),
      0,
      0,
      ...W2(900),
      ...W2(320),
      ...Array(8).fill(0),
      ...W2(500),
      ...W2(750),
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
      ...W2(900),
      ...W2(65536 - 320),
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
    hmtx: glyphs.flatMap((q) => [...W2(q.w), ...W2((q.l || 0) & 65535)]),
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
