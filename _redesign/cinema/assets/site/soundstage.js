/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first sound picture, tinted with a little amber. A swinging
// followspot picks out the ribbon microphone and the slate.
import { PI, sin, brush, line, oval, wash, bloom, place } from './paintbox.js';
import { soot, ivory, brass, rod, star, sheen, screw, stamp, dust, cut, nickel, enamel } from './prop.js';
import { slate, clap } from './slate.js';
import { microphone, sing } from './microphone.js';

const bone = '#fbe6b9';
const coal = '#211719';
const wood = '#97643e';
const cork = '#c19361';

function chair(c) {
  const beam = (x1, y1, x2, y2, r) => {
    rod(c, x1, y1, x2, y2, coal, r + 7);
    rod(c, x1, y1, x2, y2, wood, r);
    rod(c, x1 - 3, y1, x2 - 3, y2, cork, r * 0.44);
    rod(c, x1 - 6, y1, x2 - 6, y2, '#ffe788', r * 0.09);
  };
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    beam(118, -216, 119, 39, 19);
    beam(-121, 36, 74, 225, 18);
    beam(116, -9, 143, 238, 19);
    beam(150, -91, 150, 59, 20);
    beam(152, -88, 114, -106, 22);
    screw(c, 146, -86, 7, 0.86);
    c.restore();
  }
  beam(-147, 208, 145, 208, 14);
  beam(-148, 237, 153, 38, 22);
  beam(143, 237, -152, 41, 22);
  screw(c, 1, 137, 12, -1.12);
  brush(c, 'M-131 -205Q0 -216 132 -205L136 -91Q-20 -80 -135 -92Z', coal, wood, 5);
  line(c, 'M-127 -193Q0 -206 127 -193M-124 -99Q0 -91 124 -99', bone, 2);
  star(c, 0, -147, 46, 5, cork, bone, 2);
  for (const side of [-1, 1]) {
    star(c, side * 72, -147, 22, 5, bone, cork, 2);
    screw(c, side * 112, -129, 5);
  }
  brush(c, 'M-116 -9H119L150 37Q0 65 -155 37Z', coal, wood, 5);
  line(c, 'M-142 29Q0 51 144 29', bone, 3);
}

function light(c) {
  // Four hinged barn doors around the hot front lens.
  for (let i = 0; i < 4; i++) {
    c.save();
    c.rotate((i * PI) / 2);
    brush(c, 'M-38 -52L-48 -107L39 -117L39 -49Z', enamel(c, -34, -113, 31, -54), soot, 5);
    rod(c, -41, -97, 31, -106, '#958b73', 2);
    c.restore();
  }
  oval(c, 0, 0, 77, 77, nickel(c, -61, -75, 66, 68), 0, coal, 8);
  oval(c, 0, 0, 62, 62, coal, 0, soot, 3);
  oval(c, 0, 0, 54, 54, bloom(c, 0, 0, 55, '#fffde9', bone, brass), 0, ivory, 2.8);
  for (let i = 0; i < 6; i++) oval(c, 0, 0, i * 8 + 2, i * 8 + 2, null, 0, '#d3a25794', 1.65);
  sheen(c, 0, 0, 136, '#ffd48c');
}
function floor(c) {
  c.fillStyle = bloom(c, 8, -43, 622, '#967252', '#432b24', '#28151c', '#0b0a11');
  c.fillRect(-508, -355, 1016, 710);
  for (let i = 0; i < 18; i++) {
    const x = i * 65 - 565;
    rod(c, x, -342, x, 312, '#180c1185', 9);
    rod(c, x + 3, -342, x + 3, 312, '#e1b33a27', 3);
  }
  for (let y = -323; y <= -201; y += 74) {
    rod(c, -504, y, 506, y, soot, 9);
    rod(c, -504, y + 4, 506, y + 4, '#635751', 4);
  }
  for (let i = 0; i < 8; i++) {
    const x = i * 174 - 588;
    line(c, 'M' + x + ' -317l87 69l87 -69', soot, 7);
  }
  line(c, 'M-322 -296C-304 -147 -173 -102 -130 -262Q9 -30 193 -301Q280 -122 353 -292', soot, 7);
  line(c, 'M-307 -296Q-291 -39 -147 -276Q52 -55 184 -301Q262 -42 400 -289', soot, 3);
  c.fillStyle = wash(c, 0, 148, 0, 326, '#100a0f', '#523525', '#271823', '#191019');
  c.fillRect(-511, 121, 1018, 277);
  for (let i = -9; i < 10; i++) rod(c, i * 56, 121, i * 147, 347, soot, 3);
  for (let j = 1; j <= 5; j++) {
    const y = 127 + j * j * 7.4;
    rod(c, -511, y, 510, y, '#2a1513', 3);
    rod(c, -499, y + 2, 511, y + 2, '#a77a365e', 2.2);
  }
  oval(c, 124, 212, 358, 51, '#0d0712b1');
  place(c, 213, -28, -0.04, 0.98, () => chair(c));
  dust(c, 248, -497, -316, 998, 614, 1396, '#ffcc8e1a');
}

export function set(rate) {
  return {
    boards: cut(-505, -350, 1010, 700, rate, floor),
    light: cut(-145, -145, 290, 290, rate, light),
    slate: slate(rate),
    mic: microphone(rate),
  };
}
function ray(c, x, y, angle) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  brush(c, 'M-31 0L-211 685H217L32 0Z', wash(c, 0, 0, 0, 685, '#ffefc3be', '#ffdf7e31', '#fff9bc17'));
  c.restore();
}

export function speak(c, b, t, d) {
  stamp(c, b.boards);
  const cue = d.knock;
  const a = 0.22 * sin(t * 0.64) + cue * 0.15;
  ray(c, -369, -212, -0.4 - a);
  ray(c, 361, -244, 0.43 - a);
  stamp(c, b.light, -361, -205, -0.28 - a, 0.89);
  stamp(c, b.light, 355, -244, 0.53 - a, 0.54);
  place(c, -169, 15, -0.056, 1.035, () => sing(c, b.mic, t, cue));
  oval(c, 156, 275, 265, 31, '#0805129c', -0.04);
  place(c, 151, 77, -0.091, 1.13, () => clap(c, b.slate, t, d));
}
