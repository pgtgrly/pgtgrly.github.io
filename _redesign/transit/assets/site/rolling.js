/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// An electric express on flanged wheels. Its sprung pantograph follows the contact wire.

import { PI, sin, min, ease, random, place, oval, wash, brush } from './paintbox.js';
import {
  black,
  night,
  navy,
  blue,
  white,
  silver,
  orange,
  pink,
  gold,
  honey,
  lime,
  point,
  box,
  rule,
  roundel,
  signal,
  studs,
  stamp,
  print,
  grain,
} from './press.js';

function crowd(c, x, y, w, h, r, driver = false) {
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, 8);
  c.clip();
  c.translate(x, y);
  box(c, 0, 0, w, h, 0, wash(c, 0, 0, 0, h, '#233d6b', '#427493', '#fce7ac'));
  rule(c, 0, 5, w, 5, '#ffecbfca', 5);
  const n = driver ? 1 : Math.floor(w / 20);
  for (let j = 0; j < n; j++) {
    const X = driver ? w * 0.45 : 5 + w * r(),
      Y = h * (0.41 + r() * 0.48);
    const ink = driver || j % 3 ? night : navy;
    point(c, X, Y, driver ? 10 : 7 + r() * 2, ink);
    oval(c, X - 1, Y + 25, driver ? 15 : 12, 17, ink);
    if (driver) {
      rule(c, X + 4, Y + 19, w * 0.91, h - 8, ink, 5);
      rule(c, X - 10, Y - 6, X + 16, Y - 6, ink, 5);
    }
  }
  for (let j = 0; j < 2; j++)
    rule(c, w * (0.4 + 0.41 * j), -10, w * (0.06 + 0.4 * j), h + 6, '#cceeff60', 10 - j * 5);
  c.restore();
  box(c, x, y, w, h, 8, null, black, 3.12);
}
function doors(c, x, r) {
  box(c, x, -64, 106, 120, 5, blue, black, 4.32);
  for (const d of [0, 1]) {
    const X = x + 53 * d;
    rule(c, X, -61, X, 50, black, 3.72);
    rule(c, X + 5, -58, X + 5, 47, '#427cdb', 2.36);
    crowd(c, X + 10, -51, 34, 47, r);
    box(c, X + 17, 15, 17, 3.6, 1, white);
    signal(c, X + 39, 2, 3.8, true, lime);
  }
  rule(c, x + 3, 48, x + 102, 48, night, 5);
}
function carriage(c, front) {
  const r = random(28223 + +front);
  for (const x of [-384, -327, 306, 364]) {
    point(c, x, 54, 26, black, night, 3);
    point(c, x, 54, 14, darkWheel, silver, 3);
    point(c, x, 54, 4, night);
  }
  box(c, -449, 27, 863, 29, 7, black);
  box(c, -255, 43, 176, 22, 5, night);
  for (let j = 0; j < 12; j++) rule(c, -247 + 14 * j, 49, -247 + 14 * j, 62, silver, 1.4);
  for (const x of [-410, 273]) {
    box(c, x, 44, 119, 18, 8, darkWheel, black, 3);
    studs(c, x + 14, 50, 88, 5.4, 3, black, silver);
  }
  for (let j = 0; j < 3; j++) {
    const x = -414 + j * 239;
    box(c, x, -97, 194, 18, 4, darkWheel, black, 3);
    for (let i = 0; i < 23; i++) rule(c, x + 12 + i * 7.6, -93, x + 12 + i * 7.6, -89, silver, 2);
  }
  if (!front) {
    box(c, 427, -67, 49, 97, 6, black);
    for (let i = 0; i < 4; i++) rule(c, 445 + 7.4 * i, -64, 445 + 7.4 * i, 31, darkWheel, 3.52);
  }
  const body = front
    ? 'M-449 -69 Q-449 -83 -428 -83 H333 C390 -83 402 -70 421 -47 L464 6 Q473 17 460 28 L406 46 H-434 Q-449 46 -449 32Z'
    : 'M-449 -69 Q-449 -83 -428 -83 H418 Q433 -83 433 -61 V24 Q433 46 418 46 H-434 Q-449 46 -449 32Z';
  brush(c, body, wash(c, 0, -83, 0, 46, '#fffbf1', '#fffef8', '#d6e1de', '#91aab3'), night, 4.1);
  c.save();
  c.clip(new Path2D(body));
  for (const y of [12, 19, 26, 33, 39]) rule(c, -451, y, 472, y, '#71869a', 1.4);
  rule(c, -456, -71, 453, -71, orange, 11);
  rule(c, -456, -24, 453, -24, night, 66);
  rule(c, -456, 17, 464, 17, pink, 9.36);
  rule(c, -456, 28, 467, 28, navy, 5.17);
  grain(c, -445, -79, 902, 112, r, 2883, 0.09);
  c.restore();
  for (const x of [-341, -47, 212]) doors(c, x, r);
  for (const [x, w] of [
    [-438, 83],
    [-227, 80],
    [-142, 82],
    [71, 60],
    [136, 65],
  ])
    crowd(c, x, -49, w, 49, r);
  for (const x of [-181, 111]) {
    rule(c, x, -48, x, -1, '#829ba6', 1.92);
    roundel(c, x, -20, 14.3, gold, blue);
  }
  studs(c, -394, 29, 94, 3.2, 7, night);
  if (front) {
    brush(
      c,
      'M329 -76 H361 C392 -76 408 -64 427 -41 L466 8 Q474 16 462 25 L408 46 H331Z',
      orange,
      night,
      3.4,
    );
    brush(c, 'M364 -65 Q399 -66 423 -39 L450 -4 H392 Z', night, black, 3.31);
    brush(c, 'M373 -59 Q393 -59 415 -38 L438 -9 H422 Z', '#6aa1b1');
    crowd(c, 336, -52, 39, 48, r, true);
    box(c, 334, 14, 57, 20, 3, night);
    stamp(c, 'EXPRESS', 362, 25, 12.6, honey, 51);
    signal(c, 425, 16, 10.1, true, gold);
    signal(c, 449, 13, 7.8, true, honey);
    rule(c, 411, 38, 446, 29, night, 3.4);
  } else crowd(c, 329, -49, 96, 49, r);
}
const darkWheel = '#4f657a';
function collector(c, x, u) {
  box(c, x - 78, -94, 121, 13, 5, silver, night, 3.45);
  const y = -121 - 18 * u;
  c.beginPath();
  c.moveTo(x - 50, -91);
  c.lineTo(x + 29, y);
  c.lineTo(x - 43, -155);
  c.lineWidth = 5.34;
  c.strokeStyle = night;
  c.stroke();
  c.beginPath();
  c.moveTo(x - 43, -91);
  c.lineTo(x + 12, y);
  c.lineTo(x - 58, -155);
  c.lineWidth = 3.41;
  c.stroke();
  rule(c, x - 86, -153, x - 12, -153, night, 6.81);
  point(c, x + 23, y, 5.17, orange, night, 1.68);
}
let stock;
export function cars() {
  if (stock) return stock;
  const main = print(981, 205, (c) => carriage(c, true), 1.21, 1, 6);
  const following = print(981, 205, (c) => carriage(c, false), 1.21, 1, 6);
  stock = { main, following, collector };
  return stock;
}
export const trackScale = (w, h) => min(w / 836, h / 1191);
export function express() {
  const { main, following } = cars();
  return (s, w, h, age, count) => {
    const { c } = s,
      t = s.calm ? 0 : s.t;
    const k = trackScale(w, h);
    const high = 0.5 * h - 102 * k;
    const span = w / k;
    const act = s.calm ? count % 2 : ease(age / 1.41);
    const travel = s.calm ? count % 2 : count - 1 + act;
    const period = 3 * 919 + 290;
    const shift = (t * 43 + travel * 1461) % period;
    const start = span * 0.5 - 599 + shift;
    place(c, 0, high, -0.022, k, () => {
      rule(c, -span, -158, span, -158, night, 4);
      box(c, -span, 85, 2 * span, 26, 0, navy, night, 5);
      for (let X = -span; X < span; X += 56) rule(c, X, 97, X + 31, 97, silver, 5);
      rule(c, -span, 82, span, 82, black, 9.1);
      rule(c, -span, 78, span, 78, '#fcdca1', 3.9);
      const sway = 1.19 * sin(t * 4);
      for (let x = start + period; x > -span * 0.5 - 509; x -= period) {
        if (x > span * 0.5 + 2399) continue;
        place(c, x, sway, 0, 1, () => {
          if (x < span * 0.5 + 505) {
            main(c);
            collector(c, 138, 0.51 + sin(t * 2) * 0.22);
          }
          for (let j = 1; j < 3; j++) if (Math.abs(x - 919 * j) < span * 0.5 + 510) following(c, -919 * j);
          if (!s.calm && age < 0.81) {
            const a = PI * ease(age / 0.81);
            for (let j = 0; j < 6; j++)
              rule(
                c,
                441,
                17,
                441 + (139 + j * 14) * sin(a),
                17 + (j - 2.5) * 34 * sin(a),
                j % 2 ? gold : white,
                5,
              );
          }
        });
      }
    });
  };
}
