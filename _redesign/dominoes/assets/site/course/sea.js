/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two pictures of the first field: the name, standing, and the sea that lies under it.
import { rng } from '../kit/shape.js';
import { INK, BIG, sheet, read } from './ink.js';

/* The name, standing: one or two lines of capitals that fill the field, with a dark side to each letter */
export function lettered(lines, cols, rows, font, edge) {
  const c = sheet(cols * BIG, rows * BIG);
  c.fillStyle = INK.ivory;
  c.fillRect(0, 0, cols * BIG, rows * BIG);
  const band = (rows * BIG) / lines.length;
  c.font = font(400);
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  const boxes = lines.map((l) => c.measureText(l));
  const wide = Math.max(...boxes.map((m) => m.actualBoundingBoxRight + m.actualBoundingBoxLeft));
  const sx = ((cols - 2 * edge.x) * BIG) / wide;
  lines.forEach((l, i) => {
    const m = boxes[i];
    const sy =
      (band - (edge.y + edge.y / lines.length) * BIG) /
      (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent);
    const own =
      lines.length > 1
        ? ((cols - 2 * edge.x) * BIG) / (m.actualBoundingBoxRight + m.actualBoundingBoxLeft)
        : sx;
    const put = (dx, dy, ink) => {
      c.setTransform(
        own,
        0,
        0,
        sy,
        edge.x * BIG + m.actualBoundingBoxLeft * own + dx * BIG,
        band * i + edge.y * (i ? 0.5 : 1) * BIG + m.actualBoundingBoxAscent * sy + dy * BIG,
      );
      c.fillStyle = ink;
      c.fillText(l, 0, 0);
    };
    for (let k = edge.side; k > 0; k -= 0.5) put(k * 0.55, k * 1.3, INK.navy);
    put(0, 0, INK.red);
  });
  c.setTransform(1, 0, 0, 1, 0, 0);
  return read(c);
}

