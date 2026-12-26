/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The masks themselves: one plan for each temper. Numbers are mm on the face, x out from the middle, y up from the eyes.
import { smooth } from '../kit/shape.js';
import { tools } from './hammer.js';

const { fold, swell, dome, rope } = tools;
const hole = (cx, cy, rx, ry) => (x, y) => (Math.hypot((x - cx) / rx, (y - cy) / ry) - 1) * Math.min(rx, ry);
// a slot with round ends, for eyes that are nearly shut or that belong to a robot
const slot = (cx, cy, w, h, r) => (x, y) => {
  const dx = Math.abs(x - cx) - w + r,
    dy = Math.abs(y - cy) - h + r;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
};
// a mouth: `half` as wide as this, open by twice `gape`, corners lower than the middle by `droop` (or higher: a grin)
const lips =
  ({ y, half, gape, droop }) =>
  (px, py) => {
    const mid = y - droop * (px / half) ** 2,
      r = Math.min(6, gape),
      pinch = gape * (1 - 0.35 * (px / half) ** 2);
    const dx = Math.abs(px) - (half - r),
      dy = Math.abs(py - mid) - (pinch - r);
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  };
// gold leaf round an eye, from the hole up to the lid
const ringed = (cx, cy, from, to) => (x, y) => {
  const r = Math.hypot(x - cx, y - cy);
  return smooth(to, to - 1, r) * smooth(from, from + 1, r);
};
// a nose is raised last, over everything
const nose =
  ({ high, wide, wing, at = 18, foot = 60, cut = 3 }) =>
  (x, y) => {
    const down = -y,
      up = 4 + high * smooth(4, foot - 10, down) ** 1.25,
      w = wide * (0.62 + smooth(10, foot - 10, down));
    const ridge = up * Math.exp(-((x / w) ** 2.6)) * smooth(foot + 6, foot - 5, down) * smooth(-10, 4, down);
    const wingY = foot - 10,
      near = Math.hypot((x - at) / 11, (down - wingY) / 11.5);
    const side = wing * Math.sqrt(Math.max(0, 1 - near * near));
    const groove = -cut * Math.exp(-(((near - 1.12) / 0.14) ** 2)) * smooth(at - 6, at + 2, x);
    const k = 5,
      h = Math.max(k - Math.abs(ridge - side), 0) / k;
    return Math.max(ridge, side) + h * h * k * 0.25 + groove;
  };
const droopy = (by) => (x, y, d) => by * smooth(9, 27, d) * smooth(-30, -48, y); // the tip of a nose
// the outline: rounded corners on top, cut off in front of the ears, narrow at the chin
const face = (x, y, z) => {
  const dx = x + Math.max(0, -z - 30) * 0.5 - 92,
    dy = Math.abs(y + 32) - 117,
    r = 30;
  const box =
    Math.hypot(Math.max(dx + r, 0), Math.max(dy + r, 0)) + Math.min(Math.max(dx + r, dy + r), 0) - r;
  return Math.min(-box, z + 64, y + 143);
};

const MOUTH = {
  fury: { y: -84, half: 38, gape: 11.5, droop: 7 },
  laugh: { y: -101, half: 45, gape: 17, droop: -17 },
  calm: { y: -88, half: 21, gape: 4.2, droop: 1.5 },
  crow: { y: -98, half: 34, gape: 5, droop: 10 },
  self: { y: -78, half: 33, gape: 9, droop: -9 },
};

