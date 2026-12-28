/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The plan of the court, in metres: which line is cut where, when the water gets to it, where the slabs meet, and where the camera stands.
// The whole floor is one tortoise. Its lines are written in the animal's own terms (f: forward from the middle of the shell, s: sideways),
// so a wide screen gets it lying down and a phone gets it standing up.
import { clamp, mix, rng, noise } from './kit/shape.js';
import { write } from './kit/strokes.js';
import { forPosts, forTalks } from './pictures.js';

export const FALL = 0.004; // the court leans this much, so that water leaves it
const SHELL = [5.4, 3.9]; // half its length, half its width
const RING = 0.79; // the inner edge of the shell's border plates
const DIAL = 0.74; // radius of a turning stone
const TAU = Math.PI * 2;

// distance from the middle of the shell to its edge, by angle from the head: a little wider behind than in front
const edge = (a) => {
  const c = Math.cos(a) / SHELL[0],
    s = Math.sin(a) / SHELL[1];
  return (
    (1 - 0.035 * Math.cos(a) + 0.012 * Math.cos(a * 12)) /
    (Math.abs(c) ** 2.25 + Math.abs(s) ** 2.25) ** (1 / 2.25)
  );
};
const round = (from, to, size, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = mix(from, to, i / n),
      r = edge(a) * size;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
const oval = (f, s, a, b, from = 0, to = TAU, n = 40, tilt = 0) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = mix(from, to, i / n),
      x = Math.cos(t) * a,
      y = Math.sin(t) * b;
    return [f + x * Math.cos(tilt) - y * Math.sin(tilt), s + x * Math.sin(tilt) + y * Math.cos(tilt)];
  });
const close = (p) => [...p, p[0]];
const shrink = (p, k) => {
  const c = p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]);
  return p.map(([x, y]) => [mix(c[0], x, k), mix(c[1], y, k)]);
};
// a drawn line is never quite straight: cut it into short lengths and let it wander
const hand = (p, seed, much = 0.012) => {
  const out = [];
  for (let i = 1; i < p.length; i++) {
    const [a, b] = [p[i - 1], p[i]],
      n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.14));
    for (let k = i > 1 ? 1 : 0; k <= n; k++) {
      const q = [mix(a[0], b[0], k / n), mix(a[1], b[1], k / n)];
      out.push([
        q[0] + noise(q[0] * 1.7, q[1] * 1.7, seed) * much,
        q[1] + noise(q[0] * 1.7, q[1] * 1.7, seed + 9) * much,
      ]);
    }
  }
  return out;
};

// head, legs and tail, each an oval that disappears under the shell: middle (f, s), half length, half width, tilt
const LIMBS = [
  [-5.55, 0, 0.75, 0.24, 0],
  [-4.25, 3.45, 1.15, 0.66, 2.45],
  [-4.25, -3.45, 1.15, 0.66, -2.45],
  [4.3, 3.6, 1.3, 0.68, 0.66],
  [4.3, -3.6, 1.3, 0.68, -0.66],
  [6.45, 0, 1.42, 0.92, 0],
];
const within = ([f, s, a, b, tilt], x, y) => {
  const c = Math.cos(tilt),
    v = Math.sin(tilt),
    p = x - f,
    q = y - s;
  return Math.hypot((p * c + q * v) / a, (q * c - p * v) / b);
};
// the part of such an oval that is not under the shell, end to end
const outside = (l) => {
  const p = oval(...l.slice(0, 4), 0, TAU, 72, l[4]).slice(1),
    free = ([x, y]) => Math.hypot(x, y) > edge(Math.atan2(y, x)) - 0.03,
    first = p.findIndex((q, i) => free(q) && !free(p.at(i - 1)));
  return Array.from({ length: p.length }, (_, i) => p[(first + i) % p.length]).filter(free);
};
const BODY = 0.45; // a slab's third number is below this if it belongs to the animal; those dry last

