/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A hand stamp with two return springs. The next calling card turns out of the stack under the die.
import words from './words.js';
import { place, shadow, wash, bloom, line, oval, brush, sin, cos, PI, TAU, ease } from './paintbox.js';
import {
  impression,
  seat,
  rod,
  block,
  screw,
  nut,
  scratch,
  gold,
  red,
  nickel,
  black,
  NIGHT,
} from './iron.js';
import { initials, sun, setType, badge, acanthus, ink as inks } from './poster.js';
import { cycle } from './cycle.js';

function emblem(c, i, x, y, size, a, b) {
  if (i === 0) sun(c, x, y, size, a);
  else if (i === 1) place(c, x, y, 0, size / 38, () => badge(c, 0, 0, a, b));
  else place(c, x, y, 0, size / 57, () => acanthus(c, 0, 0, a, b));
}
function card(stock, edition) {
  const [ink, lineInk] = inks[edition];
  const lobes = [19, 10, 34][edition];
  return impression(554, 332, (c) => {
    c.translate(18, 16);
    shadow(c, 11, 5, 8, '#0b04036c');
    c.fillStyle = '#815832';
    c.fillRect(2, 1, 511, 284);
    c.shadowColor = '#0000';
    c.drawImage(stock, 0, 0, 510, 281);
    c.translate(255, 140);
    c.strokeStyle = ink;
    c.lineWidth = 2.6;
    c.strokeRect(-239, -123, 478, 246);
    c.lineWidth = 1.2;
    c.strokeRect(-233, -117, 466, 234);
    for (const a of [-1, 1]) for (const b of [-1, 1]) emblem(c, edition, a * 218, b * 102, 12, lineInk, ink);
    for (let j = 0; j < 18; j++) {
      c.beginPath();
      for (let i = 0; i <= 320; i++) {
        const phi = (TAU * i) / 320,
          k = phi * lobes + (j * TAU) / 18;
        const r = 146 + 16 * cos(k) + 16 * sin((edition + 2) * phi + j * 0.73);
        c.lineTo(cos(phi) * r, sin(phi) * (0.37 * r + 5) - 21);
      }
      c.closePath();
      c.strokeStyle = ink;
      c.lineWidth = 0.91;
      c.stroke();
    }
    oval(c, 0, -21, 99, 68, '#f3e5bc', 0, ink, 2);
    setType(c, initials, 0, -21, 116, 73, ink);
    for (const x of [-1, 1]) {
      emblem(c, edition, x * 191, -21, 19, lineInk, ink);
      line(c, 'M' + x * 202 + ' 58H' + x * 146, lineInk, 2.5);
    }
    setType(c, words.name.toUpperCase(), 0, 83, 289, 33, lineInk);
    scratch(c, -236, -117, 464, 227, 860, 417);
  });
}
function stamp() {
  return impression(456, 288, (c) => {
    c.translate(228, 255);
    rod(c, -181, -18, 362, 27, black);
    block(c, -200, -43, 400, 36, 7, wash(c, 0, -42, 0, -7, ...gold), NIGHT, 3);
    block(c, -166, -76, 332, 42, 9, wash(c, -160, -54, 166, -48, ...red), NIGHT, 2.5);
    for (const x of [-129, 129]) {
      nut(c, x, -57, 14, nickel, 0.71);
      screw(c, x * 0.5, -17, 5.1, x * 0.01);
    }
    rod(c, -94, -93, 188, 23, gold);
    brush(
      c,
      'M-75 -89Q-29 -149 -78 -152L78 -152Q29 -149 75 -89Z',
      wash(c, -67, -139, 63, -140, ...red),
      NIGHT,
      3.2,
    );
    oval(
      c,
      0,
      -174,
      117,
      56,
      bloom(c, -47, -216, 131, '#ffd790', '#df5322', '#9d220b', '#5a1609'),
      0,
      NIGHT,
      3,
    );
    oval(c, -23, -201, 59, 12, '#ffd9b985', -0.074);
    line(c, 'M-87 -173Q-62 -131 42 -151', '#ffbf7558', 2.4);
    oval(c, 72, -153, 13, 6, '#fdb1658a', -0.22);
  });
}
function spring() {
  return impression(56, 164, (c) => {
    rod(c, 19, 8, 18, 146, nickel, true);
    for (let i = 0; i < 8; i++) {
      const y = 9 + i * 18.25;
      place(c, 28, y, 0.28, 1, () => rod(c, -22, 0, 44, 6, black));
      place(c, 28, y + 8, -0.28, 1, () => rod(c, -22, 0, 44, 6, nickel));
    }
  });
}
// The stock leaves the die nearly edge-on. The upper edge drops forward
// first. Only the card under pressure carries the new impression.
function feed(c, stock, proofs, die, age) {
  const inking = ease(age / 0.28);
  const reveal = ease((age - 0.405) / 0.83);
  const settle = ease((age - 0.27) / 0.56) * (1 - ease((age - 0.76) / 0.47));
  if (reveal < 1)
    place(c, 4 + 21 * settle, 142 + 4 * settle, -0.099 + 0.23 * settle, 1, () => {
      c.drawImage(proofs[die.previous], -273, -156, 554, 332);
    });
  if (age <= 0) return;
  const swing = sin(reveal * PI);
  const x = 4 * reveal + 43 * swing;
  const y = -60 + 63 * inking + 139 * reveal;
  place(c, x, y, 0.18 * swing - 0.099 * reveal, 1, () => {
    c.scale(0.72 + 0.28 * reveal, 0.03 + 0.18 * inking + 0.79 * reveal);
    if (age < 0.31) c.drawImage(stock, -255, -140, 510, 281);
    else c.drawImage(proofs[die.current], -273, -156, 554, 332);
  });
}
export function cards(stock, wheel) {
  const proofs = inks.map((_, i) => card(stock, i));
  const die = cycle(inks.length, 1.26);
  const handle = stamp(),
    coil = spring();
  function draw(s) {
    const { c } = s,
      t = s.calm ? 0 : s.t;
    const age = die.progress(s) * 1.26;
    const press = ease(age / 0.31) * (1 - ease((age - 0.32) / 0.49));
    wheel(c, 3, -246, -61, 130, -0.088 * t + press * 0.71);
    wheel(c, 0, 222, -48, 141, t * 0.19 - 0.82 * press);
    seat(c, -319, 35, 638, 203, 32, '#367963', '#153026', 11);
    rod(c, -292, 169, 584, 32, gold);
    for (const d of [-1, 1]) {
      block(c, 251 * d - 27, -122, 54, 207, 14, wash(c, 230 * d, 0, 272 * d, 0, ...gold), NIGHT, 2.1);
      nut(c, d * 251, 51, 17, nickel, -0.39);
      nut(c, d * 251, -94, 17, nickel, 0.57);
      c.drawImage(coil, d * 220 - 28, -100 + 72 * press, 56, 164 - 72 * press);
    }
    for (let i = 0; i < 3; i++) {
      place(c, sin(i * 1.76) * 35, 129 + i * 4, 0.113 * cos(i * 4.4), 1, () =>
        c.drawImage(proofs[i], -273, -156, 554, 332),
      );
    }
    feed(c, stock, proofs, die, age);
    place(c, 0, -61 + 80 * press, -0.02 * sin(t * 1.17), 1, () => {
      c.save();
      shadow(c, 15, 4, 12);
      c.drawImage(handle, -228, -255, 456, 288);
      c.restore();
    });
  }
  return { tap: die.tap, draw };
}
