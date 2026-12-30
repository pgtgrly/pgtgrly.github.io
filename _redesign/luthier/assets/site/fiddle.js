/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One violin, outside and inside. It lies on its back in its own numbers: x across, y up out of the top, the neck goes to -z.
// The body is as large as the sheet that sang (16 by 28), because it was cut out of it. Its ribs are a little too high, so
// that somebody can live in it.
//
//   const v = yield* fiddle(shop);     v.body, v.inside (things for shop.put), v.string(i, t) a place on a string, STRINGS
import { gather, cutout, cutting, fence, inside, tube, box, peg, ball, lathe, at, on, spin, scaled, bent, X, Z, THIN, METAL, GLOW, SHADE, unit } from './solids.js'; // prettier-ignore
import { sin, cos, PI, TAU, max, min, abs, hypot, mix, ease, clip } from './paintbox.js';
import { spot } from './bench.js';

export const RIB = 5, // how high the ribs are
  HOLE = { x: 3.7, z: 1.6, long: 7.6 }; // the middle of a sound hole, and how long it is
const ARCH = 1.7,
  THICK = 0.34,
  STOP = { nut: -28.4, bridge: 1.6 };
// the ground of the hall
export const GROUND = (x, z) => 0.1 - arch(x, z) * 0.75;
export const TOP = (x, z) => RIB + THICK + arch(x, z);

// half the breadth at z. Two corners on each side, where the bouts meet
const UPPER = [[0, 0], [0.012, 2.4], [0.05, 4.5], [0.11, 6.1], [0.18, 6.75], [0.25, 6.45], [0.3, 5.85], [0.335, 5.85], [0.35, 6.25]], // prettier-ignore
  WAIST = [[0.35, 6.25], [0.372, 5.35], [0.41, 4.7], [0.46, 4.45], [0.51, 4.65], [0.56, 5.4], [0.595, 6.9]],
  LOWER = [[0.595, 6.9], [0.612, 6.5], [0.65, 6.85], [0.72, 7.7], [0.79, 8], [0.87, 7.5], [0.94, 5.9], [0.985, 3], [1, 0]]; // prettier-ignore
function along(list, t) {
  let i = 0;
  while (i < list.length - 2 && list[i + 1][0] < t) i++;
  const [a, b] = [list[i], list[i + 1]],
    before = list[i - 1] ?? a,
    next = list[i + 2] ?? b,
    d = b[0] - a[0],
    s = clip((t - a[0]) / d),
    m = ((b[1] - before[1]) / (b[0] - before[0])) * d,
    n = ((next[1] - a[1]) / (next[0] - a[0])) * d;
  return (2 * s ** 3 - 3 * s * s + 1) * a[1] + (s ** 3 - 2 * s * s + s) * m + (3 * s * s - 2 * s ** 3) * b[1] + (s ** 3 - s * s) * n; // prettier-ignore
}
// asked for a hundred thousand times, so it is worked out once for every hundredth part of a step
const WIDE = Float32Array.from({ length: 2802 }, (_, i) => {
  const t = min(1, i / 2800);
  return max(0.02, along(t < 0.35 ? UPPER : t < 0.595 ? WAIST : LOWER, t));
});
export function wide(z) {
  const t = z / 28 + 0.5;
  if (t <= 0 || t >= 1) return -abs(t < 0 ? t : t - 1) * 28;
  const i = Math.floor(t * 2800);
  return WIDE[i] + (WIDE[i + 1] - WIDE[i]) * (t * 2800 - i);
}
const outline = (x, z) => {
  const slope = (wide(z + 0.2) - wide(z - 0.2)) / 0.4;
  return (abs(x) - wide(z)) / hypot(1, min(6, abs(slope)));
};
function arch(x, z) {
  // flat at the edge with a small gutter, then up
  const far = clip(-outline(x, z) / 5.2),
    lengthwise = clip(1 - (z / 13.6) ** 4);
  return (
    ARCH * ease(far) ** 0.8 * (0.55 + 0.45 * lengthwise) - 0.12 * Math.exp(-(((far - 0.13) / 0.06) ** 2))
  );
}

