/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Times and places: what the clock says there, and what stands in the sky at that moment.
import { mod, unit, days, gmst, bodies } from './sky.js';
import { turned, local, sn, cs } from './turns.js';
const ist = (ms) => new Date(ms + 330 * 6e4),
  today = () => {
    const t = ist(Date.now());
    return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}-${String(t.getUTCDate()).padStart(2, '0')}`;
  };
export const when = (s) => {
  if (s[0] === '@') return [s.slice(1) * 1000, 330];
  const m = s
      .replace('now', today())
      .match(/(\d+)-(\d+)-(\d+) (\d+):(\d+) ([+-])(\d+):(\d+)/)
      .slice(1),
    z = (m[5] === '-' ? -1 : 1) * (+m[6] * 60 + +m[7]);
  return [Date.UTC(m[0], m[1] - 1, m[2], +m[3], +m[4]) - z * 6e4, z];
};
const dawn = () => {
  let [ms, z] = when('now 27:00 +05:30');
  for (; ; ms += 12e4) {
    const d = days(ms),
      b = bodies(d)[0];
    if (sn(b.de) * sn(12.97) + cs(b.de) * cs(12.97) * cs(gmst(d) + 77.59 - b.ra) > -0.235) return [ms, z];
  }
}; // the moment the east begins to pale
// everything that is in the sky at a time and a place
export function skyAt(at, lat, lon, ex = {}) {
  const [ms, zone] = at === 'dawn' ? dawn() : when(at),
    d = days(ms),
    lst = mod(gmst(d) + lon, 360),
    L = local(lst, lat),
    all = bodies(d, lst, lat).map((b) => ({ ...b, v: turned(L, unit(b.ra, b.de)) }));
  return { ms, zone, lat, lon, lst, all, sun: all[0].v, moon: all[1], year: 0, ...ex };
}
