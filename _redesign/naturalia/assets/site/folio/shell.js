/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Shells, by the rule real ones follow: one mouth that keeps its shape, and four numbers for how it grows as it goes round.
// The rule itself is in burin.js, on the card, so that the numbers can slide; here are the numbers, how big they come out, and the drawing.
import { clamp, dice, mix, TAU } from './sums.js';

// rule: how much wider after each turn, how far the mouth stands from the axis, how fast it climbs, how tall the mouth is for its width
// trim: how many turns, how many knobs in one, how many cords along it, how strong its ribs are. lip: flare, spout, size of the knobs, lean
export const KINDS = [
  {
    rule: [1.56, 0.5, 2.05, 1.5],
    trim: [8.2, 9, 16, 0],
    lip: [0.1, 0.34, 1, 0.25],
    look: [-0.1, 0.35, 0.12],
  },
  {
    rule: [2.05, 0.6, 1.16, 1.12],
    trim: [5.4, 13, 9, 0.7],
    lip: [0.05, 0, 0, 0.08],
    look: [0.12, 0.3, 0.06],
  },
  {
    rule: [1.33, 0.46, 3.3, 1.36],
    trim: [12, 11, 5, 0.5],
    lip: [0.08, 0.12, 0.5, 0.18],
    look: [-0.06, 0.4, 0.2],
  },
  { rule: [2.7, 0.66, 0.06, 1.06], trim: [4.2, 9, 22, 0.35], lip: [0.12, 0, 0, 0], look: [1.25, 0.2, 0.5] },
  {
    rule: [1.42, 0.5, 1.02, 2.5],
    trim: [8, 15, 12, 0],
    lip: [0.03, 0.5, 0.7, 0.05],
    look: [-0.16, 0.45, 0.24],
  },
  {
    rule: [1.78, 0.52, 1.72, 1.24],
    trim: [6.6, 7, 7, 1.3],
    lip: [0.2, 0.62, 0.8, 0.2],
    look: [-0.1, 0.3, -0.1],
  },
];
export const between = (a, b, k) => ({
  rule: a.rule.map((v, i) => mix(v, b.rule[i], k)),
  trim: a.trim.map((v, i) => (i === 1 || i === 2 ? (k < 0.5 ? v : b.trim[i]) : mix(v, b.trim[i], k))),
  lip: a.lip.map((v, i) => mix(v, b.lip[i], k) * (i === 2 ? Math.abs(1 - 2 * k) : 1)),
  look: a.look.map((v, i) => mix(v, b.look[i], k)),
});
// the box it fills: the same rule as on the card, at a few places only
export function room({ rule: [widen, off, climb, mouth], trim: [turns], lip }) {
  const [lo, hi] = [
    [9, 9, 9],
    [-9, -9, -9],
  ];
  for (let i = 0; i <= 90; i++)
    for (let j = 0; j < 14; j++) {
      const t = (i / 90) * Math.min(turns, 5);
      const a = (j / 14) * TAU;
      const g = Math.pow(widen, -t);
      const r =
        1.03 +
        0.12 * Math.cos(a - 0.6) +
        lip[1] * Math.pow(Math.max(0, Math.cos(a + 1.72)), 6) +
        (t < 0.1 ? lip[0] : 0);
      const x = Math.max(0.004, off + 0.5 * (r * Math.cos(a) + r * Math.sin(a) * lip[3] * 0.3)) * g;
      const y = (0.5 * mouth * r * Math.sin(a) - r * Math.cos(a) * lip[3] * 0.5 - climb) * g + climb * 0.55;
      [Math.cos(-t * TAU) * x, y, Math.sin(-t * TAU) * x].forEach((v, k) => {
        lo[k] = Math.min(lo[k], v);
        hi[k] = Math.max(hi[k], v);
      });
    }
  return [lo, [hi[0], Math.max(hi[1], climb * 0.55), hi[2]]];
}

