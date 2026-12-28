/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Passenger cabin, stabilizers, engines and connecting rods of the mail dirigible.
import { brush, line, place, oval, wash, sin, cos, min, max, ease, TAU } from './paintbox.js';
import {
  navy,
  red,
  gilt,
  brass,
  shade,
  ivory,
  smoke,
  box,
  stud,
  rod,
  metal,
  porthole,
  pennant,
  flare,
  propeller,
  swallow,
  plate,
} from './foundry.js';
import { envelope } from './hull.js';

// Oak, lacquered vermilion, leaded windows and cast brass.
function coach(c) {
  const coachwork = wash(c, 0, -20, 0, 52, '#f59754', red, '#84271d', '#442c24');
  brush(c, 'M-180 -26L118 -26Q187 -26 184 8C176 30 150 53 78 53H-91Q-130 52 -150 24Z', coachwork, navy, 3.8);
  brush(c, 'M-159 1H180L175 12H-154Z', metal(c, 1, 11), navy, 1.4);
  box(c, -134, -37, 274, 38, smoke, navy, 5, 3.4);
  for (let x = -125; x < 130; x += 24) {
    box(c, x, -32, 16, 29, wash(c, 0, -32, 0, 0, navy, '#386075', '#ffd993'), navy, 3);
    line(c, 'M' + x + ' -18l16 0', gilt, 1);
    line(c, 'M' + (x + 11) + ' -29l-9 17', ivory, 0.85);
    box(c, x - 5, -36, 2, 34, gilt);
  }
  brush(c, 'M133 -37Q174 -32 177 -1H132Z', smoke, navy, 2.3);
  line(c, 'M156 -30L157 -2M171 -18L171 0', navy, 3);
  line(c, 'M136 -34Q152 -32 169 -17', ivory, 2.4);
  box(c, -154, -46, 311, 10, metal(c, -46, 10), navy, 4, 2.4);
  box(c, -144, -51, 286, 6, red, navy, 2);
  for (let i = 0; i < 7; i++) porthole(c, -99 + i * 34, 29, 11, i === 4 || i === 5);
  line(c, 'M-127 31Q-119 44 -85 47H88Q135 45 149 33', gilt, 3.5);
  for (let i = -13; i < 14; i++) stud(c, 11 * i, 5, 1.8);
  rod(c, -73, 51, -69, 65, 5);
  rod(c, 53, 51, 47, 66, 5);
  rod(c, -84, 66, 66, 66, 7, true);
  for (let i = -3; i <= 3; i++) {
    const x = i * 19;
    box(c, x - 2, -72, 4, 21, navy);
  }
  rod(c, -62, -71, 62, -71, 4);
  box(c, -55, -62, 110, 11, red, navy);
  for (let i = -2; i <= 2; i++) stud(c, i * 18, -57, 2.5);
}
// Stagger the switched lamps along the carriage. Three passengers
// come close to the glass to wave to the departing porter.
function windows(c, t, dt, rush, calm) {
  const light = calm ? rush : ease(dt * 2.7);
  const glow = calm ? rush : min(rush * 2, 1);
  if (glow < 0.02) return;
  const walk = calm ? 0.8 : ease(dt * 1.8);
  c.save();
  for (let i = 0; i < 11; i++) {
    const x = -125 + i * 24;
    const stage = ease((light * 12 - i) * 0.65) * glow;
    if (!stage) continue;
    c.globalAlpha = stage;
    box(c, x + 1, -31, 14, 27, ivory, '', 2);
    box(c, x + 1, -30, 14, 4, gilt);
    if (i === 2 || i === 7 || i === 9) {
      const y = -9 - 11 * walk;
      const a = calm ? 1 : sin(t * 10 + i);
      const j = x + 6;
      oval(c, j, y, 3.8, 4.7, navy);
      box(c, j - 4.7, y + 4, 9.4, max(0.1, -y - 8), navy, '', 2);
      if (i === 7) box(c, j - 5, y - 3, 11, 1.7, navy, '', 1);
      c.beginPath();
      c.moveTo(j + 4, y + 6);
      c.lineTo(j + 7, y + 3);
      c.lineTo(j + 6 + a * 1.8, y - 3);
      c.lineWidth = 1.7;
      c.strokeStyle = navy;
      c.stroke();
    }
    box(c, x + 1, -18, 14, 1, '#86521794');
  }
  c.restore();
}
// Follow the pitch of each blade with a chalky pair of streaks.
function washback(c, x, y, r, spin, rush) {
  if (rush < 0.05) return;
  c.save();
  c.translate(x, y);
  c.scale(r / 80, r / 80);
  for (let i = 0; i < 7; i++) {
    const u = (spin * 0.118 + i * 0.377) % 1;
    const dy = (i - 3) * 19;
    const p = sin(Math.PI * u);
    c.globalAlpha = 0.8 * rush * p;
    const a = -8 - u * 176;
    const bend = dy * (1 + u * 0.6) + sin(i * 2 + u * 12) * 7;
    c.beginPath();
    c.moveTo(a, bend);
    c.quadraticCurveTo(a - 28, bend + sin(7 * u) * 6, a - 42 - p * 29, bend + 0.12 * dy + sin(i) * 6);
    c.strokeStyle = i % 2 ? ivory : '#fffbed';
    c.lineWidth = i % 3 ? 3.1 : 2;
    c.stroke();
  }
  c.restore();
}
function motor(c) {
  box(c, -59, -8, 31, 16, metal(c, -8, 16, true), navy, 4);
  brush(c, 'M-38 -18Q10 -27 28 -17Q47 -7 48 0Q42 20 12 21L-41 17Z', metal(c, -21, 43), navy, 3);
  for (let i = -4; i <= 3; i++) {
    const x = i * 7;
    box(c, x, -19, 4, 38, metal(c, -20, 39, true), navy, 1, 1.2);
  }
  box(c, 26, -13, 7, 26, red, navy, 3);
  box(c, -45, -19, 8, 38, red, navy, 3);
  oval(c, -55, 0, 7, 11, brass, 0, navy, 1.3);
}
function tail(c) {
  for (const d of [-1, 1]) {
    c.save();
    c.scale(1, d);
    brush(
      c,
      'M42 17L-62 -156Q-67 -171 -52 -171H18Q43 -170 66 -141L154 -34L99 10Z',
      wash(c, -40, -100, 85, -141, '#9d2b20', '#e15330', '#ff9150'),
      navy,
      3.4,
    );
    brush(c, 'M-60 -151L-46 -128H78L62 -148Z', ivory, shade, 1.3);
    box(c, -39, -141, 91, 4, gilt);
    line(c, 'M-20 -168L67 -20M9 -168L103 -45M-46 -128H18', shade, 1.4);
    line(c, 'M-17 -167L70 -20M12 -167L106 -45', gilt, 1.9);
    for (let j = 0; j < 7; j++) stud(c, 13 * j - 49, -162, 1.7);
    oval(c, 3, -101, 15, 15, ivory, 0, navy, 1.7);
    oval(c, 3, -101, 11, 11, smoke, 0, navy, 0.95);
    oval(c, 3, -101, 6, 6, red);
    c.restore();
  }
}
function cables(c, w, h, lift) {
  for (let i = -4; i <= 4; i++) {
    const x = i * w * 0.176;
    const a = lift * (i * 34 + 19),
      y = h * (0.68 - 0.018 * (i * i));
    rod(c, x, y, a, h + lift * 35, 2.7, true);
    line(c, 'M' + x + ' ' + y + 'L' + (a - lift * (i > 0 ? 34 : -34)) + ' ' + (h + lift * 27), shade, 1.55);
    if (i === 4 || i === -4) rod(c, x, y, a, h + lift * 32, 4);
  }
  const left = -0.54 * w;
  rod(c, left - 68 * lift, h - 102 * lift, left - 23 * lift, h + 32 * lift, 10);
  rod(c, left + 71 * lift, h - 76 * lift, left + 22 * lift, h + 30 * lift, 10);
}
function keel(c, w, h, short) {
  const k = short ? 0.78 : 1;
  place(c, -w + 0.014 * w, 0, 0, short ? 0.68 : 1, () => tail(c));
  cables(c, w, h, k);
  place(c, -w * 0.54, h + 29 * k, 0, k, () => motor(c));
  place(c, 20 * k, h + 75 * k, 0, k, () => coach(c));
  place(c, -175 * k, h + 92 * k, 0, k * 0.76, () => motor(c));
  rod(c, w * 0.76, h * 0.56, w * 0.76, h * 0.89, 3.3);
  oval(c, w * 0.76, h * 0.91, 6, 8, red, 0, navy, 2);
  envelope(c, w, h, short);
  // Tailplane, mooring line and front mast.
  place(c, -w, 0, 0, short ? 0.63 : 1, () => {
    brush(
      c,
      'M99 -13L-76 -16L-105 4L71 11L94 4Z',
      wash(c, 0, -15, 0, 11, '#ffe4a5', red, '#852a21'),
      navy,
      2.5,
    );
    line(c, 'M-89 -1L89 1', gilt, 3);
    box(c, -53, -14, 11, 21, ivory, navy);
    place(c, -55, 1, 0, 0.72, () => motor(c));
  });
  for (const d of [-1, 1]) {
    const x = d * w * 0.57,
      y = -h * (d === 1 ? 0.907 : 0.84);
    rod(c, x, y + 8, x, y - 62 * k, 5);
    stud(c, x, y - 61 * k, 4.9);
    box(c, x - 11, y + 3, 22, 6, navy, navy, 2);
  }
}
function rigging(c, w, h, short, t, rush) {
  const k = short ? 0.78 : 1;
  const rope = new Path2D();
  rope.moveTo(-w * 0.57, -h * 0.84 - 42 * k);
  rope.quadraticCurveTo(0, -h * 0.952 - 4, w * 0.57, -h * 0.907 - 43 * k);
  line(c, rope, navy, 1.6);
  for (const d of [-1, 1]) {
    const x = d * w * 0.57,
      y = -h * (d === 1 ? 0.907 : 0.84);
    pennant(c, x, y - 58 * k, (0.073 + 0.074 * rush) * sin(t * 5 + d) - 0.08 * rush, k);
  }
  flare(c, w * 0.76, h * 0.92, 19 + 5 * sin(2.3 * t));
  for (let i = 0; i < 7; i++) {
    const k1 = i / 6,
      x = (i - 3) * w * 0.19;
    const y =
      -((1 - k1) ** 2) * (h * 0.84 + 42 * k) -
      2 * k1 * (1 - k1) * (h * 0.952 + 4) -
      k1 * k1 * (h * 0.907 + 43 * k);
    oval(c, x, y, 3.4, 3.4, gilt, 0, shade, 1.1);
    if (rush > 0.18 || i === 3 || sin(i * 0.63 + t * 3) > 0.7) flare(c, x, y, 14 + 9 * rush);
  }
}
export function airship(short, sharp = 1) {
  const w = short ? 338 : 531,
    h = short ? 176 : 163;
  const bounds = short ? [864, 644] : [1260, 637];
  const tx = short ? 34 : 41,
    ty = short ? -36 : -37;
  const skin = plate(
    ...bounds,
    (c) => {
      c.translate(tx, ty);
      keel(c, w, h, short);
    },
    sharp,
  );
  let started = -10,
    turns = 0,
    previous = 0,
    spin = 0;
  return {
    bounds,
    start(s) {
      started = s.t;
      turns++;
    },
    draw(s) {
      const { c, t, calm } = s;
      const dt = t - started,
        k = short ? 0.78 : 1;
      const rush = calm ? turns % 2 : (0.19 + 0.81 * ease(dt / 0.23)) * (1 - ease(dt / 4.1));
      const tilt = calm ? rush * -0.056 : -0.03 - 0.016 * cos(1.26 * t) - 0.056 * rush;
      const drift = calm ? rush * 24 : sin(0.88 * t) * 7 + ease(dt / 0.35) * rush * 18;
      const y = calm ? -rush * 14 : 7 * cos(t * 1.35) - rush * 13;
      if (!calm) spin += min(t - previous, 0.059) * (4.4 + 18 * rush);
      previous = t;
      const a = calm ? 0.75 + turns * 0.64 : spin;
      place(c, drift, y, tilt, 1, () => {
        if (rush > 0.05) {
          c.save();
          c.translate(tx, ty);
          washback(c, -w * 0.54 - 59 * k, h + 29 * k, 81 * k, a, rush);
          washback(c, -220 * k, h + 92 * k, 55 * k, a + 1.6, rush);
          c.restore();
        }
        skin(c);
        c.translate(tx, ty);
        if (rush > 0.02) place(c, 20 * k, h + 75 * k, 0, k, () => windows(c, t, dt, rush, calm));
        rigging(c, w, h, short, calm ? 1 : t, rush);
        propeller(c, -w - (short ? 60 : 96), 0, -a, short ? 36 : 58, rush > 0.25);
        propeller(c, -w * 0.54 - 59 * k, h + 29 * k, a, 81 * k, rush > 0.25);
        propeller(c, -220 * k, h + 92 * k, -a + 0.15, 58 * k, rush > 0.25);
        if (rush > 0) {
          // Dive under the keel. Out beyond the bow, wheel up into the sun.
          const u = calm ? 0.58 : ease(dt / 3.93);
          const x = -w * 1.16 + w * 2.53 * u;
          const yy = h * (0.42 + 0.81 * sin(u * 3.7)) + 81 * k + 19 * k * sin(Math.PI * u);
          const yaw = 0.47 * cos(u * 3.7) - 0.49 * u;
          c.save();
          c.globalAlpha = calm ? 1 : min(1, 0.3 + u * 9, rush * 4);
          swallow(c, x, yy, yaw, 0.91 + 0.68 * sin(u * TAU * 0.5), t * 1.18);
          if (turns % 2 === 0) {
            swallow(c, x - 71, yy + 23 - 21 * sin(u * 5), yaw * 0.76, 0.91, t * 1.25 + 0.71);
          }
          c.restore();
        }
      });
    },
  };
}

