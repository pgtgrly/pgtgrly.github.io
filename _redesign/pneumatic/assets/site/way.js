/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way the pipe takes through the house: straight runs with round elbows between them, cut into short slices of the same
// length. Everything that travels in it only knows how far it has come.
//
//   const w = way([{ x, y, z, bend, wide, glass, room }, …]);
//   w.long                how long it is
//   w.at(d)               { p, t, n, a, wide, glass, room, turns }: place, the way ahead, towards the visitor, across, half its
//                         width, whether one can look in, which room, and how sharply it bends there
//   w.of(i)               how far the corner i of the list is
//   w.nearest(eye, x, y)  the place that is seen closest to a dot of the window: { d, off }
import { cross, unit } from './lens.js';
import { ease, mix, hypot } from './paintbox.js';

const ROUND = 0.12; // px of an elbow's arc for each step of the first, finer count
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  plus = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// the corners made round: many points with the corner each belongs to, as a number between two corners
function rounded(list) {
  const out = [],
    P = list.map((q) => [q.x, q.y, q.z]);
  P.forEach((p, i) => {
    if (!i || i === P.length - 1) return out.push([p, i]);
    const [a, b] = [minus(P[i - 1], p), minus(P[i + 1], p)],
      [la, lb] = [hypot(...a), hypot(...b)],
      [ua, ub] = [unit(a), unit(b)],
      half = Math.acos(Math.max(-1, Math.min(1, dot(ua, ub)))) / 2;
    if (half > 1.555) return out.push([p, i]);
    const reach = Math.min((list[i].bend ?? 90) / Math.tan(half), la * 0.499, lb * 0.499),
      r = reach * Math.tan(half),
      middle = unit(plus(ua, ub, 1)),
      hub = plus(p, middle, r / Math.sin(half)),
      from = minus(plus(p, ua, reach), hub),
      to = minus(plus(p, ub, reach), hub),
      sweep = Math.PI - 2 * half,
      n = Math.max(3, Math.ceil(sweep * r * ROUND));
    for (let k = 0; k <= n; k++) {
      const t = k / n,
        [u, v] = [Math.sin((1 - t) * sweep), Math.sin(t * sweep)].map((x) => x / Math.sin(sweep));
      out.push([
        [0, 1, 2].map((j) => hub[j] + from[j] * u + to[j] * v),
        i + (t - 0.5) * 0.2 * Math.min(1, reach / 60),
      ]);
    }
  });
  return out;
}

// `step`: px between two slices
export function way(list, step = 10) {
  const fine = rounded(list),
    lengths = [0];
  for (let i = 1; i < fine.length; i++)
    lengths.push(lengths[i - 1] + hypot(...minus(fine[i][0], fine[i - 1][0])));
  const long = lengths.at(-1),
    n = Math.ceil(long / step);
  step = long / n;
  const slices = [];
  for (let k = 0, i = 0; k <= n; k++) {
    const d = k * step;
    while (i < fine.length - 2 && lengths[i + 1] < d) i++;
    const t = Math.min(1, (d - lengths[i]) / (lengths[i + 1] - lengths[i] || 1)),
      c = mix(fine[i][1], fine[i + 1][1], t),
      j = Math.min(list.length - 2, Math.max(0, Math.floor(c))),
      f = Math.min(1, c - j),
      [a, b] = [list[j], list[j + 1]];
    slices.push({
      p: [0, 1, 2].map((q) => mix(fine[i][0][q], fine[i + 1][0][q], t)),
      wide: mix(a.wide, b.wide, ease(f)),
      glass: a.glass && b.glass ? 1 : 0,
      room: mix(a.room ?? 0, b.room ?? 0, ease(f)),
      corner: c,
    });
  }
  // the side that faces the visitor, carried on where the pipe runs straight at him
  let last = [0, 0, 1];
  slices.forEach((s, k) => {
    s.t = unit(minus(slices[Math.min(n, k + 1)].p, slices[Math.max(0, k - 1)].p));
    const free = plus([0, 0, 1], s.t, -s.t[2]),
      kept = plus(last, s.t, -dot(last, s.t)),
      sure = ease((hypot(...free) - 0.12) / 0.4);
    s.n = last = unit(
      plus(
        free.map((v) => v * sure),
        kept,
        1 - sure,
      ),
    );
    s.a = cross(s.t, s.n);
  });
  slices.forEach((s, k) => {
    const [a, b] = [slices[Math.max(0, k - 2)].t, slices[Math.min(n, k + 2)].t];
    s.turns = hypot(...minus(a, b)) / (4 * step);
  });
  const three = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  return {
    long,
    step,
    slices,
    at(d) {
      const k = Math.max(0, Math.min(n - 1e-6, d / step)),
        i = Math.floor(k),
        t = k - i,
        [a, b] = [slices[i], slices[i + 1]];
      return {
        p: three(a.p, b.p, t),
        t: three(a.t, b.t, t),
        n: three(a.n, b.n, t),
        a: three(a.a, b.a, t),
        wide: mix(a.wide, b.wide, t),
        glass: t < 0.5 ? a.glass : b.glass,
        room: Math.round(a.room),
        turns: mix(a.turns, b.turns, t),
      };
    },
    of: (i) => slices.findIndex((s) => s.corner >= i - 1e-6) * step,
    // how far along the place is that lies closest to one in the house
    nearestTo: (p) =>
      slices.reduce((a, b, i) => (hypot(...minus(b.p, p)) < hypot(...minus(slices[a].p, p)) ? i : a), 0) *
      step,
    nearest(eye, x, y, from = 0, to = long) {
      let best = { d: 0, off: 1e9 };
      for (let k = Math.max(0, Math.floor(from / step)); k <= Math.min(n, to / step); k++) {
        const [a, b, big] = eye.seen(...slices[k].p);
        if (big <= 0) continue;
        const off = hypot(a - x, b - y) - slices[k].wide * big;
        if (off < best.off) best = { d: k * step, off };
      }
      return best;
    },
  };
}
