/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The drawing of this design's own typeface. makeFont() builds a TrueType file from it; the finished files are in assets/site/type/. Not part of the page.
// The lettering. There is no font file: the letters are written as pen strokes here, given the thickness of a slanted nib and a slightly unsteady hand,
// and put together as a real font while the page loads. Small letters are small capitals, as letterers do; a big I has its bars, a small one does not.
import { GLYPH } from './kit/strokes.js';
import { noise } from './kit/shape.js';

const arc = (x, y, rx, ry, a, b, n = 12) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = ((a + ((b - a) * i) / n) * Math.PI) / 180;
    return [x + rx * Math.cos(t), y + ry * Math.sin(t)];
  });
const MORE = {
  I: [
    0.42,
    [
      [
        [0.21, 0],
        [0.21, 1],
      ],
      [
        [0.02, 1],
        [0.4, 1],
      ],
      [
        [0.02, 0],
        [0.4, 0],
      ],
    ],
  ],
  ',': [
    0.1,
    [
      [
        [0.08, 0.06],
        [0.05, -0.06],
        [-0.01, -0.15],
      ],
    ],
  ],
  ';': [
    0.1,
    [
      [
        [0.08, 0.06],
        [0.05, -0.06],
        [-0.01, -0.15],
      ],
      [
        [0.07, 0.56],
        [0.08, 0.56],
      ],
    ],
  ],
  '?': [
    0.5,
    [
      [...arc(0.24, 0.76, 0.24, 0.24, 160, -50, 14), [0.24, 0.42], [0.24, 0.3]],
      [
        [0.24, 0.02],
        [0.25, 0.02],
      ],
    ],
  ],
  '(': [0.22, [arc(0.36, 0.46, 0.34, 0.62, 122, 238, 12)]],
  ')': [0.22, [arc(-0.14, 0.46, 0.34, 0.62, 58, -58, 12)]],
  '’': [
    0.1,
    [
      [
        [0.08, 1.02],
        [0.07, 0.9],
        [0.0, 0.76],
      ],
    ],
  ],
  '‘': [
    0.1,
    [
      [
        [0.08, 1.02],
        [0.01, 0.9],
        [0.02, 0.78],
      ],
    ],
  ],
  '“': [
    0.28,
    [
      [
        [0.08, 1.02],
        [0.01, 0.9],
        [0.02, 0.78],
      ],
      [
        [0.26, 1.02],
        [0.19, 0.9],
        [0.2, 0.78],
      ],
    ],
  ],
  '”': [
    0.28,
    [
      [
        [0.08, 1.02],
        [0.07, 0.9],
        [0.0, 0.76],
      ],
      [
        [0.26, 1.02],
        [0.25, 0.9],
        [0.18, 0.76],
      ],
    ],
  ],
  '"': [
    0.2,
    [
      [
        [0.02, 1],
        [0.03, 0.76],
      ],
      [
        [0.18, 1],
        [0.17, 0.76],
      ],
    ],
  ],
  '_': [
    0.5,
    [
      [
        [0, -0.12],
        [0.5, -0.12],
      ],
    ],
  ],
  '=': [
    0.44,
    [
      [
        [0, 0.6],
        [0.44, 0.6],
      ],
      [
        [0, 0.32],
        [0.44, 0.32],
      ],
    ],
  ],
  '#': [
    0.6,
    [
      [
        [0.2, 0],
        [0.28, 1],
      ],
      [
        [0.42, 0],
        [0.5, 1],
      ],
      [
        [0.04, 0.66],
        [0.62, 0.66],
      ],
      [
        [0, 0.34],
        [0.58, 0.34],
      ],
    ],
  ],
  '*': [
    0.4,
    [
      [
        [0.2, 0.5],
        [0.2, 0.98],
      ],
      [
        [0, 0.62],
        [0.4, 0.86],
      ],
      [
        [0.4, 0.62],
        [0, 0.86],
      ],
    ],
  ],
  '%': [
    0.74,
    [
      [
        [0.12, 0],
        [0.62, 1],
      ],
      arc(0.14, 0.8, 0.13, 0.17, 0, 360, 14),
      arc(0.6, 0.2, 0.13, 0.17, 0, 360, 14),
    ],
  ],
  '…': [
    0.6,
    [
      [
        [0.02, 0.02],
        [0.03, 0.02],
      ],
      [
        [0.28, 0.02],
        [0.29, 0.02],
      ],
      [
        [0.54, 0.02],
        [0.55, 0.02],
      ],
    ],
  ],
  '·': [
    0.1,
    [
      [
        [0.04, 0.45],
        [0.05, 0.45],
      ],
    ],
  ],
  '|': [
    0.1,
    [
      [
        [0.05, -0.1],
        [0.05, 1.1],
      ],
    ],
  ],
};
const small = (g, k = 0.8, w = 0.86) => [g[0] * w, g[1].map((s) => s.map(([x, y]) => [x * w, y * k]))],
  acute = (g, h, x) => [
    g[0],
    [
      ...g[1],
      [
        [x, h + 0.1],
        [x + 0.17, h + 0.27],
      ],
    ],
  ];
