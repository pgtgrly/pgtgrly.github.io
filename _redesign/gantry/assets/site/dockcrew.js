/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The signalman, his dog and a passenger in a woolly hat. The painted
// heads move independently of the lever, the feet and the wire tail.
import { paper, wash, brush, line, oval, place, sin, cos } from './paintbox.js';
import { ink, ice, bar, rect, paint, block, stripe } from './steel.js';
const dark = '#0b2639',
  orange = '#ff6d27',
  cream = '#fff5d5';
function joint(c, x, y, w) {
  oval(c, x, y, w, w, ink);
  oval(c, x, y - w * 0.09, w * 0.75, w * 0.76, '#ff8c2d');
  oval(c, x, y - w * 0.06, w * 0.48, w * 0.46, '#96342b');
  bar(c, x - w * 0.23, y - w * 0.22, x + w * 0.26, y + w * 0.09, w * 0.13, '#ffd47d');
}
function eyes(c, x, y, h) {
  for (let i = 0; i < 2; i++) {
    const a = x + i * (h * 0.81);
    oval(c, a, y, h * 0.192, h * 0.53, ice, 0.069);
    oval(c, a + 1, y + h * 0.36, h * 0.117, h * 0.093, '#abe6cf');
  }
}
function helmet(c) {
  c.translate(127, 165);
  bar(c, -42, -69, -42, -107, 7, dark);
  bar(c, -42, -107, -75, -126, 7, dark);
  joint(c, -77, -128, 12);
  const rim = 'M-92 -27Q-83 -84 -15 -93Q52 -98 83 -48Q112 6 89 44Q65 86 -2 92Q-57 93 -84 49Q-106 13 -92 -27Z';
  brush(c, rim, wash(c, -95, -83, 6, 88, '#ffbb38', '#ff6d23', '#fd511d', '#992a23'), ink, 7);
  line(c, 'M-84 -47Q-57 -90 12 -86', '#ffda70', 7);
  oval(c, -83, 14, 19, 32, orange, -0.1, ink, 4);
  joint(c, -87, 14, 13);
  brush(
    c,
    'M-51 -33Q-30 -62 38 -60Q85 -62 94 -25Q112 40 61 58Q36 73 -13 60Q-90 40 -51 -33Z',
    wash(c, 4, -69, 37, 61, '#155865', '#103a4c', '#0b2238', '#0a162b'),
    ink,
    6,
  );
  line(c, 'M-41 -30Q-25 -48 20 -48', '#70baba', 5.4);
  line(c, 'M-44 39Q-7 72 67 53', '#ffb33c', 3);
  eyes(c, 4, 7, 55);
  for (let i = 0; i < 3; i++) oval(c, -47 + i * 10, 53 + i * 4, 2, 3, ink);
}
function hound(c) {
  c.translate(100, 98);
  const shell = 'M-69 -28Q-53 -74 -7 -75Q37 -77 61 -40Q101 -11 73 39Q55 66 1 63Q-58 77 -71 35Q-79 5 -69 -28Z';
  brush(c, shell, wash(c, 10, -65, -23, 67, ice, cream, '#e1c08a'), ink, 5);
  const screen = 'M-76 -14Q-73 -49 -32 -52Q9 -58 22 -39Q43 -10 24 13Q11 32 -29 32Q-66 31 -76 8Z';
  brush(c, screen, '#123f4e', ink, 4);
  eyes(c, -48, -11, 34);
  brush(c, 'M-36 12Q-6 5 -2 29Q-1 49 -34 52Q-77 60 -81 33Q-81 9 -36 12Z', cream, ink, 4);
  oval(c, -52, 14, 19, 11, ink);
  line(c, 'M-51 15Q-49 43 -28 24', ink, 3.2);
  line(c, 'M-52 15Q-53 39 -65 33', ink, 3.2);
  brush(c, 'M46 -50Q95 -33 92 12Q93 59 53 41Q36 29 32 -3Q27 -44 46 -50Z', '#086773', ink, 5);
  line(c, 'M48 -42Q70 -31 76 -10', '#32a99a', 6);
}
function visitor(c) {
  c.translate(63, 110);
  brush(c, 'M-38 27Q-65 -50 -12 -64Q31 -77 42 -22Q59 45 15 52Q-26 63 -38 27Z', ink, dark, 3);
  oval(c, -7, 12, 32, 36, ice);
  oval(c, -20, -18, 17, 21, ice, -0.25);
  oval(c, 5, -22, 18, 22, ice, 0.2);
  oval(c, -23, -22, 6, 8, dark);
  oval(c, 4, -24, 5, 8, dark);
  oval(c, -6, -6, 15, 7, '#ff8f1a', 0, ink, 2);
  for (const i of [-1, 1]) oval(c, -5 + i * 18, 46, 15, 7, '#fc8123', i * 0.15, ink, 2.6);
  brush(c, 'M-46 -36Q-59 -74 -22 -85Q14 -102 37 -53L41 -41Z', '#eb4027', ink, 4);
  oval(c, -7, -42, 52, 14, '#f85327', -0.09, ink, 3);
  oval(c, -18, -86, 13, 12, ice, 0, ink, 3);
}
let botch, fetch, fizz;
function decal(s, w, h, draw) {
  return paper(w, h, draw, s.low ? 0.92 : 1.42);
}
export function team(s, kick, pull) {
  const { c, t } = s;
  botch ??= decal(s, 265, 274, helmet);
  fetch ??= decal(s, 210, 179, hound);
  const nod = sin(t * 1.38);
  const hand = kick * 21 + pull * 14;
  c.save();
  c.translate(-251, 15);
  for (let x = -1; x <= 1; x += 2) {
    bar(c, x * 34, 93, x * 38, 132, 26, ink);
    block(c, x * 38 - 24, 151, 54, 26, 16, paint.orange, 4);
  }
  block(c, -61, 118, 114, 112, 23, paint.orange, 4.8);
  rect(c, -31, 27, 55, 47, paint.teal[0], ink, 4);
  stripe(c, -55, 86, 100, 18);
  for (const x of [-44, 44]) joint(c, x, 72, 7);
  const y = 23 - hand;
  bar(c, -58, 46, -86, 95, 22, dark);
  bar(c, -86, 95, -124, 50 + hand, 16, dark);
  joint(c, -86, 95, 21);
  joint(c, -125, 46 + hand, 15);
  bar(c, 79, 126, 112, y, 11, ink);
  bar(c, 79, 126, 112, y, 4, '#689ea0');
  block(c, 49, 145, 58, 20, 24, paint.yellow, 3);
  bar(c, 45, 52, 107, y, 30, ink);
  bar(c, 45, 52, 107, y, 18, orange);
  joint(c, 51, 51, 19);
  joint(c, 111, y, 19);
  place(c, 0, -49 - hand * 0.27, -0.09 + 0.071 * nod + 0.23 * kick, 0.95, () =>
    c.drawImage(botch, -127, -165, 265, 274),
  );
  c.restore();
  // Fetch braces two paws against the latch and works it back and forth.
  c.save();
  c.translate(253, 83);
  const wag = cos(5 * t) + kick * 1.3;
  c.beginPath();
  c.moveTo(39, 21);
  c.lineTo(90, 17);
  c.lineTo(80, -19);
  c.lineTo(115 + wag * 11, -31 - wag * 16);
  c.lineWidth = 6;
  c.strokeStyle = ink;
  c.stroke();
  joint(c, 115 + wag * 11, -31 - wag * 16, 8);
  oval(c, 20, 34, 62, 39, cream, 0, ink, 5);
  for (let i = 0; i < 3; i++) {
    const x = 46 - i * 38;
    oval(c, x, 64, 17, 18, i === 0 ? '#116a77' : ice, -0.22, ink, 4);
  }
  bar(c, -46, 21, 12, 28, 20, ink);
  bar(c, -46, 21, 12, 28, 12, orange);
  joint(c, -38, 37, 11);
  place(c, -18, -34 - 16 * kick, 0.17 - 0.18 * kick + 0.07 * nod, 1, () =>
    c.drawImage(fetch, -100, -98, 210, 179),
  );
  c.restore();
  if (s.app?.guest === 'fizz') {
    // A narrow maintenance platform takes the passenger's weight.
    bar(c, 215, -58, 304, 26, 9, ink);
    block(c, 193, -66, 122, 22, 26, paint.yellow, 3.1);
    stripe(c, 211, -86, 86, 16);
    fizz ??= decal(s, 134, 174, visitor);
    place(c, 251, -139 - 17 * kick, 0.036 + 0.24 * sin(t * 2.7), 0.94, () =>
      c.drawImage(fizz, -63, -110, 134, 174),
    );
  }
}
