/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Die-cut passes. All the scenery and registration stripes are
// printed together. Only the people and machinery move over the ink.
import { place, brush, line, oval, random, sin, min, max, paper, PI } from './paintbox.js';
import { range, grain, fir } from './ridge.js';
import { snow, ink, blue, fire, aqua, lemon, ice, sun } from './racer.js';
const shape = 'M-335-257H226L366-119V220L327 260H-228L-366 122V-225Z';
const colours = [ink, fire, aqua, sun, fire];
export const outer = 'M-367-266L-342-291H247L399-140V245L355 293H-248L-399 142V-242Z';
export function crystal(c, x, y, k, fill) {
  place(c, x, y, 0, k, () => {
    for (let j = 0; j < 6; j++) {
      line(c, 'M0 0V-28M-7-19L0-13L7-19', fill, 3);
      c.rotate(PI / 3);
    }
    oval(c, 0, 0, 4.6, 4.6, fill);
  });
}
function houses(c, r, offset, peak) {
  for (let i = 0; i < 15; i++) {
    const x = offset - 140 + r() * 327;
    const y = peak + (x - offset) * 0.14 + sin(i * 3) * 9;
    place(c, x, y, 0, 0.55 + r() * 0.59, () => {
      brush(c, 'M-18 0V-16L-6-33L20-17V-2Z', blue, ink, 1.2);
      brush(c, 'M-6-33L8-16V-2H-18V-15Z', fire);
      brush(c, 'M-24-15L-7-33L15-32L28-15L9-16L-6-28L-19-14Z', snow, blue, 0.9);
      brush(c, 'M-14-13H-10V-5H-14ZM-3-13H1V-5H-3ZM12-13H16V-5H12Z', lemon);
    });
  }
}
function landscape(c, i) {
  const r = random(1141);
  if (i === 3) {
    c.fillStyle = '#0c436c';
    c.fillRect(-399, -292, 804, 595);
    c.save();
    c.translate(-40, 14);
    c.rotate(0.61);
    for (let j = 0; j < 37; j++) {
      const high = j * 19;
      c.beginPath();
      for (let n = 0; n <= 85; n++) {
        const x = n * 13 - 559;
        const y =
          high -
          333 +
          26 * sin(0.019 * x + 0.246 * j) +
          22 * sin(0.008 * x + 0.3 * j) +
          11 * sin(0.055 * x - 0.092 * j);
        c.lineTo(x, y);
      }
      c.lineWidth = j % 5 ? 1.2 : 3.36;
      c.strokeStyle = '#438ba2';
      c.stroke();
    }
    c.restore();
    crystal(c, 302, 112, 1.8, aqua);
    crystal(c, -304, -155, 1.45, ice);
  } else {
    place(c, -372, -260, 0, 1, () => range(c, 744, 556, i === 2 ? 316 : 397, i === 4 ? 2 : i === 2 ? 0 : 1));
    if (i === 1) {
      brush(c, 'M-376 94L-12 160L379 124V306H-382Z', snow);
      brush(c, 'M45 166L199 138L389 132V318H-384V292Z', ice);
      houses(c, r, -168, 139);
      houses(c, r, 179, 205);
      for (let j = 0; j < 15; j++) fir(c, 168 + r() * 209, 210 + r() * 64, 67 + 85 * r(), blue, snow);
    }
    if (i === 2) {
      brush(c, 'M-380 40Q0 147 381 9V314H-380Z', snow);
      brush(c, 'M-390 100L-196 147L-325 133L-28 187L376 132L394 323H-376Z', ice);
      for (let j = 0; j < 20; j++) {
        fir(c, 231 + r() * 150, 83 + r() * 29, 77 + 127 * r(), blue, ice);
      }
    }
    if (i === 4) {
      for (let j = -10; j <= 10; j++) {
        const y = 33 + sin(j * 45) * 65;
        const x = j * 44;
        fir(c, x, 211 + r() * 32, 115 + 2 * y, '#21325c', '#6a5d77');
      }
      brush(c, 'M-408 174Q-20 156 376 196V312H-407Z', snow);
      brush(c, 'M-351 249L-62 221L-131 231L228 206L189 215L380 194V301H-366Z', '#cbbbd5');
    }
  }
  place(c, -378, -268, 0, 1, () => grain(c, 754, 553, 2183, 789 + i));
}
function plate(c, i) {
  c.translate(410, 304);
  c.save();
  c.translate(-6, 8);
  brush(c, outer, ink);
  c.restore();
  brush(c, outer, snow, ink, 6);
  c.save();
  c.scale(0.969, 0.96);
  brush(c, outer, colours[i]);
  c.restore();
  brush(c, shape, snow, ink, 6);
  c.save();
  c.clip(new Path2D(shape));
  landscape(c, i);
  c.restore();
  line(c, shape, ink, 5);
  c.save();
  c.translate(-327, -269);
  for (let j = 0; j < 7; j++) {
    brush(c, 'M0-5H28L19 6H-9Z', j === 0 ? ink : snow);
    c.translate(33, 0);
  }
  c.restore();
  for (let j = 0; j < 2; j++) {
    crystal(c, 335, -164, 0.67, ink);
    crystal(c, 336, -169, 0.67, snow);
    c.rotate(PI);
  }
}
export const frame = () => new Path2D(shape);
export function scenery(s) {
  const rack = new Map();
  return (i) => {
    if (!rack.has(i)) {
      const f = s.frame(i);
      if (rack.size > 1) rack.delete(rack.keys().next().value);
      const d = max(0.42, min(s.low ? 0.84 : 1.57, min(f.w / 820, f.h / 608) * s.sharp));
      rack.set(
        i,
        paper(820, 608, (c) => plate(c, i), d),
      );
    }
    return rack.get(i);
  };
}
