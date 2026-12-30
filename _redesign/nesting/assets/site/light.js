/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { clip, mix, hypot } from './paintbox.js';
import { lampOf } from './dress.js';

// The hours of the day, one for each stop, and the wood of each doll from inside.
export const SUNS = [
  // morning in the room
  {
    sun: [-0.62, 0.5, 0.72],
    day: [1.75, 1.36, 0.92],
    sky: [0.42, 0.56, 0.66],
    ground: [0.34, 0.2, 0.13],
    air: [0.52, 0.66, 0.64],
    beyond: [1, 0.95, 0.85],
  },
  // noon, in birch
  {
    sun: [-0.66, 0.1, 0.74],
    day: [1.95, 1.6, 1.15],
    sky: [0.5, 0.5, 0.45],
    ground: [0.4, 0.26, 0.16],
    air: [0.4, 0.68, 0.76],
    beyond: [1.5, 1.32, 1.0],
  },
  // evening, in copper
  {
    sun: [-0.6, 0.1, 0.8],
    day: [2.1, 1.25, 0.62],
    sky: [0.5, 0.4, 0.4],
    ground: [0.4, 0.2, 0.2],
    air: [1.3, 0.78, 0.36],
    beyond: [1.7, 0.98, 0.5],
  },
  // a lamp, in vermilion
  {
    sun: [0.6, 0.1, 0.8],
    day: [2.0, 1.45, 0.85],
    sky: [0.4, 0.4, 0.5],
    ground: [0.3, 0.2, 0.3],
    air: [0.66, 0.3, 0.34],
    beyond: [1.6, 1.12, 0.66],
  },
  // the next morning, in lime
  {
    sun: [-0.66, 0.14, 0.74],
    day: [2.0, 1.66, 1.2],
    sky: [0.5, 0.55, 0.6],
    ground: [0.4, 0.3, 0.2],
    air: [0.95, 0.66, 0.5],
    beyond: [1.55, 1.42, 1.15],
  },
];
export const BARK = [
  [1.0, 0.86, 0.66],
  [1.0, 0.56, 0.3],
  [0.95, 0.34, 0.24],
  [1.0, 0.9, 0.74],
  [1.0, 0.86, 0.66],
];

const unit = (v) => {
  const l = hypot(...v);
  return v.map((x) => x / l);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const blend = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
// a colour of the light, as it comes out in the picture. The same sum is in lacquer.js
const seen = (x) => Math.sqrt(clip((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)));

// What lacquer.js wants to know. `from` and `to` are the hours we are between, t of the way. `halls` are the two hollows, each
// { o, bark, beyond } or 'room'. `dolls` are the two who stand in them: { d, crown, words, g: her size, open: from 0 to 1 her shadow goes }
export function lighting(s, v, { from, to, t, halls, dolls, pane, dawn }) {
  const { W, H } = s,
    A = SUNS[from],
    B = SUNS[to];
  const sun = unit(blend(A.sun, B.sun, t)),
    across = unit(cross([0, 1, 0], sun)),
    upright = cross(sun, across);
  const both = (f) => [...f(0), ...f(1)];
  const hole = (k) => {
    const { o, room } = halls[k];
    return o ? [0, o.cup.z, o.cup.r * 0.93, 0] : [0, 0, 1000, room ? 1 : 0];
  };
  const slit = (k) => {
    const { o } = halls[k];
    return o ? [-o.cup.y, -o.lid.y, 0.018 * H + 0.012 * o.cup.r, 1] : [0, 0, 1, 0];
  };
  const box = (k) => {
    const w = dolls[k]?.words;
    return w ? [w.x - W / 2 - 8, -(w.y + w.h + 6), w.x + w.w - W / 2 + 8, -w.y + 6] : [0, 0, 0, 0];
  };
  const air = blend(A.air, B.air, dawn ?? t);
  return {
    rows: v.rows(),
    eye: v.eye,
    dots: [s.gl.canvas.width, s.gl.canvas.height],
    time: s.t,
    sun,
    across,
    upright,
    glass: sun,
    day: blend(A.day, B.day, t),
    sky: blend(A.sky, B.sky, t),
    ground: blend(A.ground, B.ground, t),
    air,
    behind: air.map(seen),
    pane: pane(across, upright),
    hall: both(hole),
    gap: both(slit),
    beyond: both((k) => halls[k].beyond),
    bark: both((k) => halls[k].bark.map((x) => x * x)),
    calm: both(box),
    quiet: both((k) => [dolls[k]?.words ? (dolls[k].quiet ?? 1) : 0, 40, dolls[k]?.paper ?? 0, 0]),
    lamps: both((k) =>
      lampOf(dolls[k]?.d, (dolls[k]?.crown ?? 0) + (dolls[k] ? dolls[k].d.S - dolls[k].d.crown : 0)),
    ),
    stand: both((k) => {
      const q = dolls[k];
      return q ? [0, -q.d.R, q.d.line.neck * (q.g ?? 1) - q.crown, -q.crown] : [0, 0, 0, 0];
    }),
    girth: both((k) =>
      dolls[k]
        ? [dolls[k].d.R, dolls[k].d.line.head, 0, 0].map(
            (x) => x * (dolls[k].g ?? 1) * (1 - (dolls[k].open ?? 0)),
          )
        : [0, 0, 0, 0],
    ),
  };
}
