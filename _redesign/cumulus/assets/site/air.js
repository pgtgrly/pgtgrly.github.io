/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The air: what colour the sky is in every direction, what is left of the sun's light, and how blue the distance gets.
// Sunlight scattered by the air itself (blue goes first), by haze (all colours, mostly forwards) and swallowed by ozone, added up along each line of sight.
const EARTH = 6360; // km
const TOP = 6440;
const BLUE = [5.8e-3, 13.5e-3, 33.1e-3]; // scattered by the air, for each km at the ground
const HAZE = 3.6e-3;
const OZONE = [0.65e-3, 1.88e-3, 0.085e-3];
const HIGH = { blue: 8, haze: 1.25 }; // km in which each gets thinner by a factor of e
const FORWARD = 0.78; // how much haze sends light on the way it was going
const AGAIN = 0.9; // light that was scattered more than once: a share of the sky's own mean

export const WIDE = 128; // directions round the horizon, the sun in the middle
export const TALL = 96; // and from straight down to straight up, closest together at the horizon

const thin = (h) => [
  Math.exp(-h / HIGH.blue),
  Math.exp(-h / HIGH.haze),
  Math.max(0, 1 - Math.abs(h - 25) / 15),
];

/** What is left of light that comes in from outside, at a height h (km), from a direction whose sine is s. */
export function left(h, s) {
  const r = EARTH + h;
  const b = r * s;
  const ground = b * b - r * r + EARTH * EARTH;
  if (s < 0 && ground > 0) return [0, 0, 0];
  const far = -b + Math.sqrt(b * b - r * r + TOP * TOP);
  const n = 40;
  const sum = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const t = far * ((i + 0.5) / n) ** 1.5;
    const dt = far * (((i + 1) / n) ** 1.5 - (i / n) ** 1.5);
    thin(Math.sqrt(r * r + t * t + 2 * r * t * s) - EARTH).forEach((v, k) => (sum[k] += v * dt));
  }
  return BLUE.map((c, i) => Math.exp(-c * sum[0] - HAZE * 1.1 * sum[1] - OZONE[i] * sum[2]));
}

const memo = () => {
  // the same thing from a table, for speed
  const [W, H] = [128, 48];
  const table = new Float32Array(W * H * 3);
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++)
      table.set(
        left(80 * (j / (H - 1)) ** 2, Math.sign(i / 63.5 - 1) * Math.abs(i / 63.5 - 1) ** 2),
        (j * W + i) * 3,
      );
  return (h, s, k) => {
    const x = (Math.sign(s) * Math.sqrt(Math.abs(s)) + 1) * 63.5;
    const y = Math.sqrt(Math.max(0, Math.min(1, h / 80))) * (H - 1);
    const [i, j] = [Math.min(W - 2, Math.floor(x)), Math.min(H - 2, Math.floor(y))];
    const [a, b] = [x - i, y - j];
    const at = (p, q) => table[((j + q) * W + i + p) * 3 + k];
    return (at(0, 0) * (1 - a) + at(1, 0) * a) * (1 - b) + (at(0, 1) * (1 - a) + at(1, 1) * a) * b;
  };
};
let table = null;

/** sun: how high it stands, in radians. from: how high we are, in km. Everything for a sun of brightness 1. */
export function air(sun, from = 2.2) {
  table ??= memo();
  const [ss, cs] = [Math.sin(sun), Math.cos(sun)];
  const out = new Float32Array(WIDE * TALL * 4);
  const look = (sin, turn, again) => {
    const cos = Math.sqrt(1 - sin * sin);
    const mu = cos * cs * Math.cos(turn) + sin * ss;
    const pb = (3 / (16 * Math.PI)) * (1 + mu * mu);
    const g = FORWARD;
    const ph =
      (3 / (8 * Math.PI)) * (((1 - g * g) * (1 + mu * mu)) / ((2 + g * g) * (1 + g * g - 2 * g * mu) ** 1.5));
    const r = EARTH + from;
    const b = r * sin;
    const ground = b * b - r * r + EARTH * EARTH;
    const far = sin < 0 && ground > 0 ? -b - Math.sqrt(ground) : -b + Math.sqrt(b * b - r * r + TOP * TOP);
    const deep = [0, 0, 0];
    const light = [0, 0, 0];
    const n = 28;
    for (let i = 0; i < n; i++) {
      const t = far * ((i + 0.5) / n) ** 2;
      const dt = far * (((i + 1) / n) ** 2 - (i / n) ** 2);
      const rr = Math.sqrt(r * r + t * t + 2 * r * t * sin);
      const h = Math.max(0, rr - EARTH);
      const [d0, d1, d2] = thin(h);
      const s = (r * ss + t * mu) / rr; // the sun's height as seen from there
      deep[0] += d0 * dt;
      deep[1] += d1 * dt;
      deep[2] += d2 * dt;
      for (let k = 0; k < 3; k++) {
        const here = Math.exp(-BLUE[k] * deep[0] - HAZE * 1.1 * deep[1] - OZONE[k] * deep[2]);
        const to = table(h, s, k);
        light[k] +=
          here *
          dt *
          (to * (BLUE[k] * d0 * pb + HAZE * d1 * ph) + (again?.[k] ?? 0) * (BLUE[k] * d0 + HAZE * d1));
      }
    }
    return light;
  };
  // once for the mean, then again with the light that goes round a second time
  const mean = [0, 0, 0];
  let weight = 0;
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 8; i++)
      look((j + 0.5) / 8, (i / 8) * Math.PI * 2).forEach((v, k) => (mean[k] += v / 64), weight++);
  const again = mean.map((v) => v * AGAIN);
  for (let j = 0; j < TALL; j++) {
    const v = ((j + 0.5) / TALL) * 2 - 1;
    for (let i = 0; i < WIDE; i++) {
      const u = ((i + 0.5) / WIDE) * 2 - 1;
      out.set([...look(Math.sign(v) * v * v, Math.sign(u) * u * u * Math.PI, again), 1], (j * WIDE + i) * 4);
    }
  }
  return { sky: out, sun: [0, 1, 2].map((k) => table(from, ss, k)) };
}
