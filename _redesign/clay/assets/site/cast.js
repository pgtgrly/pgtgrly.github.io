// The cast and the sets. Every scene is a function of time that hands back a list of clay rolls: { c: colour, p: [[x, y, z, thickness], ...] }.
import { clamp, mix, smooth, rng, TAU } from './kit/shape.js';
import { write } from './kit/strokes.js';
export const C = {
  red: '#e8352b',
  orange: '#ff5a1f',
  amber: '#ffa51f',
  yellow: '#ffd02e',
  lime: '#8ecb3a',
  green: '#1f9d55',
  teal: '#12a39a',
  sky: '#38a8e8',
  blue: '#2459d8',
  navy: '#1b2a5e',
  violet: '#7a45d6',
  pink: '#ff6fa3',
  rose: '#ffc2d2',
  white: '#fbf6ea',
  cream: '#f4e7c8',
  ivory: '#f4f0e6',
  black: '#17161a',
  brown: '#8a4f2a',
  tan: '#d79a5c',
  grey: '#8f97a3',
  skin: '#f0a878',
};
export const PAPER = ['#ffb52e', '#7cc9f3', '#a5e88f', '#bfe6fb', '#ff9fb8', '#c7b3f5', '#ff9068'];
const sin = Math.sin,
  cos = Math.cos,
  PI = Math.PI;

// the workbench: adds rolls, inside nested moves (shift, turn, squash)
export function bench(env) {
  const list = [];
  let m = null,
    who;
  const go = (p) => {
    let [x, y, z, r] = p;
    for (let q = m; q; q = q.up) {
      x *= q.sx;
      y *= q.sy;
      z *= q.sz;
      r *= q.k;
      if (q.a) {
        const c = cos(q.a),
          s = sin(q.a);
        [x, y] = [x * c - y * s, x * s + y * c];
      }
      if (q.b) {
        const c = cos(q.b),
          s = sin(q.b);
        [x, z] = [x * c + z * s, -x * s + z * c];
      }
      x += q.x;
      y += q.y;
      z += q.z;
    }
    return [x, y, z, r];
  };
  const spin = (n) => {
    let [x, y, z] = n;
    for (let q = m; q; q = q.up) {
      if (q.a) {
        const c = cos(q.a),
          s = sin(q.a);
        [x, y] = [x * c - y * s, x * s + y * c];
      }
      if (q.b) {
        const c = cos(q.b),
          s = sin(q.b);
        [x, z] = [x * c + z * s, -x * s + z * c];
      }
    }
    return [x, y, z];
  };
  const add = (c, p, o = {}) =>
    list.push({
      c,
      who,
      flat: 1,
      kind: 0,
      lump: 1,
      ...o,
      p: p.map(go),
      n: spin(o.n || [0, 0, 1]),
      ax: spin(o.ax || [1, 0, 0]),
    });
  const within = (q, f) => {
    const s = q.s ?? 1,
      sx = s * (q.sx ?? 1),
      sy = s * (q.sy ?? 1),
      sz = s * (q.sz ?? 1);
    m = { x: 0, y: 0, z: 0, a: 0, b: 0, ...q, sx, sy, sz, k: q.r ?? Math.sqrt(sx * sy), up: m };
    f();
    m = m.up;
  };
  const line = (c, pts, r, o) =>
    add(
      c,
      pts.map((p, i) => [
        p[0],
        p[1],
        p[2] ?? 0,
        Array.isArray(r) ? mix(r[0], r[1], i / (pts.length - 1)) : r,
      ]),
      o,
    );
  const ball = (c, x, y, z, r, o) => add(c, [[x, y, z, r]], o),
    disc = (c, x, y, z, r, flat = 0.25, o) => add(c, [[x, y, z, r]], { flat, n: [0, 0, 1], ...o });
  const limb = (c, a, b, bend, r, hand = 0, hc) => {
    const mx = (a[0] + b[0]) / 2 + (b[1] - a[1]) * bend,
      my = (a[1] + b[1]) / 2 - (b[0] - a[0]) * bend,
      mz = ((a[2] || 0) + (b[2] || 0)) / 2;
    line(c, [a, [mx, my, mz], b], r);
    if (hand) ball(hc || c, b[0], b[1], b[2] || 0, hand);
  };
  // eyes that follow you. mood: 0 calm, 1 worried, -1 cross. shut: 0..1
  const eyes = (
    x,
    y,
    z,
    s,
    { gap = 0.115, lid = null, mood = 0, shut = false, wide = 1, brow = null, lx, ly } = {},
  ) => {
    const g = env.look,
      px = clamp(lx ?? g[0]) || (lx ?? g[0]),
      X = clamp(lx ?? g[0], -1, 1),
      Y = clamp(ly ?? g[1], -1, 1),
      r = 0.098 * s * wide;
    for (const k of [-1, 1]) {
      const ex = x + k * gap * s;
      if (shut) {
        line(
          brow || C.black,
          [
            [ex - r * 0.8, y, z + r * 0.55],
            [ex, y - r * 0.45, z + r * 0.75],
            [ex + r * 0.8, y, z + r * 0.55],
          ],
          r * 0.17,
        );
        add(C.black, [[ex, y, z, 0]]);
      } else {
        ball(C.white, ex, y, z, r, { kind: 1, lump: 0.25 });
        disc(
          C.black,
          ex + X * r * 0.42,
          y + Y * r * 0.42,
          z + r * 0.84,
          (r * 0.46) / Math.max(1, wide * 0.85),
          0.5,
          { kind: 1, lump: 0 },
        );
      }
      if (brow) {
        const o = mood * 0.34 * k;
        line(
          brow,
          [
            [ex - r, y + r * 1.45 - (o < 0 ? 0 : 0) + r * o * 1.2, z + r * 0.5],
            [ex + r, y + r * 1.45 - r * o * 1.2, z + r * 0.5],
          ],
          r * 0.24,
        );
      }
    }
  };
  // a mouth: smile -1..1, open 0..1
  const mouth = (x, y, z, w, smile = 0.5, open = 0, c = '#6b1420') => {
    if (open > 0.05) {
      add(
        c,
        [
          [x - w * 0.3, y, z, w * 0.3 * open + 0.012],
          [x, y - smile * w * 0.1, z, w * 0.42 * open + 0.014],
          [x + w * 0.3, y, z, w * 0.3 * open + 0.012],
        ],
        { flat: 0.45 },
      );
    } else
      line(
        c,
        [
          [x - w / 2, y + smile * w * 0.22, z],
          [x, y - smile * w * 0.22, z + 0.01],
          [x + w / 2, y + smile * w * 0.22, z],
        ],
        w * 0.1,
      );
  };
  const words = (
    text,
    {
      x = 0,
      y = 0,
      z = 0,
      h = 0.4,
      r = 0.05,
      c = [C.red],
      gap = 0.26,
      lead = 1.5,
      wob = 0.03,
      upset = 0,
      till = 1,
      lie = 0,
    } = {},
  ) => {
    const t = write(text, { height: 1, gap, lead }),
      R = rng(3),
      n = t.letters.length;
    t.strokes.forEach((s, i) => {
      const l = t.of[i],
        L = t.letters[l],
        a = (R() - 0.5) * wob * 4;
      if (l / n > till) return;
      const col = c[l % c.length];
      within(
        {
          x: x + L.x * h,
          y: y + (L.y + t.box.h / 2) * h,
          z,
          a: a + (upset ? PI * (l % 3 === 1 ? 1 : 0) * upset + sin(l * 9) * 0.5 * upset : 0),
        },
        () =>
          line(
            col,
            s.map((p) => [(p[0] - L.x) * h, (p[1] - L.y) * h, 0]),
            r,
            { sharp: 1 },
          ),
      );
    });
    return t;
  };
  const as = (id, f) => {
    const w = who;
    who = id;
    f(env.hit(id));
    who = w;
  };
  return { list, add, within, line, ball, disc, limb, eyes, mouth, words, as };
}
const wave = (t, f, p = 0) => sin(t * f * TAU + p),
  beat = (t, a, b) => t >= a && t < b,
  hop = (t) => 4 * t * (1 - t);
const blink = (t, seed) => {
  const q = (t + seed * 1.37) % (3.1 + (seed % 1.3));
  return q < 0.17;
};
// little bits left on the table
const crumbs = (b, seed, cols, n, w = 3.4, clear = 0) => {
  const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const r = 0.025 + 0.055 * R() * R(),
      x = (R() * 2 - 1) * w,
      z = 0.8 + R() * 2.4;
    if (Math.abs(x) > clear && !(z > 1.4 && Math.abs(x) < 3 && !clear))
      b.ball(cols[i % cols.length], x, r * 0.8, z, r);
  }
};

// a sheet pressed out of strips laid side by side
const slab = (b, x, y, z, w, h, n, c) => {
  const g = (h * 2) / n;
  for (let i = 0; i < n; i++)
    b.line(
      c,
      [
        [x - w, y - h + (i + 0.5) * g, z],
        [x, y - h + (i + 0.5) * g + 0.01 * sin(i * 5), z],
        [x + w, y - h + (i + 0.5) * g, z],
      ],
      g * 0.86,
      { flat: 0.16, lump: 0.5 },
    );
};

