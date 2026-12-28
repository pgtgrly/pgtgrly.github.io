/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Six articulated legs move in alternating tripods. The front tibiae have digging teeth.
import { wash, brush, line, sin, cos, oval, TAU } from './paintbox.js';
import { piece, gold, curved, dark } from './chitin.js';

const arm = piece(-9, -16, 91, 31, (c) => {
  const tendon = 'M-1 -4C6 -7 8 -11 18 -11Q44 -11 54 -6Q76 -7 75 1C70 9 61 4 55 6C28 15 14 13 6 7L-1 5Z';
  brush(
    c,
    tendon,
    wash(c, 25, -12, 27, 13, '#fcd24c', '#803d2e', '#1d2039', '#207055', '#613a3d', dark),
    '#070c16',
    2.8,
  );
  line(c, 'M10 -6Q40 -9 62 -3', '#f1edab', 1.2);
  line(c, 'M12 3Q24 7 59 3', '#0c0b1d', 1.3);
  curved(c, 1, 0, 7, 7, '#63382a');
  curved(c, 69, 0, 6.7, 6.7, '#cb7d37');
});
function tibia(strong) {
  return piece(-6, -19, 84, 42, (c) => {
    const edge = strong
      ? 'M1 -6L16 -8L21 -15L24 -9L32 -10L40 -19L41 -11L51 -11L63 -18L61 -9Q69 -6 68 1L73 14L59 8Q47 11 19 5L2 5Z'
      : 'M2 -6L31 -5L36 -10L35 -5L54 -6L68 -10L64 1L68 11L55 6L3 4Z';
    brush(
      c,
      edge,
      wash(c, 52, -13, 50, 10, '#dabc5f', '#19202d', '#824031', '#2b1833', '#072528'),
      dark,
      2.1,
    );
    line(c, 'M7 -4Q37 -3 56 -5L63 -7', gold(c, 0, 0, 51, -5), 1.9);
    for (let j = 0; j < 10; j++) {
      const x = 13 + j * 5;
      line(c, 'M' + x + ' 4l5 ' + (4 + sin(j) * 1.9), '#bd8e60', 0.69);
    }
    curved(c, 63, 0, 4.1, 5.3, '#34816c');
  });
}
const fore = tibia(true),
  hind = tibia(false);
const claw = piece(-7, -16, 66, 30, (c) => {
  for (let j = 0; j < 5; j++) {
    c.save();
    c.translate(j * 7.6, -j * j * 0.35);
    c.rotate(-j * 0.08);
    brush(
      c,
      'M-2 -2L6 -4L9 -1L7 3L-2 2Z',
      wash(c, 1, -5, 1, 4, '#fff6bd', '#9b6440', '#202237', '#3d2842'),
      dark,
      1.3,
    );
    c.restore();
  }
  const hook = 'M35 -8Q52 -18 54 -12L39 -6Q55 -7 53 3Q51 -3 37 -3Z';
  brush(c, hook, '#eed38c', dark, 1.7);
});
const joints = [
  [47, -88, -0.13, -0.93, -1.32, 1.01],
  [52, -33, 0.38, -0.13, 0.14, 0.98],
  [52, 18, 0.66, 1.18, 1.43, 1.23],
];
export function legs(c, t, side, stride, open) {
  for (let j = 0; j < 3; j++) {
    const [x, y, a, b, f, k] = joints[j];
    const beat = t + (j === 1 ? -side : side) * TAU * 0.25;
    const d = stride * sin(beat);
    const turn = a + 0.25 * d,
      shin = b + 0.26 * stride * cos(beat) + d * 0.25;
    c.save();
    c.translate(x, y);
    if (j === 1) c.rotate(0.4 * open);
    c.scale(k, k);
    c.rotate(turn);
    arm(c);
    c.translate(69, 0);
    c.rotate(shin - turn);
    (j === 0 ? fore : hind)(c);
    c.translate(63, 0);
    c.rotate(f - shin + 0.54 * d);
    claw(c);
    c.restore();
  }
}

const feeler = piece(-7, -68, 95, 78, (c) => {
  const arc = 'M2 0Q22 0 43 -22L54 -43';
  line(c, arc, dark, 7);
  line(c, arc, gold(c, 15, 4, 36, -39), 4.2);
  for (let i = 0; i < 6; i++) oval(c, 43 + 2 * i, -22 - i * 3.8, 2.6, 2.1, '#37152d', 0.5, '#e5a866', 0.62);
  for (let j = 0; j < 5; j++) {
    const a = -1.32 + j * 0.38;
    oval(c, 53 + 12 * cos(a), -44 + 12 * sin(a), 16.4, 4.25, gold(c, 51, -65, 80, -38), a, dark, 1.3);
  }
});
const antler = piece(-42, -121, 98, 131, (c) => {
  const tine =
    'M-13 -4Q22 -22 19 -56L9 -69L17 -70Q11 -98 -26 -106L-9 -107Q-13 -113 -26 -117Q15 -117 37 -78L48 -74L39 -69L40 -56Q40 -31 24 -10L10 7Z';
  brush(
    c,
    tine,
    wash(c, -13, -70, 40, -42, '#9f6748', '#48212b', '#181829', '#4d2f3b', '#fbe6a1', '#3a1828'),
    dark,
    2,
  );
  brush(
    c,
    'M28 -54L-3 -49L8 -43L-4 -28L23 -36Z',
    wash(c, -3, -52, 26, -45, '#ffe69a', '#823a22', dark),
    dark,
    1.1,
  );
  line(c, 'M9 1Q62 -59 1 -104', '#fc965a9a', 1.6);
  curved(c, 6, -9, 12, 8, '#b67734', -0.72);
});
export function antenna(c, t, side, stag, bite) {
  c.save();
  c.translate(32, -144);
  c.rotate(0.22 * sin(t + side * 1.2) + 0.16 * cos(t * 1.78));
  feeler(c);
  c.restore();
  if (stag) {
    c.save();
    c.translate(23, -157);
    c.rotate(0.2 - bite * 0.33 + 0.035 * sin(t));
    antler(c);
    c.restore();
  }
}
