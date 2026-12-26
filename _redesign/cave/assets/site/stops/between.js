/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Between two stops there is wall as well, and somebody ran along it: these are what one passes on the way.
import { beast } from '../beasts/herd.js';

const PASS = [
  [
    ['cat', 0.62, 0.1, 0.1, 0],
    ['horse', 0.34, 0.3, 0.72, 0.2],
  ],
  [
    ['horse', 0.6, 0, 0.05, 0],
    ['ibex', 0.4, -0.55, 0.62, 0.6],
  ],
  [
    ['ibex', 0.62, 0.05, 0.12, 0.4],
    ['ibex', 0.4, 0.5, 0.7, 0.8],
  ],
  [
    ['bison', 0.62, 0, 0.1, 0],
    ['cat', 0.42, -0.5, 0.68, 0.1],
  ],
  [
    ['horse', 0.6, -0.1, 0.05, 0.1],
    ['horse', 0.44, 0.45, 0.55, 0.5],
    ['horse', 0.34, -0.5, 0.85, 0],
  ],
];
export function between({ u, L, fine }) {
  const k = L.tall ? 0.72 : 1;
  const beasts = L.at.slice(1).flatMap((p, i) => {
    const [a, b] = [L.at[i], p];
    // the middle of the wall that neither stop uses
    const [from, to] = [
      Math.max(a.pic.x + a.pic.w / 2, a.words.x + a.words.w),
      Math.min(b.pic.x - b.pic.w / 2, b.words.x),
    ];
    const free = clamp01((to - from) / 1.35);
    if (free < 0.3) return [];
    return PASS[i % PASS.length].map(([kind, size, dx, dy, earth], j) =>
      beast(u, kind, {
        at: [(from + to) / 2 + dx * free * 0.7, p.y - 0.5 * k + dy * 1.1 * k],
        size: size * k * Math.min(1, free * 1.15),
        order: 1 + j,
        fine,
        earth,
        late: j * 0.4,
      }),
    );
  });
  return {
    meshes: beasts,
    beasts,
    bulges: beasts.flatMap((b) => b.bulges.slice(0, 2)),
    paint: ['horse', 'bison', 'ibex', 'cat'].map(
      (kind) => () => beasts.filter((b) => b.kind === kind).forEach((b) => b.paint()),
    ),
  };
}
const clamp01 = (v) => Math.min(1, Math.max(0, v));