/* ---------- 1. the name ---------- */
const S = 0.17,
  FAT = {
    P: [
      0.7,
      [
        [
          [0.17, 0.16],
          [0.17, 0.84],
        ],
        [
          [0.19, 0.84],
          [0.42, 0.85],
          [0.56, 0.67],
          [0.42, 0.48],
          [0.2, 0.47],
        ],
      ],
    ],
    R: [
      0.76,
      [
        [
          [0.17, 0.16],
          [0.17, 0.84],
        ],
        [
          [0.19, 0.84],
          [0.42, 0.85],
          [0.56, 0.68],
          [0.42, 0.5],
          [0.2, 0.49],
        ],
        [
          [0.36, 0.43],
          [0.6, 0.16],
        ],
      ],
    ],
    A: [
      0.84,
      [
        [
          [0.15, 0.15],
          [0.4, 0.84],
        ],
        [
          [0.69, 0.15],
          [0.44, 0.84],
        ],
        [
          [0.28, 0.36],
          [0.56, 0.36],
        ],
      ],
    ],
    N: [
      0.86,
      [
        [
          [0.16, 0.16],
          [0.16, 0.84],
        ],
        [
          [0.7, 0.16],
          [0.7, 0.84],
        ],
        [
          [0.2, 0.8],
          [0.66, 0.2],
        ],
      ],
    ],
    V: [
      0.84,
      [
        [
          [0.15, 0.85],
          [0.4, 0.17],
        ],
        [
          [0.69, 0.85],
          [0.44, 0.17],
        ],
      ],
    ],
    G: [
      0.9,
      [
        [
          [0.7, 0.76],
          [0.5, 0.85],
          [0.27, 0.77],
          [0.16, 0.5],
          [0.27, 0.23],
          [0.5, 0.15],
          [0.7, 0.24],
          [0.74, 0.46],
        ],
        [
          [0.72, 0.47],
          [0.52, 0.47],
        ],
      ],
    ],
  };
const FACE = {
  P: [0.36, 0.68, 0.6],
  R: [0.36, 0.68, 0.6],
  A: [0.42, 0.62, 0.42],
  N: [0.43, 0.62, 0.46],
  V: [0.42, 0.62, 0.42],
  G: [0.31, 0.66, 0.5],
};
function letter(b, ch, id, x, y, col, t, o = {}) {
  const [w, st] = FAT[ch],
    [fx, fy, fm] = FACE[ch],
    T = o.T || 1;
  b.as(id, (h) => {
    const sq = (o.sq || 0) + h.sq;
    b.within(
      { x, y, z: o.z || 0, a: o.a || 0, r: 1, sy: (1 - sq * 0.34) * T, sx: 1 + sq * 0.2, sz: 1 + sq * 0.2 },
      () => {
        st.forEach((p, i) =>
          b.line(
            col,
            p.map((q) => [q[0] - w / 2, q[1], i === 2 && ch !== 'N' ? 0.03 : i * 0.012]),
            ch === 'A' && i === 2 ? 0.115 : ch === 'G' && i ? 0.13 : S,
          ),
        );
        const shut = o.sleep || h.ouch || blink(t, id * 0.73 + 1),
          g = ch === 'V' || ch === 'A' ? 0.15 : 0.125;
        b.eyes(fx - w / 2, fy, S * 0.92, 1.18, {
          gap: g,
          shut,
          brow: h.cross ? C.black : null,
          mood: -1,
          wide: o.wide || (h.cross ? 1.1 : 1),
          ...(o.eye || {}),
        });
        b.mouth(
          fx - w / 2 + (ch === 'V' ? 0 : 0.0),
          fm - (ch === 'V' ? 0.02 : 0.02),
          S * (ch === 'A' ? 1.0 : 1.02),
          0.15,
          h.cross ? -0.6 : (o.smile ?? 0.6),
          h.ouch ? 0.8 : o.open || 0,
        );
        for (const k of [-1, 1]) {
          const fxx = k * (ch === 'V' ? 0.06 : ch === 'P' ? 0.09 : w * 0.32) + (ch === 'P' ? -0.2 : 0);
          if (o.legs) b.limb(col, [fxx, 0.1, 0], [fxx + k * 0.03, -o.legs + 0.05, 0.02], k * 0.1, 0.055);
          b.add(
            o.shoe || C.black,
            [
              [fxx + k * 0.02, -(o.legs || 0.06) + 0.045, 0.03, 0.062],
              [fxx + k * 0.05, -(o.legs || 0.06) + 0.04, 0.17, 0.075],
            ],
            { flat: 0.8, n: [0, 1, 0] },
          );
        }
        (o.arms || []).forEach(([a, e, bend, hc]) => b.limb(col, a, e, bend, 0.052, 0.085, hc || C.white));
        if (o.extra) o.extra();
      },
    );
  });
}
export function name(b, t, env) {
  const top = 'PRANAV',
    low = 'GARG',
    cols = [C.red, C.blue, C.green, C.violet, C.sky, C.orange],
    cl = [C.pink, C.teal, C.navy, C.red],
    G = 0.11,
    wide = (s) => [...s].reduce((a, c) => a + FAT[c][0], 0) + (s.length - 1) * G,
    spots = (s) => {
      let x = -wide(s) / 2;
      return [...s].map((c) => {
        const v = x + FAT[c][0] / 2;
        x += FAT[c][0] + G;
        return v;
      });
    },
    X = spots(top),
    Y = spots(low),
    T = env.narrow ? 1.9 : 1,
    Lg = 0.3 * T,
    rule = 1.72 * T + 0.08,
    y1 = rule + 0.18;
  // the small one's round trip: up, along the letters, into the V, out, splat, and round again
  const q = t % 15,
    ty = y1 + T + 0.17;
  let bx,
    by,
    bz = 0,
    bs = 0,
    br = 0,
    on = -1,
    imp = 0;
  const air = (a, d, x0, y0, z0, x1, y2, z1, hgt) => {
    const k = clamp((q - a) / d);
    bx = mix(x0, x1, k);
    by = mix(y0, y2, k) + hop(k) * hgt;
    bz = mix(z0, z1, k);
    bs = -0.25 * sin(k * PI) + (k > 0.93 ? 0.3 : 0);
  };
  if (q < 1.4) {
    bx = -3.05;
    by = 0.17;
    bz = 0.95;
    bs = q > 0.9 ? 0.5 * smooth(0.9, 1.3, q) : 0.08 * wave(t, 0.8);
  } else if (q < 2.3) air(1.4, 0.9, -3.05, 0.17, 0.95, X[0], ty, 0, 1);
  else if (q < 5.55) {
    const i = Math.min(4, Math.floor((q - 2.3) / 0.65)),
      k = q - 2.3 - i * 0.65;
    if (k < 0.2) {
      bx = X[i];
      by = ty;
      bs = 0.55 * (1 - k / 0.2);
      on = i;
      imp = 1 - k / 0.2;
    } else
      air(
        2.3 + i * 0.65 + 0.2,
        0.45,
        X[i],
        ty,
        0,
        X[i + 1],
        i === 4 ? y1 + 0.72 * T : ty,
        i === 4 ? 0.02 : 0,
        0.3,
      );
  } else if (q < 7) {
    bx = X[5];
    by = y1 + 0.7 * T + 0.03 * wave(t, 6) * (q > 6.4);
    bs = 0.25;
    on = 5;
    imp = q < 5.75 ? 1 : q > 6.4 ? 0.5 + 0.2 * wave(t, 5) : 0.1;
  } else if (q < 7.9) air(7, 0.9, X[5], y1 + 0.8 * T, 0.1, 3.35, 0.1, 0.95, 1.3);
  else if (q < 8.7) {
    bx = 3.35;
    by = 0.09;
    bz = 0.95;
    bs = 1.7;
  } else if (q < 9) {
    bx = 3.35;
    bz = 0.95;
    const k = (q - 8.7) / 0.3;
    bs = mix(1.7, -0.4, k);
    by = 0.17;
  } else if (q < 13.4) {
    const k = smooth(9, 13.4, q);
    bx = mix(3.35, -3.05, k);
    by = 0.19;
    bz = 0.95;
    br = (k * 6.4) / 0.19;
  } else {
    bx = -3.05;
    by = 0.17;
    bz = 0.95;
    bs = 0.1 * wave(t, 1);
  }
  const tilt = on >= 0 || by > y1 ? -0.012 * clamp(bx / 2.7, -1, 1) - 0.01 * imp * Math.sign(bx) : 0,
    sway = 0.006 * wave(t, 0.45),
    an = tilt + sway;
  // the bottom row holds up a ruler
  [...low].forEach((c, i) => {
    const w = FAT[c][0],
      lift = 1.42 + (Y[i] * an) / T,
      str = 0.05 * Math.max(0, wave(t, 1.6, i * 2));
    letter(b, c, 6 + i, Y[i], Lg, cl[i], t + i, {
      T,
      legs: 0.3,
      sq: 0.1 * imp + str * 0.6,
      smile: i === 1 ? -0.3 : 0.4,
      open: i === 3 ? 0.55 + 0.2 * wave(t, 2) : 0,
      wide: i === 3 ? 1.12 : 1,
      arms: [
        [[-w * 0.5 + 0.04, 0.56, 0.02], [-w * 0.36, lift, 0.1], -0.42],
        [[w * 0.5 - 0.04, 0.56, 0.02], [w * 0.36, lift, 0.1], 0.42],
      ],
    });
  });
  b.within({ y: rule, a: an }, () => {
    b.add(
      C.tan,
      [
        [-3.05, 0, 0.06, 0.3],
        [-1, 0, 0.06, 0.3],
        [1, 0, 0.06, 0.3],
        [3.05, 0, 0.06, 0.3],
      ],
      { flat: 0.2, n: [0, 1, 0], kind: 2, lump: 0.1 },
    );
    for (let i = 0; i < 12; i++)
      b.line(
        C.brown,
        [
          [-2.95 + i * 0.535, 0.03, 0.365],
          [-2.95 + i * 0.535, i % 2 ? 0.0 : -0.03, 0.372],
        ],
        0.01,
        { lump: 0 },
      );
  });
  [...top].forEach((c, i) => {
    const w = FAT[c][0],
      sq = on === i ? imp : 0,
      y = y1 + X[i] * an,
      up = [clamp((bx - X[i]) * 0.8, -1, 1), clamp((by - y1 - 0.6 * T) * 1.2, -1, 1)],
      see = by > 1.5 && !env.awake ? { eye: { lx: up[0], ly: up[1] } } : {},
      o = { T, sq, a: an, z: 0.02, smile: 0.6, ...see };
    if (i === 0) {
      const wv = beat(t % 7, 2, 4.6) || q < 1.4 ? 0.22 * wave(t, 2.2) : 0;
      o.arms = [[[-0.33, 0.5, 0.02], [-0.62, 0.82 + Math.abs(wv) * 0.4, 0.06 + wv * 0.2], 0.25 + wv]];
      o.open = q < 1.4 ? 0.7 : 0;
    }
    if (i === 3) {
      o.sleep = !sq && !(q > 4 && q < 4.8);
      o.smile = 0.1;
      o.open = o.sleep ? 0.22 + 0.12 * wave(t, 0.3) : 0.6;
      o.extra = () => {
        if (o.sleep) {
          const k = 0.5 + 0.5 * wave(t, 0.3, -1);
          b.ball('#bfe6f7', 0.13, 0.46 + k * 0.03, 0.24 + k * 0.09, 0.035 + 0.095 * k, { kind: 1, lump: 0 });
        }
      };
    }
    if (i === 5) {
      o.arms = [
        [[-0.35, 0.72, 0.02], [-0.52, 0.42 + 0.16 * wave(t, 1.4) * (on === 5), 0.1], -0.3],
        [[0.36, 0.72, 0.02], [0.66, 0.86 + 0.2 * wave(t, 3) * (on === 5), 0.06], 0.3],
      ];
      o.open = on === 5 ? 0.9 : 0;
      o.wide = on === 5 ? 1.3 : 1;
    }
    if (i === 2) o.arms = [[[0.3, 0.4, 0.06], [0.45, 0.56 + 0.05 * wave(t, 1.1), 0.16], 0.4]];
    if (sq > 0.2) o.sleep = true;
    letter(b, c, i, X[i], y + 0.07 * T, cols[i], t + i * 2, o);
  });
  b.as(20, (h) =>
    b.within(
      {
        x: bx,
        y: by,
        z: bz,
        a: -br * 0.0,
        sy: 1 - (bs + h.sq) * 0.5 + 0.0,
        sx: 1 + (bs + h.sq) * 0.42,
        sz: 1 + (bs + h.sq) * 0.42,
      },
      () => {
        b.ball(C.lime, 0, 0, 0, 0.185);
        if (br) {
          const f = [sin(br), cos(br)];
          for (const k of [-1, 1]) {
            b.ball(
              C.white,
              k * 0.07 + f[0] * -0.05,
              f[0] * -0.12 + 0.02,
              0.1 + 0.07 * f[1],
              f[1] > -0.2 ? 0.06 : 0,
              { kind: 1 },
            );
            b.ball(
              C.black,
              k * 0.07 - f[0] * 0.06,
              f[0] * -0.14 + 0.02,
              0.15 + 0.07 * f[1],
              f[1] > 0 ? 0.03 : 0,
              { kind: 1 },
            );
          }
        } else {
          b.eyes(0, 0.05, 0.13, 0.72, {
            gap: 0.1,
            shut: bs > 1 || blink(t, 3),
            wide: q > 7 && q < 7.9 ? 1.35 : 1,
          });
        }
        b.mouth(0, -0.06, 0.175, 0.09, bs > 1 ? -0.4 : 0.6, q > 7 && q < 7.9 ? 0.9 : 0);
      },
    ),
  );
  crumbs(b, 4, [...cols, ...cl], 26, 4.4, 2.5);
  b.within({ x: -3.9, z: 1.9, y: 0.12, b: 0.5 }, () =>
    b.line(
      C.cream,
      [
        [-0.6, 0, 0],
        [0.8, 0, 0],
      ],
      [0.11, 0.1],
      { kind: 2, lump: 0.1 },
    ),
  );
  b.ball(C.yellow, 3.9, 0.2, 1.8, 0.26);
  b.ball(C.red, 4.35, 0.12, 2.1, 0.16);
  b.line(
    C.sky,
    [
      [2.9, 0.06, 2.3],
      [3.2, 0.06, 2.45],
      [3.6, 0.06, 2.3],
      [4, 0.06, 2.5],
    ],
    0.06,
  );
}

