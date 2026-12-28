/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Change from a long drive shaft to a pocket clock with corner pinions when the sheet stands upright.
import { PI, sin, cos, place } from './paintbox.js';
import {
  gold,
  rose,
  silver,
  lake,
  pearl,
  garnet,
  arm,
  rim,
  lens,
  bolt,
  sheet,
  dash,
  shade,
  ivory,
} from './forge.js';
import { driveRing, gear } from './wheels.js';

const pitch = 7.07;
function shafts(c) {
  for (const sign of [-1, 1]) {
    const y = sign * 234;
    arm(c, 718, y, 497, y * 0.36, 39, silver);
    lens(c, 718, y, 22, sign > 0 ? lake : garnet);
    arm(c, 718, y, 622, 0, 25);
    bolt(c, 684, y * 0.92, 9, 0.65);
  }
  arm(c, 429, 0, 934, 0, 59);
  rim(c, 621, 0, 145, 9);
}
function wings(driver) {
  const rail = sheet(
    576,
    548,
    (c) => {
      c.translate(-678, 0);
      shafts(c);
    },
    0.77,
  );
  const carrier = gear(44, pitch, 8, rose, 0.92);
  const pinion = gear(25, pitch, 5, gold, 0.97);
  return (c, r) => {
    const d = driver.pitch + carrier.pitch;
    const gap = carrier.pitch + pinion.pitch;
    for (const bearing of [0, PI]) {
      const a = driver.driven(r, carrier, bearing);
      const b = carrier.driven(a, pinion, bearing + 0.68);
      const x = d * cos(bearing),
        y = d * sin(bearing);
      place(c, 0, 0, bearing, 1, () => {
        c.translate(678, 0);
        rail(c);
      });
      carrier.spin(c, x, y, a, lake);
      pinion.spin(c, x + gap * cos(bearing + 0.68), y + gap * sin(bearing + 0.68), b, pearl);
    }
  };
}
function bearing(c) {
  arm(c, -73, 0, 56, 0, 30);
  for (const side of [-1, 1]) {
    arm(c, -81, side * 55, 0, 0, 18, rose);
    lens(c, -58, side * 40, 12, pearl);
  }
  rim(c, 0, 0, 68, 8);
  for (const side of [-1, 1]) {
    arm(c, 41, side * 55, 75, side * 74, 13);
    lens(c, 71, side * 72, 13, lake);
  }
}
function pocket(driver) {
  const guide = sheet(207, 192, bearing, 1.18);
  const small = gear(17, pitch, 5, rose, 1.24);
  const d = driver.pitch + small.pitch;
  return (c, r, room) => {
    // Each small crank follows its own tooth, even as the sun is wound.
    const corners = [PI / 4, -PI / 4, (3 * PI) / 4, (-3 * PI) / 4];
    if (room) corners.push(PI / 2, -PI / 2);
    for (const angle of corners) {
      const a = driver.driven(r, small, angle);
      const x = d * cos(angle),
        y = d * sin(angle);
      place(c, x, y, angle, 1, () => guide(c));
      small.spin(c, x, y, a, garnet);
      const pin = a + PI * 0.13;
      const X = x + 37 * cos(pin),
        Y = y + 37 * sin(pin);
      const east = angle + PI * 0.5;
      const ox = x - 60 * cos(angle) + 64 * cos(east);
      const oy = y - 60 * sin(angle) + 64 * sin(east);
      dash(c, ox, oy, X, Y, shade, 8);
      dash(c, ox, oy, X, Y, ivory, 4);
      bolt(c, X, Y, 7, pin);
    }
  };
}

export function drive() {
  const ring = driveRing(pitch);
  let broad, narrow;
  return (s, angle) => {
    const { c } = s;
    const view = s.frame(0);
    const aspect = view.h / view.w;
    ring.spin(c, angle);
    if (aspect > 0.803) (narrow ??= pocket(ring))(c, angle, aspect > 1.28);
    else (broad ??= wings(ring))(c, angle);
  };
}
