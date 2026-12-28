/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two dispatchers wear brass visors. A raised paw closes
// the inlet while a hand on the valve sends the mail on its way.
import { paper, brush, oval, line, bloom, wash, place, sin, cos, abs, max } from './paintbox.js';
import {
  plate,
  bolt,
  letter,
  brass,
  copper,
  enamel,
  night,
  petrol,
  jade,
  ivory,
  amber,
  rust,
} from './metal.js';
import { handle } from './plumbing.js';

const orange = (c, x, y, w) => bloom(c, x, y, w, '#ffd667', '#ff9829', '#ea541b', '#933023');
const vanilla = (c, x, y, w) => bloom(c, x, y, w, '#fffef1', '#fff3bd', '#e9bb78', '#926046');
const dark = '#081c2b';
function sensor(c, x, y, side) {
  c.save();
  c.translate(x, y);
  c.scale(side, 1);
  line(c, 'M0 0L-9 -43L18 -52L17 -71', night, 8.2);
  line(c, 'M-2 0L-11 -44L16 -54L15 -71', amber, 2.48);
  oval(c, 17, -72, 11, 11, orange(c, 13, -77, 16), 0, night, 1.67);
  oval(c, 13, -77, 2.74, 2.21, ivory);
  c.restore();
}
function screen(c, x, y, w, h) {
  plate(c, x - w * 0.5, y - h * 0.5, w, h, brass(c, x - w * 0.5, y - h * 0.5, w, h), h * 0.45, rust, 2.4);
  plate(
    c,
    x - w * 0.5 + 4,
    y - h * 0.5 + 4,
    w - 8,
    h - 8,
    bloom(c, x + w * 0.21, y - h * 0.4, w * 0.86, '#255167', '#102837', '#071827'),
    h * 0.4,
    dark,
    2,
  );
  c.save();
  c.translate(x, y);
  c.scale(w, h);
  brush(c, 'M-.43 -.11Q-.39 -.4 -.24 -.4H.27Q.39 -.37 .42 -.14Q.1 -.31 -.43 -.11Z', '#b0e3ca47');
  c.restore();
}
function cap(c) {
  brush(
    c,
    'M-94 8Q-124 -46 -42 -64L29 -68Q64 -65 90 -30L63 11Z',
    wash(c, 0, -64, 0, 70, '#6ca688', '#297e75', '#11555c', '#093441'),
    night,
    2.9,
  );
  line(c, 'M-101 -20Q-52 -59 36 -56Q56 -57 84 -27', '#a4d7ad', 3);
  brush(c, 'M-78 -13Q-9 -27 71 -13V6Q2 -3 -75 7Z', brass(c, -88, -16, 183, 17), rust, 1.84);
  brush(c, 'M-75 6Q-5 -12 66 4L108 20Q33 36 -75 6Z', night, '#081d29', 2);
  line(c, 'M-62 8Q29 31 99 21', amber, 2.51);
  oval(c, 11, -24, 24, 24, brass(c, 0, -51, 29, 49), 0, rust, 1.9);
  oval(c, 11, -24, 19, 19, jade);
  place(c, 11, -24, 0, 1, () => letter(c, 25));
  bolt(c, -60, -4, 4);
}
function robotHead(c) {
  sensor(c, -87, -78, -1);
  for (const side of [-1, 1]) {
    plate(c, side * 97 - 13, -14, 28, 49, copper(c, 0, -13, 0, 49), 11, night, 2.4);
    bolt(c, side * 103, 10, 6.8);
  }
  plate(c, -96, -74, 192, 158, orange(c, -46, -36, 176), 61, night, 3.5);
  line(c, 'M-81 -16Q-78 -45 -55 -50', '#fff0a0', 5.8);
  screen(c, 10, 6, 164, 119);
  for (const x of [-69, 70]) bolt(c, x, 58, 4.72);
  plate(c, -22, 71, 60, 4.7, rust, 2);
  place(c, -2, -62, -0.124, 1, () => cap(c));
}
function hound(c) {
  sensor(c, 62, -51, 0.9);
  plate(c, -96, -67, 180, 140, vanilla(c, -36, -45, 174), 51, night, 3);
  plate(c, -69, -62, 38, 9, ivory, 5);
  screen(c, -25, -1, 135, 84);
  oval(c, 6, 43, 37, 26, vanilla(c, 4, 31, 43), 0, '#a56e3e', 1.6);
  oval(c, -40, 48, 37, 26, vanilla(c, -49, 41, 49));
  oval(c, -24, 34, 18, 13, petrol);
  oval(c, -29, 29, 8, 2.8, '#6fe1c5');
  line(c, 'M-24 45Q-14 62 -3 51', dark, 3);
  brush(c, 'M-11 56Q-2 72 4 57L7 49Z', '#f57957', rust, 0.94);
  place(c, -18, -58, 0.167, 0.777, () => cap(c));
}
function coat(c, bot) {
  const paint = bot ? orange : vanilla;
  plate(c, -66, 29, 132, 132, paint(c, -24, 60, 144), 45, night, 2.5);
  plate(c, -57, 64, 114, 91, enamel(c, -57, 0, 114, 0), 33, night, 1.4);
  if (bot) {
    brush(c, 'M-45 66L30 165L45 160L-26 58Z', copper(c, -11, 110, 31, -24), night, 1.4);
    plate(c, 7, 110, 41, 17, brass(c, 9, 111, 33, 11), 3, rust);
    bolt(c, 24, 119, 4.2);
  } else {
    for (const x of [-38, 38]) {
      plate(c, x - 17, 117, 34, 66, vanilla(c, x - 13, 130, 51), 13, night, 2);
      plate(c, x - 29, 160, 57, 35, enamel(c, x - 28, 0, 55, 0), 14, night, 1.8);
    }
    plate(c, -66, 59, 132, 29, orange(c, -22, 57, 97), 13, rust, 1.2);
    oval(c, -3, 90, 14, 14, brass(c, -16, 77, 29, 27), 0, rust, 1.6);
    bolt(c, -3, 91, 6.3);
  }
}
function ear(c) {
  brush(
    c,
    'M-28 4Q-20 -28 6 -17Q26 -11 28 15Q33 52 52 77Q49 110 9 88Q-10 78 -16 44Z',
    wash(c, -23, -9, 45, 75, '#2f8781', '#18505c', '#102d3a', '#102334'),
    night,
    3,
  );
  line(c, 'M-21 7Q-10 -12 9 -7Q18 -6 23 25', '#77c4a5', 5.7);
  oval(c, 0, 8, 14, 14, brass(c, -13, -4, 28, 23));
  bolt(c, 0, 8, 6);
}

