/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two little cut-paper portraits and their hinged arms, eyes and wire tail.
import { paper, wash, line, brush, oval, place, shadow, clip, sin, cos, PI } from './paintbox.js';
import { compact } from './stock.js';
import { PAPER } from './herbarium.js';

export const BLUE = '#0a3867',
  DEEP = '#072750',
  FOIL = '#faac4d',
  GILT = '#ffd480',
  ICE = '#b3ede8';
export function bolt(c, x, y, r) {
  oval(c, x + 1, y + 1.5, r + 0.65, r + 0.65, '#00224883');
  oval(
    c,
    x,
    y,
    r,
    r,
    wash(c, x - r, y - r, x + r, y + r, PAPER, GILT, '#a9682b', '#ffeb9e'),
    0,
    '#86652d',
    0.67,
  );
  line(c, 'M' + (x - r * 0.69) + ' ' + (y + r * 0.3) + 'l' + 1.38 * r + ' ' + -0.6 * r, '#564927', r * 0.29);
}
function smallFern(c, x, y, k, r) {
  place(c, x, y, r, k, () => {
    line(c, 'M0 3Q-8 -12 2 -49', '#084176a8', 1.55);
    for (let i = 0; i < 6; i++)
      for (const d of [-1, 1]) {
        oval(c, -3 + d * (5 - i * 0.29), -9 - i * 7, 1.8, 7.5 - i * 0.48, '#0a436d8b', d * 0.89);
      }
  });
}
function eye(c, x, y, r) {
  oval(c, x, y, r * 0.42, r, PAPER, 0, ICE, 1);
  oval(c, x - r * 0.075, y - r * 0.37, r * 0.25, r * 0.34, '#ffffff');
}
function visor(c, x, y, w, h) {
  place(c, x, y, 0, 1, () => {
    c.beginPath();
    c.roundRect(-w / 2, -h / 2, w, h, h * 0.38);
    c.fillStyle = wash(c, 0, -h * 0.5, 0, h * 0.5, '#156080', DEEP, '#173a68');
    c.fill();
    c.lineWidth = 3.4;
    c.strokeStyle = PAPER;
    c.stroke();
    c.save();
    c.clip();
    c.fillStyle = '#d7fce51c';
    c.rotate(0.5);
    c.fillRect(-w * 0.7, -h, 17, h * 2);
    c.fillRect(-w * 0.5, -h, 42, h * 2);
    c.restore();
  });
}
function bot() {
  return paper(
    290,
    380,
    (c) => {
      c.translate(151, 180);
      c.save();
      shadow(c, 4, 2, 5);
      // High-necked coat, dark hinges and tilted antenna.
      line(c, 'M8 -56L6 -106L-30 -128', DEEP, 10);
      line(c, 'M8 -56L6 -106L-30 -128', PAPER, 5);
      oval(c, -31, -129, 12, 12, FOIL, 0, PAPER, 3);
      for (const d of [-1, 1]) {
        oval(c, d * 41, 139, 17, 29, PAPER, d * 0.13, BLUE, 4);
        oval(c, d * 47, 158, 32, 14, FOIL, -d * 0.04, PAPER, 2.3);
      }
      brush(
        c,
        'M-53 26Q-81 50 -68 98L-45 132Q4 149 48 130L68 88L51 26Z',
        wash(c, -57, 62, 55, 67, '#e69237', GILT, '#f58b2d'),
        PAPER,
        5,
      );
      c.restore();
      oval(c, -1, 88, 38, 33, DEEP, -0.08, ICE, 3.2);
      oval(c, -1, 88, 31, 27, PAPER, -0.08);
      smallFern(c, -4, 106, 0.84, 0.2);
      for (const d of [-1, 1]) oval(c, d * 99, -8, 17, 31, FOIL, 0, PAPER, 2.8);
      const face = 'M-102 -15Q-96 -88 -22 -86Q79 -93 96 -31Q113 36 62 53Q-4 73 -74 53Q-110 39 -102 -15Z';
      brush(c, face, wash(c, -90, -61, 90, 65, PAPER, '#ffc46a', '#fa8a29', '#ca6a23'), PAPER, 4.4);
      visor(c, -2, -8, 157, 92);
      for (const d of [-1, 1]) bolt(c, d * 90, -5, 5.5);
      smallFern(c, -66, -55, 0.49, 1.09);
      line(c, 'M-75 38Q-37 58 51 47', '#a24d16', 1.4);
    },
    compact ? 0.93 : 1.34,
  );
}
function hound() {
  return paper(
    285,
    296,
    (c) => {
      c.translate(139, 154);
      c.save();
      shadow(c, 4, 2, 5);
      // Enamel body and the one long, folded ear.
      for (const x of [-44, 43]) {
        oval(c, x, 96, 13, 30, PAPER, 0, BLUE, 4);
        oval(c, x - 4, 121, 26, 11, ICE, 0, PAPER, 3);
      }
      brush(
        c,
        'M-58 21Q-88 90 -41 105Q5 114 58 91Q96 65 56 41Q9 18 -58 21Z',
        wash(c, -71, 70, 68, 12, PAPER, '#d0e7cd', PAPER),
        DEEP,
        3,
      );
      c.restore();
      oval(c, 19, 74, 31, 24, '#267e84', -0.24, ICE, 2);
      smallFern(c, 11, 91, 0.78, 0.47);
      brush(c, 'M-75 31Q-42 47 16 35L15 60Q-43 71 -75 54Z', FOIL, DEEP, 3);
      bolt(c, -41, 58, 8);
      brush(c, 'M-81 -20L-85 -88Q-89 -119 -48 -82L-27 -42Z', '#339392', PAPER, 4);
      brush(
        c,
        'M-91 -42Q-59 -78 8 -56Q64 -39 49 15Q27 55 -45 47Q-94 37 -91 -42Z',
        wash(c, -90, -54, 42, 35, PAPER, '#aed7ce', PAPER),
        PAPER,
        4,
      );
      visor(c, -38, -7, 111, 70);
      brush(
        c,
        'M24 -59Q64 -87 90 -42Q105 -6 78 25Q54 60 36 27Q27 9 24 -59Z',
        wash(c, 20, -58, 89, 32, '#2a8989', '#095977', BLUE),
        ICE,
        3.1,
      );
      bolt(c, 49, -39, 7.5);
      brush(c, 'M-117 13Q-74 2 -42 26Q-34 50 -73 48Q-109 48 -117 13Z', PAPER, DEEP, 3);
      oval(c, -106, 16, 17, 11, DEEP, 0.13, ICE, 1.2);
      oval(c, -112, 12, 5, 2, PAPER, -0.4);
    },
    compact ? 0.93 : 1.36,
  );
}
function arm(c, x0, y0, x, y, d) {
  const shape = 'M' + x0 + ' ' + y0 + 'Q' + (x0 + d * 68) + ' ' + (y0 + 43) + ' ' + x + ' ' + y;
  line(c, shape, DEEP, 32);
  line(c, shape, PAPER, 26);
  line(c, shape, '#2c8796', 19);
  c.save();
  c.setLineDash([3, 6]);
  line(c, shape, ICE, 18);
  c.restore();
  oval(c, x, y, 24, 19, FOIL, 0, PAPER, 4);
  bolt(c, x - 4 * d, y, 6);
}
// The pale eyes are cut through the masks. The two figures glance at the
// plate when it lifts, then look back out, blinking at separate times.
function watch(c, x, y, w, h, beat, glance) {
  c.save();
  c.translate(x + glance * w * 0.084, y - Math.abs(glance) * h * 0.095);
  const blink = sin(PI * clip(((beat % 4.91) - 4.66) / 0.23));
  c.scale(1, 1 - 0.89 * blink * blink);
  const space = w * 0.157;
  eye(c, -space, 0, h * 0.245);
  eye(c, space, 0, h * 0.245);
  c.restore();
}