/* ---------- 2. the day job: looking for a needle ---------- */
export function job(b, t, env) {
  const n = env.narrow,
    q = t % 11,
    dig = beat(q, 1, 5.5),
    got = q > 6 && q < 10.2,
    R = rng(8),
    hx = n ? 0.72 : 1.35;
  for (let i = 0; i < 62; i++) {
    const a = R() * TAU,
      r = Math.sqrt(R()),
      y = (1 - r) * 1.05 * R() + 0.08,
      x = hx + cos(a) * r * 1.05,
      z = sin(a) * r * 0.8,
      d = R() * TAU,
      l = 0.22 + 0.2 * R(),
      k = dig && i % 4 === Math.floor(t * 6) % 4 ? 0.25 + 0.4 * R() : 0,
      bend = (R() - 0.5) * 0.3;
    b.line(
      [C.yellow, C.amber, '#ffdf6b', C.tan][i % 4],
      [
        [x - cos(d) * l, y + k + sin(d * 3) * 0.1, z - sin(d) * l * 0.5],
        [x + bend * 0.4, y + k * 1.2 + 0.1, z],
        [x + cos(d) * l, y + k - sin(d * 3) * 0.1, z + sin(d) * l * 0.5],
      ],
      0.048 + 0.02 * R(),
    );
  }
  const nx = got ? hx - 0.35 : hx + 0.15,
    ny = got ? 1.75 + 0.04 * wave(t, 3) : mix(0.75, 1.0, smooth(5.2, 6, q));
  b.within({ x: nx, y: ny, z: 0.55, a: got ? 0.5 + 0.1 * wave(t, 3) : 0.9 }, () => {
    b.add(
      C.grey,
      [
        [0, -0.42, 0, 0.006],
        [0, 0, 0, 0.038],
        [0, 0.34, 0, 0.05],
      ],
      { kind: 1, lump: 0 },
    );
    b.line(
      C.grey,
      [
        [0, 0.3, 0],
        [-0.07, 0.4, 0],
        [0, 0.5, 0],
        [0.07, 0.4, 0],
        [0, 0.3, 0],
      ],
      0.026,
      { kind: 1, lump: 0 },
    );
  });
  const lean = dig ? -0.13 + 0.04 * wave(t, 1.5) : got ? 0.1 + 0.03 * wave(t, 3) : 0,
    jump = got ? Math.max(0, wave(t, 1.5)) * 0.16 : 0;
  b.as(30, (h) =>
    b.within(
      {
        x: (n ? -0.62 : -0.85) + (dig ? 0.1 : 0),
        y: 0.34 + jump,
        a: lean,
        sy: 1 - h.sq * 0.3,
        sx: 1 + h.sq * 0.2,
      },
      () => {
        b.add(C.red, [
          [0, 0, 0, 0.13],
          [0, 0.35, 0, 0.155],
          [0, 0.72, 0, 0.12],
        ]);
        const ring = Array.from({ length: 12 }, (_, i) => {
          const a = -PI / 2 + (i / 11) * TAU;
          return [cos(a) * 0.66, 1.4 + sin(a) * 0.66, 0];
        });
        b.line(C.blue, ring, 0.125);
        b.disc('#d8f2fb', 0, 1.4, -0.02, 0.64, 0.12, { kind: 1, lump: 0.1 });
        // through a lens, one eye is enormous
        const lx = dig ? 0.75 + 0.2 * wave(t, 0.7) : got ? 0.7 : env.look[0],
          ly = dig ? -0.45 : got ? 0.35 : env.look[1],
          sh = blink(t, 2) || h.ouch;
        if (sh) {
          b.disc(C.blue, 0, 1.4, 0.05, 0.5, 0.3);
          b.line(
            C.navy,
            [
              [-0.42, 1.36, 0.22],
              [0, 1.24, 0.26],
              [0.42, 1.36, 0.22],
            ],
            0.04,
          );
        } else {
          b.disc(C.white, 0, 1.4, 0.05, 0.49, 0.42, { kind: 1, lump: 0.1 });
          b.disc(C.teal, lx * 0.16, 1.4 + ly * 0.16, 0.2, 0.25, 0.38, { kind: 1, lump: 0 });
          b.disc(C.black, lx * 0.19, 1.4 + ly * 0.19, 0.275, got ? 0.17 : 0.125, 0.35, { kind: 1, lump: 0 });
          b.ball(C.white, lx * 0.19 - 0.07, 1.4 + ly * 0.19 + 0.08, 0.325, 0.035, { kind: 1, lump: 0 });
        }
        b.mouth(0, 0.58, 0.13, 0.2, 0.7, got ? 0.9 : dig ? 0 : 0.1);
        b.limb(
          C.red,
          [0.13, 0.4, 0.02],
          got
            ? [nx - (n ? -0.62 : -0.75) - 0.02, ny - 0.4 - jump, 0.4]
            : dig
              ? [0.72, 0.5 + 0.2 * wave(t, 3), 0.4]
              : [0.4, 0.12, 0.1],
          got ? 0.2 : -0.25,
          0.055,
          0.1,
          C.white,
        );
        b.limb(
          C.red,
          [-0.13, 0.4, 0.02],
          got ? [-0.62, 0.95 + 0.1 * wave(t, 3), 0.1] : [-0.38, 0.06 + 0.05 * wave(t, 0.5), 0.12],
          got ? -0.2 : 0.3,
          0.055,
          0.1,
          C.white,
        );
        for (const k of [-1, 1]) {
          b.limb(C.red, [k * 0.07, 0.02, 0], [k * 0.15, -0.28 - jump * 0.5, 0.02], k * 0.1, 0.06);
          b.add(
            C.navy,
            [
              [k * 0.15, -0.29, 0.03, 0.07],
              [k * 0.19, -0.29, 0.2, 0.085],
            ],
            { flat: 0.8, n: [0, 1, 0] },
          );
        }
      },
    ),
  );
  b.words(['THE DAY JOB'], {
    z: 2.05,
    y: 0.05,
    h: n ? 0.34 : 0.42,
    r: n ? 0.044 : 0.055,
    c: [C.navy, C.red, C.violet],
  });
  crumbs(b, 9, [C.yellow, C.amber], 10, 3);
}

