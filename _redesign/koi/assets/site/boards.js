/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the words lie on. Each is built exactly as large as its words are on this screen, so a longer list only makes a longer
// raft. The upper side is always at the same height, there the page and the river have the same scale.
//
//   const b = boards(shop);
//   yield* b.size(river, frames)   after a layout, with breaks
//   b.put()                   each picture
//   b.edges                   where water runs against something: [x0, x1, z]
import { gather, box, tube, pill, ball, lathe, cutting, at, on, spin, scaled, WOOD, ROCK, CLOTH, THIN, LAMP, METAL, LACQUER, X, Y, Z } from './solids.js'; // prettier-ignore
import { random, sin, cos, abs, max, min, hypot, TAU } from './paintbox.js';
import { LEVEL } from './course.js';

const PLANK = 0.62;
const rope = { dye: [0.72, 0.6, 0.4], kind: CLOTH, gloss: 0.1 };

function* raft(g, { x0, x1, z0, z1 }) {
  const dice = random(1207),
    w = x1 - x0,
    mid = (x0 + x1) / 2,
    n = max(3, Math.round((z1 - z0) / PLANK)),
    each = (z1 - z0) / n;
  for (let i = 0; i < n; i++) {
    if (i % 4 === 3) yield;
    const a = dice(),
      dye = [0.112 + 0.022 * a, 0.065 + 0.013 * a, 0.045 + 0.009 * a]; // wet, and dark enough for pale words in the sun
    g.put(
      box(w + 0.12 * dice(), 0.2, each - 0.025, 0.03),
      on(at(mid + (dice() - 0.5) * 0.12, LEVEL - 0.1 - 0.012 * dice(), z0 + (i + 0.5) * each), spin(0, (dice() - 0.5) * 0.006, 0)),
      { dye, grain: 0.75, gloss: 0.3, kind: WOOD, along: X, fine: 1.6 },
    ); // prettier-ignore
    // nails
    for (const x of [x0 + 0.26, x1 - 0.26])
      for (const d of [-0.16, 0.16]) g.put(ball(0.035, 8, 4, 0.5), at(x + d * 0.4, LEVEL + 0.004, z0 + (i + 0.5) * each + d), { dye: [0.36, 0.34, 0.32], kind: METAL }); // prettier-ignore
  }
  // the logs that carry it stick out at both ends
  for (const x of [x0 + 0.32, mid, x1 - 0.32])
    g.put(pill(0.17, z1 - z0 + 0.5, 12), on(at(x, 0.0, z0 - 0.25), spin(1.5708, 0, 0)), { dye: [0.34, 0.23, 0.15], grain: 0.8, gloss: 0.3, kind: WOOD }); // prettier-ignore
  // and rope keeps them together
  for (const x of [x0 + 0.32, x1 - 0.32])
    for (const [z, s] of [
      [z0 - 0.08, 1],
      [z1 + 0.08, -1],
    ])
      // prettier-ignore
      for (let k = 0; k < 3; k++) {
        const c = Array.from({ length: 13 }, (_, i) => [x + 0.21 * cos((i / 12) * TAU), 0.02 + 0.21 * sin((i / 12) * TAU), z + s * k * 0.06]); // prettier-ignore
        g.put(tube(c, 0.034, 6, { up: Z }), at(0, 0, 0), rope);
      }
}
// a slab that the river has not worn away yet. No gloss: the sun must not lie in it behind the words
function* slab(g, { x0, x1, z0, z1 }) {
  const w = (x1 - x0) / 2,
    l = (z1 - z0) / 2,
    r = 0.55;
  const far = (x, z) => {
    const a = max(0, abs(x) - w + r),
      b = max(0, abs(z) - l + r),
      wave =
        0.075 * sin(z * 1.7 + x) +
        0.05 * sin(z * 4.1 + 1) +
        0.05 * sin(x * 3.3 + z * 0.8) +
        0.03 * sin(z * 9 + x * 5);
    return max(hypot(a, b) - r, abs(x) - w, abs(z) - l) + wave;
  };
  const step = max(0.13, (2 * (l + 0.3)) / 110);
  const s = yield* cutting({ x0: -w - 0.3, x1: w + 0.3, z0: -l - 0.3, z1: l + 0.3, step, far, thick: 0.75, high: (x, z) => 0.012 * sin(x * 2.3 + z * 1.1) + 0.012 * sin(z * 3.7) }); // prettier-ignore
  g.put(s, at((x0 + x1) / 2, LEVEL - 0.01, (z0 + z1) / 2), { dye: [0.095, 0.112, 0.138], gloss: 0, flame: 0, kind: ROCK, from: [3, 7, 1] }); // prettier-ignore
}
// a sheet of paper that was folded into something that floats: flat in the middle, its edges stand up, bow and stern are drawn
// together
function* slip(g, { x0, x1, z0, z1 }, i) {
  const w = (x1 - x0) / 2,
    l = (z1 - z0) / 2,
    mid = at((x0 + x1) / 2, 0, (z0 + z1) / 2),
    paper = { dye: [0.955, 0.925, 0.85], kind: THIN, gloss: 0.05 },
    dark = { dye: [0.86, 0.79, 0.68], kind: THIN, gloss: 0.05 };
  g.put(box(w * 2 - 0.02, 0.03, l * 2 - 0.02, 0.008), on(mid, at(0, LEVEL - 0.015, 0)), paper);
  // the sides: a strip that leans out
  const lean = 0.075,
    up = 0.13;
  const strip = (a, b, out) => {
    const p = [a, b, [b[0] + out[0], b[1] + up, b[2] + out[1]], [a[0] + out[0], a[1] + up, a[2] + out[1]]],
      n = [];
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      v = [out[0], up, out[1]],
      m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
      d = hypot(...m) * Math.sign(m[1] || 1);
    for (let k = 0; k < 4; k++) n.push(...m.map((q) => q / d));
    return { p: p.flat(), n, f: [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2] };
  };
  const y = LEVEL - 0.01;
  g.put(strip([-w, y, l], [w, y, l], [0, lean]), mid, dark).put(
    strip([w, y, -l], [-w, y, -l], [0, -lean]),
    mid,
    dark,
  );
  // bow and stern: two sails of paper that meet in a point
  for (const s of [-1, 1]) {
    const nose = 0.3 + 0.05 * sin(i * 3 + s);
    const p = [s * w, y, -l, s * w, y, l, s * (w + nose), y + 0.2, 0],
      n = [-s * 0.35, 0.93, 0, -s * 0.35, 0.93, 0, -s * 0.35, 0.93, 0];
    g.put({ p, n, f: [0, 1, 2, 0, 2, 1] }, mid, dark);
    g.put(strip([s * w, y, -l], [s * (w + nose), y + 0.08, 0], [0, -0.03]), mid, paper);
    g.put(strip([s * w, y, l], [s * (w + nose), y + 0.08, 0], [0, 0.03]), mid, paper);
  }
  yield;
  // what is under the water
  g.put(box(w * 1.8, 0.3, l * 1.5, 0.12), on(mid, at(0, LEVEL - 0.19, 0)), dark);
}

