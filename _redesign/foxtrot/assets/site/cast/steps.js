/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The dance steps: what a body does at every moment of the beat. All lengths are parts of the body's own height, x forward, y up.
// A pose: { up, squash, lean, bend, feet: [[x, y, turn], …], hands: [[x, y, turn, kind], …], look, open, mouth, sing }
const TAU = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
export const wrap = (t) => t - Math.floor(t);

// a foot at one moment of a stride. q: 0 is the heel touching down in front, half is the toe leaving the ground behind
export const foot = (q, stride, lift) => {
  if (q < 0.5) {
    const t = q / 0.5,
      heel = Math.max(0, (t - 0.62) / 0.38);
    return [stride * (1 - 2 * t), heel * heel * 0.09, t < 0.18 ? mix(-0.55, 0, t / 0.18) : heel * 0.95];
  }
  const t = (q - 0.5) / 0.5,
    e = ease(Math.min(1, t * 1.12));
  return [
    mix(-stride, stride * (1 + 0.16 * Math.sin(Math.PI * t)), e),
    0.09 * (1 - t) + lift * Math.sin(Math.PI * t) ** 0.8,
    mix(0.95, -0.55, ease(t)),
  ];
};

// two steps in two beats. c: 0 to 1 through both
export function walk(c, { stride = 0.3, lift = 0.22, up = 0.36, bounce = 0.055, swing = 1 } = {}) {
  const dip = Math.cos(TAU * 2 * (c - 0.07)); // lowest just after the heel lands
  const arm = (k) => {
    const a = -Math.cos(TAU * (c + k * 0.5 + 0.04)) * 1.05 * swing;
    return [Math.sin(a) * 0.52, -Math.cos(a) * 0.44 + 0.06, a, a > 0.4 ? 'fist' : 'limp'];
  };
  return {
    up: up - bounce * dip,
    squash: 1 - 0.065 * dip,
    lean: 0.07 + 0.03 * Math.cos(TAU * 2 * c),
    bend: 0.05 * Math.sin(TAU * 2 * c),
    feet: [foot(wrap(c), stride, lift), foot(wrap(c + 0.5), stride, lift)],
    hands: [arm(0), arm(1)],
    look: [0.55, -0.05],
    open: 1,
    mouth: 'smile',
    going: 1,
  };
}

// marking time on the spot. b: beats, me: a number of one's own so that no two are alike
const DOWN = [0.9, 0.95, 1.045, 1.02];
export function wait(b, me = 0, { up = 0.34, wide = 0.15 } = {}) {
  const i = Math.floor(wrap(b) * 4),
    s = DOWN[i],
    beat = Math.floor(b),
    odd = (beat + Math.floor(me * 7)) % 2,
    tap = i >= 2 ? 0.5 : 0, // the toe comes up before the beat and lands on it
    sway = (odd ? 1 : -1) * (i === 0 ? 0.6 : 1),
    pal = [0, 4, 2, 0, 3, 4][Math.floor(me * 6)];
  const arms = [
    [
      [-0.3, -0.2 - 0.05 * (i < 2), 1.9, 'limp'],
      [0.3, -0.2 - 0.05 * (i < 2), 1.2, 'limp'],
    ],
    [
      [-0.17, -0.25, -0.3, 'fist'],
      [0.17, -0.25, 3.4, 'fist'],
    ], // on the hips
    [
      [-0.17, -0.25, -0.3, 'fist'],
      [0.44, 0.2 + 0.07 * sway, -1.0 + 0.3 * sway, 'open'],
    ], // a wave
    [
      [-0.34 + 0.05 * sway, 0.02, -2.5, 'open'],
      [0.34 + 0.05 * sway, 0.02, -0.6, 'open'],
    ],
    [
      [-0.3 + 0.1 * sway, -0.14, 2.2, 'fist'],
      [0.3 + 0.1 * sway, -0.14, 0.9, 'fist'],
    ], // swinging along
  ][pal];
  return {
    up: up * (0.72 + 0.28 * ((s - 0.9) / 0.145)),
    squash: s,
    lean: 0.05 * sway,
    bend: 0.05 * sway,
    feet: [
      [-wide, 0, odd ? 0 : -tap],
      [wide, 0, odd ? -tap : 0],
    ],
    hands: arms,
    look: [0, 0],
    open: 1,
    mouth: 'smile',
    going: 0,
  };
}

// from one pose to another
export function between(a, b, t) {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const list = (p, q) => p.map((v, i) => (typeof v === 'number' ? mix(v, q[i], t) : t < 0.5 ? v : q[i])),
    out = { ...(t < 0.5 ? a : b) };
  for (const k of ['up', 'squash', 'lean', 'bend', 'open', 'going']) out[k] = mix(a[k], b[k], t);
  out.feet = a.feet.map((p, i) => list(p, b.feet[i]));
  out.hands = a.hands.map((p, i) => list(p, b.hands[i]));
  out.look = list(a.look, b.look);
  return out;
}
