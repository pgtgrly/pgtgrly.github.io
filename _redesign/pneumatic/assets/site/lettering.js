/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Raised enamel lettering on the station front. The brass trim and
// the cast shadow turn at the same angle as the end returns.
import { min, max, brush, line, wash } from './paintbox.js';
import { night, amber, brass, enamel, rail, bolt } from './metal.js';

function capitals(c, name) {
  const chars = Array.from(name.toUpperCase());
  c.font = '700 116px "Josefin Sans",sans-serif';
  c.textBaseline = 'alphabetic';
  const { actualBoundingBoxAscent: a, actualBoundingBoxDescent: d } = c.measureText(name.toUpperCase());
  const gaps = chars.map((ch) => c.measureText(ch).width);
  const space = chars.length > 11 ? 2.85 : 6.5;
  const width = gaps.reduce((a, w) => a + w + space, 0) - space;
  c.save();
  const k = min(1.07, 754 / max(1, width));
  const tall = min(1.12, 87 / max(1, a + d));
  c.translate(0, -2);
  c.scale(k, tall);
  c.translate(-width * 0.5, (a - d) * 0.5);
  const light = wash(c, 0, -a, 0, d, '#fffbe0', '#fff4b1', '#efc26b');
  const base = wash(c, 0, -a * 0.5, 0, d + 9, '#de8945', '#95552e', '#feaf4f');
  for (let j = 0; j < chars.length; j++) {
    const ch = chars[j];
    c.fillStyle = '#071e2d';
    c.fillText(ch, 5, 8);
    c.fillStyle = base;
    for (let k = 4; k > 0; k -= 1) c.fillText(ch, 0.48 * k, k);
    c.fillStyle = light;
    c.fillText(ch, 0, 0);
    c.translate(gaps[j] + space, 0);
  }
  c.restore();
}

const rim = new Path2D(
  'M-435 -65H-169L-155 -77H155L169 -65H435V-47H458V47H435V65H169L155 77H-155L-169 65H-435V47H-458V-47H-435Z',
);
export function frontage(c, name) {
  c.save();
  c.translate(0, -57);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    for (let n = 0; n < 5; n++) {
      const x = 454 + n * 10,
        w = 74 - n * 7;
      rail(c, x - 44, -49 + n * 19, w, 18, n % 2 === 0);
    }
    c.restore();
  }
  c.save();
  c.translate(0, 17);
  brush(c, rim, '#153742', night, 3);
  c.restore();
  brush(c, rim, enamel(c, 0, -68, 0, 151), night, 4);
  line(c, rim, brass(c, 0, -77, 0, 152), 8);
  c.save();
  c.scale(0.984, 0.876);
  brush(c, rim, wash(c, -31, -65, 20, 80, '#124955', '#124756', '#0b3441', '#0a2535'), '#082637', 2);
  line(c, rim, amber, 1.2);
  c.restore();
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    for (let j = 0; j < 3; j++) {
      c.save();
      c.translate(406 + 11 * j, 0);
      c.scale(0.84 - j * 0.111, 1 - j * 0.151);
      brush(c, 'M0 -32L14 0L0 32L7 0Z', brass(c, 0, -33, 0, 64));
      c.restore();
    }
    for (let y of [-51, 51]) bolt(c, 419, y, 3.5);
    c.restore();
  }
  capitals(c, name);
  c.restore();
}