/* ---------- 3. the studio ---------- */
const spark = (b, x, y, z, s, t, on = 1) => {
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3 + (Math.floor(t * 6) % 2) * 0.26,
      l = s * (1 + 0.22 * sin(t * 31 + i * 2));
    b.line(
      i % 2 ? C.amber : C.ivory,
      [
        [x + cos(a) * s * 0.12, y + sin(a) * s * 0.12, z],
        [x + cos(a) * l, y + sin(a) * l, z],
      ],
      [s * 0.2, s * 0.17],
      { kind: on ? 4 : 0, lump: 0.3 },
    );
  }
  b.ball(C.orange, x, y, z + 0.04, s * 0.24, { kind: on ? 4 : 0 });
};
const badge = (b, y, egg = 0, hue = C.orange) => {
  b.disc(C.ivory, 0, y, -0.95, 1.72, 0.07, { lump: egg ? 2.4 : 0.5 });
  b.disc(egg ? C.yellow : hue, egg * 0.25, y + egg * 0.1, -0.85, egg ? 0.85 : 1.52, egg ? 0.5 : 0.07, {
    lump: 0.5,
  });
};
const TOP = 1.06,
  bench2 = (b, env) => {
    const w = env.narrow ? 1.95 : 2.75,
      wood = ['#d79a55', '#c98a45', '#dba362'];
    for (let i = 0; i < 3; i++)
      b.line(
        wood[i],
        [
          [-w, TOP - 0.15, -0.98 + i * 0.33],
          [0, TOP - 0.16, -0.98 + i * 0.33],
          [w, TOP - 0.15, -0.98 + i * 0.33],
        ],
        0.17,
        { lump: 0.6 },
      );
    for (const k of [-1, 1]) {
      b.limb('#b3773a', [k * w * 0.8, TOP - 0.2, -0.35], [k * w * 0.86, 0.08, -0.25], 0, 0.13);
      b.limb('#a56b33', [k * w * 0.8, TOP - 0.2, -0.95], [k * w * 0.86, 0.08, -1.0], 0, 0.12);
    }
  };
const bombFig = (b, t, env) => {
  const e = env.bang,
    hot = e >= 0 ? smooth(0, 0.55, e) : 0,
    sh = (0.012 + 0.05 * hot) * (Math.floor(t * 12) % 2 ? 1 : -1);
  b.as(40, (h) =>
    b.within(
      { x: sh, y: 0.28, s: 1 + hot * 0.28, sy: 1 - h.sq * 0.2 + 0.015 * wave(t, 1.4), sx: 1 + h.sq * 0.15 },
      () => {
        b.ball(C.black, 0, 0.92, 0, 0.92, { lump: 0.55 });
        b.within({ x: 0.42, y: 1.68, a: -0.5 }, () => {
          b.add('#2a2930', [
            [0, -0.05, 0, 0.24],
            [0, 0.15, 0, 0.24],
          ]);
        });
        const k = clamp(1 - hot * 0.8);
        b.line(
          C.cream,
          [
            [0.5, 1.86, 0],
            [0.66, 2.1, 0.03],
            [mix(0.6, 0.92, k), mix(2.0, 2.24, k), 0],
            [mix(0.66, 1.16, k), mix(2.1, 2.2, k), 0],
          ],
          0.06,
        );
        spark(b, mix(0.66, 1.2, k), mix(2.12, 2.22, k), 0.02, 0.27 * (1 + hot * 0.6), t);
        b.line(
          C.ivory,
          [
            [-0.62, 1.38, 0.62],
            [-0.5, 1.2, 0.75],
            [-0.62, 1.08, 0.74],
            [-0.44, 0.92, 0.84],
            [-0.56, 0.78, 0.8],
          ],
          0.034,
        );
        const w = 1.35 + hot * 0.35;
        b.eyes(0.12, 1.1, 0.8, 2.0, {
          gap: 0.125,
          wide: w * 0.92,
          brow: C.grey,
          mood: 1,
          lx: hot ? 0.8 : clamp(env.look[0] * 0.6 + (t % 4 > 2 ? 0.6 : 0), -1, 1),
          ly: hot ? 1 : clamp(env.look[1] * 0.6 + (t % 4 > 2 ? 0.7 : 0), -1, 1),
          shut: h.ouch,
        });
        const wob = Math.floor(t * 12) % 2 ? 0.03 : -0.03;
        b.line(
          C.ivory,
          [
            [-0.12, 0.62 + wob, 0.87],
            [0.0, 0.66 - wob, 0.89],
            [0.12, 0.62 + wob, 0.9],
            [0.24, 0.66 - wob, 0.88],
            [0.36, 0.62 + wob, 0.84],
          ],
          0.035 + hot * 0.03,
        );
        const d = (t * 0.5) % 1;
        b.add(
          C.sky,
          [
            [0.62, 1.5 - d * 0.5, 0.62 + 0.1 * d, 0.02],
            [0.64, 1.42 - d * 0.5, 0.66 + 0.1 * d, 0.06],
          ],
          { kind: 1, lump: 0 },
        );
        for (const k of [-1, 1]) {
          b.limb(
            C.black,
            [k * 0.84, 0.9, 0.2],
            hot ? [k * 0.75, 1.72, 0.35] : [k * 0.55, 0.28 + 0.02 * wave(t, 5, k), 0.86],
            hot ? k * 0.4 : -k * 0.5,
            0.07,
            0.13,
            C.ivory,
          );
          b.limb(C.black, [k * 0.3, 0.1, 0], [k * 0.34, -0.2, 0.05], 0, 0.085);
          b.add(
            C.orange,
            [
              [k * 0.34, -0.2, 0.04, 0.1],
              [k * 0.42, -0.2, 0.3, 0.125],
            ],
            { flat: 0.75, n: [0, 1, 0] },
          );
        }
      },
    ),
  );
};
const duckFig = (b, t) => {
  const q = Math.max(0, wave(t, 1.2)),
    g = beat(t % 2.4, 1, 1.5);
  b.as(40, (h) =>
    b.within(
      { y: 0.28 + q * 0.08, sy: 1 - h.sq * 0.25 + q * 0.03, sx: 1 + h.sq * 0.2, a: 0.04 * wave(t, 0.6) },
      () => {
        b.add(C.yellow, [
          [-0.72, 0.62, -0.02, 0.3],
          [-0.25, 0.55, 0, 0.62],
          [0.35, 0.6, 0, 0.56],
          [0.6, 0.85, 0, 0.36],
        ]);
        b.add(C.yellow, [
          [-0.75, 0.7, 0, 0.28],
          [-1.02, 1.02, 0, 0.1],
          [-1.0, 1.2, 0, 0.04],
        ]);
        b.ball(C.yellow, 0.52, 1.42, 0.02, 0.43);
        b.add(
          C.amber,
          [
            [0.28, 0.62, 0.52, 0.1],
            [-0.1, 0.52, 0.62, 0.26],
            [-0.55, 0.66, 0.5, 0.06],
          ],
          { flat: 0.4 },
        );
        b.add(
          C.orange,
          [
            [0.62, 1.36, 0.36, 0.18],
            [0.7, 1.34 + (g ? 0.05 : 0), 0.62, 0.13],
          ],
          { flat: 0.4, n: [0, 1, 0.1] },
        );
        b.add(
          C.orange,
          [
            [0.62, 1.29, 0.34, 0.15],
            [0.68, 1.24 - (g ? 0.09 : 0), 0.55, 0.1],
          ],
          { flat: 0.4, n: [0, 1, 0.1] },
        );
        b.eyes(0.52, 1.56, 0.34, 1.5, {
          gap: 0.13,
          wide: 1.12,
          shut: blink(t, 5) || h.ouch,
          brow: C.black,
          mood: 1,
        });
        b.line(
          C.cream,
          [
            [0.42, 1.8, 0],
            [0.36, 2.0, 0.02],
            [0.5, 2.12, 0],
          ],
          0.05,
        );
        spark(b, 0.54, 2.16, 0, 0.13, t);
        for (const k of [-1, 1]) {
          b.limb(C.orange, [k * 0.2, 0.12, 0.1], [k * 0.22, -0.2, 0.12], 0, 0.06);
          b.add(
            C.orange,
            [
              [k * 0.22, -0.23, 0.1, 0.06],
              [k * 0.26, -0.24, 0.36, 0.16],
            ],
            { flat: 0.3, n: [0, 1, 0] },
          );
        }
      },
    ),
  );
};
const place = (env, x, s, f) => (b) =>
  b.within({ x: env.narrow ? x * 0.62 : x, y: TOP, z: -0.62, s: env.narrow ? s * 0.88 : s }, () => f(b));
