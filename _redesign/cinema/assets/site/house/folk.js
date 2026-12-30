/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the people are made of: one body for everybody, and heads of hair and hats to choose from. Everybody looks to -z.
// The body is at home on the seat: the hips are at 0, the neck at NECK, and the head turns there. Hair and hats are drawn on
// the head, so a hat can leave it.
import { TAU } from './sums.js';
import { FACES } from './layers.js';

export const NECK = 0.6;
const HEAD = { y: 0.2, x: 0.152, h: 0.188, z: 0.168 }; // the head, seen from the neck
// which colour of his own: solid.js looks it up
const SKIN = { c: [1, 1, 1], role: 1, gloss: 0.3, soft: 0.12 },
  COAT = { c: [1, 1, 1], role: 2, gloss: 0.16, soft: 0.5 },
  TRIM = { c: [1, 1, 1], role: 3, gloss: 0.4, soft: 0.3 },
  LINEN = { c: [0.93, 0.9, 0.84], gloss: 0.25, soft: 0.2 };

const LINE = [
  [-0.72, 0.2, 0.15],
  [-0.3, 0.18, 0.15],
  [0.0, 0.168, 0.132],
  [0.18, 0.185, 0.135],
  [0.34, 0.215, 0.14],
  [0.45, 0.232, 0.128],
  [0.52, 0.205, 0.112],
  [0.565, 0.13, 0.092],
  [0.6, 0.066, 0.07],
];
const smoothLine = (t) => {
  const x = t * (LINE.length - 1),
    i = Math.min(LINE.length - 2, Math.floor(x)),
    f = x - i,
    q = (k) => LINE[Math.max(0, Math.min(LINE.length - 1, k))];
  return [0, 1, 2].map((k) => {
    const [a, b, c, d] = [q(i - 1)[k], q(i)[k], q(i + 1)[k], q(i + 2)[k]];
    return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
  });
};
// `much`: 2 for whoever sits near, 1 further away, 0 for the many, and -1 for those at the far end of the house
export function body(b, much) {
  const fine = much > 1,
    low = much < 1,
    tiny = much < 0,
    seg = fine ? 16 : tiny ? 5 : low ? 7 : 9,
    up = fine ? 14 : tiny ? 4 : low ? 5 : 7;
  const at = (s, t) => {
    const [y, w, d] = smoothLine(t),
      a = s * TAU,
      c = Math.cos(a),
      k = Math.sin(a);
    // shoulders are broad: between a round and a square
    const e = 0.8;
    return [Math.sign(c) * Math.abs(c) ** e * w, y, Math.sign(k) * Math.abs(k) ** e * d + 0.02 * t * t];
  };
  b.skin(seg, up, at, COAT, { flip: true, open: (_, t) => 0.35 + 0.65 * Math.min(1, t * 1.4) });
  // shirt front, and what is tied over it
  const front = (s, t, out) => {
    const y = 0.26 + 0.31 * t,
      w = 0.012 + 0.075 * t,
      q = at(0.75 + ((s - 0.5) * w * 2) / 1.3, (LINE.length - 1.6) / (LINE.length - 1) - (0.56 - y) * 1.02);
    return [(s - 0.5) * 2 * w, y, q[2] - out];
  };
  if (fine) {
    b.skin(4, 4, (s, t) => front(s, t, 0.006), LINEN);
    b.ball(0, 0.535, -0.1, 0.034, TRIM, { ry: 0.026, rz: 0.02, seg: 6, rows: 4 });
    b.ball(-0.034, 0.537, -0.094, 0.03, TRIM, { ry: 0.028, rz: 0.014, seg: 6, rows: 4 });
    b.ball(0.034, 0.537, -0.094, 0.03, TRIM, { ry: 0.028, rz: 0.014, seg: 6, rows: 4 });
  } else b.skin(1, 1, (s, t) => front(s, t, 0.012), LINEN);
  for (const [side, part] of [
    [-1, 2],
    [1, 4],
  ]) {
    const sleeve = { ...COAT, part },
      fore = { ...COAT, part: part + 1 },
      hand = { ...SKIN, part: part + 1 },
      n = fine ? 8 : tiny ? 3 : low ? 4 : 5;
    if (!low) b.ball(0, -0.01, 0, 0.074, sleeve, { seg: n, rows: 4 });
    b.rod([0, 0, 0], [0, -0.27, 0], 0.066, sleeve, { r2: 0.052, seg: n, caps: false });
    b.rod([0, -0.25, 0], [0, -0.49, 0], 0.054, fore, { r2: 0.042, seg: n, caps: false });
    if (fine)
      b.rod([0, -0.48, 0], [0, -0.505, 0], 0.043, { ...LINEN, part: part + 1 }, { seg: n, caps: false });
    b.ball(0, -0.55, 0, 0.043, hand, {
      ry: 0.062,
      rz: 0.034,
      seg: fine ? 7 : low ? 4 : 5,
      rows: low ? 2 : 4,
    });
    if (fine) b.ball(side * -0.036, -0.53, -0.012, 0.016, hand, { ry: 0.034, seg: 5, rows: 3 });
  }
  // the neck and the head
  const own = { ...SKIN, part: 1 };
  b.rod([0, -0.05, 0.01], [0, 0.08, 0], 0.062, own, { seg: fine ? 9 : 6, caps: false });
  b.ball(0, HEAD.y, 0, HEAD.x, own, {
    ry: HEAD.h,
    rz: HEAD.z,
    seg: fine ? 16 : tiny ? 6 : low ? 7 : 9,
    rows: fine ? 12 : tiny ? 4 : low ? 5 : 7,
  });
  if (!tiny)
    b.ball(0, HEAD.y - 0.075, -0.045, 0.098, own, {
      ry: 0.1,
      rz: 0.108,
      seg: fine ? 12 : low ? 5 : 7,
      rows: fine ? 8 : low ? 4 : 5,
    }); // the jaw
  const face = { ...SKIN, part: 1, tile: FACES, cut: 0.5 };
  b.skin(
    fine ? 10 : tiny ? 3 : low ? 4 : 5,
    fine ? 10 : tiny ? 3 : low ? 4 : 5,
    (s, t) => {
      const a = (s - 0.5) * 2.1,
        e = (t - 0.52) * 1.9,
        k = 1.035;
      return [
        Math.sin(a) * Math.cos(e) * HEAD.x * k,
        HEAD.y - 0.02 + Math.sin(e) * HEAD.h * k * 0.98,
        -Math.cos(a) * Math.cos(e) * HEAD.z * k - (t < 0.45 ? 0.006 : 0),
      ];
    },
    face,
    { flip: true },
  );
  if (low) return;
  for (const s of [-1, 1])
    b.ball(s * HEAD.x * 1.0, HEAD.y - 0.012, 0.012, 0.02, own, {
      ry: 0.04,
      rz: 0.03,
      seg: fine ? 7 : 5,
      rows: 4,
    });
  b.ball(0, HEAD.y - 0.028, -HEAD.z * 1.03, 0.021, own, {
    ry: 0.027,
    rz: 0.03,
    seg: fine ? 8 : 5,
    rows: fine ? 6 : 4,
  });
}

