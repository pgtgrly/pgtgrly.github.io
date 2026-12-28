/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What Botch built for the shop this time. Each little machine sits in
// the curve of his hand. Its axles turn relative to his wrist.
import {
  B11,
  B12,
  B22,
  BLUE,
  BULB,
  GREY,
  ICE,
  IVORY,
  KIND,
  LIME,
  MINT,
  ORANGE,
  P11,
  PINK,
  R11,
  RED,
  TEAL,
  WHITE,
  YELLOW,
  fill,
} from '../pieces.js';
import { clamp, smooth, TAU } from '../../kit/shape.js';

const { sin, cos, abs, hypot, PI } = Math;

const pair = [-1, 1];

export const face = (motion) => ({ attract: RED, orbit: BLUE, pour: TEAL })[motion] ?? BLUE;
export function gift(o, arm, [x, y], motion, wrong) {
  // A low plinth snaps onto his palm.
  fill(
    o,
    [x - 5, x + 5],
    [13, 15],
    [-3, 3],
    (u, v, z) => (hypot(u - x, z * 1.35) < 4.95 ? (v > 17 ? face(motion) : IVORY) : 0),
    { g: arm },
  );
  if (motion === 'attract') horseshoe(o, arm, x, wrong);
  else if (motion === 'pour') glass(o, arm, x, wrong);
  else planetarium(o, arm, x, y + 4.4, wrong);
}

function horseshoe(o, arm, x, wrong) {
  const g = o.group(
    [x, 27.5, 0],
    (t, s, k) => {
      k.ry = 0.23 * sin(1.1 * t);
      k.rz = (wrong ? PI : 0) + 0.07 * sin(t * 2.2) + 0.14 * s.lit * sin(t * 17);
    },
    arm,
  );
  fill(
    o,
    [x - 10, x + 10],
    [15, 31],
    [-3, 3],
    (u, v, z) => {
      const d = hypot(u - x, Math.min(0, v - 27.5));
      if (d < 4.35 || d > 9.35 || abs(z) > 2.7) return 0;
      if (v > 33.5) return abs(z) > 2 ? GREY : WHITE;
      if (v > 32) return BLUE;
      return (wrong ? u < x : u > x) ? RED : ORANGE;
    },
    { g, seed: 24 },
  );
  // A pair of loose bolts bobs above the poles.
  for (const d of pair) {
    const u = x + d * 7;
    const bolt = o.group(
      [u, 39, 0],
      (t, s, k) => {
        const q = clamp(0.5 + 0.51 * sin(t * 2.82 + d));
        k.y = 3.5 * q - 0.34;
        k.rz = q * d * 0.43;
        k.ry = t;
      },
      g,
    );
    o.lay(R11, GREY, [u, 38.36, 0], undefined, bolt);
    o.lay(B22, YELLOW, [u, 39.56, 0], undefined, bolt);
  }
}

function planetarium(o, arm, x, y, wrong) {
  const at = [x, y, 0];
  for (let i = 0; i < 3; i++) o.lay(B22, TEAL, [x, 18.6 + 1.2 * i, 0], undefined, arm);
  const cradle = o.group(
    at,
    (t, s, k) => {
      k.ry = 0.24 * sin(0.87 * t);
      k.rz = wrong ? 0.57 : -0.39;
    },
    arm,
  );
  const globe = o.group(
    at,
    (t, s, k) => {
      k.ry = t * 0.59;
      k.rx = 0.11;
    },
    cradle,
  );
  fill(
    o,
    [x - 7, x + 7],
    [17, 29],
    [-7, 7],
    (u, v, z) => {
      const h = v - y;
      if (hypot(u - x, h, z) > 6.96) return 0;
      if (abs(h) < 1.1) return IVORY;
      if (abs(h) > 5.6) return YELLOW;
      if (wrong) return h > 1 ? ORANGE : RED;
      return sin(u * 0.64 + z * 0.9) * cos(h * 0.44) > 0.22 ? ICE : BLUE;
    },
    { g: globe, seed: 42 },
  );
  // A tilted ring and its two counterweights.
  const hoop = o.group(
    at,
    (t, s, k) => {
      k.rx = 0.37 + 0.13 * sin(t * 1.1);
      k.ry = t * (1 + s.lit);
    },
    cradle,
  );
  for (let i = 0; i < 56; i++) {
    const a = (i * TAU) / 56;
    const p = [x + 10.3 * cos(a), y, 10.3 * sin(a)];
    o.lay(B11, i % 7 === 0 ? ORANGE : YELLOW, p, undefined, hoop);
    if (i % 28 === 0) {
      o.lay(B22, i ? LIME : RED, [p[0], y + 1.2, p[2]], undefined, hoop);
      o.lay(R11, BULB, [p[0], y + 2.4, p[2]], undefined, hoop, KIND.bulb);
    }
  }
}

function glass(o, arm, x, wrong) {
  const axleAt = [x, 28.2, 0];
  const stand = o.group(
    axleAt,
    (t, s, k) => {
      k.ry = 0.17 * sin(t * 1.2);
      k.rz = PI * (smooth(2.8, 3.72, t % 8) + smooth(6.8, 7.72, t % 8)) + 0.036 * s.lit * sin(t * 20);
    },
    arm,
  );
  for (const d of pair) {
    const c = d > 0 ? TEAL : BLUE;
    for (let i = -6; i < 6; i++) {
      o.lay(B11, c, [x + i + 0.5, 28.2 + d * 9.6, 0], undefined, stand);
      o.lay(P11, MINT, [x + i + 0.5, 28.2 + d * 10.4, 0], undefined, stand);
    }
    for (let n = -7; n < 8; n++) {
      o.lay(R11, c, [x + d * 6.36, 28.2 + n * 1.2, 0], undefined, stand);
    }
    for (let j = 0; j < 7; j++) {
      const reach = Math.min(5, Math.floor(j * 0.98) + 1);
      const h = 28.2 + d * (j + 1) * 1.2;
      for (const edge of pair) o.lay(R11, ICE, [x + edge * reach, h, 0], undefined, stand);
      if (j < 3) continue;
      const half = d < 0 ? Math.max(0, 2 * j - 7) : Math.max(0, 2 * j - 8);
      for (let i = -half; i < half; i += 2)
        o.lay(B12, wrong ? PINK : j % 2 ? ORANGE : YELLOW, [x + i + 1, h, 0], undefined, stand);
    }
  }
  for (let i = 0; i < 4; i++) {
    const grain = o.group(
      axleAt,
      (t, s, k) => {
        k.y = 4.26 - ((t * 4.2 + i * 2.15) % 8.6);
      },
      stand,
    );
    o.lay(R11, i & 1 ? YELLOW : ORANGE, [x, 28.2, 0], undefined, grain);
  }
}
