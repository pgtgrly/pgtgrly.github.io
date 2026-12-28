/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Silk over a wooden proscenium. Each run of velvet is sewn from two
// different curves, with the hem pulled against the tasselled cord.
import { sin, brush, oval, line, wash, random } from './paintbox.js';
import { soot, brass, ochre, rod, star, panel, stamp, dust, cut, gold } from './prop.js';

function braid(c, shape, fat = 1) {
  const d = new Path2D(shape);
  line(c, d, '#44101d', 15 * fat);
  line(c, d, ochre, 12 * fat);
  line(c, d, '#df8c2c', 8 * fat);
  line(c, d, '#ffe495', 3 * fat);
}
function fringe(c, x, y) {
  c.save();
  c.translate(x, y);
  oval(c, 0, 3, 11, 15, gold(c, -9, 1, 10, 3), 0, soot, 2);
  brush(c, 'M-12 12H12L28 105Q0 135 -25 105Z', gold(c, -21, 0, 20, 0), ochre, 3);
  const r = random(150);
  for (let i = -10; i <= 10; i++) {
    const k = i * 2.6;
    const d = 'M' + i + ' 16Q' + k + ' 101 ' + (k + r() * 3) + ' ' + (128 - i * i * 0.135 + 13 * r());
    line(c, d, ['#eda521', ochre, '#ffdf70', '#99412a'][(i + 12) % 4], 1.9);
  }
  for (let i = 0; i < 3; i++) panel(c, -16, 13 + 6 * i, 32, 7, 3, gold(c, -14, 0, 14, 0), ochre);
  c.restore();
}

function curtain(c) {
  const folds = 'M-65 -8H284C311 194 199 439 115 528C103 591 222 696 224 859L109 900H-64Z';
  brush(
    c,
    folds,
    wash(c, -25, 153, 224, 197, '#170315', '#d00622', '#680015', '#400010', '#b81421', '#320413'),
  );
  c.save();
  c.clip(new Path2D(folds));
  const r = random(2172);
  for (let i = 0; i < 15; i++) {
    const a = -0.21 + i * 0.089;
    const x = 237 * a,
      h = 112 * a;
    const spread = 33 + 11 * sin(i * 1.8);
    const d = new Path2D();
    d.moveTo(x, -22);
    d.quadraticCurveTo(x + r() * 62, 340, h, 527);
    d.bezierCurveTo(h + 14, 626, x - 11, 759, x - 23, 923);
    d.lineTo(x + spread, 923);
    d.bezierCurveTo(x + 15, 703, h + 31, 621, h + 22, 530);
    d.quadraticCurveTo(x + spread + 29, 237, x + spread, -22);
    d.closePath();
    const shade = wash(
      c,
      x,
      16,
      h + 12,
      524,
      '#130216',
      '#b00927',
      '#ff1839',
      '#4b0012',
      '#230016',
      '#900421',
    );
    brush(c, d, shade);
    const seam = new Path2D();
    seam.moveTo(x + spread, -2);
    seam.quadraticCurveTo(x + spread + 13, 230, h + 26, 520);
    seam.bezierCurveTo(h + 13, 575, x + 29, 700, x + spread + 8, 871);
    line(c, seam, '#25000de0', 18);
    line(c, seam, '#170916b5', 9);
    line(c, 'M' + (x + 13) + ' 0Q' + (x + 18) + ' 301 ' + (h + 2) + ' 443', '#fd1b2f87', 4);
    line(c, 'M' + (h + 3) + ' 556Q' + (x - 7) + ' 731 ' + (x - 10) + ' 839', '#f00d3e96', 3 + r() * 5);
  }
  c.fillStyle = wash(
    c,
    0,
    -12,
    0,
    864,
    '#000019f6',
    '#52001467',
    '#ff501514',
    '#fc000e17',
    '#4a001a88',
    '#180010cd',
  );
  c.fillRect(-64, -8, 360, 909);
  dust(c, 392, -18, 0, 301, 880, 3900, '#00031629');
  c.restore();
  const edge = 'M269 -8C297 194 187 435 105 525C92 594 208 696 210 858';
  braid(c, edge, 1.1);
  line(c, 'M256 -5C276 187 177 430 96 520C78 600 199 697 197 857', brass, 2.1);
  braid(c, 'M-19 491Q42 539 105 529Q134 578 119 635');
  braid(c, 'M-19 502Q52 557 112 538Q140 543 147 599', 0.84);
  fringe(c, 119, 631);
  fringe(c, 147, 599);
}

function flounce(c) {
  const hem = 'M-266 -14H266L246 27Q7 262 -250 27Z';
  brush(c, hem, wash(c, -227, -14, 225, 18, '#4a0011', '#d21020', '#57001b', '#c91421', '#740014'), soot, 3);
  c.save();
  c.clip(new Path2D(hem));
  for (let j = 0; j < 9; j++) {
    const y = j * 39 - 52;
    const x = 285 - j * 3;
    const dy = j % 2 ? 36 : 48;
    const base = 'M-' + x + ' 9Q0 ' + y + ' ' + x + ' 9';
    brush(
      c,
      base + 'Q-7 ' + (y + dy) + ' -' + x + ' 8Z',
      wash(c, 0, (y - 7) * 0.5, 0, (y + dy) * 0.5, '#260012', '#96051c', '#e61928', '#54000e'),
    );
    line(c, base, '#390016ac', 4);
  }
  c.restore();
  braid(c, 'M-250 19Q7 249 246 19', 0.86);
  line(c, 'M-232 25Q7 228 230 26', brass, 2.8);
  for (let j = -29; j <= 29; j++) {
    const x = j * 7.9,
      y = 134 - x * x * 0.00187;
    rod(c, x, y, x * 0.97, y + 7 + (29 - Math.abs(j)) * 0.2, j % 2 ? brass : ochre, 3);
  }
  star(c, 0, 127, 16, 6, brass, ochre, 2);
}

export function drapes(rate) {
  return {
    wing: cut(-64, -8, 367, 915, rate, curtain),
    swag: cut(-268, -14, 535, 183, rate, flounce),
  };
}

export function part(c, b, W, H, t, narrow, open) {
  const k = H / 899;
  const q = ((narrow ? 0.59 : 0.8) * W) / 1490;
  const before = (narrow ? 0.92 : 1) * H * 0.153;
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side < 0 ? W : 0, 0);
    c.scale(side * q, k);
    stamp(c, b.wing, -183 * open, 0, -0.006 - 0.0067 * sin(t * 0.7 + side * 0.57));
    c.restore();
  }
  const u = W / 1330;
  c.save();
  c.scale(u, before / 161);
  c.translate(0, 30 - 148 * open);
  c.fillStyle = '#530517';
  c.fillRect(0, -36, 1331, 65);
  stamp(c, b.swag, 228, -12, 0.025);
  stamp(c, b.swag, 1101, -12, -0.025);
  stamp(c, b.swag, 666, -27, 0, 1.09);
  c.restore();
}
