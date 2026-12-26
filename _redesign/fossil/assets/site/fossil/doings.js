/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the buttons do: light the fuse, brush the big one free, brush everything, or bury it again.
import { any, still } from './stage.js';
import { awake } from './plan.js';
import { dig } from './state.js';
import { inTag, puff, spray, strike } from './hands.js';
import { later } from './moves.js';
import { rise } from './beasts.js';
import { setOff } from './studio.js';
import { still0 } from './finds.js';
import { tick } from './frame.js';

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
      for (let i = 0; i < 100; i++) tick(0.034);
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
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 12; i++)
        later(i * 0.06 + j * 0.02, () => {
          const x = ((i + 0.5) / 12) * dig.W,
            py = dig.y + ((j + 0.5) / 9) * dig.H;
          if (!inTag(x, py)) {
            dig.G.seed = i * 3 + j;
            dig.G.touch(0, x, py, 1, 0.15, Math.max(dig.W / 14, dig.H / 11), 0.7);
            dig.G.touch(0, x + dig.W / 24, py, 1, -0.15, Math.max(dig.W / 14, dig.H / 11), 0.7);
            if (any() < 0.5) spray(x, py, 1, 0, 5, 340);
            if (any() < 0.2) puff(x, py, 1, 90);
          }
        });
  },
  bury: () => {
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