export function studio(b, t, env) {
  // the workshop: a cat, a bomb, a penguin, and the three letters they have finished
  const hot = env.bang >= 0 ? smooth(0, 0.55, env.bang) : 0;
  badge(b, 2.2);
  bench2(b, env);
  place(env, -1.92, 0.74, (b) => kitty(b, t, env))(b);
  place(env, 0.05, 0.8, (b) => bombFig(b, t, env))(b);
  place(env, 2.1, 0.98, (b) => fizz(b, t, env))(b);
  tiles(b, 'CAT', t, env, { shake: hot });
  crumbs(b, 12, [C.black, C.orange, C.ivory], 8, 3);
}
const smoke = (b, x, y, z, t, d) => {
  const p = [];
  for (let i = 0; i < 9; i++) {
    const k = i / 8,
      a = k * 9 - t * 2.6;
    p.push([
      x + d * k * 0.12 + Math.sin(a) * (0.05 + 0.13 * k),
      y + k * 1.5,
      z + Math.cos(a) * 0.06,
      0.055 + 0.1 * Math.sin(k * 2.7),
    ]);
  }
  b.add('#ece7dd', p, { lump: 0.9 });
};
// what the bang leaves: the cat has found work, a duck has hatched in a crate, or there is nothing but a pair of shoes. The letters come down as whatever it was
export const after = [
  (b, t, env) => {
    badge(b, 2.2, 0, C.pink);
    bench2(b, env);
    place(env, -0.42, 0.98, (b) => kitty(b, t, env, 1))(b);
    place(env, 2.1, 0.98, (b) => fizz(b, t, env))(b);
    tiles(b, 'CATER', t, env, { rain: 1 });
    crumbs(b, 12, [C.black, C.orange, C.ivory], 16, 3);
  },
  (b, t, env) => {
    badge(b, 2.2, 1);
    bench2(b, env);
    place(env, -1.92, 0.74, (b) => kitty(b, t, env))(b);
    place(env, 0.1, 0.84, (b) => {
      b.within({ y: 0.2 }, () => duckFig(b, t));
      const W = 1.05;
      for (const y of [0.18, 0.5])
        b.line(
          '#c98a45',
          [
            [-W, y, 0.78],
            [0, y + 0.01, 0.8],
            [W, y, 0.78],
          ],
          0.15,
          { flat: 0.5 },
        );
      for (const k of [-1, 1]) {
        b.line(
          '#b3773a',
          [
            [k * W, 0.05, 0.86],
            [k * W, 0.68, 0.86],
          ],
          0.11,
          { flat: 0.6 },
        );
        b.line(
          '#b3773a',
          [
            [k * W, 0.34, 0.7],
            [k * W, 0.34, -0.5],
          ],
          0.24,
          { flat: 0.4, n: [1, 0, 0] },
        );
      }
    })(b);
    place(env, 2.1, 0.98, (b) => fizz(b, t, env))(b);
    tiles(b, 'CRATE', t, env, { rain: 1 });
    crumbs(b, 12, [C.black, C.orange, C.ivory], 16, 3);
  },
  (b, t, env) => {
    badge(b, 2.2);
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * TAU + 0.2,
        l = 0.75 + (0.5 * ((i * 7) % 5)) / 5;
      b.add(
        '#2b2622',
        [
          [cos(a) * 0.2, 2.12 + sin(a) * 0.2, -0.74, 0.32],
          [cos(a) * l * 0.7, 2.12 + sin(a) * l * 0.7, -0.75, 0.2],
          [cos(a) * l * 1.3, 2.12 + sin(a) * l * 1.3, -0.76, 0.03],
        ],
        { flat: 0.2 },
      );
    }
    bench2(b, env);
    place(env, -1.92, 0.74, (b) => kitty(b, t, env, 0, 1))(b);
    place(env, 0.05, 0.98, (b) => {
      for (const k of [-1, 1]) {
        b.as(40 + k, (h) =>
          b.within({ y: 0.02, sy: 1 - h.sq * 0.4 }, () => {
            b.add(
              C.orange,
              [
                [k * 0.34, 0.12, 0.04, 0.13],
                [k * 0.42, 0.1, 0.34, 0.17],
              ],
              { flat: 0.8, n: [0, 1, 0] },
            );
            b.ball('#1a1410', k * 0.33, 0.24, 0.02, 0.085, { flat: 0.3, n: [0, 1, 0] });
          }),
        );
        smoke(b, k * 0.33, 0.32, 0.02, t + k * 0.4, k);
      }
    })(b);
    place(env, 2.1, 0.98, (b) => fizz(b, t, env))(b);
    tiles(b, 'TRACE', t, env, { rain: 1 });
    crumbs(b, 12, [C.black, C.orange, C.ivory], 22, 3);
  },
];
export function bang(b, t, env) {
  const y = env.narrow ? 2.0 : 1.5;
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * TAU,
      l = i % 2 ? 2.3 : 1.7,
      z = 0.1 + (i % 3) * 0.1;
    b.add(
      [C.orange, C.yellow, C.ivory][i % 3],
      [
        [cos(a) * 0.3, y + sin(a) * 0.3, z, 0.3],
        [cos(a) * l * 0.6, y + sin(a) * l * 0.6, z, 0.17],
        [cos(a) * l, y + sin(a) * l, z, 0.02],
      ],
      { flat: 0.5 },
    );
  }
  for (let i = 0; i < 3; i++)
    b.within(
      { x: (i - 1) * 2.1, y: y + 1.0 + (i % 2) * 0.5, z: 1.2, a: [0.7, -0.4, -0.9][i], s: 0.62 },
      () => {
        b.line(
          C.yellow,
          [
            [-0.2, 0.5, 0],
            [0.2, 0.5, 0],
          ],
          0.5,
          { flat: 0.4, lump: 0.6 },
        );
        write(['CAT'[i]], { height: 1 }).strokes.forEach((q) =>
          b.line(
            C.navy,
            q.map((p) => [p[0] * 0.5, 0.5 + p[1] * 0.52, 0.24]),
            0.08,
            { sharp: 1 },
          ),
        );
      },
    );
  b.words(['BANG'], { y: y - 0.42, z: 1, h: 0.85, r: 0.13, c: [C.red], gap: 0.34, wob: 0.06 });
}

/* the penguin, the letters and the cat */
const fizz = (b, t, env) =>
  b.as(50, (h) => {
    const fl = Math.abs(wave(t, 1.6));
    b.within({ y: 0.17, sy: 1 - h.sq * 0.3, sx: 1 + h.sq * 0.25, a: 0.05 * wave(t, 0.8) }, () => {
      b.add(C.sky, [
        [0, 0.3, 0, 0.33],
        [0, 0.62, 0, 0.33],
        [0, 0.92, 0, 0.27],
      ]);
      b.add(
        C.white,
        [
          [0, 0.32, 0.23, 0.22],
          [0, 0.58, 0.22, 0.2],
        ],
        { flat: 0.75 },
      );
      b.eyes(0, 0.95, 0.2, 1.05, { gap: 0.11, shut: blink(t, 7) || h.ouch });
      b.add(
        C.orange,
        [
          [0, 0.8, 0.24, 0.085],
          [0, 0.77, 0.4, 0.02],
        ],
        { flat: 0.7, n: [0, 1, 0] },
      );
      for (const k of [-1, 1]) {
        b.add(
          C.blue,
          [
            [k * 0.28, 0.72, 0, 0.09],
            [k * (0.42 + fl * 0.16), 0.5 + fl * 0.25, 0.02, 0.09],
            [k * (0.48 + fl * 0.25), 0.34 + fl * 0.42, 0.03, 0.05],
          ],
          { flat: 0.5, n: [k, 0, 0] },
        );
        b.add(
          C.orange,
          [
            [k * 0.13, -0.06, 0.08, 0.06],
            [k * 0.17, -0.08, 0.3, 0.11],
          ],
          { flat: 0.4, n: [0, 1, 0] },
        );
      }
    });
  });
