/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a figure made of the mould is: rounded bars, one laid over the other. Drawn in a space of its own, feet at 0, 0 and y up.
import { mix } from '../../kit/shape.js';

export const PLUMP = 3.4; // how thick a body is; 0 is a hole down to the glass
export const ON = 2; // added to the tint of a bar that runs on from the one before, so that there is no crease between them

const curve = (p, fine) => {
  if (p.length < 3) return p;
  const out = [p[0]];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [p[i - 1] ?? p[i], p[i], p[i + 1], p[i + 2] ?? p[i + 1]];
    for (let j = 1; j <= fine; j++) {
      const t = j / fine;
      out.push(
        [0, 1].map(
          (k) =>
            b[k] +
            0.5 *
              t *
              (c[k] -
                a[k] +
                t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k]))),
        ),
      );
    }
  }
  return out;
};

// a pen that collects bars: [x0, y0, x1, y1, r0, r1, how thick, how much of the other mould]
export const pen = (ink) => {
  const out = [];
  const bar = (a, b, r, { to = r, thick = PLUMP, tint = ink } = {}) =>
    out.push([a[0], a[1], b[0], b[1], r, to, thick, tint]);
  // a bar that bends: a smooth line through the points, in short pieces that run on from one another
  const limb = (points, r, o = {}) => {
    const to = o.to ?? r,
      line = curve(points, o.fine ?? 4),
      n = line.length - 1;
    for (let i = 0; i < n; i++)
      bar(line[i], line[i + 1], mix(r, to, i / n), {
        ...o,
        to: mix(r, to, (i + 1) / n),
        tint: (o.tint ?? ink) + (i ? ON : 0),
      });
  };
  return { out, bar, limb, dab: (p, r, o) => bar(p, p, r, o), hole: (a, b, r) => bar(a, b, r, { thick: 0 }) };
};
// two eyes on a dark screen: open, shut, or happy. at: the middle. gap: half the way between them. h: how tall
export const eyes = (
  { bar },
  [x, y],
  { gap, h, r, shut = 0, glad = false, wide = 0, look = [0, 0], tint = 0 },
) => {
  const o = { thick: 3, tint };
  for (const s of [-1, 1]) {
    const cx = x + s * gap + look[0] * gap * 0.32,
      cy = y + look[1] * h * 0.4;
    if (glad) {
      bar([cx - h * 0.62, cy - h * 0.34], [cx, cy + h * 0.42], r * 0.8, o);
      bar([cx, cy + h * 0.42], [cx + h * 0.62, cy - h * 0.34], r * 0.8, o);
    } else {
      const k = h * (1 - 0.94 * shut) * (1 + wide * 0.3),
        w = r * (1 + wide * 0.35 - shut * 0.25);
      bar([cx - shut * h * 0.4, cy - k / 2], [cx + shut * h * 0.4, cy + k / 2], w, o);
    }
  }
};
export const turn = ([x, y], a, [cx, cy] = [0, 0]) => {
  const c = Math.cos(a),
    s = Math.sin(a);
  return [cx + x * c - y * s, cy + x * s + y * c];
};
// from its own space to the page. s: how many pixels is 1. dir: which way it faces, 1 to -1. flat: 1 upright, 0 a puddle
export const place = (list, { x, y, s, dir = 1, flat = 1, lean = 0 }) => {
  const wide = 1 + (1 - flat) * 0.75,
    f = Math.abs(dir) < 0.25 ? 0.25 * Math.sign(dir || 1) : dir;
  return list.map(([ax, ay, bx, by, r0, r1, thick, tint]) => {
    const [px, py] = turn([ax, ay], lean),
      [qx, qy] = turn([bx, by], lean),
      k = s * Math.min(1, 0.35 + flat * 0.65);
    return [
      x + px * s * f * wide,
      y - py * s * flat,
      x + qx * s * f * wide,
      y - qy * s * flat,
      r0 * k,
      r1 * k,
      thick * (0.4 + 0.6 * flat),
      tint,
    ];
  });
};
