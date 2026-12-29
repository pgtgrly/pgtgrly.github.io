/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// In a painted face the lids and lashes are a single tapered brushstroke.
// The long second stroke above the brow sits partly under the scarf.
import { sin, PI, oval, bloom, wash, line, brush } from './paintbox.js';
import { deep, night, cherry, chalk, gold, apricot, gilt } from './petals.js';
const black = '#261921',
  milk = '#fff4dc';
const contour =
  'M-162-44Q-155-153-18-162Q92-164 143-93Q192 1 141 77Q84 155-10 143Q-123 139-156 52Q-179 9-162-44Z';
function curls(c, style) {
  const fair = style % 2 === 0;
  const dark = fair ? '#9f4319' : '#391923',
    mid = fair ? '#ed8519' : '#70342b',
    light = fair ? '#ffdc55' : '#b55c36';
  const pigment = wash(c, -21, -188, 16, 11, dark, mid, light, mid, dark);
  const cap = 'M-178 19Q-145 8-144-24Q-46-29-8-99Q31-32 130-12Q149 21 179 10Q203-186-3-179Q-178-183-178 19Z';
  brush(c, cap, pigment, dark, 5);
  for (const flip of [-1, 1]) {
    c.save();
    c.scale(flip, 1);
    for (let j = 0; j < 7; j++) {
      const lock = new Path2D();
      lock.moveTo(5 + 11 * j, -156);
      lock.quadraticCurveTo(9 + 14 * j, -84 - j * 7, 111 + 6 * j, -22 - 7 * j);
      line(c, lock, dark, 8 - j * 0.68);
      c.translate(-3, -4);
      line(c, lock, light, 4 - j * 0.29);
      c.translate(3, 4);
    }
    brush(c, 'M98-81C160-92 176-12 139-10Q119-11 127-31Q146-25 142-44Q133-73 98-81Z', pigment, dark, 3);
    line(c, 'M129-77Q165-61 152-28', light, 5);
    c.restore();
  }
  if (style % 3 === 0) {
    const curl =
      'M-12-148C75-175 93-75 48-66Q3-58 7-101Q15-130 45-113Q22-105 39-86Q84-94 39-131Q20-143-12-148Z';
    brush(c, curl, pigment, dark, 4);
    line(c, 'M25-145Q75-131 59-86Q44-61 23-84', light, 5);
  }
}
function eye(c, variant, x, y, closed) {
  c.save();
  c.translate(x, y);
  brush(c, 'M-30-24 Q-2-57 39-31Q8-44-30-24Z', deep);
  if (closed) {
    brush(c, 'M-35-1 Q-2 28 43-7Q38-3 44 2Q37 4 34 3Q37 10 40 14L26 7Q-8 31-35-1Z', black);
  } else {
    const iris = ['#22718c', '#613829', '#35746a'][variant % 3];
    brush(c, 'M-35 7Q-8-37 37 1Q12 25-35 7Z', milk);
    oval(c, 0, -1, 16, 19, night, 0, black, 2);
    oval(c, 0, 1, 14, 14, iris);
    oval(c, 0, -1, 9.5, 12, black);
    oval(c, -4, -9, 5.7, 6.7, milk);
    oval(c, 6, 8, 3, 3, chalk);
    brush(
      c,
      'M-33 6Q-14-24 18-21Q37-19 43-32Q45-22 37-16Q47-19 52-22Q50-12 42-10Q50-10 55-12Q51-3 37 1Q-2-32-33 6Z',
      black,
    );
    line(c, 'M-19 13 Q1 20 23 11', deep, 2);
  }
  c.restore();
}
export function portrait(c, style, closed = false) {
  c.save();
  brush(c, contour, bloom(c, -51, -28, 211, '#fff9d5', '#ffd8a9', '#ffb282', '#d75730'), deep, 12);
  c.save();
  c.clip(new Path2D(contour));
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    oval(c, 99, 54, 56, 47, bloom(c, 102, 58, 53, '#ea271eaa', '#ff5344ad', '#ff533900'));
    for (let i = 0; i < 5; i++) oval(c, 79 + 10 * (i % 3), 46 + i * 4, 2.3, 2, i % 3 ? '#cc582e' : milk);
    eye(c, style, 65, -2, closed);
    c.restore();
  }
  brush(c, 'M-1 8Q-12 32-8 40L3 40Z', '#f89a61');
  line(c, 'M-15 44Q0 54 14 45', '#cc613b', 3.5);
  brush(c, 'M-32 72Q-20 68-12 64Q-3 62 0 68Q9 58 17 65Q28 72 34 69Q22 93 5 94Q-15 96-32 72Z', cherry);
  line(c, 'M-27 73Q-4 76 31 71', deep, 3);
  line(c, 'M-9 84Q0 88 8 83', '#ff9b72', 4);
  curls(c, style);
  c.restore();
  line(c, contour, gilt(c, -137, -151, 119, 147), 7);
  line(c, 'M-134-87Q-93-159-8-155', chalk, 4);
  if (style % 2) line(c, 'M-140 55Q-96 126-10 131', apricot, 3);
  c.restore();
}
export function braid(c, x, y, w, bend) {
  const seam = new Path2D();
  seam.moveTo(x - w, y);
  seam.quadraticCurveTo(x, y + 2 * bend, x + w, y);
  line(c, seam, deep, 17);
  line(c, seam, gilt(c, x - w, y, x + w, y + bend), 10);
  for (let i = -23; i <= 23; i++) {
    const a = (PI * i) / 48;
    const xx = x + sin(a) * w;
    const yy = y + (1 - sin(a) ** 2) * bend;
    oval(c, xx, yy, 6, 2.8, i % 2 ? gold : chalk, -0.7);
  }
}
