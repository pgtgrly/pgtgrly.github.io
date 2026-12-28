/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The speaking trumpet pitches up when the captain pulls his lever.
import { brush, line, place, oval, wash, bloom, sin, cos, ease, clip, TAU } from './paintbox.js';
import {
  ivory,
  brass,
  gilt,
  red,
  navy,
  shade,
  smoke,
  metal,
  box,
  stud,
  rod,
  mount,
  porthole,
  flare,
  wheel,
  propeller,
  pennant,
  swallow,
} from './foundry.js';

function car(c) {
  // Roof ribs follow the curvature of the promenade.
  const varnish = wash(c, 0, -242, 0, -138, '#ffd386', '#e46736', red, '#732f25');
  brush(c, 'M-357 -154Q-361 -221 -274 -228L-103 -247Q-38 -250 59 -146L46 -134L-357 -138Z', varnish, navy, 5);
  for (let i = 0; i < 7; i++) {
    const x = -102 - i * 30;
    const top = -246 + i * 3;
    line(c, 'M' + x + ' ' + top + 'q-37 17 -38 ' + (-top - 152), shade, 6);
    line(c, 'M' + (x + 3) + ' ' + top + 'q-37 17 -38 ' + (-top - 152), brass, 2.4);
  }
  line(c, 'M-298 -215L-91 -239', ivory, 4);
  rod(c, -360, -148, 61, -143, 19);
  rod(c, -359, -123, 47, -120, 14, true);
  for (let i = 0; i < 3; i++) {
    const x = -335 + i * 125;
    brush(
      c,
      'M' + x + ' -112h118v177h-119Z',
      wash(c, x, -112, x + 27, 64, '#193044', '#25506a', '#72a9ab', '#b4d9c8'),
      navy,
      5,
    );
    brush(c, 'M' + (x + 43) + ' -108h20l-60 120v-42ZM' + (x + 68) + ' -108h7l-68 166h-7Z', '#d2fff64c');
  }
  for (const x of [-339, -217, 36]) {
    rod(c, x, -125, x, 89, 14);
    rod(c, x - 10, -108, x + 13, -108, 16, true);
    rod(c, x - 10, 35, x + 13, 35, 14, true);
  }
  // Shell and bow plating.
  const hull =
    'M-378 48L-196 28H137L299 14C342 34 269 175 154 215C64 245 -184 233 -277 199Q-364 160 -378 48Z';
  brush(c, hull, wash(c, 0, 27, 0, 236, '#ffdf87', '#f8a83a', '#d1602a', '#9f3824', '#632820'), navy, 6);
  c.save();
  c.clip(new Path2D(hull));
  for (let x = -479; x <= 342; x += 52) {
    line(c, 'M' + x + ' 35l68 196', '#91432499', 6);
    line(c, 'M' + (x + 6) + ' 35l68 196', '#fff49e63', 3);
  }
  brush(c, 'M-390 46Q-21 142 335 25V76Q103 197 -400 107Z', red, navy, 4);
  line(c, 'M-390 68Q-11 158 335 54', ivory, 11);
  for (let cove = 0; cove < 4; cove++) porthole(c, cove * 91 - 243, 137 + 12 * sin(cove), 32, cove === 2);
  c.restore();
  for (let i = 0; i < 15; i++) stud(c, -290 + i * 32, 186 + 24 * sin(0.218 * i), 5.8);
  rod(c, -375, 47, 165, 39, 17);
  rod(c, 165, 39, 306, 17, 17);
  rod(c, 126, 18, 129, -55, 11);
  rod(c, 247, 19, 247, -55, 11);
  rod(c, 116, -57, 254, -57, 13, true);
  // Machinery between the propeller and the stern.
  rod(c, -436, 25, -340, 64, 22, true);
  rod(c, -430, 3, -336, 3, 19);
  box(c, -402, -23, 75, 84, metal(c, -23, 84, true), navy, 21, 4);
  for (let i = 0; i < 5; i++) box(c, -410 + 12 * i, -22, 7, 74, metal(c, -16, 73), navy, 6);
  rod(c, -345, -61, -385, -98, 7, true);
  rod(c, -386, -94, -386, -220, 7, true);
  stud(c, -386, -220, 10);
  for (let i = 0; i < 3; i++) stud(c, 112 + 42 * i, 205 - 11 * i, 7);
}
function ballast(c) {
  c.translate(0, -42);
  rod(c, 0, -12, 0, 37, 9);
  brush(
    c,
    'M-10 32Q-44 104 -1 108Q42 103 11 32L18 18H-15Z',
    wash(c, -27, 42, 28, 42, '#774130', '#efbd78', '#df9e54', '#8e4327'),
    navy,
    4,
  );
  box(c, -17, 31, 34, 11, metal(c, 31, 11), navy, 4);
  line(c, 'M0 44V99M-18 71H19M-11 45Q-20 69 -16 86', shade, 2.4);
  line(c, 'M9 45Q16 65 16 80', ivory, 1.7);
  stud(c, 0, -12, 7);
}
// Swing from the knot, with each sack hanging a little out of step.
function sway(c, sack, t, k, age, still) {
  for (let i = 0; i < 3; i++) {
    const swing = still ? k * 0.27 : 0.099 * sin(1.89 * t + i * 0.44) + k * 0.29 * cos(5.93 * age - i * 0.31);
    place(c, 112 + 42 * i, 205 - 11 * i, -0.14 * i + swing, 0.86, () => {
      c.translate(0, 54);
      sack(c);
    });
  }
}
function pilot(c) {
  const brown = '#8b4a2a';
  brush(c, 'M-73 91Q-48 14 0 29Q61 18 68 96Z', navy, navy, 4);
  brush(c, 'M-17 33L4 84L30 32Z', ivory, navy, 3);
  brush(c, 'M-27 27L-6 48L-52 79L-37 42Z', smoke, navy, 2);
  for (let i = 0; i < 4; i++) stud(c, -16 + i * 15, 76, 4.4);
  brush(
    c,
    'M-40 -31Q36 -78 48 -15L68 3L51 12Q43 45 13 43Q-30 42 -40 -21Z',
    wash(c, -39, -33, 39, 31, '#92542b', '#dfa366', '#edb376'),
    navy,
    4,
  );
  oval(c, -33, -7, 15, 18, brass, 0, navy, 3);
  oval(c, 33, -12, 4.5, 7.5, navy);
  line(c, 'M19 -23q15 -6 20 0', brown, 5);
  // A beard and curled moustache.
  brush(c, 'M-42 -5Q-15 19 35 16L57 19Q34 60 3 50L12 45Q-14 46 -32 18Z', ivory, navy, 3);
  brush(c, 'M42 6Q72 18 77 3Q83 24 46 20Q4 38 -5 5Q8 17 31 7Z', ivory, navy, 3);
  line(c, 'M-2 33l7 6m12 -9l6 6m5 -9l5 3', shade, 2);
  brush(
    c,
    'M-50 -14Q-87 -65 -30 -77Q12 -91 54 -65Q70 -55 50 -36Q31 -34 -50 -14Z',
    wash(c, -41, -81, -20, -14, '#fffcdc', ivory, '#dfbc76'),
    navy,
    4,
  );
  brush(c, 'M-57 -39Q2 -53 50 -46V-37L81 -30Q49 -19 15 -28L-51 -14Z', navy, navy, 4);
  line(c, 'M-52 -25Q-25 -36 40 -38', gilt, 4);
  oval(c, 8, -46, 14, 13, gilt, 0, navy, 3);
  line(c, 'M8 -54V-39M0 -45Q8 -35 16 -45M4 -51H12', navy, 2.4);
}
// The mariner pulls the throttle. Solve the elbow against a fixed
// shoulder and a moving grip so his hand stays on the lever.
function reach(c, pull) {
  const x = -186 + 11 * pull;
  const y = -52 + 49 * pull;
  const dx = x + 122,
    dy = y + 9;
  const span = Math.hypot(dx, dy);
  const d = 0.5 * span;
  const drop = Math.sqrt(Math.max(0, 44 * 44 - d * d));
  const mx = -122 + (dx * d + dy * drop) / span;
  const my = -9 + (dy * d - dx * drop) / span;
  rod(c, -189, 32, x, y, 12);
  rod(c, -203, 26, -173, 26, 17);
  for (const [ink, lineWidth] of [
    [navy, 36],
    ['#244668', 27],
  ]) {
    c.beginPath();
    c.moveTo(-122, -9);
    c.lineTo(mx, my);
    c.lineTo(x, y);
    c.strokeStyle = ink;
    c.lineWidth = lineWidth;
    c.stroke();
  }
  stud(c, mx, my, 5);
  place(c, x, y, Math.atan2(my - y, mx - x), 1, () => {
    box(c, 13, -16, 9, 32, gilt, navy, 2, 2);
    box(c, 25, -14, 3, 28, ivory);
    oval(c, -2, 3, 18, 21, '#ffc57c', 0, navy, 3);
  });
  oval(c, x, y - 7, 16, 16, red, 0, navy, 3.2);
  place(c, x, y - 7, 0, 1, () => line(c, 'M-10 -4Q-4 -16 6 -8', ivory, 3.5));
}
function trumpet(c) {
  c.translate(-200, 0);
  // Exponential flare, a broad reflected sky and three brazed seams.
  const curve = 'M0 -22C216 -23 256 -65 364 -174L364 174C256 65 216 23 0 22Z';
  brush(c, curve, metal(c, -116, 229), navy, 6);
  brush(c, 'M18 -18C214 -11 295 -91 366 -136L366 -79C246 -35 174 -5 12 -8Z', '#fff9b689');
  line(c, 'M121 10C232 14 292 19 364 46', shade, 5);
  line(c, 'M121 16C232 19 292 34 364 55', brass, 4);
  line(c, 'M142 -20Q254 -31 353 -111', ivory, 4);
  for (let i = 0; i < 3; i++) {
    const x = 28 + i * 55;
    const h = 26 + i * 2.4;
    box(c, x, -h, 19, 2 * h, metal(c, -h, 2 * h, true), navy, 4, 4);
  }
  const body = wash(c, 364, -175, 364, 174, ivory, '#fabb41', '#ff8d28', shade, '#e7aa48');
  oval(c, 364, 0, 78, 176, body, 0, navy, 5);
  oval(c, 364, 0, 71, 167, body, 0, shade, 2);
  oval(c, 364, 0, 64, 157, bloom(c, 336, 3, 136, navy, '#462d30', '#993e23', '#e5963c'), 0, navy, 5);
  line(c, 'M403 -124Q451 -9 411 103', ivory, 5);
  line(c, 'M306 -16Q308 -90 337 -131', brass, 4);
  for (let i = 0; i < 19; i++) {
    const a = (i * TAU) / 19;
    stud(c, 364 + 69 * cos(a), 165 * sin(a), 3.5);
  }
}
export function wheelhouse() {
  const cabin = mount(963, 663, car, 1.17);
  const horn = mount(514, 365, trumpet, 1.24);
  const man = mount(190, 213, pilot, 1.2);
  const sack = mount(78, 161, ballast, 1.12);
  let call = -99,
    on = false;
  return {
    toot(s) {
      call = s.t;
      on = !on;
    },
    draw({ c, t, calm }) {
      const dt = t - call;
      const k = calm ? +on : (1 - ease((dt - 0.91) / 1.26)) * ease(dt / 0.15);
      const a = -0.51 - 0.101 * k + 0.015 * sin(1.17 * t) + 0.01 * k * sin(64 * t);
      cabin(c);
      sway(c, sack, t, k, dt, calm);
      pennant(c, -386, -216, 0.055 * cos(t * 4) - 0.26, 0.99);
      propeller(c, -435, 4, 4.55 * t + dt * 0.18, 131, !calm);
      place(c, -94, -55, -0.06 + 0.12 * k, 1.05, () => man(c));
      reach(c, k);
      wheel(c, -281, 29, 48, -0.81 * k + 0.023 * t);
      // Flexible hose and gimbal.
      const hose = 'M-30 -26C52 -18 -146 141 -2 155C80 169 39 81 59 49';
      line(c, hose, navy, 30);
      line(c, hose, shade, 24);
      c.setLineDash([3.5, 10]);
      line(c, hose, brass, 25);
      c.setLineDash([]);
      line(c, hose, '#fff8c87e', 6);
      place(c, 57, 47, a, 1, () => {
        c.translate(-12 * k, 0);
        // The trumpet rests on a rotating brass pivot.
        place(c, 200, 0, 0, 1, () => horn(c));
        const waves = calm ? 3 * on : dt < 2.43 ? 4 : 0;
        for (let i = 0; i < waves; i++) {
          const beam = calm ? 0.17 + i * 0.23 : clip((dt - i * 0.19) / 1.24);
          if (beam <= 0 || beam >= 1) continue;
          c.save();
          c.globalAlpha *= 1 - beam * beam;
          place(c, 436 + beam * 89, 0, 0, 0.87 + 0.38 * beam, () => {
            line(c, 'M-23 -146Q38 -26 -2 127', navy, 13);
            line(c, 'M-23 -146Q38 -26 -2 127', ivory, 7.5);
          });
          c.restore();
        }
      });
      wheel(c, 56, 51, 75, a, 9);
      porthole(c, 56, 51, 32, true);
      flare(c, 56, 51, 43 + 64 * k);
      if (on || !calm) {
        for (let i = 0; i < 2; i++) {
          const u = calm ? i * 0.47 + 0.14 : (0.061 * t + i * 0.43 + 0.074) % 1;
          const lift = calm ? k : k * (0.64 + 0.36 * sin(t * 7.3 - i * 0.83));
          const yaw = -0.08 - 0.23 * lift;
          c.save();
          c.globalAlpha *= ease(u / 0.07) * ease((1 - u) / 0.06);
          swallow(
            c,
            -380 + 650 * u + 32 * lift,
            -289 + 17 * sin(u * 8 + 2 * i) - 42 * lift,
            yaw,
            0.76,
            t + i * 2,
          );
          c.restore();
        }
      }
    },
  };
}