// the back row of five plates down the middle, and where the side plates meet them
const BACK = [-4.05, -2.55, -0.88, 0.88, 2.55, 4.0];
const spine = BACK.slice(1).map((b, i) => {
  const a = BACK[i],
    m = (a + b) / 2,
    w = 1.38 - 0.06 * Math.abs(i - 2) ** 2;
  return {
    a,
    b,
    m,
    w,
    plate: [
      [a, -0.86],
      [m, -w],
      [b, -0.86],
      [b, 0.86],
      [m, w],
      [a, 0.86],
    ],
  };
});
const ribs = [-1, 1].map((side) =>
  spine.map(({ m, w }) => {
    const a = Math.atan2(side * 3.1, m * 1.22),
      r = edge(a) * RING;
    return [
      [m, side * w],
      [Math.cos(a) * r, Math.sin(a) * r],
    ];
  }),
);

// name: what the wax says; posts and talks: their titles, newest first, any number of them
export function plan(wide, { name, posts, talks }) {
  const size = wide ? [19, 13.6] : [10.8, 29.8];
  const mid = wide ? [7.35, 7.3] : [6.0, 15.2];
  const at = (f, s) => (wide ? [mid[0] + f, mid[1] + s] : [mid[0] + s, mid[1] + f]);
  const all = (p) => p.map(([f, s]) => at(f, s));
  // every cut: points, how much narrower than a full channel, and when the storm fills it (a stop number, from and to)
  const cuts = [];
  const cut = (p, from, to, thin = 0, wander = 0.014) =>
    cuts.push({ points: hand(all(p), cuts.length * 3.1, wander), from, to, thin });

  // talks: three stones that turn, on one channel: along a flank of the animal, or on a phone across the back of it
  const kinds = forTalks(talks.slice(0, 3)),
    apart = 1.72,
    DIALS = kinds.map((_, i) => (i - (kinds.length - 1) / 2) * apart),
    row = (a, b) => (wide ? [a, 2.24 + b] : [-3.0 + b, a]);
  const dials = DIALS.map((a) => {
    const [x, y] = at(...row(a, 0));
    return { x, y, r: DIAL, angle: 0 };
  });
  // a line of the shell stops where it meets one of them
  const clear = (p, ...rest) => {
    let run = [];
    const flush = () => {
      if (run.length > 1) cut(run, ...rest);
      run = [];
    };
    for (const q of p
      .slice(1)
      .flatMap((b, i) =>
        Array.from({ length: 13 }, (_, k) => [mix(p[i][0], b[0], k / 12), mix(p[i][1], b[1], k / 12)]),
      )) {
      const [x, y] = at(...q);
      if (dials.some((d) => Math.hypot(x - d.x, y - d.y) < DIAL + 0.05)) flush();
      else run.push(q);
    }
    flush();
  };
  // the shell
  for (const way of [1, -1]) {
    cut(round(Math.PI, Math.PI - way * Math.PI, 1, 90), 0.15, 1.5, -0.018);
    cut(round(Math.PI, Math.PI - way * Math.PI, RING, 70), 0.7, 1.9);
  }
  spine.forEach(({ a, b, plate }, i) => {
    if (!i) clear([plate[0], plate[5]], 0.8, 1);
    clear([plate[2], plate[3]], 0.9 + i * 0.12, 1.1 + i * 0.12);
    for (const k of [
      [0, 1, 2],
      [5, 4, 3],
    ])
      clear(
        k.map((j) => plate[j]),
        0.8 + i * 0.14,
        1.1 + i * 0.14,
      );
    if (i !== 4 && (i || !wide)) return;
    cut(close(shrink(plate, 0.62)), 3.4 + (a + b) * 0.02, 4.3, 0.014);
  });
  ribs.forEach((r, k) =>
    r.forEach((line, i) => clear(line, 1.2 + i * 0.1, 1.6 + i * 0.1, 0, 0.03 + k * 0.001)),
  );
  for (const [from, way] of [
    [BACK[0], -1],
    [BACK[5], 1],
  ])
    cut(
      [
        [from, 0],
        [edge(way > 0 ? 0 : Math.PI) * RING * way, 0],
      ],
      1.5,
      1.8,
    );
  for (let i = 0; i < 24; i++) {
    const a = ((i + 0.5) / 24) * TAU,
      r = edge(a);
    cut(
      [
        [Math.cos(a) * r * RING, Math.sin(a) * r * RING],
        [Math.cos(a) * r, Math.sin(a) * r],
      ],
      1.9 + (i % 5) * 0.12,
      2.3 + (i % 5) * 0.12,
    );
  }
  // head, legs and tail, with claws
  LIMBS.forEach((l, i) => cut(outside(l), 2.4 + i * 0.12, 3.4 + i * 0.12, -0.01));
  cut(
    [
      [7.55, -0.34],
      [7.72, -0.12],
      [7.72, 0.12],
      [7.55, 0.34],
    ],
    3.5,
    3.8,
    0.012,
  );
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const t = 0.62 + (i - 1) * 0.34,
        c = [Math.cos(t), Math.sin(t) * s],
        from = [4.35 + c[0] * 0.98, s * 3.75 + c[1] * 0.98];
      cut([from, [from[0] + c[0] * 0.26, from[1] + c[1] * 0.26]], 3.4, 3.6, 0.012);
    }
  }
  // the channel through the dials, and what is cut in each: slots round a socket, a tree of branches, a plotted line
  const gates = DIALS.map((_, i) => 1.72 + i * 0.1),
    end = wide ? 3.05 : 2.72,
    first = DIALS[0] ?? 9;
  cut([row(-end, 0), row(Math.min(end, first - DIAL - 0.03), 0)], 1.55, 1.7);
  dials.forEach((d, i) => {
    const f = DIALS[i],
      g = gates[i],
      kind = kinds[i];
    const inside = (p, from = g + 0.01, to = g + 0.07, thin = 0) =>
      cut(
        p.map(([a, b]) => row(f + a * DIAL, b * DIAL)),
        from,
        to,
        thin,
        0.004,
      );
    inside([
      [-0.98, 0],
      [-0.62, 0],
    ]);
    inside([
      [0.62, 0],
      [0.98, 0],
    ]);
    if (kind === 'socket') {
      inside(oval(0, 0, 0.62, 0.62, Math.PI, -Math.PI, 48));
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * TAU + 0.2;
        inside(
          [
            [Math.cos(a) * 0.62, Math.sin(a) * 0.62],
            [Math.cos(a) * 0.36, Math.sin(a) * 0.36],
          ],
          g + 0.04,
          g + 0.08,
          0.008,
        );
      }
      inside(oval(0, 0, 0.2, 0.2), g + 0.06, g + 0.09, 0.01);
    }
    if (kind === 'tree') {
      inside([
        [-0.62, 0],
        [-0.3, 0],
        [0.62, 0],
      ]);
      for (const s of [-1, 1]) {
        inside([
          [-0.3, 0],
          [-0.02, s * 0.36],
          [0.5, s * 0.36],
        ]);
        inside(
          [
            [-0.02, s * 0.36],
            [0.14, s * 0.66],
            [0.42, s * 0.66],
          ],
          g + 0.04,
          g + 0.08,
          0.006,
        );
        inside(
          [
            [0.1, s * 0.36],
            [0.24, s * 0.18],
            [0.56, s * 0.18],
          ],
          g + 0.04,
          g + 0.08,
          0.01,
        );
      }
    }
    if (kind === 'plot') {
      inside([
        [-0.62, 0],
        [-0.62, -0.5],
        [0.62, -0.5],
        [0.62, 0],
      ]);
      inside(
        [
          [-0.62, 0],
          [-0.62, 0.55],
        ],
        g + 0.03,
        g + 0.06,
        0.01,
      );
      inside(
        [
          [-0.62, -0.32],
          [-0.36, -0.02],
          [-0.16, -0.18],
          [0.1, 0.34],
          [0.32, 0.12],
          [0.62, 0.56],
        ],
        g + 0.04,
        g + 0.09,
        0.006,
      );
      for (let k = 0; k < 4; k++)
        inside(
          [
            [-0.36 + k * 0.26, -0.5],
            [-0.36 + k * 0.26, -0.6],
          ],
          g + 0.05,
          g + 0.06,
          0.016,
        );
    }
    if (i < DIALS.length - 1)
      cut([row(f + DIAL + 0.03, 0), row(f + apart - DIAL - 0.03, 0)], g + 0.08, g + 0.1);
  });
  if (dials.length) cut([row(DIALS.at(-1) + DIAL + 0.03, 0), row(end, 0)], 2.02, 2.1);

  // the studio: a corner of the floor of its own, by the animal's head
  const den = wide ? { x: 13.0, y: 1.3, w: 5.7, h: 4.3 } : { x: 2.6, y: 24.1, w: 5.7, h: 4.3 };
  den.bomb = [den.x + den.w * 0.51, den.y + 1.98];
  den.word = [den.x + den.w * 0.5, den.y + 0.68]; // the middle of any app's picture
  den.tiles = wide ? { x: den.w * 0.5 - 0.42, w: 4.3 } : { x: den.w * 0.5, w: 4.4 }; // the middle of the row of letters, and the widest it may be and still be in the window
  const mouth = wide ? [den.x + 0.15, den.y + den.h * 0.97] : [den.x + den.w * 0.62, den.y - 0.12];
  cuts.push({
    points: hand(
      [
        mouth,
        [mix(mouth[0], den.bomb[0], 0.42), mix(mouth[1], den.bomb[1], 0.2)],
        [mix(mouth[0], den.bomb[0], 0.86), mix(mouth[1], den.bomb[1], 0.5)],
        [den.bomb[0] + (wide ? -0.02 : 0.1), den.bomb[1] + 0.52],
      ],
      77,
      0.05,
    ),
    from: 2.45,
    to: 2.95,
    thin: 0.004,
    fuse: true,
  });
  // the hollow in Botch's mug, which fills with rain
  den.mug = [den.bomb[0] - 0.84, den.bomb[1] - 0.02];
  cuts.push({
    points: [
      [den.mug[0], den.mug[1] - 0.09],
      [den.mug[0], den.mug[1] + 0.09],
    ],
    from: 2.9,
    to: 3.0,
    thin: -0.1,
  });

  // the sand beds, one for each of the newest posts, beside the animal or behind it: rows of three at most, each row in the middle
  const pictures = forPosts(posts.slice(0, 6)),
    n = pictures.length,
    top = n < 4 ? n : Math.ceil(n / 2),
    sandAt = wide ? [mid[0], mid[1] - 5.6] : [5.4, mid[1] - 8.28];
  const beds = pictures.map((picture, i) => {
    const one = i < top,
      count = one ? top : n - top,
      k = one ? i : i - top;
    return {
      x: sandAt[0] + (k - (count - 1) / 2) * 1.33,
      y: sandAt[1] + (n > top ? (one ? 0.63 : -0.63) : 0),
      w: 0.58,
      h: 0.58,
      picture,
    };
  });
  // the marks cut for the day job, in the plates of the other flank
  const field = wide
    ? { x: mid[0] - 3.3, y: mid[1] - 3.0, w: 6.6, h: 1.6 }
    : { x: mid[0] - 2.8, y: mid[1] - 1.95, w: 5.6, h: 1.62 };

  // the name in wax
  const lines = wide ? [name] : name.split(' '),
    text = write(lines, { height: 1, lead: 1.42 });
  const scale = (wide ? 8.7 : 6.4) / text.box.w,
    high = Math.min(scale * 1.4, wide ? 1.66 : 1.45),
    place = at(wide ? 0 : 1.95, 0);
  const pen = wide ? 0.08 : 0.086;
  const letters = roman(
    text.strokes.map((s) => s.map(([x, y]) => [place[0] + x * scale, place[1] + y * high])),
    pen,
  );

  // the paving: irregular slabs, their joints kept out of everything that is worked stone
  const paving = slabs(size, wide ? 1.5 : 1.5, rng(41));
  const inShell = ([x, y]) => {
    const f = wide ? x - mid[0] : y - mid[1],
      s = wide ? y - mid[1] : x - mid[0];
    return Math.hypot(f, s) < edge(Math.atan2(s, f)) - 0.02 || LIMBS.some((l) => within(l, f, s) < 0.97);
  };
  const worked = ([x, y]) =>
    inShell([x, y]) ||
    dials.some((d) => Math.hypot(x - d.x, y - d.y) < d.r + 0.03) ||
    beds.some((b) => Math.abs(x - b.x) < b.w + 0.08 && Math.abs(y - b.y) < b.h + 0.08) ||
    Math.hypot(x - den.bomb[0], y - den.bomb[1]) < 0.62 ||
    Math.hypot(x - den.mug[0], y - den.mug[1]) < 0.3;
  const joints = [];
  for (const [a, b] of paving.edges) {
    let run = [];
    for (const p of hand([a, b], 5, 0.05)) {
      if (worked(p)) {
        if (run.length > 1) joints.push(run);
        run = [];
      } else run.push(p);
    }
    if (run.length > 1) joints.push(run);
  }
  for (const d of dials) joints.push(oval(d.x, d.y, d.r, d.r, 0, TAU, 64));
  joints.push(oval(den.bomb[0], den.bomb[1], 0.5, 0.5, 0, TAU, 40));
  const eye = at(6.78, 0.42),
    gutter = [...round(Math.PI, Math.PI - TAU, 1, 90)].map(([f, s]) => at(f, s)),
    trail = wide ? [6.1, 2.75] : [7.3, 22.8]; // where the leaf floats and where the snail goes
  return {
    wide,
    size,
    mid,
    at,
    cuts,
    dials,
    gates,
    den,
    beds,
    field,
    letters,
    pen,
    slabs: [
      ...paving.cells,
      ...plates().map((q, i) => ({
        points: all(q),
        tone: [0.45 + ((i * 0.37) % 1) * 0.35, (i * 0.53) % 0.8, ((i * 0.71) % 1) * BODY, (i * 0.29) % 1],
      })),
    ],
    joints,
    eye,
    gutter,
    trail,
    row: at(...row(0, 0)),
    text: { x: place[0], y: place[1], w: text.box.w * scale, h: high * (lines.length > 1 ? 2.42 : 1) },
  };
}

