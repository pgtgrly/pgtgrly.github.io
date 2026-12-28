/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Cubic guides, tapered courses and small pieces for the moving figures.
import { paper, mix, brush, bloom, sin, oval } from './paintbox.js';
import { stones, night, ink, gold, shell } from './stones.js';

// The painter gives both edges of a form on cubic guides. An independent
// set of small stones follows each line, from hinge to tip.
export function cubic(x, y, u, v, r, s, endX, endY) {
  return (t) => {
    const q = 1 - t,
      a = q * q * q,
      b = 3 * q * q * t,
      d = 3 * t * t * q,
      e = t * t * t;
    return [a * x + b * u + d * r + e * endX, a * y + b * v + d * s + e * endY];
  };
}
function guide(a, b, q) {
  return (t) => {
    const [x, y] = a(t),
      [u, v] = b(t);
    return [mix(x, u, q), mix(y, v, q)];
  };
}
export function courses(p, top, low, n, colours, mortar = night, edge = 5) {
  const rim = new Path2D();
  for (let k = 0; k <= 35; k++) {
    const [x, y] = top(k / 35);
    if (!k) rim.moveTo(x, y);
    else rim.lineTo(x, y);
  }
  for (let k = 35; k >= 0; k--) rim.lineTo(...low(k / 35));
  rim.closePath();
  brush(p.c, rim, mortar, mortar, edge);
  let a = top;
  const count = colours.length;
  for (let i = 0; i < count; i++) {
    const b = i + 1 === count ? low : guide(top, low, (i + 1) / count);
    p.run(a, b, n - (i % 2), colours[i]);
    a = b;
  }
}

// Each articulated piece keeps its own origin. Half-open sprite rectangles
// include the grout and the cut ends of the bevels.
export function plate(x, y, w, h, rate, paint, seed = 7) {
  const image = paper(
    w,
    h,
    (c) => {
      c.translate(-x, -y);
      paint(stones(c, seed), c);
    },
    rate,
  );
  return { x, y, w: image.width / rate, h: image.height / rate, image };
}
export function lay(c, p, x = 0, y = 0, a = 0, k = 1) {
  c.save();
  c.translate(x, y);
  if (a) c.rotate(a);
  if (k !== 1) c.scale(k, k);
  c.drawImage(p.image, p.x, p.y, p.w, p.h);
  c.restore();
}

export function gemstone(c, x, y, r, colour = gold, shade = ink) {
  oval(c, x, y, r * 1.16, r * 1.16, night);
  oval(c, x, y, r, r, bloom(c, x - r * 0.43, y - r * 0.54, r * 1.64, shell, colour, shade));
  oval(c, x - r * 0.34, y - r * 0.41, r * 0.24, r * 0.16, shell, -0.36);
}

// Fill between the contour stones. Alternate courses begin a few
// fingers apart to break any long straight joints across the face.
export function field(p, shape, bounds, ink, size = 15, mortar = night, edge = 4) {
  const { c, run } = p;
  const path = typeof shape === 'string' ? new Path2D(shape) : shape;
  brush(c, path, mortar, mortar, edge);
  c.save();
  c.clip(path);
  const [x, y, w, h] = bounds;
  const rows = Math.max(1, Math.ceil(h / size));
  const k = h / rows;
  const n = Math.max(1, Math.ceil(w / (1.08 * size)));
  const rail = (i) => (u) => [x + u * w, y + k * (i + 0.25 * sin(u * 5))];
  for (let j = -1; j <= rows; j++) {
    run(rail(j), rail(j + 1), n + Math.abs(j % 2), ink, 0.25);
  }
  c.restore();
}