function glyphs() {
  const o = { ...GLYPH, ...MORE },
    all = {};
  for (const [c, g] of Object.entries(o)) {
    all[c] = g;
    if (/[A-Z]/.test(c)) all[c.toLowerCase()] = small(c === 'I' ? GLYPH.I : g);
  }
  all['É'] = acute(all.E, 1, 0.2);
  all['é'] = acute(all.e, 0.8, 0.16);
  all['-'] = [
    0.32,
    [
      [
        [0, 0.42],
        [0.32, 0.42],
      ],
    ],
  ];
  return all;
}

function loops(strokes, R, seed) {
  // round the edge of a pen line with an oval nib
  const co = Math.cos(0.62),
    si = Math.sin(0.62),
    FL = 1.42,
    tr = ([x, y]) => [x * co + y * si, (-x * si + y * co) * FL],
    seg = [];
  let a = 9,
    b = 9,
    c = -9,
    d = -9;
  for (const s of strokes) {
    for (const [x, y] of s) {
      a = Math.min(a, x);
      b = Math.min(b, y);
      c = Math.max(c, x);
      d = Math.max(d, y);
    }
    const t = s.map(tr);
    for (let i = 1; i < t.length; i++) {
      const dx = t[i][0] - t[i - 1][0],
        dy = t[i][1] - t[i - 1][1];
      seg.push([t[i - 1][0], t[i - 1][1], dx, dy, dx * dx + dy * dy || 1e-9]);
    }
  }
  const h = 0.03,
    m = R + h * 2;
  a -= m;
  b -= m;
  const nx = Math.ceil((c + m - a) / h) + 1,
    ny = Math.ceil((d + m - b) / h) + 1,
    g = new Float32Array(nx * ny),
    pt = {},
    next = new Map();
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      let x = a + i * h,
        y = b + j * h;
      const wx = noise(x * 2.1, y * 2.1, seed) * 0.016,
        wy = noise(x * 2.1 + 9, y * 2.1, seed) * 0.016;
      const X = (x + wx) * co + (y + wy) * si,
        Y = (-(x + wx) * si + (y + wy) * co) * FL;
      let q = 9;
      for (const [sx, sy, dx, dy, l] of seg) {
        let t = ((X - sx) * dx + (Y - sy) * dy) / l;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = X - sx - dx * t,
          ey = Y - sy - dy * t,
          r = ex * ex + ey * ey;
        if (r < q) q = r;
      }
      g[i + j * nx] = Math.sqrt(q) - R * (1 + 0.16 * noise(x * 3, y * 3, seed + 5));
    }
  const E = (i, j, v) => {
      const k = (i + j * nx) * 2 + v;
      if (!pt[k]) {
        const p = g[i + j * nx],
          q = v ? g[i + (j + 1) * nx] : g[i + 1 + j * nx],
          t = p / (p - q);
        pt[k] = [a + (i + (v ? 0 : t)) * h, b + (j + (v ? t : 0)) * h];
      }
      return k;
    },
    L = (p, q) => next.set(q, p);
  for (let j = 0; j < ny - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const k =
        (g[i + j * nx] < 0) |
        ((g[i + 1 + j * nx] < 0) << 1) |
        ((g[i + 1 + (j + 1) * nx] < 0) << 2) |
        ((g[i + (j + 1) * nx] < 0) << 3);
      if (!k || k === 15) continue;
      const B = () => E(i, j, 0),
        r = () => E(i + 1, j, 1),
        t = () => E(i, j + 1, 0),
        l = () => E(i, j, 1);
      [
        0,
        () => L(B(), l()),
        () => L(r(), B()),
        () => L(r(), l()),
        () => L(t(), r()),
        () => {
          L(B(), r());
          L(t(), l());
        },
        () => L(t(), B()),
        () => L(t(), l()),
        () => L(l(), t()),
        () => L(B(), t()),
        () => {
          L(l(), B());
          L(r(), t());
        },
        () => L(r(), t()),
        () => L(l(), r()),
        () => L(B(), r()),
        () => L(l(), B()),
      ][k]();
    }
  const out = [];
  while (next.size) {
    const [s] = next.keys(),
      p = [];
    let k = s;
    while (next.has(k)) {
      p.push(pt[k]);
      const n = next.get(k);
      next.delete(k);
      k = n;
    }
    if (p.length > 5) out.push(thin(p, 0.0035));
  }
  return out;
}