// the name as a mason cuts it: every stroke wide or narrow by its direction, as from a broad brush, swelling to a serif where it ends free
function roman(lines, pen) {
  const out = [],
    nib = 0.35,
    ends = lines.flatMap((p, i) => [
      [p[0], p[1], i],
      [p.at(-1), p.at(-2), i],
    ]);
  const gapTo = (q, p) =>
    Math.min(
      ...p.slice(1).map((b, i) => {
        const a = p[i],
          d = [b[0] - a[0], b[1] - a[1]],
          t = clamp(((q[0] - a[0]) * d[0] + (q[1] - a[1]) * d[1]) / Math.max(1e-6, d[0] ** 2 + d[1] ** 2));
        return Math.hypot(q[0] - a[0] - d[0] * t, q[1] - a[1] - d[1] * t);
      }),
    );
  const free = ends
    .filter(([q, , i]) =>
      lines.every((p, k) =>
        k === i ? Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) > 0.05 : gapTo(q, p) > 0.06,
      ),
    )
    .map(([q, from]) => {
      const d = [q[0] - from[0], q[1] - from[1]],
        l = Math.hypot(...d);
      return { q, d: d.map((v) => v / l) };
    });
  for (const p of lines)
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.max(1, Math.round(l / 0.035)),
        angle = Math.atan2(b[1] - a[1], b[0] - a[0]),
        base = pen * (0.6 + 0.6 * Math.abs(Math.sin(angle - nib)));
      for (let k = 0; k < n; k++) {
        const at = (f) => [mix(a[0], b[0], f), mix(a[1], b[1], f)],
          m = at((k + 0.5) / n),
          near = Math.min(9, ...free.map((e) => Math.hypot(m[0] - e.q[0], m[1] - e.q[1])));
        if (near < 0.03) continue;
        out.push({
          points: [at(k / n), at((k + 1) / n)],
          wide: base * (1 + 0.22 * Math.exp(-near / 0.09)) * (1 + 0.07 * noise(m[0] * 2.1, m[1] * 2.1, 3)),
        });
      }
    }
  for (const { q, d } of free) {
    const up = Math.abs(d[1]) > 0.5 * Math.abs(d[0]),
      c = [q[0] + d[0] * pen * 0.62, q[1] + d[1] * pen * 0.62],
      half = up ? pen * 1.75 : pen * 1.3;
    out.push({
      points: up
        ? [
            [c[0] - half, c[1]],
            [c[0] + half, c[1]],
          ]
        : [
            [c[0], c[1] - half],
            [c[0], c[1] + half],
          ],
      wide: pen * 0.3,
    });
  }
  return out;
}