/* ---- on the head. White takes the colour that somebody has chosen ---- */
const TOP = HEAD.y + HEAD.h;
const HAIR = { c: [1, 1, 1], gloss: 0.62, soft: 0.35 },
  FELT = { c: [1, 1, 1], gloss: 0.3, soft: 0.65 },
  STRAW = { c: [1, 0.93, 0.72], gloss: 0.42, soft: 0.2 },
  BAND = { c: [0.24, 0.2, 0.22], gloss: 0.5, soft: 0.2 },
  SILK = { c: [1, 1, 1], gloss: 0.62, soft: 0.5 },
  GOLD = { c: [1, 0.78, 0.34], gloss: 0.8, metal: 1 };
// hair that goes down to `low` (a part of the head) at the back and leaves the face free
const cap = (b, seg, low, k = 1.07, o = HAIR) =>
  b.skin(
    seg,
    Math.round(seg * 0.7),
    (s, t) => {
      const a = s * TAU,
        front = Math.max(0, -Math.sin(a)) ** 0.7, // 1 over the face
        end = (low + (0.62 - low) * front) * Math.PI,
        e = Math.PI - t * (Math.PI - end),
        r = Math.sin(e) * k * (1 + 0.025 * Math.sin(a * 9 + t * 5));
      return [Math.cos(a) * r * HEAD.x, HEAD.y - Math.cos(e) * HEAD.h * k, Math.sin(a) * r * HEAD.z + 0.006];
    },
    o,
    { open: (_, t) => 1 - 0.3 * t },
  );
