/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The dog is a sine wave: one round line from a front paw round the big head, down the long ear, over the back and through
// the legs, once more through the body as a wave, and out as the tail. The end of the tail is the end of the line, and that is
// where the spark sits.
import { TAU, mix } from './kit/shape.js';
import { ring } from './signal.js';
import { flow } from './curves.js';

const THICK = 0.165; // half a leg
// a short leg: its rear edge from the top down, the toe, and its front edge from the toe up
function leg(tx, phase, run) {
  const x = tx + Math.sin(phase) * 0.42 * run,
    y = Math.max(0, Math.cos(phase)) * 0.3 * run;
  return {
    rear: [
      [tx + THICK, 0.78],
      [x + THICK, y + 0.4],
      [x + THICK + 0.02, y + 0.1],
      [x + THICK - 0.08, y],
    ],
    toe: [x - THICK - 0.1, y],
    front: [
      [x - THICK - 0.2, y + 0.1],
      [x - THICK - 0.13, y + 0.25],
      [x - THICK, y + 0.34],
      [tx - THICK, 0.78],
    ],
  };
}
// the head, from the throat round the square muzzle and over the crown, and then the ear, which hangs down lower than the jaw
const HEAD = [
    [-1.36, 1.62],
    [-1.75, 1.6],
    [-2.42, 1.6],
    [-2.62, 1.63],
    [-2.7, 1.74],
    [-2.72, 2.1],
    [-2.68, 2.26],
    [-2.52, 2.33],
    [-2.12, 2.34],
    [-1.98, 2.44],
    [-1.94, 2.78],
    [-1.76, 3.08],
    [-1.42, 3.2],
    [-1.12, 3.1],
  ],
  EAR = [
    [-1.18, 2.86],
    [-1.3, 2.4],
    [-1.36, 1.85],
    [-1.28, 1.42],
    [-1.04, 1.24],
    [-0.8, 1.36],
    [-0.7, 1.62],
  ],
  // behind the ear
  SKULL = [
    [-1.12, 3.1],
    [-0.84, 2.94],
    [-0.66, 2.6],
    [-0.62, 2.1],
    [-0.7, 1.62],
  ],
  NECK = [-0.9, 1.7],
  EYE = [-1.66, 2.62],
  NOSE = [-2.63, 2.24];

