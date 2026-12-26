/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Talks, on brass plates.
import { lots } from '../floor/flowers.js';
import { paint, plate, plateStuff } from '../floor/things.js';
import { phone, solids, every } from '../stage.js';
import { live } from '../live.js';
import { $$, mix, ease } from '../page.js';
import { lamp } from '../floor/lamps.js';

const glow = { value: 0.3 };
const plates = lots(paint(plate(), '#d9a441', 0.3, 1), plateStuff(glow), $$('.plate').length);
export function talks(p) {
  const small = phone(),
    U = live.U,
    X = live.plan.X * U,
    Z = live.plan.Z * U;
  $$('.plate', p.el).forEach((e, i) => {
    const b = p.box(e),
      r = (b.w / 2) * 0.97;
    plates.put(b.x, 0, b.z, 0, i * 2.1, 0, r);
    solids.push([b.x, -r * 0.72, b.z, r * 1.12]);
  });
  if (!small) {
    for (const [x, z, t] of [
      [-1, -0.92, 0.7],
      [1, -0.92, -0.7],
      ...(live.plan.o.flat
        ? []
        : [
            [-0.34, -0.93, 0.4],
            [0.34, -0.93, -0.4],
          ]),
    ])
      lamp(p.x + X * x, p.y + Z * z, { turn: t, r: 0.044 });
  } else
    for (const s of [-1, 1])
      // half out of the window, clear of the words between them
      lamp(p.x + (live.plan.FW / 2 - 0.3) * U * s, p.y - Z * 1.02, { turn: -0.25 * s, r: 0.032, power: 0.8 });
}
every.push(() => {
  glow.value = mix(phone() ? 0.56 : 0.54, 0.3, ease(0.3, 0.6, live.morning));
});
