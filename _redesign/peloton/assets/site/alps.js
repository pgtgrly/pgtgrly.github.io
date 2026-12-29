/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pass, the valley and the finish town use the same outline for a
// peak. A second ridge casts a flat shadow across each flank.
import { random, place, brush, line } from './paintbox.js';
import {
  rect,
  dot,
  ring,
  night,
  ink,
  blue,
  white,
  chalk,
  butter,
  flag,
  wine,
  sky,
  tour,
  steel,
  forest,
  green,
} from './paint.js';

export function cloud(c, x, y, k, light = chalk, shadow = '#e7eff1') {
  place(c, x, y, 0, k, () => {
    const rim = 'M-210 27Q-201-13-154-5Q-148-37-115-32Q-68-123 11-53Q77-72 103-16Q140-19 152 8L221 28Z';
    brush(c, rim, light);
    brush(c, 'M-199 27Q-183 7-135 12Q-126-14-77-3Q-50-43 6-19Q23-4 49-3L77 16H137L211 27Z', shadow);
    brush(c, 'M-261 40Q-92 34 25 40Q-81 44-261 40ZM-91 53Q61 43 195 51Z', light);
  });
}
const blueFace = ['#9dcbdd', '#6288b7', '#4872a1', '#21618a'];
const warmFace = ['#f2a076', '#ab5362', '#743560', '#422752'];
export function peak(c, x, y, k, warm = false) {
  const ink = warm ? warmFace : blueFace;
  const snow = warm ? '#fff3c2' : white;
  place(c, x, y, 0, k, () => {
    const flank =
      'M-413 355L-251 220L-211 208L-189 167L-145 153L-61 41L-45 42L-22 13L-1-12L18 31L39 45L111 117L152 124L172 166L209 182L256 233L333 251L449 366Z';
    brush(c, flank, ink[0]);
    brush(
      c,
      'M0-9L32 86L81 212L48 176L21 118L8 136L63 308L108 346L432 359L244 233L193 179L122 117L72 87Z',
      ink[2],
    );
    brush(c, 'M-263 250L-118 164L-105 195L-47 143L-91 240L-7 177L-55 263L-152 326L-389 344Z', ink[1]);
    brush(
      c,
      'M-355 296L-227 228L-290 276L-218 254L-91 213L-191 282L-63 252L13 197L-21 263L-108 316L35 266L56 259L24 334H-304Z',
      ink[2],
    );
    brush(
      c,
      'M36 57L70 127L102 155L92 142L117 155L144 167L183 230L216 219L223 258L322 309L144 282L86 227L144 255Z',
      ink[3],
    );
    brush(
      c,
      'M-253 222L-211 208L-189 167L-145 153L-63 37L-52 41L-29 10L0-16L18 31L39 45L110 116L152 123L163 157L96 128L104 151L48 82L55 115L8 43L-18 111L-14 72L-68 159L-62 112L-128 191L-104 146L-152 178L-177 180L-179 193Z',
      snow,
    );
    brush(
      c,
      'M-166 171L-112 137L-66 81L-112 156L-102 138L-143 176M-23 62L12 22L1-7L39 45L118 125L84 101L77 108L33 68L19 32L-7 77Z',
      warm ? '#ffd089' : '#bfeaf5',
    );
    brush(
      c,
      'M-165 188L-128 182L-191 218M127 163L169 192L147 175M-11 169L-28 193L0 178M-72 77L-102 126L-87 121Z',
      snow,
    );
    c.save();
    c.clip(new Path2D(flank));
    const r = random(15006);
    c.beginPath();
    for (let j = 0; j < 75; j++) {
      const x = r() * 517 - 258,
        y = 129 + r() * 221;
      c.moveTo(x, y);
      c.lineTo(x + (x < 0 ? -1 : 1) * (26 + r() * 66), y + 46 + r() * 24);
    }
    c.strokeStyle = warm ? '#391f3933' : '#12476955';
    c.lineWidth = 2.4;
    c.stroke();
    c.restore();
  });
}
export function fir(c, x, y, k, light = green, dark = forest) {
  place(c, x, y, 0, k, () => {
    brush(c, 'M-6 9H6L3-56H-3Z', dark);
    const a = 'M0-115L-29-64L-14-69L-37-30L-21-33L-41-7L39-7L20-39L35-36L14-71L26-65Z';
    brush(c, a, dark);
    brush(c, 'M0-115L-29-64L-14-69L-37-30L-21-33L-41-7L-16-7L1-65L-3-60Z', light);
  });
}
export function chalet(c, x, y, k, roof = flag) {
  place(c, x, y, 0, k, () => {
    brush(c, 'M-48-36L-3-83L48-38L121-25V13H-48Z', chalk, forest, 3.5);
    brush(c, 'M43-47H121V13H43Z', steel);
    brush(c, 'M-61-31L-13-88H70L141-33H41L-11-75L-52-28Z', roof, forest, 4);
    rect(c, 61, -91, 14, 30, forest);
    rect(c, 58, -91, 21, 7, chalk);
    for (let j = 0; j < 3; j++) {
      rect(c, -37 + j * 25, -22, 15, 24, forest);
      rect(c, 60 + j * 19, -17, 11, 14, sky);
    }
    rect(c, -12, -58, 10, 16, roof);
    rect(c, -21, -40, 29, 4, wine);
  });
}
export function sun(c, x, y, r, colour = butter) {
  dot(c, x, y, r, colour);
  ring(c, x, y, r * 1.07, 2.8, colour);
  ring(c, x, y, r * 1.18, 0.93, colour);
}
export function crowd(c, y, width) {
  const r = random(19986);
  c.save();
  c.translate(-width * 0.5, y);
  const inks = [night, blue, wine, forest, ink],
    kits = [butter, flag, tour, white, blue, '#ffa275'];
  for (let band = 0; band < 2; band++) {
    let x = -50;
    while (x < width + 38) {
      const k = (0.48 + band * 0.28) * (0.73 + r() * 0.72);
      const dark = inks[Math.floor(r() * inks.length)],
        bright = kits[Math.floor(r() * kits.length)];
      const y0 = r() * 21 + band * 28;
      place(c, x, y0, 0, k, () => {
        dot(c, 0, -43, 15, dark);
        brush(c, 'M-18-29Q1-40 17-32L28 14H-29Z', bright);
        line(c, 'M-14-23L-21-32L-30-65M10-23L17-28L31-56', dark, 8);
        if (r() > 0.8) {
          line(c, 'M-30-58L-41-113', dark, 4.8);
          brush(c, 'M-41-113L-103-103L-39-87Z', bright);
        }
      });
      x += 19 + 19 * r();
    }
  }
  c.restore();
}
