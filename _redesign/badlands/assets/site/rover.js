/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The three tyres on a side drive a rocker and a two-wheel bogie. The body
   floats on the two rockers. A counter-rotating scout rides the aft rail. */
import {
  sin,
  cos,
  min,
  max,
  PI,
  TAU,
  random,
  mix,
  ease,
  place,
  wash,
  oval,
  line,
  brush,
} from './paintbox.js';
import {
  brass,
  copper,
  night,
  aqua,
  bone,
  butter,
  steel,
  rust,
  box,
  ring,
  bolt,
  lamp,
  drum,
  pipe,
  glass,
  meter,
  stripe,
  beam,
  star,
} from './workshop.js';
import { array } from './array.js';

function tread(c) {
  ring(c, 0, 6, 125, '#351918', night, 5);
  ring(c, 0, 0, 121, wash(c, 0, -122, 0, 121, '#515164', '#453e42', '#1a2331', '#281e25'), night, 6);
  ring(c, 0, 0, 103, '#1e2030', '#6f6c6a', 3);
  // The herringbone cleats are cut as two opposed banks.
  for (let i = 0; i < 27; i++)
    place(c, 0, 0, (TAU * i) / 27, 1, () => {
      brush(c, 'M-11-108L-9-127H-1L3-117L-1-107Z', '#4d5260', night, 2);
      brush(c, 'M-1-127H9L12-111L4-110L2-116Z', '#3e414e', night, 2);
      line(c, 'M-8-125H-4L0-117', '#948d7e', 2.3);
      line(c, 'M-8-101L-3-92L8-94', '#393d4c', 4);
    });
  ring(c, 0, 0, 91, '#682b24', night, 5);
  ring(c, 0, 0, 84, '#192334', '#ec7841', 4);
  for (let i = 0; i < 10; i++)
    place(c, 0, 0, (TAU * i) / 10, 1, () => {
      brush(c, 'M-11-29L-6-75L4-83L17-79L8-67L8-27Z', '#e87334', night, 3.5);
      line(c, 'M-5-38L-2-72L7-80', '#ffbe6d', 3.4);
      ring(c, 0, -67, 5, '#333243', '#f9b671', 1.4);
    });
  ring(c, 0, 0, 46, '#263649', '#191822', 5);
  ring(c, 0, 0, 38, '#d97042', '#fbb765', 4);
  for (let i = 0; i < 6; i++) {
    const a = (TAU * i) / 6;
    ring(c, cos(a) * 29, sin(a) * 29, 5, bone, night, 2);
  }
  ring(c, 0, 0, 20, '#687a81', night, 4);
}
function hull(c) {
  const base = 'M-424 97L-454-68L-420-122H337L448-61L473 44L409 105H-116L-207 129H-368Z';
  brush(c, base, wash(c, 0, -112, 18, 122, '#ffd89c', '#fff0d0', '#d29f78', '#794334'), night, 10);
  brush(c, 'M-434-58H439L467 41L430 73H-437Z', '#ef7031', night, 6);
  box(c, -393, -129, 679, 41, 10, steel(c, 0, -126, 0, -89), night, 5);
  box(c, -369, -117, 593, 18, 5, night);
  for (let j = 0; j < 21; j++) box(c, -360 + 27 * j, -114, 11, 12, 1, j < 8 ? aqua : brass);
  line(c, 'M-408-75H302L387-42', '#fff5cf', 9);
  box(c, -415, -53, 173, 116, 11, rust(c, 0, -53, 0, 58), night, 5);
  box(c, -408, -41, 154, 93, 8, '#242f42', night, 5);
  for (let i = 0; i < 7; i++) {
    box(c, -395, -32 + 11 * i, 127, 5, 1, '#ae7a58');
    box(c, -395, -32 + 11 * i, 127, 2, 1, '#ffd590');
  }
  const cold = steel(c, 0, -53, 0, 71);
  box(c, -215, -57, 330, 123, 6, cold, night, 5);
  box(c, -193, -38, 284, 87, 8, '#152639', night, 4);
  meter(c, -181, -23, 194, 31, 16);
  for (let i = 0; i < 7; i++) box(c, -179 + 29 * i, 21, 23, 11, 1, i < 5 ? '#2e8a94' : '#ac3b26');
  glass(c, 53, 4, 29);
  box(c, 126, -49, 127, 113, 10, cold, night, 5);
  for (let i = 0; i < 4; i++) box(c, 145, -31 + i * 23, 82, 10, 3, i === 0 ? aqua : blueMetal(c), night, 3);
  for (const x of [-405, -239, -204, 103, 137, 246, 414]) for (const y of [-46, 54]) bolt(c, x, y, 5.4, 1.99);
  line(c, 'M-414 76H392L455 28', night, 12);
  box(c, -368, 77, 718, 26, 5, steel(c, 0, 77, 0, 101), night, 4);
  stripe(c, -145, 81, 279, 18);
  box(c, -483, -21, 43, 86, 8, steel(c, -484, 0, -438, 0), night, 4);
  lamp(c, -462, 4, 13, brass);
  lamp(c, -459, 40, 11);
  pipe(c, 'M-421 81C-342 168-154 151-100 88M225 94Q331 161 418 75', 13, copper);
  for (const x of [-291, 218, 286]) {
    line(c, `M${x} 96l15 28`, night, 9);
    line(c, `M${x} 96l15 28`, brass, 5);
  }
  brush(c, 'M289-83L398-114L409-75L463-46L472 3L392 53H270Z', '#d85b22', night, 6);
  for (const x of [294, 403]) bolt(c, x, -69, 7, 0.5);
}
function blueMetal(c) {
  return wash(c, 144, 0, 225, 0, '#587f88', '#264254', '#0f2030');
}
function camera(c) {
  const edge = steel(c, 0, -76, 0, 70);
  box(c, -98, -61, 202, 133, 29, '#a33921', night, 7);
  box(c, -88, -70, 190, 129, 24, edge, night, 5);
  box(c, -62, -54, 148, 96, 22, '#1b3244', night, 4);
  ring(c, 6, -4, 71, steel(c, -45, -72, 36, 62), night, 6);
  ring(c, 6, -4, 59, '#0b1729', '#ec8c31', 5);
  glass(c, 6, -4, 46, aqua);
  for (const x of [-69, 85]) {
    bolt(c, x, -48, 6, 1.1);
    bolt(c, x, 39, 6, 1.8);
  }
  lamp(c, -72, -4, 8, brass);
  pipe(c, 'M-74-70H74', 8, brass);
  box(c, -25, -90, 60, 19, 6, rust(c, 0, -90, 0, -70), night, 4);
}
function underbody(c) {
  box(c, -367, -32, 687, 77, 15, '#303140', night, 5);
  for (let i = 0; i < 17; i++) box(c, -342 + 38 * i, -19, 22, 57, 4, '#111826');
  for (const x of [-262, 64, 275]) {
    box(c, x - 26, -84, 56, 128, 15, steel(c, x - 24, 0, x + 21, 0), night, 6);
    for (let j = 0; j < 5; j++)
      box(c, x - 33, -66 + j * 17, 66, 12, 4, steel(c, x - 30, 0, x + 32, 0), night, 3);
  }
}
function mount(c) {
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    pipe(c, 'M237-120L313-16H378L296-121', 23);
    pipe(c, 'M390-115C439-94 506-35 458 45Q426 100 356 97', 14, brass);
    pipe(c, 'M400-122C440-114 531 14 447 68', 10, '#c14729');
    for (let i = 0; i < 6; i++) {
      const a = i * 0.34 - 0.64;
      line(c, `M${385 + 84 * cos(a)} ${-14 + 108 * sin(a)}l15 2`, night, 5);
    }
    box(c, 281, -38, 48, 66, 5, steel(c, 282, 0, 329, 0), night, 4);
    drum(c, 307, -13, 20, 6);
    c.restore();
  }
  for (const x of [-105, 64]) box(c, x, -130, 38, 123, 5, steel(c, x, 0, x + 40, 0), night, 4.5);
}
function headlamp(c, x, y) {
  ring(c, x, y, 29, night, bone, 5.4);
  ring(c, x, y, 21, '#ffe485', brass, 4);
  ring(c, x, y, 15, bone);
  star(c, x, y, 39, bone);
}

