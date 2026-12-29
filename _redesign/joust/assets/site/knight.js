/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A horse is built about its saddle. The fore knee and the hock fold on
// opposite sides of the line to the hoof. Paired feet move diagonally at
// the trot. The back is raised by the push from the two standing feet.
import { PI, TAU, place, oval, sin, cos, hypot, brush, line, mix, min, max, wash } from './paintbox.js';
import {
  cobalt,
  blue,
  pearl,
  vellum,
  ink,
  claret,
  ruby,
  bronze,
  steel,
  night,
  gold,
  iron,
  gilt,
  fleur,
} from './court.js';

function segment(c, x, y, bx, by, r, h, col) {
  const a = Math.atan2(by - y, bx - x);
  const d = hypot(bx - x, by - y);
  place(c, x, y, a, 1, () => {
    // The segment length varies continuously. Draw directly onto the
    // current path instead of retaining two short-lived paths for each joint.
    c.beginPath();
    c.moveTo(0, -r);
    c.bezierCurveTo(d * 0.44, -r * 1.14, d * 0.53, -h, d, -h);
    c.arc(d, 0, h, -PI * 0.5, PI * 0.5);
    c.bezierCurveTo(d * 0.62, h, d * 0.61, r * 1.1, 0, r);
    c.arc(0, 0, r, PI * 0.5, PI * 1.5);
    c.fillStyle = col;
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 2;
    c.stroke();
    c.beginPath();
    c.moveTo(0, -r * 0.64);
    c.lineTo(d, -h * 0.67);
    c.strokeStyle = '#fff1b766';
    c.lineWidth = max(1, h * 0.41);
    c.stroke();
  });
}