// The drawing on a shell is laid down at its edge as it grows, one line at a time: colour breaks out somewhere, runs along the edge both
// ways, and goes out where it meets another run. That alone makes the tents. Nothing in it starts or stops at once.
export function coat({
  wide = 256,
  tall = 1024,
  seed = 1,
  often = 0.02,
  fast = 0.62,
  thick = 1.7,
  filled = 0.3,
}) {
  const out = new Float32Array(wide * tall);
  const r = dice(seed);
  const near = (a, b) => Math.abs(((a - b + wide * 1.5) % wide) - wide / 2);
  const apart = (a, b) => (b - a + wide * 2) % wide; // from a on to b
  let pairs = [];
  let next = [];
  const start = (x, full) => {
    const one = (d) => ({ x, d, own: 0.8 + 0.4 * r(), pull: 0, fat: 0, on: true });
    pairs.push({ full: full ?? r() < filled, l: one(-1), r: one(1) });
  };
  const put = (y, x, k) => {
    const i = y * wide + ((Math.floor(x) + wide * 4) % wide);
    out[i] = Math.max(out[i], clamp(k));
  };
  for (let y = -160; y < tall; y++) {
    const ends = pairs.flatMap((p) => [p.l, p.r]);
    if (r() < often * 3) {
      const x = r() * wide;
      if (ends.every((o) => !o.on || near(o.x, x) > 16)) start(x);
    }
    next = next.filter((n) => (n.y > y ? true : (start(n.x, n.full), false)));
    for (const o of ends) {
      // it wanders: the pull on it changes slowly, and now and then it nearly stands still
      o.pull = clamp(o.pull + (r() - 0.5) * 0.09, -0.35, 0.35) * 0.985;
      o.own = clamp(o.own + o.pull * 0.12, 0.35, 1.7);
      if (o.on) {
        o.x = (o.x + o.d * fast * o.own + wide) % wide;
        o.fat = Math.min(1, o.fat + 0.07);
      } else o.fat = Math.max(0, o.fat - 0.055);
    }
    for (const o of ends)
      if (o.on && o.d > 0) {
        const p = ends.find((k) => k.on && k.d < 0 && near(k.x, o.x) < fast * 1.9);
        if (p) {
          o.on = p.on = false;
          if (r() < 0.62) next.push({ x: o.x, y: y + 5 + r() * 26, full: r() < filled });
        }
      }
    for (const p of pairs) {
      if (!p.full) continue;
      // a filled one closes from the side that has gone out
      p.a ??= p.l.x;
      p.b ??= p.r.x;
      if (p.l.on) p.a = p.l.x;
      else p.a = (p.a + fast * (0.9 + 1.2 * r()) + wide) % wide;
      if (p.r.on) p.b = p.r.x;
      else p.b = (p.b - fast * (0.9 + 1.2 * r()) + wide) % wide;
      p.gone ||= apart(p.a, p.b) > wide * 0.5 || (!p.l.on && !p.r.on && apart(p.a, p.b) < 2);
    }
    pairs = pairs.filter((p) => p.l.on || p.r.on || p.l.fat > 0 || p.r.fat > 0 || (p.full && !p.gone));
    if (y < 0) continue;
    for (const p of pairs) {
      for (const o of [p.l, p.r]) {
        const w = thick * (0.65 + 0.5 * o.own) * o.fat;
        for (let k = -5; k <= 5; k++) put(y, o.x + k, w + 0.5 - Math.abs(Math.floor(o.x + k) + 0.5 - o.x));
      }
      if (p.full && !p.gone) {
        const far = apart(p.a, p.b);
        for (let k = 0; k <= far; k++)
          put(y, p.a + k, Math.min(1, k * 0.5 + 0.2, (far - k) * 0.5 + 0.2) * 0.94);
      }
    }
  }
  const data = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i++) data[i] = out[i] * 255;
  return { data, wide, tall };
}
