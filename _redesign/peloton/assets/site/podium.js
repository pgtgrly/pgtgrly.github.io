/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Last across the line. Pennants and paper streamers rise from the
// crowd, and the afternoon sun catches a moving stripe on the medal.
import {
  PI,
  TAU,
  abs,
  sin,
  cos,
  min,
  ease,
  clip,
  random,
  place,
  line,
  brush,
  wash,
  oval,
} from './paintbox.js';
import {
  rect,
  dot,
  banner,
  chevron,
  graphic,
  label,
  shine,
  night,
  navy,
  blue,
  steel,
  tour,
  sky,
  straw,
  white,
  chalk,
  ink,
  butter,
  flag,
  rose,
} from './paint.js';
import { crowd, peak, sun, cloud } from './alps.js';
import { goldMedal, braid } from './gilt.js';

function pennants(c, x, y, r, width) {
  let a = x;
  const dye = [chalk, flag, sky, butter, tour, straw];
  while (a < x + width) {
    const height = 63 + r() * 34;
    const end = a + 437 + r() * 91;
    const rib = `M${a} ${y}Q${(a + end) * 0.5} ${y + height * 2} ${end} ${y}`;
    line(c, rib, night, 6);
    for (let i = 0; i < 8; i++) {
      const u = i / 8 + 0.064;
      place(
        c,
        a + (end - a) * u,
        y + height * 4 * u * (1 - u),
        Math.atan(((4 - 8 * u) * height) / (end - a)),
        1,
        () => {
          graphic(c, 'M-24 1H24L3 63Z', dye[Math.floor(r() * dye.length)], 3.1);
          line(c, 'M-18 9H17', chalk, 3.6);
        },
      );
    }
    a = end;
  }
}
function avenue(c, v) {
  const x = v.left - 55,
    w = v.right - x + 55,
    y = v.top - 44;
  const low = min(-373, y);
  rect(
    c,
    x,
    y,
    w,
    v.bottom - y + 63,
    wash(c, 0, low, 0, 265, night, blue, '#903970', '#fe6352', '#ffaa53', '#ffdb87'),
  );
  sun(c, 60, -121, 427, straw);
  c.save();
  c.translate(60, -121);
  for (let j = 0; j < 42; j++) {
    c.rotate(TAU / 42);
    brush(c, 'M0 0L-66-2316L82-2316Z', '#fff2b62c');
  }
  c.restore();
  cloud(c, -609, -120, 1.13, '#ffcf9c', '#ef9669');
  cloud(c, 486, -182, 1.24, '#fde1ac', '#ff9961');
  peak(c, -626, -174, 1.28, true);
  peak(c, 743, -127, 1.03, true);
  const rand = random(5298);
  // The mountain town below the pass. Two low domes and a pair of
  // openwork masts rise above the street.
  brush(c, `M${x} 22L-505-32L-81 48L453-47L${v.right + 55} 11V266H${x}Z`, '#713766');
  const w0 = min(2758, w);
  for (let i = -w0 * 0.5; i < w0 * 0.5; i += 41) {
    const h = -1 + 108 * rand();
    rect(c, i, -h, 44, h + 335, '#442353');
    rect(c, i, -h - 6, 44, 5, '#ff6b43');
    if (rand() < 0.22) {
      dot(c, i + 21, -h, 21, '#442353');
      rect(c, i + 20, -h - 51, 3, 51, '#442353');
    }
    for (let j = 0; j < 9; j++) {
      if (rand() < 0.52) rect(c, i + (j % 3) * 12 + 6, -h + 7 + Math.floor(j / 3) * 16, 7, 9, straw);
    }
  }
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    const p = 'M307 224Q465 76 463-271L475-358L488-271Q484 92 629 224H531L496 116H458L404 224Z';
    brush(c, p, navy);
    line(c, 'M422 24L544 24M454-172H494', ink, 18);
    line(c, 'M444-18Q478-51 514-18M458-53L482-71L510-54M460-88L497-120L462-146', rose, 5);
    dot(c, 475, -352, 9, flag);
    shine(c, 475, -352, 38, '#ffefd4b0');
    c.restore();
  }
  pennants(c, -962, -447, rand, 1786);
  pennants(c, -1121, -381, rand, 2250);
  crowd(c, 132, min(3976, w));
  rect(c, x, 145, w, v.bottom - 91, night);
  rect(c, x, 173, w, 59, flag);
  rect(c, x, 188, w, 22, chalk);
  for (let j = 0; j < w; j += 112) {
    chevron(c, x + j, 198, 31, 28, navy);
    chevron(c, x + j + 43, 198, 28, 28, butter);
  }
  rect(c, x, 243, w, v.bottom - 229, wash(c, 0, 243, 0, 652, steel, blue, ink, navy, night));
  oval(c, -2, 460, 621, 37, '#11112e8c');
}
function step(c, x, y, w, index, kit) {
  const h = 452 - y;
  place(c, x, y, 0, 1, () => {
    const body = `M${-w * 0.5} 0L${-w * 0.454}-27H${w * 0.451}L${w * 0.5} 0V${h}H${-w * 0.5}Z`;
    graphic(c, body, kit, 8);
    rect(c, -w * 0.5, 0, w, 7, night);
    rect(c, -w * 0.47, 7, w * 0.94, h - 19, kit);
    line(c, `M${-w * 0.44}-20h${w * 0.89}`, white, 8);
    rect(c, -w * 0.5, h - 12, w, 11, night);
    banner(c, -w * 0.5, h - 33, w, 19, 20, white, night);
    for (let i = 0; i < 4; i++) {
      const x = w * 0.29 + i * 14;
      rect(c, x, 9, 7, h - 43, i % 2 ? chalk : night);
      rect(c, -x, 9, 7, h - 43, i % 2 ? chalk : night);
    }
    label(c, index, 0, h * 0.656 + 5, min(179, h * 0.93), index === 1 ? white : night);
    label(c, index, -4, h * 0.656, min(179, h * 0.93), index === 1 ? night : chalk);
  });
}
function stand(c) {
  step(c, -308, 303, 294, 2, tour);
  step(c, 323, 331, 311, 3, flag);
  step(c, 0, 245, 337, 1, butter);
}
function flash(c) {
  shine(c, 0, 0, 112, '#fff8d78a');
  brush(
    c,
    'M0-131Q2-5 25-17Q13-5 112 0Q13 3 11 18Q4 0 0 139Q-8 18-14 21Q-12 6-107 0Q-8-7-21-24Q-5-4 0-131Z',
    white,
  );
  dot(c, 0, 0, 11, white);
}
function scatter(low) {
  const r = random(42849),
    colours = [butter, tour, white, flag, sky, rose, straw];
  return Array.from({ length: low ? 39 : 87 }, (_, i) => {
    const sign = i % 2 ? 1 : -1;
    return {
      x: sign * (481 - 115 * r()),
      vx: sign * (164 - 1173 * r()),
      vy: -587 - 1137 * r(),
      start: r() * 0.29,
      a: r() * 6,
      w: 15 + 10 * r(),
      h: 6 + 7 * r(),
      colour: colours[Math.floor(r() * colours.length)],
    };
  });
}
function confetti(c, pieces, age) {
  if (age <= 0 || age > 3) return;
  for (const b of pieces) {
    const t = age - b.start;
    if (t < 0) continue;
    const y = 337 + t * (b.vy + 661 * t);
    if (y > 607) continue;
    const x = b.x + b.vx * (1 - 1 / (1 + t)) * 1.12;
    if (abs(x) < 219 && y < 111) continue;
    c.save();
    c.translate(x, y);
    c.rotate(b.a + 8 * t);
    c.scale(1, 0.12 + 0.89 * sin(t * 17 + b.a));
    rect(c, -b.w * 0.5, -b.h * 0.5, b.w, b.h, b.colour);
    c.restore();
  }
}
export function podium(stock, d, low, v) {
  const camp = v.hold(
    stock,
    (c) => {
      avenue(c, v);
      stand(c);
    },
    true,
  );
  const coin = stock(611, 637, goldMedal);
  const ribbon = stock(1083, 689, braid, 542, 891);
  const glint = stock(260, 298, flash);
  const bits = scatter(low);
  return {
    back: camp,
    floor: night,
    live(c, t, age, n, calm) {
      const up = n % 2 === 1;
      const progress = calm || age < 0 ? 1 : ease(age / 0.71);
      const lift = up ? progress : 1 - progress;
      const wave = up && !calm && age >= 0 ? sin(PI * clip(age / 0.57)) : 0;
      const a = 0.106 * sin(t * 1.61) + wave * 0.28;
      const k = 0.978 + 0.14 * lift + 0.076 * wave;
      const x = 22 * sin(t * 1.61),
        y = -48 - 74 * lift - 68 * wave + 5 * cos(t * 2.3);
      oval(c, 0, 239, 172 - lift * 29, 13 - lift * 5, '#2512339d');
      ribbon(c, x, y, a * 0.4, k);
      place(c, x, y, a, k, () => {
        coin(c);
        const z = -0.962 + 0.92 * sin(0.92 * t + 0.11);
        glint(c, 254 * sin(z), -263 * cos(z), 0.29, 0.45 + 0.1 * sin(t * 4));
        glint(c, 224, 104, -0.09, 0.28 + 0.13 * cos(t * 4));
        if (wave > 0.01) glint(c, 71, 12, 0.71, wave * 0.86);
      });
      if (up) confetti(c, bits, calm ? 0.76 : age);
    },
  };
}
