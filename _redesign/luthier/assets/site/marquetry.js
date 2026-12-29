/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The rosette is built as a ring of diamonds. Its outer lines follow the
// same ebony, green heart, rosewood and shell as the edge binding.
import { PI, TAU, random, place, line, brush, wash, bloom, spray } from './paintbox.js';
import { bark, ebony, wine, flax, gold, ink, lake, milk, reed, metal, pearl, texture } from './tonewood.js';

export function circles(c, x, y, r, channels) {
  c.beginPath();
  for (const [width, ink] of channels) {
    c.beginPath();
    c.arc(x, y, r - width / 2, 0, TAU);
    c.strokeStyle = ink;
    c.lineWidth = width;
    c.stroke();
    r -= width;
  }
}
export function rosette(c) {
  const rand = random(1092);
  reed(c, 0, 0, 169, ebony);
  circles(c, 0, 0, 171, [
    [1.6, '#874525'],
    [2.5, ebony],
    [1, milk],
    [2, ebony],
    [2, gold],
    [1.5, wine],
    [1.15, milk],
    [2, lake],
    [2, ebony],
    [1.7, gold],
    [4.4, '#883726'],
    [1.1, milk],
    [2, ebony],
    [2.8, flax],
  ]);
  const facet = new Path2D('M0-151L21-133L0-113L-21-133Z');
  const star = new Path2D('M0-148L4-137L15-132L4-129L0-117L-4-129L-15-132L-4-137Z');
  const leaf = new Path2D('M0-142L4-133L0-124L-4-133Z');
  c.save();
  for (let j = 0; j < 21; j++) {
    brush(c, facet, j % 2 ? '#476852' : '#84391c', ebony, 2.55);
    brush(c, star, j % 3 ? milk : '#b4dec3', ebony, 0.83);
    brush(c, leaf, wine);
    reed(c, 0, -133, 2.61, flax);
    c.rotate(PI / 21);
    brush(c, star, lake, ebony, 1.35);
    brush(c, leaf, j % 2 ? flax : '#a0cfbb');
    c.rotate(PI / 21);
  }
  c.restore();
  const vine = new Path2D('M0-151L7-156H3L-3-151ZM-2-118 6-112H2L-5-118Z');
  c.save();
  for (let j = 0; j < 126; j++) {
    brush(c, vine, j % 3 ? '#ffe5ae' : '#f89360');
    c.rotate(TAU / 126);
  }
  c.restore();
  const circle = new Path2D();
  circle.arc(0, 0, 167, 0, TAU);
  c.save();
  c.clip(circle);
  texture(c, -169, -169, 337, 337, 0.27);
  spray(c, rand, 760, -169, -169, 338, 338, '#23090e42', 1.3);
  c.restore();
  circles(c, 0, 0, 116, [
    [1.4, flax],
    [2.4, ebony],
    [2, gold],
    [1.65, wine],
    [3, milk],
    [2, ebony],
    [1, flax],
  ]);
  // Back strip, laths and the low brace seen in the darkness.
  const hole = new Path2D();
  hole.arc(0, 0, 102.7, 0, TAU);
  c.save();
  c.clip(hole);
  reed(c, 0, 0, 104, bloom(c, 29, 27, 149, '#74402b', '#4e211a', '#200e12', '#0b070c'));
  texture(c, -111, -111, 224, 224, 0.28);
  brush(c, 'M-102 23H103V46H-102Z', wash(c, 0, 24, 0, 48, '#55261a', '#975128', '#411a13'));
  line(c, 'M-101 24H104M-56-83V88', '#c9693275', 3);
  brush(c, 'M-55-102L-44 103H-26V-102Z', wash(c, -55, 0, -26, 0, '#77361e', '#994928', '#361211', '#120a0f'));
  reed(c, 9, 4, 127, bloom(c, 23, 14, 123, '#170c0e11', '#0c070d5e', '#0b0509f3'));
  c.restore();
  line(c, 'M-91 43A103 103 0 0 0 85 56', flax, 1.8);
}
export function scallop(c, shape) {
  for (const [w, ink] of [
    [29, '#220c10'],
    [26, '#64301d'],
    [23, '#a05e2f'],
    [22, milk],
    [16, ebony],
    [14, lake],
    [11.8, gold],
    [10.2, ebony],
    [8, '#e49c46'],
    [6, '#b6541b'],
    [3, flax],
  ])
    line(c, shape, ink, w);
  c.save();
  c.setLineDash([6, 8, 4, 3]);
  line(c, shape, ink, 7.5);
  line(c, shape, '#d9e1b4', 2.7);
  c.restore();
}
function knot(c, x, y, k) {
  place(c, x, y, 0, k, () => {
    brush(c, 'M0-21Q7-8 22 0Q7 7 0 21Q-6 7-22 0Q-7-8 0-21Z', pearl(c, -24, 0, 43, 0), ebony, 2.7);
    brush(c, 'M0-14L11 0 0 14-11 0Z', lake, bark, 2);
    reed(c, 0, 0, 5, metal(c, -5, 0, 10, 0));
  });
}
// Two acanthus leaves, cut from darker pear wood. The small stem curls
// inwards at the tip so that neither point lifts away under the finish.
export function tendril(c) {
  const shape =
    'M-4 0C39 2 82-19 101-56Q122-95 167-87C136-78 134-55 127-38Q115-6 77-5Q117-13 109-44C84-14 57 2-4 7Z';
  brush(c, shape, bark, wine, 1.7);
  brush(c, 'M89-44Q94-79 130-87Q102-74 89-44M116-25Q131-56 179-48Q136-47 116-25', lake);
  const curl = 'M44 1Q86-11 93-56Q103-101 152-103Q202-103 188-61Q180-36 160-49Q147-59 163-70';
  line(c, curl, milk, 5.4);
  line(c, curl, wine, 3.3);
  knot(c, 161, -65, 0.34);
  knot(c, 51, -18, 0.53);
  line(c, 'M37-8Q46-36 82-52M13-6Q23-26 45-28', wine, 3.8);
  brush(c, 'M65-38Q65-64 89-67Q89-50 65-38Z', bark);
}
export function motif(c, x, y, k = 1) {
  place(c, x, y, 0, k, () => {
    for (const sign of [-1, 1]) {
      c.save();
      c.scale(sign, 1);
      tendril(c);
      c.restore();
    }
    knot(c, 0, 0, 1.1);
    knot(c, 0, -33, 0.48);
  });
}
export function shells(c, n, k = 1) {
  place(c, 0, 0, 0, k, () => {
    for (let j = 0; j < n; j++) {
      knot(c, 0, -114, 0.68);
      c.rotate(TAU / n);
    }
  });
}