/* Angry from above, delighted from below: the brows and the cheeks are cut off sharp underneath, so a low flame lights a different face. */
export const fury = {
  mouth: MOUTH.fury,
  plan: {
    width: [
      [86, 70],
      [60, 78],
      [30, 81],
      [0, 81],
      [-30, 82],
      [-55, 78],
      [-75, 71],
      [-95, 62],
      [-115, 51],
      [-130, 40],
      [-147, 25],
    ],
    front: [
      [86, -5],
      [60, 5],
      [35, 9],
      [20, 9],
      [5, 1],
      [-20, 1],
      [-45, 2],
      [-70, 4],
      [-90, 5],
      [-105, 8],
      [-125, 17],
      [-138, 12],
      [-147, 0],
    ],
    back: -78,
    top: 86,
    chin: -147,
    hang: droopy(5),
    marks: [
      // forehead
      fold(
        [
          [-22, 60],
          [0, 54],
          [22, 60],
          [44, 73],
          [62, 87],
        ],
        { high: 6.5, soft: 7, hard: 2.2, turn: 1 },
      ),
      fold(
        [
          [-20, 73],
          [0, 67],
          [20, 73],
          [38, 83],
          [48, 91],
        ],
        { high: 5, soft: 6, hard: 2, turn: 1 },
      ),
      swell(40, 62, 26, 14, 3),
      rope(
        [
          [17, 33],
          [27, 27],
          [44, 31],
          [60, 39],
          [76, 51],
        ],
        { high: 9 },
      ),
      // brow, and the knots between the eyes
      fold(
        [
          [5, 1],
          [18, 8],
          [37, 14],
          [58, 17],
          [80, 29],
        ],
        { high: 14.5, soft: 11, hard: 2.6, turn: 1, valley: 0.4, ends: [0.1, 0.3] },
      ),
      swell(7, 16, 5.5, 8, 9),
      swell(0, 28, 7, 8, 4),
      swell(0, 0, 8, 5, -6),
      // eyes
      swell(37, -4, 25, 17, -9),
      dome(37, -1, 18, 10.5),
      // the folds under them, fanning out to the temple
      fold(
        [
          [14, -9],
          [24, -19],
          [40, -22],
          [57, -14],
          [72, 4],
        ],
        { high: 5.5, soft: 4.8, hard: 1.7, turn: -1 },
      ),
      fold(
        [
          [14, -16],
          [27, -28],
          [46, -30],
          [64, -19],
          [80, 2],
        ],
        { high: 6.2, soft: 5.4, hard: 1.8, turn: -1 },
      ),
      fold(
        [
          [50, -36],
          [66, -28],
          [82, -8],
        ],
        { high: 5, soft: 5, hard: 1.8, turn: -1 },
      ),
      // cheekbones, cut off sharp on the outside
      fold(
        [
          [26, -45],
          [40, -50],
          [54, -53],
          [68, -46],
          [80, -30],
        ],
        { high: 13, soft: 15, hard: 4.2, turn: -1, valley: 0.35, ends: [0.25, 0.3] },
      ),
      // from the nose down round the mouth
      fold(
        [
          [33, -57],
          [42, -67],
          [45, -80],
          [42, -95],
          [34, -106],
        ],
        { high: 7, soft: 3.8, hard: 1.6, turn: 1 },
      ),
      fold(
        [
          [42, -60],
          [51, -70],
          [53.5, -84],
          [50, -100],
          [41, -112],
        ],
        { high: 7, soft: 4, hard: 1.6, turn: 1 },
      ),
      fold(
        [
          [56, -64],
          [61, -74],
          [62, -88],
          [57, -104],
        ],
        { high: 5.5, soft: 4.6, hard: 1.7, turn: 1 },
      ),
      // the corners of the mouth, pulled down hard
      swell(41, -95, 6, 8, -7),
      fold(
        [
          [39, -96],
          [43, -106],
          [41, -119],
          [33, -128],
        ],
        { high: 6, soft: 5, hard: 1.8, turn: 1 },
      ),
      swell(68, -82, 12, 24, 4),
      // lips and chin
      swell(0, -70, 34, 9, 4),
      swell(13, -104, 14, 6, 6.5),
      swell(-13, -104, 14, 6, 6.5),
      fold(
        [
          [-14, -124],
          [0, -118],
          [14, -124],
          [38, -132],
        ],
        { high: 9, soft: 14, hard: 2.6, turn: -1, valley: 0.4 },
      ),
      swell(72, 36, 14, 22, -4),
    ],
    over: nose({ high: 25, wide: 8, wing: 15 }),
    // gold leaf on the eyes, up to the lids
    gild: ringed(37, -1, 10.6, 17.2),
    cuts: [hole(37, -1, 10, 10), lips(MOUTH.fury), hole(10.5, -60.5, 5.5, 2.6)],
    edge: face,
  },
};

