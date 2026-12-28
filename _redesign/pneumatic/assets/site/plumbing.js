/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Pressure lines, butterfly valves and little clouds of escaping air.
import { paper, line, oval, sin, TAU, bloom } from './paintbox.js';
import { Duct } from './duct.js';
import { brass, enamel, bolt, plate, reed, rail, night, red, ivory, amber, rust } from './metal.js';

export function pipe(c, route, d, r, green = false) {
  const path = new Duct(route, d, r);
  const mid = path.path();
  const coat = green
    ? ['#164552', '#017070', '#51a78a', '#89c8a0', '#c9dca2', '#123047']
    : ['#953823', '#cb5632', '#ef9846', '#ffc06a', '#fff1af', '#502331'];
  c.save();
  c.lineCap = 'butt';
  c.translate(3, 5);
  line(c, mid, '#12203370', d + 3);
  c.translate(-3, -5);
  line(c, mid, night, d + 2);
  line(c, mid, coat[0], d);
  line(c, path.path(-0.06 * d), coat[1], d * 0.73);
  line(c, path.path(-0.13 * d), coat[2], d * 0.49);
  line(c, path.path(-0.18 * d), coat[3], d * 0.26);
  line(c, path.path(-0.21 * d), coat[4], d * 0.091);
  line(c, path.path(0.32 * d), coat[5], d * 0.12);
  line(c, path.path(0.454 * d), coat[2], d * 0.058);
  c.restore();
}
export function handle(c, x, y, k, a = 0) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.rotate(a);
  oval(c, 0, 6, 46, 46, null, 0, '#0c233584', 12);
  for (let i = 0; i < 5; i++) {
    c.rotate(TAU / 5);
    plate(c, -5, -47, 10, 48, brass(c, -5, 0, 10, 0), 3, rust, 1);
  }
  oval(c, 0, 0, 46, 46, null, 0, '#5e2d29', 11);
  oval(c, 0, -2, 45.7, 45.7, null, 0, '#d74826', 8);
  oval(c, 0, -3, 46.4, 46.4, null, 0, '#ff9263', 2.5);
  oval(c, 0, 0, 15, 15, brass(c, -5, -11, 21, 27), 0, rust, 1.36);
  bolt(c, 0, 0, 7.1);
  c.restore();
}
export function press(c, x, y, h, w) {
  c.save();
  c.translate(x, y);
  reed(c, -w * 0.5, 0, w, h, enamel);
  plate(c, -w * 0.21, h * 0.23, w * 0.42, h * 0.48, night, 3, amber, 2);
  for (let j = 0; j < 4; j++) {
    plate(c, -w * 0.15, h * (0.67 - 0.13 * j), 0.3 * w, h * 0.082, j === 3 ? red : ivory, 1);
  }
  for (const level of [0.01, 0.12, 0.79, 0.89]) rail(c, -w * 0.6, h * level, w * 1.2, h * 0.096);
  c.restore();
}

let vapor;
export function steam(c, x, y, speed, age, side = 0) {
  if (speed <= 0.008) return;
  vapor ??= paper(124, 124, (g) => {
    oval(g, 62, 62, 62, 62, bloom(g, 62, 62, 62, '#ffffeac1', '#fff6ded7', '#fff7dda1', '#fff4de00'));
  });
  const prior = c.globalAlpha;
  for (let i = 0; i < 9; i++) {
    const t = (age * 0.73 + i * 0.11) % 1,
      q = t * t;
    const u = x + side * t * 111 + sin(t * 6 + i * 1.1) * t * 23;
    const v = y - 125 * t - 63 * q;
    const r = 12 + 29 * t + 16 * q;
    c.globalAlpha = prior * (1 - t) * speed;
    c.drawImage(vapor, u - r, v - r, r * 2, r * 2);
  }
  c.globalAlpha = prior;
}
