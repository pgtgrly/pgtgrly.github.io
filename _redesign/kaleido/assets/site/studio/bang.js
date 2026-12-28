/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bomb in the studio's mark. Every bang does something else to the tube, and the tube gets over it.
import { rng } from '../tools.js';

const r = rng(5);
const AFTER = [
  (w) => {
    w.crack = 1;
    w.say('The mirrors have cracked. They mend.');
  },
  (w) => {
    w.updown = 8;
    w.say('Now down is up.');
  },
  (w) => {
    w.extra = 9;
    w.say('It has knocked another mirror in.');
  },
];

export function fuse(w) {
  let times = 0;
  w.light = (secs = 2.6) => {
    if (w.fuse > 0) return;
    if (w.ring() || w.flip()) return;
    w.fuse = secs;
    w.noise('fuse');
    w.crew?.brace();
  };
  w.blow = () => {
    const bombs = w.T.filter((t) => t.set === 'bomb' && t.k > 0.5),
      from = bombs.find((t) => t.home) ?? bombs[0] ?? { x: 0, y: 0 };
    w.fuse = 0;
    w.flash = 1;
    w.er = 16; // how long the rest of the letters stay
    w.noise('bang');
    for (const t of w.T) {
      if (t.set === 'charm') continue;
      const [dx, dy] = [t.x - from.x, t.y - from.y],
        d = Math.hypot(dx, dy) + 30;
      if (d < 34) continue;
      const v = (90000 / (d + 70)) * w.U;
      t.vx += (dx / d) * v * (0.7 + r() * 0.6);
      t.vy += (dy / d) * v * (0.7 + r() * 0.6);
      t.w += (r() - 0.5) * 12;
      t.loose = 0.55 + r() * 0.3;
      if (t.late) [t.x, t.y] = [from.x, from.y]; // these were in the bomb
    }
    w.crew?.toss(from);
    AFTER[times++ % AFTER.length](w);
  };
}
