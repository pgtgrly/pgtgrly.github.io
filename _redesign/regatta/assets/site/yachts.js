/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Rigging, tacks, foamy wakes and the overhead prints of the racing yachts.
import { ease, sin, cos, min, max, place, line, brush, oval, TAU, random, PI } from './paintbox.js';
import {
  print,
  dash,
  patch,
  knot,
  ink,
  blue,
  sail,
  sea,
  wake,
  vermillion,
  scarlet,
  sun,
  gold,
  lemon,
} from './ink.js';

const warm = [vermillion, scarlet, sun, lemon],
  cool = [blue, ink, wake, sea];
const hull = new Path2D('M0 -214C50 -130 77 -1 44 176Q0 202 -44 176C-78 -1 -52 -130 0 -214Z');
const jib = new Path2D('M0 -198Q-111 -213 -142 -33L0 -16Z');
const canvas = new Path2D('M0 -195C159 -169 198 -30 147 82L0 127Z');
const whiteEdges = new Path2D('M-3 -201C-67 -88 -78 11 -50 158M3 -201C67 -88 78 11 50 158');
function deck(c, hue) {
  const [paint, edge, bright] = hue;
  brush(c, hull, ink, ink, 7);
  c.save();
  c.scale(0.92, 0.97);
  brush(c, hull, sail, bright, 6.2);
  c.restore();
  brush(c, 'M27 -53Q28 -99 0 -176Q-28 -99 -27 -53Z', bright, ink, 3);
  line(c, 'M-28 -70H28M0 -193V-59', ink, 3);
  patch(c, -24, -48, 48, 126, 10, paint, edge, 4.3);
  for (let j = 0; j < 4; j++) patch(c, -21, j * 25 - 37, 42, 17, 3, ink, sail, 2.4);
  patch(c, -28, 89, 56, 80, 10, gold, ink, 4);
  for (let j = 0; j < 6; j++) dash(c, -23, 94 + j * 13, 23, 94 + j * 13, lemon, 2.2);
  patch(c, -20, 100, 40, 48, 12, ink, sail, 2);
  oval(c, 0, 128, 12, 12, paint, 0, sail, 3);
  dash(c, 0, 118, 0, 137, sail, 3);
  dash(c, -9, 128, 9, 128, sail, 3);
  for (const d of [-1, 1]) {
    for (let j = 0; j < 3; j++) knot(c, d * 36, j * 54 - 21, 6);
    dash(c, d * 28, 121, d * 35, 178, edge, 2.3);
    dash(c, d * 32, 126, d * 39, 175, sail, 1.7);
  }
  line(c, 'M-39 172Q-1 186 39 172', paint, 6);
  // The skipper and the forward pair in bright spray tops.
  for (const [x, y, a] of [
    [-39, 108, 0.3],
    [-38, 45, 0.1],
    [21, 153, -0.28],
  ]) {
    place(c, x, y, a, 1, () => {
      patch(c, -13, -9, 26, 20, 7, paint, ink, 3.8);
      dash(c, -9, -3, -12, -22, sail, 5.3);
      dash(c, 9, -3, 12, -20, bright, 5.3);
      oval(c, 0, -5, 8, 9, bright, 0, ink, 2);
      patch(c, -5, -16, 10, 7, 2, sail, ink);
    });
  }
}
function foresail(c, hue) {
  brush(c, jib, lemon, ink, 3.6);
  brush(c, 'M-3 -195Q-107 -184 -126 -40L-87 -34Z', hue[2]);
  brush(c, 'M-89 -36L-8 -191L-68 -28Z', hue[0]);
  brush(c, 'M-56 -32L-3 -189L-6 -27Z', sail);
  line(c, 'M-15 -193Q-111 -175 -135 -49M-128 -38L-21 -25', sail, 2.8);
  line(c, 'M-88 -42L-6 -184L-46 -30', hue[1], 2);
}
function mainsail(c, hue) {
  const [paint, edge, bright, soft] = hue;
  brush(c, canvas, paint, ink, 4);
  c.save();
  c.clip(canvas);
  // A cut-paper sunburst traced from the stitch point of the sail.
  const fan = [
    sail,
    bright,
    sail,
    soft,
    paint,
    edge,
    sail,
    paint,
    edge,
    sail,
    bright,
    paint,
    edge,
    bright,
    sail,
  ];
  for (let j = 0; j < fan.length; j++) {
    const a = -1.6 + 0.128 * j,
      b = a + 0.13;
    const p = new Path2D();
    p.moveTo(2, 116);
    p.lineTo(2 + 362 * cos(a), 116 + 362 * sin(a));
    p.lineTo(2 + 362 * cos(b), 116 + 362 * sin(b));
    p.closePath();
    brush(c, p, fan[j]);
  }
  brush(c, 'M-3 -18C63 -74 148 -69 184 -17L170 40Q100 -26 -2 44Z', paint, edge, 3.5);
  brush(c, 'M-3 25Q96 -52 174 19L181 29Q95 -44 -3 32Z', sail);
  oval(c, 103, -13, 31, 32, bright, 0.2, edge, 4);
  brush(c, 'M83 1L104 -39L124 4L104 -7Z', edge, sail, 2);
  line(c, 'M-6 -170C114 -144 181 7 137 97M-12 -117C98 -95 145 20 107 98', '#00154560', 2.4);
  line(c, 'M-1 44L165 -3M18 -222C173 -171 193 6 126 91', '#fff9d068', 9);
  c.restore();
  line(c, 'M5 -178C136 -156 187 -35 141 70L2 118', sail, 2.6);
  line(c, 'M0 -197V136', ink, 8);
  line(c, 'M-1 -197V136', sail, 2.7);
  knot(c, 1, 125, 8);
  knot(c, 144, 78, 5);
}
function foam(seed) {
  return print(564, 922, (c) => {
    const r = random(seed);
    c.translate(0, -238);
    for (const d of [-1, 1]) {
      c.save();
      c.scale(d, 1);
      brush(c, 'M0 -204C106 73 92 150 272 555Q153 417 44 151Q81 73 0 -204Z', '#bdffff76');
      brush(c, 'M2 -209Q78 -35 62 96L58 55L81 159Q78 139 52 154Q66 -21 2 -209Z', wake);
      line(c, 'M0 -205Q61 -54 63 33L69 16Q67 49 87 107L74 99L191 425', '#f6ffefce', 3);
      for (let j = 0; j < 270; j++) {
        const q = r(),
          y = -157 + 790 * q;
        const x = 31 + 222 * q * q + q * 33 + (r() - 0.5) * (19 + q * 128);
        oval(c, x, y, 1 + r() * 4, 2 + r() * 11, j % 3 ? '#ecfff08b' : '#84ffff93', -0.56 * q);
      }
      c.restore();
    }
    for (let j = 0; j < 210; j++) {
      const q = r();
      oval(
        c,
        (r() - 0.5) * (82 + 104 * q),
        198 + 374 * q,
        1 + r() * 4,
        5 + 19 * r(),
        j % 4 ? '#dbffff83' : '#fffef2bf',
        -0.2 + 0.4 * r(),
      );
    }
  });
}
function water(c, t, surge) {
  line(c, whiteEdges, '#ebffeee3', 5.2);
  const shift = surge * 8;
  for (let i = 0; i < 23; i++) {
    const q = (i * 0.453 + 0.49 * t + 0.03 * shift) % 1;
    const d = i % 2 ? -1 : 1;
    const x = (9 + 231 * q + sin(i * 8) * 52 * q) * d;
    const y = -172 + q * 638;
    oval(c, x, y, 2.9 + q, 7 + 28 * q, wake, -0.44 * d);
  }
}
function yacht(hue, stream) {
  const base = print(147, 443, (c) => deck(c, hue), 1.4);
  const jibPrint = print(302, 428, (c) => foresail(c, hue), 1.3);
  const cloth = print(360, 423, (c) => mainsail(c, hue), 1.2);
  return function underway(c, x, y, heading, k, side, t, gust) {
    place(c, x, y, heading, k, () => {
      place(c, 0, 238, 0, 1, () => stream(c));
      water(c, t, gust);
      c.save();
      c.scale(side, 1);
      const billow = 1 + 0.04 * sin(2.8 * t) + gust * 0.11;
      const tilt = -0.08 + 0.034 * cos(t * 2.4) + 0.17 * gust;
      c.save();
      c.translate(19, 28);
      c.globalAlpha = 0.47;
      brush(c, hull, ink);
      c.scale(billow, 1);
      c.rotate(tilt);
      brush(c, jib, ink);
      brush(c, canvas, ink);
      c.restore();
      base(c);
      line(c, 'M-118 -40L-40 89M144 78L22 181', ink, 3.2);
      line(c, 'M-119 -40L-41 89M143 78L21 181', sail, 1.25);
      c.save();
      c.scale(billow, 1);
      c.rotate(tilt);
      jibPrint(c);
      cloth(c);
      c.restore();
      const a = 5 * sin(t * 6) + gust * 18;
      line(c, 'M-27 173L-48 214', ink, 4.4);
      place(c, -48, 214, 1.65 + a * 0.012, 0.76, () => {
        brush(c, 'M0 -12L61 -18L42 -5L59 5L0 9Z', hue[0], ink, 3);
        line(c, 'M4 -4L39 -6', lemon, 5);
      });
      c.restore();
    });
  };
}

