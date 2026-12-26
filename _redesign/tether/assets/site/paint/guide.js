/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Things to draw a guide with: the rough coloured drawing that brush.js then paints over. In units, y up.
export const dice = (seed) => {
  let k = (seed * 7919 + 17) % 2147483647 || 1;
  const r = (a = 1, b) => {
    k = (k * 48271) % 2147483647;
    const v = k / 2147483647;
    return b === undefined ? v * a : a + (b - a) * v;
  };
  for (let i = 0; i < 4; i++) r();
  return r;
};

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** A colour between two, given as #rrggbb. */
export const mix = (a, b, k) => {
  const [p, q] = [hex(a), hex(b)];
  const t = Math.max(0, Math.min(1, k));
  return `#${p
    .map((v, i) =>
      Math.round(v + (q[i] - v) * t)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
};
/** A colour out of a row of [place, colour]. */
export const ramp = (stops, at) => {
  let i = 1;
  while (i < stops.length - 1 && stops[i][0] < at) i++;
  return mix(stops[i - 1][1], stops[i][1], (at - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]));
};
export const thin = (c, a) =>
  c +
  Math.round(a * 255)
    .toString(16)
    .padStart(2, '0');

/** A canvas over a piece of the world: { g, x0, y0, x1, y1, scale }. */
export const sheet = ([x0, y0, x1, y1], scale) => {
  const c = document.createElement('canvas');
  c.width = Math.ceil((x1 - x0) * scale);
  c.height = Math.ceil((y1 - y0) * scale);
  const g = c.getContext('2d');
  g.setTransform(scale, 0, 0, -scale, -x0 * scale, y1 * scale);
  g.lineCap = g.lineJoin = 'round';
  return { c, g, x0, y0, x1, y1, scale };
};

export const path = (g, p, closed = true) => {
  g.moveTo(...p[0]);
  for (let i = 1; i < p.length; i++) g.lineTo(...p[i]);
  if (closed) g.closePath();
};
export const shape = (g, p, colour) => {
  g.beginPath();
  path(g, p);
  g.fillStyle = colour;
  g.fill();
};
export const stroke = (g, p, w, colour) => {
  g.beginPath();
  path(g, p, false);
  g.lineWidth = w;
  g.strokeStyle = colour;
  g.stroke();
};
export const disc = (g, x, y, a, b, colour, turn = 0) => {
  g.beginPath();
  g.ellipse(x, y, a, b, turn, 0, Math.PI * 2);
  g.fillStyle = colour;
  g.fill();
};

/** The outline again, but shaky: `far` is how much, in units. */
export const shaky = (p, far, r, every = 0.14) => {
  const out = [];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / every));
    for (let k = 0; k < n; k++)
      out.push([
        a[0] + ((b[0] - a[0]) * k) / n + r(-far, far),
        a[1] + ((b[1] - a[1]) * k) / n + r(-far, far),
      ]);
  });
  return out;
};

/** The edges of an outline with the way each one points: [a, b, [nx, ny], length]. */
export const sides = (p) => {
  let area = 0;
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    area += a[0] * b[1] - b[0] * a[1];
  });
  const s = Math.sign(area);
  return p.map((a, i) => {
    const b = p[(i + 1) % p.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6;
    return [a, b, [(s * (b[1] - a[1])) / l, (-s * (b[0] - a[0])) / l], l];
  });
};