// The shape of a sound hole, below 0 inside it. x to the outside, z along the violin, its middle at 0, `long` from end to end.
// One stroke of a broad pen: out of the small eye, over the top, down the stem, and the same turned round into the large one
const HOOK = [[-0.142, -0.392, 0.011], [-0.128, -0.436, 0.012], [-0.09, -0.468, 0.015], [-0.048, -0.462, 0.021], [-0.022, -0.425, 0.028], [-0.02, -0.36, 0.035], [-0.022, -0.27, 0.04], [-0.016, -0.13, 0.043]]; // prettier-ignore
const STEM = (() => {
  const all = [...HOOK, [0, 0, 0.044], ...HOOK.map(([x, z, r]) => [-x, -z, r]).reverse()];
  // twice as many points, on a curve through the first ones
  return all.flatMap((p, i) => {
    const [o, q, r] = [all[i - 1] ?? p, all[i + 1], all[i + 2] ?? all[i + 1]];
    return q ? [p, p.map((v, k) => (9 * (v + q[k]) - o[k] - r[k]) / 16)] : [p];
  });
})();
export function fhole(x, z, long = 1) {
  const u = x / long,
    v = z / long;
  let best = 9;
  for (let i = 0; i < STEM.length - 1; i++) {
    const [ax, az, ar] = STEM[i],
      [bx, bz, br] = STEM[i + 1],
      dx = bx - ax,
      dz = bz - az,
      t = clip(((u - ax) * dx + (v - az) * dz) / (dx * dx + dz * dz));
    best = min(best, hypot(u - ax - dx * t, v - az - dz * t) - mix(ar, br, t));
  }
  best = min(best, hypot(u + 0.108, v + 0.372) - 0.044, hypot(u - 0.112, v - 0.366) - 0.055);
  // the two little cuts in the middle
  best = min(best, max(abs(v + 0.004 + (u < 0 ? 0.012 : -0.012)) - 0.009 + abs(u) * 0.06, abs(u) - 0.075));
  return best * long;
}
// on the violin: both of them, the upper ends nearer to each other
export const holes = (x, z) => {
  const q = abs(x) - HOLE.x,
    w = z - HOLE.z;
  return fhole(q - 0.12 * w, w, HOLE.long);
};
// as a picture, for the light that falls through: half a unit of ink is 1
export function* holeSheet(n, wideAs) {
  const dots = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const d = holes(((i + 0.5) / n - 0.5) * wideAs, ((j + 0.5) / n - 0.5) * wideAs + HOLE.z);
      dots.fill(255 * clip(0.5 - d / 2.4), (j * n + i) * 4, (j * n + i) * 4 + 4);
    }
    if (j % 16 === 15) yield;
  }
  return dots;
}

const line = (inset, n = 150) => {
  // once round, from the neck along +x and back
  const out = [];
  for (const s of [1, -1])
    for (let i = 0; i <= n; i++) {
      const k = s > 0 ? i / n : 1 - i / n,
        t = 0.5 - 0.5 * cos(PI * k),
        z = (t - 0.5) * (28 - 2 * inset - 0.02),
        w = wide(z * (28 / (28 - 2 * inset))) - inset * 0.92;
      out.push([s * max(0, w), z]);
    }
  return out;
};
export const STRINGS = [-1.05, -0.36, 0.36, 1.05];
const THICKNESS = [0.115, 0.095, 0.078, 0.055];

const VARNISH = { dye: [0.93, 0.42, 0.11], gloss: 0.92 },
  SPRUCE = { ...VARNISH, dye: [1, 0.56, 0.17], grain: 0.8, along: Z, fine: 1.2 },
  MAPLE = { ...VARNISH, dye: [0.86, 0.32, 0.08], grain: 0.35, flame: 1.25, tight: 1.8 },
  EBONY = { dye: [0.17, 0.13, 0.15], grain: 0.3, gloss: 0.85 },
  RAW = { dye: [0.94, 0.72, 0.44], grain: 0.75, along: Z, fine: 1, gloss: 0.1 };

