/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way through the groove: its stretches, what each is like, and where the camera is. All along the groove is counted in groove widths from the spot where the fall ends.
import { LAND, SPAN, START, STRETCHES, WIDE } from './sizes.js';

const { atan2, cos, exp, log, max, min, sin, tan, hypot } = Math;
export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
export const ease = (a, b, v) => ((v = clamp((v - a) / (b - a))), v * v * (3 - 2 * v));
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

const FIRST = 46, // where the lead-in ends and the first track begins
  LENGTH = 54, // how long a track is
  STOP = 15, // the camera rests this far into it
  PLAIN = 8; // half of the calm between two tracks

// What a stretch is like. wide: how much wider than one the groove is; bend, wave: how far its walls swing; dust: how much, how large.
// warm is the light of the needle, chill the light along the edges, tint the vinyl, sky what hangs over it, fog how thick the air is
const LEAD = {
  track: 1,
  wide: 1.5,
  bend: 0,
  wave: 0.06,
  dust: [0.35, 1],
  warm: [1, 0.6, 0.27],
  chill: [0.8, 0.86, 0.95],
  tint: [1, 1, 1],
  sky: [0.06, 0.068, 0.082],
  fog: 0.016,
  needle: 34,
};
const BASS = {
  track: 1,
  wide: 1.75,
  bend: 2.3,
  wave: 0.42,
  dust: [0.5, 2.5],
  warm: [1, 0.56, 0.2],
  chill: [0.5, 0.7, 1.05],
  tint: [0.8, 0.9, 1.1],
  sky: [0.022, 0.045, 0.095],
  fog: 0.02,
  needle: 17,
};
// one of these for each talk, in turn
const TALKS = [
  {
    track: 2,
    wide: 1.15,
    bend: 0.5,
    wave: 1.15,
    dust: [0.8, 0.8],
    warm: [1, 0.36, 0.13],
    chill: [1, 0.8, 0.66],
    tint: [1.12, 0.92, 0.82],
    sky: [0.12, 0.05, 0.028],
    fog: 0.026,
    needle: 15,
  },
  {
    track: 3,
    wide: 1.45,
    bend: 0.25,
    wave: 1,
    dust: [0.1, 0.8],
    warm: [1, 0.8, 0.42],
    chill: [0.52, 0.98, 0.9],
    tint: [0.82, 1.04, 0.98],
    sky: [0.024, 0.085, 0.08],
    fog: 0.014,
    needle: 18,
  },
  {
    track: 4,
    wide: 2.1,
    bend: 1.1,
    wave: 0.8,
    dust: [0.3, 1.4],
    warm: [1, 0.62, 0.55],
    chill: [0.88, 0.74, 1.05],
    tint: [1.02, 0.92, 1.1],
    sky: [0.105, 0.062, 0.12],
    fog: 0.03,
    needle: 19,
  },
  {
    track: 5,
    wide: 1.35,
    bend: 0.8,
    wave: 0.95,
    dust: [0.45, 1.1],
    warm: [0.95, 0.95, 0.45],
    chill: [0.8, 0.98, 0.7],
    tint: [0.94, 1.05, 0.84],
    sky: [0.06, 0.09, 0.03],
    fog: 0.02,
    needle: 16,
  },
];
const OUT = { ...LEAD, wide: 1.2, dust: [0.1, 0.8], needle: 24 };
export const HAIR = 2; // the stretch with the hair across it, counted from the first talk's: 0, 1, 2

