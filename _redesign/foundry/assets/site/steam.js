/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Steam and dust: soft clouds that rise or sink, grow, and thin out.
import { CLOD, SMOKE } from './bits.js';
import { random } from './paintbox.js';

export function steam(most) {
  const roll = random(31);
  let list = [];
  return {
    clear: () => (list = []),
    // kind: clouds, or clods of sand. cold: how much of the night's own light a cloud has
    puff({
      x,
      y,
      z = 0,
      vx = 0,
      vy = 0,
      size,
      grow = 1,
      lives = 2,
      thick = 0.5,
      cold = 5,
      clod = false,
      pull = 0,
    }) {
      if (list.length >= most) list.shift();
      list.push({ x, y, z, vx, vy, size, grow, lives: lives * (0.7 + 0.6 * roll()), thick, cold, clod, pull, age: 0, own: roll(), turn: roll() * 6, spin: (roll() - 0.5) * (clod ? 7 : 0.8) }); // prettier-ignore
    },
    step(dt) {
      for (const q of list) {
        q.age += dt;
        q.vy -= q.pull * dt;
        if (!q.clod) q.vx *= 1 - dt * 0.8;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.turn += q.spin * dt;
      }
      list = list.filter((q) => q.age < q.lives);
    },
    draw(bits) {
      for (const q of list) {
        const t = q.age / q.lives,
          s = q.size * (1 + q.grow * t);
        if (q.clod) bits.put(CLOD, q.x, q.y, q.z, s, s, q.turn, 1, Math.min(1, (1 - t) * 5), q.own);
        else
          bits.put(
            SMOKE,
            q.x,
            q.y,
            q.z,
            s,
            s,
            q.turn,
            q.cold,
            q.thick * Math.min(1, t * 6) * (1 - t) ** 1.2,
            q.own,
          );
      }
    },
  };
}