export function* fiddle(shop, full) {
  const STEP = full ? 0.25 : 0.4,
    FINE = full ? 0.1 : 0.16;
  const near = { x0: HOLE.x - 2.4, x1: HOLE.x + 2.4, z0: HOLE.z - 4.4, z1: HOLE.z + 4.4 };
  const patch = (x, z) => max(near.x0 - abs(x), abs(x) - near.x1, near.z0 - z, z - near.z1);
  const all = { x0: -8.4, x1: 8.4, z0: -14.4, z1: 14.4, step: STEP };
  function* top(low) {
    const high = (x, z) => TOP(x, z) - (low ? THICK : 0);
    yield yield* cutting({ ...all, far: (x, z) => max(outline(x, z) - (low ? -0.3 : 0.32), -patch(x, z)), high, thick: THICK, under: 0, walls: false }); // prettier-ignore
    for (const s of [-1, 1]) {
      const x0 = s > 0 ? near.x0 : -near.x1;
      yield yield* cutting({ x0, x1: x0 + 4.8, z0: near.z0, z1: near.z1, step: FINE, far: (x, z) => max(outline(x, z) - 0.32, -holes(x, z)), high, thick: THICK, under: 0, walls: !low }); // prettier-ignore
    }
  }
  const g = gather();
  /* ---- outside ---- */
  // (what comes out empty is only a breath)
  for (const part of top(false)) {
    if (part) g.put(part, at(0, 0, 0), { ...SPRUCE, from: [3, 2, 1] });
    yield;
  }
  const round = line(0),
    edge = line(-0.32);
  // the edge of the top, its purfling, and the ribs
  yield;
  g.put(tube(edge.filter((_, i) => i % 3 === 0).map(([x, z]) => [x, TOP(x, z) - 0.17, z]), 0.19, 6, { closed: true }), at(0, 0, 0), { ...SPRUCE, from: [3, 2, 1], dye: [0.9, 0.44, 0.12] }); // prettier-ignore
  g.put(tube(line(0.42).filter((_, i) => i % 3 === 0).map(([x, z]) => [x, TOP(x, z) + 0.02, z]), 0.06, 4, { closed: true }), at(0, 0, 0), { dye: [0.12, 0.05, 0.03], gloss: 0.9 }); // prettier-ignore
  yield;
  g.put(
    fence(
      [...round].reverse(),
      () => 0,
      (x, z) => TOP(x, z) - 0.2,
      1,
    ),
    at(0, 0, 0),
    MAPLE,
  );
  g.put(tube(edge.filter((_, i) => i % 3 === 0).map(([x, z]) => [x, -0.1, z]), 0.24, 6, { closed: true }), at(0, 0, 0), MAPLE); // prettier-ignore

  yield;

  /* ---- neck, scroll, pegs ---- */
  const deck = TOP(0, 0) + 1.15; // where the strings run over the end of the fingerboard
  const neck = Array.from({ length: 9 }, (_, i) => {
    const t = i / 8;
    return [0, mix(RIB - 0.4, 5.6, t), mix(-13.6, -28.6, t)];
  });
  g.put(
    tube(neck, (t) => mix(1.75, 1.18, min(1, t * 1.4)), 14, { flat: 0.8 }),
    at(0, 0.2, 0),
    { ...MAPLE, along: Z },
  );
  g.put(gridBoard(), at(0, 0, 0), { ...EBONY, along: Z });
  g.put(box(2.7, 0.7, 0.5, 0.1), at(0, 6.65, -28.5), { dye: [0.95, 0.9, 0.78], gloss: 0.7 });
  // the peg box, and the scroll it runs into
  for (const s of [-1, 1])
    g.put(box(0.5, 1.9, 7.4, 0.14), on(at(s * 0.98, 5.35, -32.2), spin(0.09, s * 0.05, 0)), {
      ...MAPLE,
      along: Z,
    });
  g.put(box(1.7, 0.7, 7.4, 0.1), on(at(0, 4.6, -32.2), spin(0.09, 0, 0)), { ...MAPLE, along: Z, dye: [0.3, 0.1, 0.03] }); // prettier-ignore
  const curl = Array.from({ length: 64 }, (_, i) => {
    const t = i / 63,
      a = -0.75 + t * TAU * 1.72,
      r = 2.15 * (1 - t * 0.86);
    return [0, 5.1 + r * cos(a) - 1.5, -37.4 - r * sin(a)];
  });
  for (const s of [-1, 0, 1])
    g.put(tube(curl.map(([x, y, z], i) => [x + s * mix(0.62, 1.15, i / 63), y, z]), (t) => mix(0.66, 0.36, t), 10, { up: X }), at(0, 0, 0), { ...MAPLE, along: Z }); // prettier-ignore
  g.put(peg(0.42, 2.9, 16, 0.2), on(at(-1.45, 3.62, -37.4), spin(0, 0, -PI / 2)), MAPLE);
  [
    [-1, -30.2],
    [1, -31.6],
    [-1, -33.1],
    [1, -34.5],
  ].forEach(([s, z]) => {
    g.put(peg(0.3, 4.4, 12, 0.1), on(at(-s * 1.4, 5.5, z), spin(0, 0, (-s * PI) / 2)), EBONY);
    g.put(ball(0.82, 16, 10), on(at(s * 3.5, 5.5, z), scaled(0.95, 0.34, 0.82)), EBONY);
    g.put(ball(0.13, 8, 6), at(s * 4.28, 5.5, z), { dye: [0.95, 0.9, 0.8], gloss: 0.9 });
  });

  yield;

  /* ---- bridge, strings, tailpiece ---- */
  const crown = (x) => deck + 1.15 - x * x * 0.16;
  g.put(bridge(crown), on(at(0, 0, STOP.bridge + 0.17), spin(PI / 2, 0, 0)), { dye: [0.96, 0.78, 0.48], grain: 0.5, flame: 0.4, gloss: 0.4, along: X }); // prettier-ignore
  const ends = STRINGS.map((x) => [
    [x * 0.86, 7.05 - x * x * 0.04, STOP.nut],
    [x * 1.18, crown(x * 1.18), STOP.bridge],
    [x * 0.92, deck - 0.2, 8.4],
  ]);
  const wound = [{ dye: [0.82, 0.82, 0.86], kind: METAL, gloss: 0.7 }, { dye: [0.86, 0.84, 0.84], kind: METAL, gloss: 0.7 }, { dye: [0.9, 0.86, 0.8], kind: METAL, gloss: 0.7 }, { dye: [0.98, 0.84, 0.5], kind: METAL, gloss: 0.8 }]; // prettier-ignore
  ends.forEach(([a, b, c], i) => {
    const far = Array.from({ length: 13 }, (_, k) => a.map((v, j) => mix(v, b[j], k / 12)));
    g.put(tube([...far, c], THICKNESS[i], 8), at(0, 0, 0), wound[i]);
  });
  g.put(
    bent(box(3.4, 0.5, 6.4, 0.16), (x, y, z) => [x * mix(1, 0.6, (z + 3.2) / 6.4), y - x * x * 0.12, z]),
    on(at(0, deck - 0.5, 10.6), spin(0.06, 0, 0)),
    { ...EBONY, along: Z },
  );
  g.put(ball(0.55, 12, 8), at(0, 2.6, 14.5), EBONY);
  for (const s of [-1, 1]) g.put(tube([[s * 0.5, deck - 0.8, 13.5], [s * 0.45, 5.6, 14.45], [s * 0.2, 2.6, 14.6]], 0.09, 6), at(0, 0, 0), EBONY); // prettier-ignore

  yield;
  const body = yield* shop.build(g);
  yield;

  /* ---- inside ---- */
  const h = gather(),
    dark = (x, y, z) => clip(0.42 + 0.58 * min(1, -outline(x, z) / 2.6)) * mix(0.72, 1, clip(y / 3));
  for (const part of top(true)) {
    if (part) h.put(inside(part), at(0, 0, 0), { ...RAW, kind: THIN, dye: [1, 0.62, 0.28], shade: dark, from: [3, 2, 1] }); // prettier-ignore
    yield;
  }
  h.put(yield* cutting({ ...all, step: 0.5, far: (x, z) => outline(x, z) + 0.02, high: GROUND, under: 0, walls: false }), at(0, 0, 0), { ...RAW, dye: [0.86, 0.56, 0.3], grain: 0.4, flame: 1.1, along: Z, shade: dark, gloss: 0.18 }); // prettier-ignore
  h.put(fence(round.map(([x, z]) => [x, z]), () => 0, (x, z) => TOP(x, z) - THICK, 2), at(0, 0, 0), { ...RAW, dye: [0.88, 0.58, 0.3], flame: 1.1, grain: 0.3, along: [0, 1, 0], shade: 0.72 }); // prettier-ignore
  yield;
  // willow strips along both seams, and blocks in the corners
  for (const [y, r] of [[0.3, 0.34], [RIB - 0.12, 0.34]])
    h.put(tube(line(0.22).filter((_, i) => i % 3 === 0).map(([x, z]) => [x, y, z]), r, 6, { closed: true }), at(0, 0, 0), { ...RAW, dye: [0.98, 0.8, 0.52], shade: 0.7 }); // prettier-ignore
  for (const s of [-1, 1])
    for (const [x, z, k] of [[5.0, -4.35, 1], [5.4, 2.9, 1.15]])
      h.put(peg(0.95 * k, RIB + 0.3, 5, 0.06), on(at(s * x, 0, z), spin(0, s * 0.5, 0)), { ...RAW, dye: [0.98, 0.78, 0.5], shade: 0.7 }); // prettier-ignore
  h.put(box(5, RIB + 0.4, 1.7, 0.3), at(0, RIB / 2, -13.1), { ...RAW, dye: [0.96, 0.75, 0.48], shade: 0.75, along: [0, 1, 0] }); // prettier-ignore
  h.put(box(5, RIB + 0.4, 1.4, 0.3), at(0, RIB / 2, 13.4), { ...RAW, shade: 0.7, along: [0, 1, 0] });
  yield;
  // the bass bar under the left foot of the bridge, and the post that isn't glued
  const bar = tube(
    Array.from({ length: 25 }, (_, i) => {
      const z = mix(-10.4, 11, i / 24);
      return [-1.7, TOP(-1.7, z) - THICK - 0.56 * sin((PI * i) / 24) - 0.06, z];
    }),
    (t) => 0.12 + 0.52 * sin(PI * clip(t)) ** 0.7,
    8,
  );
  h.put(bar, at(0, 0, 0), { ...RAW, dye: [0.98, 0.78, 0.5], shade: 0.75 });
  h.put(lathe([[0.42, TOP(1.7, 2.6) - THICK], [0.42, -1]], 18), at(1.7, 0, 2.7), { ...RAW, dye: [1, 0.86, 0.6], along: [0, 1, 0], shade: 0.9 }); // prettier-ignore

  yield;
  const hall = yield* shop.build(h);
  yield;
  const dust = shop.make(shafts());
  // whoever sits in here has a shadow under him
  const u = gather(),
    dim = spot(1.5, { dark: 0.75 });
  u.put(dim.shape, at(0, 0, 0), { dye: [0.1, 0.02, 0.01], kind: SHADE, shade: dim.shade });
  return {
    body,
    inside: hall,
    shafts: dust,
    under: shop.make(u),
    // t: 0 at the nut, 1 at the bridge
    string: (i, t) => ends[i][0].map((v, j) => mix(v, ends[i][1][j], t)),
  };
}