export const HAIRS = {
  short: (b, n) => cap(b, n, 0.4),
  bob: (b, n) => cap(b, n, 0.17, 1.17),
  bun(b, n) {
    cap(b, n, 0.32, 1.08);
    b.ball(0, HEAD.y + 0.03, HEAD.z * 1.28, 0.072, HAIR, { seg: n, rows: n < 6 ? 3 : 7 });
    if (n < 6) return;
    b.ball(
      0.05,
      HEAD.y + 0.09,
      HEAD.z * 1.25,
      0.02,
      { c: [1, 0.9, 0.7], gloss: 0.4, glow: 0 },
      { seg: 6, rows: 4 },
    );
  },
  braid(b, n) {
    cap(b, n, 0.3, 1.09);
    for (let i = 0; i < 6; i += n < 6 ? 2 : 1)
      b.ball(
        (i % 2 ? 1 : -1) * 0.012,
        HEAD.y - 0.06 - i * 0.052,
        HEAD.z * 1.12 + 0.012 * i,
        0.042 - i * 0.003,
        HAIR,
        {
          ry: n < 6 ? 0.06 : 0.036,
          seg: n < 6 ? 4 : n < 9 ? 5 : 7,
          rows: n < 6 ? 3 : n < 9 ? 4 : 5,
        },
      );
  },
  curls(b, n) {
    cap(b, n, 0.28, 1.1);
    const many = n > 9 ? 26 : n < 6 ? 9 : 15;
    for (let i = 0; i < many; i++) {
      const a = i * 2.4,
        e = 0.12 + (i / many) * 1.25,
        back = Math.sin(a) * Math.sin(e);
      if (back < -0.55 && e > 0.7) continue;
      b.ball(
        Math.cos(a) * Math.sin(e) * HEAD.x * 1.12,
        HEAD.y + Math.cos(e) * HEAD.h * 1.13,
        back * HEAD.z * 1.14,
        n > 9 ? 0.05 : n < 6 ? 0.085 : 0.064,
        HAIR,
        { seg: n > 9 ? 6 : n < 6 ? 4 : 5, rows: n > 9 ? 4 : 3 },
      );
    }
  },
  ring: (b, n) =>
    b.skin(
      n,
      4,
      (s, t) => {
        const a = -0.35 + s * (Math.PI + 0.7),
          e = 1.35 + t * 0.75,
          r = Math.sin(e) * 1.09;
        return [Math.cos(a) * r * HEAD.x, HEAD.y + Math.cos(e) * HEAD.h, Math.sin(a) * r * HEAD.z + 0.004];
      },
      HAIR,
      { flip: true },
    ),
};
const brim = (b, n, y, r0, r1, curl, o, droop = 0) =>
  b.skin(
    n,
    3,
    (s, t) => {
      const a = s * TAU,
        r = r0 + (r1 - r0) * t,
        side = Math.abs(Math.cos(a));
      return [Math.cos(a) * r, y + curl * side * t * t - droop * t * (1 - side), Math.sin(a) * r * 1.08];
    },
    o,
  );
