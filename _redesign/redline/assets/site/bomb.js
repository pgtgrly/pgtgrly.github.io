/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bomb of the game: round, cross, with a cap and a fuse. In the studio it hangs over the grid like a red star.
import { block, show } from './solid.js';
import { turned, seenBy } from './eye.js';

/** at, r: where and how large. turn: which way it looks. fuse: how long it still is, 0 to 1. */
export function bomb(tube, { at, r, turn = 0, time = 0, fuse = 1 }) {
  const see = seenBy(tube.eye, { at, way: turned(turn + 0.08 * Math.sin(time * 0.4), 0.12) });
  const [x, y, z] = see([0, 0, 0]);
  tube.ball(
    [x, y, z],
    r,
    (n, v, o) => 1.05 + 2.1 * Math.max(0, -n * 0.55 + v * 0.62 + o * 0.45) ** 1.3 + 1.6 * (1 - o) ** 3,
    { lit: true },
  );
  const on = (a, b, out = 1.035) => {
    const l = Math.hypot(a, b, 1);
    return see([(a / l) * r * out, (b / l) * r * out, (-1 / l) * r * out]);
  };
  const patch = (points, level) => tube.face([points.map(([a, b]) => on(a, b))], level, { lit: true });
  for (const s of [-1, 1]) {
    patch(
      [
        [s * 0.34, -0.44],
        [s * 0.18, -0.24],
        [s * 0.12, -0.34],
        [s * 0.24, -0.47],
      ],
      0,
    );
    patch(
      [
        [s * 0.62, 0.42],
        [s * 0.16, 0.16],
        [s * 0.18, 0.3],
        [s * 0.6, 0.58],
      ],
      0,
    ); // brows
    patch(
      [
        [s * 0.5, 0.06],
        [s * 0.24, 0.06],
        [s * 0.22, 0.2],
        [s * 0.36, 0.28],
        [s * 0.5, 0.26],
      ],
      0,
    );
    patch(
      [
        [s * 0.4, 0.1],
        [s * 0.3, 0.1],
        [s * 0.3, 0.2],
        [s * 0.4, 0.2],
      ],
      4,
    );
  }
  // the mouth, in three pieces: one flat one would cut through the ball
  patch(
    [
      [-0.18, -0.24],
      [0.18, -0.24],
      [0.13, -0.34],
      [-0.13, -0.34],
    ],
    0,
  );
  const cap = block(
    [
      [
        [-0.3, 0],
        [0.3, 0],
        [0.3, 0.32],
        [-0.3, 0.32],
      ].map(([a, b]) => [a * r, (b + 0.93) * r]),
    ],
    0.6 * r,
  );
  for (const f of cap.faces) f.loops = f.loops.map((l) => l.map(([a, b, c]) => [a, b, c - 0.3 * r]));
  show(tube, cap, { at, way: turned(turn, 0.12) }, { body: (lit) => 1 + lit * 2.4 });
  // the fuse, in small straight pieces, and the spark at its end
  const line = Array.from({ length: 13 }, (_, i) => {
    const k = (i / 12) * fuse;
    return see([(k * 0.9 + 0.12 * Math.sin(k * 7)) * r, (1.24 + 0.75 * k - 0.45 * k * k) * r, 0]);
  });
  line.reduce((a, b) => (tube.wire(a, b, 3, { thick: 4.7 * r, lit: true }), b));
  const end = line.at(-1);
  for (let i = 0; i < 8; i++) {
    const a = i * 0.785 + 0.35;
    const l = (i % 2 ? 0.5 : 0.3) * r;
    tube.wire(end, [end[0] + Math.cos(a) * l, end[1] + Math.sin(a) * l, end[2]], 4, {
      thick: 2.9 * r,
      lit: true,
    });
  }
}