// the fingerboard: round on top, a little hollow along the way
function gridBoard() {
  const p = [],
    f = [],
    n = [],
    N = 8;
  for (let j = 0; j <= 10; j++) {
    const t = j / 10,
      z = mix(-28.3, -5.2, t),
      w = mix(1.24, 2.05, t),
      y = mix(6.75, TOP(0, 0) + 0.62, t) - 0.12 * sin(PI * t);
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * 2 - 1;
      p.push(a * w, y - a * a * 0.42 * w * 0.5, z);
      n.push(...unit([a * 0.42, 1, 0]));
    }
    for (const s of [1, -1]) (p.push(s * w, y - 0.42 * w * 0.5, z, s * w * 0.9, y - 1.1, z), n.push(s, 0, 0, s, 0, 0)); // prettier-ignore
  }
  const M = N + 5;
  for (let j = 0; j < 10; j++) {
    for (let i = 0; i < N; i++) {
      const a = j * M + i,
        b = a + M;
      f.push(a, b, a + 1, a + 1, b, b + 1);
    }
    const r = j * M + N + 1,
      l = r + 2;
    f.push(r, r + M, r + 1, r + 1, r + M, r + M + 1, l, l + 1, l + M, l + 1, l + M + 1, l + M);
  }
  // the end over the body
  const first = p.length / 3,
    last = 10 * M;
  for (let i = 0; i <= N; i++) {
    const q = [0, 1, 2].map((k) => p[(last + i) * 3 + k]);
    p.push(...q, q[0] * 0.92, TOP(0, q[2]) - 0.12, q[2]);
    n.push(0, 0, 1, 0, 0, 1);
  }
  for (let i = 0; i < N; i++) {
    const a = first + i * 2;
    f.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
  }
  return { p, n, f };
}
// cut from a slice of maple: two feet, a heart, a waist
function bridge(crown) {
  const foot = TOP(1.6, STOP.bridge);
  const far = (x, z) => {
    const y = -z, // it stands: up is -z on its flat sheet
      a = abs(x),
      half = mix(2.5, 1.95, clip((y - foot) / 2.4)) + 0.25 * ease((foot + 0.55 - y) / 0.5);
    let d = max(a - half, y - crown(x) - 0.05, foot - 0.12 * (1.6 - a) - y);
    d = max(d, -(hypot(x * 0.9, y - foot + 0.1) - 0.95)); // between the feet
    d = max(d, -(hypot(x, y - foot - 1.75) - 0.32)); // the heart
    d = max(d, -(hypot(a - 1.75, y - foot - 1.25) - 0.36)); // the kidneys
    return max(d, -max(abs(y - foot - 1.25) - 0.13, 1.75 - a));
  };
  return cutout({ x0: -3, x1: 3, z0: -crown(0) - 0.5, z1: -foot + 0.5, step: 0.14, far, thick: 0.34 });
}

