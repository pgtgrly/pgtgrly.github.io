/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The relay team share a snowmobile. The racing bib, tow and tracks
// change with the app on the stop, including a game with no word.
import { sin, cos, PI, TAU, place, brush, line, oval, wash, min, ease } from './paintbox.js';
import { body, font } from './faces.js';
import { draw } from './marks.js';
import { spelling } from './words.js';
import { ink, blue, sun, fire, lemon, ice, snow, aqua, wine } from './racer.js';
import { powder } from './piste.js';
import { crystal } from './card.js';

const colours = {
  pop: [fire, wine, lemon],
  attract: ['#0476b1', '#073676', '#f83c36'],
  orbit: ['#733dbf', '#43215c', '#ff8bcf'],
  pour: ['#019d92', '#075764', '#b6ed69'],
};
function bolt(c, x, y, r, fill) {
  oval(c, x, y, r, r, fill, 0, ink, r * 0.175);
  oval(c, x - r * 0.24, y - r * 0.31, r * 0.33, r * 0.21, snow, -0.43);
}
function hat(c, x, y, k, colour) {
  place(c, x, y, -0.11, k, () => {
    brush(c, 'M-53 6Q-44-72 23-48Q43-42 53 1L49 26H-47Z', colour, ink, 4);
    brush(c, 'M-43-25Q-12-42 47-21L53-8Q0-25-48-13Z', snow);
    brush(c, 'M-51 10Q-3-15 57 5L59 20L-47 29L-56 23Z', lemon, ink, 4);
    line(c, 'M-41 15L35 8', snow, 3);
    bolt(c, -16, -52, 17, fire);
  });
}
function lead(c, t, up, palette) {
  const [coat, , trim] = palette;
  brush(c, 'M-45-13L22 1L38 112L-78 101L-65 21Z', coat, ink, 6);
  brush(c, 'M-49 38L10 64L7 81L-60 56ZM-51 65L7 89L6 99L-59 74Z', snow);
  place(c, 0, 0, 0.066 - 0.13 * up + 0.031 * cos(4 * t), 1, () => {
    line(c, 'M-48-11L-77-57L-68-75', ink, 7);
    line(c, 'M-48-11L-77-57L-68-75', snow, 2.5);
    bolt(c, -68, -75, 10, fire);
    for (let j = 0; j < 2; j++) bolt(c, j ? 58 : -58, 4, 16, trim);
    brush(
      c,
      'M-61-16Q-59-50-21-57Q48-65 58-22Q70 27 45 43Q11 62-36 47Q-64 41-61-16Z',
      wash(c, -35, -38, 27, 57, snow, coat, coat),
      ink,
      5,
    );
    brush(c, 'M-42-25Q-14-41 38-31Q57-27 51 8Q49 32 18 31Q-29 37-36 18Z', ink);
    line(c, 'M-29-11Q-17-21-4-19', blue, 5);
    const height = sin(t * 2 + 4) > 0.985 ? 2 : 15;
    for (const x of [1, 28]) oval(c, x, 2 - 2 * up, 6.4, height, snow);
    brush(c, 'M-61-16Q-55-79 14-63Q50-58 59-27Q6-39-15-32L-35-16V8L-57 14Z', lemon, ink, 4);
    brush(c, 'M-53-41L32-56L45-48L-59-29Z', fire);
    bolt(c, -46, 9, 15, trim);
  });
  line(c, 'M-51 39L-3 85L98 67', ink, 32);
  line(c, 'M-51 39L-3 85L98 67', coat, 20);
  line(c, 'M-12 77L-9 94M1 77L4 93', snow, 7);
  bolt(c, 90, 68, 20, trim);
}
function passenger(c, t, up) {
  brush(c, 'M-34 28H23L44 112L-30 109Z', ice, ink, 5);
  // A striped scarf streaming out behind the pillion.
  const dy = sin(t * 6.43) * 8;
  place(c, -14, 38, 0.15 + 0.2 * up + dy * 0.008, 1, () => {
    brush(c, 'M11 0Q-24-24-59-6L-112-36L-96-12L-121-11L-70 14L-41 6L6 19Z', fire, ink, 4);
    line(c, 'M-74-11L-84 1M-61-1L-65 9', lemon, 7);
  });
  place(c, 1, -1, -0.039 - 0.17 * up + 0.055 * sin(2 * t), 1, () => {
    brush(c, 'M-51 1Q-42-57 1-44Q28-38 35-16L61-12Q76 23 38 34Q-36 48-51 1Z', snow, ink, 4.5);
    brush(c, 'M-26-25Q-49-44-64-6Q-88 31-57 32Q-29 34-26-25Z', blue, ink, 4);
    line(c, 'M-52 2L-46-10', aqua, 6);
    oval(c, 62, -7, 13, 10, ink, -0.17);
    oval(c, 60, -11, 6, 2, blue);
    for (const x of [0, 22]) oval(c, x, -7, 4.5, 9.5, ink);
    brush(c, 'M46 18Q37 42 29 39Q19 32 27 17Z', fire, ink, 3);
    line(c, 'M17 10Q37 28 58 12', ink, 4.3);
    hat(c, -12, -39, 0.882, aqua);
  });
  line(c, 'M-31 33L23 41', ink, 22);
  line(c, 'M-31 33L23 41', fire, 13);
  bolt(c, 11, 47, 10, sun);
}
function guest(c, t) {
  place(c, -216, -37, -0.17 + 0.081 * sin(t * 4), 1, () => {
    oval(c, 0, 0, 34, 51, ink, -0.12);
    oval(c, 5, 3, 27, 32, snow);
    oval(c, -26, 21, 11, 22, blue, -0.49, ink, 4);
    for (const x of [-4, 16]) oval(c, x, -3, 3.6, 6.5, ink);
    brush(c, 'M1 2L22 5L10 14L1 10Z', sun, ink, 2);
    hat(c, -2, -27, 0.571, fire);
    line(c, 'M-23 21L21 24', lemon, 8);
  });
}
function engine(c, spin, up, app, coat, shade, trim) {
  // The moving track runs over three small road wheels.
  brush(c, 'M-244 29L53 36L19 86Q12 106-46 106L-191 102Q-227 99-244 29Z', ink);
  for (let i = 0; i < 3; i++) {
    place(c, -176 + 76 * i, 75, spin, 1, () => {
      oval(c, 0, 0, 27, 27, blue, 0, ice, 4);
      line(c, 'M-20 0H20M0-20V20', ink, 7);
      bolt(c, 0, 0, 10, trim);
    });
  }
  for (let j = 0; j < 12; j++) {
    const d = (((j - spin * 2.6) % 12) + 12) % 12;
    c.fillStyle = ink;
    c.fillRect(-189 + 15 * d, 98, 11, 12);
  }
  const bounce = sin(spin) * 3 * up;
  place(c, 186, 72 + bounce, -0.024 - up * 0.11, 1, () => {
    line(c, 'M-75 24L-26-3L-53-49M65 11L16-2L-14-46', ink, 14);
    line(c, 'M-75 24L-26-3L-53-49M65 11L16-2L-14-46', aqua, 6);
    brush(c, 'M-112 26H64Q107 26 119-17L125-12Q122 26 84 36L-91 42Z', trim, ink, 5);
    line(c, 'M-27-4H26', ink, 13);
    bolt(c, -2, 0, 10, fire);
  });
  line(c, 'M86-57L118 7', ink, 14);
  brush(c, 'M-244 13L-207-6L-3-2L39 5L122-5L126 32H-214Z', ink, ink, 6);
  line(c, 'M-205 1L-101 6L-27 5', blue, 7);
  brush(c, 'M-263 14L10 23L81 1L111-50L151-50Q230-27 256 21L236 43L113 56L64 82L-209 57Z', coat, ink, 7);
  brush(c, 'M-235 31L-54 54L131 26L154 8L239 9L258 24L235 43L119 54L67 79L-211 55Z', shade);
  brush(c, 'M-226 28L-12 37L56 27L9 58L-190 42ZM129 35L194-11L214-6L182 18L242 4L249 13L173 34Z', snow);
  line(c, 'M-214 52L-114 59L-19 65', trim, 5);
  line(c, 'M225 37L163 47', ink, 4);
  brush(c, 'M98-53L94-102Q166-99 209-36L157-52Z', '#9deaf7db', ink, 5);
  line(c, 'M114-92L112-57M136-85L130-65', snow, 6);
  oval(c, 223, -5, 24, 10, lemon, 0.55, ink, 3.2);
  oval(c, 218, -9, 14, 3, snow, 0.55);
  oval(c, 85, 15, 56, 56, ink, 0, trim, 6);
  c.fillStyle = snow;
  draw(c, app, 85, 15, 81);
  bolt(c, -204, 37, 9, fire);
}

