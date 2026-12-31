/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the lights hang at each place of the page, and what they do to everything below them. The curtain in the sky and the
// lamps over the snow are worked out from the same numbers, so what burns up there is what falls down here.
import { HIGH, TAPS } from './curtain.js';
import { LAMPS } from './lamps.js';
import { clip, ease, mix } from './paintbox.js';

const { exp, hypot, max, min } = Math;
export const GREEN = [0.1, 1.0, 0.5],
  PINK = [1.0, 0.2, 0.66],
  RED = [0.78, 0.05, 0.3],
  LIME = [0.06, 0.92, 0.78],
  ORANGE = [1.0, 0.36, 0.05],
  TEAL = [0.03, 0.86, 0.84],
  AMBER = [1.0, 0.5, 0.12],
  EMBER = [1.0, 0.16, 0.12],
  DEEP = [0.04, 0.3, 0.62];
const NIGHT = [0.075, 0.115, 0.25],
  DUSK = [0.15, 0.22, 0.42],
  PALE = [0.72, 0.92, 0.9]; // what so many colours together come to on snow

// place of the page: how much of it is letters, how much an alley, how bright, how tall
const HANGS = [
  [0, 1, 0, 0.95, 0.75],
  [0.07, 1, 0, 0.95, 0.75],
  [0.26, 0, 0, 0.9, 1],
  [0.7, 0, 0, 1, 1],
  [1.4, 0, 0, 1, 1],
  [2, 0, 0, 0.85, 1],
  [2.16, 0, 0.35, 1, 0.9],
  [2.3, 0, 1, 1.05, 0.42],
  [2.7, 0, 1, 0.85, 0.42],
  [2.87, 0, 0.6, 0.36, 0.55],
  [2.96, 0, 0, 0.13, 0.8],
  [3.3, 0, 0, 0.075, 0.7],
  [3.6, 1, 0, 0.0, 0.8],
  [3.84, 1, 0, 0.0, 0.8],
  [3.85, 1, 0, 1.0, 0.8],
  [4, 1, 0, 1.0, 0.8],
];
export function hangs(u) {
  let i = 0;
  while (i < HANGS.length - 2 && u > HANGS[i + 1][0]) i++;
  const a = HANGS[i],
    b = HANGS[i + 1],
    t = ease((u - a[0]) / (b[0] - a[0]));
  return [1, 2, 3, 4].map((k) => mix(a[k], b[k], t));
}

