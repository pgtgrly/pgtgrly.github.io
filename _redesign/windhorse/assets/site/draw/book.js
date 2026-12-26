/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A book of long loose leaves between two wooden boards. Nothing is written on them here: the page puts its own words there.
import { P, mix } from '../paint/pigments.js';
import { arc, spline, swell } from '../paint/brush.js';
import { rng } from '../kit/shape.js';

const TAU = Math.PI * 2;
const W = 0.013;
const box = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];

// one leaf, w by h, its middle at 0, 0
export function leaf(B, w, h, seed = 1) {
  const r = rng(seed * 13 + 5);
  const j = () => (r() - 0.5) * 0.035;
  const edge = [];
  const n = 16;
  for (let i = 0; i <= n; i++) edge.push([-w / 2 + (w * i) / n, -h / 2 + j()]);
  for (let i = 1; i < 4; i++) edge.push([w / 2 + j(), -h / 2 + (h * i) / 4]);
  for (let i = n; i >= 0; i--) edge.push([-w / 2 + (w * i) / n, h / 2 + j()]);
  for (let i = 3; i > 0; i--) edge.push([-w / 2 + j(), -h / 2 + (h * i) / 4]);
  B.dots(
    edge.map(([x, y]) => [x + 0.03, y + 0.06]),
    0.16,
    P.indigo,
    0.75,
    { side: -1 },
  );
  B.flat(edge, (x) => mix(P.shell, P.straw, 0.12 + 0.4 * Math.max(0, Math.abs(x) / (w / 2) - 0.82) * 4));
  B.dots([...edge, edge[0]], 0.1, P.earth, 0.42, { side: 1 });
  // ruled in red, and a painted end to each side
  const m = 0.13;
  for (const k of [m, m + 0.045])
    B.ink(box(-w / 2 + k, -h / 2 + k, w / 2 - k, h / 2 - k), W * 0.55, P.cinnabar, { closed: true });
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.3);
    B.ink(
      [
        [x - s * 0.17, -h / 2 + m],
        [x - s * 0.17, h / 2 - m],
      ],
      W * 0.55,
      P.cinnabar,
    );
    B.disc(x, 0, 0.085, [P.azurite, P.malachite, P.cinnabar, P.orpiment][seed % 4], { n: 14 });
    for (let i = 0; i < 6; i++)
      B.disc(x + Math.cos((i / 6) * TAU) * 0.045, Math.sin((i / 6) * TAU) * 0.045, 0.02, P.straw, { n: 6 });
    B.ink(arc(x, 0, 0.085, 0, TAU, 14), W * 0.7, P.indigo);
  }
  B.ink(edge, W * 0.8, P.earth, { closed: true });
}
// a board: red lacquer with a band of gold in the middle
export function board(B, x, y, w, h) {
  const out = spline(
    [
      [x - w / 2, y - h * 0.36],
      [x - w / 2 + 0.1, y - h / 2],
      [x + w / 2 - 0.1, y - h / 2],
      [x + w / 2, y - h * 0.36],
      [x + w / 2, y + h * 0.36],
      [x + w / 2 - 0.1, y + h / 2],
      [x - w / 2 + 0.1, y + h / 2],
      [x - w / 2, y + h * 0.36],
    ],
    { closed: true, n: 1 },
  );
  B.dots(
    [...out, out[0]].map(([u, v]) => [u + 0.03, v + 0.07]),
    0.2,
    P.indigo,
    0.8,
    { side: -1 },
  );
  B.flat(out, (_, v) => mix(P.cinnabar, P.lac, (v - y) / h + 0.5));
  B.dots([...out, out[0]], 0.12, P.soot, 0.6);
  B.leaf(box(x - w / 2 + 0.22, y - h * 0.24, x + w / 2 - 0.22, y + h * 0.24));
  B.ink(box(x - w / 2 + 0.22, y - h * 0.24, x + w / 2 - 0.22, y + h * 0.24), W * 0.8, P.lac, {
    closed: true,
  });
  B.gold(box(x - w / 2 + 0.13, y - h * 0.36, x + w / 2 - 0.13, y + h * 0.36), W * 0.7, { closed: true });
  B.ink(out, W * 1.2, P.soot, { closed: true });
}
// the strap that holds it shut, hanging loose
export function strap(B, x, y, long, t = 0) {
  const l = spline(
    Array.from({ length: 7 }, (_, i) => [
      x + Math.sin(i * 0.9 + t * 1.6) * 0.07 * i * 0.6,
      y + (long * i) / 6,
    ]),
    { n: 4 },
  );
  B.ink(l, 0.085, P.lac);
  B.ink(l, 0.085 - W, P.orpiment);
  B.ink(l, 0.03, P.cinnabar);
  const [u, v] = l.at(-1);
  B.ink(arc(u, v + 0.09, 0.08, 0, TAU, 14), 0.026, P.indigo);
  B.gold(arc(u, v + 0.09, 0.08, 0, TAU, 14), 0.018);
}
export { box, swell };