function thin(p, e) {
  const n = p.length,
    keep = new Uint8Array(n + 1),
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
    },
    h = n >> 1;
  keep[0] = keep[h] = 1;
  go(0, h);
  go(h, n);
  return p.filter((_, i) => keep[i]);
}
// a TrueType file, byte by byte
export function build(name, R, slant = 0.07, space = 0.13) {
  const G = glyphs(),
    chars = Object.keys(G).sort((a, b) => a.codePointAt() - b.codePointAt()),
    U = 1000,
    S = 700,
    list = [
      {
        w: 500,
        c: [
          [
            [60, 0],
            [60, 700],
            [440, 700],
            [440, 0],
          ],
        ],
      },
      ...chars.map((c, i) => {
        const [w, st] = G[c],
          pad = space + R * 0.5;
        return {
          w: Math.round((c === ' ' ? 0.36 : w + pad * 2 - (/[1Iil.,'’:;!]/.test(c) ? 0.03 : 0)) * S),
          c: st.length
            ? loops(st, R, i * 1.7).map((l) =>
                l.map(([x, y]) => [Math.round((x + pad + y * slant) * S), Math.round(y * S)]),
              )
            : [],
        };
      }),
    ];
  const W = () => {
      const b = [];
      return {
        b,
        u8: (v) => b.push(v & 255),
        u16: (v) => b.push((v >> 8) & 255, v & 255),
        u32: (v) => b.push(v >>> 24, (v >> 16) & 255, (v >> 8) & 255, v & 255),
      };
    },
    glyf = W(),
    loca = W(),
    hmtx = W();
  let mp = 0,
    mc = 0,
    x0 = 0,
    y0 = 0,
    x1 = 0,
    y1 = 0,
    mw = 0;
  for (const g of list) {
    loca.u32(glyf.b.length);
    const P = g.c.flat();
    let a = 0,
      b = 0,
      c = 0,
      d = 0;
    if (P.length) {
      a = Math.min(...P.map((p) => p[0]));
      b = Math.min(...P.map((p) => p[1]));
      c = Math.max(...P.map((p) => p[0]));
      d = Math.max(...P.map((p) => p[1]));
      glyf.u16(g.c.length);
      [a, b, c, d].forEach(glyf.u16);
      let e = -1;
      for (const l of g.c) glyf.u16((e += l.length));
      glyf.u16(0);
      for (const _ of P) glyf.u8(1);
      let q = 0;
      for (const p of P) {
        glyf.u16(p[0] - q);
        q = p[0];
      }
      q = 0;
      for (const p of P) {
        glyf.u16(p[1] - q);
        q = p[1];
      }
      while (glyf.b.length % 4) glyf.u8(0);
    }
    mp = Math.max(mp, P.length);
    mc = Math.max(mc, g.c.length);
    x0 = Math.min(x0, a);
    y0 = Math.min(y0, b);
    x1 = Math.max(x1, c);
    y1 = Math.max(y1, d);
    mw = Math.max(mw, g.w);
    hmtx.u16(g.w);
    hmtx.u16(a);
  }
  loca.u32(glyf.b.length);
  const n = list.length;
  const cmap = W(),
    seg = chars.map((c, i) => [c.codePointAt(), i + 1]),
    sc = seg.length + 1,
    sr = 2 * 2 ** Math.floor(Math.log2(sc));
  cmap.u16(0);
  cmap.u16(1);
  cmap.u16(3);
  cmap.u16(1);
  cmap.u32(12);
  cmap.u16(4);
  cmap.u16(16 + sc * 8);
  cmap.u16(0);
  cmap.u16(sc * 2);
  cmap.u16(sr);
  cmap.u16(Math.log2(sr / 2));
  cmap.u16(sc * 2 - sr);
  for (const s of seg) cmap.u16(s[0]);
  cmap.u16(65535);
  cmap.u16(0);
  for (const s of seg) cmap.u16(s[0]);
  cmap.u16(65535);
  for (const s of seg) cmap.u16(s[1] - s[0]);
  cmap.u16(1);
  for (let i = 0; i < sc; i++) cmap.u16(0);
  const head = W();
  head.u32(65536);
  head.u32(65536);
  head.u32(0);
  head.u32(0x5f0f3cf5);
  head.u16(3);
  head.u16(U);
  for (let i = 0; i < 4; i++) head.u32(0);
  [x0, y0, x1, y1, 0, 8, 2, 1, 0].forEach(head.u16);
  const hhea = W();
  hhea.u32(65536);
  [820, -220, 60, mw, 0, 0, x1, 1, 0, 0, 0, 0, 0, 0, 0, n].forEach(hhea.u16);
  const maxp = W();
  maxp.u32(65536);
  [n, mp, mc, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0].forEach(maxp.u16);
  const os2 = W();
  [4, 500, 400, 5, 0, 650, 600, 0, 75, 650, 600, 0, 350, 50, 300, 0].forEach(os2.u16);
  for (let i = 0; i < 10; i++) os2.u8(0);
  for (let i = 0; i < 4; i++) os2.u32(i ? 0 : 3);
  os2.u32(0x20202020);
  [64, 32, 8230, 820, -220, 60, 900, 260].forEach(os2.u16);
  os2.u32(1);
  os2.u32(0);
  [560, 700, 0, 32, 1].forEach(os2.u16);
  const post = W();
  post.u32(196608);
  post.u32(0);
  post.u16(-100);
  post.u16(50);
  for (let i = 0; i < 5; i++) post.u32(0);
  const nm = W(),
    recs = [
      [1, name],
      [2, 'Regular'],
      [3, name],
      [4, name],
      [6, name],
    ];
  let str = [];
  nm.u16(0);
  nm.u16(recs.length);
  nm.u16(6 + recs.length * 12);
  for (const [id, t] of recs) {
    [3, 1, 1033, id, t.length * 2, str.length].forEach(nm.u16);
    for (const ch of t) str.push(0, ch.charCodeAt());
  }
  nm.b.push(...str);
  const tabs = { 'OS/2': os2, cmap, glyf, head, hhea, hmtx, loca, maxp, name: nm, post },
    K = Object.keys(tabs),
    f = W(),
    e = Math.floor(Math.log2(K.length));
  f.u32(65536);
  f.u16(K.length);
  f.u16(16 * 2 ** e);
  f.u16(e);
  f.u16(K.length * 16 - 16 * 2 ** e);
  let off = 12 + K.length * 16;
  for (const k of K) {
    const b = tabs[k].b,
      l = b.length;
    while (b.length % 4) b.push(0);
    let s = 0;
    for (let i = 0; i < b.length; i += 4)
      s = (s + (((b[i] << 24) >>> 0) + (b[i + 1] << 16) + (b[i + 2] << 8) + b[i + 3])) >>> 0;
    for (const ch of k) f.u8(ch.charCodeAt());
    f.u32(s);
    f.u32(off);
    f.u32(l);
    off += b.length;
  }
  const out = new Uint8Array(off);
  out.set(f.b);
  let o = f.b.length;
  for (const k of K) {
    out.set(tabs[k].b, o);
    o += tabs[k].b.length;
  }
  return out.buffer;
}
export async function letter() {
  const t = [
    ['Inkhand', 0.071, '400'],
    ['Inkhand', 0.118, '800'],
  ].map(
    ([n, r, w]) =>
      new FontFace(n, build(n, r, w === '800' ? 0.1 : 0.07, w === '800' ? 0.12 : 0.125), { weight: w }),
  );
  await Promise.all(t.map((f) => f.load().then(() => document.fonts.add(f))));
  document.documentElement.classList.add('lettered');
}
