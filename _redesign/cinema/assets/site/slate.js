/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hinge is at the left edge of both striped sticks. The spring
// catches just after the two sticks meet, before the director opens it.
import { TAU, cos, sin, brush, line, wash } from './paintbox.js';
import { soot, smoke, rod, panel, screw, stamp, dust, cut, enamel } from './prop.js';

const bone = '#ffeeca';
const black = '#18141b';
const grey = '#989489';

function stick(c, upper) {
  panel(c, -25, -25, 424, 50, 3, wash(c, 0, -20, 0, 24, black, smoke, soot), black, 4);
  c.save();
  c.beginPath();
  c.rect(-23, -22, 420, 44);
  c.clip();
  if (upper) c.scale(1, -1);
  for (let i = 0; i < 7; i++) {
    const x = i * 80 - 62;
    brush(c, 'M' + x + ' 25l29 -49h40l-29 49Z', bone, grey, 2.6);
  }
  dust(c, 51, -22, -21, 419, 42, 377);
  c.restore();
  rod(c, -24, -24, 395, -24, bone, 1.4);
  rod(c, -24, 22, 395, 22, grey, 1.8);
}

function board(c) {
  panel(c, -29, -29, 433, 287, 5, black, soot, 7);
  panel(
    c,
    -25,
    19,
    425,
    234,
    4,
    wash(c, -19, 45, 379, 264, '#454243', '#25242c', '#11121c', '#20212a'),
    bone,
    3.2,
  );
  panel(c, -5, 54, 383, 171, 2, null, bone, 3.7);
  for (let j = 0; j < 2; j++) {
    const x = 104 + j * 133;
    rod(c, x, 56, x, 225, bone, 3);
  }
  c.font = '700 32px "Barlow Condensed",sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  c.fillStyle = bone;
  c.fillText('ROLL', 48, 94);
  c.fillText('SCENE', 172, 94);
  c.fillText('TAKE', 310, 94);
  rod(c, -4, 110, 378, 110, bone, 3.7);
  // Chalked numbers, broad at the start of each stroke.
  line(c, 'M20 162Q67 106 75 139C83 168 18 195 19 205L81 196', bone, 9);
  line(c, 'M141 156L174 130L165 200', bone, 10);
  rod(c, 139, 205, 195, 200, bone, 9);
  dust(c, 182, -22, 28, 417, 219, 774, '#fff5cd20');
  dust(c, 24, -5, 59, 383, 165, 341, '#08061535');
  stick(c, false);
}

export function slate(rate) {
  return {
    card: cut(-38, -40, 454, 309, rate, board),
    upper: cut(-38, -31, 448, 65, rate, (c) => stick(c, true)),
  };
}

const chalk = [
  'M281 155L308 131L301 199M277 204L331 199',
  'M274 147C321 106 360 143 304 175Q285 188 275 205L334 196',
  'M279 148C309 109 365 146 301 170C365 160 322 222 274 194',
  'M308 124L272 176L334 173M317 140L306 201',
  'M332 130L291 137L281 163C350 141 331 224 280 195',
];

export function clap(c, b, t, slate) {
  const strike = slate.knock;
  const sway = 0.02 * sin(t * 1.32) + 0.09 * strike * cos(strike * TAU * 2);
  c.save();
  c.rotate(sway);
  c.translate(-193, -85);
  stamp(c, b.card);
  line(c, chalk[slate.at % 5], bone, 9);
  stamp(c, b.upper, 0, -48, -slate.angle);
  brush(c, 'M-26 -66L7 -70L55 17L-23 21Z', enamel(c, -14, -52, 22, 20), bone, 3);
  screw(c, -4, -44, 11);
  screw(c, -6, 0, 9);
  screw(c, 27, 2, 6);
  if (strike > 0.01) {
    c.save();
    c.translate(394, -49);
    c.scale(strike, strike);
    for (let j = 0; j < 5; j++) {
      const a = -1.25 + j * 0.55;
      rod(c, 28 * cos(a), 28 * sin(a), 60 * cos(a), 60 * sin(a), bone, 6.3);
    }
    c.restore();
  }
  c.restore();
}
