/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the plate breaks. Its cracks are the strokes of the name in a jagged hand, and thin ones that run on from them to the
// rim, so that by day it looks like any broken plate. Everything is flat here: a round plate of radius 100, the name upright.
//
//   const { pieces, seams } = yield* broken(['PRANAV', 'GARG']);   in steps, so that a weak phone can answer between them
//   pieces   { ring: [[x, y], …], middle: [x, y], size }     what falls apart, each as its outline
//   seams    { line: [[x, y], …], bold, order, row }        what gold will run through. bold: 1 for the name, less for the rest
import { random, cos, sin, atan2, TAU, min, max, abs } from './paintbox.js';

export const R = 100;
const STEP = 3.2, // between two places on a crack
  NEAR = 0.05,
  FAULT = 3.4, // half of the room between the two rows
  TALL = 49, // the letters
  WIDE = [150, 108], // each row
  LARGE = 900;

// strokes of a hand that can't bend its wrist, in a box of 1 by 1
const HAND = {
  A: [[[0, 0], [0.47, 1], [1, 0]], [[0.2, 0.42], [0.8, 0.34]]],
  B: [[[0, 0], [0, 1], [0.72, 0.94], [0.86, 0.74], [0.6, 0.54], [0, 0.5]], [[0.6, 0.54], [1, 0.3], [0.8, 0.04], [0, 0]]],
  C: [[[0.96, 0.84], [0.6, 1], [0.2, 0.88], [0, 0.5], [0.18, 0.12], [0.58, 0], [0.98, 0.16]]],
  D: [[[0, 0], [0, 1], [0.6, 0.92], [1, 0.54], [0.66, 0.08], [0, 0]]],
  E: [[[1, 1], [0, 0.97], [0, 0], [1, 0.03]], [[0, 0.52], [0.76, 0.5]]],
  F: [[[1, 1], [0, 0.97], [0, 0]], [[0, 0.52], [0.76, 0.5]]],
  G: [[[0.95, 0.83], [0.6, 1], [0.2, 0.89], [0, 0.5], [0.17, 0.13], [0.55, 0], [0.98, 0.13], [1, 0.45], [0.56, 0.47]]],
  H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.53], [1, 0.49]]],
  I: [[[0.5, 0], [0.5, 1]]],
  J: [[[0.84, 1], [0.82, 0.24], [0.5, 0], [0.12, 0.12], [0, 0.3]]],
  K: [[[0, 0], [0, 1]], [[1, 1], [0, 0.42]], [[0.32, 0.6], [1, 0]]],
  L: [[[0, 1], [0, 0], [1, 0.03]]],
  M: [[[0, 0], [0.04, 1], [0.5, 0.34], [0.96, 1], [1, 0]]],
  N: [[[0, 0], [0.02, 1], [0.98, 0], [1, 1]]],
  O: [[[0.5, 1], [0.12, 0.84], [0, 0.46], [0.2, 0.1], [0.54, 0], [0.88, 0.16], [1, 0.54], [0.84, 0.88], [0.5, 1]]],
  P: [[[0, 0], [0, 1], [0.7, 0.95], [1, 0.74], [0.76, 0.51], [0, 0.44]]],
  Q: [[[0.5, 1], [0.12, 0.84], [0, 0.46], [0.2, 0.1], [0.54, 0], [0.88, 0.16], [1, 0.54], [0.84, 0.88], [0.5, 1]], [[0.6, 0.3], [1, 0]]],
  R: [[[0, 0], [0, 1], [0.7, 0.95], [0.96, 0.76], [0.74, 0.54], [0, 0.46]], [[0.42, 0.5], [1, 0]]],
  S: [[[0.94, 0.86], [0.52, 1], [0.1, 0.86], [0.12, 0.62], [0.84, 0.4], [0.94, 0.16], [0.5, 0], [0.02, 0.13]]],
  T: [[[0, 0.98], [1, 1]], [[0.5, 0.99], [0.5, 0]]],
  U: [[[0, 1], [0.04, 0.24], [0.44, 0], [0.9, 0.16], [1, 1]]],
  V: [[[0, 1], [0.52, 0], [1, 1]]],
  W: [[[0, 1], [0.24, 0], [0.5, 0.68], [0.76, 0], [1, 1]]],
  X: [[[0, 0], [1, 1]], [[0, 1], [1, 0]]],
  Y: [[[0, 1], [0.5, 0.48], [1, 1]], [[0.5, 0.48], [0.5, 0]]],
  Z: [[[0, 0.98], [1, 1], [0, 0], [1, 0.03]]],
}; // prettier-ignore
const SLIM = { I: 0.3, M: 1.24, W: 1.3, J: 0.84, L: 0.86, E: 0.9, F: 0.86, P: 0.96 };