// the plates of the shell, one slab each: the border first, then the flanks, then the row down the middle
function plates() {
  const out = LIMBS.map((l) => oval(...l.slice(0, 4), 0, TAU, 40, l[4])),
    turn = (a, r) => {
      const e = edge(a) * r;
      return [Math.cos(a) * e, Math.sin(a) * e];
    },
    arc = (a, b, r, n = 8) => Array.from({ length: n + 1 }, (_, i) => turn(mix(a, b, i / n), r));
  for (let i = 0; i < 24; i++) {
    const a = ((i - 0.5) / 24) * TAU,
      b = ((i + 0.5) / 24) * TAU;
    out.push([...arc(a, b, 1, 4), ...arc(b, a, RING, 4)]);
  }
  for (const side of [-1, 1])
    for (let i = 0; i <= 5; i++) {
      const angle = (k) => (k < 0 ? Math.PI * side : k > 4 ? 0 : Math.atan2(side * 3.1, spine[k].m * 1.22)),
        from = angle(i - 1),
        to = angle(i),
        inner = [];
      if (i > 0) inner.push([spine[i - 1].m, side * spine[i - 1].w]);
      inner.push([BACK[i], side * 0.86]);
      if (i === 0 || i === 5) inner.push([BACK[i], 0]);
      if (i === 0) inner.reverse();
      if (i < 5) inner.push([spine[i].m, side * spine[i].w]);
      out.push([...inner, ...arc(to, from, RING)]);
    }
  for (const { plate } of spine) out.push(plate);
  return out;
}

