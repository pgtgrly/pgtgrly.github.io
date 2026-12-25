// What the light should say. Every letter is a few strokes with a width that swells and thins, like a pen; pictures are built from discs.
// paint() gives, for a box of any shape, how much light should land at each point (d) and of what colour (c).
const T = 0.15,
  t = 0.068,
  F = 0.3;
const line = (x0, y0, x1, y1, w = T, f = F) =>
  Array.from({ length: 9 }, (_, i) => {
    const k = i / 8,
      e = Math.abs(2 * k - 1) ** 4;
    return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, (w * (0.92 + f * e)) / 2];
  });
const arc = (cx, cy, rx, ry, a, b, thick = T, thin = t, f = 0) =>
  Array.from({ length: 29 }, (_, i) => {
    const k = i / 28,
      g = ((a + (b - a) * k) * Math.PI) / 180,
      s = Math.abs(Math.cos(g - 0.22)) ** 1.35;
    return [
      cx + Math.cos(g) * rx,
      cy - Math.sin(g) * ry,
      ((thin + (thick - thin) * s) * (1 + f * Math.abs(2 * k - 1) ** 6)) / 2,
    ];
  });
const join = (...a) => a.flat();
// each glyph: how wide it is, then its strokes; 0 is the top of a capital and 1 the line it stands on
export const GLYPHS = {
  A: [
    0.78,
    line(0.39, 0.0, 0.05, 1, t, 0.5),
    line(0.38, -0.02, 0.73, 1, T),
    line(0.17, 0.66, 0.6, 0.66, t, 0.1),
  ],
  B: [
    0.62,
    line(0.1, 0, 0.1, 1),
    join(
      line(0.1, 0.02, 0.3, 0.02, t, 0),
      arc(0.3, 0.25, 0.2, 0.23, 90, -90),
      line(0.3, 0.48, 0.1, 0.48, t, 0),
    ),
    join(
      line(0.1, 0.48, 0.32, 0.48, t, 0),
      arc(0.32, 0.73, 0.24, 0.25, 90, -90),
      line(0.32, 0.98, 0.1, 0.98, t, 0),
    ),
  ],
  C: [0.8, arc(0.47, 0.5, 0.4, 0.51, 48, 312, T, t, 0.55)],
  D: [
    0.8,
    line(0.1, 0, 0.1, 1),
    join(
      line(0.1, 0.02, 0.28, 0.02, t, 0),
      arc(0.28, 0.5, 0.43, 0.48, 90, -90),
      line(0.28, 0.98, 0.1, 0.98, t, 0),
    ),
  ],
  E: [
    0.56,
    line(0.1, 0, 0.1, 1),
    line(0.1, 0.02, 0.5, 0.02, t, 0.7),
    line(0.1, 0.49, 0.44, 0.49, t, 0.5),
    line(0.1, 0.98, 0.53, 0.98, t, 0.7),
  ],
  F: [0.54, line(0.1, 0, 0.1, 1), line(0.1, 0.02, 0.5, 0.02, t, 0.7), line(0.1, 0.5, 0.43, 0.5, t, 0.5)],
  G: [
    0.88,
    arc(0.47, 0.5, 0.4, 0.51, 50, 316, T, t, 0.4),
    line(0.765, 0.57, 0.765, 0.88, T * 0.92, 0.1),
    line(0.55, 0.55, 0.88, 0.55, t, 0.3),
  ],
  H: [0.78, line(0.1, 0, 0.1, 1), line(0.68, 0, 0.68, 1), line(0.1, 0.48, 0.68, 0.48, t, 0)],
  I: [0.28, line(0.14, 0, 0.14, 1)],
  J: [0.44, join(line(0.32, 0, 0.32, 0.76, T, 0), arc(0.16, 0.76, 0.16, 0.23, 0, -140))],
  K: [0.7, line(0.1, 0, 0.1, 1), line(0.6, 0, 0.12, 0.56, t, 0.6), line(0.26, 0.4, 0.66, 1, T)],
  L: [0.56, line(0.1, 0, 0.1, 1), line(0.1, 0.98, 0.52, 0.98, t, 0.8)],
  M: [
    1.0,
    line(0.1, 1, 0.16, 0, t, 0.4),
    line(0.15, 0, 0.5, 0.92, T, 0.1),
    line(0.84, 0, 0.5, 0.92, t, 0.2),
    line(0.84, 0, 0.9, 1, T),
  ],
  N: [0.82, line(0.1, 1, 0.1, 0, t, 0.6), line(0.09, 0, 0.72, 1, T, 0.1), line(0.72, 1, 0.72, 0, t, 0.6)],
  O: [0.92, arc(0.46, 0.5, 0.4, 0.51, 0, 360)],
  P: [
    0.6,
    line(0.1, 0, 0.1, 1),
    join(
      line(0.1, 0.02, 0.3, 0.02, t, 0),
      arc(0.3, 0.29, 0.24, 0.27, 90, -90),
      line(0.3, 0.56, 0.1, 0.56, t, 0),
    ),
  ],
  Q: [0.92, arc(0.46, 0.5, 0.4, 0.51, 0, 360), line(0.52, 0.74, 0.88, 1.1, T)],
  R: [
    0.68,
    line(0.1, 0, 0.1, 1),
    join(
      line(0.1, 0.02, 0.3, 0.02, t, 0),
      arc(0.3, 0.27, 0.22, 0.25, 90, -90),
      line(0.3, 0.52, 0.1, 0.52, t, 0),
    ),
    line(0.31, 0.52, 0.65, 1, T),
  ],
  S: [
    0.56,
    join(
      arc(0.29, 0.255, 0.2, 0.265, 38, 200, 0.085, t, 0.5),
      line(0.105, 0.33, 0.455, 0.66, T, 0),
      arc(0.27, 0.745, 0.205, 0.265, 22, -142, 0.1, t, 0.5),
    ),
  ],
  T: [0.7, line(0.35, 0, 0.35, 1), line(0.03, 0.02, 0.67, 0.02, t, 0.9)],
  U: [
    0.8,
    join(line(0.1, 0, 0.1, 0.62, T, 0), arc(0.4, 0.64, 0.3, 0.35, 180, 360), line(0.7, 0.62, 0.7, 0, t, 0)),
  ],
  V: [0.76, line(0.05, 0, 0.39, 1.0, T), line(0.71, 0, 0.38, 1.0, t, 0.5)],
  W: [
    1.06,
    line(0.05, 0, 0.33, 1, T),
    line(0.55, 0.0, 0.32, 1, t, 0.3),
    line(0.53, 0, 0.79, 1, T),
    line(1.01, 0, 0.78, 1, t, 0.5),
  ],
  X: [0.72, line(0.06, 0, 0.66, 1, T), line(0.64, 0, 0.06, 1, t, 0.5)],
  Y: [0.72, line(0.05, 0, 0.36, 0.52, T), line(0.67, 0, 0.36, 0.52, t, 0.5), line(0.36, 0.5, 0.36, 1)],
  Z: [
    0.66,
    line(0.08, 0.02, 0.6, 0.02, t, 0.6),
    line(0.6, 0, 0.06, 1, T, 0.1),
    line(0.06, 0.98, 0.62, 0.98, t, 0.6),
  ],
  0: [0.76, arc(0.38, 0.5, 0.31, 0.51, 0, 360)],
  4: [
    0.72,
    line(0.52, 0, 0.52, 1),
    line(0.5, 0.02, 0.05, 0.68, t, 0.2),
    line(0.05, 0.68, 0.69, 0.68, t, 0.3),
  ],
};
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  ss = (a, b, v) => {
    const k = clamp((v - a) / (b - a));
    return k * k * (3 - 2 * k);
  };