// turn: how far round, in radians; curl: how much the body bends as it goes; back: the head looks at the tail, 0 to 1;
// run: how fast the legs go, 0 to 1; wag: the same for the tail; tilt: the head; sway: dizzy, 0 to 1; reach: where the tail wants to go
export function fetch({
  t,
  turn = 0,
  curl = 0,
  back = 0,
  run = 0,
  wag = 0.3,
  tilt = 0,
  sway = 0,
  hop = 0,
  reach = null,
}) {
  const gait = t * 17,
    hum = (x) => Math.sin(gait * 0.5 + x * 1.6) * 0.05 * run,
    look = Math.cos(back * Math.PI),
    lean = tilt + sway * 0.2 * Math.sin(t * 6),
    c = Math.cos(lean),
    s = Math.sin(lean),
    skull = ([x, y]) => {
      const dx = (x - NECK[0]) * look,
        dy = y - NECK[1] + back * 0.05;
      return [NECK[0] + dx * c + dy * s + sway * 0.1 * Math.cos(t * 6), NECK[1] - dx * s + dy * c];
    },
    // the ear swings a little when the dog stands, and flies when it runs
    flap = ([x, y], i) => {
      const k = [0, 0.1, 0.4, 0.8, 1, 0.9, 0.3][i];
      return [x + k * (run * 0.45 + 0.03 * Math.sin(t * 2.3)), y + k * run * (0.62 + 0.12 * Math.sin(gait))];
    },
    fore = leg(-0.88, gait, run),
    fore2 = leg(-0.3, gait + 0.9, run),
    hind2 = leg(0.4, gait + 3.8, run),
    hind = leg(1.0, gait + 2.9, run),
    body = [
      fore.toe,
      ...fore.front.slice(0, 3),
      [-1.12, 0.84],
      [-1.2, 1.2],
      [-1.2, 1.46],
      ...[...HEAD, ...EAR.map(flap)].map(skull),
      [-0.42, 1.62 + hum(-0.4)],
      [0.1, 1.52 + hum(0.1)],
      [0.68, 1.55 + hum(0.7)],
      [1.08, 1.4],
      [1.22, 1.08],
      ...hind.rear.slice(1),
      hind.toe,
      ...hind.front.slice(0, 3),
      [0.7, 0.68],
      ...hind2.rear.slice(1),
      hind2.toe,
      ...hind2.front.slice(0, 3),
      [0.16, 0.68 + hum(0.1)],
      [0.0, 0.68 + hum(0)],
      ...fore2.rear.slice(1),
      fore2.toe,
      ...fore2.front.slice(0, 3),
      [-0.56, 0.68],
      ...fore.rear.slice(1),
      [fore.toe[0] + 0.12, fore.toe[1]],
    ];
  // once more, from the paw up the middle of the leg and through the body
  const inside = [
    [fore.toe[0] + 0.3, fore.toe[1] + 0.12],
    [-0.84, 0.5],
    [-0.86, 0.86],
  ];
  for (let i = 0; i <= 28; i++) {
    const u = i / 28;
    inside.push([
      mix(-0.8, 1.02, u),
      mix(1.06, 1.18, u) +
        Math.sin(u * TAU * 2.5 - t * 7) * 0.2 * Math.sin(Math.PI * Math.min(1, u * 1.2 + 0.1)) ** 0.6,
    ]);
  }
  for (let i = 1; i <= 26; i++) {
    const v = i / 26,
      a = mix(0.35, 1.3, v) + 0.12 * Math.sin(t * 2),
      far = v * 1.55,
      w = (0.05 + 0.34 * wag) * v ** 0.8 * Math.sin(v * 7.5 - t * (9 + 9 * wag));
    let x = 1.1 + Math.cos(a) * far * 0.9 - Math.sin(a) * w,
      y = 1.26 + Math.sin(a) * far * 0.85 + Math.cos(a) * w * 0.5;
    if (reach) {
      x = mix(x, reach[0], v * v * reach[2]);
      y = mix(y, reach[1], v * v * reach[2]);
    }
    inside.push([x, y]);
  }
  // going round: a flat drawing that turns, seen from the front. The head goes first, the tail comes after
  const spin = ([x, y]) => {
      if (!turn && !curl) return [x, y + hop];
      const a = turn + curl * x * 0.42,
        near = 1 + x * Math.sin(a) * 0.09;
      return [x * Math.cos(a) * near, y * near + hop];
    },
    line = [...flow(body, 0.08), ...flow(inside, 0.07)].map(spin),
    on = (p, b) => ({ p: p.map(skull).map(spin), b }),
    dot = ([x, y], r, b, squash = 1) =>
      on([...ring(x, y, r, 0, TAU, 12, r * squash), ...ring(x, y, r * 0.5, 0, TAU, 8, r * 0.5 * squash)], b);
  return {
    line,
    more: [
      on(flow(SKULL, 0.12), 1.1),
      dot(EYE, 0.115, 1.8),
      dot(NOSE, 0.125, 1.8, 0.75),
      // a smile, or the mouth that goes with being dizzy
      on(
        flow(
          [
            [-2.7, 1.92],
            [-2.4, 1.84 - 0.03 * sway],
            [-2.08, 1.88],
            [-1.92, 2.02 - 0.16 * sway],
          ],
          0.12,
        ),
        1,
      ),
      // the collar, with a tag
      {
        p: [
          [-1.23, 1.34],
          [-0.98, 1.2],
          [-0.6, 1.26],
          [-0.3, 1.56],
          [-0.18, 1.5],
          [-0.52, 1.12],
          [-0.98, 1.06],
          [-1.22, 1.2],
          [-1.23, 1.34],
        ].map(spin),
        b: 0.8,
      },
      { p: ring(-1.1, 0.95, 0.1, 0, TAU, 12).map(spin), b: 1 },
      // what holds the legs
      { p: ring(-0.84, 0.78, 0.07, 0, TAU, 10).map(spin), b: 0.7 },
      { p: ring(0.98, 0.78, 0.07, 0, TAU, 10).map(spin), b: 0.7 },
    ],
  };
}