export const HATS = {
  bowler(b, n) {
    b.lathe([[0.166, TOP - 0.11], [0.17, TOP - 0.05], [0.16, TOP + 0.02], [0.12, TOP + 0.075], [0.06, TOP + 0.098], [0.0, TOP + 0.102]], n, FELT, { squash: 1.08 }); // prettier-ignore
    b.lathe([[0.171, TOP - 0.105], [0.174, TOP - 0.07]], n, BAND, { squash: 1.08 }); // prettier-ignore
    brim(b, n, TOP - 0.105, 0.16, 0.235, 0.05, FELT);
  },
  boater(b, n) {
    // near ones show how the straw is laid, round and round
    const laid = n > 12 ? [0.128, 0.096, 0.064, 0.032].flatMap((q) => [[q, TOP + 0.066], [q - 0.004, TOP + 0.058]]) : []; // prettier-ignore
    b.lathe([[0.17, TOP - 0.1], [0.17, TOP + 0.048], [0.158, TOP + 0.06], ...laid, [0.0, TOP + 0.064]], n, STRAW, { squash: 1.06 }); // prettier-ignore
    b.lathe([[0.175, TOP - 0.09], [0.175, TOP - 0.015]], n, { c: [0.62, 0.12, 0.12], gloss: 0.5 }, { squash: 1.06 }); // prettier-ignore
    brim(b, n, TOP - 0.1, 0.16, 0.26, 0, STRAW);
  },
  topper(b, n) {
    b.lathe([[0.164, TOP - 0.11], [0.156, TOP + 0.02], [0.166, TOP + 0.17], [0.16, TOP + 0.182], [0.0, TOP + 0.186]], n, { ...SILK, gloss: 0.75 }, { squash: 1.08 }); // prettier-ignore
    b.lathe([[0.168, TOP - 0.1], [0.163, TOP - 0.045]], n, BAND, { squash: 1.08 }); // prettier-ignore
    brim(b, n, TOP - 0.108, 0.155, 0.23, 0.045, SILK);
  },
  cloche(b, n) {
    b.lathe([[0.2, TOP - 0.23], [0.182, TOP - 0.16], [0.176, TOP - 0.08], [0.165, TOP], [0.12, TOP + 0.055], [0.0, TOP + 0.075]], n, FELT, { squash: 1.06 }); // prettier-ignore
    b.lathe([[0.187, TOP - 0.15], [0.182, TOP - 0.1]], n, { c: [1, 0.86, 0.6], gloss: 0.6, soft: 0.3 }, { squash: 1.06 }); // prettier-ignore
    for (let i = 0; i < (n < 6 ? 0 : 6); i++) b.ball(0.18 + 0.02 * Math.cos(i), TOP - 0.125 + 0.032 * Math.sin((i * TAU) / 6), 0.05 + 0.032 * Math.cos((i * TAU) / 6), 0.022, { c: [1, 0.72, 0.66], gloss: 0.3, soft: 0.5 }, { seg: 6, rows: 4 }); // prettier-ignore
  },
  turban(b, n) {
    // one long cloth, wound round and round, each time a little higher and across the last one
    const few = n < 6;
    for (let k = 0; k < 6; k += few ? 2 : 1) {
      const y = TOP - 0.135 + k * 0.036,
        r = 0.178 + 0.03 * Math.sin((k + 0.6) * 0.62) - k * 0.006,
        tilt = (k % 2 ? 1 : -1) * 0.045,
        pts = Array.from({ length: n + 1 }, (_, i) => {
          const a = (i / n) * TAU;
          return [
            Math.cos(a) * r,
            y + Math.sin(a + k) * tilt * 0.5 - (Math.sin(a) < 0 ? Math.sin(a) * 0.02 : 0),
            Math.sin(a) * r * 1.06,
          ];
        });
      b.tube(pts, few ? 0.055 : 0.037, SILK, { seg: n > 9 ? 6 : n < 9 ? 3 : 4 });
    }
    b.ball(0, TOP + 0.03, 0, 0.13, SILK, { ry: 0.075, seg: n, rows: few ? 3 : 6 });
    if (few) return;
    b.skin(8, 3, (s, t) => { const a = (s - 0.5) * 1.5; return [Math.sin(a) * (0.03 + 0.15 * t), TOP + 0.05 + Math.cos(a) * (0.03 + 0.15 * t), -0.12 + 0.012 * Math.cos(s * 24)]; }, SILK); // prettier-ignore
    b.ball(0, TOP + 0.02, -0.2, 0.024, GOLD, { seg: 6, rows: 5 });
  },
  cap(b, n) {
    b.lathe([[0.165, TOP - 0.1], [0.2, TOP - 0.05], [0.205, TOP - 0.015], [0.15, TOP + 0.03], [0.0, TOP + 0.045]], n, { ...FELT, gloss: 0.18 }, { squash: 1.12 }); // prettier-ignore
    b.ball(0, TOP + 0.043, 0, 0.016, FELT, { seg: 6, rows: 4 });
    b.skin(8, 2, (s, t) => { const a = Math.PI * (1.15 + 0.7 * s); return [Math.cos(a) * (0.165 + 0.02 * t), TOP - 0.09 - 0.03 * t, Math.sin(a) * (0.185 + 0.09 * t)]; }, FELT); // prettier-ignore
  },
  feather(b, n) {
    b.lathe([[0.165, TOP - 0.11], [0.165, TOP - 0.02], [0.12, TOP + 0.035], [0.0, TOP + 0.045]], n, FELT, { squash: 1.06 }); // prettier-ignore
    b.lathe([[0.17, TOP - 0.1], [0.17, TOP - 0.05]], n, SILK, { squash: 1.06 }); // prettier-ignore
    brim(b, n, TOP - 0.1, 0.16, 0.32, 0.03, FELT, 0.03);
    b.skin(3, 9, (s, t) => { const a = 0.5 + 2.1 * t; return [0.15 + 0.02 * t + (s - 0.5) * 0.09 * Math.sin(t * Math.PI) ** 0.6, TOP - 0.06 + 0.26 * Math.sin(a) * t ** 0.4, 0.02 + 0.24 * t * t + (s - 0.5) * 0.06 * Math.sin(t * Math.PI)]; }, { c: [1, 0.9, 0.78], gloss: 0.3, soft: 0.9 }); // prettier-ignore
  },
  trilby(b, n) {
    b.skin(n, 5, (s, t) => { const a = s * TAU, r = 0.17 - 0.035 * t - (t > 0.95 ? 0.0 : 0) , pinch = 1 - 0.32 * t * Math.max(0, -Math.sin(a)) ** 2; return [Math.cos(a) * r * pinch, TOP - 0.11 + 0.19 * t, Math.sin(a) * r * 1.12]; }, FELT, { flip: true }); // prettier-ignore
    b.skin(n, 2, (s, t) => { const a = s * TAU, r = 0.135 * (1 - t), pinch = 1 - 0.32 * Math.max(0, -Math.sin(a)) ** 2; return [Math.cos(a) * r * pinch, TOP + 0.08 - 0.045 * Math.sin(t * 1.6), Math.sin(a) * r * 1.12]; }, FELT, { flip: true }); // prettier-ignore
    b.lathe([[0.174, TOP - 0.105], [0.166, TOP - 0.055]], n, BAND, { squash: 1.12 }); // prettier-ignore
    brim(b, n, TOP - 0.108, 0.16, 0.25, 0.035, FELT, 0.012);
  },
  veil(b, n) {
    // the end of a sari over the hair, with a border of gold
    const at = (s, t) => {
      const a = -0.42 + s * (Math.PI + 0.84),
        e = 0.05 + t * 2.0,
        r = Math.sin(Math.min(e, 1.62)) * (1.16 + 0.22 * Math.max(0, t - 0.6)) * (1 + 0.03 * Math.sin(a * 7));
      return [
        Math.cos(a) * r * HEAD.x * (1 + 0.5 * Math.max(0, t - 0.7)),
        HEAD.y + Math.cos(e) * HEAD.h * 1.16,
        Math.sin(a) * r * HEAD.z + 0.01,
      ];
    };
    b.skin(n, 8, at, (s) => (s < 0.05 || s > 0.95 ? GOLD : SILK));
  },
  bow(b, n) {
    for (const s of [-1, 1])
      b.ball(s * 0.07, TOP - 0.01, 0.06, 0.066, SILK, {
        ry: 0.045,
        rz: 0.022,
        seg: n < 9 ? 5 : 8,
        rows: n < 9 ? 3 : 6,
      });
    b.ball(0, TOP - 0.01, 0.055, 0.026, SILK, { seg: n < 9 ? 4 : 6, rows: n < 9 ? 3 : 5 });
  },
};
// what goes with what, and who throws what he wears
export const LOOKS = [
  ['short', 'bowler'], ['short', 'boater'], ['short', 'topper'], ['bob', 'cloche'], ['short', 'turban'], ['short', 'cap'],
  ['bun', 'feather'], ['short', 'trilby'], ['short', 'veil'], ['bob', 'bow'], ['bun', ''], ['ring', ''],
  ['curls', ''], ['braid', 'bow'], ['bob', ''], ['short', ''], ['ring', 'bowler'], ['ring', 'veil'],
]; // prettier-ignore
export const THROWN = new Set(['bowler', 'boater', 'topper', 'cloche', 'cap', 'feather', 'trilby']);
