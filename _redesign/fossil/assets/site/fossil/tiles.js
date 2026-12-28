/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The things the letters are made of: tiles with a letter cut into them, and the outline of any other app as a flat old bone.
import * as T from '../kit/three.min.js';
import { at, box, join, paint } from '../kit/geo.js';
import { clamp } from '../kit/shape.js';
import { font } from '../faces.js';
import { loops } from '../marks.js';
import { K, relief } from './bones.js';

const INK = new T.Color('#10265a');
const N = 84; // steps across a tile

// how much of each place is inside the letter, a little soft at the edges
function cut(letter) {
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.textAlign = 'center';
  x.font = font(N * 0.86, 700);
  const m = x.measureText(letter);
  const wide = Math.min(1, (N * 0.74) / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight || 1));
  x.setTransform(wide, 0, 0, 1, N / 2, N / 2);
  x.fillText(
    letter,
    (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2,
    (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2,
  );
  const d = x.getImageData(0, 0, N, N).data;
  return (u, v) => {
    const [i, j] = [clamp(u * N - 0.5, 0, N - 1.001), clamp((1 - v) * N - 0.5, 0, N - 1.001)];
    const [a, b] = [Math.floor(i), Math.floor(j)];
    const p = (q, r) => d[(r * N + q) * 4 + 3] / 255;
    const [s, t] = [i - a, j - b];
    return (
      (p(a, b) * (1 - s) + p(a + 1, b) * s) * (1 - t) + (p(a, b + 1) * (1 - s) + p(a + 1, b + 1) * s) * t
    );
  };
}
// one across, its middle at 0
export function tile(letter, first) {
  const inside = cut(letter);
  const edge = 0.15;
  const top = relief(1, 1, N, (x, y) => {
    const [p, q] = [Math.abs(x) - 0.5 + edge, Math.abs(y) - 0.5 + edge];
    const d = edge - Math.hypot(Math.max(p, 0), Math.max(q, 0)) - Math.min(Math.max(p, q), 0);
    if (d < 0) return -1;
    const round = d < edge ? Math.sqrt(edge * edge - (edge - d) ** 2) - edge : 0;
    return 0.235 + round - 0.045 * inside(x + 0.5, y + 0.5);
  });
  paint(top, first ? '#ffc02e' : '#f6faff', K.plain, 0.62);
  const [p, c] = [top.attributes.position, top.attributes.color];
  const ink = new T.Color();
  for (let i = 0; i < p.count; i++) {
    const k = inside(p.getX(i) + 0.5, p.getY(i) + 0.5);
    if (!k) continue;
    ink.fromBufferAttribute(c, i).lerp(INK, Math.min(1, k * 1.5));
    c.setXYZ(i, ink.r, ink.g, ink.b);
  }
  return join([
    top,
    paint(at(box(0.99, 0.99, 0.43, 0.14, 3), 0, 0, -0.03), first ? '#ffc02e' : '#f6faff', K.plain, 0.62),
  ]);
}

// what lies inside an odd number of other outlines is a hole
const within = (p, l) => {
  let odd = false;
  for (let i = 0, j = l.length - 1; i < l.length; j = i++) {
    const [[ax, ay], [bx, by]] = [l[i], l[j]];
    if (ay > p[1] !== by > p[1] && p[0] < ((bx - ax) * (p[1] - ay)) / (by - ay) + ax) odd = !odd;
  }
  return odd;
};
// A straight edge needs two ends, even on a long stretch of enamel.
// Avoid extra caps and tiny triangles wherever the outline is already flat.
function corners(path) {
  const n = path.length,
    turns = path.filter(([x, y], i) => {
      const a = path[(i + n - 1) % n],
        b = path[(i + 1) % n];
      return Math.abs((x - a[0]) * (b[1] - y) - (y - a[1]) * (b[0] - x)) > 1e-8;
    });
  return turns.length >= 3 ? turns : path;
}
// any app's mark, one high, as a thing that has lain here for a long time
export function markOf(app) {
  const all = loops(app, 1.75).map(corners);
  const depth = all.map((l, i) => all.filter((o, j) => j !== i && within(l[0], o)).length);
  const to = (l) => l.map(([x, y]) => new T.Vector2(x, y));
  return join(
    all.flatMap((l, i) => {
      if (depth[i] % 2) return [];
      const s = new T.Shape(to(l));
      s.holes = all
        .filter((o, j) => depth[j] === depth[i] + 1 && within(o[0], l))
        .map((o) => new T.Path(to(o)));
      const g = new T.ExtrudeGeometry(s, {
        depth: 0.07,
        bevelEnabled: true,
        bevelSize: 0.025,
        bevelOffset: -0.008,
        bevelThickness: 0.035,
        bevelSegments: 3,
        steps: 1,
      });
      g.deleteAttribute('uv');
      // Tinted enamel inside the ivory rim, like the other things from this layer.
      const colour = app.motion === 'attract' ? '#9d3022' : app.motion === 'orbit' ? '#2d3878' : '#047971';
      const enamel = paint(new T.ShapeGeometry(s), colour, K.enamel, 0.45, 0.07);
      enamel.deleteAttribute('uv');
      enamel.translate(0, 0, 0.106);
      return [paint(g, '#f8dfaa', K.bone, 0.3), enamel];
    }),
  );
}