// strokes of some lines of letters, fitted into a box w wide and 1 high
export function lay(lines, w, { gap = 0.1, lead = 1.26, pad = 0.09, tall = 9 } = {}) {
  const wide = lines.map((l) => [...l].reduce((a, c) => a + (c === ' ' ? 0.4 : GLYPHS[c][0] + gap), -gap)),
    most = Math.max(...wide),
    high = 1 + (lines.length - 1) * lead,
    k = Math.min((w - pad * 2) / most, (1 - pad * 2) / high, tall),
    out = [];
  lines.forEach((l, i) => {
    let x = (w - wide[i] * k) / 2;
    const y = (1 - high * k) / 2 + i * lead * k;
    [...l].forEach((c, n) => {
      if (c === ' ') {
        x += 0.4 * k;
        return;
      }
      for (const s of GLYPHS[c].slice(1))
        out.push(
          Object.assign(
            s.map(([a, b, r]) => [x + a * k, y + b * k, r * k]),
            { at: n, line: i },
          ),
        );
      x += (GLYPHS[c][0] + gap) * k;
    });
  });
  return Object.assign(out, { k });
}
const hash = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const cell = (x, y) => {
  const a = Math.floor(x),
    b = Math.floor(y);
  let p = 9,
    q = 9;
  for (let j = -1; j < 2; j++)
    for (let i = -1; i < 2; i++) {
      const d = Math.hypot(
        a + i + 0.15 + 0.7 * hash(a + i, b + j) - x,
        b + j + 0.15 + 0.7 * hash(a + i + 57, b + j + 9) - y,
      );
      if (d < p) {
        q = p;
        p = d;
      } else if (d < q) q = d;
    }
  return q - p;
};
// one glass, one light: the studio's mark on the stone and its next game in the water, and what becomes of them
export const MARK = { y: 0.28, r: 0.28 };
const SCENES = {
  cat: (w) => ({ pic: ['mark', w / 2, MARK.y, MARK.r], words: [[['CAT'], 0, 0.61, w, 0.38, 0.05]] }),
  wait: (w) => ({ pic: ['mark', w / 2, MARK.y, MARK.r], words: [[['CATER'], 0, 0.61, w, 0.38, 0.05]] }),
  flung: (w) => ({
    words: [
      ['C', 0.15, 0.83, -0.22],
      ['A', 0.375, 0.775, 0.12],
      ['T', 0.55, 0.575, -0.17],
      ['E', 0.69, 0.385, 0.22],
      ['R', 0.865, 0.16, -0.13],
    ].map(([c, x, y, a], n) => [[c], x * w - 0.155, y - 0.155, 0.31, 0.31, 0.03, a, n]),
  }),
  penguin: (w) => ({ pic: ['penguin', w / 2, 0.5, 0.47] }),
};
const LAMP = [1, 0.74, 0.43],
  GOLD = [1, 0.6, 0.16],
  WHITE = [0.86, 0.95, 1],
  ICE = [0.42, 0.8, 1],
  ORANGE = [1, 0.3, 0.045],
  IVORY = [1, 0.86, 0.62];