const tiles = (b, text, t, env, { rain = 0, shake = 0 } = {}) => {
  const n = text.length,
    s = env.narrow ? (n > 3 ? 0.73 : 0.98) : n > 3 ? 0.94 : 1.0,
    W = 1.04;
  [...text].forEach((c, i) => {
    const at = 0.15 + ((i * 3) % n) * 0.26,
      late = rain ? smooth(at, at + 0.4, t) : 1,
      y = late < 1 ? 5.2 * (1 - late * late) : 0,
      land = rain ? Math.max(0, 1 - Math.abs(t - at - 0.45) * 6) : 0,
      mad = shake * (Math.floor(t * 12 + i) % 2 ? 0.05 : -0.05),
      extra = i > 2;
    b.as(51 + i, (h) =>
      b.within(
        {
          x: (i - (n - 1) / 2) * W * s + mad,
          y: 0.12 + y + 0.02 * wave(t, 0.7, i) + shake * 0.12 * Math.abs(sin(t * 20 + i)),
          z: 0.72,
          s,
          a: 0.03 * sin(i * 5) + 0.02 * wave(t, 0.5, i) + mad + (1 - late) * (i % 2 ? 1.4 : -1.2),
          sy: 1 - (h.sq + land) * 0.22,
          sx: 1 + (h.sq + land) * 0.12,
        },
        () => {
          const e = 0.3;
          for (const k of [-1, 1, 0]) {
            b.line(
              extra ? '#d3e6f2' : C.amber,
              [
                [-0.21, 0.5 + k * 0.21, 0],
                [0.21, 0.5 + k * 0.21, 0],
              ],
              0.275,
              { flat: 0.62, lump: 0.5 },
            );
            b.line(
              extra ? C.white : C.yellow,
              [
                [-0.19, 0.5 + k * 0.19, 0.1],
                [0.19, 0.5 + k * 0.19, 0.1],
              ],
              0.205,
              { flat: 0.55, lump: 0.5 },
            );
          }
          const g = write([c], { height: 1 });
          g.strokes.forEach((q) =>
            b.line(
              C.navy,
              q.map((p) => [p[0] * 0.5, 0.5 + p[1] * 0.52, 0.235]),
              0.078,
              { sharp: 1 },
            ),
          );
        },
      ),
    );
  });
};
const kitty = (b, t, env, serve = 0, shock = 0) =>
  b.as(56, (h) => {
    const tail = wave(t, 0.6),
      bl = blink(t, 8) || h.ouch,
      F = C.orange,
      D = '#c8400f';
    b.within({ y: 0.06, sy: 1 - h.sq * 0.25 + 0.012 * wave(t, 0.9), sx: 1 + h.sq * 0.2 }, () => {
      if (serve) {
        b.add(F, [
          [0, 0.5, 0, 0.36],
          [0, 0.95, 0, 0.4],
          [0, 1.3, 0, 0.3],
        ]);
        for (const k of [-1, 1]) {
          b.limb(F, [k * 0.18, 0.35, 0], [k * 0.2, 0.06, 0.03], 0, 0.11);
          b.add(
            C.black,
            [
              [k * 0.2, 0.05, 0.03, 0.09],
              [k * 0.25, 0.05, 0.24, 0.11],
            ],
            { flat: 0.7, n: [0, 1, 0] },
          );
        }
        b.add(
          C.white,
          [
            [0, 0.75, 0.26, 0.18],
            [0, 1.15, 0.27, 0.17],
          ],
          { flat: 0.6 },
        );
        for (const k of [-1, 1])
          b.add(
            C.red,
            [
              [0, 1.38, 0.34, 0.05],
              [k * 0.2, 1.38 + 0.04 * k, 0.34, 0.11],
            ],
            { flat: 0.6 },
          );
        b.ball(C.red, 0, 1.38, 0.38, 0.06);
      } else {
        b.add(F, [
          [-0.05, 0.42, 0, 0.52],
          [0, 0.72, 0.02, 0.46],
          [0.02, 1.1, 0, 0.33],
        ]);
        b.add(
          C.cream,
          [
            [-0.02, 0.5, 0.44, 0.27],
            [0.01, 0.92, 0.31, 0.2],
          ],
          { flat: 0.5 },
        );
        for (const k of [-1, 1]) {
          b.add(F, [
            [k * 0.2, 0.6, 0.3, 0.12],
            [k * 0.2, 0.15, 0.46, 0.13],
            [k * 0.22, 0.1, 0.6, 0.12],
          ]);
          b.add(F, [
            [k * 0.48, 0.28, 0.05, 0.26],
            [k * 0.5, 0.12, 0.35, 0.14],
          ]);
        }
      }
      b.add(F, [
        [-0.4, 0.3, -0.15, 0.13],
        [-0.95, 0.3, -0.1, 0.125],
        [-1.15 + tail * 0.12, 0.8, -0.05, 0.12],
        [-0.95 + tail * 0.3, 1.25, 0, 0.1],
      ]);
      b.within({ y: serve ? 1.72 : 1.55, a: 0.06 * wave(t, 0.5) }, () => {
        b.add(F, [
          [-0.13, 0, 0, 0.43],
          [0.13, 0, 0, 0.43],
        ]);
        for (const k of [-1, 1]) {
          b.add(
            F,
            [
              [k * 0.32, 0.22, 0, 0.2],
              [k * 0.42, 0.5, 0, 0.1],
              [k * 0.45, 0.6, 0, 0.02],
            ],
            { flat: 0.6 },
          );
          b.add(
            C.rose,
            [
              [k * 0.33, 0.28, 0.09, 0.1],
              [k * 0.41, 0.47, 0.06, 0.03],
            ],
            { flat: 0.4 },
          );
          for (const j of [0, 1])
            b.line(
              D,
              [
                [k * 0.5, 0.02 - j * 0.16, 0.16],
                [k * 0.34, 0.02 - j * 0.14, 0.33],
              ],
              0.035,
            );
          for (const j of [-1, 0, 1])
            b.line(
              C.white,
              [
                [k * 0.18, -0.13 + j * 0.03, 0.42],
                [k * 0.62, -0.1 + j * 0.11 + 0.02 * tail, 0.4],
              ],
              0.012,
              { lump: 0 },
            );
        }
        for (const j of [-1, 0, 1])
          b.line(
            D,
            [
              [j * 0.11, 0.4, 0.16],
              [j * 0.1, 0.26, 0.34],
            ],
            0.04,
          );
        if (serve || bl) b.eyes(0, 0.06, 0.38, 1.7, { gap: 0.12, shut: true });
        else
          b.eyes(0, 0.06, 0.33, 1.75 + shock * 0.35, {
            gap: 0.115 + shock * 0.02,
            lx: shock ? 0.8 : undefined,
            ly: shock ? -0.2 : undefined,
          });
        b.add(
          C.cream,
          [
            [-0.09, -0.13, 0.36, 0.12],
            [0.09, -0.13, 0.36, 0.12],
          ],
          { flat: 0.8 },
        );
        b.add(C.pink, [
          [-0.03, -0.05, 0.49, 0.035],
          [0.03, -0.05, 0.49, 0.035],
        ]);
        b.mouth(0, -0.19, 0.47, 0.16, 0.8, shock ? 0.8 : beat(t % 5, 3, 3.6) ? 0.5 : 0);
      });
      if (serve) {
        b.limb(F, [-0.32, 1.15, 0.05], [-0.48, 0.72, 0.34], 0.3, 0.09, 0.13);
        const y = 1.42 + 0.02 * wave(t, 1.3),
          a = 0.06 * wave(t, 0.65);
        b.limb(F, [0.32, 1.15, 0.05], [0.82, y - 0.06, 0.22], 0.4, 0.09, 0.13);
        b.within({ x: 0.86, y: y + 0.06, z: 0.24, a }, () => {
          b.add(C.grey, [[0, 0, 0, 0.56]], { flat: 0.1, n: [0, 1, 0], kind: 1, lump: 0.2 });
          const o = beat(t % 5, 2.2, 4.2) ? 1 : 0;
          b.within({ x: -0.05 * o, y: 0.34 * o, a: 0.5 * o }, () => {
            b.add(
              '#cfd6de',
              [
                [0, 0.06, 0, 0.4],
                [0, 0.16, 0, 0.39],
                [0, 0.28, 0, 0.3],
              ],
              { kind: 1, lump: 0.2 },
            );
            b.ball('#cfd6de', 0, 0.6, 0, 0.055, { kind: 1 });
          });
          b.add(
            C.pink,
            [
              [-0.12, 0.12, 0.05, 0.11],
              [0.05, 0.14, 0.05, 0.13],
              [0.2, 0.13, 0.05, 0.06],
            ],
            {},
          );
          b.eyes(-0.12, 0.18, 0.13, 0.5, { gap: 0.1 });
        });
      }
    });
  });

