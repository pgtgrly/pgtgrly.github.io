/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two clockwork keepers. Their enamel eyes, braided collars and slotted pins
// take their colours from this lock. All of the joints are local to the toys.
import { sin, paper, wash, brush, line, oval, place } from './paintbox.js';
import {
  brass,
  steel,
  lacquer,
  light,
  black,
  amber,
  gleam,
  dark,
  tarnish,
  disc,
  ring,
  stone,
  screw,
} from './gild.js';
const eyes = '#edffff';
const red = (c, x, y, w, h) =>
  wash(c, x, y, x + w, y + h, '#fff1ab', '#ff9348', '#e24b26', '#8b201a', '#441427');
const ivory = (c, x, y, w, h) =>
  wash(c, x, y, x + w, y + h, '#fff8db', '#fffdf2', '#fff1d7', '#c28d5f', '#71412b');
function face(c) {
  const front = 'M-68-28Q-54-56-3-56Q48-56 67-28Q83 13 67 41Q44 62-5 59Q-52 56-67 36Q-77 14-68-28Z';
  brush(c, front, wash(c, -14, -59, 22, 57, '#52878a', '#0e3543', '#061323', '#020c17'), dark, 7);
  line(c, 'M-58-23Q-39-55 24-46', '#6ea7a8', 4);
  for (const x of [-25, 25]) {
    oval(c, x, 6, 9, 22, '#82acae');
    oval(c, x + 1, 3, 7, 19, eyes);
  }
}
function arm(c) {
  const g = brass(c, -21, 0, 27, 0);
  for (let i = 0; i < 4; i++) {
    const y = 12 * i;
    oval(c, 0, y, 22, 14, g, 0, black, 4);
  }
  disc(c, 23, red(c, -24, 22, 53, 47), black, 4, 0, 55);
  stone(c, 0, 55, 9, 'blue');
}
function keeper(c) {
  c.translate(166, 161);
  const g = brass(c, -82, -70, 67, 82);
  line(c, 'M-5-70L-12-106L-48-125', black, 13);
  line(c, 'M-5-70L-12-106L-48-125', amber, 6);
  disc(c, 13, g, dark, 5, -48, -125);
  disc(c, 8, '#ee3424', null, 2, -49, -127);
  disc(c, 3, light, null, 2, -52, -130);
  brush(c, 'M-54 64Q-75 81-71 145H73Q81 85 53 64Z', red(c, -62, 51, 118, 72), black, 6);
  line(c, 'M-44 91H49 M-48 109H52', dark, 7);
  line(c, 'M-44 92H49 M-48 110H52', gleam, 2);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    place(c, 66, 85, -0.78, 1, () => arm(c));
    disc(c, 29, g, dark, 6, 80, 1);
    screw(c, 90, 0, 16, -1, true);
    c.restore();
  }
  brush(
    c,
    'M-85-33Q-68-78 2-79Q67-80 84-37Q100 25 74 57Q50 78-2 77Q-67 76-78 47Q-97 24-85-33Z',
    red(c, -77, -80, 105, 146),
    black,
    7,
  );
  line(c, 'M-72-39Q-52-76 15-72', gleam, 4);
  line(c, 'M75-39Q102 19 66 54', tarnish, 5);
  face(c);
}
function paws(c) {
  oval(c, 0, 0, 31, 18, ivory(c, 0, -20, 13, 48), 0, black, 5);
  for (const x of [-8, 9]) line(c, `M${x} 6l-2 9`, tarnish, 2);
}
function dog(c) {
  c.translate(141, 95);
  const g = brass(c, -82, -70, 67, 82);
  const shell = ivory(c, -55, -81, 117, 157);
  brush(c, 'M-36 51C-74 79-50 124 14 109Q57 107 83 80Q66 41 13 54Z', ivory(c, -57, 50, 97, 73), black, 5);
  disc(c, 24, g, black, 5, 79, 64);
  screw(c, 79, 64, 14, 1.51, true);
  brush(c, 'M-57 46L-52 77Q3 103 49 71L49 39Z', red(c, 0, 40, 7, 48), black, 5);
  stone(c, -22, 81, 13);
  brush(c, 'M-72-32Q-23-90 44-63Q89-39 87 26Q73 61 34 66Q-30 73-68 54Q-93 23-72-32Z', shell, black, 6);
  line(c, 'M-65-24Q-26-80 32-60', light, 4);
  brush(c, 'M-66-41C-116-42-141 25-95 45Q-76 41-69 12L-39-40Z', lacquer(c, -124, -36, -96, 41), black, 5);
  c.save();
  c.translate(-12, 2);
  c.scale(0.91, 0.87);
  face(c);
  c.restore();
  const ear = 'M46-36Q95-73 125-9Q140 39 96 53Q75 50 68 12Q63-30 46-36Z';
  brush(c, ear, lacquer(c, 79, -46, 133, 23), black, 7);
  line(c, 'M64-38Q99-49 117-9', '#83b8af', 4);
  screw(c, 80, -20, 12, -0.3);
  oval(c, -32, 38, 42, 25, shell, 0, dark, 4);
  oval(c, -40, 26, 17, 11, black);
  oval(c, -45, 24, 6, 2.8, '#8dabad');
  line(c, 'M-41 32Q-40 53-22 39', dark, 3);
  place(c, 69, 108, 0, 1, () => paws(c));
  place(c, -39, 104, 0, 1, () => paws(c));
}
function guest(c) {
  c.translate(84, 88);
  const shell = wash(c, -62, -60, 43, 40, '#507077', '#0d2530', '#050f1a');
  for (const side of [-1, 1]) {
    oval(c, side * 49, 20, 21, 44, shell, -side * 0.6, black, 5);
    oval(c, side * 26, 55, 26, 10, '#ffae33', 0, dark, 4);
  }
  brush(c, 'M-47 27 Q-64-74 0-75 Q61-75 46 30Q38 59 0 59Q-43 59-47 27Z', shell, black, 5);
  brush(c, 'M0-24C-39-64-53 12-27 12Q-50 55 0 56Q51 55 25 12C54 5 33-64 0-24Z', ivory(c, -42, -51, 68, 115));
  for (const x of [-21, 18]) oval(c, x, -8, 6, 10, black);
  brush(c, 'M-15 6Q0-3 13 5Q2 20-15 6Z', '#eb8d27', tarnish, 2);
  brush(c, 'M-20 23L-1 32L15 23L11 44L-2 34L-17 43Z', '#bb2529', dark, 2);
}
function ringful(c) {
  c.translate(95, 68);
  const g = brass(c, -38, -36, 54, 49);
  ring(c, 39, 15, black);
  ring(c, 39, 10, g);
  for (let i = -1; i <= 1; i++) {
    c.save();
    c.rotate(i * 0.49);
    const fill = (i === 0 ? brass : steel)(c, -7, 60, 19, 70);
    brush(c, 'M-6 48H6V84H24V94H13V103H24V119H-6Z', fill, dark, 4);
    ring(c, 13, 12, dark, 0, 42);
    ring(c, 13, 7, fill, 0, 42);
    c.restore();
  }
}
let help;
export function keepers(d) {
  return (help ??= {
    botch: paper(332, 324, keeper, d),
    fetch: paper(282, 236, dog, d),
    fizz: paper(168, 161, guest, d),
    stand: paper(
      359,
      51,
      (c) => {
        c.translate(176, 25);
        const g = brass(c, -108, -21, 150, 23);
        brush(c, 'M-156-13H155L136 13H-135Z', g, dark, 5);
        line(c, 'M-137 6H137', tarnish, 4);
        screw(c, -118, -1, 7, 0.84);
        screw(c, 121, -1, 7, 1.28);
      },
      d,
    ),
    keys: paper(190, 204, ringful, d),
  });
}
export function keepWatch(c, t, raised, fizz, still) {
  const a = still ? 0 : 0.044 * sin(t * 2);
  place(c, -226, -170, -0.17 + 0.27 * raised + a, 1, () => c.drawImage(help.botch, -166, -161, 332, 324));
  if (fizz) place(c, -43, -216, a * 1.8, 0.88, () => c.drawImage(help.fizz, -84, -88, 168, 161));
}
const tail = new Path2D('M76 61C195 105 155 11 191 15');
export function keepKeys(c, t, raised, still) {
  const b = still ? 0 : sin(t * 2.84);
  c.drawImage(help.stand, -6, 272, 359, 51);
  const y = 202 + 4 * raised;
  c.save();
  c.translate(167, y);
  c.scale(0.86, 0.86);
  line(c, tail, black, 15);
  line(c, tail, gleam, 7);
  disc(c, 13, amber, dark, 5, 183, 15);
  c.rotate(0.051 * b - 0.155 * raised);
  c.drawImage(help.fetch, -141, -95, 282, 236);
  place(c, -45, 44, -0.24 + 0.23 * b - 0.21 * raised, 0.72, () => c.drawImage(help.keys, -95, -68, 190, 204));
  c.restore();
}
