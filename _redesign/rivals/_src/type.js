/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The drawing of this design's own typeface. makeFont() builds a TrueType file from it; the finished files are in assets/site/type/. Not part of the page.
// The heading letters, cut to match the poster. Each letter is a few bars drawn on a small canvas; its edge is traced and packed as a TrueType font, so headings stay real text.
// Units: y runs down, 0 is the top of a capital, 200 the top of a small letter, 700 the line they stand on, 860 the tail.
const o = 'M271 340Q271 246 165 246Q59 246 59 340V560Q59 654 165 654Q271 654 271 560Z',
  arch = 'M59 340Q59 246 165 246Q271 246 271 340V700',
  O = 'M59 150Q59 46 170 46Q281 46 281 150V550Q281 654 170 654Q59 654 59 550Z',
  dot = 'M59 0V112';
const G = {
  A: [372, 'M54 720L160 -20M318 720L212 -20M95 512H277'],
  B: [
    348,
    'M59 0V700M59 46H190Q285 46 285 140V220Q285 322 190 322H59M190 322Q289 322 289 425V545Q289 654 190 654H59',
  ],
  C: [340, 'M281 270V150Q281 46 170 46Q59 46 59 150V550Q59 654 170 654Q281 654 281 550V430'],
  D: [346, 'M59 0V700M59 46H175Q287 46 287 155V545Q287 654 175 654H59'],
  E: [292, 'M59 0V700M59 46H282M59 338H262M59 654H282'],
  F: [282, 'M59 0V700M59 46H274M59 345H252'],
  G: [348, 'M289 245V150Q289 46 174 46Q59 46 59 150V550Q59 654 174 654Q289 654 289 550V400M348 408H176'],
  H: [354, 'M59 0V700M295 0V700M59 340H295'],
  I: [118, 'M59 0V700'],
  J: [286, 'M227 0V550Q227 654 128 654Q38 654 38 555V470'],
  K: [368, 'M59 0V700M312 -20L98 420M160 300L324 720'],
  L: [272, 'M59 0V700M59 654H268'],
  M: [466, 'M59 0V700M407 0V700M80 -20L233 520L386 -20'],
  N: [362, 'M59 0V700M303 0V700M66 -20L296 720'],
  O: [340, O],
  P: [336, 'M59 0V700M59 46H180Q279 46 279 150V280Q279 392 180 392H59'],
  Q: [340, O + 'M190 560L300 760'],
  R: [350, 'M59 0V700M59 46H185Q283 46 283 145V255Q283 352 185 352H59M185 352Q291 352 291 460V700'],
  S: [
    328,
    'M269 225V150Q269 46 164 46Q59 46 59 150V210Q59 285 125 320L205 368Q269 405 269 480V550Q269 654 164 654Q59 654 59 550V470',
  ],
  T: [306, 'M153 0V700M4 46H302'],
  U: [344, 'M59 0V550Q59 654 172 654Q285 654 285 550V0'],
  V: [360, 'M52 -20L166 720M308 -20L194 720'],
  W: [520, 'M50 -20L140 720M470 -20L380 720M240 -20L160 720M280 -20L360 720'],
  X: [360, 'M48 -20L312 720M312 -20L48 720'],
  Y: [350, 'M50 -20L175 420M300 -20L175 420M175 380V700'],
  Z: [310, 'M14 46H296M250 40L60 660M14 654H300'],
  a: [
    330,
    'M65 372V338Q65 246 165 246Q271 246 271 345V700M271 432H185Q59 432 59 540Q59 654 165 654Q271 654 271 545',
  ],
  b: [330, 'M59 0V700' + o],
  c: [322, 'M265 392V340Q265 246 162 246Q59 246 59 340V560Q59 654 162 654Q265 654 265 560V505'],
  d: [330, 'M271 0V700' + o],
  e: [330, 'M59 456H271V340Q271 246 165 246Q59 246 59 340V560Q59 654 165 654Q271 654 271 560V538'],
  f: [236, 'M106 700V145Q106 46 196 46H236M6 246H222'],
  g: [330, 'M271 200V755Q271 854 165 854Q62 854 62 762' + o],
  h: [330, 'M59 0V700' + arch],
  i: [118, 'M59 200V700' + dot],
  j: [130, 'M71 200V760Q71 854 -10 854' + 'M71 0V112'],
  k: [336, 'M59 0V700M284 185L100 490M150 400L292 720'],
  l: [118, 'M59 0V700'],
  m: [
    508,
    'M59 200V700M59 340Q59 246 156 246Q254 246 254 340V700M254 340Q254 246 351 246Q449 246 449 340V700',
  ],
  n: [330, 'M59 200V700' + arch],
  o: [330, o],
  p: [330, 'M59 200V870' + o],
  q: [330, 'M271 200V870' + o],
  r: [238, 'M59 200V700M59 370Q59 246 165 246H236'],
  s: [
    308,
    'M249 362V338Q249 246 154 246Q59 246 59 335Q59 392 105 418L200 470Q249 498 249 562Q249 654 154 654Q59 654 59 560V528',
  ],
  t: [238, 'M106 60V555Q106 654 196 654H234M6 246H226'],
  u: [330, 'M59 200V560Q59 654 165 654Q271 654 271 560M271 200V700'],
  v: [326, 'M50 180L150 720M276 180L176 720'],
  w: [474, 'M48 180L128 720M426 180L346 720M222 180L150 720M252 180L324 720'],
  x: [332, 'M46 180L286 720M286 180L46 720'],
  y: [326, 'M50 180L160 660M276 180L172 740Q150 854 62 854H36'],
  z: [290, 'M14 246H276M240 240L56 660M14 654H282'],
  0: [340, O],
  1: [214, 'M150 0V700M20 130Q130 110 150 0'],
  2: [330, 'M59 220V150Q59 46 165 46Q271 46 271 150V230Q271 310 225 380L70 640M20 654H318'],
  3: [
    330,
    'M59 190V150Q59 46 165 46Q271 46 271 150V230Q271 330 175 330H130M175 330Q271 330 271 430V550Q271 654 165 654Q59 654 59 550V490',
  ],
  4: [344, 'M250 0V700M205 -20L50 470M10 494H338'],
  5: [
    330,
    'M300 46H70M75 0L66 370M66 340Q90 290 165 290Q271 290 271 400V545Q271 654 165 654Q59 654 59 550V490',
  ],
  6: [
    330,
    'M271 200V150Q271 46 165 46Q59 46 59 150V550Q59 654 165 654Q271 654 271 550V400Q271 300 165 300Q59 300 59 400',
  ],
  7: [300, 'M10 46H290M240 30L110 700'],
  8: [
    330,
    'M165 46Q265 46 265 145V225Q265 325 165 325Q65 325 65 225V145Q65 46 165 46ZM165 325Q271 325 271 425V550Q271 654 165 654Q59 654 59 550V425Q59 325 165 325Z',
  ],
  9: [
    330,
    'M59 500V550Q59 654 165 654Q271 654 271 550V150Q271 46 165 46Q59 46 59 150V300Q59 400 165 400Q271 400 271 300',
  ],
  ' ': [150, ''],
  '.': [118, 'M59 588V700'],
  ',': [118, 'M59 588V700M62 690L34 800'],
  '’': [118, 'M59 0V110M62 100L34 220'],
  "'": [118, 'M59 0V200'],
  '-': [210, 'M10 430H200'],
  ':': [118, 'M59 588V700M59 250V362'],
  '!': [118, 'M59 0V500M59 588V700'],
  '?': [310, 'M52 200V150Q52 46 155 46Q258 46 258 150V230Q258 310 200 360Q155 400 155 500M155 588V700'],
  '&': [
    390,
    'M330 700L110 260Q80 200 80 140Q80 46 170 46Q255 46 255 140Q255 220 160 300Q59 380 59 520Q59 654 180 654Q300 654 330 420',
  ],
  '/': [260, 'M30 740L230 -40'],
  'é': [
    330,
    'M59 456H271V340Q271 246 165 246Q59 246 59 340V560Q59 654 165 654Q271 654 271 560V538M140 160L240 20',
  ],
};
const Q = 0.3,
  PAD = 60,
  NIB = 1.27,
  BAR = 92; // pixels to a unit, room round a letter, uprights this much heavier than crossbars