/* An old man who has heard the joke before and still likes it. */
export const laugh = {
  mouth: MOUTH.laugh,
  plan: {
    width: [
      [86, 68],
      [60, 77],
      [30, 82],
      [0, 84],
      [-30, 87],
      [-55, 86],
      [-75, 81],
      [-95, 72],
      [-115, 60],
      [-130, 47],
      [-147, 28],
    ],
    front: [
      [86, -8],
      [60, 4],
      [35, 8],
      [20, 8],
      [5, 2],
      [-20, 2],
      [-45, 4],
      [-70, 5],
      [-90, 4],
      [-110, 5],
      [-128, 13],
      [-139, 9],
      [-147, -2],
    ],
    back: -78,
    top: 86,
    chin: -147,
    hang: droopy(7),
    marks: [
      ...[
        [52, 4.5],
        [63, 5],
        [74, 4.5],
      ].map(([y, high]) =>
        fold(
          [
            [-34, y - 5],
            [-17, y + 3],
            [0, y - 1],
            [17, y + 3],
            [34, y - 5],
            [52, y - 13],
          ],
          { high, soft: 6, hard: 2.2, turn: 1, ends: [0.05, 0.3] },
        ),
      ),
      // brows lifted right up
      fold(
        [
          [8, 18],
          [22, 32],
          [42, 37],
          [62, 29],
          [80, 10],
        ],
        { high: 10, soft: 9, hard: 3, turn: 1, valley: 0.3 },
      ),
      swell(0, 14, 9, 9, -4),
      // eyes squeezed shut by the cheeks
      swell(38, 6, 26, 15, -7),
      dome(38, 4, 19, 8),
      fold(
        [
          [13, -8],
          [27, -15],
          [44, -15],
          [60, -6],
          [70, 4],
        ],
        { high: 7, soft: 6, hard: 2, turn: -1 },
      ),
      // crow's feet
      ...[
        [
          [62, 10],
          [72, 17],
          [84, 21],
        ],
        [
          [64, 3],
          [75, 5],
          [88, 5],
        ],
        [
          [63, -4],
          [74, -7],
          [86, -12],
        ],
      ].map((p) => fold(p, { high: 4.5, soft: 3.6, hard: 1.4, turn: 1, ends: [0.2, 0.3] })),
      // cheeks like two apples
      swell(52, -42, 21, 18, 17, 2.6),
      fold(
        [
          [24, -50],
          [40, -64],
          [54, -76],
          [60, -94],
          [54, -112],
        ],
        { high: 8, soft: 5, hard: 1.8, turn: 1 },
      ),
      fold(
        [
          [42, -62],
          [60, -70],
          [70, -86],
          [68, -106],
        ],
        { high: 6.5, soft: 5, hard: 1.8, turn: 1 },
      ),
      swell(0, -73, 30, 7, 4),
      swell(0, -128, 26, 9, 9),
      fold(
        [
          [-22, -121],
          [0, -124],
          [22, -121],
        ],
        { high: 4, soft: 5, hard: 1.8, turn: -1 },
      ),
    ],
    over: nose({ high: 20, wide: 11, wing: 17, at: 20, foot: 58 }),
    cuts: [
      (x, y) => Math.max(hole(38, -1, 17, 11)(x, y), -hole(38, -7, 19, 11)(x, y)),
      lips(MOUTH.laugh),
      hole(11, -58.5, 5, 2.4),
    ],
    edge: face,
  },
};

