/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// An enamel mobile on the studio table. The front and back are cut from the
// same outline and held together with a gilded strip around every edge.
import { loops } from '../marks.js';
import { Thing, S } from './thing.js';
import { Mesh } from './paint.js';

const gold = [1, 0.72, 0.32],
  blue = [0.14, 0.48, 0.86],
  milk = [1, 0.94, 0.73],
  ruby = [1, 0.22, 0.1],
  sky = [0.15, 0.86, 0.85];
function enamel(m, x, y) {
  if (m === 'attract') return y > 0.84 ? milk : x < 0 ? ruby : blue;
  if (m === 'orbit') return Math.hypot(x, y) < 0.76 || y > 0.81 ? gold : [0.67, 0.34, 0.99];
  if (m === 'pour') return y < -0.82 ? gold : sky;
  return milk;
}
function cut(app, narrow) {
  const m = app.motion,
    lead = new Thing('mobile', 1, 6);
  const width = narrow ? 4.45 : 4.6,
    half = 0.26;
  const edges = [],
    levels = [-0.82, 0.84, 0];
  for (const line of loops(app, 2.1)) {
    const path = line.map(([x, y]) => [width * x, width * y]);
    path.push(path[0]);
    for (const z of [-half, half])
      lead.tube(
        path.map(([x, y]) => [x, y, z]),
        0.049,
        gold,
        S.brass,
      );
    for (let i = 1; i < path.length; i++) {
      const [x, y] = path[i - 1],
        [u, v] = path[i],
        dx = u - x,
        dy = v - y;
      const length = Math.hypot(dx, dy);
      if (length < 1e-5) continue;
      const n = [dy / length, -dx / length, 0];
      const a = lead.pos.length / 3;
      for (const p of [
        [x, y, half],
        [x, y, -half],
        [u, v, -half],
        [u, v, half],
      ])
        lead.put(p, n, gold, S.brass);
      lead.idx.push(a, a + 1, a + 2, a, a + 2, a + 3);
      if (Math.abs(dy) < 1e-6) continue;
      edges.push({ lo: Math.min(y, v), hi: Math.max(y, v), at: (t) => x + (dx * (t - y)) / dy });
      levels.push(y, v);
    }
  }
  // A scan line through the cutouts finds pairs of edges. At the top
  // and bottom of each strip these become the corners of a trapezoid.
  levels.sort((a, b) => a - b);
  for (let i = 1; i < levels.length; i++) {
    const y0 = levels[i - 1],
      y1 = levels[i],
      y = (y0 + y1) / 2;
    if (y1 - y0 < 0.00001) continue;
    const row = edges.filter((e) => e.lo < y && y < e.hi).sort((a, b) => a.at(y) - b.at(y));
    for (let j = 1; j < row.length; j += 2) {
      const l = row[j - 1],
        r = row[j],
        x = (l.at(y) + r.at(y)) / 2;
      const colour = enamel(m, x, y);
      for (const side of [-1, 1]) {
        const a = lead.pos.length / 3;
        for (const [edge, v] of [
          [l, y0],
          [r, y0],
          [r, y1],
          [l, y1],
        ]) {
          const u = edge.at(v),
            k = Math.sin(u * 2.3 + v * 3);
          const f = 0.94 + 0.06 * k;
          lead.put(
            [u, v, half * side],
            [0.14 * k, 0.1 * k, side * 0.98],
            colour.map((c) => c * f),
            S.glaze,
          );
        }
        if (side > 0) lead.idx.push(a, a + 1, a + 2, a, a + 2, a + 3);
        else lead.idx.push(a, a + 3, a + 2, a, a + 2, a + 1);
      }
    }
  }
  // Each piece is balanced on its own pivot, with its own counterweights.
  lead.board(0, -2.25, 0, 1.1, 0.12, 0.65, [0.2, 0.08, 0.04], S.varnish);
  lead.board(0, -2.09, 0, 0.79, 0.045, 0.49, gold, S.brass);
  lead.tube(
    [
      [0, -2.16, -0.28],
      [0, 1.21, -0.28],
    ],
    0.059,
    gold,
    S.brass,
  );
  const gem = (p, r, c) =>
    lead.sheet(
      (u, v) => {
        const a = u * Math.PI * 2,
          b = (v - 0.5) * Math.PI;
        return [
          p[0] + r * Math.cos(a) * Math.cos(b),
          p[1] + r * Math.sin(b),
          p[2] + r * Math.sin(a) * Math.cos(b),
        ];
      },
      10,
      7,
      c,
      S.glaze,
    );
  if (m === 'orbit') {
    const wire = Array.from({ length: 61 }, (_, i) => {
      const a = (i * Math.PI) / 30;
      return [2.4 * Math.cos(a), 0.85 * Math.cos(a) + 0.25 * Math.sin(a), 1.16 * Math.sin(a)];
    });
    lead.tube(wire, 0.028, gold, S.brass);
    for (const i of [6, 28, 46]) gem(wire[i], i === 28 ? 0.21 : 0.14, i === 6 ? ruby : milk);
  } else if (m === 'attract') {
    for (const d of [-1, 1]) {
      const wire = Array.from({ length: 21 }, (_, i) => {
        const a = (i * Math.PI) / 20;
        return [d * (1.06 + 0.95 * Math.cos(a)), 1.4 + 0.93 * Math.sin(a), 0.32 * Math.cos(a)];
      });
      lead.tube(wire, 0.026, gold, S.brass);
      for (const i of [4, 9, 15]) gem(wire[i], 0.11, i === 9 ? gold : milk);
    }
  } else {
    for (let i = 0; i < 10; i++) {
      const a = 2.68 * i + 0.4;
      gem(
        [2.05 * Math.cos(a), 1.81 * Math.sin(a), 0.49 * Math.cos(a * 2)],
        0.09 + 0.06 * Math.abs(Math.sin(a)),
        i % 2 ? milk : sky,
      );
    }
  }
  const mid = narrow ? [-20.24, 9.87, 3.12] : [-20.2, 9.87, 3.03];
  lead.turn(mid, 1.26, -0.1);
  return new Mesh({
    ...lead,
    M: lead.matrix(),
    mid,
    rad: 3.4,
    parts: [{ from: 0, n: lead.idx.length }],
    pos: new Float32Array(lead.pos),
    nor: new Int8Array(lead.nor),
    col: new Uint8Array(lead.col),
    prt: new Uint8Array(lead.prt),
    idx: new Uint32Array(lead.idx),
  });
}
const rack = new Map();
export function mobile(app, narrow) {
  if (!rack.has(app)) {
    if (rack.size === 3) {
      const first = rack.keys().next().value;
      rack.get(first).free();
      rack.delete(first);
    }
    const piece = cut(app, narrow);
    piece.loose = true;
    rack.set(app, piece);
  }
  return rack.get(app);
}
