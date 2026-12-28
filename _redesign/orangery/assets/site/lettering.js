/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Large green serif letters cast onto the glass, each face carrying a tracery of leaf veins.

import words from './words.js';
import { sin, cos, min, random, wash, bloom, line } from './paintbox.js';
import { ink, cream, pine, print, dash, spot } from './palette.js';

function carve(c, text, base, size, width, k) {
  c.font = '740 ' + size + 'px "Playfair Display", Georgia';
  c.textBaseline = 'alphabetic';
  c.textAlign = 'center';
  const m = c.measureText(text);
  const fit = min(1, width / (m.width || 1));
  const cap = m.actualBoundingBoxAscent;
  c.save();
  c.translate(0, base);
  c.transform(fit, 0, k, 1, 0, 0);
  c.lineJoin = 'round';
  c.strokeStyle = '#69361142';
  c.lineWidth = 17;
  c.strokeText(text, 7, 12);
  c.strokeStyle = ink;
  c.lineWidth = 14;
  c.strokeText(text, 1.3, 6.4);
  c.strokeStyle = cream;
  c.lineWidth = 12;
  c.strokeText(text, 0, 0);
  c.strokeStyle = '#c69e51';
  c.lineWidth = 5.4;
  c.strokeText(text, 0, 0);
  c.fillStyle = wash(c, 0, -cap, 13, 6, '#1b4528', '#0d3628', '#255637', '#083e2e', '#153422');
  c.fillText(text, 0, 0);
  c.restore();
}
function monogram(c) {
  const [first, ...last] = words.name.split(/\s+/);
  const surname = last.join(' ');
  carve(c, first, surname ? -42 : 87, 287, 968, -0.014);
  if (surname) carve(c, surname, 192, 288, 826, -0.079);
  c.save();
  c.globalCompositeOperation = 'source-atop';
  const r = random(41817);
  // Hairlines turn through the painted faces like the veins of a leaf.
  for (let j = 0; j < 125; j++) {
    const x = 986 * (r() - 0.5);
    const y = -227 + r() * 387;
    const d = j % 2 ? 1 : -1;
    const stem = new Path2D();
    stem.moveTo(x, y);
    stem.quadraticCurveTo(x + 27 * d, y - 42, x + 86 * d, y - 90);
    line(c, stem, '#e4e58338', 1.66);
    for (let n = 0; n < 6; n++) {
      dash(c, x + d * n * 8, y - n * 10, x + d * (n * 8 + 20), y - n * 9 - 3, '#ddf4af26', 1.24);
    }
  }
  for (let j = 0; j < 7294; j++) {
    c.fillStyle = j % 3 ? '#fbffc924' : '#0b310b43';
    c.fillRect((r() - 0.5) * 981, (r() - 0.5) * 553, 0.69 + r() * 2.8, 0.8 + 2 * r());
  }
  c.restore();
}
function curl(c, start, c1, c2, end, w, sign, plant) {
  const p = new Path2D();
  p.moveTo(...start);
  p.bezierCurveTo(...c1, ...c2, ...end);
  line(c, p, pine, w + 2.37);
  line(c, p, '#789538', w);
  const [x, y] = end;
  for (let j = 0; j < 4; j++) {
    plant.leaf(
      c,
      x - 10 * sign,
      y,
      sign === 1 ? -1.71 + j * 0.83 : 1.53 + j * 0.83,
      37 + j * 7,
      (j + 1) % 4,
      0.91,
    );
  }
}
function sprouts(c, plant) {
  curl(c, [-459, 19], [-556, 142], [-444, 235], [-292, 203], 6, 1, plant);
  curl(c, [274, 219], [405, 233], [487, 127], [450, 22], 4, -1, plant);
  curl(c, [229, -255], [378, -316], [437, -227], [395, -190], 5, 1, plant);
  curl(c, [-201, -208], [-321, -356], [-434, -244], [-444, -211], 4, -1, plant);
  const vines = [
    [-438, 167, 3.62],
    [-475, 104, 4.56],
    [410, 167, -0.51],
    [369, 199, 0.34],
    [-388, 201, -3.64],
    [410, 164, 4.91],
    [347, -251, -0.38],
    [-361, -258, -2.56],
    [-435, -237, 3.4],
  ];
  for (const [x, y, a] of vines) {
    plant.leaf(c, x, y, a, 95, 1, 0.66);
    plant.leaf(c, x, y, a + 0.65, 74, 3, 0.79);
    plant.leaf(c, x, y, a - 0.69, 66, 0, 0.94);
  }
}
const heads = [
  [-453, 144, 44, 0.23],
  [-406, 194, 26, 1.7],
  [411, 156, 38, 0.93],
  [458, 86, 31, 1.1],
  [365, -248, 41, 1.65],
  [-424, -239, 39, 0],
  [-341, 219, 21, 1.13],
];
export function lettering(plant) {
  const name = print(1064, 606, monogram, 1.18);
  const scroll = print(1104, 684, (c) => sprouts(c, plant), 0.98);
  return (c, t, rise) => {
    c.save();
    c.scale(1, 0.65);
    spot(c, 0, -9, 706, bloom(c, 0, -9, 706, '#fffff1cb', '#fffcc597', '#fff5ac00'));
    c.restore();
    scroll(c);
    name(c);
    for (let j = 0; j < heads.length; j++) {
      const [x, y, r, a] = heads[j];
      const s = 0.86 + 0.09 * cos(0.63 * t + j) + 0.32 * rise;
      plant.flower(c, x, y, r * s, a + 0.106 * sin(t * 0.64 + j) + rise * 0.41, j % 2);
      if (j % 2 === 0) plant.flower(c, x + 31, y - 27, r * 0.62 * s, a + 1.21);
    }
  };
}