// slabs of about `step` metres: cells round scattered points, cut out by the lines halfway to every neighbour
function slabs([w, h], step, dice) {
  const nx = Math.round(w / step),
    ny = Math.round(h / step),
    points = [];
  for (let j = -1; j <= ny; j++)
    for (let i = -1; i <= nx; i++)
      points.push([
        ((i + 0.5 + (j % 2) * 0.35 + (dice() - 0.5) * 0.75) / nx) * w,
        ((j + 0.5 + (dice() - 0.5) * 0.7) / ny) * h,
      ]);
  const cells = [],
    edges = [];
  points.forEach((p, i) => {
    let poly = [
      [-3, -3],
      [w + 3, -3],
      [w + 3, h + 3],
      [-3, h + 3],
    ].map((q) => ({ q, by: -1 }));
    points.forEach((o, j) => {
      if (i === j || Math.hypot(o[0] - p[0], o[1] - p[1]) > step * 4) return;
      const n = [o[0] - p[0], o[1] - p[1]],
        c = (n[0] * (o[0] + p[0]) + n[1] * (o[1] + p[1])) / 2,
        side = ({ q }) => n[0] * q[0] + n[1] * q[1] - c,
        next = [];
      poly.forEach((a, k) => {
        const b = poly[(k + 1) % poly.length],
          u = side(a),
          v = side(b),
          cross = () => {
            const t = u / (u - v);
            return [mix(a.q[0], b.q[0], t), mix(a.q[1], b.q[1], t)];
          };
        if (u <= 0) next.push(a);
        if (u <= 0 && v > 0) next.push({ q: cross(), by: j });
        if (u > 0 && v <= 0) next.push({ q: cross(), by: a.by });
      });
      poly = next;
    });
    if (poly.length < 3) return;
    cells.push({
      points: poly.map((v) => v.q),
      tone: [0.15 + dice() * 0.75, dice(), 1 - dice() * BODY, dice()],
    });
    poly.forEach((a, k) => {
      if (a.by > i) edges.push([a.q, poly[(k + 1) % poly.length].q]);
    });
  });
  return { cells, edges };
}

