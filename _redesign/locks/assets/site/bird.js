/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A mechanical singer translates punches in the paper into little movements.
// One turn of the handle advances a phrase. The head, bill and wing are separate.
import { PI, sin, cos, paper, place, ease, wash, brush, line, oval } from './paintbox.js';
import {
  dark,
  black,
  light,
  gleam,
  tarnish,
  amber,
  brass,
  steel,
  lacquer,
  disc,
  rim,
  stone,
  screw,
  flower,
  leaf,
  rubbed,
  shine,
} from './gild.js';
import { knuckle } from './wheelwork.js';
const enamel = (c, x, y, X, Y) =>
  wash(c, x, y, X, Y, '#e5fff6', '#49dcdb', '#069199', '#134e73', '#17294c', '#20163a');
const red = (c, x, y, X, Y) => wash(c, x, y, X, Y, '#fff8b5', '#f59f47', '#ee553a', '#971f2b', '#371329');
const punched = [0, 2, 4, 2, 6, 4, 7, 5, 2, 4, 2, 2, 2, 5, 0, 1];
const length = 22 * punched.length;
function roll(c) {
  c.fillStyle = wash(c, 0, 0, 8, 85, '#815423', '#ffda8c', '#fff7ce', '#ffe0a2', '#9a551c');
  c.fillRect(0, 0, length, 85);
  for (let i = 0; i < punched.length; i++) {
    const x = i * 22 + 6;
    c.fillStyle = tarnish;
    c.fillRect(x, 2, 6, 4);
    c.fillRect(x, 79, 6, 4);
    const y = 12 + punched[i] * 8;
    c.fillStyle = gleam;
    c.fillRect(x + 1, y, 12, 10);
    c.fillStyle = dark;
    c.fillRect(x, y, 12, 9);
    c.fillRect(x, y < 40 ? 66 : 17, 7, 7);
  }
  for (let y = 10; y < 78; y += 8) {
    c.fillStyle = '#a477465e';
    c.fillRect(0, y, length, 1);
  }
  rubbed(c, 0, 0, length, 85, 0.51);
}
function plinth(c) {
  c.translate(398, 29);
  const g = brass(c, -319, 2, 279, 202);
  const cabinet = 'M-296-2H297L310 22V166L279 191H-278L-310 166V27Z';
  const wood = wash(c, -100, -2, -79, 192, '#451422', '#962d1d', '#5d231d', '#461d1b', '#7d3020', '#421622');
  for (const x of [-226, 226]) {
    disc(c, 34, g, dark, 5, x, 206);
    screw(c, x, 211, 15, -0.37);
  }
  rim(c, cabinet, wood, g, 20);
  c.save();
  c.clip(new Path2D(cabinet));
  rubbed(c, -312, -6, 625, 210, 1);
  c.restore();
  rim(c, 'M-327 0H312L334 19H-348Z', g, g, 8);
  rim(c, 'M-266 161H262L290 183H-290Z', g, g, 8);
  rim(c, 'M-215 48H96V138H-215Z', black, g, 10);
  for (const x of [-224, 110]) knuckle(c, x, 91, 136, 24);
  for (const x of [-269, 271]) knuckle(c, x, 94, 139, 34);
  disc(c, 80, steel(c, 130, 40, 198, 151), dark, 6, 183, 91);
  disc(c, 70, lacquer(c, 113, 43, 242, 149), g, 6, 183, 91);
  disc(c, 54, g, dark, 4, 183, 91);
  disc(c, 45, black, g, 5, 183, 91);
  for (let x = -316; x <= 316; x += 22) disc(c, 3, tarnish, light, 1, x, 10);
  for (const x of [-309, 315]) screw(c, x, 8, 12, -0.78);
}
function winding(c) {
  c.translate(92, 92);
  const g = brass(c, -70, -48, 65, 70);
  for (let i = 0; i < 2; i++) {
    oval(c, 0, -49, 33, 41, black, 0, black, 4);
    oval(c, 0, -48, 30, 34, brass(c, -30, -80, 25, -22), 0, dark, 3);
    oval(c, 0, -50, 16, 19, black, 0, tarnish, 3);
    c.rotate(PI);
  }
  disc(c, 24, g, dark, 4);
  stone(c, 0, 0, 15);
}
function plume(c, x, y, a, sz, blue = true) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(sz, sz);
  const g = brass(c, -40, -160, 25, 4);
  const feather = 'M0 0C-33-30-37-89 0-198Q62-139 5-21Z';
  rim(c, feather, blue ? enamel(c, -22, -175, 42, -10) : red(c, 26, -201, -20, -15), g, 7, 0);
  line(c, 'M1-10Q-4-69 2-157', gleam, 3);
  line(c, 'M-3-109L-14-134M2-130L10-145M1-89L16-109M-2-66L-17-87', black, 2.3);
  stone(c, 0, -142, 10, blue ? 'blue' : 'red');
  c.restore();
}
function body(c) {
  c.translate(354, 189);
  const g = brass(c, -135, -146, 78, 49);
  plumage(c);
  const contour = 'M-215 7Q-145-50-65-63Q46-101 77-145Q184-132 132-20C97 53 27 104-58 81Q-123 60-215 7Z';
  rim(c, contour, enamel(c, -85, -91, 64, 97), g, 12);
  c.save();
  c.clip(new Path2D(contour));
  rubbed(c, -236, -180, 396, 309, 0.71);
  c.restore();
  const breast = 'M-99 26C-53 41 28 17 49-79Q74-54 133-61Q107 61 9 76Q-55 84-99 26Z';
  rim(c, breast, red(c, -48, -22, 65, 65), g, 7, 0);
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate(0, i * 17);
    line(c, 'M55-23q12 12 23 0q9 12 22-3', gleam, 3);
    c.restore();
  }
  flower(c, 13, 22, 37, 11, false);
  leaf(c, -117, 30, 0.24, 0.59, -1);
}
function plumage(c) {
  for (let i = 0; i < 4; i++) plume(c, -125, 13, -2.17 + i * 0.21, 0.92 + 0.05 * i, i % 2 === 0);
}
function head(c) {
  c.translate(154, 182);
  const g = brass(c, -82, -83, 94, 61);
  for (let i = 0; i < 3; i++) plume(c, -12, -48, -1.05 + i * 0.32, 0.61, i !== 1);
  rim(c, 'M-77-7Q-79-67-26-81Q59-104 92-16Q60 65-19 69Q-75 48-77-7Z', enamel(c, -42, -87, 64, 84), g, 10);
  brush(c, 'M-52 12Q27-56 83-13Q29 2 12 36Q-38 38-52 12Z', light, tarnish, 3);
  disc(c, 26, g, black, 4, 25, -11);
  disc(c, 19, '#06202b', dark, 2, 25, -11);
  disc(c, 7, '#fffbe4', null, 1, 20, -20);
  disc(c, 3, '#9ed4d0', null, 1, 35, -9);
  stone(c, -27, 26, 15);
  brush(c, 'M72-16Q112-18 155 8Q109 7 71 14Z', g, dark, 5);
  line(c, 'M89-7L124-1', gleam, 4);
}
function wing(c) {
  c.translate(272, 267);
  for (let i = 0; i < 6; i++) {
    const a = -1.46 + i * 0.19;
    plume(c, -31, -28, a, 1.1 - i * 0.03, i % 3 !== 0);
  }
  const g = brass(c, -182, -64, 36, 52);
  rim(c, 'M-154-102Q-80-77-22-94C45-91 79-6 12 23Q-52 41-154-102Z', lacquer(c, -140, -56, 12, 32), g, 9);
  leaf(c, -138, -86, 0.59, 0.82, -1);
  leaf(c, -122, -84, 0.29, 0.74);
  disc(c, 37, g, dark, 5);
  stone(c, 0, 0, 23, 'red');
}
let stage,
  count = 0,
  last = -12,
  start = 0;