const hypot = (x, y) => Math.sqrt(x * x + y * y); // many times faster than the one that browsers have
const gap = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);

// Where two pieces of line meet: how far along each, or null
function meet(a, b, c, d) {
  const rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1];
  const by = rx * sy - ry * sx;
  if (abs(by) < 1e-9) return null;
  const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / by,
    u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / by;
  return [t, u];
} // prettier-ignore

export function* broken(rows, { seed = 11 } = {}) {
  const dice = random(seed),
    between = (a, b) => a + (b - a) * dice(),
    lines = []; // { a, b, bold, order, row }
  let written = 0;
  const line = (a, b, bold, more = {}) => lines.push({ a, b, bold, order: 0, row: -1, ...more });

  // how far a crack runs from here before it meets another one, or the rim
  function run(from, way, ahead = 0.4) {
    const long = hypot(...way),
      d = [way[0] / long, way[1] / long],
      far = 400,
      to = [from[0] + d[0] * far, from[1] + d[1] * far];
    const b = from[0] * d[0] + from[1] * d[1];
    let best = -b + Math.sqrt(max(0, b * b - (from[0] ** 2 + from[1] ** 2 - R * R)));
    for (const l of lines) {
      const m = meet(from, to, l.a, l.b);
      if (m && m[1] > -1e-6 && m[1] < 1 + 1e-6 && m[0] * far > ahead && m[0] * far < best) best = m[0] * far;
    }
    return [from[0] + d[0] * best, from[1] + d[1] * best, best];
  }
  const crack = (from, way, bold = 0.3) => {
    const to = run(from, way);
    if (to[2] > 0.8) line(from, to.slice(0, 2), bold);
    return to;
  };

  // the crack that goes right through, from rim to rim between the two rows. Later the way of the eye leads through it
  const fault = [];
  for (let i = 0; i <= 8; i++) {
    const x = -R + (i * R) / 4,
      y = i % 8 ? between(-1.5, 1.5) : between(-0.5, 0.5);
    fault.push(i % 8 ? [x, y] : [Math.sign(x) * Math.sqrt(R * R - y * y), y]);
  }
  for (let i = 1; i < fault.length; i++) line(fault[i - 1], fault[i], 0.55, { fault: true });

  // the name
  const letters = [];
  rows.forEach((word, r) => {
    const up = r ? -1 : 1,
      wide = [...word].map((k) => SLIM[k] ?? 1),
      all = wide.reduce((a, b) => a + b, 0),
      air = 0.3,
      unit = min(26, WIDE[r] / (all + air * (word.length - 1)));
    let x = (-unit * (all + air * (word.length - 1))) / 2;
    const low = up > 0 ? FAULT + 3.2 : -FAULT - 3.2 - TALL;
    [...word].forEach((k, i) => {
      const w = unit * wide[i],
        lean = between(-0.03, 0.03),
        strokes = (HAND[k] ?? []).map((s) =>
          s.map(([a, b]) => [x + w * a + (b - 0.5) * lean * TALL, low + TALL * b + between(-0.6, 0.6)]),
        );
      // what is meant to touch does
      strokes.forEach((s, n) => {
        for (const other of strokes.slice(0, n))
          for (let j = 1; j < other.length; j++)
            for (const e of [0, s.length - 1]) nail(s, e, other[j - 1], other[j]);
      });
      for (const s of strokes)
        for (let j = 1; j < s.length; j++) {
          line(s[j - 1], s[j], 1, { order: written, long: gap(s[j - 1], s[j]), row: r });
          written += gap(s[j - 1], s[j]);
        }
      letters.push({ r, up, x, w, low, strokes });
      x += w + unit * air;
    });
  });
  // the end of a stroke that stops close to another one, on it
  function nail(s, e, a, b) {
    const p = s[e],
      dx = b[0] - a[0], dy = b[1] - a[1],
      t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy); // prettier-ignore
    if (t < -0.02 || t > 1.02) return;
    const q = [a[0] + dx * min(1, max(0, t)), a[1] + dy * min(1, max(0, t))];
    if (gap(p, q) < 2.6) s[e] = q;
  }

  // From the letters thin cracks run on
  const on = (p, l) => {
    const long = gap(l.a, l.b);
    const t = ((p[0] - l.a[0]) * (l.b[0] - l.a[0]) + (p[1] - l.a[1]) * (l.b[1] - l.a[1])) / (long * long);
    return (
      t > -0.001 &&
      t < 1.001 &&
      gap(p, [l.a[0] + (l.b[0] - l.a[0]) * t, l.a[1] + (l.b[1] - l.a[1]) * t]) < NEAR
    );
  };
  for (const { low, strokes, up } of letters) {
    const done = { top: [], foot: [] };
    for (const s of strokes)
      s.forEach((p, i) => {
        const b = (p[1] - low) / TALL,
          end = i === 0 || i === s.length - 1,
          free = end && lines.filter((l) => on(p, l)).length < 2;
        const side = b > 0.86 ? 'top' : b < 0.14 ? 'foot' : null;
        if (side && !done[side].some((x) => abs(x - p[0]) < 9)) {
          done[side].push(p[0]);
          const away = side === 'top' ? 1 : -1;
          // towards the rim they spread, towards the middle they drop onto the crack that goes through
          if (away === up) crack(p, [p[0] * 0.011 + between(-0.25, 0.25), away]);
          else crack(p, [between(-0.3, 0.3), away]);
        } else if (free) {
          const q = s[i ? i - 1 : 1];
          crack(p, [p[0] - q[0] + between(-2, 2), p[1] - q[1] + between(-1, 1)], 0.22);
        }
      });
  }
  // and across, from letter to letter and out to the sides
  for (const [i, l] of letters.entries()) {
    const next = letters[i + 1],
      first = !i || letters[i - 1].r !== l.r;
    const across = (x, high) => {
      const from = [x, l.low + TALL * high],
        tilt = between(-0.5, 0.5);
      const a = run(from, [-1, -tilt], 0),
        b = run(from, [1, tilt], 0);
      line(a.slice(0, 2), b.slice(0, 2), 0.24);
    };
    if (next?.r === l.r) {
      const x = (l.x + l.w + next.x) / 2;
      across(x, between(0.2, 0.42));
      across(x, between(0.62, 0.84));
    } else crack([l.x + l.w + 1.5, l.low + TALL * between(0.3, 0.6)], [1, between(-0.3, 0.1) * l.up]);
    if (first) crack([l.x - 0.01, l.low + TALL * between(0.35, 0.6)], [-1, between(-0.3, 0.1) * l.up]);
  }
  // what is still too large breaks once more
  yield;
  let all = yield* graph(lines, dice, written);
  for (let round = 0; round < 2; round++) {
    for (const { ring, middle, size } of all.pieces) {
      if (size < LARGE) continue;
      let far = 0,
        way;
      for (const p of ring)
        for (const q of ring) if (gap(p, q) > far) [far, way] = [gap(p, q), [q[0] - p[0], q[1] - p[1]]];
      const cross = [-way[1] + way[0] * between(-0.35, 0.35), way[0] + way[1] * between(-0.35, 0.35)];
      const a = run(middle, cross, 0),
        b = run(middle, [-cross[0], -cross[1]], 0);
      line(a.slice(0, 2), b.slice(0, 2), 0.2);
    }
    all = yield* graph(lines, dice, written, round === 1);
  }
  return all;
}

