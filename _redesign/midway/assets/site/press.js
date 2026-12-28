/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Four exposed gears are cut to the same pitch. The two small wheels
// reverse the drive twice, turning the spools and drawing down one ticket.
import { paper, place, TAU, sin, cos, oval, brush, line, wash, ease } from './paintbox.js';
import {
  ink,
  oak,
  ivory,
  brass,
  teal,
  ruby,
  bar,
  plume,
  jewel,
  rosette,
  bulb,
  gold,
  shaft,
  velvet,
  flare,
  stake,
} from './gilt.js';
import { spool, prints, watermark, feed } from './paper.js';
const drive = [
  [-173, 28, 18, 0],
  [-65.2, 28, 10, 0.86],
  [54.15, 28, 21, 0.5],
  [188.9, 28, 14, 0.36],
];
const STEP = 3.85;
function gear(sharp, N) {
  const radius = N * STEP;
  const extent = radius + 14;
  return paper(
    extent * 2,
    extent * 2,
    (c) => {
      c.translate(extent, extent);
      const p = new Path2D();
      for (let i = 0; i < N; i++)
        for (const [k, d] of [
          [0, -5],
          [0.19, 6],
          [0.45, 6],
          [0.62, -5],
        ]) {
          const a = (TAU * (i + k)) / N;
          p.lineTo((radius + d) * cos(a), (radius + d) * sin(a));
        }
      p.closePath();
      brush(c, p, gold(c, -radius, 2 * radius), ink, 2.3);
      oval(c, 0, 0, radius * 0.76, radius * 0.76, oak, 0, brass, 2);
      for (let i = 0; i < 6; i++) {
        place(c, 0, 0, (i * TAU) / 6, 1, () => {
          bar(c, 0, -4, radius * 0.79, 8, brass, oak, 1.4);
          oval(c, radius * 0.59, 0, 3, 3, ivory);
        });
      }
      jewel(c, 0, 0, radius * 0.33, N % 2 ? ruby : '#0d6475');
      flare(c, 0, 0, radius * 0.18);
      oval(c, 0, 0, radius * 0.79, radius * 0.79, null, 0, ivory, 1.7);
    },
    sharp,
  );
}

function body(c) {
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    bar(c, 191, 79, 74, 224, shaft(c, 192, 74), ink, 3, 22);
    bar(c, 173, 259, 130, 42, velvet(c, 259, 42), oak, 3, 13);
    bar(c, 168, 291, 143, 13, gold(c, 291, 17), oak, 2.4, 5);
    stake(c, 228, 106, 16, 146);
    rosette(c, 228, 225, 30, '#147680');
    bar(c, 255, -75, 74, 159, teal(c, -75, 161), ink, 3, 32);
    jewel(c, 305, 7, 33, '#156382');
    c.restore();
  }
  bar(c, -303, -95, 606, 231, velvet(c, -110, 262), ink, 6, 48);
  bar(c, -285, -83, 570, 194, teal(c, -87, 198), brass, 4, 41);
  bar(c, -280, -70, 560, 174, '#4b152d', oak, 3, 65);
  bar(c, -273, -62, 546, 156, wash(c, 0, -60, 0, 158, '#12091f', '#411b38'), brass, 2.6, 68);
  bar(c, -292, -103, 584, 22, gold(c, -107, 34), ink, 2.5, 8);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    bar(c, 224, -137, 71, 56, teal(c, -148, 65), oak, 3, 25);
    rosette(c, 259, -109, 24, ruby);
    c.translate(226, -111);
    c.scale(-1, 0.88);
    plume(c, 0, 0, 1.6, -0.15);
    c.restore();
  }
}

function gate(c) {
  bar(c, -324, 94, 648, 54, teal(c, 91, 57), ink, 4, 12);
  bar(c, -206, 106, 412, 40, ink, brass, 2, 9);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    for (let i = 0; i < 3; i++) jewel(c, 223 + i * 31, 121, i === 2 ? 14 : 9, ruby);
    bar(c, 241, 150, 53, 12, gold(c, 150, 12), oak, 2, 5);
    c.restore();
  }
  bar(c, -204, 105, 408, 21, gold(c, 105, 22), ink, 2, 6);
  for (let i = -16; i <= 16; i++) {
    const x = i * 12;
    brush(c, 'M' + (x - 6) + ' 125l6 8 6 -8Z', brass, oak, 1);
  }
}

function crank(c, a) {
  const x = 312 + 88 * cos(a),
    y = 34 + 108 * sin(a);
  const d = 'M308 7L' + x + ' ' + y;
  line(c, d, ink, 26);
  line(c, d, brass, 18);
  line(c, d, ivory, 3);
  jewel(c, 308, 7, 23, '#11737f');
  bar(c, x - 9, y - 19, 53, 38, velvet(c, y - 18, 34), ink, 3, 15);
  jewel(c, x + 34, y, 18, ruby);
}

export function machine(sharp) {
  return {
    roll: spool(sharp),
    stock: prints(sharp),
    strip: watermark(sharp),
    frame: paper(
      680,
      460,
      (c) => {
        c.translate(340, 148);
        body(c);
      },
      sharp,
    ),
    slot: paper(
      666,
      90,
      (c) => {
        c.translate(333, -81);
        gate(c);
      },
      sharp,
    ),
    wheels: drive.map(([, , n]) => gear(sharp, n)),
  };
}

export function print(c, b, t, spun) {
  oval(c, 0, 292, 369, 32, '#1209238f');
  c.save();
  c.translate(-41, 0);
  c.drawImage(b.roll, -302, -338, 604, 292);
  const travel = ease(spun % 1);
  feed(c, b.strip, travel);
  c.drawImage(b.frame, -340, -148, 680, 460);
  for (let i = 0; i < 4; i++) {
    const [x, y, n, mesh] = drive[i];
    const a = ((i % 2 ? -1 : 1) * (TAU * (spun * 9) + t * 4) + TAU * mesh) / n;
    const r = n * STEP + 14;
    c.save();
    c.translate(x, y - 13);
    c.rotate(a);
    c.drawImage(b.wheels[i], -r, -r, 2 * r, 2 * r);
    c.restore();
  }
  for (let i = -7; i <= 7; i++) bulb(c, 28 * i, -92, 4.6, 0.73 + 0.27 * cos(3 * t + i));
  crank(c, TAU * spun + 0.24 * sin(2.3 * t) + 0.64);
  c.drawImage(b.slot, -333, 81, 666, 90);
  c.save();
  c.beginPath();
  c.rect(-180, 130, 360, 196);
  c.clip();
  const at = Math.floor(spun),
    offset = travel * 183;
  c.drawImage(b.stock[at % 3], -174, 119 + offset, 348, 177);
  if (offset > 0) c.drawImage(b.stock[(at + 1) % 3], -174, -64 + offset, 348, 177);
  c.restore();
  bar(c, -179, 124, 358, 10, gold(c, 124, 10), oak, 2, 3);
  c.restore();
}