// the whole ride for so many talks
export function plan(talks) {
  const list = [LEAD, BASS, ...TALKS.slice(0, talks), OUT],
    edges = list.map((_, i) => (i ? FIRST + (i - 1) * LENGTH : START));
  return {
    list,
    edges,
    stops: list.map((_, i) => (i ? edges[i] + STOP : 0)),
    hairIn: min(HAIR + 1, list.length - 2),
    hair: edges[min(HAIR + 1, list.length - 2)] + STOP + 11,
    // four numbers for each place: see `stretch` and `litter` in look/wall.js
    table() {
      const n = SPAN * 2,
        out = new Float32Array(n * 8);
      for (let i = 0; i < n; i++) {
        const s = START + (i + 0.5) / 2;
        let j = edges.findLastIndex((e) => s >= e);
        if (j < 0) j = 0;
        const near = min(j ? s - edges[j] : 99, j + 1 < edges.length ? edges[j + 1] - s : 99),
          calm = 1 - ease(PLAIN, PLAIN + 7, near),
          a = list[j],
          wide = mix(a.wide, 0.7, calm);
        out.set(
          [wide, a.bend * (1 - calm), mix(a.wave, 0.04, calm), 1 - ease(PLAIN - 1, PLAIN + 2, near)],
          i * 4,
        );
        out.set([a.dust[0] * (1 - calm), a.dust[1], 0, 0], (n + i) * 4);
      }
      return { data: out, wide: n, tall: 2 };
    },
    uniforms() {
      const at = (i) => edges[i] ?? 1e6,
        fill = (f) => Array.from({ length: STRETCHES }, (_, i) => f(list[min(i, list.length - 1)]));
      return {
        uEdge: Object.assign([1, 2, 3, 4, 5, 6, 7, 8].map(at), { n: 4 }),
        uRow: Object.assign(
          fill((a) => a.track - 1),
          { n: 1 },
        ),
      };
    },
  };
}
// how the air and the light are at a place: they change slowly, a little ahead of the wall
export function weather(ride, s) {
  const { list, edges } = ride;
  let i = 0;
  while (i + 1 < edges.length && s + 6 > edges[i + 1]) i++;
  const next = edges[i + 1],
    t = next === undefined ? 0 : ease(next - 22, next - 6, s),
    [a, b] = [list[i], list[min(i + 1, list.length - 1)]],
    out = { fog: mix(a.fog, b.fog, t), needle: mix(a.needle, b.needle, t) };
  for (const k of ['warm', 'chill', 'tint', 'sky']) out[k] = blend(a[k], b[k], t);
  return out;
}
// which stretch a place is in, and how much music there is: 0 in the calm between two
export function stretch(ride, s) {
  const { edges } = ride,
    j = max(
      0,
      edges.findLastIndex((e) => s >= e),
    ),
    near = min(j ? s - edges[j] : 99, j + 1 < edges.length ? edges[j + 1] - s : 99);
  return { j, loud: j && j + 1 < edges.length ? ease(PLAIN, PLAIN + 7, near) : 0 };
}
// how far the camera is out over the calm at that place: 0 down in the groove, 1 above it
export const over = (ride, s) =>
  ride.edges.reduce(
    (up, e, i) => (i ? max(up, ease(e - 26, e - 11, s) * (1 - ease(e - 6, e + 8, s))) : up),
    0,
  );

// ---- the camera. fall: 0 in the room, 1 down in the groove. It halves its distance again and again, so it never seems to stop.
// at(s) says where the middle of the groove is. The answer: eye, look (three columns), lens, and how far away the thing it looks at is
export function camera({ fall: q, s = 0, tall, turn = 0, up = 0, at = () => 0, lift = 0 }) {
  const far = tall ? 325 : 296,
    near = 7 * WIDE,
    D = far * exp(log(near / far) * q),
    pull = (D / far) ** 1.18,
    down = ease(0.93, 1, q), // how much of the ride's own moves there is
    a = at(s) * down,
    b = at(s + 9) * down,
    c0 = at(s - 5) * down,
    pitch =
      mix(tall ? 0.86 : 0.7, 0.035, ease(0.66, 1, q)) +
      0.24 * ease(0, 0.4, q) * (1 - ease(0.6, 0.95, q)) +
      down * (up * 0.2 + lift),
    yaw = 0.42 * ease(0.12, 0.45, q) * (1 - ease(0.62, 0.95, q)) + down * (atan2(b - a, 9) * 0.8 + turn), // it comes down in a slow turn
    roll = down * clamp((b + c0 - 2 * a) * 0.05, -0.16, 0.16),
    look = [
      mix(0, -LAND + (tall ? 0 : 27), pull),
      mix(near, tall ? -6 : 6, pull),
      mix(-0.8 * WIDE * 1.5, 0, clamp(pull * 400)),
    ],
    lens = tan(mix(tall ? 0.42 : 0.305, 0.56, ease(0.5, 1, q))),
    [c, n, d, e] = [cos(pitch), sin(pitch), cos(yaw), sin(yaw)],
    out = [c * e, c * d, -n],
    [cr, sr] = [cos(roll), sin(roll)],
    right = [d, -e, 0],
    top = [n * e, n * d, c],
    // while it rides the camera turns on its own spot: the eye stays where the fall has brought it
    from = mix(1, 0, down),
    back = [mix(sin(0), out[0], from), mix(1, out[1], from), mix(-0.035, out[2], from)];
  return {
    D,
    eye: [
      look[0] - D * back[0] + (a + (tall ? 0 : 0.22 * down)) * WIDE,
      look[1] - D * back[1],
      look[2] - D * back[2] + up * 3 * WIDE,
    ],
    look: [
      ...right.map((v, i) => v * cr + top[i] * sr),
      ...top.map((v, i) => v * cr - right[i] * sr),
      ...out,
    ],
    lens,
    deep: 1 - ease(log(0.6), log(6), log(D)),
  };
}
export const unit = (v) => v.map((x) => x / hypot(...v));
