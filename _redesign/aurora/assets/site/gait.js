/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How something on four legs runs. A pose is a list of numbers, so one can be mixed into another. A gallop has two moments
// with all feet off the snow: once stretched long, once with everything gathered under the belly. While a foot stands it
// stays where it is and the body goes over it. That is where the weight comes from.
import { add, joint, turned, unit } from './rig.js';

const { sin, cos, PI, min, max } = Math,
  TAU = PI * 2;
// the places in a pose
export const X = 0,
  Y = 1,
  PITCH = 2,
  BEND = 3,
  YAW = 4,
  NECK = 5,
  NECKYAW = 6,
  HEAD = 7,
  HEADYAW = 8,
  ROLL = 9,
  EARS = 10,
  TAIL = 11,
  TAILYAW = 12,
  FEET = 13, // four times [x, y, z, how the foot leans, how the toes point]
  LONG = 33;
const LEG = 5;

// when each foot comes down and leaves, in parts of one round. Right hind, left hind, right fore, left fore
const STEPS = [
  [0.0, 0.23],
  [0.075, 0.3],
  [0.52, 0.735],
  [0.41, 0.625],
];
const STRETCHED = 0.355, // of a round: here he is longest
  PUSH = 0.23; // and here his nose is highest

const wrap = (t) => t - Math.floor(t);
const ease = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;
// through a few points [t, value], softly
function through(points, t) {
  let i = 0;
  while (i < points.length - 2 && t > points[i + 1][0]) i++;
  const [a, b] = [points[i], points[i + 1]];
  return mix(a[1], b[1], ease(min(1, max(0, (t - a[0]) / (b[0] - a[0])))));
}

export function gallop(
  who,
  t,
  { stride = 2.6, power = 1, ground = () => 0, out = new Float32Array(LONG) } = {},
) {
  const long = cos(TAU * (t - STRETCHED)), // 1 stretched, -1 gathered
    air = cos(2 * TAU * (t - STRETCHED)); // 1 in both leaps
  out[X] = 0;
  out[Y] = who.tall - 0.012 + power * (0.05 * air + 0.022 * long);
  out[PITCH] = power * 0.2 * cos(TAU * (t - PUSH));
  out[BEND] = -0.22 + power * (0.86 * long + 0.06 * air);
  out[YAW] = 0;
  out[NECK] = 0.42 - 0.2 * long * power + 0.1 * out[PITCH];
  out[NECKYAW] = 0;
  out[HEAD] = -0.16 + 0.1 * long * power - 0.08 * air;
  out[HEADYAW] = 0;
  out[ROLL] = 0;
  out[EARS] = 0.75 + 0.2 * long;
  out[TAIL] = 0.12 + power * 0.62 * cos(TAU * (t - 0.6));
  out[TAILYAW] = 0;
  const { hip, shoulder } = who;
  STEPS.forEach(([down, up], i) => {
    const hind = i < 2,
      side = i % 2 ? -1 : 1,
      at = FEET + i * LEG,
      stand = up - down,
      root = hind ? hip : shoulder;
    const ahead = root[0] + (hind ? 0.5 : 0.53) * stride * stand + (hind ? 0.03 : 0.02),
      back = ahead - stride * stand;
    const p = wrap(t - down) / 1;
    let x, y, lean, toes;
    if (p < stand) {
      const q = p / stand;
      x = ahead - stride * p;
      y = 0;
      lean = mix(-0.5, 0.95, q * q * 0.4 + q * 0.6);
      toes = 0;
      if (q > 0.72) y = 0.05 * ((q - 0.72) / 0.28) ** 2; // the heel is up already
      if (q > 0.72) toes = -0.7 * ((q - 0.72) / 0.28) ** 2;
    } else {
      const q = (p - stand) / (1 - stand),
        q2 = q * q,
        q3 = q2 * q,
        m = -stride * (1 - stand) * (hind ? 0.42 : 0.36);
      x = (2 * q3 - 3 * q2 + 1) * back + (q3 - 2 * q2 + q) * m + (3 * q2 - 2 * q3) * ahead + (q3 - q2) * m;
      if (hind) {
        y = through(
          [
            [0, 0.05],
            [0.24, 0.19],
            [0.55, 0.13],
            [0.82, 0.1],
            [1, 0],
          ],
          q,
        );
        lean = through(
          [
            [0, 0.95],
            [0.25, 1.5],
            [0.6, 0.75],
            [1, -0.5],
          ],
          q,
        );
        toes = through(
          [
            [0, -0.7],
            [0.25, -2.1],
            [0.6, -0.9],
            [0.9, 0.2],
            [1, 0],
          ],
          q,
        );
      } else {
        y = through(
          [
            [0, 0.05],
            [0.3, 0.2],
            [0.62, 0.25],
            [0.86, 0.15],
            [1, 0],
          ],
          q,
        );
        lean = through(
          [
            [0, 0.95],
            [0.3, 1.9],
            [0.6, 1.5],
            [0.86, -0.7],
            [1, -0.5],
          ],
          q,
        );
        toes = through(
          [
            [0, -0.7],
            [0.3, -2.3],
            [0.6, -1.7],
            [0.88, 0.25],
            [1, 0],
          ],
          q,
        );
      }
    }
    out[at] = x;
    out[at + 1] = y * (0.6 + 0.4 * power) + ground(x);
    out[at + 2] = side * (hind ? 0.075 : 0.06);
    out[at + 3] = lean;
    out[at + 4] = toes;
  });
  return out;
}

