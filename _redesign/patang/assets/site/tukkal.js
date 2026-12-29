/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// On the night of Uttarayan a train of lit paper tukkals climbs the
// kite line. A cut-paper tree takes its shape from Ahmedabad stonework.
import { sin, cos, ease, random, oval, place, line, brush, paper, wash, bloom } from './paintbox.js';
import { slab, ray } from './pol.js';
import { gold, butter, ivory, red, plum, pink } from './terrace.js';
import { flower } from './paper.js';
import { between, lead, pull } from './thread.js';

const dark = '#311336',
  backlight = '#ff9130';
function twig(c, n, k) {
  if (k < 0.78 || n === 0) {
    brush(c, 'M0 0Q-17-17 3-32Q21-9 0 0', dark);
    line(c, 'M-1-3L4-23', backlight, 2.4);
    return;
  }
  const b = 46 * k;
  c.beginPath();
  c.moveTo(0, 1);
  c.bezierCurveTo(-b * 0.15, -b * 0.54, b * 0.22, -b * 0.54, 0, -b);
  c.lineWidth = 3.56 * k;
  c.strokeStyle = dark;
  c.stroke();
  for (const side of [-1, 1]) {
    place(c, 0, -b, 0.67 * side - (n % 2 ? 0.1 : 0), 1, () => twig(c, n - 1, k * (side === 1 ? 0.81 : 0.71)));
  }
  place(c, 0, -b * 0.68, (n % 2 ? -1 : 1) * 0.69, 0.36 * k, () =>
    brush(c, 'M0 0Q-23-13 1-31Q23-14 0 0Z', dark),
  );
}
function datePalm(c) {
  brush(c, 'M-8 0Q-15-89 7-163Q-1-87 8 0Z', dark);
  for (let j = -3; j <= 3; j++) {
    place(c, 5, -160, j * 0.39, 0.74, () => {
      brush(c, 'M0 2Q-29-34 0-94Q16-75 15-49L3-54L14-40Q14-21 0 2Z', dark);
      line(c, 'M0-13L-2-68', backlight, 2.1);
    });
  }
  oval(c, -5, -137, 8, 16, dark);
}
function stoneTree(c) {
  const arch = 'M-222 131V32Q-222-125-76-144Q-34-151 0-183Q34-151 76-144Q222-125 222 32V131Z';
  brush(c, arch, wash(c, 0, -165, 0, 147, '#fa631d', '#ffbe36', '#ffffba', butter), dark, 14);
  line(c, arch, ivory, 4.7);
  c.save();
  c.clip(new Path2D(arch));
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    place(c, 181, 134, -0.06, 0.92, () => datePalm(c));
    for (let i = 0; i < 4; i++) {
      const a = 0.34 + i * 0.44;
      place(c, 3, 66 - i * 14, a, 1, () => twig(c, 3, 1.71 - i * 0.16));
    }
    place(c, 53, -18, 1.36, 0.91, () => twig(c, 3, 1.44));
    place(c, 33, 77, 2.16, 0.69, () => twig(c, 3, 1.17));
    c.restore();
  }
  brush(c, 'M-55 139Q-13 101-17 65Q-41-20 8-53Q-24 3 1 43Q44 79 30 97L56 133Z', dark);
  line(c, 'M-29 128Q-8 101-12 67Q-23 34-13 7', backlight, 3);
  place(c, 0, 40, 0.04, 1, () => twig(c, 3, 1.72));
  line(c, 'M-204 105Q-121 101-65 117L-32 96Q21 84 69 110Q125 87 215 105', dark, 5);
  for (let i = -11; i < 12; i++) {
    place(c, i * 19, 123, 0, 0.52, () => brush(c, 'M0 0Q-24-16 0-41Q21-16 0 0Z', dark));
  }
  c.restore();
}
function kite(c) {
  const shape = 'M0-310L381-29L0 309L-381-29Z';
  brush(c, shape, wash(c, 99, -253, 48, 259, '#f91832', '#ff652b', '#ffbb24', red, '#c81542'), dark, 10);
  line(c, shape, ivory, 2.9);
  c.save();
  c.clip(new Path2D(shape));
  brush(c, 'M-381-28L0-310L0 309Z', '#faaa1173');
  line(c, 'M-374-27Q0-375 374-27M0-310V316', dark, 9);
  line(c, 'M-374-26Q0-370 374-26M3-306V315', gold, 3);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    line(c, 'M1-288L349-27L0 274', dark, 19);
    for (let j = 0; j < 22; j++) {
      const x = j * 16;
      oval(c, x, -287 + x * 0.75, 5, 5, j % 3 ? gold : ivory);
      oval(c, x, 276 - x * 0.871, 5, 5, j % 3 ? gold : ivory);
    }
    flower(c, 272, -12, 0.76, true);
    c.restore();
  }
  stoneTree(c);
  for (const y of [-224, 200]) flower(c, 0, y, 0.86);
  c.restore();
  brush(c, 'M-20 283L-57 330L0 321L57 330L20 283Z', pink, dark, 6);
  brush(c, 'M0 280L-22 324L20 324Z', gold);
}
function lamp(c) {
  brush(
    c,
    'M-39-35L-16-59H16L39-35L29 35L14 53H-14L-29 35Z',
    wash(c, -38, 0, 36, 0, red, '#ff7c10', '#ffbd21', '#ff9525', red),
    dark,
    3.8,
  );
  line(c, 'M-21-55L-13 51M21-55L13 51M-39-35H39M-33 24H33', dark, 3.3);
  for (const z of [-1, 1]) {
    for (let j = 0; j < 3; j++) ray(c, 15 * j - 17, z * 39, 15 * j - 15, z * 46, butter, 5);
  }
  slab(c, -19, -61, 38, 8, dark);
  slab(c, -19, 50, 38, 7, dark);
}
let glow, sail, light;
function prepare(s) {
  const d = s.low ? 0.76 : 1.19;
  sail ??= paper(
    804,
    689,
    (g) => {
      g.translate(402, 335);
      kite(g);
    },
    d,
  );
  glow ??= paper(
    278,
    278,
    (g) => {
      slab(g, 0, 0, 278, 278, bloom(g, 139, 139, 137, '#ffed94ed', '#ff95107d', '#ff671600'));
    },
    0.8,
  );
  light ??= paper(
    97,
    134,
    (g) => {
      g.translate(48, 68);
      lamp(g);
    },
    d,
  );
}
const kindle = pull(0.53);
function string(c, t, wire, n, k, p) {
  lead(c, ...wire, t, 3);
  for (let j = 1; j <= n; j++) {
    const u = j / (n + 1);
    const [x, y] = between(...wire, u);
    const b = ease((k - u * 0.68) * 3.21);
    place(c, x, y, 0.21 * cos(t * 0.97 + j * 43) + p * 0.17, 0.79 + j * 0.027, () => {
      ray(c, 0, -6, 0, 26, dark, 3);
      if (b > 0) {
        c.globalAlpha = 0.82 * b;
        c.drawImage(glow, -128, -54, 256, 256);
        c.globalAlpha = 1;
      }
      c.drawImage(light, -48, 17, 97, 134);
      oval(c, 0, 79, 12, 20, b > 0.4 ? '#fff4bb' : '#78304a', 0, plum, 2.4);
      c.globalAlpha = b;
      c.drawImage(glow, -63, 11, 126, 126);
      c.globalAlpha = 1;
      for (const v of [-1, 1]) {
        line(
          c,
          'M' + v * 9 + ' 139q' + 9 * sin(t * 3 + j) + ' 6 ' + 11 * sin(t * 4 + j) + ' 24',
          v === 1 ? pink : gold,
          3.8,
        );
      }
    });
  }
}
const randoms = random(813);
const sparks = Array.from({ length: 72 }, () => [randoms() - 0.5, randoms(), randoms() * 3.1, randoms() * 7]);
export const night = {
  prepare,
  tap: kindle.tap,
  draw(s) {
    const { t, c } = s;
    prepare(s);
    const k = kindle.at(s),
      p = kindle.impulse(s);
    const x = 14 * cos(t) - 12 * k,
      y = -61 - 21 * k + 6 * sin(t * 0.81);
    const angle = 0.043 * sin(t) + 0.08 + 0.051 * p;
    const pulse = 0.8 + 0.17 * cos(t * 2.8);
    if (k > 0) {
      for (const [dx, dy, w, h] of sparks) {
        c.globalAlpha = k * (0.5 + 0.47 * sin(t * 3.4 + h));
        oval(c, dx * 830, 322 - ((dy + t * (0.03 + h * 0.002)) % 1) * 635, w, w * 1.48, ivory);
      }
      c.globalAlpha = 0.28 * k * pulse;
      c.drawImage(glow, x - 552, y - 480, 1104, 960);
      c.globalAlpha = 1;
    }
    for (const side of [-1, 1]) {
      const a = x + side * 234,
        b = y + side * 21;
      string(c, t, [a, b, side * 408, 114, 31 + 16 * side - 28 * k], 3, k, p);
    }
    place(c, x, y, angle, 0.73, () => {
      c.drawImage(sail, -402, -335, 804, 689);
      if (k > 0) {
        c.globalAlpha = 0.26 * pulse * k;
        c.drawImage(glow, -372, -297, 744, 594);
        c.globalAlpha = 1;
      }
    });
    string(c, t, [x, y + 150, 320, 171, 16 - 12 * k], 3, k, p);
  },
};
