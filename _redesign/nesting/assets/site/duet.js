/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bellows spread as one persistent folded sheet. The hands have
// to move with the two ends, independently of the turn of the doll.
import { sin, place, paper, wash, oval, line, brush } from './paintbox.js';
import { night, deep, cherry, scarlet, chalk, gold, brass, gilt, grain } from './petals.js';
import { blossom } from './stems.js';
import { small, action } from './turning.js';
import { stage, wings } from './stagecraft.js';
import { shade } from './shelf.js';
function balalaika(c) {
  c.translate(144, 158);
  c.rotate(-0.17);
  const neck = 'M-23 46L130-121L153-99L-1 64Z';
  brush(c, neck, night, deep, 6);
  for (let j = 0; j < 9; j++) {
    const x = 18 + j * 11;
    const y = 4 - j * 12;
    const fret = new Path2D();
    fret.moveTo(x, y);
    fret.lineTo(x + 21, y + 17);
    line(c, fret, brass, 3.2);
  }
  brush(c, 'M109-110L137-131L171-108L136-87Z', gilt(c, 122, -138, 139, -88), deep, 4);
  for (const [x, y] of [
    [118, -121],
    [131, -133],
    [146, -88],
  ])
    oval(c, x, y, 7, 7, chalk, 0, deep, 3);
  const body = 'M-125-99L70-53L33 118Z';
  line(c, body, deep, 15);
  brush(c, body, wash(c, -57, -84, 23, 105, '#f27924', '#ffe997', '#e5a02a', '#94282b'), gold, 7);
  c.save();
  c.clip(new Path2D(body));
  grain(c, -143, -124, 246, 255, 0.7);
  c.restore();
  line(c, 'M-105-87L61-47L28 100Z', brass, 4);
  oval(c, 17, -11, 27, 27, deep, 0, cherry, 6);
  oval(c, 17, -11, 20, 20, night, 0, gold, 3);
  line(c, 'M-42 14L-5 56', deep, 9);
  blossom(c, -58, -46, 0.45, 0.52, 4);
  for (let j = 0; j < 3; j++) {
    c.save();
    c.translate(6 * j, 6 * j);
    line(c, 'M-38 30L133-119', chalk, 2.1);
    c.restore();
  }
}
function end(c, right) {
  c.translate(37, 75);
  const outline = 'M-27-55Q-26-68 0-68Q24-68 28-59V58Q20 70 0 70Q-25 70-27 56Z';
  brush(c, outline, gilt(c, -18, -53, 23, 32), deep, 6);
  if (right) {
    c.save();
    c.translate(-15, 0);
    for (let i = -3; i <= 3; i++) {
      const y = 16 * i;
      c.fillStyle = chalk;
      c.fillRect(0, y - 7, 31, 14);
      c.fillStyle = cherry;
      c.fillRect(0, y, 20, 3);
      if (i !== 0 && i !== 3) {
        c.fillStyle = night;
        c.fillRect(0, y + 3, 20, 7);
      }
    }
    c.restore();
  } else {
    oval(c, 0, -9, 21, 49, cherry, 0, brass, 3);
    for (const x of [-8, 8]) for (let i = 0; i < 5; i++) oval(c, x, i * 17 - 42 + (x + 8) * 0.5, 5, 5, chalk);
  }
}
function folds(c) {
  c.translate(105, 65);
  brush(c, 'M-101-53H101V55H-101Z', night, deep, 6);
  for (let j = -5; j <= 5; j++) {
    c.save();
    c.translate(j * 18, 0);
    brush(
      c,
      'M-9-52L0-59L9-52V54L0 59L-9 54Z',
      wash(c, -8, 0, 8, 0, deep, '#c6232c', scarlet, deep),
      deep,
      2,
    );
    line(c, 'M0-54V54', gold, 3);
    c.restore();
  }
}
function hand(c, x, y, angle) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  oval(c, 0, 0, 23, 32, wash(c, -25, -25, 16, 22, chalk, '#ffc082', '#d26a3e'), 0, deep, 4);
  line(c, 'M-11-19Q11-8 11-19 M-12-10Q11-1 12-10', brass, 2);
  c.restore();
}
const tune = action(0.72);
let left, right, satin, box, triangle;
function prepare(s) {
  if (triangle) return;
  const d = s.low ? 0.73 : 1.18;
  left = small(0, s.low ? 0.31 : 0.5, true);
  right = small(1, s.low ? 0.31 : 0.5);
  satin = paper(210, 130, folds, d);
  box = [paper(74, 150, (c) => end(c, false), d), paper(74, 150, (c) => end(c, true), d)];
  triangle = paper(320, 307, balalaika, d);
}
export const duet = {
  prepare,
  tap(s) {
    tune.turn(s);
  },
  draw(s) {
    prepare(s);
    const { c } = s,
      t = s.calm ? 0 : s.t,
      k = tune.at(s);
    stage(s, k);
    const breathe = s.calm ? 0 : sin(3 * t);
    for (const side of [-1, 1]) shade(c, 165 * side, 193, 155, 32);
    place(c, -162, 196, -0.05 - 0.15 * k + 0.03 * breathe, 1, () => {
      left(c, 0, 0, 0.403);
      c.translate(0, -112);
      c.rotate(0.053 + 0.1 * k);
      const h = 58 + 26 * k + 11 * breathe;
      c.drawImage(satin, -h, -65, h * 2, 130);
      for (let j = 0; j < 2; j++) {
        const sign = j ? 1 : -1,
          x = (h + 23) * sign;
        c.drawImage(box[j], x - 37, -75, 74, 150);
        hand(c, x + 20 * sign, 31, sign * -0.33);
      }
    });
    place(c, 163, 196, 0.065 + 0.12 * k - 0.034 * breathe, 1, () => {
      right(c, 0, 0, 0.406);
      c.translate(-6, -111);
      c.rotate(-0.044 - 0.14 * k);
      c.drawImage(triangle, -144, -158, 320, 307);
      hand(c, 83, -87, 0.51);
      hand(c, -40 + 22 * k, -21 + 37 * k + 7 * breathe, -0.49);
    });
    wings(c, k, t);
  },
};
