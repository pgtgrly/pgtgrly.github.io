/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The tail comes late. Each piece wants to lie in line with the one before it, has weight, and hangs a little. So a flick at
// the root runs down to the tip and arrives there when the back is already doing something else.
import { BEND, PITCH, TAIL, TAILS, TAILYAW, YAW } from './gait.js';

const STIFF = 260, // how hard a piece is pulled into line, at the root
  LOOSE = 15, // how soon it comes to rest
  STEP = 1 / 120;

export function tail({ soft = 0.62, hang = 0.05, curve = 0.03 } = {}) {
  const now = Array.from({ length: TAILS }, () => [0, 0]),
    speed = Array.from({ length: TAILS }, () => [0, 0]);
  let begun = false;
  return {
    now,
    speed,
    // `drag` is the wind of the run: it lays the tail straight behind him. `side` swings it, say in a turn
    step(dt, pose, { drag = 0, side = 0 } = {}) {
      const root = [
        -(pose[PITCH] - pose[BEND] * 0.375) * 0.55 + pose[TAIL],
        -pose[YAW] * 0.375 + pose[TAILYAW],
      ];
      if (!begun) {
        begun = true;
        now.forEach((a) => ((a[0] = root[0]), (a[1] = root[1])));
      }
      for (let left = Math.min(dt, 0.1); left > 1e-5; left -= STEP) {
        const h = Math.min(left, STEP);
        for (let k = 0; k < TAILS; k++) {
          const before = k ? now[k - 1] : root,
            stiff = STIFF * soft ** (k * 0.5) * (k ? 1 : 2.4);
          for (let i = 0; i < 2; i++) {
            const rest = before[i] + (i ? side * 0.12 : curve - hang * Math.cos(now[k][0]) * (k / TAILS));
            const push =
              stiff * (rest - now[k][i]) - LOOSE * soft ** (k * 0.25) * speed[k][i] - drag * now[k][i];
            speed[k][i] += push * h;
            now[k][i] += speed[k][i] * h;
          }
        }
      }
    },
  };
}