// Where the camera is at each stop: what it looks at, how far back and how high it stands, and how wide it sees. One line runs through all of them.
export function views(p, aspect) {
  const { den, beds, field, mid } = p,
    fieldAt = [field.x + field.w / 2, field.y + field.h / 2];
  const sand = [0, 1].map(
    (i) =>
      (Math.min(...beds.map((b) => (i ? b.y : b.x)), 99) +
        Math.max(...beds.map((b) => (i ? b.y : b.x)), -99)) /
      2,
  );
  if (p.wide) {
    const k = clamp(1.6 / aspect, 0.8, 1.35);
    return [
      { on: [mid[0], mid[1] - 0.5], back: 6.3 * k, high: 5.3 * k, fov: 40, yaw: 0 },
      { on: [fieldAt[0] - 0.75, fieldAt[1] + 0.05], back: 2.7, high: 2.9, fov: 40, yaw: 0.04 },
      { on: [mid[0] - 1.35 * k, p.row[1] + 0.22], back: 4.5 * k, high: 4.7 * k, fov: 40, yaw: -0.03 },
      { on: [den.x + den.w * 0.27 - 0.3, den.y + 2.0], back: 4.8 * k, high: 4.9 * k, fov: 42, yaw: 0.0 },
      { on: [sand[0] - 1.35 * k, sand[1] + 0.28], back: 3.0 * k, high: 4.1 * k, fov: 42, yaw: -0.05 },
      { on: [9.3, 6.9], back: 1.2, high: 14.3 * k, fov: 45, yaw: 0 },
    ];
  }
  const k = clamp(0.462 / aspect, 0.75, 1.25);
  return [
    { on: [mid[0], mid[1] - 0.1], back: 5.8 * k, high: 17.0 * k, fov: 46, yaw: 0 },
    { on: [fieldAt[0] - 0.4, fieldAt[1] - 1.1], back: 4.2 * k, high: 6.4 * k, fov: 46, yaw: 0 },
    { on: [p.row[0], p.row[1] - 2.6], back: 4.6 * k, high: 13.0 * k, fov: 46, yaw: 0 },
    { on: [den.x + den.w * 0.5, den.y + 1.13 - 3 * k], back: 4.2 * k, high: 11.4 * k, fov: 46, yaw: 0 },
    { on: [sand[0], sand[1] - 2.0], back: 3.2 * k, high: 9.4 * k, fov: 46, yaw: 0 },
    { on: [mid[0] - 0.3, mid[1] + 1.75], back: 1.2, high: 22.4 * k, fov: 48, yaw: 0 },
  ];
}