export function postmen(sharp) {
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
    cap: cut(244, 268, 122, 170, robotHead),
    head: cut(240, 250, 124, 160, hound),
    uniform: cut(154, 211, 77, 7, (c) => coat(c, true)),
    suit: cut(154, 211, 77, 7, (c) => coat(c, false)),
    ear: cut(102, 130, 41, 29, ear),
    screw: cut(120, 120, 60, 60, (c) => handle(c, 0, 0, 1)),
  };
}
function eyes(c, x, y, blink, bot, look) {
  const spread = bot ? 29 : 21,
    h = (bot ? 54 : 34) * (1 - 0.95 * blink);
  for (const side of [-1, 1]) {
    plate(c, x + side * spread - 10 + look, y - h * 0.5, bot ? 23 : 17, h, '#c0fff3', 10);
  }
}
function glance(t, period) {
  return max(0, 1 - abs((t % period) - 0.59) * 9.3);
}

function claw(c, x, y, gate) {
  oval(c, x, y, 23, 21, orange(c, x - 6, y - 9, 33), 0, night, 2);
  for (let i = -1; i < 2; i++)
    plate(c, x - 15 + i * 11, y + 7, 12, 17, gate ? amber : '#ff842a', 5.4, rust, 1.5);
}
function carrier(c, b, t, hit) {
  c.drawImage(b.uniform, -77, 2, 154, 211);
  c.save();
  c.rotate(-0.062 + hit * 0.21 + 0.041 * sin(t * 2.34));
  c.drawImage(b.cap, -122, -170, 244, 268);
  eyes(c, 13, 10, glance(t, 5.4), true, 5 * cos(t * 0.93));
  c.restore();
  const a = t * 0.29 + hit * 2.4;
  const x = 96 + 18 * cos(a),
    y = 111 + 18 * sin(a);
  for (const point of [
    [-66, 85, -99, 115],
    [54, 92, x, y],
  ]) {
    const [sx, sy, tx, ty] = point;
    c.beginPath();
    c.moveTo(sx, sy);
    c.lineTo(tx, ty);
    c.strokeStyle = night;
    c.lineWidth = 29;
    c.stroke();
    c.strokeStyle = amber;
    c.lineWidth = 23;
    c.stroke();
    claw(c, tx, ty, hit > 0.5);
  }
  c.save();
  c.translate(101, 137);
  c.rotate(a);
  c.drawImage(b.screw, -50, -50, 100, 100);
  c.restore();
}
function dog(c, b, t, wag) {
  c.save();
  c.translate(56, 105);
  c.rotate(0.1 * sin(t * 4) + 0.5 * wag * cos(t * 15));
  line(c, 'M0 0L42 24L72 -6L61 -36L81 -48', night, 10);
  line(c, 'M0 -1L42 23L72 -7L61 -37L81 -49', jade, 4);
  oval(c, 81, -49, 9, 9, amber, 0, night, 2);
  c.restore();
  c.drawImage(b.suit, -77, 6, 154, 211);
  c.save();
  c.rotate(0.092 - 0.28 * wag + 0.08 * cos(1.9 * t));
  c.drawImage(b.head, -124, -160, 240, 250);
  eyes(c, -24, -6, glance(t, 4.3), false, -5 * cos(t * 1.4));
  c.translate(66, -24);
  c.rotate(-0.12 * wag + 0.113 * sin(t * 4.45));
  c.drawImage(b.ear, -41, -29, 102, 130);
  c.restore();
  const x = -84 - 9 * wag,
    y = 144 - 42 * wag;
  c.beginPath();
  c.moveTo(-48, 124);
  c.lineTo(x + 7, y + 9);
  c.strokeStyle = night;
  c.lineWidth = 36;
  c.stroke();
  c.strokeStyle = amber;
  c.lineWidth = 32;
  c.stroke();
  c.save();
  c.translate(x, y);
  c.rotate(-0.23 - 0.34 * wag);
  plate(c, -19, -29, 42, 68, vanilla(c, -8, 0, 55), 19, night, 2);
  plate(c, -27, -38, 54, 39, enamel(c, -27, 0, 54, 0), 17, night, 2);
  c.restore();
}
export function shift(c, b, t, act) {
  place(c, -284, -22 - 19 * act.bot, 0, 1, () => carrier(c, b, t, act.bot));
  place(c, 276, -18 - 14 * act.dog, 0, 1, () => dog(c, b, t, act.dog));
}
