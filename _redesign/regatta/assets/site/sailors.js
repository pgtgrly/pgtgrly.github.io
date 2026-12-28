/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch bears away at the wheel while Fetch pulls in the mainsheet.
import { sin, cos, TAU, line, brush, oval, place } from './paintbox.js';
import {
  print,
  dash,
  patch,
  knot,
  ink,
  blue,
  sail,
  wake,
  vermillion,
  scarlet,
  sun,
  gold,
  lemon,
} from './ink.js';

const glass = '#0c2339',
  teal = '#065264';
function cap(c, x, y, a, k) {
  place(c, x, y, a, k, () => {
    brush(c, 'M-65 -3L-81 -30Q-57 -57 -25 -60Q47 -74 77 -21L62 6Z', sail, ink, 6);
    brush(c, 'M-64 -20Q-26 -30 65 -13L65 2Q0 6 -64 -1Z', blue, ink, 4);
    patch(c, -66, -9, 134, 18, 9, ink);
    line(c, 'M-44 2H48', sun, 4);
    oval(c, 4, -31, 17, 17, ink, 0, sun, 4.4);
    line(c, 'M4 -39V-22M-6 -30Q4 -14 15 -30M0 -36H8', lemon, 3.4);
  });
}
function screen(c, x, y, w, h) {
  patch(c, x - w * 0.5, y - h * 0.5, w, h, 0.39 * h, glass, ink, 4.8);
  c.beginPath();
  c.moveTo(x - w * 0.37, y - h * 0.28);
  c.quadraticCurveTo(x - w * 0.37 + 10, y - h * 0.28 - 11, x - w * 0.37 + 28, y - h * 0.28 - 10);
  c.strokeStyle = '#527994';
  c.lineWidth = 6.3;
  c.stroke();
}
function eyes(c, x, y, k, jump, t) {
  const blink = Math.pow(Math.max(0, cos(t * 1.94 + 0.71)), 84);
  place(c, x, y, 0, k, () => {
    for (const d of [-1, 1]) {
      place(c, d * 26, 0, d * 0.017, 1, () => {
        if (jump > 0.52) {
          line(c, 'M-11 6Q0 -17 11 6', wake, 8);
          dash(c, -11, 18, -4, 15, gold, 3.7);
          dash(c, 1, 18, 8, 15, gold, 3.7);
        } else patch(c, -8, -20 * (1 - blink), 16, 4 + 39 * (1 - blink), 9, wake);
      });
    }
  });
}
function bot(c) {
  line(c, 'M-65 -47L-87 -99L-79 -122L-99 -154', ink, 9);
  line(c, 'M-64 -48L-85 -99L-77 -122L-97 -154', sail, 2.8);
  oval(c, -99, -154, 16, 16, vermillion, 0, ink, 5.4);
  oval(c, -103, -160, 5, 4, sail);
  for (const d of [-1, 1]) {
    patch(c, d * 96 - 16, -36, 32, 72, 11, gold, ink, 5.1);
    dash(c, 104 * d, -18, 104 * d, 15, scarlet, 6);
  }
  patch(c, -102, -79, 204, 163, 69, gold, ink, 6.2);
  patch(c, -96, -74, 191, 143, 62, '#ff9e18');
  patch(c, -94, -64, 187, 121, 54, sun);
  screen(c, 8, 3, 157, 102);
  line(c, 'M-92 -17Q-87 -52 -59 -60', lemon, 6);
  for (const d of [-1, 1]) knot(c, d * 55, 64, 5.6);
  cap(c, 10, -69, 0.12, 0.93);
}
function helmet(c) {
  patch(c, -97, -71, 185, 149, 61, sail, ink, 6);
  brush(c, 'M-86 34Q-26 82 52 59Q18 87 -52 67Z', '#efc794');
  patch(c, -84, -54, 128, 104, 44, teal);
  screen(c, -21, -5, 117, 85);
  line(c, 'M-72 -53Q-42 -68 -12 -63', wake, 6);
  oval(c, -87, 30, 26, 21, sail, 0, ink, 3.6);
  oval(c, -101, 21, 17, 14, teal, -0.13, ink, 5);
  oval(c, -104, 17, 6, 3.3, wake, -0.15);
  cap(c, -24, -63, -0.12, 0.72);
}
function wheel(c, x, y, a) {
  place(c, x, y, a, 0.84, () => {
    for (let j = 0; j < 8; j++) {
      c.rotate(TAU / 8);
      dash(c, 0, 0, 0, 78, ink, 12);
      dash(c, 0, 0, 0, 77, gold, 6.6);
      oval(c, 0, 77, 7.5, 11, gold, 0, ink, 3);
    }
    oval(c, 0, 0, 57, 57, null, 0, ink, 16);
    oval(c, 0, 0, 57, 57, null, 0, sun, 8);
    knot(c, 0, 0, 16, sun);
  });
}
function hand(c, ox, oy, x, y) {
  dash(c, ox, oy, x, y, ink, 24);
  dash(c, ox, oy, x, y, blue, 13);
  oval(c, x, y, 20, 17, sail, 0, ink, 5);
  dash(c, x - 9, y - 11, x - 8, y - 1, ink, 3.4);
  dash(c, x + 1, y - 12, x + 2, y - 1, ink, 3.4);
}
function jacket(c, hue) {
  patch(c, -74, 63, 148, 117, 40, hue, ink, 6);
  patch(c, -60, 79, 119, 75, 30, sail, ink, 4);
  for (let j = 0; j < 3; j++) dash(c, -53, 111 + j * 14, 53, 111 + j * 14, blue, 7.2);
  brush(c, 'M-30 77L-3 128L22 77Z', vermillion, ink, 4);
}

