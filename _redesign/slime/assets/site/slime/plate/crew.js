/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two of them on the plate: where they stand, what the mould has to keep clear of, and all the bars they are made of.
import { band, $, $$ } from '../page.js';
import { feed } from '../mould/food.js';
import { NEVER } from '../mould/grid.js';
import { plate, at } from './plate.js';
import { dog, dogBars, settleIn } from './dog.js';
import { robot, robotBars } from './robot.js';

const spotOf = (el, dir) => {
  const r = at(el);
  return { x: r.x + r.w / 2, y: r.y + r.h, s: r.h, dir };
};
export const settle = () => {
  if (band) return;
  const stand = $('.stand'),
    dens = $$('.den').filter((el) => el.offsetWidth);
  robot.s = 0;
  if (stand?.offsetWidth) {
    Object.assign(robot, spotOf(stand, 1));
    for (const e of [-1, 1])
      feed(plate.net, { x: robot.x + e * robot.s * 0.3, y: robot.y + 4, far: 320, kin: 0, weight: 0.8 });
  }
  settleIn(dens.map((el) => spotOf(el, el.dataset.faces === 'left' ? -1 : 1)));
};
// discs that the mould stays out of: [x, y, radius]
export const guards = () => {
  const { bomb, guest } = plate,
    out = [];
  if (robot.s)
    out.push(
      [robot.x, robot.y - robot.s * 0.68, robot.s * 0.4],
      [robot.x, robot.y - robot.s * 0.24, robot.s * 0.2],
    );
  if (bomb?.place === 'down') out.push([bomb.x, bomb.y, bomb.r * 0.98]);
  if (guest) out.push([guest.x, guest.up, guest.r]);
  for (const o of plate.given) if (o.ready && !o.told) out.push([o.x, o.y, o.r * 1.9]);
  return out;
};
plate.guards = guards;
export const dogGuard = () => [dog.x + dog.dir * dog.s * 0.1, dog.y - dog.s * 0.5, dog.s * 0.42];

// a cut goes through them too, and closes again
const wounds = () => {
  const now = plate.net.t;
  return plate.cuts
    .filter((c) => now < c.end)
    .map(({ l, end }) => [
      ...l,
      5 * Math.min(1, (end - now) * 2.4),
      5 * Math.min(1, (end - now) * 2.4),
      0,
      0,
    ]);
};
export const bars = () => [...robotBars(), ...dogBars(), ...wounds()];

// how far a bar of a letter has grown: 0 to 1
export const grown = (shape, bar) => {
  const { from } = bar.home,
    { t } = plate.net;
  if (!from) return 0;
  const seen =
      from.t + Math.hypot((bar.a[0] + bar.b[0]) / 2 - from.x, (bar.a[1] + bar.b[1]) / 2 - from.y) / 300,
    k = Math.min(1, Math.max(0, (t - Math.max(seen, bar.hurt ?? -NEVER)) / 0.9)),
    left = shape.on ? 1 : Math.max(0, 1 - (t - shape.gone) / 0.8);
  return k * k * (3 - 2 * k) * left;
};
