/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Flowers, each put together round an axis of its own.
import { blend } from './dyes.js';
import { cross, mix, norm, plus, smooth, TAU, times } from './sums.js';

// the three directions of a flower that looks this way
function round(face) {
  const n = norm(face);
  const a = norm(cross(Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], n));
  return { n, a, b: cross(n, a) };
}
const at = (o, w, out, side, up) =>
  plus(plus(plus(o, times(w.a, out[0] + side[0])), times(w.b, out[1] + side[1])), times(w.n, up));

// one ring of petals. cup: how far they stand up, turn: where the first one is, droop: how the ends fall
function petals(
  f,
  {
    at: o,
    w,
    many,
    size,
    wide,
    cup = 0.4,
    droop = 0.2,
    turn = 0,
    notch = 0,
    colours,
    joint,
    grows,
    wave = 0.05,
    back = 0,
  },
) {
  for (let i = 0; i < many; i++) {
    const a = turn + (i / many) * TAU;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    f.skin({
      us: 12,
      vs: 18,
      joint,
      at: (u, v) => {
        const k = u * 2 - 1;
        const long =
          size * (v - notch * Math.exp(-k * k * 14) * smooth(0.7, 1, v) - 0.1 * k * k * smooth(0.6, 1, v));
        const half =
          size *
          wide *
          Math.pow(Math.sin(Math.PI * Math.min(0.985, 0.08 + 0.92 * Math.pow(v, 0.85))), 0.62) *
          k;
        const up =
          size *
            (cup * Math.sin(v * 1.9) -
              droop * v * v * v +
              0.18 * wide * (k * k - 0.4) * (1 - v * 0.6) +
              wave * Math.sin(k * 5 + v * 6 + i) * v) -
          back;
        return at(o, w, [c * long, s * long], [-s * half, c * half], up);
      },
      skinAt: (u, v) => [Math.abs(u - 0.5) * 34, v * 34],
      run: [1, 0.12, 0.1, 1],
      kind: 12,
      tone: 1.26,
      dye: (u, v) =>
        blend(
          blend(colours[0], colours[1], smooth(0.05, 0.75, v + 0.1 * Math.sin(u * 19))),
          colours[2] ?? colours[1],
          smooth(0.82, 1, v) * 0.5,
        ),
      grows: grows ? (u, v) => mix(grows[0], grows[1], v) : 0,
    });
  }
}
function threads(
  f,
  { at: o, w, many, size, out = 0.3, up = 0.6, colours, joint, grows, thick = 0.012, knob = 0.045 },
) {
  for (let i = 0; i < many; i++) {
    const a = i * 2.399;
    const k = Math.sqrt((i + 0.5) / many);
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const p = (d) =>
      at(o, w, [c * size * out * k * d, s * size * out * k * d], [0, 0], size * up * (d - 0.25 * k * d * d));
    f.tube({
      path: [
        [...p(0), thick * size],
        [...p(0.5), thick * size],
        [...p(1), thick * size * 0.8],
      ],
      joint,
      rings: 7,
      sides: 6,
      dye: blend(...colours, 0.2),
      grows: grows?.[1] ?? 0,
    });
    f.ball({
      at: p(1.02),
      r: knob * size,
      squash: [1, 0.7, 1],
      joint,
      sides: 9,
      rings: 6,
      dye: blend(...colours, 0.9),
      grows: grows?.[1] ?? 0,
    });
  }
}
function cupOf(f, { at: o, w, size, joint, grows, colours = ['leaf', 'verdigris'] }) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + 0.3;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    f.skin({
      us: 8,
      vs: 10,
      joint,
      at: (u, v) => {
        const k = u * 2 - 1;
        const half = size * 0.34 * Math.pow(1 - v, 0.8) * k;
        return at(
          o,
          w,
          [c * size * 0.7 * Math.sin(v * 1.4), s * size * 0.7 * Math.sin(v * 1.4)],
          [-s * half, c * half],
          size * (v * 0.62 - 0.45),
        );
      },
      skinAt: (u, v) => [Math.abs(u - 0.5) * 34, v * 20],
      kind: 12,
      dye: (u, v) => blend(...colours, v),
      grows: grows?.[0] ?? 0,
    });
  }
}