// The little post runner is visible when a tall screen opens up a
// corridor of sky between the passenger cabin and the roofs of the port.
function runner(c) {
  for (const d of [-1, 1]) {
    oval(c, -8 + 25 * d, 48, 11, 12, navy);
    stud(c, -8 + 25 * d, 48, 5);
    line(c, 'M-18 3L' + (-8 + 25 * d) + ' 48L29 6', navy, 4);
  }
  brush(c, 'M-97 -29Q-77 -50 -61 -5Q-34 7 65 -18Q91 -22 88 5Q82 26 24 24L-85 6Z', red, navy, 3.8);
  line(c, 'M-88 -1L82 4', ivory, 5);
  oval(c, -77, -13, 9, 9, ivory);
  oval(c, -77, -13, 5.8, 5.8, smoke);
  box(c, 74, -17, 14, 31, gilt, navy, 2, 3);
  brush(c, 'M-10 -9Q-19 -47 1 -36Q14 -36 13 -9Z', navy, navy, 2.7);
  box(c, 1, -30, 15, 8, ivory, shade, 3);
  line(c, 'M-24 6L-11 -49L33 2L50 -46M31 11L28 -43', navy, 4);
  for (const d of [0, -55]) {
    box(c, -35, d + 4, 108, 12, smoke, navy, 6, 3);
    line(c, 'M-27 ' + (d + 6) + 'h87', ivory, 2.6);
  }
}
let printRunner;
export function biplane({ c, calm, W, t }, y, gap) {
  if (gap < 75 || y < 0) return;
  const k = min(0.57, gap / 300, W / 1050);
  const u = calm ? 0.61 : ((0.545 + t * 0.053) % 1.82) - 0.19;
  const a = (u - 0.55) * 5;
  const yy = y + gap * (0.132 * cos(a) - 0.058);
  const x = u * W;
  place(c, x, yy, -0.12 * sin(a) - 0.086, k, () => {
    line(c, 'M-90 0L-137 3', navy, 2.8);
    pennant(c, -137, -9, 0.091 * sin(t * 4.7), 1.2);
    (printRunner ??= plate(204, 132, runner))(c);
    propeller(c, 94, 0, 12 * t, 50, true);
  });
}