/* Nobody in particular, thinking about nothing. The quiet one is the one people stop at. */
export const calm = {
  mouth: MOUTH.calm,
  plan: {
    width: [
      [86, 66],
      [60, 74],
      [30, 77],
      [0, 77],
      [-30, 77],
      [-55, 73],
      [-75, 67],
      [-95, 58],
      [-115, 47],
      [-130, 37],
      [-147, 22],
    ],
    front: [
      [86, -8],
      [60, 2],
      [35, 6],
      [20, 7],
      [5, 3],
      [-20, 2],
      [-45, 3],
      [-70, 4],
      [-90, 5],
      [-108, 6],
      [-125, 13],
      [-138, 9],
      [-147, -2],
    ],
    back: -78,
    top: 86,
    chin: -147,
    hang: droopy(3),
    marks: [
      fold(
        [
          [9, 13],
          [22, 24],
          [42, 28],
          [62, 21],
          [78, 8],
        ],
        { high: 4.5, soft: 11, hard: 5, turn: 1, valley: 0.1 },
      ),
      swell(37, 2, 25, 14, -5),
      dome(37, -1, 19, 9),
      fold(
        [
          [17, 2],
          [28, 9],
          [42, 10],
          [57, 2],
        ],
        { high: 1.8, soft: 2.4, hard: 1.2, turn: 1 },
      ),
      fold(
        [
          [18, -13],
          [34, -19],
          [54, -13],
        ],
        { high: 1.6, soft: 5, hard: 2.4, turn: -1 },
      ),
      swell(52, -36, 24, 20, 5),
      fold(
        [
          [26, -54],
          [36, -68],
          [38, -82],
        ],
        { high: 2.6, soft: 8, hard: 3.4, turn: 1 },
      ),
      swell(0, -79, 15, 4.5, 4),
      swell(0, -98, 13, 5, 5.5),
      swell(0, -107, 16, 3, -2.5),
      swell(0, -127, 18, 11, 5),
    ],
    over: nose({ high: 19, wide: 6.4, wing: 9, at: 12, foot: 58, cut: 0.8 }),
    cuts: [slot(37, -4, 15, 1.9, 1.9), lips(MOUTH.calm), hole(8, -58, 3.6, 1.8)],
    edge: face,
  },
};

const beakAt = (down) => 7 + 14 * smooth(0, 60, down) * smooth(112, 70, down); // half its width, this far below the eyes

/* A crow: the oldest joke in the workshop, and the one everybody wants to wear. */
export const crow = {
  plan: {
    width: [
      [86, 66],
      [60, 75],
      [30, 79],
      [0, 80],
      [-30, 79],
      [-55, 73],
      [-75, 65],
      [-95, 56],
      [-115, 46],
      [-130, 36],
      [-147, 22],
    ],
    front: [
      [86, -6],
      [60, 5],
      [35, 9],
      [20, 9],
      [5, 2],
      [-20, 2],
      [-45, 2],
      [-70, 1],
      [-90, 0],
      [-110, 3],
      [-128, 7],
      [-138, 4],
      [-147, -5],
    ],
    back: -78,
    top: 86,
    chin: -147,
    hang: (x, y, d) => 40 * smooth(14, 88, d) ** 1.8,
    marks: [
      // feathers, three rows of them swept back from the beak
      ...[0, 1, 2, 3].map((i) =>
        fold(
          [
            [12 + i * 3, 44 + i * 11],
            [30 + i * 4, 48 + i * 11],
            [52 + i * 3, 58 + i * 10],
            [70, 74 + i * 7],
          ],
          { high: 6 - i * 0.6, soft: 7, hard: 2, turn: 1, ends: [0.1, 0.2] },
        ),
      ),
      ...[0, 1, 2, 3].map((i) =>
        fold(
          [
            [44 + i * 6, -34 - i * 7],
            [58 + i * 4, -50 - i * 8],
            [62 + i * 2, -70 - i * 9],
            [56, -92 - i * 8],
          ],
          { high: 6, soft: 6, hard: 2, turn: 1, ends: [0.15, 0.3] },
        ),
      ),
      fold(
        [
          [9, 6],
          [22, 17],
          [40, 21],
          [60, 18],
          [80, 26],
        ],
        { high: 12, soft: 9, hard: 2.6, turn: 1, valley: 0.4 },
      ),
      swell(39, -1, 25, 18, -8),
      dome(39, -1, 20, 12),
      fold(
        [
          [17, -16],
          [30, -24],
          [46, -23],
          [62, -11],
        ],
        { high: 5, soft: 5, hard: 1.8, turn: -1 },
      ),
      swell(0, -124, 20, 9, 6),
    ],
    // the beak, with a hollow for the nostril and a sharp keel
    over(x, y) {
      const down = -y,
        along = smooth(-10, 52, down) * smooth(95, 70, down),
        w = beakAt(down);
      const beak = 88 * along ** 1.4 * Math.exp(-((x / w) ** 1.5)),
        low = 30 * smooth(97, 104, down) * smooth(128, 106, down) * Math.exp(-((x / 15) ** 1.8));
      return beak + low - 4 * Math.exp(-(((x - 11) / 4) ** 2) - ((down - 34) / 7) ** 2);
    },
    gild(x, y) {
      const down = -y,
        w = beakAt(down) * 1.25,
        beak = smooth(w + 1, w, x) * smooth(4, 14, down) * smooth(122, 116, down);
      return Math.max(beak, ringed(39, -1, 11, 18.5)(x, y));
    },
    cuts: [hole(39, -1, 11, 11), lips(MOUTH.crow)],
    edge: face,
  },
};

