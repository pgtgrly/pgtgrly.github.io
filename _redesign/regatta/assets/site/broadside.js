/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The racing boat heels, the wheel turns and the signal flags come over the rail.
import { max, sin, cos, ease, place, oval, brush, line, PI } from './paintbox.js';
import {
  print,
  dash,
  knot,
  patch,
  ink,
  dark,
  blue,
  sail,
  wake,
  vermillion,
  scarlet,
  lemon,
  sun,
  gold,
} from './ink.js';
import { sailors } from './sailors.js';
import { signals, mainsail } from './silk.js';

function hull(c) {
  const planks = new Path2D('M-452 119Q-119 158 478 92L374 249Q240 299 -306 299Q-434 273 -452 119Z');
  brush(c, planks, sail, ink, 7.5);
  c.save();
  c.clip(planks);
  brush(c, 'M-463 243L506 186V364H-443Z', vermillion, ink, 5.4);
  brush(c, 'M-462 294L410 220V326H-462Z', scarlet);
  brush(c, 'M-473 162Q-121 211 463 130L472 186Q-86 269 -449 210Z', dark);
  for (const d of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = d * (307 + i * 41),
        y = 183 - x * 0.067;
      oval(c, x, y, 14, 14, sun, 0, ink, 4);
      oval(c, x, y, 9, 9, blue);
      oval(c, x - 4, y - 4, 4, 4, wake);
    }
  }
  c.restore();
  line(c, 'M-457 108Q-110 149 478 83', ink, 19);
  line(c, 'M-457 108Q-110 149 478 83', gold, 12);
  line(c, 'M-457 105Q-110 146 478 80', lemon, 4.6);
  for (const d of [-1, 1]) patch(c, d * 385 - 26, 106 - d * 14, 50, 12, 5, ink);
  for (let d = -1; d <= 1; d += 2) knot(c, d * 310, 153, 10, sun);
}
function fore(c) {
  // Mast and lookout lines.
  line(c, 'M-445 134L-175 -368L463 79M-126 132L-177 -354', ink, 5.7);
  line(c, 'M-445 134L-175 -368L463 79', lemon, 2.3);
  line(c, 'M-174 -367L-174 132', ink, 22);
  line(c, 'M-174 -367L-174 132', gold, 13);
  line(c, 'M-177 -363L-177 123', lemon, 4.5);
  const shape = new Path2D('M-198 -292Q-266 -257 -405 78L-207 65Z');
  brush(c, shape, sail, ink, 4.6);
  c.save();
  c.clip(shape);
  for (let i = 0; i < 4; i++) {
    dash(c, -358, -116 + i * 58, -168, -43 + i * 58, i % 2 ? blue : vermillion, 27);
  }
  c.setLineDash([6, 6]);
  line(c, 'M-391 68Q-252 -256 -206 -272L-215 63Z', ink, 2.2);
  c.restore();
  patch(c, -164, 77, 513, 96, 16, scarlet, ink, 5);
  patch(c, -119, 20, 138, 72, 10, sun, ink, 6);
  for (let j = 0; j < 3; j++) patch(c, 36 + j * 54, 46, 42, 43, 7, vermillion, ink, 3.8);
}
function mascot(c, t) {
  // The guest of the spelling app has a berth on the mast.
  place(c, -218, -285, 0.097 * cos(t * 3.6), 0.84, () => {
    for (const d of [-1, 1]) {
      oval(c, 36 * d, 3, 10, 22, ink, d * (0.55 + 0.38 * cos(3 * t)));
      oval(c, d * 20, 43, 15, 9, gold, d * 0.18, ink, 3.6);
    }
    oval(c, 0, 0, 40, 47, ink);
    oval(c, 0, 8, 32, 35, sail);
    for (const d of [-1, 1]) {
      oval(c, d * 15, -8, 15, 24, sail);
      oval(c, d * 14, -14, 4.2, 7, ink);
    }
    brush(c, 'M-15 -1L0 9L16 -2L0 -8Z', sun, ink, 2);
    patch(c, -31, 14, 62, 12, 4, vermillion, ink, 2.7);
    brush(c, 'M-37 -35Q-23 -76 24 -46L33 -37Z', blue, ink, 4);
  });
}
function curl(c, t, y, intensity, span) {
  const p = new Path2D();
  const step = span > 1380 ? 18 : 13;
  for (let x = -span; x <= span; x += step) {
    const a = x * 0.019 + t * 2.82;
    const foam = 1 / (1 + Math.max(0, (Math.abs(x) - 510) * 0.014));
    p.lineTo(
      x,
      y +
        foam * (15 * sin(a) + 7 * sin(a * 2.2) + 7 * cos(0.037 * x + 4 * t)) +
        (1 - foam) * 6 * sin(a * 0.42),
    );
  }
  line(c, p, '#14bcbce0', 34);
  line(c, p, '#54dfd4', 26);
  line(c, p, wake, 12);
  line(c, p, sail, 3.4);
  for (let i = 0; i < 19; i++) {
    const a = (t * 1.19 + i * 0.731) % 1;
    const x = (i % 2 ? 1 : -1) * (347 + 154 * a + 37 * cos(i * 3));
    const h = 86 + intensity * 84;
    const z = y - 15 - h * (0.62 + 0.36 * cos(i * 4.54)) * sin(a * PI);
    oval(c, x, z, (1 - a) * 6 + 1, (1 - a) * 13 + 2, sail, x < 0 ? -a : a);
  }
}
export function broadside() {
  const rail = print(991, 260, hull, 1.2, 190);
  const mast = print(952, 566, fore, 1.12, -98);
  const mates = sailors();
  const railFlags = signals();
  const silk = mainsail();
  let turns = 0,
    previous = 0,
    hoisted = 0,
    last = -20,
    switched = -20,
    direction = 1;
  function moving(from, age) {
    const target = turns % 2;
    return from + (target - from) * ease(age);
  }
  return {
    tack(s) {
      const age = s.t - last;
      previous = s.calm ? turns % 2 : moving(previous, age / 0.62);
      hoisted = s.calm ? turns % 2 : moving(hoisted, age / 0.92);
      turns++;
      last = s.t;
    },
    change(s, d) {
      turns = 0;
      previous = hoisted = 0;
      last = -20;
      switched = s.t;
      direction = d;
    },
    draw(s, width) {
      const { c, app, calm } = s;
      const t = calm ? 0.21 : s.t;
      const hit = s.t - last,
        delta = s.t - switched;
      const across = turns % 2;
      const setting = calm ? across : moving(previous, hit / 0.62);
      const flags = calm ? across : moving(hoisted, hit / 0.92);
      const gust = calm ? 0 : direction * Math.exp(-delta * 3.34) * cos(12 * delta);
      const press = calm ? across : max(1 - ease(hit / 1.38), 1 - ease(delta / 0.82));
      const sway = 0.036 * sin(1.37 * t) - 0.085 * setting + 0.048 * gust;
      const roll = 11 * cos(t * 1.68) - 15 * press;
      const wakeHeight = 287 + roll;
      const yaw = setting + 0.056 * cos(1.33 * t) + gust * 0.4;
      const span = Math.max(612, width * 0.54 + 46);
      curl(c, t * 1.18, wakeHeight - 34, press, span);
      place(c, 0, 22 + roll, sway, 1, () => {
        mast(c);
        silk(c, app, t, setting, gust);
        if (app?.guest === 'fizz') mascot(c, t);
        mates(c, t, yaw, press);
        rail(c);
        railFlags(c, app, t, flags);
      });
      curl(c, t, wakeHeight + 27, press, span);
      for (let j = 0; j < 38; j++) {
        const x = sin(j * 2.19) * 490;
        const y = wakeHeight + 54 + 18 * cos(j * 11 + t * 1.55);
        oval(c, x, y, 24 + 21 * cos(j + t * 2.6), 2 + (j % 3), j % 3 ? wake : sail, 0.06 * sin(t + j));
      }
    },
  };
}