export function sailors() {
  const robot = print(246, 366, bot, 1.3);
  const dog = print(252, 248, helmet, 1.36);
  return (c, t, yaw, jump) => {
    // The hands follow the wheel. The body is fixed to the boat.
    place(c, -319, -26, 0, 1, () => {
      jacket(c, gold);
      place(c, 0, -24 * jump, 0.065 * sin(t * 1.92) - jump * 0.13, 1, () => {
        robot(c);
        eyes(c, 24 + 6 * sin(t * 1.82), 0, 1, jump, t);
      });
      const turn = (yaw - 0.42) * 1.19 + 0.14 * sin(t * 1.8);
      wheel(c, 73, 124, turn);
      for (const d of [-1, 1]) {
        const a = d * 0.88 + turn;
        hand(c, d * 65, 110, 73 + 48 * sin(a), 124 - 48 * cos(a));
      }
    });
    const deckX = 334,
      deckY = -25 - jump * 17;
    place(c, deckX, deckY, 0, 1, () => {
      place(c, 58, 129, 0.36 * sin(t * 4.38) - jump * 0.13, 1, () => {
        line(c, 'M-8 4L67 -27L33 -68Q76 -117 93 -80', ink, 10);
        line(c, 'M-8 4L67 -27L33 -68Q76 -117 93 -80', wake, 2.8);
        oval(c, 92, -80, 13, 9.4, gold, 0.52, ink, 4);
      });
      jacket(c, sail);
      patch(c, -63, 69, 125, 25, 10, gold, ink, 5);
      knot(c, -20, 95, 12, sun);
      place(c, -18, 3 - 18 * jump, -0.072 * sin(t * 2.23) + 0.23 * jump, 1, () => {
        dog(c);
        eyes(c, -53 + 5 * cos(t), -7, 0.788, jump, t + 0.72);
        place(c, 59, -50, -0.19 * sin(t * 3.42) - 1.12 * jump, 0.98, () => {
          brush(c, 'M-14 5Q2 -27 32 5C54 30 44 57 59 79C78 130 7 151 -8 101Q-26 42 -14 5Z', teal, ink, 6);
          line(c, 'M29 24Q29 63 44 85', blue, 5.7);
        });
      });
      // The sheet runs through a brass block at the base of the
      // mast. Fetch takes up the slack as the wind fills the sail.
      const ax = -108 + 30 * jump;
      const ay = 110 - 10 * jump;
      const bx = -25 + 32 * jump;
      const by = 98 - 14 * jump;
      const eyeX = -171 - deckX,
        eyeY = 83 - deckY;
      c.beginPath();
      c.moveTo(eyeX, eyeY);
      c.quadraticCurveTo(-274, 157 - 51 * jump, ax, ay);
      c.lineTo(bx, by);
      c.lineTo(85, 133);
      c.strokeStyle = ink;
      c.lineWidth = 13;
      c.stroke();
      c.strokeStyle = sun;
      c.lineWidth = 6;
      c.stroke();
      c.setLineDash([6, 9]);
      c.lineDashOffset = jump * 24;
      c.strokeStyle = lemon;
      c.stroke();
      c.setLineDash([]);
      knot(c, eyeX, eyeY, 14);
      hand(c, -38, 128, ax, ay);
      hand(c, 45, 123, bx, by);
    });
  };
}