function trace(d, wide) {
  const w = Math.ceil((wide + PAD * 2) * Q),
    h = Math.ceil((900 + PAD * 2) * Q),
    c = (trace.c ||= document.createElement('canvas')),
    x = (trace.x ||= c.getContext('2d', { willReadFrequently: true }));
  c.width = w;
  c.height = h;
  x.setTransform(Q, 0, 0, Q, PAD * Q, PAD * Q);
  x.beginPath();
  x.rect(-PAD, 0, wide + PAD * 2, d.includes('8') && /V8[67]0|854|800/.test(d) ? 900 : 700);
  x.clip();
  x.scale(NIB, 1);
  x.lineWidth = BAR;
  x.lineJoin = 'miter';
  x.miterLimit = 3;
  const m = new Path2D();
  m.addPath(new Path2D(d), new DOMMatrix([1 / NIB, 0, 0, 1, 0, 0]));
  x.stroke(m);
  const a = x.getImageData(0, 0, w, h).data,
    g = (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? -127 : a[(i + j * w) * 4 + 3] - 127.5),
    pt = {},
    next = new Map(),
    E = (i, j, v) => {
      const k = (i + 1 + (j + 1) * (w + 3)) * 2 + v;
      if (!pt[k]) {
        const p = g(i, j),
          q = v ? g(i, j + 1) : g(i + 1, j),
          t = p / (p - q);
        pt[k] = [(i + (v ? 0 : t) + 0.5) / Q - PAD, (j + (v ? t : 0) + 0.5) / Q - PAD];
      }
      return k;
    },
    L = (p, q) => next.set(p, q);
  for (let j = -1; j < h; j++)
    for (let i = -1; i < w; i++) {
      const k =
        (g(i, j) > 0) | ((g(i + 1, j) > 0) << 1) | ((g(i + 1, j + 1) > 0) << 2) | ((g(i, j + 1) > 0) << 3);
      if (!k || k === 15) continue;
      const T = () => E(i, j, 0),
        R = () => E(i + 1, j, 1),
        B = () => E(i, j + 1, 0),
        F = () => E(i, j, 1);
      [
        0,
        () => L(F(), T()),
        () => L(T(), R()),
        () => L(F(), R()),
        () => L(R(), B()),
        () => {
          L(F(), T());
          L(R(), B());
        },
        () => L(T(), B()),
        () => L(F(), B()),
        () => L(B(), F()),
        () => L(B(), T()),
        () => {
          L(T(), R());
          L(B(), F());
        },
        () => L(B(), R()),
        () => L(R(), F()),
        () => L(R(), T()),
        () => L(T(), F()),
      ][k]();
    }
  const out = [];
  while (next.size) {
    const s = next.keys().next().value,
      p = [];
    let k = s;
    while (next.has(k)) {
      p.push(pt[k]);
      const n = next.get(k);
      next.delete(k);
      k = n;
    }
    if (p.length > 6) out.push(thin(p, 1.5));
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
    };
  let far = 0,
    at = n >> 1;
  for (let i = 0; i < n; i++) {
    const d = Math.hypot(p[i][0] - p[0][0], p[i][1] - p[0][1]);
    if (d > far) {
      far = d;
      at = i;
    }
  }
  keep[0] = keep[at] = 1;
  go(0, at);
  go(at, n);
  return p.filter((_, i) => keep[i]);
}
class Bytes {
  b = [];
  u8(...v) {
    for (const q of v) this.b.push(q & 255);
    return this;
  }
  u16(...v) {
    for (const q of v) this.b.push((q >> 8) & 255, q & 255);
    return this;
  }
  u32(...v) {
    for (const q of v) this.b.push(q >>> 24, (q >> 16) & 255, (q >> 8) & 255, q & 255);
    return this;
  }
}
function pack(name, chars) {
  const SP = 17,
    list = [
      { w: 400, c: [] },
      ...chars.map((ch) => {
        const [w, d] = G[ch];
        return {
          w: w + SP * 2,
          c: d ? trace(d, w).map((l) => l.map(([x, y]) => [Math.round(x + SP), Math.round(700 - y)])) : [],
        };
      }),
    ],
    glyf = new Bytes(),
    loca = new Bytes(),
    hmtx = new Bytes(),
    n = list.length;
  let mp = 0,
    mc = 0,
    X = 0,
    Y = 0,
    Z = 0;
  for (const g of list) {
    loca.u32(glyf.b.length);
    const P = g.c.flat(),
      xs = P.map((p) => p[0]),
      ys = P.map((p) => p[1]);
    hmtx.u16(g.w, P.length ? Math.min(...xs) : 0);
    if (!P.length) continue;
    glyf.u16(g.c.length, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
    let e = -1;
    for (const l of g.c) glyf.u16((e += l.length));
    glyf.u16(0);
    for (const _ of P) glyf.u8(1);
    let q = 0;
    for (const v of xs) {
      glyf.u16(v - q);
      q = v;
    }
    q = 0;
    for (const v of ys) {
      glyf.u16(v - q);
      q = v;
    }
    while (glyf.b.length % 4) glyf.u8(0);
    mp = Math.max(mp, P.length);
    mc = Math.max(mc, g.c.length);
    X = Math.max(X, ...xs);
    Y = Math.min(Y, ...ys);
    Z = Math.max(Z, g.w);
  }
  loca.u32(glyf.b.length);
  const code = chars.map((c) => c.codePointAt()),
    sc = n,
    e2 = Math.floor(Math.log2(sc)),
    sr = 2 << e2,
    cmap = new Bytes()
      .u16(0, 1, 3, 1)
      .u32(12)
      .u16(
        4,
        16 + sc * 8,
        0,
        sc * 2,
        sr,
        e2,
        sc * 2 - sr,
        ...code,
        65535,
        0,
        ...code,
        65535,
        ...code.map((c, i) => i + 1 - c),
        1,
        ...Array(sc).fill(0),
      );
  const head = new Bytes()
      .u32(65536, 65536, 0, 0x5f0f3cf5)
      .u16(3, 1000)
      .u32(0, 0, 0, 0)
      .u16(0, Y, X, 720, 0, 8, 2, 1, 0),
    hhea = new Bytes().u32(65536).u16(760, -180, 0, Z, 0, 0, X, 1, 0, 0, 0, 0, 0, 0, 0, n),
    maxp = new Bytes().u32(65536).u16(n, mp, mc, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0),
    os2 = new Bytes()
      .u16(4, 340, 400, 3, 0, 650, 600, 0, 75, 650, 600, 0, 350, 50, 300, 0)
      .u8(...Array(10).fill(0))
      .u32(3, 0, 0, 0, 0x20202020)
      .u16(64, 32, 8217, 760, -180, 0, 780, 200)
      .u32(1, 0)
      .u16(500, 700, 0, 32, 1),
    post = new Bytes().u32(196608, 0).u16(-100, 50).u32(0, 0, 0, 0, 0),
    nm = new Bytes(),
    rec = [
      [1, name],
      [2, 'Regular'],
      [3, name],
      [4, name],
      [6, name],
    ],
    str = [];
  nm.u16(0, rec.length, 6 + rec.length * 12);
  for (const [id, t] of rec) {
    nm.u16(3, 1, 1033, id, t.length * 2, str.length);
    for (const c of t) str.push(0, c.charCodeAt());
  }
  nm.u8(...str);
  const tab = { 'OS/2': os2, cmap, glyf, head, hhea, hmtx, loca, maxp, name: nm, post },
    K = Object.keys(tab),
    e = Math.floor(Math.log2(K.length)),
    f = new Bytes().u32(65536).u16(K.length, 16 << e, e, K.length * 16 - (16 << e));
  let off = 12 + K.length * 16;
  for (const k of K) {
    const b = tab[k].b,
      l = b.length;
    while (b.length % 4) b.push(0);
    let s = 0;
    for (let i = 0; i < b.length; i += 4)
      s = (s + (b[i] * 16777216 + (b[i + 1] << 16) + (b[i + 2] << 8) + b[i + 3])) >>> 0;
    f.u8(...[...k].map((c) => c.charCodeAt())).u32(s, off, l);
    off += b.length;
  }
  const out = new Uint8Array(off);
  out.set(f.b);
  let at = f.b.length;
  for (const k of K) {
    out.set(tab[k].b, at);
    at += tab[k].b.length;
  }
  return out.buffer;
}
// only the letters that the headings on this page use
export async function letters(sel = 'h1, h2, h3, .ways a, .big') {
  const used = new Set(' ');
  for (const e of document.querySelectorAll(sel)) for (const c of e.textContent) if (G[c]) used.add(c);
  const f = new FontFace(
    'Rivals',
    pack(
      'Rivals',
      [...used].sort((a, b) => a.codePointAt() - b.codePointAt()),
    ),
  );
  await f.load();
  document.fonts.add(f);
  document.documentElement.classList.add('lettered');
}
