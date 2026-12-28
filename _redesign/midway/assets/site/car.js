/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A gilded car on four wheels, with a starburst of silvered glass rising
// from its back. The chosen emblem is part of the glass.
import { paper, oval, brush, wash, bloom, line, place, sin, cos, TAU } from './paintbox.js';
import {
  bar,
  teal,
  velvet,
  ink,
  oak,
  ivory,
  brass,
  ruby,
  gold,
  shaft,
  plume,
  jewel,
  rosette,
  bulb,
  flare,
  stake,
} from './gilt.js';

const coach =
  'M-432 46Q-394 43 -391 87Q-282 159 0 132Q282 159 391 87Q394 43 432 46Q421 83 412 86Q399 178 299 211Q251 251 0 258Q-251 251 -299 211Q-399 178 -412 86Q-421 83 -432 46Z';
const band = 'M-300 117Q0 152 300 117L284 211Q0 249 -284 211Z';
function cartWheel(c, x) {
  oval(c, x, 250, 68, 61, ink, 0, brass, 3);
  oval(c, x, 250, 56, 49, teal(c, 200, 108), 0, oak, 6);
  for (let i = 0; i < 10; i++) {
    const a = (TAU * i) / 10;
    jewel(c, x + 51 * cos(a), 250 + 44 * sin(a), 6, ruby);
  }
  jewel(c, x, 249, 31, brass);
  flare(c, x, 249, 18, '#cf5a22');
}
function board(c) {
  for (const x of [-257, -154, 154, 257]) cartWheel(c, x);
  bar(c, -313, 210, 626, 40, shaft(c, -312, 624), oak, 3, 19);
  brush(c, coach, velvet(c, 81, 207), ink, 6);
  line(c, coach, gold(c, 85, 201), 3.2);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    c.save();
    c.translate(405, 68);
    c.rotate(2.03);
    c.scale(1.75, 1.75);
    plume(c, 0, 0);
    c.restore();
    brush(c, 'M264 125Q351 100 402 86Q345 177 284 211Z', teal(c, 95, 111), brass, 4);
    place(c, 351, 118, 2.6, 0.8, () => plume(c, 0, 0));
    rosette(c, 331, 141, 25, ruby);
    jewel(c, 412, 64, 14, '#29898e');
    c.restore();
  }
  brush(c, band, wash(c, 0, 118, 0, 226, '#42142a', '#0d4761', '#06314e', '#091431'), gold(c, 120, 122), 12);
  line(c, band, ivory, 1);
  for (let i = -10; i <= 10; i++) {
    const x = i * 27;
    const y = 246 - x * x * 0.0004;
    if (i % 2 === 0) bulb(c, x, y, 4);
    else oval(c, x, y, 6, 6, ivory);
  }
}

function seat(c, side) {
  c.save();
  c.scale(side, 1);
  bar(c, 146, 33, 229, 162, teal(c, 46, 115), ink, 3, 31);
  stake(c, 371, -79, 20, 265);
  jewel(c, 371, -87, 19, ruby);
  flare(c, 371, -87, 8);
  brush(c, 'M169 155Q210 -75 374 -76L368 119Z', velvet(c, -67, 181), brass, 6);
  for (let i = 0; i < 4; i++) {
    const x = 211 + i * 35;
    line(c, 'M' + x + ' ' + (73 - i * 25) + 'L' + (x + 12) + ' 115', oak, 3);
  }
  c.restore();
}

const cy = -89;
function frame(c) {
  for (const side of [-1, 1]) seat(c, side);
  c.save();
  c.translate(0, cy);
  oval(c, 0, 29, 207, 229, oak, 0, ink, 7);
  for (let i = 0; i < 24; i++) {
    const a = (TAU * i) / 24;
    place(c, 182 * sin(a), 182 * cos(a), -a, 1, () => {
      brush(c, 'M-27 0Q-33 24 0 44Q33 24 27 0Z', teal(c, 1, 42), brass, 2);
      jewel(c, 0, 27, 10, ruby);
    });
  }
  oval(c, 0, 0, 198, 198, gold(c, -205, 409), 0, ink, 3);
  oval(c, 0, 0, 187, 187, velvet(c, -202, 404), 0, oak, 2.1);
  oval(c, 0, 0, 161, 161, gold(c, -173, 326), 0, brass, 4);
  oval(c, 0, 0, 151, 151, bloom(c, 0, -44, 193, '#185879', '#1f294e', ink), 0, ink, 4);
  for (let i = 0; i < 32; i++) {
    const a = (i * TAU) / 32;
    oval(c, 176 * cos(a), 176 * sin(a), 8, 8, ivory, 0, oak, 1.5);
  }
  c.restore();
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    bar(c, 162, 9, 25, 177, shaft(c, 162, 25), oak, 2, 12);
    plume(c, 164, -204, 1.2, 0.31);
    plume(c, 123, -249, 0.93, -0.21);
    rosette(c, 159, -226, 25, '#17636f');
    c.restore();
  }
}
export function shell(sharp) {
  return {
    seat: paper(
      830,
      537,
      (c) => {
        c.translate(415, 333);
        frame(c);
      },
      sharp,
    ),
    car: paper(
      890,
      302,
      (c) => {
        c.translate(445, -25);
        board(c);
      },
      sharp,
    ),
  };
}