// Watch the last letters from the finish line. Other games get
// magnets, an orbital chain or drops from the same five beacons.
function timing(c, app, t, jump, colours) {
  const { before, after } = spelling(app);
  const count = after?.length || 5;
  const side = min(67, 392 / count);
  const [main, shade, accent] = colours;
  const move = app?.motion;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = font(47, 800, body);
  for (let j = 0; j < count; j++) {
    const u = j - 0.5 * (count - 1);
    const wave = t * 1.06 + j * 1.91;
    const add = j >= before.length;
    const x = 11 + u * side + (move === 'orbit' ? 7 * cos(wave) : 0);
    const y =
      185 +
      (move === 'pour'
        ? 20 * sin(wave)
        : move === 'attract'
          ? -17 * cos(t * 0.7 + u)
          : move === 'orbit'
            ? 14 * sin(wave)
            : -14 * jump * sin(wave));
    place(c, x, y, 0.02 * u, side / 68, () => {
      if (after) {
        brush(c, 'M-29-24L-22-31H23L29-25V23L21 31H-25L-29 26Z', ink, ink, 4);
        brush(c, 'M-27-23L-19-30H23L28-27V21L21 25H-23L-27 21Z', add ? shade : lemon);
        line(c, 'M-24-13V-20L-18-25H16', add ? main : snow, 3);
        c.fillStyle = add ? snow : ink;
        c.fillText(after[j], 0, -2, 49);
      } else {
        if (move === 'pour') {
          brush(c, 'M0-39C-9-17-31-9-31 9A31 31 0 0 0 31 9C31-9 9-17 0-39Z', main, ink, 4);
        } else if (move === 'attract') {
          brush(c, 'M-22-27L-29-18V22L-21 28H21L29 21V-18L22-27Z', j % 2 ? accent : main, ink, 4);
          line(c, 'M-21-13H22', snow, 3);
        } else {
          oval(c, 0, 0, 26, 26, main, 0, ink, 4);
          if (move === 'orbit') oval(c, 0, 0, 38, 12, null, -0.63, accent, 3.4);
        }
        c.fillStyle = snow;
        draw(c, app, 0, move === 'pour' ? 9 : 4, 37);
      }
    });
  }
}
export function relay(c, t, age, s) {
  const { app } = s,
    palette = colours[app?.motion] ?? [blue, ink, aqua];
  const up = ease(age * 2) * (1 - ease((age - 1.36) * 1.22));
  const run = ease(age * 0.43);
  const spin = 1.41 * t + run * PI * 6;
  const lift = sin(run * PI);
  const y = 8 + sin(t * 3) * 2 - lift * 31;
  const x = -19 - 32 * sin(TAU * run);
  oval(c, -3, 125, 264, 16, '#144e8136', -0.026);
  place(c, x - 133, 106, 0, 0.76, () => powder(c, t + run * 2, -0.92 - up * 0.5, s.low));
  place(c, x, y, -0.026 - 0.11 * up, 0.99, () => {
    place(c, 11, -103, 0.054 + up * 0.165, 1, () => lead(c, t, up, palette));
    place(c, -131, -87 - 0.42 * lift, -0.096 + up * 0.132, 1, () => passenger(c, t, up));
    if (app?.guest === 'fizz') guest(c, t);
    engine(c, spin, up, app, ...palette);
  });
  if (app) {
    timing(c, app, t, up, palette);
  } else {
    for (const j of [-1, 0, 1]) crystal(c, j * 87, 174, 1, aqua);
  }
}
