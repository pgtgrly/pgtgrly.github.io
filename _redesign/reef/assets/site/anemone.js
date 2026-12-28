/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A bubble-tip anemone shelters a pair of orange clownfish. Their shelter
// bows in the current first, then again in the wake of a retreat.
import { bloom, wash, sin, cos, place, clip, oval, random, mix, ease } from './paintbox.js';
import { bubbles, pulse, tile } from './tide.js';
import { bank } from './shelf.js';
import { seaFan, plates, colony } from './staghorn.js';
import { swim } from './fish.js';

const colours = [
  ['#4f175f', '#9e2b89', '#f45488', '#ffa69a', '#ffea91'],
  ['#301a64', '#593199', '#9454dc', '#cf8cde', '#fff5cc'],
  ['#004267', '#055d84', '#18999f', '#36ceb4', '#f6ff9c'],
];
function tip(p) {
  return tile(
    -24,
    -49,
    48,
    76,
    (c) => {
      const shade = bloom(c, -6, -13, 34, p[4], p[3], p[2], p[1], p[0]);
      oval(c, 0, 0, 18, 24, shade, 0, p[1], 0.7);
      oval(c, 3, -19, 6, 10, wash(c, -3, -17, 10, -23, p[2], p[4], p[3]), 0.36);
      oval(c, -7, -12, 5.1, 2.28, '#fff6c7bd', -0.78);
      oval(c, 4, -24, 1.87, 2.58, '#fffebc');
    },
    1.5,
  );
}
const bulbs = colours.map(tip);
function stems(seed, count, depth) {
  const r = random(seed);
  const list = Array.from({ length: count }, (_, i) => {
    const x = r() * 2 - 1;
    const warm = depth === 0 ? 1 : depth === 1 ? 0 : 2;
    return {
      origin: x * 235,
      turn: x * (86 + depth * 16) + r() * 42 - 21,
      height: (133 + 146 * r()) * (1 - depth * 0.206) * (1 - 0.21 * x * x),
      base: 49 + r() * 91 + 64 * depth,
      width: 15 + r() * 18,
      phase: i * 2.44 + seed,
      tone: r() > 0.82 ? (warm + 1) % 3 : warm,
    };
  });
  return (c, t, wake) => {
    for (const f of list) {
      const p = colours[f.tone],
        k = f.width;
      const wave = sin(t * 1.53 - f.origin * 0.01) + 0.51 * cos(t * 2 + f.phase);
      const bend = wave * 34 + wake * 32 * sin(f.phase);
      const fx = f.origin + f.turn + bend,
        fy = f.base - f.height - wave * 8 + wake * 11;
      const dx = f.origin + f.turn * 0.68 - bend * 1.21,
        dy = f.base - f.height * 0.36;
      const ax = fx - 0.13 * f.turn + bend * 0.96,
        ay = fy + f.height * 0.24;
      c.beginPath();
      c.moveTo(f.origin, f.base);
      c.bezierCurveTo(dx, dy, ax, ay, fx, fy);
      c.lineWidth = k + 3;
      c.strokeStyle = p[0];
      c.stroke();
      c.lineWidth = k;
      c.strokeStyle = p[1];
      c.stroke();
      c.beginPath();
      c.moveTo(f.origin - 0.17 * k, f.base);
      c.bezierCurveTo(dx - 0.17 * k, dy, ax - 0.17 * k, ay, fx - 0.17 * k, fy);
      c.lineWidth = 0.51 * k;
      c.strokeStyle = p[2];
      c.stroke();
      c.lineWidth = 0.119 * k;
      c.strokeStyle = p[3];
      c.stroke();
      place(c, fx, fy, Math.atan2(fx - ax, ay - fy) * 0.74, k * 0.047, () => bulbs[f.tone](c));
    }
  };
}
const corals = [seaFan(688, 'rose'), colony(877, 'aqua'), colony(734, 'butter'), plates(248, 'rose')];
const shelter = tile(
  -487,
  -268,
  972,
  574,
  (c) => {
    place(c, 274, -21, 0.21, 1.21, () => corals[0](c));
    corals[0].free();
    place(c, -311, 4, -0.53, 1.23, () => corals[1](c));
    place(c, 298, 67, 0.66, 1.28, () => corals[2](c));
    oval(c, 0, 108, 301, 186, wash(c, 0, -68, -42, 335, '#2a2060', '#522865', '#163659', '#074467'));
    for (let i = -2; i <= 2; i++) {
      place(c, 143 * i, 197 - 19 * i * i, 0.12 * i, 0.94, () => corals[3](c));
    }
  },
  1.09,
);
function friends(c, t, hide, dart) {
  const wave = sin(t * 0.71),
    bob = sin(t * 1.46);
  const x = mix(-151 + wave * 43, -53, hide);
  const y = mix(-108 + 26 * bob, 103, hide);
  place(c, x, y, 0.15 * bob - 0.39 * dart, 1.29 - 0.27 * hide, () => {
    c.scale(-1, 1);
    swim(c, t + dart * 0.28, 'clown', 0.78 + dart * 0.34);
  });
  const f = cos(t * 0.97);
  place(
    c,
    mix(161 + f * 33, 121, hide),
    mix(-14 + 13 * sin(t * 1.7), 143, hide),
    -0.11 * f + 0.34 * dart,
    0.82 - hide * 0.19,
    () => swim(c, t + 0.78, 'clown', 0.91 + dart * 0.18),
  );
}
export function shelterFish() {
  const rear = stems(742, 29, 0),
    heart = stems(138, 31, 1),
    front = stems(515, 26, 2);
  let start = -4,
    from = 0,
    quiet = false;
  function sheltering(s) {
    const age = s.t - start;
    return s.calm ? (quiet ? 0.82 : 0) : mix(from, 1, ease(age / 0.41)) * (1 - ease((age - 0.96) / 1.31));
  }
  return {
    pieces: [shelter],
    tap(s) {
      from = sheltering(s);
      start = s.t;
      quiet = !quiet;
    },
    draw(s) {
      const { c, t } = s;
      const age = t - start;
      const hide = sheltering(s);
      const dart = s.calm ? 0 : pulse(age / 0.55) - pulse((age - 0.91) / 0.95) * 0.51;
      const washBack = s.calm
        ? 0
        : sin((age - 0.37) * 10) * clip(1 - (age - 0.38) / 1.13) * ease((age - 0.14) / 0.3);
      bank(c, 227);
      shelter(c);
      rear(c, t, washBack * 0.63);
      const swimBy = sin(t * 0.69);
      place(c, 212 + swimBy * 37 + hide * 35, -169 + 16 * cos(t * 1.2) - hide * 31, 0.13 * swimBy, 0.95, () =>
        swim(c, t + 0.6, 'angel'),
      );
      // Slip behind the inner ring of tentacles without a jump in depth.
      const behind = ease((hide - 0.58) / 0.29);
      if (behind > 0) friends(c, t, hide, dart);
      heart(c, t, washBack);
      if (behind < 1) {
        c.save();
        c.globalAlpha *= 1 - behind;
        friends(c, t, hide, dart);
        c.restore();
      }
      front(c, t, washBack * 0.69);
      oval(c, 0, 264, 304, 47, wash(c, 0, 218, 0, 305, '#104575', '#1b3256', '#11224b'));
      oval(c, 0, 294, 212, 48, wash(c, 0, 238, 0, 342, '#024069', '#083459', '#253451'));
      place(c, -112, 304, -0.13, 0.71, () => corals[3](c));
      place(c, 27, 319, 0.03, 0.78, () => corals[2](c));
      place(c, 227, 293, 0.18, 0.87, () => corals[3](c));
      place(c, -229, 259, -0.12, 0.63, () => corals[2](c));
      place(c, 124, 284, 0.27, 0.71, () => corals[1](c));
      bubbles(c, 348, -64, t, 5, 242);
      bubbles(c, -267, 108, t + 0.81, 9, 371);
    },
  };
}
