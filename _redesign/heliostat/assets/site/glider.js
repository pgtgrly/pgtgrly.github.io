/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A twin-motor solar survey plane with polyhedral wings. The photovoltaic
// cells sit on top of the spars. Its two propellers turn opposite ways.
import { PI, TAU, min, sin, cos, ease } from './paintbox.js';
import { mount, place, stay } from './rig.js';
import { shadow, steel, bronze, ceramic, ember, sky, flare } from './valley.js';

function motor(d, wing, t, side) {
  const p = mount(wing, side * 166, 7, 54);
  place(d.ball, p, ceramic, 0, 0, 0, 73, 85, 234);
  place(d.hub, p, ember, 0, 0, 90, 73, 76, 56);
  place(d.hub, p, shadow, 0, 0, 118, 71, 72, 16);
  place(d.dial, p, bronze, 0, 0, 126, 65, 65, 12, 0, 0, 0, 4);
  const fan = mount(p, 0, 0, 151, 1, 0, 0, side * (t * 12 + 0.87));
  for (let j = 0; j < 3; j++) {
    const blade = mount(fan, 0, 0, 0, 1, 0, 0, (TAU * j) / 3);
    place(d.ball, blade, shadow, 57, 0, 0, 118, 19, 9, 0.32);
    place(d.bar, blade, ceramic, 95, 0, 0, 13, 13, 10, 0.31);
    place(d.ball, blade, ember, 106, 0, 0, 15, 10, 9, 0.31);
  }
  place(d.ball, p, bronze, 0, 0, 155, 46, 46, 49, 0, 0, 0, 4);
  place(d.ball, p, ember, 0, 0, 174, 31, 31, 38);
}
function winglet(d, w, side) {
  const x = side * 465;
  place(d.cube, w, ember, x, 21, 8, 26, 86, 96, 0, 0, -side * 0.26);
  place(d.bar, w, ceramic, x, 31, 11, 27, 11, 91, 0, 0, -side * 0.26);
  place(d.ball, w, side === 1 ? sky : ember, side * 474, 64, 8, 24, 21, 23, 0, 0, 0, 2);
  flare(d, w, side * 474, 64, 27, 133, side === 1 ? sky : 0xff6343, 1.3);
}
function wing(d, fuselage, t, side) {
  const p = mount(fuselage, 0, 14, 19, 1, 0.036, 0.057 * side, side * 0.062);
  place(d.cube, p, ceramic, side * 224, 0, 0, 471, 36, 191);
  place(d.bar, p, bronze, side * 236, 3, 93, 444, 16, 14, 0, 0, 0, 4);
  place(d.bar, p, shadow, side * 237, 16, -6, 431, 11, 167);
  for (let j = 1; j <= 9; j++) {
    const x = side * (50 + 42 * j);
    for (let k = 0; k < 3; k++) {
      const glass = mount(p, x, 24, -55 + k * 51, 1, -PI * 0.5 + 0.093 * cos(j * 0.6 + k), 0, 0.01);
      place(d.bar, glass, j % 4 ? 0x73cfff : 0x51a9ee, 0, 0, 0, 39, 46, 6, 0, 0, 0, 3);
      place(d.bar, glass, 0x9cd9ed, 0, 0, 3, 1.7, 41, 1, 0, 0, 0, 2);
    }
  }
  stay(d.hub, p, steel, side * 33, -46, 22, side * 273, -16, 44, 8);
  motor(d, p, t, side);
  winglet(d, p, side);
}
function cabin(d, p) {
  place(d.ball, p, ember, 0, -6, 0, 148, 161, 573);
  place(d.ball, p, ceramic, 0, -12, 43, 152, 121, 503);
  place(d.ball, p, shadow, 0, 54, 69, 134, 129, 289);
  place(d.ball, p, 0x66ccf1, 0, 66, 71, 126, 119, 253, 0, 0, 0, 3);
  place(d.dial, p, bronze, 0, 54, 86, 145, 143, 12, 0, 0, 0, 4);
  place(d.hub, p, shadow, 0, -12, 267, 91, 86, 59);
  place(d.hub, p, ember, 0, -12, 298, 78, 74, 14);
  place(d.hub, p, bronze, 0, -12, 308, 62, 62, 16, 0, 0, 0, 4);
  place(d.ball, p, sky, 0, -12, 318, 49, 49, 29, 0, 0, 0, 2);
  flare(d, p, 0, -12, 343, 101, sky, 0.53);
  const tail = mount(p, 0, 24, -245, 1, -0.06);
  place(d.cube, tail, ceramic, 0, 0, 0, 351, 24, 107);
  place(d.bar, tail, ember, 0, 0, 52, 346, 17, 14);
  place(d.cube, tail, ember, 0, 83, -23, 28, 171, 88, -0.47);
  place(d.cube, tail, ceramic, 0, 123, -44, 29, 28, 89, -0.47);
  place(d.hub, tail, sky, 0, 165, -68, 16, 15, 17, 0, 0, 0, 2);
}

export function flight(d) {
  let previous = -6,
    west = true;
  function tap(s) {
    previous = s.t;
    west = !west;
  }
  function draw(s, f, y) {
    const h = s.narrow ? f.h : s.H;
    const k = min(f.w / 1140, h / 893);
    const u = s.calm ? 1 : ease((s.t - previous) / 2.31);
    const bank = sin(u * PI);
    const dir = (west ? 1 : -1) * (2 * u - 1);
    const t = s.t;
    const root = mount(
      null,
      f.x - s.W * 0.5 + k * (28 * dir + 131 * bank * dir),
      s.H * 0.5 - y + k * (26 * cos(t * 1.4) + 112 * bank),
      0,
      k * (0.97 - 0.19 * bank),
      0.39 - 0.24 * bank,
      -0.52 * dir - 0.066 * sin(t),
      dir * 0.37 + 0.086 * sin(t * 0.87) + bank * 0.56,
    );
    cabin(d, root);
    for (const side of [-1, 1]) {
      wing(d, root, t, side);
      const hue = side === 1 ? sky : 0xff8562;
      const out = mount(root, side * 461, 83, -53);
      for (let j = 0; j < 17; j++) {
        const a = j / 17,
          b = (j + 1) / 17;
        const left = (v) => side * 37 * v + 24 * v * sin(t * 2 + v * 9);
        const rise = (v) => -124 * v + 48 * v * sin(t * 1.74 + 5 * v);
        stay(
          d.peg,
          out,
          hue,
          left(a),
          rise(a),
          -a * 1053,
          left(b),
          rise(b),
          -b * 1053,
          (6 + bank * 15) * (1 - a),
          2,
        );
      }
    }
  }
  return { draw, tap };
}