export function boards(shop) {
  let list = [];
  const edges = [];
  // Each is built round its own middle, and only again when it has another size: what stands above it may grow
  function* add(build, b, name) {
    const w = (b.x1 - b.x0) / 2,
      l = (b.z1 - b.z0) / 2,
      old = kept.get(name);
    if (!old || abs(old.w - w) > 0.005 || abs(old.l - l) > 0.005) {
      const g = gather();
      yield* build(g, { x0: -w, x1: w, z0: -l, z1: l });
      kept.set(name, { thing: yield* shop.build(g, old?.thing), w, l });
    }
    list.push({ name, place: at((b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2), z0: b.z0, z1: b.z1 });
    edges.push([b.x0, b.x1, b.z0, b.z1]);
  }
  const kept = new Map();
  return {
    edges,
    *size(river, frames) {
      list = [];
      edges.length = 0;
      for (const f of frames) {
        const name = f.e.dataset.stop;
        if (name === 'studio' || name === 'talks')
          yield* add(name === 'studio' ? raft : slab, river.box(f, f.board), name);
        if (name === 'writing')
          for (const [i, s] of f.slips.entries())
            yield* add((g, b) => slip(g, b, i), river.box(f, s), `slip${i}`);
        f.e.classList.toggle('made', true);
      }
    },
    // what is not on the page right now is not looked at
    put(near, far) {
      for (const { name, place, z0, z1 } of list)
        if (z1 > far && z0 < near) shop.put(kept.get(name).thing, place);
    },
  };
}
void [lathe, scaled, LAMP, LACQUER, Y, min];
