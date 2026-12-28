/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The central clock, its planetary arms and a passing moon on the outer rail.

import { TAU, cos, sin, abs, ease, place, bloom, brush, oval, wash } from './paintbox.js';
import {
  shade,
  ivory,
  bone,
  rose,
  silver,
  lake,
  garnet,
  sheet,
  rim,
  turn,
  sphere,
  light,
  lens,
  arm,
  sparkle,
  marks,
} from './forge.js';
import { planet, saturn, drop } from './planets.js';
import { drive } from './drive.js';
import { nameplate } from './dial.js';

function glory(c) {
  sphere(c, 0, 0, 228, bloom(c, 0, 0, 228, '#fffacc', '#fff5a2cc', '#ffb2358c', '#de5e1400'));
  for (let i = 0; i < 48; i++) {
    const top = i % 6 === 0 ? 213 : i % 3 === 0 ? 181 : i % 2 === 0 ? 168 : 137;
    const h = i % 2 ? 0.041 : 0.058;
    place(c, 0, 0, (i * TAU) / 48, 1, () => {
      const ray = new Path2D();
      ray.moveTo(96, -h * 100);
      ray.lineTo(top, 0);
      ray.lineTo(96, h * 100);
      ray.closePath();
      brush(
        c,
        ray,
        wash(c, 94, 0, top, 0, '#ffe976', '#ffdf59', '#f69919', '#ffd55e', '#fffda4'),
        '#ab4e15',
        1.12,
      );
      const facet = new Path2D();
      facet.moveTo(96, -h * 100);
      facet.lineTo(top - 1, 0);
      facet.lineTo(96, 0);
      facet.closePath();
      brush(c, facet, '#fff2a8');
      if (i % 6 === 0) lens(c, top + 6, 0, 7, garnet);
    });
  }
  rim(c, 0, 0, 109, 13);
  marks(c, 105, 6, 148, 4, '#723211', 1.09);
}
function heat(c) {
  sphere(c, 0, 0, 189, bloom(c, 0, 0, 189, '#fff7aebc', '#fffc8fde', '#ffd36f33', '#ffa42800'));
  const halo = turn(c, 0, 0);
  sphere(c, 0, 0, 102, null, halo, 7);
  sphere(c, 0, 0, 100, null, '#fffecf', 3.5);
  sphere(c, 0, 0, 109, null, ivory, 2.7);
  for (let i = 0; i < 14; i++) {
    const a = (i * TAU) / 14;
    light(c, 108 * cos(a), 108 * sin(a), i % 3 ? 5 : 8, bone, 1.4);
  }
}
function total(c) {
  sphere(c, 0, 0, 209, bloom(c, 0, 0, 209, '#fff2b500', '#fff6e1b0', '#8cdfff55', '#3c9cff00'));
  sphere(c, 0, 0, 101, null, bone, 8);
  sphere(c, 0, 0, 107, null, '#cffaff', 2.3);
}
function watch(c) {
  const metal = turn(c, 0, 0);
  for (const r of [139, 177, 218]) {
    sphere(c, 0, 0, r, null, shade, 3.6);
    sphere(c, 0, 0, r, null, metal, 2.8);
  }
}
export function eclipse(density) {
  const frame = nameplate(density);
  const wheels = drive();
  const rays = sheet(472, 472, glory, 1.04);
  const orbits = sheet(460, 460, watch);
  const glow = sheet(400, 400, heat);
  const corona = sheet(425, 425, total);
  const sol = planet('sun', 100, 1.33),
    luna = planet('moon', 102, 1.38);
  const red = planet('ruby', 23.5),
    blue = planet('teal', 35),
    amber = planet('honey', 31.5);
  const trail = planet('pearl', 13);
  let last = -10,
    count = 0,
    origin = -1;
  function phase(s) {
    if (s.calm) return count % 2 ? 0 : -1;
    const age = s.t - last;
    const sign = count % 2 ? 1 : -1;
    return age < 0.96 ? origin * (1 - ease(age / 0.96)) : sign * ease((age - 2.67) / 1.54);
  }
  return {
    press(s) {
      origin = phase(s);
      if (!s.calm && abs(origin) < 0.15) {
        last = s.t - 2.67;
        return;
      }
      count++;
      last = s.t;
    },
    draw(s) {
      const { c } = s;
      const t = s.calm ? 0 : s.t;
      const p = phase(s),
        align = 1 - ease(abs(p) * 4);
      const winding = count - (s.calm ? 0 : 1 - ease((s.t - last) / 1.2));
      const hands = 0.076 * t + 0.15 * winding + (s.calm ? 0 : 0.86 * s.u);
      const rev = 0.043 * hands + 0.114 * winding + (s.calm ? 0 : 0.493 * s.u);
      wheels(s, rev);
      frame(c);
      place(c, 0, 0, -0.41 * hands, 1, () => rays(c));
      orbits(c);
      // Three planets move on independent coaxial arms fixed to the sun.
      const r1 = -2.58 + 1.41 * hands,
        r2 = 0.487 + 0.92 * hands,
        r3 = 2.48 - 1.72 * hands;
      const bx = 216 * cos(r1),
        by = 216 * sin(r1),
        ax = 197 * cos(r2),
        ay = 197 * sin(r2);
      const rx = 169 * cos(r3),
        ry = 169 * sin(r3);
      arm(c, 0, 0, bx, by, 11, silver);
      arm(c, 0, 0, ax, ay, 12);
      arm(c, 0, 0, rx, ry, 8, rose);
      sol(c);
      glow(c);
      for (let i = 0; i < 3; i++) {
        const a = hands * 2.1 + (i * TAU) / 3;
        lens(c, 108 * cos(a), 108 * sin(a), 6.4, i ? lake : garnet);
      }
      drop(c, bx, by, 35);
      blue(c, bx, by);
      const little = -1.06 - 6.1 * hands;
      const lx = bx + 55 * cos(little),
        ly = by + 55 * sin(little);
      drop(c, lx, ly, 14);
      trail(c, lx, ly);
      drop(c, ax, ay, 37);
      saturn(c, ax, ay, 31.5, -0.55, amber);
      drop(c, rx, ry, 24);
      red(c, rx, ry);
      if (align > 0) {
        c.save();
        c.globalAlpha *= align;
        corona(c);
        c.restore();
      }
      // A moon on the foreground rail can be wound straight across the disc.
      if (abs(p) < 0.995) {
        c.save();
        c.beginPath();
        c.arc(0, 0, 237, 0, TAU);
        c.clip();
        const x = p * 344,
          y = -39 * p;
        oval(c, x + 2, y + 4, 106, 106, '#0b0c21b5');
        sphere(c, x, y, 103, null, turn(c, x, y, silver), 3.1);
        luna(c, x, y);
        c.restore();
      }
      if (align > 0) {
        const a = -0.84 + sin(t * 3) * 0.15;
        sparkle(c, 102 * cos(a), 102 * sin(a), align * (37 + 7 * sin(8 * t)), false, a);
      }
      const arc = 0.18 + rev * 2;
      sparkle(c, 449 * cos(arc), 449 * sin(arc), 14 + 8 * sin(2.84 * t));
      sparkle(c, -451 * cos(arc), -451 * sin(arc), 19 + 7 * cos(2.84 * t));
    },
  };
}