function prepare(s) {
  if (stage) return;
  const d = s.low ? 0.78 : 1.22;
  stage = {
    box: paper(796, 294, plinth, d),
    tape: paper(length, 85, roll, d),
    key: paper(184, 184, winding, d),
    body: paper(555, 312, body, d),
    head: paper(338, 265, head, d),
    wing: paper(352, 338, wing, d),
  };
}
function turn(s) {
  const age = s.t - last;
  return s.calm ? count * 0.92 : start + ease(age / 1.3) * (count * 1.63 - start);
}
function feed(c, shift) {
  const x = shift % length,
    offset = -193;
  c.save();
  c.beginPath();
  c.rect(-209, 129, 299, 85);
  c.clip();
  c.drawImage(stage.tape, offset - x, 129, length, 85);
  c.drawImage(stage.tape, offset - x - length, 129, length, 85);
  c.drawImage(stage.tape, offset - x + length, 129, length, 85);
  c.restore();
}
export const bird = {
  prepare,
  tap(s) {
    start = turn(s);
    last = s.t;
    count++;
  },
  draw(s) {
    prepare(s);
    const { c, calm, t } = s;
    const age = t - last;
    const advance = turn(s);
    const lift = calm ? count % 2 : ease(age / 0.21) - ease((age - 1.08) / 0.41);
    const song = calm ? lift : lift * (0.5 + 0.5 * sin(33 * age));
    const wind = calm ? advance * PI : advance * PI + t * 0.163;
    const flap = calm ? lift * 0.72 : lift * (0.76 + 0.24 * sin(age * 17)) + 0.08 * sin(t * 1.8);
    const bob = calm ? -lift * 0.13 : -0.23 * lift + 0.08 * sin(t * 1.7) + song * 0.04;
    c.drawImage(stage.box, -398, 50, 796, 294);
    feed(c, wind * 45);
    place(c, 183, 170, wind - 0.51, 1, () => c.drawImage(stage.key, -92, -92, 184, 184));
    for (const x of [-51, 19]) {
      c.save();
      c.translate(x, 58);
      line(c, 'M0-41L-13 8L0 19H30', black, 14);
      line(c, 'M0-41L-13 8L0 19H30', amber, 9);
      disc(c, 12, gleam, dark, 4, -11, 9);
      c.restore();
    }
    c.save();
    c.translate(16, -17);
    c.rotate(bob * 0.24);
    c.drawImage(stage.body, -354, -189, 555, 312);
    place(c, 89, -122, bob, 1, () => {
      place(c, 74, 11, song * 0.58, 1, () => {
        brush(c, 'M-9 0H79L8 18Z', amber, dark, 5);
      });
      c.drawImage(stage.head, -154, -182, 338, 265);
    });
    place(c, -41, -16, flap * 0.76 - 0.12, 1, () => c.drawImage(stage.wing, -272, -267, 352, 338));
    shine(c, -53, -31, 52, calm ? 0.7 : 0.55 + 0.42 * cos(t * 1.55));
    c.restore();
    if (lift > 0.1) {
      for (let i = 0; i < 3; i++)
        shine(c, 290 + i * 36, -166 - i * 34, 23 + i * 6, lift * (calm ? 1 : 0.8 + 0.18 * sin(age * 10 + i)));
    }
  },
};
