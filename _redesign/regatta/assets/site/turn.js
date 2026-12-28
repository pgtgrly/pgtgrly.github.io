/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first mark, a breakwater with a cast brass bell on a cantilever.
import { random, sin, cos, TAU, line, brush, place, wash, oval, PI, ease } from './paintbox.js';
import {
  print,
  dash,
  patch,
  ink,
  dark,
  blue,
  sail,
  vermillion,
  scarlet,
  sun,
  gold,
  lemon,
  knot,
  gleam,
} from './ink.js';
import { gull } from './lagoon.js';
import { keeper, gangway } from './keeper.js';

function drum(c, x, y, r, h, colour, shadow) {
  oval(c, x, y, r, r * 0.28, colour, 0, ink, 3.4);
  patch(c, x - r, y - h, r * 2, h, 0, colour);
  c.fillStyle = shadow;
  c.fillRect(x + r * 0.39, y - h, r * 0.61, h);
  dash(c, x - r, y - h, x - r, y, ink, 3.4);
  dash(c, x + r, y - h, x + r, y, ink, 3.4);
  oval(c, x, y - h, r, r * 0.28, colour, 0, ink, 3.5);
}
function granite(c, r, x, y) {
  const points = new Path2D();
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8;
    const d = r() * 0.32 + 0.72;
    points.lineTo(x + d * 39 * cos(a), y + d * 21 * sin(a));
  }
  points.closePath();
  c.save();
  c.translate(0, 12);
  brush(c, points, ink);
  c.restore();
  brush(c, points, ['#438a98', '#ffb66b', '#ffe192', '#3688a0'][Math.floor(r() * 4)], ink, 3);
  line(c, points, '#fff9de66', 1.6);
}
function parasol(c, x, y, k) {
  place(c, x, y, 0.21, k, () => {
    oval(c, 17, 49, 72, 48, '#7b2e1f56', -0.18);
    dash(c, 0, -6, 1, 77, ink, 8);
    dash(c, -1, -4, 0, 73, sail, 2.9);
    c.scale(1, 0.68);
    for (let i = 0; i < 12; i++) {
      c.rotate(TAU / 12);
      brush(c, 'M0 0L78 0Q81 37 67 39Z', i % 2 ? vermillion : sail, scarlet, 2.1);
    }
    oval(c, 0, 0, 13, 13, sun, 0, ink, 2.6);
    knot(c, 0, 0, 6);
  });
}
function jetty(c) {
  const r = random(749);
  // Honey-coloured blocks over the deep blue return of the wall.
  const angles = new Path2D('M-428 182L56 51L426 139L-107 307Z');
  c.save();
  c.translate(0, 54);
  brush(c, angles, '#075a77a8');
  c.restore();
  c.save();
  c.translate(0, 34);
  brush(c, angles, ink, ink, 9);
  c.restore();
  c.save();
  c.translate(0, 18);
  brush(c, angles, gold, ink, 5);
  c.restore();
  brush(c, angles, '#ffda84', ink, 4);
  c.save();
  c.clip(angles);
  for (let i = -5; i < 5; i++) {
    dash(c, -500, 227 + i * 48, 500, -42 + i * 48, '#bf7041', 2.2);
    dash(c, 461, 214 + i * 71, -432, -22 + i * 71, '#bf7041', 2.6);
  }
  for (let i = 0; i < 220; i++)
    oval(c, -400 + 800 * r(), 50 + 260 * r(), 1 + 6 * r(), 1 + 2 * r(), i % 3 ? '#bc61274f' : lemon);
  c.restore();
  for (let i = 0; i < 27; i++) {
    const x = i * 32 - 414;
    granite(c, r, x, 332 - 0.32 * Math.abs(120 + x) + 20 * r());
  }
  for (const [x, y] of [
    [-405, 181],
    [-165, 117],
    [48, 82],
    [295, 140],
    [-130, 270],
  ]) {
    drum(c, x, y, 14, 32, blue, ink);
    drum(c, x, y - 26, 21, 8, sun, gold);
  }
  parasol(c, -287, 122, 0.74);
  parasol(c, -184, 172, 0.9);
}
const band = (c, y, top, bottom, col, tint) => {
  const p = new Path2D();
  p.moveTo(-top, y);
  p.quadraticCurveTo(0, y + 19, top, y);
  p.lineTo(bottom, y + 66);
  p.quadraticCurveTo(0, y + 97, -bottom, y + 66);
  p.closePath();
  brush(c, p, col, ink, 3.7);
  c.save();
  c.clip(p);
  c.fillStyle = tint;
  c.fillRect(top * 0.39, y, 98, 97);
  c.fillStyle = '#fff7e266';
  c.fillRect(-top * 0.86, y, 10, 101);
  c.restore();
};
function tower(c) {
  drum(c, 0, 182, 118, 42, scarlet, ink);
  drum(c, 0, 145, 109, 41, sail, gold);
  for (let i = 3; i >= 0; i--)
    band(c, -137 + 63 * i, 69 + 8 * i, 77 + 8 * i, i % 2 ? sail : vermillion, i % 2 ? '#e19a56' : scarlet);
  for (let i = 0; i < 3; i++) {
    const x = 24 - i * 9,
      y = -105 + i * 66;
    patch(c, x - 13, y, 25, 35, 11, ink, sail, 3);
    dash(c, x + 2, y + 5, x + 2, y + 31, blue, 6);
  }
  patch(c, -62, 48, 44, 85, 19, ink, sail, 4);
  patch(c, -54, 58, 29, 73, 11, blue);
  knot(c, -36, 93, 6);
  for (let i = 0; i < 5; i++)
    patch(c, -67 - 4 * i, 134 + i * 8, 54 + 8 * i, 10, 3, i % 2 ? gold : lemon, ink, 2);
  drum(c, 0, -131, 87, 26, blue, ink);
  drum(c, 0, -151, 106, 15, sail, scarlet);
  drum(c, 0, -171, 64, 70, lemon, sun);
  line(c, 'M-56 -235V-183M-20 -227V-164M23 -227V-164M59 -237V-183', ink, 6);
  brush(c, 'M-48 -227L-37 -227L-52 -193ZM-42 -178L-26 -212V-191ZM28 -219L46 -223L30 -182Z', sail);
  oval(c, 0, -237, 84, 21, ink);
  brush(c, 'M-79 -240Q-68 -291 -3 -294Q65 -287 78 -240Q11 -220 -79 -240Z', vermillion, ink, 5.3);
  brush(c, 'M25 -289Q72 -279 77 -243Q64 -235 42 -234Q44 -258 25 -289Z', scarlet);
  line(c, 'M-53 -254Q-47 -274 -26 -279', lemon, 4);
  line(c, 'M-104 -162Q-2 -105 105 -162M-104 -183Q-2 -131 105 -183', ink, 5);
  for (let d = -3; d <= 3; d++) {
    const y = 157 + 3 * d * d;
    dash(c, d * 34, -y + 20, d * 34, -y - 10, ink, 5.7);
  }
  dash(c, -2, -287, -2, -352, ink, 7);
  knot(c, -2, -354, 8);
  // A cantilever out over the lip of the breakwater.
  line(c, 'M-63 -97L-267 -97L-74 -41Z', ink, 18);
  line(c, 'M-63 -99L-267 -99L-74 -43Z', gold, 8);
  dash(c, -279, -97, -204, -97, ink, 25);
  knot(c, -249, -95, 11);
}
function bell(c, t, amount) {
  oval(c, 0, 105, 53, 18, scarlet, 0, ink, 6);
  place(c, 0, 51, -0.71 * amount, 1, () => {
    dash(c, 0, 0, 0, 62, ink, 9);
    oval(c, 0, 62, 14, 14, gold, 0, ink, 5);
  });
  brush(
    c,
    'M-8 6Q-38 17 -38 56Q-39 80 -56 99Q0 75 56 99Q38 78 38 54Q35 11 8 6Z',
    wash(c, -41, 38, 39, 39, gold, sun, lemon, gold),
    ink,
    5,
  );
  line(c, 'M-37 72Q-2 59 38 74M-45 84Q0 71 45 84', scarlet, 4);
  line(c, 'M-44 82Q0 69 44 82', lemon, 3.3);
  knot(c, 0, 2, 10);
  gleam(c, -21, 32, 8 + 4 * cos(3 * t));
}
function peal(c, x, y, pulse) {
  for (const d of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const r = 78 + 17 * j;
      place(c, x + d * r, y, d < 0 ? PI : 0, 1, () => {
        c.globalAlpha *= pulse;
        const arc = 'M0 -28Q14 0 0 28';
        line(c, arc, ink, 10);
        line(c, arc, lemon, 5);
      });
    }
}
export function turn(fleet) {
  const harbour = print(1018, 792, (c) => {
    jetty(c);
    place(c, 102, 0, 0, 1, () => tower(c));
  });
  let count = 0,
    then = -19;
  return {
    ring(s) {
      then = s.t;
      count++;
    },
    draw(s, width, height, side) {
      const { c, calm } = s;
      const t = calm ? 0.48 : s.t;
      const dt = s.t - then;
      const pulse = calm ? count % 2 : 1 - ease(dt / 3.1);
      const tilt = calm ? pulse * 0.74 : sin(9 * dt) * 0.87 * pulse;
      for (let i = 0; i < 2; i++) {
        const a = t * 0.19 + PI * i - 0.6;
        const x = 420 * cos(a),
          y = 270 * sin(a);
        fleet.boat(i, c, x, y, Math.atan2(-420 * sin(a), -270 * cos(a)), 0.41, i === 0 ? 1 : -1, t, pulse);
      }
      const beam = calm ? 0.47 + pulse : 1 + 1.26 * sin(1.29 * t);
      place(c, 102, -200, 0, 1, () => {
        c.scale(1, 0.28);
        c.rotate(beam);
        brush(c, 'M0 0L579 -229L579 229Z', wash(c, 0, 0, 585, 0, '#fff3bca6', '#fffab908'));
      });
      gangway(c, width, height, side);
      harbour(c);
      place(c, 100, -347, 0.082 * sin(t * 3.9), 1, () => {
        c.scale(0.96 + 0.067 * cos(t * 3.53) + 0.15 * pulse, 1);
        brush(c, 'M0 0L0 33L-94 25L-62 13L-87-9Z', blue, ink, 4);
        line(c, 'M-14 17L-48 11', sail, 6);
      });
      keeper(c, t, tilt, pulse, calm, dt);
      place(c, -147, -95, tilt, 1, () => bell(c, t, tilt));
      if (pulse > 0.01) peal(c, -147 - 72 * sin(tilt), -17, pulse);
      gleam(c, 102, -196, 19 + 27 * pulse, sail);
      for (let i = 0; i < 4; i++) {
        const x = 321 - 82 * pulse + sin((i * TAU) / 4 + t * 0.46) * 111;
        const y = -146 + 42 * cos(i * 2 + t * 0.6) - 64 * pulse;
        gull(c, x, y, 1.21, -0.25 + 0.48 * sin(t * 0.89 + i), 4 * t + i, dark);
      }
    },
  };
}