/* ---------- 5. talks ---------- */
export function talks(b, t, env) {
  const n = env.narrow,
    sc = n ? 0.72 : 1,
    talk = Math.floor(t * 7.3) % 3,
    em = wave(t, 0.7),
    sx = n ? 0 : 0.35,
    up = n ? 0.5 : 0;
  b.within({ x: sx * 1.6, y: 1.85 + up, z: -0.8, s: sc }, () => {
    slab(b, 0, 0, 0, 1.92, 0.72, 4, C.cream);
    for (const [a, c] of [
      [
        [-2.2, 0.98],
        [2.2, 0.98],
      ],
      [
        [-2.2, -0.98],
        [2.2, -0.98],
      ],
      [
        [-2.22, -0.98],
        [-2.22, 0.98],
      ],
      [
        [2.22, -0.98],
        [2.22, 0.98],
      ],
    ])
      b.line(
        C.brown,
        [
          [...a, 0.03],
          [...c, 0.03],
        ],
        0.1,
        { kind: 2, lump: 0.4 },
      );
    b.words(['TALKS'], {
      y: -0.4,
      z: 0.12,
      h: 0.8,
      r: 0.11,
      c: [C.red, C.blue, C.green, C.violet, C.orange],
      gap: 0.3,
    });
  });
  b.as(60, (h) =>
    b.within(
      {
        x: n ? -0.75 : -2.15,
        y: 0.05 + up * 0.6,
        z: 0.1,
        s: n ? 0.82 : 1,
        sy: 1 - h.sq * 0.3 + 0.02 * wave(t, 1.4),
        sx: 1 + h.sq * 0.2,
        a: 0.05 * em,
      },
      () => {
        b.add(C.teal, [
          [0, 0.34, 0, 0.36],
          [0, 0.9, 0, 0.4],
          [0.02, 1.5, 0, 0.4],
          [0.02, 1.72, 0, 0.34],
        ]);
        b.eyes(0.1, 1.72, 0.33, 1.7, {
          gap: 0.12,
          shut: blink(t, 9) || h.ouch,
          brow: C.navy,
          mood: talk ? 0.4 : -0.3,
        });
        b.mouth(0.12, 1.32, 0.39, 0.34, 0.2, [0.12, 0.55, 0.95][talk]);
        b.limb(C.teal, [0.36, 1.1, 0.1], [0.95, 1.45 + 0.28 * em, 0.3], -0.3, 0.085, 0.13, C.white);
        b.limb(C.teal, [-0.36, 1.1, 0.1], [-0.62, 0.75 - 0.15 * em, 0.35], 0.3, 0.085, 0.13, C.white);
        b.within({ x: 0.3, z: 0.62 }, () => {
          b.add(
            C.tan,
            [
              [0, 0.12, 0, 0.16],
              [0, 0.72, 0, 0.15],
            ],
            { kind: 2, lump: 0.1 },
          );
          b.add(
            C.tan,
            [
              [-0.28, 0.86, 0, 0.26],
              [0.28, 0.86, 0, 0.26],
            ],
            { flat: 0.22, n: [0, 0.8, 0.6], kind: 2, lump: 0.1 },
          );
          b.line(
            C.grey,
            [
              [0.3, 0.9, 0.1],
              [0.38, 1.1, 0.05],
              [0.26, 1.22, 0],
            ],
            0.022,
            { kind: 1 },
          );
          b.ball(C.black, 0.24, 1.24, 0, 0.07);
        });
      },
    ),
  );
  const cols = [C.pink, C.amber, C.lime, C.violet, C.sky, C.red, C.yellow, C.green, C.orange];
  for (let i = 0; i < 9; i++) {
    const row = i < 5 ? 0 : 1,
      k = row ? i - 5 : i,
      x = (k - (row ? 1.5 : 2)) * (n ? 0.82 : 1.2) + (n ? 0 : 0.02),
      z = 1.1 + row * 0.62,
      no = i === 3,
      up2 = i === 6 && beat(t % 6, 2, 5),
      y = 0.2 + (no ? -0.03 + 0.02 * wave(t, 0.3) : 0.03 * Math.max(0, wave(t, 1.1, i * 1.7)));
    b.as(61 + i, (h) =>
      b.within(
        {
          x,
          y,
          z,
          s: n ? 0.62 : 0.82,
          a: no ? 0.32 : 0.06 * wave(t, 0.5, i),
          sy: 1 - h.sq * 0.35,
          sx: 1 + h.sq * 0.3,
        },
        () => {
          b.add(cols[i], [
            [0, -0.12, 0, 0.26],
            [0, 0.2, 0, 0.25],
            [0, 0.32, 0, 0.22],
          ]);
          for (const k of [-1, 1])
            if (i % 3 !== 1)
              b.ball(cols[i], k * (i % 3 ? 0.15 : 0.24), i % 3 ? 0.55 : 0.32, 0, i % 3 ? 0.075 : 0.085);
          if (i % 3 === 1)
            b.add(
              C.navy,
              [
                [0, 0.5, 0, 0.24],
                [0, 0.56, 0, 0.17],
              ],
              { flat: 0.7, n: [0, 1, 0] },
            );
          if (up2) b.limb(cols[i], [0.22, 0.1, 0], [0.36, 0.78 + 0.04 * wave(t, 3), 0], 0.1, 0.06, 0.09);
        },
      ),
    );
  }
}

/* ---------- 6. writing ---------- */
export function writing(b, t, env) {
  const n = env.narrow,
    q = t % 13,
    till = q < 1 ? 0 : q < 8 ? smooth(1, 8, q) * 1.02 : q < 10.5 ? 1 : 1 - smooth(10.5, 12.6, q),
    rub = q > 10.3 && q < 12.8,
    h = n ? 0.8 : 1.08,
    tx = ['BLOG'],
    y0 = n ? 1.15 : 0.72,
    back = -0.3;
  slab(b, 0, y0 + h * 0.5, back - 0.04, n ? 1.55 : 2.15, n ? 0.72 : 0.95, 5, C.white);
  for (let i = 0; i < 4; i++)
    b.line(
      C.rose,
      [
        [n ? -1.6 : -2.2, y0 - 0.22 + i * h * 0.48, back + 0.07],
        [n ? 1.6 : 2.2, y0 - 0.22 + i * h * 0.48, back + 0.07],
      ],
      0.016,
      { lump: 0 },
    );
  const w = write(tx, { height: 1, gap: 0.34 }),
    all = w.strokes,
    len = all.map((s) =>
      s.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0), 0),
    ),
    sum = len.reduce((a, c) => a + c, 0);
  let left = till * sum,
    tip = [all[0][0][0], all[0][0][1]];
  all.forEach((s, i) => {
    const f = clamp(left / len[i]);
    left -= len[i];
    if (f <= 0.02) {
      b.add(C.blue, [[0, 0, 0, 0]]);
      return;
    }
    let d = f * len[i],
      pts = [s[0]];
    for (let j = 1; j < s.length; j++) {
      const l = Math.hypot(s[j][0] - s[j - 1][0], s[j][1] - s[j - 1][1]);
      if (d >= l) {
        pts.push(s[j]);
        d -= l;
      } else {
        pts.push([mix(s[j - 1][0], s[j][0], d / l), mix(s[j - 1][1], s[j][1], d / l)]);
        break;
      }
    }
    tip = pts.at(-1);
    b.line(
      [C.blue, C.red, C.green, C.violet][w.of[i]],
      pts.map((p) => [p[0] * h, y0 + (p[1] + 0.5) * h, back + 0.13]),
      0.085 * h,
      { sharp: 1 },
    );
  });
  const X = tip[0] * h,
    Y = y0 + (tip[1] + 0.5) * h,
    busy = q > 1 && q < 8,
    lean = -0.62 + 0.07 * wave(t, busy ? 2.4 : 0.5),
    rest = smooth(8, 8.8, q) * (1 - smooth(10, 10.4, q));
  b.as(70, (hh) =>
    b.within(
      {
        x: mix(X, n ? 1.3 : 2.5, rest),
        y: mix(Y, 0.72, rest) + rest * Math.max(0, wave(t, 1.3)) * 0.12,
        z: back + 0.24 + rest * 0.6,
        a: rub ? 2.5 : mix(lean, -0.08, rest),
        s: n ? 0.8 : 1,
        sy: 1 - hh.sq * 0.2,
        sx: 1 + hh.sq * 0.2,
      },
      () => {
        const o = rub ? -2.28 : 0;
        b.within({ y: o }, () => {
          b.add(
            C.black,
            [
              [0, 0.02, 0, 0.015],
              [0, 0.14, 0, 0.055],
            ],
            { lump: 0 },
          );
          b.add(
            C.tan,
            [
              [0, 0.12, 0, 0.055],
              [0, 0.46, 0, 0.2],
            ],
            { kind: 2, lump: 0.2 },
          );
          b.add(C.yellow, [
            [0, 0.48, 0, 0.205],
            [0, 1.1, 0, 0.215],
            [0, 1.74, 0, 0.21],
          ]);
          b.add(
            C.grey,
            [
              [0, 1.76, 0, 0.22],
              [0, 1.94, 0, 0.22],
            ],
            { kind: 1, lump: 0.2 },
          );
          b.add(C.pink, [
            [0, 1.98, 0, 0.2],
            [0, 2.16, 0, 0.19],
          ]);
          const f = rub ? -1 : 1;
          b.within({ y: 1.28, sy: f, sx: f }, () => {
            b.eyes(0, 0.1, 0.19, 1.35, {
              gap: 0.11,
              shut: blink(t, 11) || hh.ouch,
              lx: busy ? -0.5 : undefined,
              ly: busy ? -0.9 : undefined,
            });
            b.mouth(0, -0.14, 0.2, 0.16, 0.7, busy ? 0.3 : rub ? 0.7 : 0);
          });
          for (const k of [-1, 1])
            b.limb(
              C.yellow,
              [k * 0.2, 1.0, 0],
              [k * 0.52, 0.78 + 0.1 * wave(t, 1.8, k), 0.15],
              k * 0.3,
              0.05,
              0.09,
              C.white,
            );
        });
      },
    ),
  );
  b.words(['WRITING'], {
    z: 2.05,
    y: 0.05,
    h: n ? 0.32 : 0.42,
    r: n ? 0.045 : 0.056,
    c: [C.violet, C.blue, C.red],
  });
  crumbs(b, 21, [C.pink, C.white, C.yellow], 12, 3);
}