export function paint(what, w, nx, ny) {
  const d = new Float32Array(nx * ny),
    c = new Uint8Array(nx * ny * 4),
    hx = w / nx,
    hy = 1 / ny,
    sd = new Float32Array(nx * ny).fill(9),
    own = new Int8Array(nx * ny),
    scene = what.scene && SCENES[what.scene](w),
    pic = scene ? scene.pic : what.pic && [what.pic, w / 2, 0.5, 0.5],
    glyph = what.word || scene?.words;
  if (glyph) {
    const st = what.word
      ? lay(what.word, w, what)
      : scene.words.flatMap(([l, x, y, a, b, pad, spin = 0, n]) => {
          const k = Math.cos(spin),
            q = Math.sin(spin);
          return lay(l, a / b, { pad }).map((s) =>
            Object.assign(
              s.map(([u, v, r]) => {
                const X = (u - a / b / 2) * b,
                  Y = (v - 0.5) * b;
                return [x + a / 2 + X * k - Y * q, y + b / 2 + X * q + Y * k, r * b];
              }),
              { at: n ?? s.at },
            ),
          );
        });
    st.forEach((s) => {
      for (let i = 0; i + 1 < s.length; i++) {
        const [ax, ay, ar] = s[i],
          [bx, by, br] = s[i + 1],
          R = Math.max(ar, br) + 0.035,
          x0 = Math.max(0, Math.floor((Math.min(ax, bx) - R) / hx)),
          x1 = Math.min(nx - 1, Math.ceil((Math.max(ax, bx) + R) / hx)),
          y0 = Math.max(0, Math.floor((Math.min(ay, by) - R) / hy)),
          y1 = Math.min(ny - 1, Math.ceil((Math.max(ay, by) + R) / hy)),
          ux = bx - ax,
          uy = by - ay,
          l = ux * ux + uy * uy || 1e-9;
        for (let y = y0; y <= y1; y++)
          for (let x = x0; x <= x1; x++) {
            const px = (x + 0.5) * hx - ax,
              py = (y + 0.5) * hy - ay,
              k = clamp((px * ux + py * uy) / l),
              v = Math.hypot(px - ux * k, py - uy * k) - (ar + (br - ar) * k),
              n = y * nx + x;
            if (v < sd[n]) {
              sd[n] = v;
              own[n] = s.at;
            }
          }
      }
    });
  }
  for (let y = 0; y < ny; y++)
    for (let x = 0; x < nx; x++) {
      const n = y * nx + x,
        X = (x + 0.5) * hx,
        Y = (y + 0.5) * hy,
        web =
          Math.exp(-(cell(X * 5 + 3, Y * 5) ** 2) * 60) * 0.6 +
          Math.exp(-(cell(X * 11, Y * 11 + 7) ** 2) * 40) * 0.4;
      let g = 0.032 + 0.075 * web,
        col = LAMP;
      if (glyph) {
        const v = sd[n],
          e = what.edge || 0.0045,
          inside = ss(e, -e, v),
          rim = Math.exp(-(((v + 0.012) / 0.01) ** 2));
        g += inside * (0.8 + 0.16 * web) + rim * 0.55;
        if (what.two && own[n] >= 3) col = GOLD;
        else if (what.two) col = WHITE;
        g += 0.1 * Math.exp(-Math.max(0, v) / 0.02);
      }
      if (pic) {
        const r = pic[3],
          u = (X - pic[1]) / r,
          v = (Y - pic[2]) / r;
        if (Math.abs(u) < 1.12 && Math.abs(v) < 1.12) {
          const p = PIC[pic[0]](u, v);
          g += p[0];
          if (p[1]) col = p[1];
        }
      }
      d[n] = Math.max(g, 0.012);
      for (let i = 0; i < 3; i++) c[n * 4 + i] = 255 * Math.sqrt(col[i]);
      c[n * 4 + 3] = 255;
    }
  let sum = 0;
  for (const v of d) sum += v;
  sum /= d.length;
  for (let i = 0; i < d.length; i++) d[i] /= sum;
  return { d, c };
}
const on = (v, e = 0.012) => ss(e, -e, v),
  disc = (x, y, a, b, r) => Math.hypot(x - a, y - b) - r,
  oval = (x, y, a, b, rx, ry) => (Math.hypot((x - a) / rx, (y - b) / ry) - 1) * Math.min(rx, ry),
  seg = (x, y, a, b, c, d, r) => {
    const u = c - a,
      v = d - b,
      k = clamp(((x - a) * u + (y - b) * v) / (u * u + v * v));
    return Math.hypot(x - a - u * k, y - b - v * k) - r;
  },
  rim = (v) => Math.exp(-(((v + 0.02) / 0.016) ** 2));