export function lights() {
  const taps = new Float32Array(TAPS * 4),
    lampAt = new Float32Array(LAMPS * 4),
    lampHue = new Float32Array(LAMPS * 3),
    glow = new Float32Array(LAMPS * 4),
    glowHue = new Float32Array(LAMPS * 3);
  const now = {
    name: 0,
    state: [1, 0, 1, 1],
    span: [0, -330, 420, 190],
    alley: [0, 0, 10, 240],
    front: [0, 0.12, 1, 0],
    race: [0, 0, 0, 0],
    taps,
    clock: 0,
    high: HIGH,
    weave: [6, 0.8, 0.05, 0.4],
    low: PINK,
    mid: GREEN,
    other: LIME,
    top: RED,
    pen: [0.02, 1, 1, 0],
  };
  let tapped = 0;
  const me = {
    now,
    taps,
    lampAt,
    lampHue,
    glow,
    glowHue,
    night: NIGHT.slice(),
    loose: { state: [0, 0, 1, 0] }, // the cloth that hangs there before he comes and pulls it into a name
    near: { at: [0, 0, 0], hue: [0, 0, 0], reach: 1 }, // one small lamp down here: a lantern, or the end of a wire tail
    over: 0, // how much light there is just now, 0 to about 1
    tap(s) {
      taps.set([0.02 + 0.96 * clip(s), 0, 1, 1], (tapped++ % TAPS) * 4);
    },
    // `open`: how far the curtain has been torn open, `burn`: how white it is from running, `catches`: the dog's own
    set({ u, t, dt, W, H, eye, pose, open, burn, catches, begins }) {
      const tall = H > W * 1.05,
        [letters, alley, light, high] = hangs(u),
        his = u > 3.4; // whose lights they are
      for (let i = 0; i < TAPS; i++) if (taps[i * 4 + 3]) taps[i * 4 + 1] += dt;
      const p1 = ((t * 0.16) % 1.6) - 0.3,
        p2 = 1.3 - ((t * 0.11 + 0.5) % 1.6);
      const front = his ? catches * 1.4 : open,
        w = burn * 0.12;
      now.name = his ? 1 : 0;
      now.clock = t;
      now.state = [letters, alley, high, light * (1 + 0.2 * burn)];
      now.front = [front, mix(0.3, 0.1, letters), 1, u * 26 + t * 0.12];
      now.race = [p1, p2, mix(1.1, 0.5, letters), mix(0.9, 0.35, letters)];
      now.weave = [
        mix(mix(3.4, 9, alley), 13, letters),
        mix(1, 0.75, letters),
        mix(0.05, 0.075, alley),
        mix(mix(tall ? 0.18 : 0.26, 0.3, alley), tall ? 0.62 : 0.4, letters),
      ];
      now.pen = [
        mix(mix(0.006, 0.004, alley), (tall ? 17 : 15) / H, letters),
        W / H,
        mix(mix(0.5, 0.35, alley), his ? 1.5 : 1.15, letters),
        0,
      ];
      now.span = [pose.look[0] + 30, -330, tall ? 420 : 900, 190];
      now.high = mix(HIGH, 13, ease(alley * 1.4 - 0.2));
      now.alley = [eye.at[0], eye.at[2] + 26, 9.5, 250];
      now.mid = his ? AMBER.map((v) => 0.5 * v) : GREEN.map((v) => mix(v, 0.95, w));
      now.other = his ? TEAL.map((v) => 0.35 * v) : LIME.map((v) => mix(v, 0.95, w));
      now.low = (his ? ORANGE : PINK).map((v) => mix(v, 0.98, w * 0.8));
      now.top = his ? EMBER : RED;
      me.over = 0;
      // it burns once when the page opens, and then it is there for him to take
      const hung = begins > 4 ? 0 : 0.42 + 0.9 * exp(-begins * 2.6),
        seen = (pose.wide / hypot(...[0, 1, 2].map((k) => pose.look[k] - eye.at[k]))) * (eye.at[2] + 330);
      if (hung)
        me.loose = {
          ...now,
          state: [0, 0, 1.1, hung],
          span: [pose.look[0], -330, seen * 1.5, 120],
          front: [0.85 - 0.66 * open + 0.3 * (1 - min(1, open * 5)), 0.1, -1, 0],
          weave: [3.4, 1, 0.034, 0.2],
          pen: [0.004, now.pen[1], 0.4, 0],
          high: tall ? 62 : 46,
          clock: begins,
          race: [0.2, 0.8, 0.4, 0.4],
        };
      else me.loose.state = [0, 0, 1, 0];
      const lamps = LAMPS - 1,
        below = clip(-eye.at[1] / 3);
      for (let i = 0; i < lamps; i++) {
        const k = i / (lamps - 1),
          x = (k - 0.5) * max(6, pose.wide) * 1.9;
        const on = clip((front - k) * 6),
          fresh = clip(1 - (front - k) * 2.6) * on;
        const run = 1.1 * exp(-(((k - p1) * 4) ** 2)) + 0.8 * exp(-(((k - p2) * 5) ** 2));
        const l = on * light * (0.55 + 0.6 * run + 0.8 * fresh) * (1 + burn * 0.25) + (1 - on) * hung * 0.5;
        me.over += l / lamps;
        // three hang behind what is looked at, one in front of it, so that nobody has only a rim
        const before = i === 1,
          far = mix(max(6, pose.wide * 0.75), 14, below),
          jumps = ease(1 - Math.abs(u - 1.48) * 3.4);
        lampAt.set(
          before
            ? [
                pose.look[0] - 0.3 * pose.wide,
                pose.look[1] + 3.4,
                pose.look[2] + 5.5 + 8 * jumps,
                mix(max(3.4, pose.wide * 0.42) + 9 * jumps, 12, below),
              ]
            : [pose.look[0] + x, pose.look[1] + 4.6 + 1.3 * (i % 2), pose.look[2] - 6, far],
          i * 4,
        );
        const mixed = his ? (i === 2 ? 0.06 : 1) : i === 2 ? 0.42 : 0.1,
          hue = (c) => mix(his ? TEAL[c] : now.mid[c], now.low[c], mixed);
        for (let c = 0; c < 3; c++)
          lampHue[i * 3 + c] =
            l *
            mix(hue(c), PALE[c], his ? 0.12 : 0.34) *
            (before
              ? (his ? 1.5 : 0.75) +
                0.9 * below +
                (tall ? 1.3 : 0.25) * ease(1 - Math.abs(u - 2) * 2.6) +
                2.4 * jumps +
                1.3 * ease((0.14 - u) / 0.1)
              : his
                ? tall
                  ? 3.2
                  : 1.7
                : 1.9) *
            (1 + 1.4 * below);
        const a = eye.ray((k * 1.1 - 0.05) * W, H * (0.22 + 0.1 * (i % 2))),
          n = hypot(...a);
        glow.set([a[0] / n, a[1] / n, a[2] / n, his ? 14 : 20], i * 4);
        for (let c = 0; c < 3; c++)
          glowHue[i * 3 + c] = l * hue(c) * (his ? 0.05 : 0.034) * (1 - 0.72 * alley);
      }
      // eyes get used to the dark
      for (let c = 0; c < 3; c++) me.night[c] = mix(NIGHT[c], DUSK[c], clip(1 - me.over * 2.2));
      const { at, hue, reach } = me.near;
      lampAt.set([...at, reach], lamps * 4);
      lampHue.set(hue, lamps * 3);
      glow.set([0, 1, 0, 1], lamps * 4);
      glowHue.set([0, 0, 0], lamps * 3);
    },
    // a second, wider cloth behind the name at the very end
    wide(more, his) {
      return {
        ...now,
        state: [0, 0, 1.2, more],
        high: 40,
        mid: his ? AMBER : now.mid,
        other: his ? TEAL : now.other,
        top: his ? TEAL.map((v) => 0.8 * v) : now.top,
        weave: [3, 1, 0.05, 1.1],
        pen: [0.005, now.pen[1], 0.4, 0],
        front: [now.front[0], 0.3, 1, 0],
        race: [now.race[1], now.race[0], 1, 1],
      };
    },
  };
  me.brightest = () => min(1.6, me.over);
  return me;
}
