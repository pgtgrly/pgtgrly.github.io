/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The drawing that Botch's and Fetch's pieces are cut from: every piece laid out flat on one sheet, then found and coloured like the window.
import { Cartoon } from '../drawing/cartoon.js';
import { find } from '../drawing/panes.js';
import { UNIT } from './figure.js';

const WIDE = 1.2, // metres
  DOTS = 1024,
  PAD = 3; // room for the lead round a piece

// piece after piece along a row, the tallest first, then the next row
function pack(parts) {
  let x = 0,
    y = 0,
    row = 0;
  for (const p of [...parts].sort((a, b) => b.box[3] - b.box[1] - a.box[3] + a.box[1])) {
    const [x0, y0, x1, y1] = (p.box = p.box.map((v, i) => v + (i < 2 ? -PAD : PAD))),
      [w, h] = [(x1 - x0) * UNIT, (y1 - y0) * UNIT];
    if (x + w > WIDE) {
      x = 0;
      y += row;
      row = 0;
    }
    p.kind = 'part';
    p.pin = [x - x0 * UNIT - WIDE / 2, y - y0 * UNIT];
    p.pts = [
      [x - WIDE / 2, y],
      [x + w - WIDE / 2, y],
      [x + w - WIDE / 2, y + h],
      [x - WIDE / 2, y + h],
    ];
    p.uv = [x / WIDE, y, (x + w) / WIDE, y + h]; // the heights are still in metres
    x += w + 0.008;
    row = Math.max(row, h + 0.008);
  }
  return y + row;
}

// a piece draws in its own measures. Blue keeps the shape of the whole piece, for a clean edge
function part(car, o) {
  const [x, y] = o.pin,
    own = new DOMMatrix([UNIT, 0, 0, UNIT, x, y]),
    all = new Path2D();
  o.draw({
    put(d, colour, lead = 0.006) {
      const p = new Path2D();
      p.addPath(new Path2D(d), own);
      all.addPath(p);
      car.put(p, colour, 'crew', lead);
      car.over(() => {
        car.A.fillStyle = car.A.strokeStyle = '#00f';
        car.A.lineWidth = lead * 2;
        car.A.fill(p);
        car.A.stroke(p);
      });
    },
    line: (x1, y1, x2, y2) =>
      car.clip(all, () => car.line(x + x1 * UNIT, y + y1 * UNIT, x + x2 * UNIT, y + y2 * UNIT, 0.0052)),
  });
}

export function cut(parts) {
  const H = pack(parts),
    car = new Cartoon({ W: WIDE, H, half: WIDE / 2, sun: [0, 0], open: parts }, DOTS, { part });
  for (const p of parts) p.uv = [p.uv[0], p.uv[1] / H, p.uv[2], p.uv[3] / H];
  find(car);
  return car;
}
