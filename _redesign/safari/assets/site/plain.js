/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands on the plain where the name runs: tufts of grass, and a few flat trees with long shadows. All of it slides by
// under the herd and comes in again on the other side.
import { FIELD, STANDS } from './cards.js';
import { random, max, min } from './paintbox.js';

const { floor } = Math;
const turnOf = (x, long) => x - floor(x / long + 0.5) * long;

export function plain({ yard, tall, full }) {
  const dice = random(515),
    LONG = tall ? 84 : 150,
    many = full ? 2100 : 760;
  const tufts = Array.from({ length: many }, () => {
    const near = dice() ** 1.7, // more of them where you see them well
      h = 0.55 + 0.6 * dice(),
      c = dice(),
      q = dice();
    return {
      x: dice() * LONG,
      z: 44 - near * (tall ? 112 : 130),
      w: h * (1.3 + 0.7 * dice()),
      h,
      field: q < 0.4 ? FIELD.grass : q < 0.75 ? FIELD.seeds : FIELD.tuft,
      ink: [0.8 + 0.24 * c, 0.5 + 0.16 * c, 0.16 + 0.08 * c, 1],
      more: { sway: 0.05 + 0.05 * dice(), seed: dice() * 2 - 1, blur: 0 },
    };
  });
  const FAR = 340,
    trees = (
      tall
        ? [[-40, -270, 4], [18, -330, 5], [66, -290, 3.8], [-90, -380, 5], [114, -310, 4.4], [-14, -420, 5.6]]
        : [[-60, -270, 4], [18, -330, 5], [76, -290, 3.8], [-110, -380, 5], [120, -310, 4.4], [-14, -420, 5.6], [44, -390, 5]]
    ).map(([x, z, size], i) => yard.add('far tree', { z, size, yaw: i, up: -0.1, home: x, shades: false })); // prettier-ignore
  return {
    trees,
    draw(cards, eye, slide, on) {
      const [ax, ay, az, aw] = eye.rows[3],
        [bx, by, bz, bw] = eye.rows[0];
      if (!on) return;
      for (const g of tufts) {
        const x = eye.at[0] + turnOf(g.x - slide - eye.at[0], LONG),
          deep = ax * x + ay * 0.3 + az * g.z + aw;
        if (deep < 0.9 || Math.abs(bx * x + by * 0.3 + bz * g.z + bw) > deep + 1.5) continue;
        const soft = max(0, 1 - (deep - 0.9) / 2.6);
        g.more.blur = soft > 0 ? 0.6 + soft * 2.6 : 0;
        g.ink[3] = min(1, (deep - 0.9) / 1.1);
        cards.put(g.field, STANDS, x, -0.05, g.z, g.w, g.h, g.ink, g.more);
      }
    },
    step(slide, on) {
      for (const t of trees) {
        t.on = on;
        t.x = turnOf(t.home - slide, FAR);
      }
    },
  };
}
