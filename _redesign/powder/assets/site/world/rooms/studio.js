/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's cold chamber: a snow floor, icicles, the bomb full of powder on its orange disc.
import { clamp, mix, noise } from '../../kit/shape.js';
import { M } from '../../look/stuff.js';

export function studio(grid, { cave: c, spot, tall }) {
  const { S, R, marks } = grid;
  const h = c.y1 - c.y0;
  for (let x = c.x0 | 0; x < c.x1; x++) {
    const f = grid.floor(x, c.y1 - 26 * S, c.y1 + 40);
    const t = (16 + noise((x * 0.012) / S, 3, 1) * 12 + noise(x * 0.06, 7, 1) * 2) * S;
    for (let q = 1; q < t; q++) grid.put(x, f - q, M.drift);
  }
  if (tall && spot.tiles) shelf(grid, spot.tiles, (spot.fizz ?? spot.tiles).x1);
  grid.roof(c.x0, c.y0 - 10, c.x1, c.y0 + h * 0.3, (x, y) => {
    if (R() < 0.8) grid.spout(x, y, M.snow, 6);
    if (R() < 0.1) icicle(grid, x, y, (8 + R() * 34) * S);
  });
  grid.lamp(mix(c.x0, c.x1, tall ? 0.2 : 0.3), c.y0 + h * 0.05, 26 * S, [1.3, 1.9, 2.4], 0.3);
  grid.lamp(c.x1 - 60 * S, c.y1 - h * 0.3, 18 * S, [0.8, 1.2, 1.9], 0.12);
  grid.lamp(mix(c.x0, c.x1, 0.5), c.y1 - h * 0.16, 16 * S, [0.9, 1.3, 1.9], 0.1);
  // snow lies on top of the words
  for (const l of [...(marks.small ?? []), ...(marks.games ?? [])])
    for (let x = l.x0; x <= l.x1; x++) {
      let y = l.y0 - 4;
      while (y < l.y1 && !grid.at(x, y)) y++;
      if (y < l.y0 + 3)
        for (let q = 1; q < 4 * S + noise(x * 0.1, 1, 1) * 3; q++) grid.put(x, y - q, M.drift);
    }
  return spot.bomb ? bomb(grid, spot.bomb) : null;
}

function icicle(grid, x, y, l, wide = 5 * grid.S) {
  for (let q = 1; q < l; q++)
    for (let i = 0; i < (1 - q / l) * wide; i++) if (!grid.at(x + i, y + q)) grid.put(x + i, y + q, M.ice);
}
// in a tall window the letters stand on a shelf of ice, above the heads of the others
function shelf(grid, r, x1) {
  const { S, R } = grid;
  const end = x1 + 5 * S;
  grid.each(0, r.y1, end, r.y1 + 6 * S, (x, y) => grid.put(x, y, M.ice));
  for (let x = 8 * S; x < end - 6 * S; x += (7 + R() * 16) * S)
    icicle(grid, x, r.y1 + 5 * S, (5 + R() * 13) * S, 6 * S);
}

/* the studio's own mark. In a square of 64 units: a round shell, a neck, a crack, and a fuse that is handed back as a list of points */
function bomb(grid, r) {
  const { S } = grid;
  const cx = (r.x0 + r.x1) / 2;
  const cy = (r.y0 + r.y1) / 2;
  const q = Math.min(r.x1 - r.x0, r.y1 - r.y0) / 64;
  const X = (v) => cx + (v - 32) * q;
  const Y = (v) => cy + (v - 32) * q;
  const rect = [cx - 33 * q, cy - 34 * q, cx + 33 * q, cy + 32 * q].map(Math.round);
  const blank = copy(grid, rect);
  const [bx, by, br] = [X(28.5), Y(36), 16.5 * q];
  const wall = Math.max(3, 5 * S);
  grid.each(bx - br - 1, by - br - 1, bx + br + 1, by + br + 1, (x, y) => {
    const d = Math.hypot(x - bx, y - by);
    if (d < br) grid.put(x, y, d > br - wall ? M.iron : M.charge, -1, 1);
  });
  neck(grid, [X(36), Y(24.5)], [X(40), Y(17.6)], 5.2 * q);
  const crack = [
    [41, 25.6],
    [38.4, 30.2],
    [34.4, 30],
    [31.2, 34.6],
    [27.6, 33.4],
    [24.8, 38],
  ];
  grid.line(
    crack.map(([a, b]) => [X(a), Y(b)]),
    Math.max(1, 1.1 * q),
    M.bone,
  );
  const fuse = curl([[40.2, 17.4], [41.6, 12.9], [46, 10.6], [50, 13.4], [54.2, 16.4], [58.2, 13.4], [57.6, 8.4]].map(([a, b]) => [X(a), Y(b)])); // prettier-ignore
  grid.line(fuse, Math.max(1, 1.25 * q), M.bone);
  grid.lamp(cx, cy, 27 * q, [1.5, 0.42, 0.1], 0.06);
  return { x: bx, y: by, r: br, fuse, q, cx, cy, rect, blank, whole: copy(grid, rect) };
}
/* a soft line through some points */
function curl(points, steps = 14) {
  const at = (i) => points[clamp(i, 0, points.length - 1)];
  const out = [];
  for (let i = 0; i < points.length - 1; i++)
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      const [a, b, c, d] = [-1, 0, 1, 2].map((o) => at(i + o));
      out.push(
        [0, 1].map(
          (n) =>
            b[n] +
            0.5 *
              t *
              (c[n] -
                a[n] +
                t * (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n] + t * (3 * (b[n] - c[n]) + d[n] - a[n]))),
        ),
      );
    }
  return [...out, points.at(-1)];
}
function neck(grid, [ax, ay], [bx, by], half) {
  const l = Math.hypot(bx - ax, by - ay);
  const [ux, uy] = [(bx - ax) / l, (by - ay) / l];
  const pad = half + 2;
  grid.each(
    Math.min(ax, bx) - pad,
    Math.min(ay, by) - pad,
    Math.max(ax, bx) + pad,
    Math.max(ay, by) + pad,
    (x, y) => {
      const t = (x - ax) * ux + (y - ay) * uy;
      if (t >= 0 && t <= l && Math.abs((y - ay) * ux - (x - ax) * uy) < half) grid.put(x, y, M.iron);
    },
  );
}
/* what belongs in a part of the page, row by row */
function copy({ home, W }, [x0, y0, x1, y1]) {
  const w = x1 - x0;
  const out = new Uint8Array(w * (y1 - y0) * 4);
  for (let y = y0; y < y1; y++) out.set(home.subarray((x0 + y * W) * 4, (x1 + y * W) * 4), (y - y0) * w * 4);
  return out;
}
