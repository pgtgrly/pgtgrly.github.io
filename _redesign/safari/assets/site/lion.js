/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A sleepy head nested in three rows of flame-shaped locks.
import { place, oval, line, brush, cos, sin, TAU, wash, ease } from './paintbox.js';
import { night, moon, ochre, peat } from './reserve.js';
import { star } from './disk.js';

const ink = '#371c32',
  flame = '#ec5e28',
  sun = '#ffd059',
  clay = '#9e2e2f',
  rose = '#ff9669';
function paw(c, x, y, a) {
  place(c, x, y, a, 1, () => {
    brush(c, 'M-40 7Q-48-26-27-30Q-8-39 10-26Q31-31 38-11Q53 6 32 20Q1 30-29 21Z', ochre, ink, 3.6);
    brush(c, 'M-40 9Q-29-2-14 3Q-4-4 9 3Q25-6 41-1Q48 15 31 18Q-12 32-40 16Z', sun);
    line(c, 'M-13 21Q-18 6-12-7M14 21Q7 3 13-9', peat, 3);
  });
}
function locks(c, t, stretch) {
  oval(c, 0, 0, 137, 138, ink);
  for (let j = 0; j < 2; j++) {
    const n = j ? 17 : 24;
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.22 * j) * TAU) / n;
      const x = sin(a),
        y = -cos(a);
      const k = (j ? 0.84 : 1) * (0.95 + 0.143 * sin(i * 4.28) + stretch * 0.075);
      place(c, x * (j ? 83 : 118), y * (j ? 86 : 112), a + 0.135 * stretch * sin(4 * t + i * 1.16), k, () => {
        brush(
          c,
          'M-27 19Q-34-23-4-55L-7-41L21-59L13-38Q35-23 25 14Q14 32-27 19Z',
          j ? (i % 3 ? clay : '#b13527') : i % 2 ? '#612234' : '#80232c',
          ink,
          j ? 1.4 : 2.3,
        );
        brush(c, 'M-14-17L-1-42L-5-13L10-31Q2-14 12 9L-9 6Z', j ? flame : '#a3292c');
      });
    }
  }
  oval(c, 0, -6, 105, 111, clay);
}
function mouth(c, roar) {
  const drop = 43 * roar;
  oval(c, 0, 57 + drop * 0.49, 41, 24 + drop * 0.51, moon, 0, ink, 3.1);
  if (roar > 0.035) {
    place(c, 0, 49, 0, 1, () => {
      c.scale(0.89 + 0.11 * roar, roar);
      brush(c, 'M-40-14Q-37 57 0 59Q39 54 39-11Z', ink);
      oval(c, 0, 41, 23, 12, '#df4858');
      line(c, 'M-13 38Q-5 33 0 38Q5 33 13 36', rose, 3.3);
      for (const s of [-1, 1]) {
        c.save();
        c.scale(s, 1);
        brush(c, 'M17 0L27 32Q35 15 32-3Z', moon, ink, 2);
        c.restore();
      }
    });
  }
  for (const side of [-1, 1]) {
    oval(c, 22 * side, 39, 29, 20, moon, side * -0.03, ink, 2.9);
    for (let j = 0; j < 3; j++) oval(c, side * (24 + j * 7), 37 + (j % 2) * 6, 1.85, 1.85, peat);
    for (let j = 0; j < 3; j++) {
      place(c, side * 38, 39 + 5 * j, side * (j - 1) * 0.14, 1, () => {
        c.scale(side, 1);
        line(c, 'M0 0Q22-4 49 2', moon, 1.6);
      });
    }
  }
  brush(c, 'M-23 12Q0 6 23 12Q18 27 0 34Q-16 28-23 12Z', night, night, 3);
  line(c, 'M-15 16Q-5 12 7 15', '#a34644', 3);
}
function head(c, t, wake, roar) {
  locks(c, t, roar);
  for (const side of [-1, 1]) {
    const x = side * 76;
    oval(c, x, -66, 28, 34, ochre, side * 0.77, ink, 4);
    oval(c, x, -65, 17, 22, peat, side * 0.77);
  }
  brush(
    c,
    'M-69-56Q-44-102 2-87Q68-98 86-27L77-23L95-4L83 0L89 19L78 15Q59 62 21 64L-14 63Q-57 67-76 21L-93 29L-84 5L-96 9L-78-15L-89-16Z',
    wash(c, 0, -72, 0, 53, flame, ochre, sun),
    ink,
    3.8,
  );
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    brush(c, 'M43-49L81-51L74-14L55 22L27 27L24 14L15-16Q24-39 43-49Z', ochre);
    brush(c, 'M46 17Q80 3 69-24Q59-9 35-6Z', sun);
    line(c, 'M17-27L35-36L60-32', peat, 5.6);
    if (wake > 0.14) {
      oval(c, 39, -10, 16, 16 * wake, moon, 0, ink, 3);
      oval(c, 37, -10, 9, 13 * wake, night);
      oval(c, 34, -14, 3.5, 3.7 * wake, moon);
    } else line(c, 'M20-9Q40 4 57-14', night, 5.7);
    line(c, 'M26 23L18-9', flame, 3.8);
    c.restore();
  }
  brush(
    c,
    'M-61-71L-81-104L-32-89L-47-112Q17-127 52-89L69-75L29-74L42-53L6-65L-11-43L-26-63L-46-60Z',
    flame,
    ink,
    3.2,
  );
  brush(c, 'M-45-97L-12-91L-18-105L16-90L3-89L24-70L-7-78L-9-61Z', clay);
  mouth(c, roar);
}
export function lion(c, t, age) {
  const wake = ease(age * 2.42) * (1 - ease((age - 1.77) * 1.12));
  const roar = ease((age - 0.42) * 3.18) * (1 - ease((age - 1.18) * 3.3));
  const breathe = sin(1.7 * t);
  // The tail curls over the far haunch.
  place(c, -194, 91, 0.093 * cos(2 * t) - wake * 0.15, 1, () => {
    line(c, 'M12 0C-64-17-76-97-37-148', ink, 16);
    line(c, 'M12 0C-64-17-76-97-37-148', ochre, 10);
    brush(c, 'M-44-139Q-64-164-16-201L-21-183L-6-200Q-2-173-44-139Z', peat, ink, 3);
    line(c, 'M-37-157L-24-174', flame, 5);
  });
  oval(c, -1, 154, 225, 43, night);
  oval(c, -65, 71, 166, 89 + 4 * breathe, wash(c, 0, -51, 0, 140, sun, ochre, flame), -0.033, ink, 3.9);
  oval(c, -147, 72, 82, 78, ochre, 0, ink, 3.9);
  brush(c, 'M45 30Q154 3 176 87L181 138L112 165H-54Q-86 102-45 62Z', ochre, ink, 4);
  place(
    c,
    53 + roar * 4 * cos(age * 28),
    13 - 75 * wake + 4 * breathe,
    0.13 - 0.19 * wake + 0.055 * roar * sin(23 * age),
    0.97,
    () => head(c, t, wake, roar),
  );
  paw(c, -73, 155, 0.04);
  paw(c, 147, 142, -0.22);

  for (let i = 0; i < 13; i++) {
    const u = i * 2.79 + 0.13 * sin(i + 2 * t),
      r = 206 + 15 * cos(2 * i + t) + 41 * roar;
    const x = r * cos(u),
      y = (r - 21) * sin(u);
    const rad = 2.9 + 2.6 * sin(2.3 * t + i * 0.78);
    oval(c, x, y, rad * 2.1, rad * 2, '#f6c97043');
    star(c, x, y, rad, moon);
  }
}
