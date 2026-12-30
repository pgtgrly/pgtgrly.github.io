/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the builders of the fair share: one list of solid things, one of lamps, one of ropes and chains, one of what takes the
// daylight from the ground. Everything is told in metres from where one stands, `s.at` moves that somewhere else.
import { solids } from './solids.js';
import { lampList } from './lamps.js';
import { ROPE } from './lines.js';
import { OF } from './stuff.js';
import { random, sin, cos, TAU, mix } from './paintbox.js';

export function yard(fine, seed = 5) {
  const s = solids(),
    lamps = lampList(),
    lines = [],
    shades = [],
    dice = random(seed);
  const y = {
    s,
    fine,
    dice,
    lamps: lamps.all,
    inside: lamps.inside,
    lines,
    shades,
    // fewer, larger lamps and coarser wood for a weak phone
    some: (n, least = 3) => Math.max(least, Math.round(fine ? n : n * 0.5)),
    bulb(at, how = {}) {
      lamps.add(s.spot(at), { size: fine ? 0.06 : 0.08, ...how });
    },
    // from a to b, so many lamps, hanging by `sag`
    string(a, b, n, how = {}, sag = 0) {
      const many = y.some(n);
      for (let i = 0; i < many; i++) {
        const t = (i + 0.5) / many;
        y.bulb([mix(a[0], b[0], t), mix(a[1], b[1], t) - sag * 4 * t * (1 - t), mix(a[2], b[2], t)], { turn: i / 7, ...how }); // prettier-ignore
      }
    },
    circle(r, high, n, how = {}) {
      const many = y.some(n, 6);
      for (let i = 0; i < many; i++) {
        const a = (i / many) * TAU;
        y.bulb([r * sin(a), high, r * cos(a)], { turn: i / 6, ...how });
      }
    },
    wire(a, b, r = 0.012, kind = ROPE, joint = 0) {
      lines.push([...s.spot(a), r, ...s.spot(b), kind, joint]);
    },
    // a rope that hangs, with lamps on it, and little flags when `flags` is set
    rope(a, b, { sag = 0.8, every = 0.75, how = {}, flags = 0, r = 0.012 } = {}) {
      const long = Math.hypot(...a.map((v, i) => v - b[i])),
        steps = Math.max(3, Math.round(long / (fine ? 1.3 : 2.6))),
        at = (t) => [mix(a[0], b[0], t), mix(a[1], b[1], t) - sag * 4 * t * (1 - t), mix(a[2], b[2], t)];
      for (let i = 0; i < steps; i++) y.wire(at(i / steps), at((i + 1) / steps), r);
      if (every) y.string(a, b, long / every, { hue: 0, ...how }, sag + 0.07 / Math.max(sag, 0.2));
      if (!flags) return;
      const many = Math.round(long / flags),
        kinds = [OF.red, OF.pale, OF.sea, OF.honey];
      for (let i = 0; i < many; i++) {
        const p = at((i + 0.15) / many),
          q = at((i + 0.85) / many),
          tip = p.map((v, k) => (v + q[k]) / 2 - (k === 1 ? 0.34 : 0));
        s.sheet(p, q, tip, tip, kinds[i % 4]);
      }
    },
    // x, z, half wide, half deep, turned, how dark
    shade(x, z, a, b = a, turn = 0, dark = 0.7) {
      shades.push([x, z, a, b, turn, dark]);
    },
    post(at, high, r = 0.05, of = OF.iron) {
      s.pipe([at, [at[0], at[1] + high, at[2]]], r, of, { round: fine ? 7 : 4, ends: true });
    },
  };
  return y;
}