function leg(c, fore, near, phase, pace, rise, ivory) {
  const far = near ? 1 : -1;
  const t = (phase + Number(!fore) * PI + Number(!near) * PI) % TAU;
  const fold = max(0, sin(t));
  // The hoof swings forward off the ground and rolls onto its toe.
  const start = fore ? 65 : -74,
    vy = fore ? 13 : 18;
  const tx = start + far * (fore ? 17 : -21) - cos(t) * 45 * pace;
  const ty = 141 - rise - pace * fold * (fore ? 48 : 36);
  const dx = tx - start,
    dy = ty - vy,
    d = hypot(dx, dy);
  const L = fore ? 70 : 69,
    M = fore ? 67 : 66;
  const reach = min(L, 0.5 * (d + (L * L - M * M) / d));
  const height = (fore ? -1 : 1) * Math.sqrt(max(0, L * L - reach * reach));
  const jointX = start + (dx * reach - dy * height) / d,
    jointY = vy + (dy * reach + dx * height) / d;
  const colour = near ? (ivory ? '#ead5ab' : '#984930') : ivory ? '#a89482' : '#532633';
  segment(c, start, vy, jointX, jointY, fore ? 19 : 26, 9, colour);
  segment(c, jointX, jointY, tx, ty, 8, 6.2, near ? pearl : steel);
  oval(c, jointX, jointY, 9.8, 9, near ? gold : bronze, 0, ink, 2.4);
  oval(c, jointX - 1, jointY - 1, 4, 4, near ? pearl : ink);
  place(c, tx, ty, fold * 0.71 * pace - 0.09, 1, () => {
    brush(c, 'M-5-3Q4-6 8 1L16 13Q4 18-10 13Z', night, ink, 2);
    line(c, 'M-7 10H11', gold, 2);
  });
}
function tail(c, t, white) {
  place(c, -98, -27, -0.015 + 0.107 * sin(t * 2.6), 1, () => {
    brush(
      c,
      'M2-5C-64-27-54 72-136 42Q-112 69-78 55Q-89 76-121 81Q-63 101-40 59Q-42 75-54 88C-3 65-26 1 9 8Z',
      white ? '#c9a977' : ink,
      ink,
      3,
    );
    line(c, 'M-7 2C-50 5-39 48-98 50M-8 9C-38 16-38 61-79 77M-19 32L-38 71', white ? pearl : '#904337', 3.6);
  });
}
function neck(c, white, t, move) {
  const skin = white ? '#efd69e' : '#a34c36';
  place(c, 58, -16, 0.037 * sin(t * 2.4) + 0.064 * move, 1, () => {
    brush(c, 'M-52 17Q-25-18-7-76Q9-129 61-109L53-88Q21-45 43 6L19 31Z', white ? bronze : ink, ink, 3);
    brush(c, 'M-31 2C-14-38 2-139 75-95L55-56Q36-5 40 25L-7 39Z', skin, ink, 3);
    line(c, 'M-20-13Q11-102 48-94', white ? pearl : '#db8350', 7);
    for (let i = 0; i < 5; i++) {
      place(c, -18 + i * 7, -39 - 14 * i, 0.33 + 0.05 * i, 1, () => {
        brush(c, 'M-16 3Q3-8 37 0L42 11Q14 7-21 17Z', iron(c, -8, 1, 42, 7), ink, 2);
        oval(c, 11, 6, 2.1, 2.1, gold);
      });
    }
    // The head and the bridle both hinge immediately behind the ears.
    place(c, 55, -91, 0.066 * sin(3.4 * t) - move * 0.1, 1, () => {
      brush(
        c,
        'M-15 3L-22-26L-5-12L11-31L16-1Q25-2 33 28L56 58Q65 72 57 81Q53 92 32 81L18 54Q-21 48-16 24Z',
        skin,
        ink,
        3,
      );
      brush(c, 'M22 55Q45 42 50 54L62 69Q64 76 52 84L36 80Z', white ? '#a67963' : '#612839', ink, 2);
      oval(c, 54, 64, 4.9, 3, ink, 0.74);
      line(c, 'M32 68Q42 72 47 80', ink, 2.5);
      brush(c, 'M-20-8L15-7Q33-7 34 23L51 47L31 58L15 34L-5 37Z', iron(c, -9, -2, 50, 30), ink, 2.5);
      line(c, 'M-2-4L12 13Q23 33 33 49', pearl, 3.1);
      oval(c, 12, 18, 10.1, 6.2, ink, 0.41, gold, 1.8);
      oval(c, 15, 17, 2.7, 2.7, pearl);
      line(c, 'M-27-10L24 49L3 58M25 64L47 48', ink, 6);
      line(c, 'M-27-10L24 49L3 58M25 64L47 48', gold, 2.7);
      oval(c, 23, 60, 7.5, 7.5, bronze, 0, ink, 1.8);
      oval(c, 23, 60, 4, 4, gold);
    });
  });
}
const barding = new Path2D(
  'M-124 13Q-123-49-50-42L43-43Q79-62 96-10L115 70Q103 89 80 78Q54 99 36 80Q16 92-1 78Q-17 85-40 68Q-69 77-76 59Q-101 66-109 52L-147 47Z',
);
function cloth(c, coat, light, t) {
  brush(c, barding, wash(c, -113, 0, 90, 0, light, coat, light, coat, light), ink, 3.8);
  c.save();
  c.clip(barding);
  for (let i = -2; i <= 2; i++) {
    place(c, i * 46, i * 8 + 0.038 * i * sin(t), i * 0.11, 1, () => {
      brush(c, 'M0-73L-8 91H9Z', '#24133237');
      place(c, 19, 21, 0, 0.7, () => brush(c, fleur, gold, bronze, 1.9));
    });
  }
  line(
    c,
    'M-144 38L-111 44Q-102 55-77 51Q-64 69-42 60Q-13 75 1 70Q20 83 35 70Q56 90 79 70Q103 79 112 59',
    gold,
    4,
  );
  c.restore();
  brush(c, 'M-56-45Q-13-30 18-44L27-17L17 45L-51 31L-62-25Z', night, gold, 4);
  line(c, 'M-53-17L-45 22L5 33', bronze, 4);
}
function horse(c, t, gait, pace, rise, white, coat, light) {
  leg(c, true, false, gait, pace, rise, white);
  leg(c, false, false, gait, pace, rise, white);
  tail(c, t, white);
  oval(c, -9, -1, 109, 51, white ? vellum : '#c15f39', 0, ink, 4);
  leg(c, false, true, gait, pace, rise, white);
  leg(c, true, true, gait, pace, rise, white);
  neck(c, white, t, pace);
  cloth(c, coat, light, t);
}
function helm(c, t, coat, light) {
  brush(c, 'M-30-24Q-29-63 7-58Q26-58 31-31L27 17L0 27L-26 14Z', iron(c, -31, 0, 78, 27), ink, 3.3);
  brush(c, 'M-15-24L35-37L43-10L3 13L-20 5Z', iron(c, -18, -15, 38, 25), ink, 2.5);
  line(c, 'M-10-19L35-28', ink, 7);
  line(c, 'M-12-24L36-32', gold, 2);
  line(c, 'M0 -7V3 M8-9V-1M16-12V-5M24-14V-8M32-17V-12', ink, 2.6);
  oval(c, -16, -19, 5.3, 5.3, gold, 0, bronze, 1.3);
  place(c, -7, -59, 0.078 * cos(t * 4.3), 1, () => {
    brush(
      c,
      'M-1 3C-15-26-34-2-62-24Q-76-34-94-24Q-80-45-50-37Q-54-43-67-47C-30-54 7-35 7-2Z',
      light,
      ink,
      2,
    );
    brush(c, 'M0-2C-29-35-39 13-96-14Q-65-14-53-24Q-19-50 0-2Z', coat, ink, 2);
    line(c, 'M-6-11Q-25-40-54-31', gold, 2);
    oval(c, 2, 0, 10, 7, gold, 0, ink, 2);
  });
}
const pole = new Path2D('M-99-6L-104 9L41 13L239 2L239-2L41-13Z');
function lance(c, drop, light) {
  place(c, 14, -95, -0.61 + 0.716 * drop, 1, () => {
    brush(c, pole, pearl, ink, 2);
    c.save();
    c.clip(pole);
    for (let i = -4; i <= 10; i++) {
      place(c, i * 24, 0, 0, 1, () => brush(c, 'M-6-17H6L24 18H12Z', light));
    }
    c.restore();
    brush(c, 'M231-5L271 0L231 5Z', iron(c, 0, -3, 0, 8), ink, 1.9);
    brush(c, 'M31-25L47-15V15L31 25Z', gilt(c, -20, 20), ink, 2);
  });
}
function rider(c, t, coat, light, veer, drop) {
  // Reins are left slack between the two rings.
  line(c, 'M137-57Q88-5 0-97M138-56Q70-24 11-100', ink, 3.6);
  place(c, -16, -38, 0.06 + veer * 0.14, 1, () => {
    brush(c, 'M-38-84Q-12-117 24-95Q34-80 25-44L18-4L-22 4Z', iron(c, -36, 0, 74, 24), ink, 3);
    line(c, 'M-28-76Q-6-56 26-72 M-26-56Q5-42 20-56 M-21-33L21-32', night, 3);
    place(c, 0, -110, 0, 1, () => helm(c, t, coat, light));
  });
  lance(c, drop, light);
  segment(c, -24, -118, -60, -77, 15, 13, steel);
  segment(c, -60, -77, 15, -95, 13, 12, steel);
  oval(c, 14, -95, 13, 13, iron(c, 0, -118, 10, 40), 0, ink, 2);
  segment(c, -27, -32, 5, 0, 19, 15, steel);
  segment(c, 5, 0, -13, 49, 14, 9, steel);
  brush(c, 'M-19 40L-21 59Q-7 71 24 62L21 54L-1 47L-4 40Z', ink, night, 1);
  line(c, 'M-30 48L-26 70L17 72L22 62', gold, 3);
  place(c, -47, -95, -0.21, 1, () => {
    brush(c, 'M-42-28Q-21-45-2-33Q22-45 40-28C42 7 33 36-1 61C-32 40-45 17-42-28Z', coat, ink, 4);
    line(c, 'M-35-24Q-20-34-1-26Q18-34 33-24Q34 23-1 52Q-35 24-35-24Z', gold, 4);
    place(c, 0, 4, 0, 1.29, () => brush(c, fleur, pearl));
  });
}

// The origin is the point on the sand below the stirrup.
// Overall bounds: -240 to 284 along the ground, -410 to 10 vertically.
export function knight(c, x, y, k, t, phase, pace, drop, reverse = false) {
  place(c, x, y, 0, k, () => {
    if (reverse) c.scale(-1, 1);
    const a = phase + 1.1;
    const rise = -0.034 - pace * (4 + 7 * sin(a) ** 2) + 2.3 * cos(t * 2.5);
    const wt = mix(0.12, 1, pace);
    oval(c, 0, 1, 175, 14, '#371f3596');
    c.translate(0, -155 + rise);
    const coat = reverse ? cobalt : claret,
      light = reverse ? blue : ruby;
    horse(c, t, a, wt, rise, reverse, coat, light);
    rider(c, t, coat, light, pace, drop);
  });
}
