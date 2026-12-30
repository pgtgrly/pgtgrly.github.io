/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How one doll becomes the room of the next. Scrolling lifts her upper half off, dot for dot with the words on it. The lower
// half sinks and grows until we stand in it, the upper one closes over us as a dome, and between their rims a ring of daylight
// stays open. The older shells move away behind that ring.
import { ease, mix, max, min } from './paintbox.js';
import { outline, halves } from './dolls.js';
import { nicheOf, hollow } from './niche.js';
import { moulding } from './lathe.js';

export const RIM = { low: 0.1, high: -0.17 }; // of a window's height: where the two rims are seen from inside
const between = (a, b, t) => a * (b / a) ** t;

// sizes of the dolls whose words are on the page
export function measured(f, W, H) {
  const head = min(0.3 * W, 0.235 * H),
    belly = min(0.58 * W, 0.42 * H),
    neck = f.head.y + f.head.h - 0.1 * head,
    crown = neck - 1.8 * head,
    seam = f.seam ? f.seam.y + f.seam.h * 0.45 : f.words.y + f.words.h + 0.2 * belly;
  const line = outline({
    head,
    belly,
    seam: crown - seam,
    foot: crown - seam - (f.seam ? 0.85 : 0.72) * belly,
  });
  return { line, crown, R: belly, S: seam, niche: f.room ? nicheOf(line, f.room, crown) : null };
}
export const shapes = (bench, { line, niche }, around, old) => {
  const h = halves(line, around, 0.075, niche),
    path = niche?.path();
  return {
    upper: bench.shape(h.upper, old?.upper),
    lower: bench.shape(h.lower, old?.lower),
    frame: niche && bench.shape(moulding(path, line.belly * 0.026, line.seam), old?.frame),
    thread: niche && bench.shape(moulding(path, line.belly * 0.011, line.seam, 6), old?.thread),
    hollow: niche && bench.shape(hollow(niche, path, line.seam), old?.hollow),
    deep: h.deep,
    wall: h.wall,
  };
};

// Doll i while she opens: q runs from 0 to 1 with the way to the next stop, `past` is the same in px. `d` is she, `n` the next.
// Heights are px below the window's upper edge
export function opening(i, q, past, d, n, v) {
  const { H, D } = v,
    hall = 1.9 * (D + n.R),
    seam = d.S - d.gone;
  const low = RIM.low * H;
  if (i === 0) {
    const g = 1 + 0.8 * ease(q / 0.5),
      crown = d.crown - past,
      up = crown + (d.S - d.crown) * g;
    const lid = {
      r: between(d.R * g, hall, ease((q - 0.3) / 0.62)),
      y: q < 1 ? up : up,
      tall: g,
      z: mix(-d.R * g, -n.R, ease((q - 0.3) / 0.7)),
    };
    const t = ease((q - 0.24) / 0.56);
    const cup = {
      r: between(d.R * g, hall, t),
      y: max(mix(mix(d.S, 0.66 * H, ease(q / 0.35)), low, ease((q - 0.46) / 0.54)), 0),
      z: mix(-d.R * g, -n.R, t),
    };
    cup.y = max(cup.y, q < 0.4 ? lid.y : 0);
    cup.tall = cup.r / d.R;
    return { lid, cup, hall };
  }
  const y = seam - past,
    t = ease((q - 0.06) / 0.74),
    a = ease((q - 0.25) / 0.7);
  const cup = { r: between(d.R, hall, t), y: mix(seam, low, ease((q - 0.1) / 0.9)), z: mix(-d.R, -n.R, t) };
  cup.y = max(cup.y, y);
  cup.tall = cup.r / d.R;
  const r = between(d.R, hall, a);
  return { lid: { r, y, tall: 1, z: mix(-r, -n.R, ease((q - 0.72) / 0.28)) }, cup, hall };
}
// the same shells seen from further away: k times as far from the eye, with less light between them
export function further(o, k, v, squeeze) {
  const far = (z) => v.D + (z - v.D) * k,
    y = (h) => -v.away(-h, k);
  const lid = { ...o.lid, r: o.lid.r * k, y: y(o.lid.y), z: far(o.lid.z), tall: o.lid.tall * k },
    cup = { ...o.cup, r: o.cup.r * k, y: y(o.cup.y), z: far(o.cup.z), tall: o.cup.tall * k };
  const d = ((cup.y - lid.y) / 2) * (1 - squeeze);
  cup.y -= d;
  lid.y += d;
  return { lid, cup, hall: o.hall * k };
}
