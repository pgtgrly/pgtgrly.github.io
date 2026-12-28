/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A different demonstration beside the lens for each material.
import { TAU, PI, sin, cos, ease, clip } from './paintbox.js';
import { place, mount, stay } from './rig.js';
import { ceramic, bronze, sky, ember, flare, shadow } from './valley.js';

function compass(d, p, t, a) {
  for (const side of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      let x = 122 * side,
        y = 88;
      const n = 12;
      for (let i = 1; i <= n; i++) {
        const q = (i * PI) / n;
        const u = (123 + (123 + j * 58 - 21 * a) * sin(q)) * side;
        const v = 88 + 31 * sin(q) - 112 * (1 - cos(q)) * 0.5 + 19 * j * sin(q * 2);
        stay(d.peg, p, side > 0 ? 0xff9d54 : 0x68eeff, x, y, -81, u, v, -81, 3.6, 2);
        x = u;
        y = v;
      }
      const phase = (0.323 * t + j / 3 + a * 0.1) % 1;
      const k = PI * phase;
      const u = (123 + (123 + j * 58 - 21 * a) * sin(k)) * side;
      const v = 88 + 31 * sin(k) - 112 * (1 - cos(k)) * 0.5 + 19 * j * sin(k * 2);
      place(d.cube, p, side > 0 ? ember : sky, u, v, -79, 32, 32, 26, k, 2 * k, k * 0.58, 4);
      flare(d, p, u, v, -48, 87, side > 0 ? 0xff7c23 : sky, 0.6);
    }
  }
}
function moons(d, p, t, a) {
  const plane = mount(p, 0, 0, -13, 1, 0, 0, 0.144);
  const radius = 342 + 37 * a;
  let x = radius,
    y = 0,
    z = 0;
  for (let i = 1; i <= 52; i++) {
    const angle = (TAU * i) / 52;
    const u = radius * cos(angle),
      v = 76 * sin(angle),
      w = 181 * sin(angle);
    if (u < -182 || u > 182) stay(d.peg, plane, sky, x, y, z, u, v, w, 3.4, 2);
    x = u;
    y = v;
    z = w;
  }
  for (let i = 0; i < 4; i++) {
    const k = PI * i * 0.5 + t * 0.676 + 0.24 * a;
    const col = [0x49d6ee, 0xff7247, 0xffc861, 0xad90f6][i];
    const taper = clip((Math.abs(cos(k)) - 0.53) * 9);
    if (!taper) continue;
    const moon = mount(plane, cos(k) * radius, 76 * sin(k), 181 * sin(k), taper);
    const width = 56 - i * 7;
    place(d.ball, moon, col, 0, 0, 0, width);
    place(d.dial, moon, ceramic, 0, 0, 0, width * 1.63, width * 1.63, 3, -1.28, 0.07, -0.46, 2);
    flare(d, moon, -width * 0.28, width * 0.3, width * 0.43, 71, sky, 0.83);
  }
}
function cascade(d, p, t, a) {
  for (const side of [-1, 1]) {
    const source = mount(p, side * 302, 86, -55, 1, 0, 0, 0.22 * side);
    place(d.glass, source, bronze, 0, 0, 0, 76, 76, 39, 0, 0, 0.2, 4);
    place(d.glass, source, shadow, 0, 0, 23, 63, 63, 13);
    place(d.glass, source, sky, 0, 0, 33, 45, 45, 13, 0, 0, 0, 2);
    flare(d, source, 0, 0, 56, 137, sky, 0.69);
    for (let i = 0; i < 20; i++) {
      const k = (i * 0.05 + 0.61 * t + 0.17 * a) % 1;
      const x = side * (302 + (0.85 - 1.6 * (i % 3)) * (22 + 37 * a) * k);
      const size = (i % 3 === 0 ? 22 : 14) * ease(k * 19) * (1 - ease((k - 0.82) * 6));
      if (size < 0.4) continue;
      const y = 68 - 241 * k * k;
      place(
        d.ball,
        p,
        i % 4 === 0 ? 0xffca57 : 0x60f9ff,
        x,
        y,
        -22,
        size,
        size * (1 + k * 0.72),
        size,
        0,
        0,
        0,
        2,
      );
      if (i % 6 === 0) flare(d, p, x, y, -4, 84, sky, 0.5);
    }
  }
}
export function experiment(d, p, app, t, a) {
  switch (app?.motion) {
    case 'attract':
      compass(d, p, t, a);
      break;
    case 'orbit':
      moons(d, p, t, a);
      break;
    case 'pour':
      cascade(d, p, t, a);
      break;
  }
}