export function fleet() {
  const stream = foam(42);
  const boats = [yacht(warm, stream), yacht(cool, stream)];
  const lines = [
    [{}, {}],
    [{}, {}],
  ];
  // Cleats on the inboard sides take two floating lines. Keep their
  // positions in deck coordinates so the ends yaw with each boat.
  function lash(i, x, y, heading, k) {
    const side = i ? -1 : 1,
      a = sin(heading) * k,
      b = cos(heading) * k;
    for (let row = 0; row < 2; row++) {
      const u = (row ? 34 : 25) * side,
        v = row ? 141 : -135;
      const at = lines[row][i];
      at.x = x + u * b - v * a;
      at.y = y + u * a + v * b;
    }
  }
  return {
    race(s, w, h, press, flags) {
      const { c } = s;
      const calm = s.calm,
        t = calm ? 0.31 : s.t;
      const tall = h > w * 0.87 ? 1 : 0;
      const event = t - press.time;
      const hitting = ease(event / 0.28) * (1 - ease(event / 3.5));
      const gust = calm ? press.count % 2 : hitting;
      const sail = min(w / 1300, h / 694);
      // Turn across the current on a portrait sheet. Leave open water
      // around the two strings of letters, even on a short phone.
      const main = tall ? min(w / 892, (h - w * 0.395) / 954, h / 1364) : min(w / 2110, h / 838);
      const ax = (tall ? 0.221 : 0.404) * w;
      const ay = (tall ? 0.337 : 0.051) * h;
      const v = tall ? sin(0.36 * t) * 0.016 + gust * 0.089 : sin(0.36 * t) * 0.008 + 0.008 * gust;
      // The smaller racers are on the far side of the starting line.
      for (let j = 0; j < 5; j++) {
        const d = j % 2 ? 1 : -1;
        const q = (0.034 * t + 0.95 + 0.437 * j + 0.071 * gust) % 1;
        const x = d * w * (q * 1.46 - 0.73);
        // Pass the lower-left and upper-right corners of the letters
        // at the outside of each tack, with the small boats in clear water.
        const reach = cos(TAU * (q - 0.365));
        const y = d * h * (tall ? 0.279 + 0.034 * reach : (d > 0 ? 0.395 : 0.414) + 0.016 * reach);
        boats[(j + 1) % 2](
          c,
          x,
          y,
          d * PI * 0.5 - 0.22 * sin(TAU * (q - 0.365)),
          max(0.044, sail * (tall ? 0.23 : 0.159)),
          d,
          t + j,
          gust,
        );
      }
      const x = ax - w * v;
      const leftY = ay - 0.021 * h * cos(0.46 * t);
      const rightY = -ay + 0.018 * h * sin(0.61 * t);
      const leftAngle = tall ? 1.29 - 0.29 * gust : 0.22 - 0.39 * gust + 0.04 * sin(t);
      const rightAngle = tall ? -1.07 + 0.39 * gust : -0.21 + 0.41 * gust + 0.05 * cos(t);
      if (!tall) {
        lash(0, -x, leftY, leftAngle, main);
        lash(1, x, rightY, rightAngle, main);
        flags(s, w, h, press, lines);
      }
      boats[0](c, -x, leftY, leftAngle, main, -1, t, gust);
      boats[1](c, x, rightY, rightAngle, main, 1, t + 2, gust);
      if (tall) flags(s, w, h, press);
    },
    boat(i, ...args) {
      boats[i % 2](...args);
    },
  };
}