// where the sun of this house comes in: the light that stands in the dust under each hole. HALL_SUN is where it comes from
export const HALL_SUN = unit([-0.42, 0.78, 0.46]);
// Dust in that light: grain i of it, at `t` seconds. It sinks through the shaft it is in, and shivers when the string sounds
export function mote(i, t, shake) {
  const s = i % 2 ? 1 : -1,
    a = (i * 0.618034) % 1,
    b = (i * 0.414214 + t * 0.02 * (0.4 + a)) % 1,
    [x, z] = STEM[Math.round(2 + a * (STEM.length - 5))],
    Z0 = HOLE.z + z * HOLE.long,
    X0 = s * (HOLE.x + x * HOLE.long + 0.12 * z * HOLE.long + 0.1),
    y0 = TOP(X0, Z0) - THICK,
    d = ((y0 + 0.4) * b) / HALL_SUN[1],
    c = i * 2.4;
  return [
    X0 - HALL_SUN[0] * d + 0.5 * sin(t * 0.31 + c) + shake * 0.12 * sin(t * 47 + c),
    y0 - HALL_SUN[1] * d + 0.16 * sin(t * 0.5 + c * 1.7) + shake * 0.12 * cos(t * 53 + c),
    Z0 - HALL_SUN[2] * d + 0.4 * cos(t * 0.23 + c),
  ];
}
function shafts() {
  const g = gather();
  for (const s of [-1, 1])
    for (const [off, dark] of [
      [-0.25, 0.42],
      [0.1, 0.5],
      [0.42, 0.42],
    ]) {
      const p = [],
        n = [],
        f = [],
        a = [];
      STEM.forEach(([x, z], i) => {
        const Z0 = HOLE.z + z * HOLE.long,
          X0 = s * (HOLE.x + x * HOLE.long + 0.12 * z * HOLE.long + off),
          y0 = TOP(X0, Z0) - THICK,
          part = sin((PI * (i + 0.6)) / (STEM.length + 0.2)) ** 0.5;
        for (const [k, v] of [
          [0, 1],
          [0.5, 0.8],
          [1, 0],
        ]) {
          const d = ((y0 + 0.6) * k) / HALL_SUN[1];
          p.push(X0 - HALL_SUN[0] * d, y0 - HALL_SUN[1] * d, Z0 - HALL_SUN[2] * d);
          n.push(0, 1, 0);
          a.push(v * dark * part);
        }
        if (i)
          for (const k of [0, 1]) {
            const c = i * 3 + k;
            f.push(c - 3, c - 2, c, c - 2, c + 1, c);
          }
      });
      let k = 0;
      g.put({ p, n, f }, at(0, 0, 0), { dye: [1, 0.66, 0.3], kind: GLOW, shade: () => a[k++] });
    }
  return g;
}
