/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One small field car. The studio rides on a common axle. Its livery,
// the equipment on the roof and the ripples depend on the app.
import { sin, cos, place, ease, oval, brush, line, wash, TAU, min } from './paintbox.js';
import { body, font } from './faces.js';
import { spelling } from './words.js';
import { draw } from './marks.js';
import { night, moon, jade, ochre, peat, coral } from './reserve.js';
import { pool, star } from './disk.js';
const brass = '#ffd16a',
  shade = '#55223b',
  sea = '#126264',
  suit = '#fa572f';
const paints = {
  pop: ['#d23a25', '#ff923b', '#9f2532'],
  attract: ['#206a91', '#3fbed0', '#144064'],
  orbit: ['#503687', '#9571d2', '#3c2258'],
  pour: ['#13726a', '#4fc9a4', '#004857'],
};
function stud(c, x, y, r, col = brass) {
  oval(c, x, y, r, r, col, 0, night, 2);
  oval(c, x - 1, y - r * 0.31, r * 0.48, r * 0.32, moon);
}
function tyre(c, x, y, a) {
  place(c, x, y, a, 1, () => {
    oval(c, 0, 0, 55, 55, night);
    for (let j = 0; j < 22; j++) {
      c.rotate(TAU / 22);
      c.fillStyle = night;
      c.fillRect(-5.9, -59, 11.8, 7);
      c.fillStyle = '#5f4151';
      c.fillRect(-4.8, -56, 8.7, 1.68);
    }
    oval(c, 0, 0, 43, 43, shade, 0, peat, 1.8);
    oval(c, 0, 0, 36, 36, brass, 0, night, 3.3);
    oval(c, 0, 0, 27, 27, coral, 0, moon, 3);
    for (let j = 0; j < 6; j++) {
      c.rotate(TAU / 6);
      oval(c, 0, -20, 4.1, 4.6, night);
      oval(c, 0, -19, 2.4, 2, brass);
    }
    stud(c, 0, 0, 10);
  });
}
function helmet(c, col) {
  brush(c, 'M-36 2Q-34-32 0-30Q31-31 36 6Z', brass, night, 3.4);
  line(c, 'M-28-11Q-9-9 28-8', col, 8);
  brush(c, 'M-50 3Q-39-8 21-5L53-2L43 5L-18 10Z', moon, night, 3);
  oval(c, 6, -14, 8, 8, brass, 0, night, 2);
  star(c, 6, -14, 6, night);
}
function botch(c, t, up) {
  brush(c, 'M-41 27L24 19L56 110L-58 115Z', ochre, night, 4);
  brush(c, 'M-28 26L1 39L31 19L25 50L12 63Z', suit, night, 3);
  place(c, 0, -1, -0.07 + 0.12 * up + 0.036 * cos(1.33 * t), 1, () => {
    line(c, 'M-15-27L-21-82L-35-90', night, 7);
    line(c, 'M-15-27L-21-82L-35-90', moon, 2);
    stud(c, -35, -90, 8, suit);
    for (const d of [-1, 1]) stud(c, d * 51, 1, 13, coral);
    oval(c, 0, 0, 55, 48, wash(c, -23, -30, 33, 33, brass, coral, '#a7212e'), 0, night, 4);
    brush(c, 'M-34 13Q-41-26-5-29L29-29Q51-24 47 9Q43 26 24 27Q-22 33-34 13Z', night);
    line(c, 'M-24-9Q-20-19-6-21', '#735567', 3);
    const ry = sin(1.62 * t + 0.71) > 0.992 ? 1.5 : 13;
    for (let j = 0; j < 2; j++) oval(c, 2 + j * 23, 1 - up * 3, 5.6, ry, moon);
    place(c, -3, -40, 0.05, 0.99, () => helmet(c, coral));
  });
  line(c, 'M39 43L87 69', night, 19);
  line(c, 'M39 43L87 69', coral, 12);
  stud(c, 86, 70, 12);
}
function fetch(c, t, up) {
  brush(c, 'M-24 4L21-9L13 54L-30 55Z', moon, night, 4);
  place(c, 0, -3, 0.02 - 0.21 * up + 0.032 * cos(3 * t), 1, () => {
    brush(c, 'M-43 12Q-43-33-7-37Q16-42 31-12L59-6Q58 30 7 30L-25 29Z', moon, night, 4);
    brush(c, 'M-36-23Q-19-45-8-22L-11 9Q-31 32-54 8Z', sea, night, 3);
    oval(c, -31, -5, 8, 10, jade, -0.1);
    oval(c, 55, -4, 11, 10, night);
    oval(c, 53, -8, 5, 2, '#50656d');
    for (let i = 0; i < 2; i++) oval(c, 6 + 14 * i, -10, 4, 9, night);
    if (up > 0.23) oval(c, 38, 26, 7, 12, coral, -0.09, night, 2);
    line(c, 'M22 12Q31 25 48 16', night, 3.2);
    place(c, -5, -33, -0.13, 0.82, () => helmet(c, sea));
  });
  brush(c, 'M-31 20L15 22L19 33L-28 36Z', jade, night, 3);
  stud(c, 9, 36, 7);
}
function fizz(c, t) {
  place(c, -190, -58, 0.06 * cos(3 * t), 1, () => {
    oval(c, 0, 0, 29, 39, night);
    oval(c, 4, 3, 22, 27, moon);
    oval(c, -24, 24, 8, 16, night, -0.74);
    oval(c, -3, 1, 3.4, 5, night);
    oval(c, 12, 1, 3.4, 5, night);
    brush(c, 'M-1 7L11 5L15 11L6 15L-2 11Z', ochre, night, 1.9);
    line(c, 'M-23 18L21 20', coral, 6);
  });
}
function car(c, t, up, spin, app) {
  const [colour, light, dark] = paints[app?.motion] ?? [sea, jade, night];
  // The spare wheel, rack and two rolled maps.
  line(c, 'M-212 12H-195V-35L-155-58', night, 12);
  brush(c, 'M-234-3H-209L-203 85H-234Z', shade, night, 7);
  c.fillStyle = night;
  for (let j = 0; j < 6; j++) c.fillRect(-236, 7 + 13 * j, 19, 4);
  brush(c, 'M-141-8V-171H64L116-7Z', '#331d310d', night, 10);
  line(c, 'M-144-12V-171H45L104-7', brass, 3.4);
  line(c, 'M-160-175H77', night, 20);
  line(c, 'M-164-180H80', moon, 10);
  line(c, 'M-133-194H1', peat, 23);
  line(c, 'M-133-196H1', ochre, 14);
  for (const x of [-108, -40]) {
    c.fillStyle = night;
    c.fillRect(x, -209, 9, 27);
  }
  stud(c, 0, -194, 11, coral);
  // The party looks out above the windows, each at a different depth.
  if (app?.guest === 'fizz') fizz(c, t);
  place(c, -110, -48 - 9 * up, 0, 0.861, () => fetch(c, t, up));
  place(c, 16, -64 - 6 * up, 0, 0.917, () => botch(c, t, up));
  line(c, 'M75-24L66-8L89 11', night, 9);
  line(c, 'M-150-7H100', dark, 18);
  brush(
    c,
    'M-202-20H94L123-9L201-7L218 28L212 91H-207Z',
    wash(c, 0, -27, 0, 102, light, colour, dark),
    night,
    5,
  );
  line(c, 'M-194-13H92L119-2L196 0', moon, 5);
  line(c, 'M100-3L63-148', night, 9);
  line(c, 'M100-3L63-148', light, 3);
  // Doors and the luggage straps.
  line(c, 'M-86-16V31L-73 86H66L83 28V-11M-29-16V84', dark, 3);
  for (const x of [-70, -17]) {
    c.fillStyle = night;
    c.fillRect(x, 1, 22, 7);
    c.fillStyle = brass;
    c.fillRect(x, 1, 20, 3);
  }
  for (const y of [11, 17, 23]) {
    c.fillStyle = dark;
    c.fillRect(102, y, 42, 3);
  }
  brush(c, 'M199 10L222 18V57H205Z', moon, night, 4);
  line(c, 'M212 43L223 45M212 35L223 37M212 27L223 29', night, 4);
  stud(c, 189, 24, 14);
  stud(c, -195, 9, 7, coral);
  line(c, 'M-221 76H225', night, 27);
  line(c, 'M-221 72H225', brass, 10);
  for (const x of [-130, 135]) {
    place(c, x, 76, 0, 1, () => {
      brush(c, 'M-72 21Q-74-66 0-68Q73-68 72 21H53L45-15H-51L-53 21Z', light, night, 4);
    });
    tyre(c, x, 80, spin);
  }
  // The badge belongs to the current app and moves with it.
  place(c, 0, 39, app?.motion === 'orbit' ? t * 0.46 : up * 0.08, 1, () => {
    oval(c, 0, 0, 48, 48, dark, 0, night, 4);
    oval(c, 0, 0, 44, 44, light, 0, brass, 3.5);
    c.fillStyle = night;
    draw(c, app, 0, 0, 71);
  });
}
function badge(c, app, up, t) {
  const { before, after } = spelling(app);
  const [col, light, dark] = paints[app?.motion] ?? [sea, jade, night];
  const r = after.length || 5,
    size = min(47, 317 / r);
  for (let i = 0; i < r; i++) {
    const x = (i - (r - 1) * 0.5) * size;
    const late = after && i >= before.length;
    const j = i - (r - 1) * 0.5;
    const move = app?.motion === 'attract' ? -j * up * 4 : app?.motion === 'pour' ? sin(i + t * 3) * 5 : 0;
    const y = 188 + 3 * sin(t * 2 - i * 0.62) - 0.001 * x * x;
    oval(c, x + 1, y + 19, size * 0.56, 6, '#5d2043c2');
    place(c, x + move, y + up * 3 * sin(2.42 * i), 0.06 * sin(t - 0.66 * i), size / 47, () => {
      if (after) {
        brush(c, 'M-21-19L-16-23H18L21-19V17L16 21H-17L-21 17Z', late ? dark : brass, night, 3);
        line(c, 'M-17-15L-13-19H15', late ? light : moon, 2.3);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = font(33, 800, body);
        c.fillStyle = late ? moon : night;
        c.fillText(after[i], 0, 1, 38);
      } else {
        oval(c, 0, 0, 21, 21, col, 0, moon, 2);
        c.fillStyle = moon;
        draw(c, app, 0, 0, 33);
      }
    });
  }
}
export function rover(c, t, age, { app }) {
  const up = ease(age * 2.63) * (1 - ease((age - 1.04) * 1.16));
  const run = ease(age * 0.521);
  const x = -49 * sin(run * TAU);
  const y = 2 * cos(t * 1.8) + up * (12 * sin(run * TAU * 2) - 28);
  for (let j = 0; j < 6; j++) pool(c, 5, 114 + 6 * j, 206 - 9 * j + 6 * sin(t + j), '#ffd37a89');
  place(c, x, y + 0.8, -0.016 + up * 0.09 * cos(run * TAU), 0.959, () => car(c, t, up, run * 10, app));
  for (const side of [-1, 1]) {
    const w = x + side * 128;
    for (let j = 0; j < 3; j++)
      pool(
        c,
        w,
        131 + y + side * 128 * (-0.016 + up * 0.09 * cos(run * TAU)) + 2 * j,
        49 + 14 * j + 7 * sin(t + j),
        brass,
      );
    for (let j = 0; j < 17; j++) {
      const p = (0.6 * age + sin(j * 4) * 0.5 + j * 0.7) % 1;
      const k = sin(Math.PI * p) * up;
      const dx = (60 + p * (17 + j * 4)) * side;
      if (k > 0)
        oval(c, w + dx, 132 + y - up * p * (1 - p) * (78 + 27 * j), 2.1 * k, 6 * k, moon, side * -0.51);
    }
  }
  badge(c, app, up, t);
}
