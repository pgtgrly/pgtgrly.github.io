/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* Two folding solar shutters. Keeping the strings intact lets the typeface
   shape ligatures and accents and lets the crew change the plate. */
import words from './words.js';
import { min, max, wash, line, brush, place, random, spray } from './paintbox.js';
import { night, steel, aqua, bone, butter, bolt, box, copper, ring, stripe } from './workshop.js';

function cells(c, x, y, w, h, cols, rows, seed) {
  const rand = random(seed);
  const cw = w / cols,
    ch = h / rows;
  box(c, x, y, w, h, 8, '#85a6b3', night, 3);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const u = x + i * cw + 1.6,
        v = y + j * ch + 1.7;
      c.beginPath();
      c.moveTo(u + 5, v);
      c.lineTo(u + cw - 8, v);
      c.lineTo(u + cw - 3, v + 5);
      c.lineTo(u + cw - 3, v + ch - 8);
      c.lineTo(u + cw - 8, v + ch - 3);
      c.lineTo(u + 5, v + ch - 3);
      c.lineTo(u, v + ch - 8);
      c.lineTo(u, v + 5);
      c.closePath();
      c.fillStyle = rand() > 0.52 ? '#142854' : '#12365a';
      c.fill();
      c.strokeStyle = '#aadee85e';
      c.lineWidth = 1.4;
      c.stroke();
      c.fillStyle = '#70cee238';
      for (let k = 1; k <= 4; k++) c.fillRect(u + 5, v + ((ch - 3) * k) / 5, cw - 13, 1);
      c.fillStyle = '#dca78692';
      c.fillRect(u + cw / 2 - 2, v, 0.9, ch - 3);
      c.fillStyle = '#57cff029';
      c.fillRect(u + cw * 0.3, v, cw * 0.26, ch - 3);
    }
  }
  c.save();
  box(c, x, y, w, h, 8);
  c.clip();
  c.fillStyle = wash(
    c,
    x,
    y,
    x + w * 0.8,
    y + h,
    '#208fa99e',
    '#70d0e300',
    '#0d21417f',
    '#17416c00',
    '#6ee0df66',
  );
  c.fillRect(x, y, w, h);
  for (const i of [0.2, 0.72, 0.79]) {
    c.fillStyle = i === 0.2 ? '#76dae650' : '#dafbfc28';
    c.beginPath();
    c.moveTo(x + w * i, y);
    c.lineTo(x + w * i + w * 0.075, y);
    c.lineTo(x + w * i - h * 0.58 + w * 0.075, y + h);
    c.lineTo(x + w * i - h * 0.58, y + h);
    c.closePath();
    c.fill();
  }
  c.restore();
}
function enamel(c, text, y, width, cap, maker = false) {
  c.font = '400 160px Michroma, sans-serif';
  c.textBaseline = 'alphabetic';
  c.textAlign = 'left';
  const m = c.measureText(text);
  const span = max(m.width, m.actualBoundingBoxRight + m.actualBoundingBoxLeft, 1);
  const height = max(1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent);
  const scale = min(1.38, width / span);
  const rise = min(1.38, cap / height, scale * 1.24);
  c.save();
  c.translate(
    (-m.width * scale) / 2,
    y + (rise * (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent)) / 2,
  );
  c.scale(scale, rise);
  // Imitate a routed bevel without tracing and tessellating the font.
  // The top edge catches light, the lower copper rail is in shadow.
  const at = (dy, fill, stroke, weight) => {
    if (stroke) {
      c.lineWidth = weight;
      c.strokeStyle = stroke;
      c.strokeText(text, 0, dy);
    }
    c.fillStyle = fill;
    c.fillText(text, 0, dy);
  };
  at(13, '#211916', '#08121f', 28);
  at(8, copper, night, 21);
  at(8, '#a6412a', '#aa4326', 12);
  at(3, '#dfa54c', '#ff9f4b', 10);
  at(0, bone, '#231713', 5);
  at(
    -2,
    wash(
      c,
      0,
      -m.actualBoundingBoxAscent,
      0,
      m.actualBoundingBoxDescent,
      '#fffefa',
      maker ? '#efffff' : '#fff4d0',
      maker ? '#bfeeff' : '#ffde8f',
      maker ? '#d5f3ef' : '#fff5c9',
    ),
    '#ffffe7',
    3,
  );
  c.restore();
  return span * scale;
}
const frame = 'M-482-210L-434-231H440L484-207V174L442 213H-442L-482 176Z';
function shutter(c) {
  const [first = '', ...family] = (words.name || '').trim().split(/\s+/);
  const lower = family.join(' ');
  const name = first.toUpperCase(),
    tail = lower.toUpperCase();
  const rand = random(1583);
  // Paired side channels cast a small shadow below the cells.
  place(c, 5, 18, 0, 1, () => brush(c, frame, '#613329', night, 12));
  brush(c, frame, steel(c, 0, -233, 33, 210), night, 10);
  line(c, 'M-461-211L-433-225H438L476-206V143', '#fff6bc', 6);
  line(c, 'M-477 177L-442 208H439L477 172', '#947761', 11);
  cells(c, -449, -193, 898, 363, 14, 6, 511);
  box(c, -448, -193, 896, 363, 9, null, night, 4);
  // The contact fingers follow the bevel, not the lettering.
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    box(c, 451, -134, 39, 238, 9, '#a44b29', night, 5);
    box(c, 459, -125, 21, 222, 4, '#fd913c', night, 3);
    for (let j = 0; j < 8; j++) box(c, 459, -116 + j * 27, 21, 14, 1, '#ffca70');
    for (let j = 0; j < 2; j++) {
      const y = j * 202 - 205;
      box(c, 445, y, 44, 51, 4, steel(c, 445, 0, 485, 0), night, 3);
      bolt(c, 467, y + 25, 9, 1.07);
    }
    for (const x of [46, 235, 382]) {
      bolt(c, x, -211, 6, rand() * 3);
      bolt(c, x, 191, 7, rand() * 3);
    }
    box(c, 75, 181, 145, 18, 4, '#753a26', night, 3);
    for (let i = 0; i < 9; i++) box(c, 80 + i * 15.5, 183, 10, 14, 1, '#ef9d57');
    line(c, 'M251-213H332L340-220H415', night, 3.2);
    box(c, 245, 183, 68, 11, 3, '#28354a', night, 1.5);
    c.restore();
  }
  box(c, -112, -240, 224, 36, 7, steel(c, 0, -240, 0, -201), night, 4.2);
  stripe(c, -77, -233, 154, 23);
  bolt(c, -97, -223, 7, 0.65);
  bolt(c, 97, -223, 7, 2.7);
  spray(c, rand, 590, -445, -194, 891, 376, '#ffffeb44', 1.05);
  if (tail) {
    enamel(c, name, -100, 816, 131, true);
    const footprint = enamel(c, tail, 66, 752, 137);
    if (footprint < 616) {
      // Two conductors run outwards from the centre clamp.
      for (const sign of [-1, 1]) {
        c.save();
        c.scale(sign, 1);
        const x = footprint / 2 + 21;
        box(c, x, 49, 415 - x, 7, 1, butter, night, 1.7);
        box(c, x + 10, 69, 405 - x, 7, 1, aqua, night, 1.7);
        ring(c, 405, 52, 8, bone, night, 2.8);
        ring(c, 405, 73, 7, aqua, night, 2.8);
        c.restore();
      }
    }
  } else enamel(c, name, -18, 814, 210, true);
}
export function array(stamp, scale) {
  return stamp(1010, 508, scale, shutter);
}
