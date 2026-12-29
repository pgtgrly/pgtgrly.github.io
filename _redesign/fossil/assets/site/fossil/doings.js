/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the buttons do: light the fuse, brush the big one free, brush everything, or bury it again.
import { any, still, lite } from './stage.js';
import { awake } from './plan.js';
import { dig } from './state.js';
import { inTag, puff, spray, strike } from './hands.js';
import { later } from './moves.js';
import { rise } from './beasts.js';
import { setOff } from './studio.js';
import { still0 } from './finds.js';
function sweep(clear) {
  const y = scrollY,
    end = scrollY + dig.H;
  dig.G.touch(clear ? 7 : 8, dig.W * 0.5, y + dig.H * 0.5, 1, 0, dig.H * 0.5, 1);
  if (clear) for (const m of dig.big.marks) if (m.y >= y && m.y <= end) m.on = 1;
}

export const DO = {
  bomb: setOff,
  wake: () => {
    if (dig.big.state === 'gone' || (still && dig.big.state !== 'lying')) {
      dig.big.state = 'lying';
      dig.big.path = null;
      still0();
      dig.lost = true;
      if (still) return awake.clear();
    }
    if (dig.big.state !== 'lying') return;
    if (still) {
      rise();
      // Open straight to the standing pose, without simulating 100 frames.
      dig.big.t = 3.6;
      return;
    }
    const P = [...dig.big.pts.slice(0, 19).reverse(), ...dig.big.pts.slice(19)].map((p) => [p.x, -p.y]);
    P.forEach((p, i) =>
      later(i * 0.035, () => {
        const n = P[Math.min(P.length - 1, i + 1)];
        strike(0, p[0], p[1], n[0] - p[0] || 1, n[1] - p[1], dig.big.L * 0.085, 0.8);
        spray(p[0], p[1], 1, any() - 0.5, 4, 240);
        if (i % 6 === 0) puff(p[0], p[1], 1, 60);
      }),
    );
  },
  clear: () => {
    if (still) return sweep(true);
    const across = lite ? 8 : 12,
      down = lite ? 6 : 9;
    for (let j = 0; j < down; j++)
      for (let i = 0; i < across; i++)
        later(i * 0.06 + j * 0.02, () => {
          const x = ((i + 0.5) / across) * dig.W,
            py = dig.y + ((j + 0.5) / down) * dig.H;
          if (!inTag(x, py)) {
            dig.G.seed = i * 3 + j;
            dig.G.touch(0, x, py, 1, 0.15, Math.max(dig.W / (across + 1), dig.H / (down + 1)), 0.7);
            dig.G.touch(
              0,
              x + dig.W / 24,
              py,
              1,
              -0.15,
              Math.max(dig.W / (across + 1), dig.H / (down + 1)),
              0.7,
            );
            if (any() < 0.5) spray(x, py, 1, 0, 5, 340);
            if (any() < 0.2) puff(x, py, 1, 90);
          }
        });
  },
  bury: () => {
    if (still) sweep(false);
    else
      for (let j = 0; j < 6; j++)
        for (let i = 0; i < 8; i++)
          later(any() * 0.9, () => {
            const x = ((i + any()) / 8) * dig.W,
              py = dig.y + ((j + any()) / 6) * dig.H;
            if (!inTag(x, py)) {
              dig.G.touch(5, x, py, 0, 1, Math.max(dig.W, dig.H) / 15, 1, 6 + any() * 7);
              spray(x, py, any() - 0.5, any() - 0.5, 5, 90);
            }
          });
    if (dig.big.state === 'gone') {
      dig.big.state = 'lying';
      dig.big.path = null;
      still0();
      dig.lost = true;
    } else
      dig.big.marks.forEach((m) => {
        m.on = 0;
      });
  },
};
