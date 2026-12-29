/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The upper shell has to clear the lip before the little doll can rise.
// Keep both lines facing the visitor. The lower lip passes in front of her.
import { min, cos, paper, ease, oval } from './paintbox.js';
import { chalk } from './petals.js';
import { upper, lower, joint, small, action } from './turning.js';
import { shade, cloth } from './shelf.js';
let head, cup, rim, little, family, apron;
const opening = action(0.76);
function prepare(s, wide) {
  const d = s.low ? 0.73 : 1.16;
  head ??= paper(700, 659, (c) => upper(c, 0, true), d);
  cup ??= paper(700, 415, (c) => lower(c, 0, true), d);
  rim ??= paper(700, 83, joint, d);
  if (wide)
    family ??= [
      small(2, s.low ? 0.49 : 0.76, true),
      small(3, s.low ? 0.4 : 0.65),
      small(4, s.low ? 0.44 : 0.64, true),
      small(1, s.low ? 0.5 : 0.81),
    ];
  little ??= small(1, s.low ? 0.32 : 0.5);
}
function table(s, width) {
  if (apron && Math.abs(apron.span - width) < 110) return;
  if (apron) apron.width = apron.height = 1;
  apron = paper(
    width + 20,
    144,
    (c) => {
      c.translate(width * 0.5 + 10, 48);
      cloth(c, width, 0);
    },
    s.low ? 0.7 : 0.99,
  );
  apron.span = width;
}
function behind(c, k, width, time) {
  if (!family) return;
  const reach = min(797, width * 0.5 - 204);
  const spacing = min(462, reach * 0.66);
  const changes = cos(time * 1.45) * 0.03;
  for (let j = 0; j < 4; j++) {
    const side = j < 2 ? -1 : 1;
    const outer = j === 0 || j === 3;
    const size = outer ? 0.7 : 0.44;
    const x = (outer ? reach : spacing) * side;
    const y = outer ? 398 : 439;
    shade(c, x, y, size * 409, size * 78, 0.78);
    const angle = (outer ? 1 : -1) * changes + side * (0.012 + 0.093 * k);
    family[j](c, x, y, size, angle);
  }
}
export const home = {
  tap(s) {
    opening.turn(s);
  },
  draw(s, b) {
    const { c } = s,
      t = opening.at(s);
    const y = b.y + b.top - s.scroll;
    const step = min(b.w / 719, b.h / 1034);
    const width = min(2260, b.w / step);
    const wide = width > 1430;
    prepare(s, wide);
    table(s, width + 26);
    c.save();
    c.translate(b.x, y - 38 * step);
    c.scale(step, step);
    c.drawImage(apron, -apron.span * 0.5 - 10, 378, apron.span + 20, 144);
    shade(c, 0, 424, 390, 85);
    if (wide) behind(c, t, width, s.calm ? 0 : s.t);
    const scale = 1 - 0.228 * t;
    c.save();
    c.translate(0, 448);
    c.scale(scale, scale);
    c.translate(0, -448);
    c.drawImage(cup, -350, 67, 700, 415);
    if (t > 0.01) {
      const k = ease((t - 0.11) / 0.89);
      c.save();
      c.beginPath();
      c.rect(-320, -321, 640, 479);
      c.clip();
      little(c, 0, 530 - 223 * k, 0.415, (1 - k) * 0.2);
      c.restore();
    }
    c.drawImage(rim, -350, 115, 700, 83);
    c.drawImage(head, -350, -472 - 245 * t, 700, 659);
    const shine = (s.calm ? 0.72 : 0.48 + 0.47 * cos(s.t * 1.49)) * 0.52;
    c.globalAlpha *= shine;
    oval(c, -192, -361 - 245 * t, 8, 15, chalk, 0.61);
    oval(c, -209, -343 - 245 * t, 4, 6, chalk, 0.61);
    c.restore();
    c.restore();
  },
};