/* ---------- 7. the end ---------- */
export function end(b, t, env) {
  const n = env.narrow,
    q = t % 9,
    down = q < 5 ? 0 : q < 5.35 ? smooth(5, 5.3, q) : q < 6.2 ? 1 : 1 - smooth(6.2, 6.8, q),
    flat = q < 5.2 ? 0 : q < 7.2 ? 1 : 1 - smooth(7.2, 7.5, q),
    y0 = n ? 0.85 : 0,
    cols = [C.white, C.blue, C.yellow, C.violet, C.lime, C.red];
  b.words(['THE', 'END'], {
    y: 0.75 + y0,
    z: -0.35,
    h: n ? 0.82 : 1.0,
    r: n ? 0.13 : 0.16,
    gap: 0.42,
    lead: 1.42,
    c: cols,
    wob: 0.04,
  });
  const pop = q > 7.3 && q < 7.8 ? sin((q - 7.3) * TAU) * 0.5 : 0;
  b.as(80, (h) =>
    b.within(
      {
        x: 0,
        y: 0.05,
        z: 0.85,
        sy: 1 - flat * 0.8 + pop - h.sq * 0.4,
        sx: 1 + flat * 0.75 - pop * 0.4 + h.sq * 0.3,
        sz: 1 + flat * 0.6,
      },
      () => {
        b.add(C.pink, [
          [-0.14, 0.4, 0, 0.4],
          [0.14, 0.42, 0, 0.4],
        ]);
        b.eyes(0, 0.58, 0.33, 1.7, {
          gap: 0.13,
          wide: q > 4.2 && q < 5.2 ? 1.35 : 1,
          shut: (flat > 0.5 && q < 6.8) || blink(t, 12) || h.ouch,
          ly: q > 3.8 && q < 5.2 ? 1 : undefined,
          lx: q > 3.8 && q < 5.2 ? 0 : undefined,
        });
        b.mouth(0, 0.28, 0.4, 0.26, q > 3.8 && q < 5.2 ? -0.6 : 0.8, q > 4.2 && q < 5.2 ? 0.6 : 0);
        for (const k of [-1, 1])
          b.limb(
            C.pink,
            [k * mix(0.46, 0.24, flat), 0.4, 0.05],
            [k * (0.8 + 0.05 * wave(t, 2)), q < 3.4 && k > 0 ? 0.95 + 0.16 * wave(t, 2) : 0.2, 0.1],
            k * 0.25,
            0.07,
            0.11,
          );
      },
    ),
  );
  // the thumb of whoever is in charge
  const ty = mix(4.6, 0.42, down);
  b.as(81, () => {
    b.add(
      C.mint || '#c0f79e',
      [
        [0.0, ty + 0.1, 0.95, 0.3],
        [0.02, ty + 0.5, 0.93, 0.36],
        [0.12, ty + 1.1, 0.85, 0.33],
        [0.25, ty + 1.9, 0.7, 0.46],
        [0.3, ty + 3.2, 0.5, 0.6],
      ],
      { flat: 0.8 },
    );
    b.add(
      '#e6ffd6',
      [
        [0.0, ty + 0.06, 1.16, 0.16],
        [0.02, ty + 0.32, 1.19, 0.18],
      ],
      { flat: 0.4 },
    );
  });
  crumbs(b, 30, cols, 22, 3.4);
}
/* ---------- the animator's glove, in for two frames to press out a dent ---------- */
export function glove(b, x, y, z, t) {
  const c = '#c0f79e',
    d = '#e6ffd6';
  b.within({ x: x + 0.1, y: y - 0.02, z: z + 0.12, a: -0.5, b: 0.15 }, () => {
    b.add(
      C.tan,
      [
        [-0.02, 0, 0, 0.045],
        [0.05, 0.5, 0.06, 0.06],
        [0.1, 1.1, 0.1, 0.07],
      ],
      { kind: 2, lump: 0.1 },
    );
    b.add(
      c,
      [
        [0.34, 1.0, 0.22, 0.34],
        [0.5, 1.5, 0.16, 0.4],
        [0.6, 2.1, 0.1, 0.33],
        [0.8, 3.4, 0, 0.5],
      ],
      { flat: 0.7 },
    );
    b.add(
      C.sky,
      [
        [0.62, 2.3, 0.1, 0.42],
        [0.9, 3.8, 0, 0.62],
      ],
      { kind: 3 },
    );
    for (let i = 0; i < 4; i++)
      b.add(i % 2 ? c : d, [
        [0.3 + i * 0.05, 1.35 - i * 0.2, 0.36, 0.13],
        [0.08, 1.18 - i * 0.19, 0.36, 0.115],
        [-0.06, 0.98 - i * 0.19, 0.18, 0.1],
      ]);
    b.add(c, [
      [0.5, 1.2, 0.3, 0.15],
      [0.26, 0.72, 0.3, 0.12],
      [0.1, 0.5, 0.18, 0.1],
    ]);
  });
}
export const sign = (b, t, env, text) => {
  const n = text.length;
  text.split('').forEach((c, i) => {
    const x = (i - (n - 1) / 2) * 0.98;
    b.as(i, (h) =>
      b.within({ x, y: 0.16, sy: 1 - h.sq * 0.3, sx: 1 + h.sq * 0.2, a: 0.03 * sin(i * 7) }, () => {
        const g = write([c], { height: 1 });
        g.strokes.forEach((s) =>
          b.line(
            [C.red, C.blue, C.green, C.violet][i % 4],
            s.map((p) => [p[0] * 0.72, 0.5 + p[1] * 0.68, 0]),
            0.155,
            { sharp: 1 },
          ),
        );
        const e = {
          B: [-0.05, 0.62],
          L: [-0.17, 0.72],
          O: [0, 0.5],
          G: [-0.1, 0.62],
          4: [0.0, 0.62],
          0: [0, 0.5],
        }[c] || [0, 0.6];
        b.eyes(e[0], e[1], 0.16, c === 'O' || c === '0' ? 1.5 : 1.1, { shut: blink(t, i) || h.ouch });
        for (const k of [-1, 1])
          b.add(
            C.black,
            [
              [k * 0.16, -0.08, 0.03, 0.07],
              [k * 0.2, -0.09, 0.2, 0.085],
            ],
            { flat: 0.8, n: [0, 1, 0] },
          );
      }),
    );
  });
  crumbs(b, 5, [C.red, C.blue, C.green, C.amber], 12, 3);
};
// whoever drops in when the table is tapped, and the walk across the top of a post
export const critter = (b, q, t, env) => {
  if (t < 0) return;
  const fall = clamp(t / 0.33),
    r = 0.17 * q.s,
    y = r * 0.92 + (1 - fall * fall) * 3,
    k = t - 0.33,
    land = k > 0 && k < 0.5 ? 0.55 * cos(k * 13) * (1 - k * 2) : fall < 1 ? -0.3 : 0.07 * wave(t, 0.9, q.id),
    hopp = k > 1 && (t + q.id * 0.7) % 3.4 < 0.42 ? sin((((t + q.id * 0.7) % 3.4) / 0.42) * PI) * 0.3 : 0;
  b.as(q.id, (h) =>
    b.within(
      {
        x: q.x,
        y: y + hopp,
        z: q.z,
        sy: 1 - (land + h.sq) * 0.5,
        sx: 1 + (land + h.sq) * 0.4,
        sz: 1 + (land + h.sq) * 0.4,
      },
      () => {
        b.ball(q.c, 0, 0, 0, r);
        b.eyes(0, r * 0.3, r * 0.72, q.s * 0.74, {
          gap: 0.1,
          shut: blink(t, q.id) || h.ouch || (k > 0 && k < 0.25),
          wide: fall < 1 ? 1.35 : 1,
        });
        b.mouth(
          0,
          -r * 0.38,
          r * 0.95,
          r * 0.55,
          0.7,
          fall < 1 ? 0.9 : 0,
          q.c === C.black ? C.ivory : undefined,
        );
      },
    ),
  );
};
export const stroll = (b, t, env) => {
  const x = ((t * 0.55 + 2.2) % 9.6) - 4.8,
    q = (t * 1.1) % 1,
    up = Math.max(0, sin(q * PI));
  b.as(1, (h) =>
    b.within(
      {
        x,
        y: 0.42 + up * 0.32,
        sy: 1 + (up - 0.5) * 0.16 - h.sq * 0.4,
        sx: 1 - (up - 0.5) * 0.1 + h.sq * 0.3,
      },
      () => {
        b.ball(C.lime, 0, 0, 0, 0.42);
        b.eyes(0.08, 0.1, 0.33, 1.5, { gap: 0.1, shut: blink(t, 3) || h.ouch });
        b.mouth(0.08, -0.15, 0.4, 0.2, 0.7, up > 0.7 ? 0.5 : 0);
        for (const k of [-1, 1])
          b.add(
            C.black,
            [
              [k * 0.15, -0.42 + (k > 0 ? up : 1 - up) * 0.06, 0.05, 0.06],
              [k * 0.18 + 0.06, -0.42 + (k > 0 ? up : 1 - up) * 0.06, 0.2, 0.08],
            ],
            { flat: 0.8, n: [0, 1, 0] },
          );
      },
    ),
  );
  [C.red, C.blue, C.violet, C.teal, C.pink, C.sky].forEach((c, i) => {
    const X = -3.9 + i * 1.55,
      near = Math.max(0, 1 - Math.abs(X - x) * 1.2);
    b.as(10 + i, (h) =>
      b.within(
        {
          x: X,
          y: 0.2 + near * 0.0,
          z: 0.9 + (i % 2) * 0.5,
          sy: 1 - near * 0.25 - h.sq * 0.4,
          sx: 1 + near * 0.2 + h.sq * 0.3,
        },
        () => {
          b.ball(c, 0, 0, 0, 0.2 + (i % 3) * 0.05);
          b.eyes(0, 0.06, 0.15 + (i % 3) * 0.04, 0.8, {
            gap: 0.1,
            lx: clamp((x - X) * 0.6, -1, 1),
            ly: 0.3 + near * 0.5,
            shut: h.ouch,
          });
        },
      ),
    );
  });
};
