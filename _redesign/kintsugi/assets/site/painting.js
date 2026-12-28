/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A flowered rim and a deep blue well. The same name is printed on the
// page in ordinary type until the plate is ready to be set on the bench.
import { paper, place, random, TAU, line, min, bloom, oval, spray } from './paintbox.js';
import {
  ring,
  pool,
  turn,
  blossom,
  chrysanthemum,
  sprig,
  waves,
  milk,
  cobalt,
  dark,
  gold,
  red,
} from './brushwork.js';
import words from './words.js';

function rim(c, r) {
  pool(c, 811, milk);
  for (const [at, ink, w] of [
    [786, gold, 16],
    [775, dark, 4],
    [766, cobalt, 7],
    [751, dark, 2],
    [733, cobalt, 4],
    [724, gold, 5],
    [524, gold, 5],
    [513, cobalt, 3],
    [504, cobalt, 6],
    [477, dark, 2],
  ])
    ring(c, at, ink, w);
  turn(c, 120, 744, 0, () => {
    line(c, 'M-18 6L-1 -6L18 6', cobalt, 3);
    oval(c, 0, 5, 3, 3, dark);
  });
  waves(c, 60, 508, dark);
  turn(c, 12, 618, -0.143, (i) => {
    const hot = i % 3 === 1;
    place(c, 0, 0, i * 0.38, 0.99, () => chrysanthemum(c, r, hot ? gold : milk, hot ? red : dark));
    for (const side of [-1, 1]) {
      line(c, 'M' + side * 36 + ' -96q' + side * 68 + ' 4 ' + side * 76 + ' 97', cobalt, 3.5);
      place(c, side * 85, -61, 0, 0.32, () => blossom(c, milk, cobalt));
    }
  });
  turn(c, 12, 620, -0.143 + TAU / 24, () => place(c, 0, 0, 0, 0.95, () => sprig(c, r)));
}
function well(c, r) {
  pool(c, 476, bloom(c, -70, -60, 610, '#153b74', '#0c2954', '#081937'));
  ring(c, 471, gold, 7);
  ring(c, 459, milk, 3);
  turn(c, 78, 450, 0, () => oval(c, 0, 0, 2.25, 6.7, gold));
  ring(c, 437, gold, 2.4);
  turn(c, 2, 337, 0, () => {
    line(c, 'M-203 32Q-121 -18 -47 5 M47 5Q121 -18 203 32', gold, 3);
    for (const sign of [-1, 1])
      for (let j = 0; j < 6; j++) {
        place(c, sign * (63 + j * 25), 1 + j * j * 0.97, sign * 0.84, 0.86, () => {
          oval(c, 0, -9, 3.2, 11, gold);
          oval(c, 14 * sign, 7, 10, 4, '#98adb5');
        });
      }
    place(c, 0, 0, 0.05, 0.56, () => blossom(c, gold, milk));
  });
  spray(c, r, 6910, -420, -405, 840, 810, '#92c2f530', 1.9);
}
function names(c) {
  const [first, ...rest] = words.name.trim().split(/\s+/);
  const rows = rest.length ? [first, rest.join(' ')] : [first];
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  c.lineJoin = 'round';
  const font = (px) => '700 ' + px + 'px "BIZ UDPMincho", serif';
  c.font = font(235);
  const scale = min(229, (758 * 235) / Math.max(...rows.map((w) => c.measureText(w).width), 1));
  c.font = font(scale);
  const metrics = rows.map((w) => c.measureText(w));
  const gap = scale * 0.194;
  let top =
    -(
      metrics.reduce((s, m) => s + m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, 0) +
      gap * (rows.length - 1)
    ) * 0.5;
  for (const [i, w] of rows.entries()) {
    const m = metrics[i];
    const y = top + m.actualBoundingBoxAscent;
    c.strokeStyle = '#030921';
    c.lineWidth = 11;
    c.strokeText(w, 3, y + 9);
    c.fillStyle = '#906631';
    c.fillText(w, 3, y + 6);
    c.strokeStyle = '#ffc660';
    c.lineWidth = 5;
    c.strokeText(w, 0, y);
    c.fillStyle = '#ffda74';
    c.fillText(w, 0, y);
    top = y + m.actualBoundingBoxDescent + gap;
  }
}
export function charger() {
  const r = random(1693);
  const n = min(
    1792,
    Math.max(924, Math.round(min(innerWidth, innerHeight) * min(2, devicePixelRatio || 1) * 1.52)),
  );
  return paper(
    1600,
    1600,
    (c) => {
      c.translate(800, 800);
      rim(c, r);
      well(c, r);
      names(c);
    },
    n / 1600,
  );
}