const spark = (x, y, a, b, s) =>
  Math.min(
    ...[0, 60, 120].map((d) => {
      const g = (d * Math.PI) / 180,
        c = Math.cos(g) * s,
        q = Math.sin(g) * s;
      return seg(x, y, a - q, b - c, a + q, b + c, s * 0.235);
    }),
  );
// x and y run from -1 to 1 down the box
const PIC = {
  // the studio's mark: light everywhere but in the bomb
  mark(x, y) {
    const s = 0.92,
      u = x / s,
      v = y / s,
      k = (a) => a / 32 - 1;
    const ring = Math.max(disc(u, v, 0, 0, 0.985), -disc(u, v, 0, 0, 0.8)),
      orange = disc(u, v, 0, 0, 0.785),
      bomb = Math.min(
        disc(u, v, k(28.5), k(36), 16.5 / 32),
        seg(u, v, k(35), k(24.5), k(39.5), k(17.5), 0.19),
        seg(u, v, k(39.8), k(18), k(43), k(14.6), 0.055),
        seg(u, v, k(43), k(14.6), k(46.6), k(14.6), 0.055),
      ),
      sp = spark(u, v, k(47), k(15.5), 0.25),
      halo = sp - 0.055;
    let cr = 9;
    const C = [
      [40.8, 26.4],
      [38.6, 30.6],
      [35, 30.4],
      [32.4, 33.8],
    ];
    for (let i = 0; i < 3; i++)
      cr = Math.min(cr, seg(u, v, k(C[i][0]), k(C[i][1]), k(C[i + 1][0]), k(C[i + 1][1]), 0.03 - i * 0.006));
    const sh = seg(u, v, k(18), k(32), k(23), k(26), 0.022);
    const b = Math.min(bomb, halo);
    let g = 0,
      c = null;
    g += on(ring) * 0.52 * (1 - on(b - 0.02)) + rim(ring) * 0.3 * (1 - on(b - 0.02));
    if (ring < 0.01) c = IVORY;
    const o = on(Math.max(orange, -b + 0.02));
    g += o * 0.7 + rim(orange) * 0.25 * o;
    if (o > 0.02) c = ORANGE;
    g += on(cr) * 1.5;
    if (cr < 0.012) c = IVORY;
    g += on(sp) * 1.0;
    if (sp < 0.012) c = IVORY;
    g += on(sh) * 0.35;
    if (bomb < 0 && cr > 0 && sp > 0) g -= 0.05;
    return [g, c];
  },
  // Fizz, waving
  penguin(x, y) {
    const body = oval(x, y, 0, 0.12, 0.6, 0.76),
      head = oval(x, y, 0, -0.44, 0.47, 0.46),
      all = Math.min(body, head),
      belly = oval(x, y, 0, 0.3, 0.42, 0.52),
      face = Math.min(oval(x, y, -0.17, -0.42, 0.205, 0.25), oval(x, y, 0.17, -0.42, 0.205, 0.25)),
      eye = Math.min(oval(x, y, -0.12, -0.42, 0.072, 0.105), oval(x, y, 0.12, -0.42, 0.072, 0.105)),
      beak = oval(x, y, 0, -0.22, 0.13, 0.065),
      foot = Math.min(oval(x, y, -0.25, 0.88, 0.2, 0.065), oval(x, y, 0.25, 0.88, 0.2, 0.065)),
      w1 = seg(x, y, -0.6, 0.02, -0.8, 0.42, 0.1),
      w2 = seg(x, y, 0.6, 0.0, 0.9, -0.34, 0.1);
    let g = 0,
      c = null;
    const blue = Math.min(all, w1, w2);
    g += on(blue) * 0.5 + rim(blue) * 0.5;
    if (blue < 0.01) c = ICE;
    const wh = Math.min(belly, face);
    if (wh < 0.012 && blue < 0.02) {
      g = 0.04 + on(wh) * 0.95 + rim(wh) * 0.25;
      c = WHITE;
    }
    if (eye < 0.012) {
      g *= 1 - on(eye) * 0.96;
    }
    if (beak < 0.012) {
      g = Math.max(g * (1 - on(beak)), on(beak) * 1.1);
      c = GOLD;
    }
    if (foot < 0.012) {
      g = Math.max(g, on(foot) * 0.95);
      c = GOLD;
    }
    return [g, c];
  },
  star(x, y) {
    const v = spark(x, y, 0, 0, 0.74);
    return [on(v) * 1.1 + rim(v) * 0.5, IVORY];
  },
};
