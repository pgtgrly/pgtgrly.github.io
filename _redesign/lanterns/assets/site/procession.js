/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Overlapping silk sections carried on flexible rods. A travelling wave reaches the head last.
import {
  paper,
  oval,
  line,
  brush,
  bloom,
  wash,
  atan2,
  hypot,
  sin,
  cos,
  place,
  min,
  max,
  ease,
} from './paintbox.js';
import { head } from './dragon-face.js';
import { light } from './silk.js';
const shade = '#78133a',
  gold = '#ffcf49',
  warm = '#fff8a1';
function body(c) {
  c.translate(58, 109);
  const back = 'M16 -40Q-32 -40 -46 -92Q-17 -74 3 -77Q19 -63 29 -39Z';
  brush(c, back, wash(c, -18, -91, -17, -37, '#ffef9c', '#ff6722', '#aa1437'), shade, 4);
  line(c, 'M-43 -89Q-13 -51 23 -49', gold, 3);
  line(c, 'M-15 -69L-8 -58M-30 -77L-25 -67', warm, 1.87);
  const paper = 'M-33 -41C-10 -62 31 -65 41 -41Q47 2 39 48Q11 61 -32 53Q-49 45 -42 -4Z';
  brush(c, paper, bloom(c, -6, -7, 59, '#ffff96', '#ffa53b', '#ee4320', '#b80f2f'), shade, 3);
  brush(
    c,
    'M-41 25Q-13 44 40 31L40 50Q3 66 -33 53Z',
    wash(c, 11, 27, 9, 58, '#ff8a3b', '#ffdc39', '#ed4619'),
    shade,
    2,
  );
  line(c, 'M-32 35Q-17 48 26 43 M-29 44Q2 51 29 47', warm, 1.9);
  for (let i = -2; i <= 1; i++) {
    const x = i * 16;
    line(c, 'M' + x + ' -47Q' + (x + 18) + ' 12 ' + (x - 2) + ' 54', '#b2311cbd', 1.36);
  }
  line(c, 'M-31 -43 C10 -43 -22 1 -35 -6Q-6 -11 -12 14Q-26 30 -33 15', '#891437', 3.76);
  const scale = 'M-36 -19Q11 -31 7 -6Q1 9 -38 9Q-10 -9 -36 -19Z';
  brush(c, scale, wash(c, -32, -13, 3, 5, '#bb1327', '#ff6624', '#ffe136'), shade, 2);
  line(c, 'M-33 -15Q-5 -24 -5 -9Q-6 -3 -11 -6 M-19 1L-31 7', warm, 2.25);
  brush(c, 'M-37 -34Q-7 -47 8 -25Q3 -11 -25 -26Z', gold, shade, 2.2);
  brush(c, 'M-37 17Q-16 5 6 16Q2 36 -21 30Z', '#f92420', shade, 2);
  line(c, 'M-31 18Q-17 18 -6 23', gold, 3.6);
  line(c, 'M-38 -45Q-50 11 -38 48', gold, 2.2);
}
function tail(c) {
  c.translate(225, 118);
  const flame =
    'M25 -8C-16 -92 -116 -16 -178 -73Q-158 -27 -125 -29C-174 -11 -194 -19 -214 -48Q-206 12 -169 18Q-103 31 -68 20Q-103 62 -153 55C-113 108 -8 61 25 -8Z';
  brush(c, flame, wash(c, -126, -74, -131, 64, '#ffef85', '#ff7420', '#ca172a', '#ffca28'), shade, 5);
  const blade = 'M13 -6Q-32 -36 -80 -36Q-110 -29 -133 -47Q-102 -10 -77 -13Q-124 10 -154 3Q-97 34 -5 3Z';
  brush(c, blade, wash(c, -173, -11, -11, -32, '#ffe668', '#ef3431', '#a8113d'), gold, 3);
  line(c, 'M14 6Q-83 85 -142 62 M-16 -17Q-67 -16 -99 -31 M-77 -24Q-118 4 -170 -12', warm, 2.6);
  line(c, 'M17 -4Q-24 -17 -68 -4Q-118 4 -145 -6', gold, 3.9);
}
function arm(c) {
  c.translate(63, 47);
  brush(
    c,
    'M-32 -24Q25 -34 61 28L54 53Q96 42 125 74L110 98L65 85Q31 108 18 66Q11 29 -29 25Z',
    wash(c, 0, -30, 79, 113, '#ce1b2d', '#ff8c29', '#f52d23', '#b61a38'),
    shade,
    4,
  );
  line(c, 'M-12 14Q36 47 30 59Q53 93 108 83 M5 -12Q13 -26 52 35', gold, 3);
  for (let i = 0; i < 4; i++) {
    const y = i * 15;
    line(c, 'M' + (-13 + i * 10) + ' ' + y + 'l29 -23', shade, 2);
  }
  for (let i = 0; i < 3; i++) {
    const a = i * 0.41 - 0.51;
    place(c, 103, 79, a, 0.93, () => {
      brush(
        c,
        'M-6 -11 Q26 -28 35 -16 Q50 -4 39 10 Q30 -7 16 -2 L0 9',
        wash(c, 0, -11, 3, 12, '#fff2a7', '#ffc533', '#e83923'),
        shade,
        3,
      );
      line(c, 'M34 -15Q48 -4 39 8', warm, 4);
    });
  }
  oval(c, 94, 77, 23, 22, bloom(c, 89, 74, 30, '#ffeda2', '#ff8123', '#ed2830'), 0, shade, 2);
  line(c, 'M89 83Q76 79 87 68Q100 63 104 78', shade, 2.4);
}
const rib = paper(112, 180, body, 1.42);
const streamers = paper(254, 224, tail, 1.25);
const paw = paper(242, 194, arm, 1.33);
const wide = [
  [-449, -21],
  [-347, -143, -287, 133, -153, 82],
  [-78, 47, -66, -110, 49, -93],
  [172, -65, 133, 89, 224, 84],
  [268, 81, 277, 4, 310, -5],
];
const coiled = [
  [-189, -158],
  [-109, -230, 127, -229, 75, -128],
  [27, -47, -207, -40, -223, 86],
  [-244, 239, -43, 241, 31, 167],
  [75, 122, 49, 35, 111, 29],
];
const COUNT = 53;
// Sample the curve in proportion to the width of each segment. The
// small ribs at the tail overlap as fully as those on the chest.
function curve(path, n, points) {
  const span = path.length - 1;
  const N = 40 * span;
  const samples = new Float32Array((N + 1) * 2);
  const along = new Float32Array(N + 1);
  for (let i = 0; i <= N; i++) {
    const f = (span * i) / N;
    const j = min(span - 1, Math.floor(f));
    const a = f - j,
      b = 1 - a;
    const from = path[j],
      to = path[j + 1];
    for (let axis = 0; axis < 2; axis++) {
      samples[2 * i + axis] =
        b * b * b * from[from.length - 2 + axis] +
        3 * b * b * a * to[axis] +
        3 * a * a * b * to[axis + 2] +
        a * a * a * to[axis + 4];
    }
    if (i)
      along[i] =
        along[i - 1] + hypot(samples[2 * i] - samples[2 * i - 2], samples[2 * i + 1] - samples[2 * i - 1]);
  }
  let total = 0;
  for (let i = 0; i <= COUNT; i++) {
    n[i] = 0.37 + 0.69 * ease(i / 14) - 0.09 * sin(i * 0.21);
    if (i) total += n[i];
  }
  let f = 0,
    j = 1;
  for (let i = 0; i <= COUNT; i++) {
    if (i) f += (n[i] * along[N]) / total;
    while (j < N && along[j] < f) j++;
    const a = (f - along[j - 1]) / (along[j] - along[j - 1]);
    for (let axis = 0; axis < 2; axis++)
      points[i * 2 + axis] = samples[2 * j - 2 + axis] * (1 - a) + samples[2 * j + axis] * a;
  }
}
function puppet(path) {
  const spiral = path === coiled;
  const feet = spiral
    ? [
        [22, -2.9, 0.75],
        [27, 0.08, 0.8],
        [43, -0.3, 0.73],
        [49, 0.16, 0.87],
      ]
    : [
        [15, 1.67, 0.76],
        [24, 0.22, 0.87],
        [40, 0.93, 0.65],
        [47, -0.29, 0.79],
      ];
  const radii = new Float32Array(COUNT + 1);
  const rest = new Float32Array((COUNT + 1) * 2),
    points = rest.slice();
  curve(path, radii, rest);
  return function show(c, t, heat) {
    for (let i = 0; i <= COUNT; i++) {
      const a = t * 1.63 - i * 0.123;
      points[2 * i] = rest[2 * i] + sin(a) * 11 + 13 * cos(i * 0.097 - 3.26 * t) * heat;
      points[2 * i + 1] = rest[2 * i + 1] + cos(a) * 13 + 28 * sin(i * 0.19 - t * 3.51) * heat;
    }
    const x = points[COUNT * 2],
      y = points[COUNT * 2 + 1];
    light(c, x, y, 264, 0, 0.4);
    for (let i = 0; i <= COUNT; i++) {
      const X = points[2 * i],
        Y = points[2 * i + 1];
      const next = min(i + 1, COUNT),
        last = max(i - 1, 0);
      const angle = atan2(points[next * 2 + 1] - points[last * 2 + 1], points[next * 2] - points[last * 2]);
      const k = radii[i] + 0.026 * sin(t * 2.41 + i * 0.49);
      if (i === 0)
        place(c, X, Y, angle + 0.22 * sin(t * 1.69), 0.59, () =>
          c.drawImage(streamers, -225, -118, 254, 224),
        );
      for (const [joint, tilt, size] of feet) {
        if (joint === i)
          place(c, X, Y, tilt + 0.174 * sin(t * 1.79 + i), size, () => c.drawImage(paw, -63, -47, 242, 194));
      }
      place(c, X, Y, angle, k, () => {
        c.drawImage(rib, -58, -109, 112, 180);
      });
    }
    place(c, x, y, -0.067 + 0.059 * sin(t * 2.07) - heat * 0.17, path === wide ? 1 : 1.17, () =>
      head(c, t, heat),
    );
  };
}
const flat = puppet(wide),
  curled = puppet(coiled);
export function parade(c, w, h, t, heat) {
  const compact = h / w > 0.49;
  const k = compact ? min(w / 725, h / 538) : min(w / 1078, h / 376);
  place(c, (compact ? -11 : -24) * k, -k * (compact ? 12 : 10), 0, k, () =>
    (compact ? curled : flat)(c, t, heat),
  );
}
