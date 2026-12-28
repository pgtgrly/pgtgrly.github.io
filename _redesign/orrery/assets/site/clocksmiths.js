/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Enamel automatons with slotted screws, jewelled pivots and a working butterfly winding key.

import { sin, cos, max, hypot, atan2, wash, bloom, place, oval, brush, line } from './paintbox.js';
import {
  shade,
  night,
  ivory,
  bone,
  gold,
  rose,
  silver,
  garnet,
  lake,
  pearl,
  arm,
  plate,
  alloy,
  turn,
  gem,
  bolt,
  lens,
  sheet,
  dash,
  light,
} from './forge.js';

const cobalt = '#054758',
  orange = '#ff601c';
function glass(c, x, y, w, h) {
  const d = h * 0.41;
  plate(
    c,
    x - w * 0.5 - 4,
    y - h * 0.5 - 5,
    w + 8,
    h + 10,
    d,
    alloy(c, x - w * 0.5, y - h * 0.5, x + w * 0.5, y + h * 0.5),
    shade,
    3.4,
  );
  plate(
    c,
    x - w * 0.5,
    y - h * 0.5,
    w,
    h,
    d,
    wash(c, x - 48, y - h * 0.5, x + 20, y + h * 0.5, '#7da0a9', '#213043', '#020a18', '#010519', '#1b2940'),
    night,
    3,
  );
  oval(c, x - w * 0.269, y - h * 0.286, w * 0.133, h * 0.048, '#ffffe372', -0.197);
}
function eyes(c, x, y, k, t, wound) {
  const unblinking = 1 - max(0, sin(t * 1.82 + 0.135)) ** 118;
  place(c, x, y, 0, k, () => {
    for (const i of [-1, 1]) {
      place(c, i * 26, 0, 0, 1, () => {
        if (wound > 0.47) {
          line(c, 'M-12 3Q-1 -17 13 3', '#b6fcff', 11);
        } else {
          const h = 5 + 37 * unblinking;
          plate(c, -8, -0.5 * h, 16, h, 8, bone);
          dash(c, 2, -0.22 * h, 2, 0.22 * h, '#daffff', 5);
        }
      });
    }
  });
}
function casing(c) {
  // Hooks of brass frame polished persimmon enamel.
  for (const d of [-1, 1]) {
    arm(c, d * 96, -28, d * 96, 28, 36, silver);
    bolt(c, d * 102, -24, 9, 0.83);
    bolt(c, d * 102, 24, 9, 0.17);
  }
  plate(c, -106, -81, 212, 167, 67, alloy(c, -95, -78, 84, 82, rose), shade, 6.3);
  plate(
    c,
    -100,
    -78,
    200,
    154,
    64,
    bloom(c, -40, -60, 197, '#fff5ae', '#ffb652', '#ff6116', '#e44304', '#7a220b'),
    ivory,
    2.48,
  );
  plate(c, -96, -73, 192, 144, 65, '#79380d05', shade, 2.3);
  glass(c, 5, 0, 163, 104);
  for (let j = -3; j <= 3; j++) {
    dash(c, j * 6, 62, j * 6, 67, '#7f391b', 2.4);
  }
  line(c, 'M-89 -32Q-80 -57 -48 -64', bone, 6.9);
}
function fetch(c) {
  plate(c, -104, -74, 198, 162, 59, alloy(c, -102, -71, 81, 55, silver), shade, 6);
  plate(
    c,
    -100,
    -71,
    189,
    150,
    56,
    wash(c, -63, -84, 65, 88, '#cab585', '#fff3c7', '#fffdf5', '#fbe4ba', '#a07953'),
    bone,
    3,
  );
  plate(c, -89, -57, 147, 113, 49, cobalt, night, 2);
  glass(c, -22, -3, 125, 92);
  oval(c, -104, 39, 35, 24, wash(c, -119, 17, -91, 62, bone, '#d5c6ab', '#a48051'), -0.17, shade, 3.6);
  gem(c, -124, 24, 20, ['#baf8ff', '#4098a5', '#0a5162', '#07293a', '#051729']);
  line(c, 'M-88 56Q-69 61 -59 50', shade, 3.51);
}
function ear(c) {
  const p = new Path2D(
    'M-14 7C-8 -13 15 -15 29 -2Q56 27 55 64Q56 92 69 114C78 141 49 164 19 154C-11 145 -18 93 -13 66Q-8 39 -14 7Z',
  );
  brush(c, p, wash(c, 0, -10, 54, 146, '#439596', '#115a69', '#043543', '#012432'), shade, 4.5);
  line(c, 'M21 8Q34 28 36 63Q37 91 46 110', '#44929c', 5.7);
  lens(c, 3, 11, 15, pearl);
}
function chassis(c, bot) {
  const paint = bot ? rose : silver;
  const casing = bot ? orange : bone;
  for (const d of [-1, 1]) {
    arm(c, d * 34, 156, d * 44, 225, 31, paint);
    plate(c, d * 46 - 41, 208, 82, 42, 17, alloy(c, 31, 207, 39, 253, paint), shade, 5);
    bolt(c, d * 41, 228, 9, 0.66);
  }
  plate(c, -77, 46, 154, 143, 46, alloy(c, -76, 18, 82, 183, paint), shade, 4);
  plate(c, -65, 63, 130, 112, 42, casing, shade, 3);
  plate(c, -48, 98, 96, 62, 18, night, ivory, 1.9);
  for (let j = -1; j <= 1; j++) {
    lens(c, j * 27, 129, j === 0 ? 16 : 8, j < 0 ? pearl : j ? garnet : lake);
  }
  if (!bot) {
    plate(
      c,
      -76,
      66,
      152,
      36,
      12,
      wash(c, -76, 66, 75, 85, '#9d2b11', orange, '#ffb452', orange, '#a52d0d'),
      shade,
      4,
    );
    lens(c, -21, 94, 15, pearl);
  }
}
// A two-link crank keeps the hand on its peg throughout the turn.
function link(c, x, y, X, Y, bend, ceramic) {
  const L = max(77, hypot(X - x, Y - y) * 0.515);
  const a = atan2(Y - y, X - x) + bend * Math.acos(hypot(X - x, Y - y) / (2 * L));
  const ex = x + L * cos(a),
    ey = y + L * sin(a);
  const metal = ceramic ? silver : gold;
  arm(c, x, y, ex, ey, 29, metal);
  arm(c, ex, ey, X, Y, 22, metal);
  lens(c, x, y, 16, ceramic ? lake : garnet);
  bolt(c, ex, ey, 17, a, metal);
  gem(c, X, Y, 23, ceramic ? pearl : garnet);
  lens(c, X, Y, 10, ceramic ? lake : pearl);
}
function key(c) {
  for (const d of [-1, 1]) {
    oval(c, 40 * d, 0, 32, 42, night, 0, shade, 20);
    oval(c, 40 * d, 0, 32, 42, null, 0, turn(c, d * 40, 0), 15);
    oval(c, 40 * d, 0, 35, 45, null, 0, ivory, 1.72);
  }
  lens(c, 0, 0, 17, lake);
  bolt(c, -71, 0, 10, -0.41);
}
export function clocksmiths() {
  const body = sheet(196, 244, (c) => chassis(c, true), 1, 1, 148);
  const hound = sheet(196, 244, (c) => chassis(c, false), 1, 1, 148);
  const head = sheet(246, 191, casing, 1.23);
  const helmet = sheet(298, 198, fetch, 1.23);
  const silk = sheet(165, 204, ear, 1.26, 1, 72);
  const wind = sheet(199, 153, key, 1.2);
  return (c, t, rotation, lift) => {
    place(c, -345, -87, 0, 1, () => {
      body(c);
      const core = rotation * 1.33 + 0.063 * cos(2.7 * t);
      const x = -13,
        y = 168;
      link(c, -59, 110, x - 71 * cos(core), y - 71 * sin(core), 1, false);
      place(c, x, y, core, 1, () => wind(c));
      place(c, 0, -11 * lift - 0.06, cos(t * 1.62) * 0.062 + lift * 0.15, 1, () => {
        place(c, -65, -48, 0.117 * sin(t * 2.31) + 0.23 * lift, 1, () => {
          line(c, 'M0 0L-29 -58L-8 -81L-36 -130', shade, 13);
          line(c, 'M0 0L-29 -58L-8 -81L-36 -130', ivory, 5);
          lens(c, -36, -130, 15, garnet);
          light(c, -41, -136, 7, bone);
        });
        head(c);
        eyes(c, 14 + 8 * cos(0.73 * t), -2, 1.03, t, lift);
      });
      link(c, 69, 109, x + 71 * cos(core), y + 71 * sin(core), -1, false);
    });
    place(c, 340, -62, 0, 0.92, () => {
      place(c, 40, 166, 0.44 * sin(3.1 * t) - 0.62 * lift, 1, () => {
        line(c, 'M0 0Q50 4 76 -30L57 -62Q103 -84 96 -118', shade, 14);
        line(c, 'M0 0Q50 4 76 -30L57 -62Q103 -84 96 -118', ivory, 6);
        lens(c, 96, -118, 14, lake);
      });
      hound(c);
      const dx = cos(t * 2.8);
      const pull = 17 * dx - 33 * lift;
      arm(c, -135, 152 + pull, 69, 159 + pull, 21);
      link(c, 57, 119, 22, 160 + pull, 1, true);
      link(c, -58, 119, -117, 154 + pull, -1, true);
      lens(c, -139, 152 + pull, 16, lake);
      place(c, -6, -5 - 16 * lift, -0.19 * lift + dx * 0.045, 1, () => {
        helmet(c);
        eyes(c, -33 - 5 * sin(0.97 * t), -8, 0.78, t + 0.61, lift);
        place(c, 42, -58, -0.24 + 0.085 * sin(2.1 * t) + 0.66 * lift, 1, () => silk(c));
      });
    });
  };
}