export function helpers() {
  const botch = bot(),
    fetch = hound();
  const wire = new Path2D('M0 0Q36 -44 60 -18T47 10Q27 2 61 -54');
  function tail(c, wag) {
    c.save();
    c.translate(53, 82);
    c.rotate(wag);
    line(c, wire, DEEP, 10);
    line(c, wire, ICE, 5);
    c.restore();
  }
  return (c, t, cx, cy, radius, action, reach, pull) => {
    const glance = 0.2 + 0.26 * sin(t * 1.52) + 0.55 * action + 0.34 * reach;
    const rise = 12 * reach + 68 * action + 4 * sin(t * 1.45);
    const wag = 0.24 * sin(5.6 * t) + 0.41 * sin(18 * t) * action - 0.33 * reach;
    const shift = reach * 6 + pull * 26;
    place(
      c,
      -240 + shift,
      48 - 25 * action,
      0.07 * sin(t * 1.25) + 0.12 * action + reach * 0.083,
      0.86,
      () => {
        arm(c, -46, 66, -106 - action * 10, 34 - action * 77, -1);
        c.drawImage(botch, -151, -180, 290, 380);
        watch(c, -2, -8, 157, 92, t, glance);
      },
    );
    arm(c, -194 + shift, 100 - action * 23, cx - radius * 0.45, cy + 0.184 * radius, -1);
    place(c, 243 - 17 * pull, 79 - rise, 0.09 * cos(t * 1.78) + action * 0.16 - 0.12 * reach, 0.93, () => {
      tail(c, wag);
      c.drawImage(fetch, -139, -154, 285, 296);
      watch(c, -38, -7, 111, 70, t * 0.91 + 2.26, -glance);
    });
  };
}
