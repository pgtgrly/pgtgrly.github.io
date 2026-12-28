/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Cargo fittings answer the pull of the winch on both sides of the seal.
import { cos, sin, TAU, place, oval, brush, ease } from './paintbox.js';
import { box, metal, stud, navy, ivory, gilt, red, smoke, shade } from './foundry.js';

// A glass level at either end of the case. Fill from the valve
// below while light follows the curved front of the tube.
function levels(c, t, lift) {
  for (const d of [-1, 1]) {
    const x = 148 * d;
    const h = 69 + 34 * lift + 18 * sin(1.64 * t + d * 1.5);
    box(c, x - 12, -64, 24, 128, '#244055', navy, 9, 3);
    box(c, x - 8, 59 - h, 16, h, '#33b9bc', '', 6);
    oval(c, x, 59 - h, 8, 3, '#b6ffdf');
    for (let j = 0; j < 4; j++) {
      const u = (0.29 * t + 0.25 * j) % 1;
      const px = x + 2 * sin((u + 0.06 * j) * 11);
      oval(c, px, 55 - (h - 7) * u, 2.4, 3.7, '#b9efe1');
    }
    for (const y of [-61, 61]) {
      box(c, x - 15, y - 6, 30, 12, metal(c, y - 6, 12), navy, 3, 2);
      stud(c, x, y, 3);
    }
    box(c, x - 8, -55, 3, 109, '#efffff88', '', 1.4);
    c.fillStyle = ivory;
    for (let j = 0; j < 9; j++) c.fillRect(x + 6, j * 12 - 48, j % 2 ? 4 : 7, 1.4);
  }
}

// The counterweights slide in the long steel jaws of two coils.
// Each one accelerates toward the stamped magnet, then falls back.
function coils(c, t, lift) {
  for (const d of [-1, 1]) {
    const x = 145 * d;
    const u = 0.5 + 0.5 * cos(2.2 * t + d * 0.57);
    const y = -42 + 84 * ease(u * (1 - lift));
    box(c, x - 12, -67, 24, 134, navy, shade, 8, 3);
    box(c, x - 5, -61, 10, 122, smoke, '', 3);
    for (const side of [-1, 1]) {
      const end = side * 57;
      box(c, x - 19, end - 14, 38, 28, metal(c, end - 15, 30, true), navy, 5, 2.6);
      for (let k = -2; k <= 2; k++) {
        box(c, x - 17, end + k * 6 - 2, 34, 4, k % 2 ? red : gilt, shade, 2, 1);
      }
    }
    box(c, x - 14, y - 13, 28, 26, gilt, navy, 6, 3);
    stud(c, x, y, 8);
    if (u + lift > 0.7) {
      const yy = lift > 0.5 ? -35 : 35;
      place(c, x - 20 * d, yy, 0, 0.87, () => {
        brush(c, 'M-7 -12L8 -1H1L8 12L-8 0H-1Z', ivory, navy, 2);
      });
    }
  }
}
function bearings(c, t, lift) {
  c.save();
  c.rotate(-0.12 + lift * 0.15);
  oval(c, 0, 0, 141, 107, null, 0, navy, 7);
  oval(c, 0, 0, 141, 107, null, 0, gilt, 4);
  for (let j = 0; j < 3; j++) {
    const a = t * 1.42 + lift * 1.74 + (TAU * j) / 3;
    const x = 141 * cos(a),
      y = 107 * sin(a);
    const size = 12 + 2.4 * sin(a);
    oval(c, x, y, size, size, j ? smoke : red, 0, navy, 2.8);
    oval(c, x - 3, y - 4, 0.53 * size, 0.47 * size, j ? '#84ddee' : gilt);
    oval(c, x - 4, y - 5, 3, 3, ivory);
    for (let i = 1; i < 4; i++) {
      const b = a - 0.076 * (i + 1);
      oval(c, 141 * cos(b), 107 * sin(b), 3 - i * 0.45, 3 - i * 0.45, ivory);
    }
  }
  c.restore();
}
export function fittings(c, motion, t, lift) {
  if (motion === 'attract') coils(c, t, lift);
  else if (motion === 'orbit') bearings(c, t, lift);
  else if (motion === 'pour') levels(c, t, lift);
  else {
    for (const d of [-1, 1]) {
      for (let j = -1; j <= 1; j++) {
        const lit = cos((t + j * 0.49) * 4.15 - 3.7 * lift) > 0.34;
        oval(c, 150 * d, 43 * j, 8.8, 8.8, lit ? ivory : red, 0, navy, 2.1);
        oval(c, 150 * d - 1, 43 * j - 2, 3.7, 3.7, lit ? '#fffefa' : gilt);
      }
    }
  }
}