const KINDS = {
  // broad petals and a tuft in the middle
  star(f, o) {
    cupOf(f, { ...o, size: o.size * 0.62 });
    petals(f, { ...o, many: o.many ?? 5, wide: 0.42, cup: 0.42, droop: 0.12, notch: 0.09 });
    threads(f, { ...o, many: 16, colours: ['bone', o.colours[2] ?? 'gamboge'], out: 0.34, up: 0.42 });
    f.ball({
      at: at(o.at, o.w, [0, 0], [0, 0], o.size * 0.08),
      r: o.size * 0.12,
      joint: o.joint,
      sides: 14,
      rings: 9,
      dye: blend('leaf', 'gamboge', 0.4),
      kind: 3,
      grows: o.grows[1],
    });
  },
  // many narrow rays round a disc of small ones, which stand in spirals
  sun(f, o) {
    cupOf(f, { ...o, size: o.size * 0.55 });
    petals(f, { ...o, many: 17, wide: 0.115, cup: 0.2, droop: 0.3, wave: 0.02 });
    petals(f, {
      ...o,
      many: 17,
      wide: 0.11,
      cup: 0.3,
      droop: 0.24,
      turn: 0.18,
      size: o.size * 0.86,
      wave: 0.02,
    });
    const many = 74;
    for (let i = 0; i < many; i++) {
      const [a, k] = [i * 2.399, Math.sqrt((i + 0.4) / many)];
      f.ball({
        at: at(
          o.at,
          o.w,
          [Math.cos(a) * k * o.size * 0.33, Math.sin(a) * k * o.size * 0.33],
          [0, 0],
          o.size * (0.24 - 0.14 * k * k),
        ),
        r: o.size * 0.033,
        joint: o.joint,
        sides: 8,
        rings: 5,
        dye: blend('gamboge', 'sepia', 0.2 + 0.75 * (1 - k)),
        grows: mix(o.grows[0], o.grows[1], k),
      });
    }
  },
  // a bell with its rim turned out, looking down
  bell(f, o) {
    const { n } = o.w;
    const p = (d, r) => [...plus(o.at, times(n, d * o.size)), r * o.size];
    f.tube({
      path: [
        p(-0.1, 0.06),
        p(0, 0.2),
        p(0.25, 0.33),
        p(0.65, 0.35),
        p(0.95, 0.42),
        p(1.16, 0.62),
        p(1.2, 0.7),
      ],
      joint: o.joint,
      rings: 46,
      sides: 50,
      section: (a, t) =>
        1 +
        0.05 * Math.cos(a * 5) * (1 - t) -
        smooth(0.8, 1, t) * 0.26 * Math.pow(Math.abs(Math.sin(a * 2.5)), 0.7),
      dye: (u, v) =>
        blend(
          blend(o.colours[0], o.colours[1], smooth(0.1, 0.7, v)),
          o.colours[2] ?? 'plum',
          0.5 * smooth(0.9, 1, Math.abs(Math.sin(u * TAU * 2.5 + 0.8))),
        ),
      run: [1, 0.1, 0.1, 1],
      tone: 1.2,
      deep: (u, v) => 0.2 * smooth(0.12, 0, v),
      grows: (u, v) => mix(...o.grows, v),
    });
    threads(f, {
      ...o,
      at: plus(o.at, times(n, o.size * 0.3)),
      many: 4,
      colours: ['bone', 'gamboge'],
      out: 0.24,
      up: 1.02,
      thick: 0.02,
      knob: 0.06,
    });
    cupOf(f, { ...o, size: o.size * 0.5, at: plus(o.at, times(n, o.size * 0.12)) });
  },
  // six long petals that bend back, and long threads
  lily(f, o) {
    petals(f, { ...o, many: 3, wide: 0.25, cup: 0.78, droop: 0.72, turn: 0.4 });
    petals(f, { ...o, many: 3, wide: 0.3, cup: 0.7, droop: 0.72, turn: 0.4 + TAU / 6, back: 0.01 });
    threads(f, { ...o, many: 7, colours: ['leaf', 'madder'], out: 0.42, up: 1.05, thick: 0.017, knob: 0.06 });
  },
  // a ball of scales with a brush in it
  brush(f, o) {
    const { n } = o.w;
    const p = (d, r) => [...plus(o.at, times(n, d * o.size)), r * o.size];
    f.tube({
      path: [p(-0.42, 0.08), p(-0.32, 0.3), p(-0.05, 0.42), p(0.2, 0.36), p(0.36, 0.24), p(0.4, 0.2)],
      joint: o.joint,
      rings: 34,
      sides: 30,
      kind: 1,
      section: (a, t) => 1 + 0.06 * Math.sin(a * 8 + Math.floor(t * 9) * 1.6),
      dye: (u, v) => blend('leaf', 'sepia', 0.15 + 0.5 * smooth(0.5, 0.9, (v * 9) % 1)),
      grows: (u, v) => mix(...o.grows, v * 0.5),
    });
    for (let i = 0; i < 90; i++) {
      const [a, k] = [i * 2.399, Math.sqrt((i + 0.5) / 90)];
      const q = (d) =>
        at(
          o.at,
          o.w,
          [Math.cos(a) * o.size * (0.2 * k + 0.44 * k * d), Math.sin(a) * o.size * (0.2 * k + 0.44 * k * d)],
          [0, 0],
          o.size * (0.34 + d * (0.78 - 0.42 * k * k)),
        );
      f.tube({
        path: [
          [...q(0), 0.011 * o.size],
          [...q(0.5), 0.013 * o.size],
          [...q(1), 0.004 * o.size],
        ],
        joint: o.joint,
        rings: 6,
        sides: 5,
        tone: 1.2,
        dye: (u, v) => blend(o.colours[0], o.colours[1], v),
        grows: (u, v) => mix(o.grows[0] + (o.grows[1] - o.grows[0]) * 0.5, o.grows[1], v),
      });
    }
  },
};
export const FLOWERS = Object.keys(KINDS);

// kind, at, face: which way it looks, size, colours: heart, petal, tips
export function flower(f, { kind, face = [0, 0.4, 1], ...o }) {
  KINDS[kind](f, { ...o, w: round(face) });
}
