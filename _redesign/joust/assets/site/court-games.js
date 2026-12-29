/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Tilting at the ring. Attach the gold loop to the moving lance the instant
// the point passes through it. It slides back along the wood into the guard.
import { place, sin, cos, PI, TAU, ease, mix, oval, brush, line } from './paintbox.js';
import { ink, claret, ruby, pearl, bronze, gold, gilt, rosette } from './court.js';
import { knight } from './knight.js';

export function glitter(c, t, x, y, scale = 1) {
  if (t < 0 || t > 1.08) return;
  const progress = ease(t * 0.99);
  for (let i = 0; i < 19; i++) {
    const a = (i * TAU) / 19;
    const r = (22 + progress * (66 + ((i * 41) % 89))) * scale;
    place(c, x + cos(a) * r, y + sin(a) * r + t * t * 52 * scale, a + 3.7 * t, (1 - progress) * scale, () => {
      brush(c, 'M0-16L3-3L10 0L3 3L0 16L-3 3L-10 0L-3-3Z', i % 3 ? gold : pearl, bronze, 1.2);
    });
  }
}
function mast(c, t, hit) {
  const bend = sin(t * 3) * 2 + sin(hit * 2.2) * 9;
  place(c, 286, 225, 0.009 * sin(t * 3), 1, () => {
    brush(c, 'M-5 4L-4-442H4L7 4Z', gilt(c, -445, 0), ink, 3);
    brush(c, 'M-82-423L11-428L10-413L-82-414Z', gold, ink, 3);
    rosette(c, 0, -422, 20, ruby);
    brush(c, 'M-12-452L0-484L12-452L0-436Z', gold, ink, 3);
    place(c, -88, -420, 0.03 * sin(t * 2) - 0.063 * hit, 1, () => {
      brush(c, 'M-17-7H18L14 76L0 62L-15 76Z', claret, ink, 4);
      line(c, 'M-12 1H12M0 9V61', gold, 3);
      rosette(c, 0, 12, 15);
    });
    // A spring releases the loop as the rider passes under the pole.
    const reach = 1 - hit;
    const y = -370 + 58 * reach;
    c.beginPath();
    c.moveTo(-96, -370);
    c.lineTo(-86, -370);
    c.lineTo(-86 + bend, y);
    c.lineTo(-94 + bend, y);
    c.closePath();
    c.fillStyle = gold;
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 2;
    c.stroke();
  });
}
export function champion(c, t, age, turn) {
  const lift = ease(age * 2.24) * (1 - ease((age - 1.15) * 1.45));
  const open = ease((age - 0.407) * 2.95) * (1 - ease((age - 1.52) * 2.3));
  const phase = t * 4.1 + turn * 10 + 10 * ease(age * 0.555);
  const pace = 0.22 + lift * 0.74;
  const x = -78 + lift * 65,
    y = 218;
  const drop = 0.075 + 0.877 * lift;
  mast(c, t, open);
  // A shallow wake of dust merges under the rear hooves.
  for (let i = 0; i < 25; i++) {
    const u = (i * 0.73 + t * 0.975 + lift * 0.23) % 1;
    const strength = 1 - u;
    const w = (4 + (i % 5) * 2 + 11 * lift) * strength;
    oval(
      c,
      x - 93 - u * 153,
      y - u * u * (14 + ((i * 13) % 41)) - (i % 8),
      w,
      w * 0.7,
      i % 3 ? '#ffa659a2' : '#ffe99f91',
    );
  }
  knight(c, x, y, 1.094, t, phase, pace, drop);
  const tilt = -0.61 + 0.716 * drop;
  const along = 184 - 113 * ease((age - 0.41) * 1.42);
  const rise = -0.034 - pace * (4 + 7 * sin(phase + 1.1) ** 2) + 2.3 * cos(t * 2.5);
  const ringX = mix(196 + sin(t * 3) * 2, x + 1.094 * (14 + along * cos(tilt)), open);
  const ringY = mix(-51, y + 1.094 * (-250 + rise + along * sin(tilt)), open);
  const shrink = 1 - ease((age - 1.17) * 5) + ease((age - 1.94) * 4);
  if (shrink > 0.015)
    place(c, ringX, ringY, 0.11 * sin(t * 3) + open * PI, shrink, () => {
      oval(c, 0, 0, 15, 35, null, 0, ink, 12);
      oval(c, 0, 0, 15, 35, null, 0, gilt(c, -31, 31), 8);
      line(c, 'M-13 0Q-16-25-2-35', pearl, 4);
    });
  glitter(c, age - 0.457, 196, -51, 0.76);
}
