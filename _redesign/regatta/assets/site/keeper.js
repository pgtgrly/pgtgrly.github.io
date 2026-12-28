/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// At the breakwater the bell keeper handles the signal rope.
import { cos, sin, place, line, brush, oval, TAU } from './paintbox.js';
import { dash, patch, ink, blue, sun, sail, gold, vermillion, knot, lemon } from './ink.js';

// The gangway meets the cream quay on its landward edge. The two
// handrails sag independently between the pairs of oak posts.
export function gangway(c, width, height, side) {
  const length = side ? width / 2 - 292 : height / 2 - 231;
  const run = Math.max(180, length + 72);
  const n = Math.min(26, Math.max(4, Math.ceil(run / 40)));
  const angle = side ? -0.224 : 1.43;
  place(c, side ? 320 : -135, side ? 139 : 262, angle, 1, () => {
    patch(c, 0, -25, run + 9, 111, 1, '#0745718c');
    patch(c, 0, -49, run, 95, 2, ink, ink, 5);
    patch(c, 0, -41, run, 85, 3, gold, ink, 2.4);
    for (let i = 0; i < n; i++) {
      const x = (i * run) / n;
      patch(c, x, -43, run / n, 84, 2, i % 2 ? '#e39a4a' : '#f3ae4c', '#a0542b', 2.7);
      dash(c, x + 3, -40, x + 3, 39, lemon, 3);
      dash(c, x + 12, -28, x + 9, 9, '#b85a32', 1.9);
      dash(c, x + 16, 14, x + 21, 25, '#b85a32', 1.9);
      for (const side of [-1, 1]) oval(c, x + 8, side * 33, 2.3, 2.3, ink);
    }
    const pairs = Math.ceil(run / 113);
    const step = run / pairs;
    const dx = side ? 8 : -29,
      dy = side ? -36 : -3;
    for (const edge of [-1, 1]) {
      const y = edge * 43;
      for (let j = 0; j <= pairs; j++) {
        const x = j * step;
        dash(c, x, y, x + dx, y + dy, ink, 14);
        dash(c, x - 2, y, x + dx - 2, y + dy, blue, 6);
        knot(c, x + dx, y + dy, 8, sun);
        if (!j) continue;
        const rope = new Path2D();
        rope.moveTo(x + dx - step, y + dy);
        rope.quadraticCurveTo(x + dx - step / 2 - dx * 0.61, y + dy * 0.21, x + dx, y + dy);
        line(c, rope, ink, 6);
        line(c, rope, sail, 2);
      }
    }
  });
}
const skin = '#e69856';
function arm(c, x, y, X, Y) {
  dash(c, x, y, X, Y, ink, 14);
  dash(c, x, y, X, Y, sail, 9);
  oval(c, X, Y, 8, 7, skin, 0, ink, 3);
}
function head(c) {
  oval(c, -3, -6, 21, 23, skin, 0, ink, 4);
  oval(c, -22, -6, 6, 5, skin, 0, ink, 2.5);
  brush(c, 'M-24-7Q-17 4-6 1Q1 14 9 8L14 5Q9 28-11 24Q-25 18-24-7Z', ink);
  oval(c, -14, -7, 2.7, 4, ink);
  brush(c, 'M-12-19L7-17L10 5L19 9L25-14L10-25Z', ink);
  oval(c, 7, -2, 5, 7, skin, 0, ink, 2.6);
  brush(c, 'M-22-15L-27-23C-38-32 8-43 23-29L18-15Z', sail, ink, 3.5);
  patch(c, -24, -22, 43, 10, 4, blue, ink, 3);
  brush(c, 'M-5-19Q-22-11-35-18Q-35-24-17-24Z', ink);
  oval(c, -6, -17, 4, 4, sun);
}
function sleeve(c, x, y, a) {
  place(c, x, y, a, 1, () => {
    arm(c, 0, 0, 16, -28);
    dash(c, 16, -12, 16, -78, ink, 4.8);
    brush(c, 'M15-78L50-71L43-55L54-41L15-44Z', vermillion, ink, 3.8);
    brush(c, 'M16-78L31-74L30-44L16-44Z', lemon);
    knot(c, 16, -79, 4);
  });
}
export function keeper(c, t, tilt, pulse, still, age) {
  // End of the rope follows both pivots, first the swinging bell
  // and then the independently suspended clapper.
  const a = -0.71 * tilt;
  const px = -62 * sin(a),
    py = 51 + 62 * cos(a);
  const x = -147 + px * cos(tilt) - py * sin(tilt);
  const y = -95 + px * sin(tilt) + py * cos(tilt);
  const pull = still ? pulse : pulse * (0.5 + 0.5 * sin(9 * age + 0.21));
  const handX = -98 + 13 * pull;
  const handY = 74 + 39 * pull;
  const cord = new Path2D();
  cord.moveTo(x, y);
  cord.quadraticCurveTo(x - 22 * (1 - pulse), handY - 6, handX, handY);
  cord.lineTo(handX - 2, handY + 19);
  line(c, cord, ink, 7);
  line(c, cord, sun, 2.8);
  knot(c, handX - 2, handY + 19, 6);
  const flex = 14 * pull;
  oval(c, -46, 161, 37, 11, '#5e263875', -0.21);
  for (const d of [-1, 1]) {
    dash(c, -55 + d * 8, 117 + flex, -55 + d * 16, 157, ink, 13.4);
    oval(c, -59 + d * 16, 158, 12, 6, sail, 0, ink, 3.2);
  }
  place(c, -55, 101 + flex, -0.07 + 0.16 * pull, 1, () => {
    sleeve(c, 18, -7, -0.09 + 0.11 * sin(2.8 * t) + pulse * (0.29 + 0.26 * cos(6.4 * t)));
    patch(c, -21, -19, 43, 46, 13, blue, ink, 4);
    for (let j = 0; j < 3; j++) dash(c, -18, 3 + 8 * j, 17, 3 + 8 * j, sail, 4);
    brush(c, 'M-21-16L-2 6L14-17Z', vermillion, ink, 2);
    place(c, -4, -38, -0.22 + 0.16 * pull, 1, () => head(c));
  });
  arm(c, -72, 95 + flex, handX, handY);
  for (let i = 0; i < 4; i++) {
    const a = (i * TAU) / 4;
    oval(c, -55 + 7 * cos(a), 120 + flex + 4 * sin(a), 1.62, 1.62, sun);
  }
}