// he stands, and breathes
export function standing(who, t, { ground = () => 0, out = new Float32Array(LONG) } = {}) {
  const breath = sin(t * 2.1);
  out.fill(0);
  out[Y] = who.tall + 0.004 * breath;
  out[PITCH] = 0.03;
  out[BEND] = -0.12 + 0.02 * breath;
  out[NECK] = 0.78;
  out[HEAD] = -0.12;
  out[TAIL] = -0.75 + 0.08 * sin(t * 1.3);
  out[TAILYAW] = 0.12 * sin(t * 0.9);
  const x = [who.hip[0] - 0.05, who.hip[0] + 0.05, who.shoulder[0] + 0.02, who.shoulder[0] - 0.05];
  for (let i = 0; i < 4; i++) {
    const at = FEET + i * LEG;
    out[at] = x[i];
    out[at + 1] = ground(x[i]);
    out[at + 2] = (i % 2 ? -1 : 1) * (i < 2 ? 0.085 : 0.075);
    out[at + 3] = i < 2 ? 0.3 : 0.02;
  }
  return out;
}

export function blend(a, b, t, out = a) {
  for (let i = 0; i < LONG; i++) out[i] = mix(a[i], b[i], t);
  return out;
}

/* ---- the skeleton that takes such a pose ---- */
// 0 to 3 the back, 4 neck, 5 head, 6 and 7 the ears, 8 to 15 the tail, then four legs of four: 16 hind right, 20 hind left,
// 24 fore right, 28 fore left
export const TAILS = 8,
  PARTS = 32;
const swing = (v, yaw) => [v[0] * cos(yaw) + v[2] * sin(yaw), v[1], v[2] * cos(yaw) - v[0] * sin(yaw)];
const RIGHT = [0, 0, 1];

// `tail` is a list of [up, sideways] angles, one for each piece, as the tail really hangs
export function skeleton(who, pose, tail) {
  const bones = [],
    piece = who.back / 4;
  // the back, from the middle to both ends
  const lie = (k) => {
    const s = (k - 1.5) / 4; // the middle of piece k
    return [pose[PITCH] + pose[BEND] * s, pose[YAW] * s];
  };
  const step = (k, l) => {
    const [a, yaw] = lie(k);
    return swing([cos(a) * l, sin(a) * l, 0], yaw);
  };
  const mid = [pose[X], pose[Y], 0],
    dots = [];
  dots[2] = mid;
  dots[3] = add(mid, step(2, piece));
  dots[4] = add(dots[3], step(3, piece));
  dots[1] = add(mid, step(1, piece), -1);
  dots[0] = add(dots[1], step(0, piece), -1);
  for (let k = 0; k < 4; k++) bones.push([dots[k], dots[k + 1], swing(RIGHT, lie(k)[1])]);
  const front = lie(3),
    rear = lie(0);
  // neck and head
  const ny = front[1] + pose[NECKYAW],
    hy = ny + pose[HEADYAW];
  const neck = add(dots[4], swing([cos(pose[NECK]) * who.neck, sin(pose[NECK]) * who.neck, 0], ny));
  bones.push([dots[4], neck, swing(RIGHT, ny)]);
  const nose = add(neck, swing([cos(pose[HEAD]) * who.head, sin(pose[HEAD]) * who.head, 0], hy));
  const tilt = swing([0, sin(pose[ROLL]), cos(pose[ROLL])], hy);
  bones.push([neck, nose, tilt]);
  // ears: from the skull, back when he runs
  const hx = unit([nose[0] - neck[0], nose[1] - neck[1], nose[2] - neck[2]]),
    hu = unit([
      tilt[1] * hx[2] - tilt[2] * hx[1],
      tilt[2] * hx[0] - tilt[0] * hx[2],
      tilt[0] * hx[1] - tilt[1] * hx[0],
    ]);
  for (const side of [1, -1]) {
    const [ex, eu, es] = who.ear;
    let from = add(add(add(neck, hx, ex), hu, eu), tilt, es * side);
    const a = pose[EARS];
    const to = add(
      add(add(from, hu, cos(a) * who.ears), hx, -sin(a) * who.ears),
      tilt,
      side * who.ears * 0.28,
    );
    bones.push([from, to, tilt]);
  }
  // the tail
  let from = add(dots[0], swing(turned([who.rump[0], who.rump[1], 0], rear[0]), rear[1]));
  for (let k = 0; k < TAILS; k++) {
    const [up, yaw] = tail[k];
    const to = add(from, swing([-cos(up) * who.tail, sin(up) * who.tail, 0], yaw));
    bones.push([from, to, swing([0, 0, -1], yaw)]);
    from = to;
  }
  // the legs hang on the back and stand on their feet
  for (let i = 0; i < 4; i++) {
    const at = FEET + i * LEG,
      hind = i < 2,
      side = i % 2 ? -1 : 1,
      end = hind ? rear : front,
      base = hind ? dots[0] : dots[4],
      hang = hind ? who.hang[0] : who.hang[1],
      [upper, lower, foot, toe] = hind ? who.legs[0] : who.legs[1];
    const top = add(base, swing(add(turned([hang[0], hang[1], 0], end[0]), [0, 0, side * hang[2]]), end[1]));
    const paw = [pose[at], pose[at + 1] + who.sole, pose[at + 2]],
      lean = pose[at + 3];
    // the shoulder blade glides with the foot
    if (!hind) top[0] += max(-0.05, min(0.07, (paw[0] - top[0]) * 0.16));
    const heel = [paw[0] + sin(lean) * foot, paw[1] + cos(lean) * foot, paw[2]];
    const knee = joint(top, heel, upper, lower, hind ? [1, 0.25, 0.12 * side] : [-1, -0.1, 0.18 * side]);
    const a = pose[at + 4];
    bones.push([top, knee, RIGHT], [knee, heel, RIGHT], [heel, paw, RIGHT]);
    bones.push([paw, [paw[0] + cos(a) * toe, paw[1] + sin(a) * toe, paw[2]], RIGHT]);
  }
  return bones;
}
