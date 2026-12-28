/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// An eel keeps its tail in the sand and leans into the current to feed.
// The nearest ones notice the disturbance first and the rest follow.
import { sin, cos, place, oval, brush, line, wash, ease, hypot, min, max } from './paintbox.js';
import { sand, opening, rim } from './sand.js';
import { bank } from './shelf.js';
import { bubbles } from './tide.js';
import { swim } from './fish.js';

const LENGTH = 23;
const dark = '#133353',
  cream = '#fff2be',
  orange = '#ff9324';
const burrows = [
  [-342, 115, 251, 12.5, 1, 0],
  [-163, 76, 276, 14, 1, 1],
  [81, 88, 322, 16, -1, 1],
  [326, 129, 251, 12, -1, 0],
  [-278, 172, 376, 19, 1, 1],
  [8, 157, 424, 22, -1, 0],
  [174, 205, 356, 22, 1, 1],
  [-94, 229, 322, 21, 1, 0],
];
function path(points, offset = 0) {
  const p = new Path2D();
  for (const q of points) p.lineTo(q.x + q.nx * offset, q.y + q.ny * offset);
  return p;
}
function stripes(c, pts, kind) {
  for (let i = 1; i < pts.length - 2; i++) {
    const q = pts[i];
    const j = i % (kind ? 3 : 5);
    if (j === 1) {
      const a = pts[i - 1],
        b = pts[i + 1];
      const shape = new Path2D();
      shape.moveTo(a.x - a.nx, a.y - a.ny);
      shape.lineTo(a.x + a.nx, a.y + a.ny);
      shape.lineTo(b.x + b.nx, b.y + b.ny);
      shape.lineTo(q.x - q.nx, q.y - q.ny);
      shape.closePath();
      brush(c, shape, kind ? '#ef6220' : dark);
      line(c, shape, kind ? '#944349' : '#243d4c', 0.72);
    } else if (!kind || j === 0) {
      const r = hypot(q.nx, q.ny);
      oval(c, q.x + 0.22 * q.nx, q.y + 0.22 * q.ny, 0.23 * r, 0.27 * r, kind ? '#e06f15' : '#253c55');
      oval(c, q.x - 0.52 * q.nx, q.y - 0.52 * q.ny, 0.12 * r, 0.14 * r, kind ? '#ffa41c' : '#173550');
    }
  }
}
function trunk(c, pts, kind) {
  const p = path(pts, -1);
  for (let i = pts.length - 1; i >= 0; i--) {
    const q = pts[i];
    p.lineTo(q.x + q.nx, q.y + q.ny);
  }
  p.closePath();
  brush(c, p, cream, dark, 2.12);
  stripes(c, pts, kind);
  const r = pts[0].nx;
  line(c, path(pts, 0.73), '#144f6699', r * 0.41);
  line(c, path(pts, -0.52), '#ffffefad', r * 0.22);
  line(c, path(pts, -0.83), '#f5fff3a6', r * 0.12);
}
function face(c, t, kind) {
  const head =
    'M-.63 -.82Q.53 -1.66 1.93 -.63Q2.69 -.15 2.21 .32C1.49 1.18 .3 1.06 -.46 .91Q-.93 .08 -.63 -.82Z';
  brush(
    c,
    head,
    wash(
      c,
      -0.34,
      -0.97,
      0.46,
      1.08,
      kind ? '#ffdd72' : '#fff9d4',
      kind ? orange : '#e5deb4',
      '#fff2ca',
      kind ? '#ac4d39' : '#7bb1a8',
    ),
    dark,
    0.081,
  );
  line(c, 'M.99 .21Q1.47 .54 2.36 .11', dark, 0.091);
  line(c, 'M-.33 .07Q-.11 .34 .25 .53', '#194868a3', 0.06);
  oval(c, 1.94, -0.22, 0.089, 0.073, dark);
  oval(c, 0.91, -0.44, 0.48, 0.47, dark);
  oval(c, 0.91, -0.44, 0.393, 0.382, '#ffc53b');
  oval(c, 0.971 + 0.064 * sin(t), -0.461, 0.273, 0.318, '#08243e');
  oval(c, 0.9, -0.59, 0.124, 0.123, '#fffbea');
  if (!kind)
    for (let j = 0; j < 5; j++)
      oval(c, 0.39 * cos(j * 2) - 0.12, 0.33 * sin(j * 2) - 0.34, 0.091, 0.081, dark);
}
// The last few vertebrae turn almost sideways at the head.
function eel([x, y, length, width, side, kind], j) {
  const points = Array.from({ length: LENGTH + 1 }, () => ({ x: 0, y: 0, nx: 0, ny: 0 }));
  return (c, t, bend) => {
    opening(c, x, y, width);
    place(c, x, y, 0, 1, () => {
      c.scale(side, 1);
      const grow = 1 - bend * 0.85,
        height = length * grow,
        wave = t * (1.13 + (j % 3) * 0.13) + j * 1.9;
      for (let i = 0; i <= LENGTH; i++) {
        const u = i / LENGTH,
          q = points[i];
        q.x = (26 * sin(wave + u * 4.72) * u + 29 * u * u + 22 * u ** 7) * grow;
        q.y = -height * (u - 0.072 * u ** 7) + sin(t * 1.58 + j) * 9 * u * grow;
      }
      for (let i = 0; i <= LENGTH; i++) {
        const a = points[max(i - 1, 0)],
          b = points[min(i + 1, LENGTH)];
        const r = (width * (1 - (0.14 * i) / LENGTH)) / hypot(b.x - a.x, b.y - a.y);
        points[i].nx = -(b.y - a.y) * r;
        points[i].ny = (b.x - a.x) * r;
      }
      trunk(c, points, kind);
      const q = points[LENGTH];
      place(c, q.x, q.y, -0.41 + 0.19 * sin(wave), width * 0.95, () => face(c, t + j, kind));
    });
    rim(c, x, y, width);
  };
}
export function field() {
  const group = burrows.map(eel);
  const start = new Float64Array(group.length).fill(-4),
    from = new Float32Array(group.length);
  let rest = false;
  function bend(s, i) {
    if (s.calm) return rest ? 0.73 : 0;
    const age = s.t - start[i];
    return (from[i] + (1 - from[i]) * ease(age / 0.176)) * (1 - ease((age - 0.5) / 1.28));
  }
  return {
    pieces: [sand],
    tap(s, x) {
      // The nearest burrow reacts first. A second tap can interrupt the return.
      const where = min(463, max(-463, x));
      for (let i = 0; i < group.length; i++) {
        from[i] = bend(s, i);
        start[i] = s.t + Math.abs(where - burrows[i][0]) * 0.00052 + i * 0.011;
      }
      rest = !rest;
    },
    draw(s) {
      const { c, t } = s;
      bank(c, 261, -1);
      place(c, -333 + 27 * cos(t * 0.6), -254 + 19 * sin(t * 0.79), 0.066 * sin(t), 0.45, () => {
        c.scale(-1, 1);
        swim(c, t + 0.9, 'tang');
      });
      place(c, 267 + 52 * sin(t * 0.64), -232 + 17 * sin(t * 0.67), 0.13 * sin(1.2 * t), 0.45, () =>
        swim(c, t, 'sun'),
      );
      place(c, 0, 153, 0, 1, () => sand(c));
      for (let i = 0; i < group.length; i++) {
        const [x, y] = burrows[i];
        const k = t - start[i],
          slip = bend(s, i);
        group[i](c, t, slip);
        if (slip > 0.73 && k > 0.05) bubbles(c, x, y - 0.1 * slip, k + 0.2, 3, 146);
      }
      bubbles(c, 361, 50, t, 5, 271);
    },
  };
}