function scoutBody(c) {
  for (const y of [-2, 2]) {
    pipe(c, `M${14 * y} 4L${25 * y} 40L${29 * y} 50`, 6);
    box(c, 25 * y - 16, 43, 34, 10, 4, steel(c, 0, 40, 0, 55), night, 3);
  }
  box(c, -13, -74, 26, 58, 9, steel(c, -15, 0, 13, 0), night, 4);
  for (let j = 0; j < 2; j++) box(c, -22, -65 + j * 23, 44, 18, 5, '#cd632e', night, 4);
  box(c, -66, -24, 121, 56, 14, steel(c, 0, -26, 0, 31), night, 5);
  box(c, -53, -17, 75, 39, 5, rust(c, 0, -19, 0, 24), night, 3);
  for (let j = 0; j < 4; j++) box(c, -42 + j * 14, -10, 6, 26, 1, night);
  glass(c, 47, 3, 26);
  lamp(c, -65, 2, 8, brass);
  pipe(c, 'M-48-22L-74-53', 4);
  lamp(c, -75, -55, 6);
}
function scout(stamp, resolution) {
  const part = stamp(178, 153, resolution, scoutBody);
  return (c, t, speed) => {
    for (let j = 0; j < 2; j++) {
      const y = -57 + j * 24;
      const q = cos(t * (42 + 4 * j) * (j ? 1 : -1));
      if (speed > 0.45) oval(c, 0, y, 144, 14, '#a7f3e693', 0, bone, 2.2);
      place(c, 0, y, 0.034 - 0.058 * j, 0.94, () => {
        const x = 34 + 110 * (1 - speed + max(0.16, Math.abs(q)) * speed);
        box(c, -x, -5, x * 2, 10, 4, night);
        for (const side of [-1, 1]) box(c, side * x - 11, -5, 22, 10, 2, butter, night, 2.3);
      });
    }
    part(c);
    if (speed > 0.35) star(c, -75, -55, 8 + 4 * sin(t * 11), bone);
  };
}
const cx = [-350, -54, 261];
const roll = (x) => 12 * sin(x * 0.0083) + 4 * sin(x * 0.0161);
function roller(tyres, c, x, y, a, distant) {
  place(c, x, y, a, distant ? 0.802 : 1, () => tyres(c));
  if (!distant) {
    ring(c, x, y, 94, null, '#d5a36b', 2.7);
    // An unpainted outer cleat catches the sun at the top of each turn.
    oval(c, x - 33, y - 96, 55, 5.7, '#ffdda668', -0.32);
  }
}
function bogie(c, p, heights, hub, pivot, kingpin) {
  const x = (cx[0] + cx[1]) * 0.5,
    y = (heights[0] + heights[1]) * 0.5 - 112;
  beam(c, cx[0], heights[0], x, y, 45, brass);
  beam(c, cx[1], heights[1], x, y, 41, brass);
  const Y = 130 + p;
  beam(c, x, y, 48, Y, 54, butter);
  beam(c, 48, Y, cx[2], heights[2], 50, brass);
  pivot(c, x, y);
  kingpin(c, 48, Y);
  for (let i = 0; i < 3; i++) hub(c, cx[i], heights[i]);
}
function aerial(c, t, scan) {
  place(c, 393, -36, -0.117 + 0.017 * sin(t * 4.2) + scan * 0.09, 1, () => {
    pipe(c, 'M0 0L0-291', 8);
    pipe(c, 'M0-258L0-432', 5);
    for (let j = 0; j < 3; j++) box(c, -11, -271 - 68 * j, 22, 35, 5, steel(c, -12, 0, 11, 0), night, 2);
    lamp(c, 0, -436, 10, scan > 0.5 ? aqua : brass);
  });
}
function dust(c, dots, t, amount) {
  for (let i = 0; i < dots.length; i++) {
    const { x, y, v, r } = dots[i];
    const q = (t * v + x) % 1;
    const alpha = sin(PI * q);
    c.globalAlpha = (0.11 + 0.27 * y) * alpha;
    oval(
      c,
      -364 - 425 * q,
      356 - q * (60 + y * 65 + amount * 148),
      r * (1 + q * 1.6),
      r * 0.754,
      '#ffbb74',
      -0.31,
    );
  }
  c.globalAlpha = 1;
}
export function rover({ stamp }, k, low) {
  const tyres = stamp(269, 272, k, tread);
  const hub = stamp(59, 59, k, (c) => drum(c, 0, 0, 25, 6, -0.5));
  const pivot = stamp(76, 76, k, (c) => drum(c, 0, 0, 33, 8));
  const kingpin = stamp(86, 86, k, (c) => drum(c, 0, 0, 38, 10));
  const deck = stamp(988, 297, k, hull);
  const support = stamp(1034, 278, k, mount);
  const belly = stamp(812, 174, k, underbody);
  const mast = stamp(227, 188, k, camera);
  const arrayPanel = array(stamp, min(low ? 1.05 : 1.44, k * 1.24));
  const copter = scout(stamp, max(k, 0.76));
  const rand = random(447);
  const particles = Array.from({ length: low ? 10 : 24 }, () => ({
    x: rand(),
    y: rand(),
    v: 0.39 + rand() * 0.56,
    r: 16 + rand() * 24,
  }));
  const heights = [0, 0, 0];
  return function drive(c, t, launch, calm, headroom = 630) {
    const d = 154 * t;
    const acceleration = ease(launch / 0.6) * (1 - ease((launch - 3.42) / 1.58));
    const drift = calm ? 1 : 0;
    const waiting = launch < 0;
    const altitude = waiting ? 0 : calm ? 1 : ease(launch * 0.69) * (1 - ease((launch - 3.91) * 0.59));
    for (let i = 0; i < 3; i++) heights[i] = 264 + roll(cx[i] + d);
    const tilt = (heights[2] - heights[0]) * 0.00134;
    const p = (heights[0] + heights[1] + heights[2] - 792) / 3;
    oval(c, 24, 372, 511, 49, '#692b23a9');
    oval(c, 24, 375, 451, 27, '#301d23bd');
    for (let i = 0; i < 3; i++) {
      oval(c, cx[i] - 21, heights[i] + 119, 138, 18, '#3a1b1fa4');
      oval(c, cx[i] - 13, heights[i] + 120, 79, 13, '#231426dd');
    }
    dust(c, particles, t, 0.63 * acceleration);
    c.save();
    for (let i = 0; i < 3; i++) roller(tyres, c, cx[i] + 94, heights[i] - 40, -0.19 + d / 126, true);
    c.globalAlpha = 0.55;
    box(c, -349, 143, 794, 114, 31, night);
    c.restore();
    belly(c, 17, 149 + p);
    place(c, 0, p, tilt, 1, () => {
      support(c, 0, -18);
      aerial(c, t, altitude);
      deck(c, 0, 49);
      // Stow the hinge a little to make room for take-off above the array.
      const tip = altitude * min(109, max(0, 665 - headroom));
      place(c, -10, -208 + tip * 0.47, -0.049 - 0.012 * sin(t * 1.47) - 0.046 * altitude, 1, () => {
        c.scale(1, 1 - tip * 0.0021);
        arrayPanel(c);
      });
      const face = -0.08 + 0.098 * sin(t * 1.33) + 0.24 * altitude;
      place(c, 356, 38, face, 1, () => {
        mast(c);
        ring(c, 9 + sin(t * 1.5) * 8, -2, 9 + 2 * altitude, aqua);
        if (!waiting && altitude > 0.24) {
          line(c, 'M48-9L194-48', '#84ffff66', 4);
          line(c, 'M48-9L166 32', '#84ffff44', 2.2);
        }
      });
      headlamp(c, 438, 99);
    });
    for (let i = 0; i < 3; i++) roller(tyres, c, cx[i], heights[i], d / 124 + i * 0.54, false);
    bogie(c, p, heights, hub, pivot, kingpin);
    const pitch = calm ? -0.11 : 0.04 + 0.14 * sin(0.91 * t);
    const slide = ease(launch / 1.73);
    const overhead = mix(-284, -240 + sin(1.78 * t) * 90, slide);
    const y = mix(62 + p, -min(618, headroom - 99) + 13 * sin(t * 3.37), altitude);
    const x = altitude ? mix(-311, overhead, altitude) : -311;
    // A short arc takes the drone out to the left before it climbs above the array.
    const arc = calm ? 0 : -74 * sin(PI * altitude);
    place(c, x + arc, y, pitch * altitude, 0.73 + altitude * 0.32, () => {
      copter(c, t, max(drift, acceleration));
    });
  };
}