/* The armourer's own face, by the armourer. He measured everything twice and wrote down the wrong one. */
export const self = {
  mouth: MOUTH.self,
  plan: {
    width: [
      [70, 72],
      [60, 84],
      [48, 90],
      [20, 92],
      [-20, 92],
      [-60, 91],
      [-90, 88],
      [-108, 80],
      [-120, 66],
    ],
    front: [
      [70, -12],
      [60, 2],
      [46, 8],
      [20, 9],
      [-20, 9],
      [-60, 9],
      [-90, 6],
      [-108, -2],
      [-120, -16],
    ],
    back: -62,
    top: 70,
    chin: -120,
    marks: [
      // the frame round a screen, beaten up from behind like everything else
      (x, y) => 7 * Math.exp(-((Math.max(Math.abs(slot(0, -24, 74, 62, 22)(x, y)) - 2.5, 0) / 2.6) ** 2)),
      // worried brows, because the real ones have wrinkles and so should he
      fold(
        [
          [12, 22],
          [24, 30],
          [40, 31],
          [56, 24],
        ],
        { high: 7, soft: 6, hard: 2, turn: 1 },
      ),
      fold(
        [
          [-16, 44],
          [0, 48],
          [16, 44],
          [34, 38],
        ],
        { high: 4, soft: 5, hard: 1.8, turn: 1 },
      ),
      fold(
        [
          [37, -56],
          [47, -66],
          [49, -80],
          [43, -94],
        ],
        { high: 5, soft: 4, hard: 1.6, turn: 1 },
      ),
      swell(54, -46, 13, 10, 8),
      swell(0, -47, 9, 7, 13, 2.6),
    ],
    gild: (x, y) => smooth(5.2, 4.2, slot(33, -8, 8, 17, 4)(x, y)),
    cuts: [slot(33, -8, 8, 17, 4), lips(MOUTH.self)],
    edge: (x, y, z) => Math.min(-slot(0, -25, 90, 93, 34)(x, y), z + 46),
    // one eye went in too high, and the mouth slid off towards it
    warp(x, y) {
      const eye = smooth(31, 21, Math.hypot(x - 33, (y + 8) * 0.8)),
        lip = smooth(56, 40, Math.abs(x)) * smooth(26, 14, Math.abs(y + 78));
      return [3 * eye, 8 * eye + x * 0.17 * lip];
    },
  },
};
