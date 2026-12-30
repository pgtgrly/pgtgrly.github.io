/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands about in one place. It is laid out by the window: "seen from this stop, this leaf is there and so large", and
// from then on it is a thing in the valley that one can walk past.
import { sin, clip, ease } from './paintbox.js';

export function things(T, q) {
  let list = [],
    e0 = null;
  const o = {
    from(eye) {
      e0 = eye;
      list = [];
    },
    // a dot of the window, at that depth
    at: (px, py, z) => e0.under(px, py, z),
    metre: (z) => (e0.z - z) / e0.F, // what one px of the window is there
    // `size` is how many px of the window one px of the painting takes
    add(name, px, py, z, size, how = {}) {
      const [x, y] = e0.under(px, py, z);
      return o.stand(name, x, y, z, size * o.metre(z), { big: Math.max(1.5, size * 2.8), ...how });
    },
    stand(name, x, y, z, m, how = {}) {
      const it = { q: name, x, y, z, m, how };
      list.push(it);
      return it;
    },
    draw(t) {
      for (const p of list) {
        const how = p.how;
        if (how.mirror !== undefined) how.tint[0] = T.e.py(p.y, p.z) + how.mirror;
        // a leaf that hangs across the way moves aside for whoever comes through
        const aside = how.part ? how.part * ease(clip((13 - T.e.z + p.z) / 10)) : 0;
        T.put(
          q[p.q],
          how.drift === undefined ? p.x + aside * 4.6 : p.x + sin(t * 0.05 + how.drift) * 3,
          p.y,
          p.z,
          p.m,
          how,
        );
      }
    },
  };
  return o;
}
