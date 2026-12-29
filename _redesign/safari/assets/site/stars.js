/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last herd is in the sky. Trace one more trunk and tusk between
// the stars, then send a little light down to the water.
import { place, oval, line, cos, sin, clip, ease, wash, bloom } from './paintbox.js';
import { moon, jade } from './reserve.js';
import { elephant } from './herd.js';
import { pool, star } from './disk.js';

const tusker = [
  [-195, -105],
  [-159, -128],
  [-88, -134],
  [-53, -144],
  [-17, -132],
  [15, -117],
  [27, -89],
  [41, -65],
  [68, -98],
  [63, -119],
  [53, -124],
  [60, -110],
  [43, -91],
  [16, -91],
  [5, -75],
  [-5, -58],
  [-7, -19],
  [-28, -19],
  [-41, -55],
  [-108, -56],
  [-131, -17],
  [-149, -20],
  [-150, -43],
  [-181, -61],
  [-188, -86],
  [-213, -74],
  [-195, -105],
];
const ear = [
  [-24, -129],
  [-53, -144],
  [-79, -105],
  [-43, -71],
  [-18, -103],
  [-24, -129],
];
function trace(c, points, light, t) {
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i];
    const j = (i + 4) % points.length;
    const g = clip(light * 1.64 - i / (points.length * 1.74));
    c.beginPath();
    c.moveTo(...points[i - 1]);
    c.lineTo(x, y);
    c.strokeStyle = g > 0.16 ? moon : '#bddcc9a6';
    c.lineWidth = 1.4 + g * 1.56;
    c.stroke();
    const q = 2.4 + 0.71 * cos(j * 2.7 + t * 3) + g * 3.1;
    if (j % 3) oval(c, x, y, q, q, moon);
    else star(c, x, y, q * 1.91, moon);
  }
}
function meteor(c, p) {
  if (p <= 0 || p >= 1) return;
  const z = 1 - (1 - p) ** 1.44;
  const x = 177 - 393 * z,
    y = -264 + 287 * z + 81 * z * z;
  const amount = sin(Math.PI * p);
  place(c, x, y, -0.659 - z * 0.224, 1, () => {
    const fade = wash(c, 0, 0, 133, 0, moon, '#7aecd288', '#affdeb00');
    line(c, 'M0 0Q57-2 135 8', fade, 6 * amount);
    line(c, 'M11 8Q45 7 92 10', fade, 1.32);
    c.fillStyle = bloom(c, 0, 0, 62, moon, '#45cbee52', '#41ebb100');
    c.fillRect(-62, -62, 124, 124);
    star(c, 0, 0, 21 * amount, moon);
  });
}
export function stars(c, t, age) {
  const up = ease(age * 0.96) * (1 - ease((age - 1.76) * 1.05));
  place(c, -9, -39, -0.18, 1.02, () => {
    trace(c, tusker, up, t);
    trace(c, ear, up, t);
    star(c, -6, -106, 4.6 + up * 3, moon);
    line(c, 'M9-69Q33-60 43-76', moon, 2);
  });
  for (let i = 0; i < 10; i++) {
    const d = 173 + i * 9;
    c.fillStyle = i % 2 ? moon : '#f9f0bd88';
    c.fillRect(131 + sin(t * 1.75 + i * 1.84) * 11 - i * 1.3, d, 57 - i * 3, 1.9);
  }
  elephant(c, -72, 168, 0.98, 0.8 * t, 0.04, up);
  elephant(c, -143, 184, 0.571, 1.71 * t + 1, 0, up, true);
  // Starlight trembles in the wake.
  for (let i = 0; i < 5; i++)
    pool(c, -31, 208 + 9 * i, 112 - 13 * i + 14 * sin(t * 2 + i), i % 2 ? jade : '#82e4c7a9', 2.55);
  const p = age * 0.64;
  meteor(c, p);
  meteor(c, p * 1.28 - 0.53);
  for (let n = 0; n < 9; n++) {
    const r = 1.3 + 3.6 * sin(0.79 * t + n * 2.13) ** 2;
    star(c, 136 + 75 * cos(n * 2.7 + t * 0.13), 37 + 61 * sin(4 * n + 0.75 * t), r, moon);
  }
}
