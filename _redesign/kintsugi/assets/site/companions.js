/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The mismatched finials share one moving lid. The dog's ear and the
// tassel on the brush are the last things to settle when it comes down.
import { pose } from './pose.js';
import { sin, cos, max } from './paintbox.js';
import { porcel, brass, iron, black } from './wheel.js';

const persimmon = [1, 0.361, 0.042],
  apricot = [1, 0.565, 0.102],
  deep = [0.041, 0.196, 0.226],
  jade = [0.065, 0.356, 0.377],
  screen = [0.014, 0.058, 0.096],
  sky = [0.81, 0.998, 1],
  pale = [1, 0.901, 0.563];

export function companions(h) {
  const { soft, round, pinTo, wire } = h;
  function glazeFace(head, open, brow) {
    soft(head, brass, 0, 0, 0.175, [0.278, 0.204, 0.103], 1);
    soft(head, screen, 0, 0, 0.196, [0.27, 0.191, 0.113], 0);
    for (const side of [-1, 1]) {
      const p = pose(head, side * 0.11, 0.01 + brow * side, 0.301, 1, 0, 0.075 * side);
      round(p, sky, 0, 0, 0, [0.031, max(0.009, 0.079 * open), 0.014], 0, 0, 0, -0.047 * side);
      if (open > 0.64) round(p, porcel, -0.006, 0.035, 0.013, 0.009);
    }
  }
  function botch(stand, t, rise, jolt, blink) {
    const base = pose(stand, -0.305, 0.013, 0.012, 1, 0, 0.181 + 0.11 * sin(t * 1.55), 0.018);
    for (const side of [-1, 1]) {
      const x = side * 0.127;
      round(base, black, x, 0.046, 0.071, [0.129, 0.047, 0.168]);
      soft(base, persimmon, x, 0.096, 0.071, [0.113, 0.064, 0.153]);
      pinTo(base, brass, [x, 0.113, 0], [x, 0.2, 0], 0.059, 1);
    }
    const trunk = pose(
      base,
      0,
      0.325 + 0.024 * rise,
      0,
      1,
      -0.055 + 0.06 * cos(t * 1.53),
      0,
      0.061 * sin(t * 1.85) - 0.082 * rise,
    );
    soft(trunk, persimmon, 0, 0, 0, [0.223, 0.181, 0.168]);
    soft(trunk, apricot, 0, -0.019, 0.119, [0.185, 0.134, 0.06]);
    round(trunk, brass, 0, -0.014, 0.182, [0.096, 0.092, 0.024], 1);
    round(trunk, deep, 0, -0.014, 0.201, [0.079, 0.077, 0.016]);
    for (const i of [-1, 0, 1])
      soft(trunk, i ? porcel : apricot, 0.032 * i, -0.014, 0.218, [0.009, 0.04 - 0.018 * Math.abs(i), 0.008]);
    round(trunk, brass, 0, 0.191, 0, [0.164, 0.04, 0.143], 1);
    for (const side of [-1, 1]) {
      const arm = pose(
        trunk,
        side * 0.24,
        0.049,
        0,
        1,
        -0.25,
        0.08 * side,
        side < 0 ? -0.73 - 0.49 * rise - 0.31 * cos(t * 2.6) : 0.36 + 0.47 * rise,
      );
      round(arm, deep, 0, 0, 0, 0.083);
      pinTo(arm, brass, [0, 0, 0], [0, -0.191, 0.048], 0.051, 1);
      soft(arm, persimmon, 0, -0.1, 0.025, [0.067, 0.079, 0.075], 0, -0.19);
      round(arm, porcel, 0, -0.214, 0.063, [0.092, 0.098, 0.097]);
      if (side < 0) {
        const brush = pose(arm, -0.03, -0.221, 0.134, 1, 0, 0, 1.159 + 0.35 * rise + 0.12 * sin(4 * t));
        pinTo(brush, iron, [0, -0.184, 0], [0, 0.229, 0], 0.023);
        pinTo(brush, brass, [0, 0.141, 0], [0, 0.24, 0], 0.027, 1);
        round(brush, porcel, 0, 0.285, 0, [0.036, 0.079, 0.037]);
        round(brush, brass, 0.006, 0.338, 0.002, [0.028, 0.057, 0.028], 1, 0, 0, -0.16);
      }
    }
    const head = pose(
      trunk,
      0,
      0.433,
      0,
      1,
      -0.145 + 0.07 * sin(1.62 * t) - 0.13 * rise,
      0.13 * cos(1.87 * t) + 0.134 * rise,
      -0.087 - 0.121 * rise + 0.044 * cos(t * 2.03),
    );
    soft(head, persimmon, 0, 0, 0, [0.354, 0.277, 0.251]);
    for (const sign of [-1, 1]) {
      round(head, brass, sign * 0.343, 0.001, 0, [0.058, 0.12, 0.122], 1);
      round(head, apricot, sign * 0.383, 0.004, 0.005, [0.041, 0.086, 0.092]);
    }
    glazeFace(head, blink, 0.013 * rise);
    round(head, deep, -0.079, 0.263, -0.035, [0.086, 0.039, 0.074]);
    const wireTop = pose(head, -0.079, 0.272, -0.035, 1, 0, 0, 0.16 + 0.145 * jolt);
    wire(
      wireTop,
      brass,
      [
        [0, 0, 0],
        [-0.038, 0.12, 0.01],
        [0.112, 0.21, 0.006],
      ],
      0.017,
    );
    round(wireTop, persimmon, 0.116, 0.21, 0.006, 0.065);
    round(wireTop, brass, 0.114, 0.21, 0.053, [0.035, 0.035, 0.021], 1);
  }
  function fetch(stand, t, rise, jolt, blink) {
    const base = pose(stand, 0.386, 0.009, 0.114, 0.94, 0, -0.37 - 0.092 * sin(1.2 * t));
    const body = pose(base, 0, 0.254 + 0.023 * rise, -0.023, 1, 0.013 + 0.08 * rise, 0, 0.045 * sin(t * 2.2));
    round(body, porcel, 0.037, 0.026, -0.095, [0.244, 0.232, 0.308]);
    round(body, deep, 0.136, 0.042, -0.185, [0.169, 0.182, 0.208]);
    for (const sign of [-1, 1]) {
      const x = sign * 0.124;
      round(base, porcel, x, 0.168, 0.131, [0.089, 0.161, 0.085]);
      round(base, deep, x, 0.064, 0.17, [0.102, 0.069, 0.125]);
      round(base, porcel, x * 1.48, 0.098, -0.211, [0.107, 0.099, 0.153]);
    }
    const wag = pose(body, 0.14, 0.045, -0.26, 1, 0, 0.42 * sin(t * 6.5 + jolt), 0.17 * sin(t * 5.9));
    wire(
      wag,
      brass,
      [
        [0, 0, 0],
        [0.233, 0.057, -0.12],
        [0.29, 0.263, -0.249],
        [0.497, 0.35, -0.31],
      ],
      0.018,
    );
    round(wag, jade, 0.497, 0.35, -0.31, 0.052);
    round(body, persimmon, 0, 0.15, 0.081, [0.215, 0.073, 0.172]);
    round(body, brass, 0.026, 0.109, 0.247, [0.066, 0.069, 0.032], 1);
    const head = pose(
      body,
      -0.004,
      0.399 + 0.037 * rise,
      0.147,
      1,
      -0.088 - 0.18 * rise + 0.052 * cos(t * 3.85),
      0.15 * cos(t * 2.21),
      0.177 + 0.139 * cos(t * 1.74) + 0.103 * jolt,
    );
    soft(head, porcel, 0, 0, 0, [0.29, 0.237, 0.244]);
    soft(head, deep, 0, 0.017, 0.153, [0.237, 0.155, 0.108]);
    for (const sign of [-1, 1])
      round(head, pale, 0.102 * sign, 0.039, 0.261, [0.028, max(0.009, 0.055 * blink), 0.017]);
    round(head, porcel, 0, -0.128, 0.247, [0.157, 0.094, 0.098]);
    soft(head, screen, 0, -0.096, 0.324, [0.075, 0.044, 0.033]);
    round(head, jade, -0.203, 0.224, -0.008, [0.067, 0.16, 0.099], 0, 0, -0.16, 0.264);
    const flop = pose(head, 0.24, 0.176, -0.012, 1, 0, 0, 0.38 + 0.18 * jolt + 0.12 * sin(t * 3.85));
    round(flop, deep, 0.042, -0.144, 0, [0.106, 0.238, 0.14]);
    round(flop, jade, 0.065, -0.237, 0.032, [0.095, 0.129, 0.132]);
  }
  return (stand, t, open, bounce, calm) => {
    botch(stand, t, open, bounce, calm ? 1 : 1 - 0.946 * max(0, cos(t * 2.02 - 2.09)) ** 88);
    fetch(stand, t, open, bounce, calm ? 1 : 1 - 0.91 * max(0, cos(t * 2.36 + 0.65)) ** 76);
  };
}
