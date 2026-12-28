/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two continuous pneumatic tubes pass through each floor. Their
// collars travel with the building, their mail with the air current.
import { paper, brush, wash, PI } from './paintbox.js';
import { brass, enamel, bolt, rail, plate, night } from './metal.js';

const x = 491,
  width = 38,
  height = 439;
function trunk(c) {
  plate(
    c,
    14,
    -1,
    width,
    height + 2,
    wash(
      c,
      14,
      0,
      52,
      0,
      '#153b46',
      '#144658',
      '#448e91',
      '#74bab0',
      '#a3ddbe',
      '#9fcfd3',
      '#5ea7a0',
      '#206070',
      '#114351',
    ),
  );
  for (const y of [27, 262]) {
    rail(c, 7, y, 52, 31);
    plate(c, 8, y + 6, 50, 14, enamel(c, 8, y + 6, 50, 0), 1);
    for (const dx of [14, 52]) bolt(c, dx, y + 13, 4);
  }
  plate(c, 30, -1, 3, height + 2, '#ffffdb70');
  plate(c, 22, -1, 1, height + 2, '#f2ffd598');
}

function base(c) {
  for (const j of [-1, 1]) {
    c.save();
    c.scale(j, 1);
    brush(c, 'M126 23L478 23L478 169Z', enamel(c, 288, 4, 48, 127), night, 3);
    brush(c, 'M230 40L450 40L450 127Z', night);
    for (const y of [72, 141]) bolt(c, 465, y, 6);
    brush(c, 'M242 45L447 120L447 111Z', brass(c, 237, 31, 211, 94));
    c.restore();
  }
  rail(c, -516, 0, 1032, 19);
  rail(c, -513, 16, 1026, 21, true);
  for (let j = -8; j <= 8; j++) bolt(c, j * 61, 23, 5.62);
}

export function shafts(d) {
  return {
    tube: paper(66, height, trunk, d),
    shelf: paper(
      1050,
      183,
      (c) => {
        c.translate(525, 3);
        base(c);
      },
      d,
    ),
  };
}

export function climb(c, m, H, k, left, y, t, mail) {
  if (k <= 0 || left <= 0) return;
  c.save();
  c.translate(left, 0);
  c.scale(k, k);
  const top = H / k;
  for (const side of [-1, 1]) {
    const x1 = x * side;
    const tile = ((y % height) + height) % height;
    for (let Y = tile - height; Y < top; Y += height) {
      c.drawImage(m.tube, x1 - 33, Y, 66, height + 1);
    }
    const pos = tile + side * t * 247;
    for (let Y = (((pos % height) + height) % height) - height; Y < top + 40; Y += height) {
      c.save();
      c.translate(x1, Y);
      c.rotate((side * PI) / 2);
      c.drawImage(mail[side === 1 ? 0 : 1], -29, -16, 58, 32);
      plate(c, -26, -6, 52, 2.6, '#fff7b99e');
      c.restore();
    }
  }
  c.restore();
}
export function landing(c, m, i) {
  const floor = [632, 318, 303, 353, 356][i];
  c.drawImage(m.shelf, -525, floor - 3, 1050, 183);
}
