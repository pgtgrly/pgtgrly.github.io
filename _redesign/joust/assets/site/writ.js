/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A sheet of vellum between dark oak rollers. Its red wax comes away
// along the gold line. A new charter arrives when the rollers wind back.
import { place, sin, cos, TAU, oval, wash, line, brush, ease } from './paintbox.js';
import {
  ink,
  claret,
  ruby,
  pearl,
  vellum,
  bronze,
  gold,
  cobalt,
  blue,
  gilt,
  fleur,
  rosette,
} from './court.js';
import { glitter } from './court-games.js';

function roller(c, y, reverse) {
  place(c, 0, y, 0, 1, () => {
    if (reverse) c.scale(1, -1);
    brush(c, 'M-200-10H200V17H-200Z', wash(c, 0, -12, 0, 17, bronze, '#ea8959', '#803e29', ink), ink, 4);
    for (const sign of [-1, 1])
      place(c, sign * 185, 1, 0, 1, () => {
        c.scale(sign, 1);
        brush(c, 'M-20-23H-9L-4-9L24-16L37 4L23 16L-5 10L-9 23H-20Z', gilt(c, -20, 20), ink, 4);
        rosette(c, 18, 1, 16);
      });
    brush(
      c,
      'M-146-29H144Q168-7 146 30H-145Q-165 7-146-29Z',
      wash(c, 0, -29, 0, 30, '#f4c367', pearl, '#fff7de', '#d49956', bronze),
      ink,
      4,
    );
    line(c, 'M-135-4L-96-6H125', pearl, 4);
    for (const side of [-1, 1]) {
      line(c, 'M' + side * 130 + ' -23v44', bronze, 2);
      line(c, 'M' + side * 134 + ' -23v44', pearl, 2);
    }
  });
}
let sheet, previousHeight;
function vellumSheet(c, h) {
  if (previousHeight !== h) {
    sheet = new Path2D(`M-143 -${h}H143Q137 -6 143 ${h}H-143Q-140 -9 -143 -${h}Z`);
    previousHeight = h;
  }
  brush(
    c,
    sheet,
    wash(c, 0, -h, 0, h, bronze, '#e8b470', pearl, '#fff5cd', vellum, '#d99b55', bronze),
    ink,
    4.5,
  );
  c.save();
  c.clip(sheet);
  // Two illuminated borders and a painted initial in the form of a lily.
  for (const side of [-1, 1])
    place(c, side * 116, 0, 0, 1, () => {
      c.scale(side, 1);
      brush(c, 'M-3-191H9V191H-3Z', claret, bronze, 2);
      line(c, 'M-8-197V182M14-171V201', bronze, 2);
      for (let i = -6; i <= 6; i++) {
        const y = i * 33;
        oval(c, 3, y, 4, 8, gold);
        oval(c, 3, y, 1.5, 3, pearl);
      }
    });
  place(c, -60, -95, 0, 1, () => {
    brush(c, 'M-39-41H40V42H-38Z', blue, bronze, 3);
    line(c, 'M-33-36H35V36H-33Z', gold, 3);
    place(c, 0, 1, 0, 1.42, () => brush(c, fleur, gold, ink, 1.6));
  });
  for (let i = 0; i < 11; i++) {
    const y = -131 + i * 20;
    const start = i < 5 ? -4 : -98;
    const w = i === 10 ? 86 : i < 5 ? 91 : 192;
    place(c, start, y, 0, 1, () => {
      const hue = i % 5 ? cobalt : claret;
      // Detailing is deliberately a pen flourish rather than tiny copy.
      c.save();
      c.scale(w / 200, 1);
      line(c, 'M1 0Q40-5 93 0T200 0', hue, 3.8);
      for (let j = 0; j < 5; j++) {
        const x = 21 + j * 38 + ((j * 5 + i * 7) % 11);
        place(c, x, Math.sin(x * 0.033) * -2, 0, 1, () => line(c, 'M-6 2L0-5L9 1L15-2', hue, 2.4));
      }
      c.restore();
    });
  }
  line(c, 'M-87 120C-59 81-65 163-40 116Q-31 106-20 120T9 116Q28 103 41 112', claret, 4);
  c.restore();
  roller(c, -h, true);
  roller(c, h, false);
}
const leftWax = new Path2D('M4-56L-8-20L7-14L-6 11L5 19L-6 56H-68V-56Z');
const rightWax = new Path2D('M4-56L-8-20L7-14L-6 11L5 19L-6 56H68V-56Z');
function sealHalf(c, dir, crack) {
  place(c, crack * dir * 49, crack * 36, dir * crack * 0.6, 1, () => {
    c.clip(dir === -1 ? leftWax : rightWax);
    oval(c, 0, 4, 47, 47, claret, 0, ink, 4);
    oval(c, 0, -2, 48, 48, wash(c, 0, -41, 0, 45, '#ff8b4b', ruby, '#a5292d', claret), 0, ink, 4);
    oval(c, 0, -2, 36, 36, ruby, 0, claret, 6);
    oval(c, 0, -5, 36, 36, null, 0, '#ffab6d', 3);
    rosette(c, 0, -3, 30, claret);
  });
}
function wax(c, gap, age) {
  place(c, 69, 134, -0.067, 1, () => {
    for (const s of [-1, 1])
      place(c, 0, 0, -0.4 * s - s * gap * 0.52, 1, () => {
        brush(c, 'M-15-17H14V105L0 91L-14 105Z', s < 0 ? claret : ruby, ink, 4);
        line(c, 'M-9 2V89M9 2V89', gold, 3);
      });
    for (const s of [-1, 1]) sealHalf(c, s, gap);
    if (gap > 0.001) {
      for (let i = 0; i < 12; i++) {
        const f = (age - 0.14) * (1 + (i % 7) * 0.035);
        const a = (i * TAU) / 12;
        const k = 1 - ease(f - 0.116);
        if (k > 0.001)
          place(c, 138 * cos(a) * f, 118 * sin(a) * f - 140 * f + 246 * f * f, a + 5 * f, k, () => {
            brush(c, 'M-3-6L8-3L4 5L-6 3Z', ruby, ink, 1.6);
          });
      }
    }
  });
}
const feather = new Path2D(
  'M-2-38C-61-111-72-225 20-331Q82-245 45-160L30-151L44-150L31-119L13-105L27-106Q19-87-2-38Z',
);
function quill(c, t, stamp) {
  place(
    c,
    27 + stamp * 61,
    68 + sin(t * 2.8) * 6 + stamp * 45,
    0.53 + sin(t * 1.96) * 0.064 + stamp * 0.31,
    1.04,
    () => {
      brush(
        c,
        feather,
        wash(c, -39, -181, 52, -146, cobalt, '#38b2ad', '#ade0c7', '#298180', cobalt),
        ink,
        4,
      );
      c.save();
      c.clip(feather);
      for (let i = 0; i < 25; i++) {
        const y = -53 - 10 * i;
        const x = -8 + i * 0.295 + 0.038 * (i - 7) ** 2;
        place(c, x, y, 0, 1, () => {
          line(c, 'M-65-87Q-33-24 0 0Q34-28 62-77', i % 4 ? '#ddffa674' : pearl, i % 4 ? 1.5 : 3);
        });
      }
      brush(c, 'M-55-273Q-6-197 64-237L43-219Q-7-184-63-258Z', claret);
      c.restore();
      line(c, 'M1-9Q-24-140 20-317', bronze, 9);
      line(c, 'M1-10Q-23-137 18-316', pearl, 4);
      brush(c, 'M-10-43H5L8-19L-1 4L-8-9Z', gold, ink, 2.8);
      line(c, 'M-1 3L-1-19', ink, 2.5);
      oval(c, -1, -19, 2.9, 2.9, ink);
    },
  );
}
export function writ(c, t, age) {
  const crack = ease((age - 0.139) * 2.28) * (1 - ease((age - 1.38) * 3.17));
  const rolled = ease((age - 0.23) * 1.8) * (1 - ease((age - 1.21) * 1.36));
  place(c, -44, -7, -0.095 + 0.02 * sin(t * 1.52), 1, () => {
    vellumSheet(c, 162 + rolled * 51);
    wax(c, crack, age);
    glitter(c, age - 0.16, 69, 134, 0.68);
    quill(c, t, crack);
  });
}