/* What is under it: evening at sea, and a wave about to break. wide: how many times wider than high the field looks from where people stand */
export function sea(cols, rows, wide) {
  const c = sheet(cols * BIG, rows * BIG);
  const A = 100 * wide; // drawn on a sheet A wide and 100 high, in which round things are round
  c.setTransform((cols * BIG) / A, 0, 0, (rows * BIG) / 100, 0, 0);
  const area = (ink, path) => {
    c.fillStyle = INK[ink];
    c.beginPath();
    path(c);
    c.fill();
  };
  const long = Math.min(A, 330); // the length things are measured by, so that a narrow field gets the same sea and not a squeezed one
  const small = long / 330;
  const sky = 56; // the horizon
  area('yellow', () => c.rect(0, 0, A, 100));
  // the sky gets redder towards the horizon, in waves with a scalloped edge
  const bank = (ink, y, step, high) =>
    area(ink, () => {
      c.moveTo(0, 100);
      c.lineTo(0, y);
      for (let x = 0; x < A; x += step) c.quadraticCurveTo(x + step / 2, y - high, x + step, y);
      c.lineTo(A, 100);
    });
  bank('orange', 37, 46 * small, 9);
  // the sun, half under
  const [sx, sr] = [A * (A < 150 ? 0.77 : 0.63), 37 * Math.max(small, 0.62)];
  area('ivory', () => c.arc(sx, sky - 5, sr + 4.5, 0, 7));
  area('red', () => c.arc(sx, sky - 5, sr, 0, 7));
  const cloud = (x, y, l, h = 3.4) =>
    area('ivory', () => {
      c.ellipse(x, y, l, h, 0, 0, 7);
      c.ellipse(x - l * 0.55, y + h * 1.5, l * 0.7, h * 0.8, 0, 0, 7);
    });
  cloud(sx + sr * 1.5, 24, 26 * small, 2.8);
  cloud(sx - sr * 1.55, 14, 30 * small);
  cloud(A * 0.93, 9, 30 * small);
  if (A > 200) cloud(A * 0.44, 11, 24);
  // the sea behind, in stripes, and the sun lying on it
  area('blue', () => c.rect(0, sky, A, 100));
  for (let i = 0; i < 6; i++)
    area(i % 2 ? 'sky' : 'navy', () => c.rect(0, sky + 2 + i * i * 1.25, A, 1.2 + i * 0.55));
  for (let i = 0; i < 6; i++)
    area(i % 2 ? 'orange' : 'red', () =>
      c.ellipse(
        sx + (i % 2 ? 5 : -4) * small,
        sky + 3.4 + i * 4.6,
        sr * (0.86 - i * 0.09),
        1.5 + i * 0.16,
        0,
        0,
        7,
      ),
    );
  // a boat, small, to show how big the wave is
  const b = [A > 200 ? A * 0.82 : A * 0.2, sky + 1];
  if (A > 200) {
    area(
      'navy',
      () => (
        c.moveTo(b[0] - 15, b[1]),
        c.lineTo(b[0] + 16, b[1]),
        c.lineTo(b[0] + 10, b[1] + 7),
        c.lineTo(b[0] - 10, b[1] + 7)
      ),
    );
    area(
      'white',
      () => (c.moveTo(b[0] + 1, b[1] - 33), c.lineTo(b[0] + 1, b[1] - 3), c.lineTo(b[0] - 14, b[1] - 3)),
    );
    area(
      'red',
      () => (c.moveTo(b[0] + 3.5, b[1] - 27), c.lineTo(b[0] + 3.5, b[1] - 3), c.lineTo(b[0] + 14, b[1] - 3)),
    );
  }
  // swells
  const swell = (ink, foam, y, high, step, shift, thick) => {
    const path = (d) => () => {
      c.moveTo(-1, 101);
      c.lineTo(-1, y + d);
      for (let x = -step * shift; x < A + step; x += step) {
        c.bezierCurveTo(x + step * 0.3, y + d, x + step * 0.42, y - high + d, x + step * 0.62, y - high + d);
        c.bezierCurveTo(x + step * 0.66, y - high * 0.45 + d, x + step * 0.8, y + d, x + step, y + d);
      }
      c.lineTo(A + 1, 101);
    };
    area(foam, path(0));
    area(ink, path(thick));
  };
  swell('blue', 'white', 82, 9, 74 * small, 0.35, 4);
  // the great one: a hollow back that climbs, a lip that hangs over, and claws of foam
  const k = A < 150 ? A / 215 : 1;
  const G = (x, y) => [x * k * 1.0, 100 - (100 - y) * (A < 150 ? 0.9 : 1)];
  const curve = (list) =>
    list.length === 2
      ? c.lineTo(...G(...list))
      : c.bezierCurveTo(...G(list[0], list[1]), ...G(list[2], list[3]), ...G(list[4], list[5]));
  const body = (ink, d, e) =>
    area(ink, () => {
      c.moveTo(...G(-2, 102));
      curve([-2, 44 + d * 1.6]);
      curve([22, 34 + d * 1.4, 44, 5 + d, 82 - e * 0.2, 4 + d]);
      curve([112 - e, 3 + d, 133 - e, 18 + d * 0.6, 137 - e, 40]);
      curve([128 - e * 0.5, 27, 112, 23 + d * 0.2, 99, 33]);
      curve([80, 48, 84, 78, 128, 92]);
      curve([150, 102]);
    });
  body('white', 0, 0);
  body('navy', 9, 9);
  // the stripes that show how the water climbs
  const stripe = (ink, a, thick) => {
    c.strokeStyle = INK[ink];
    c.lineWidth = thick;
    c.beginPath();
    c.moveTo(...G(-4 + a * 0.9, 74 + a * 0.8));
    c.bezierCurveTo(
      ...G(26 + a * 0.62, 62 + a * 0.6),
      ...G(38 + a * 0.5, 22 + a * 0.35),
      ...G(78 + a * 0.12, 15.5 + a * 0.16),
    );
    c.stroke();
  };
  stripe('blue', 0, 7);
  stripe('sky', 13, 3.4);
  stripe('blue', 26, 7);
  stripe('sky', 40, 3.4);
  stripe('blue', 53, 6.4);
  // claws
  const claws = [
    [137, 40, 9],
    [131, 28, 9],
    [123, 18, 9],
    [112, 11, 8],
    [99, 6, 7],
    [128, 38, 6.4],
    [118, 28, 6.4],
    [107, 27, 5.6],
    [85, 4, 6],
  ];
  for (const [x, y, r] of claws) {
    const [p, q] = G(x, y);
    area('white', () => c.arc(p, q, r * 0.72 * k, 0, 7));
    area(
      'white',
      () => (
        c.moveTo(p - r * 0.6 * k, q),
        c.quadraticCurveTo(p + r * 0.9 * k, q + r * 0.2, p + r * 1.1 * k, q + r * 1.5),
        c.quadraticCurveTo(p + r * 0.2 * k, q + r * 0.8, p - r * 0.3 * k, q + r * 0.7)
      ),
    );
  }
  const spray = rng(5);
  for (let i = 0; i < (A < 150 ? 9 : 34); i++) {
    const [p, q] = G(120 + (A < 150 ? 24 : 46) * spray(), 4 + 46 * spray());
    area('white', () => c.arc(p, q, (0.9 + 1.7 * spray()) * k, 0, 7));
  }
  swell('navy', 'white', 95, 8, 151 * Math.max(small, 0.5), 0.5, 5);
  c.setTransform(1, 0, 0, 1, 0, 0);
  return read(c);
}