// The lines are cut where they meet, bent a little as cracks are, and what they go round are the pieces
function* graph(lines, dice, written, last) {
  const knots = [];
  const knot = (p) => {
    let i = knots.findIndex((q) => gap(p, q.p) < NEAR * 3);
    if (i < 0) i = knots.push({ p, ways: [] }) - 1;
    return i;
  };
  const bends = random(77);
  const phase = Array.from({ length: 8 }, () => bends() * TAU);
  // everything is pushed about by the same soft wind, so lines that met still meet
  const bent = ([x, y]) => {
    const k = min(1, max(0, (R - hypot(x, y)) / 12)),
      a =
        sin(x * 0.11 + phase[0]) * 0.9 +
        sin(y * 0.16 + phase[1]) * 0.9 +
        sin((x + y) * 0.31 + phase[2]) * 0.4,
      b =
        sin(y * 0.12 + phase[3]) * 0.8 +
        sin(x * 0.17 + phase[4]) * 0.9 +
        sin((x - y) * 0.29 + phase[5]) * 0.4;
    return [x + a * k, y + b * k];
  };
  const edges = [];
  function edge(i, j, path, more) {
    if (i === j) return;
    const e = { i, j, path, ...more };
    edges.push(e);
  }
  for (const [n, l] of lines.entries()) {
    if (n % 24 === 23) yield;
    const long = gap(l.a, l.b),
      cuts = [0, 1];
    for (const [m, o] of lines.entries()) {
      if (m === n) continue;
      const q = meet(l.a, l.b, o.a, o.b);
      if (q) {
        const more = NEAR / gap(o.a, o.b);
        if (q[1] > -more && q[1] < 1 + more && q[0] > 0 && q[0] < 1) cuts.push(q[0]);
      }
    }
    cuts.sort((a, b) => a - b);
    const at = (t) => [l.a[0] + (l.b[0] - l.a[0]) * t, l.a[1] + (l.b[1] - l.a[1]) * t];
    for (let k = 1; k < cuts.length; k++) {
      const t0 = cuts[k - 1],
        t1 = cuts[k];
      if ((t1 - t0) * long < NEAR * 2) continue;
      const many = max(1, Math.round(((t1 - t0) * long) / STEP)),
        side = [-(l.b[1] - l.a[1]) / long, (l.b[0] - l.a[0]) / long],
        path = [];
      for (let s = 0; s <= many; s++) {
        const p = at(t0 + ((t1 - t0) * s) / many),
          j = s % many ? (dice() - 0.5) * 1.5 : 0;
        path.push([p[0] + side[0] * j, p[1] + side[1] * j]);
      }
      const order = (l.order + (l.long ?? 0) * t0) / written,
        until = (l.order + (l.long ?? 0) * t1) / written;
      edge(knot(at(t0)), knot(at(t1)), path, { bold: l.bold, order, until, row: l.row, fault: l.fault });
    }
  }
  // the rim, from one crack to the next
  const rim = knots
    .map((k, i) => ({ i, a: atan2(k.p[1], k.p[0]), far: hypot(...k.p) }))
    .filter((k) => k.far > R - 0.2)
    .sort((a, b) => a.a - b.a);
  rim.forEach((k, n) => {
    const next = rim[(n + 1) % rim.length],
      turn = (next.a - k.a + TAU) % TAU || TAU,
      many = max(1, Math.round((turn * R) / STEP));
    edge(k.i, next.i, Array.from({ length: many + 1 }, (_, s) => { const a = k.a + (turn * s) / many; return [R * cos(a), R * sin(a)]; }), { rim: true }); // prettier-ignore
  });
  edges.forEach((e, n) => {
    e.path[0] = knots[e.i].p;
    e.path[e.path.length - 1] = knots[e.j].p;
    knots[e.i].ways.push({ e: n, back: false });
    knots[e.j].ways.push({ e: n, back: true });
  });
  // a crack that ends in the middle of a piece cuts nothing off
  const live = new Set(edges.keys());
  for (let again = true; again;) {
    again = false;
    for (const k of knots) {
      const left = k.ways.filter((w) => live.has(w.e));
      if (left.length === 1) {
        live.delete(left[0].e);
        again = true;
      }
    }
  }
  const out = (w) => {
    const { path } = edges[w.e],
      [a, b] = w.back ? [path.at(-1), path.at(-2)] : [path[0], path[1]];
    return atan2(b[1] - a[1], b[0] - a[0]);
  };
  for (const k of knots) k.ways = k.ways.filter((w) => live.has(w.e)).map((w) => ({ ...w, a: out(w) })).sort((a, b) => a.a - b.a); // prettier-ignore
  yield;
  const used = new Set(),
    pieces = [];
  const name = (w) => w.e * 2 + (w.back ? 1 : 0);
  for (const k of knots)
    for (const first of k.ways) {
      if (used.has(name(first))) continue;
      const ring = [];
      let w = first;
      do {
        used.add(name(w));
        const e = edges[w.e],
          path = w.back ? [...e.path].reverse() : e.path,
          to = knots[w.back ? e.i : e.j];
        ring.push(...path.slice(0, -1));
        // at each crossing the sharpest turn to the right: that goes round one piece
        const here = to.ways.findIndex((q) => q.e === w.e && q.back !== w.back);
        w = to.ways[(here - 1 + to.ways.length) % to.ways.length];
      } while (name(w) !== name(first) && ring.length < 4000);
      const ring2 = ring.map(bent);
      let area = 0,
        x = 0,
        y = 0;
      ring2.forEach((p, i) => {
        const q = ring2[(i + 1) % ring2.length],
          c = p[0] * q[1] - q[0] * p[1];
        area += c / 2;
        x += ((p[0] + q[0]) * c) / 6;
        y += ((p[1] + q[1]) * c) / 6;
      });
      if (area > 0.5) pieces.push({ ring: ring2, middle: [x / area, y / area], size: area });
    }
  if (!last) return { pieces };
  yield;
  // the gold comes from the crack that goes through: how far each place is from it, along the cracks
  const seams = edges.filter((e) => !e.rim),
    from = knots.map(() => Infinity);
  for (const e of seams) if (e.fault) from[e.i] = from[e.j] = 0;
  const long = (e) => gap(knots[e.i].p, knots[e.j].p);
  for (let round = 0; round < 40; round++)
    for (const e of seams) {
      from[e.i] = min(from[e.i], from[e.j] + long(e));
      from[e.j] = min(from[e.j], from[e.i] + long(e));
    }
  const beads = knots.map((k, i) => {
    const near = seams.filter((e) => e.i === i || e.j === i);
    return { at: bent(k.p), from: from[i], bold: max(0, ...near.map((e) => e.bold)), order: min(...near.map((e) => (e.i === i ? e.order : e.until))) };
  }); // prettier-ignore
  return {
    pieces,
    beads: beads.filter((b) => b.bold),
    seams: seams.map((e) => {
      const n = e.path.length - 1,
        all = long(e);
      return {
        line: e.path.map(bent),
        bold: e.bold,
        fault: !!e.fault,
        order: e.path.map((_, i) => e.order + ((e.until - e.order) * i) / n),
        from: e.path.map((_, i) => min(from[e.i] + (all * i) / n, from[e.j] + (all * (n - i)) / n)),
      };
    }),
  };
}
