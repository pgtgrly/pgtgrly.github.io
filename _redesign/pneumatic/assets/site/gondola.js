/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The delivery cradle has a glass centre so the post pilots can
// see which stamp is facing out before they release the pressure.
import { paper, wash } from './paintbox.js';
import { brass, copper, enamel, bolt, plate, rail, reed, lamp, night, rust } from './metal.js';
import { pipe, press, steam } from './plumbing.js';
import { postmen, shift } from './pilots.js';
import { postage, sort } from './stamps.js';

function cap(c) {
  plate(c, 237, -214, 149, 273, brass(c, 0, -216, 0, 277), 43, night, 2.4);
  plate(c, 319, -179, 91, 194, copper(c, 0, -179, 0, 194), 27, rust, 1.6);
  plate(c, 347, -151, 71, 144, enamel(c, 0, -151, 0, 144), 12, night, 1.5);
  for (let j = 0; j < 4; j++) {
    const x = 254 + 25 * j,
      top = -239 + (j > 1 ? 27 : 0);
    plate(c, x, top, 22, 307, copper(c, 0, top, 0, 307), 9, night, 2);
    for (let n = 0; n < 5; n++) bolt(c, x + 13, top + 31 + 55 * n, 5.25);
  }
  plate(c, 213, -236, 41, 298, enamel(c, 0, -236, 0, 298), 12, night, 2);
  plate(c, 222, -238, 23, 304, brass(c, 0, -238, 0, 304), 12, rust, 2);
}

function shell(c) {
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    pipe(
      c,
      [
        [287, 224],
        [409, 224],
        [409, -69],
        [344, -69],
      ],
      33,
      91,
    );
    pipe(
      c,
      [
        [371, 173],
        [372, -276],
        [66, -276],
        [66, -106],
      ],
      26,
      58,
      true,
    );
    press(c, 398, 49, 106, 58);
    c.restore();
  }
  plate(c, -286, -223, 572, 304, enamel(c, 0, -223, 0, 304), 22, night, 2.54);
  plate(c, -276, -216, 552, 276, night, 16, rust, 3);
  plate(
    c,
    -254,
    -206,
    508,
    275,
    wash(c, 0, -206, 0, 75, '#167a80', '#379b95', '#103445', '#163948', '#246a6d'),
    8,
  );
  for (let i = -5; i <= 5; i++) {
    plate(c, i * 43, -205, 2, 263, '#8dd3b642');
  }
  for (let j = 0; j < 5; j++) plate(c, -251, -128 + j * 24, 502, 2, '#032f417a');
  plate(c, -214, 61, 428, 112, enamel(c, -201, 30, 418, 0), 20, night, 2.1);
  rail(c, -220, 66, 440, 19);
  for (let j = -4; j <= 4; j++) reed(c, -11 + j * 42, 81, 22, 111, brass);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    cap(c);
    c.restore();
  }
}

function glints(c) {
  const light = wash(c, 0, -191, 0, -94, '#f6ffe241', '#ddffdf18', '#8adee707');
  plate(c, -222, -197, 444, 118, light);
  plate(c, -220, -197, 440, 7, '#fffcd57d', 3);
  plate(c, -211, -181, 133, 4, '#ffffed94', 2);
  plate(c, -32, -181, 231, 4, '#ffffed8f', 2);
  plate(c, -224, 29, 445, 6, '#fffddd73', 3);
  for (const x of [-162, 111]) {
    c.save();
    c.translate(x, -80);
    c.transform(1, 0, -0.24, 1, 0, 0);
    plate(c, -32, -124, 14, 231, '#faffde21');
    plate(c, -10, -124, 39, 231, '#faffde1a');
    c.restore();
  }
}

function bench(c) {
  rail(c, -414, 135, 828, 24, true);
  plate(c, -424, 158, 848, 118, enamel(c, 0, 156, 0, 118), 15, night, 2.5);
  plate(c, -408, 167, 816, 101, night, 13, rust, 1.5);
  for (const side of [-1, 1]) {
    for (const y of [160, 194, 229, 262]) bolt(c, 415 * side, y, 6);
    for (let j = 0; j < 3; j++) rail(c, 337 * side - 66 + j * 6, 270 + j * 15, 132 - 12 * j, 16, j % 2);
  }
  rail(c, -426, 274, 852, 19);
}

export function dock(sharp) {
  const cut = (w, h, x, y, art) =>
    paper(
      w,
      h,
      (c) => {
        c.translate(x, y);
        art(c);
      },
      sharp,
    );
  return {
    ...postmen(sharp),
    back: cut(928, 574, 464, 331, shell),
    polish: cut(477, 252, 238, 207, glints),
    front: cut(914, 206, 457, -121, bench),
  };
}

export function checkIn(c, b, t, app, act) {
  const { air, door, wise } = act;
  c.drawImage(b.back, -464, -331, 928, 574);
  postage(c, t, app, air, wise, door);
  c.drawImage(b.polish, -238, -207, 477, 252);
  for (const side of [-1, 1]) {
    lamp(c, side * 194, -218, 8, (side === 1) === wise > 0);
    steam(c, side * 390, -72, air * 0.7, t, side * 0.57);
  }
  shift(c, b, t, act);
  c.drawImage(b.front, -457, 121, 914, 206);
  sort(c, t, app, act);
}
