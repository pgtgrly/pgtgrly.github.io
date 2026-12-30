/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The plate as things with thickness: its pieces, some hundred chips that fly off along the cracks, and the bands of gold that
// will run through them. Numbers only. The plate lies in x and y with the painted name upright, z is how high the glaze is.
//
//   const p = yield* plate(rows, { chips: 260 });
//   p.pieces   { at, middle, reach, side, chip, from }   what can move by itself, chips last. `from`: how far from the blow
//   p.clay     { data, index }   vertices: x, y, z, depth in the clay from 0 to 1, kind (GLAZE …), the edge's way out, piece
//   p.gold     { data, index }   vertices: x, y, z, across from -1 to 1, the way across, bold, piece, order, from, born, 0
import { broken, R } from './cracks.js';
import { dish } from './glsl.js';
import { random, cos, sin, TAU, PI, max } from './paintbox.js';

export const GLAZE = 0,
  FOOT = 1, // the underside
  CLAY = 2, // where it broke
  RIM = 3;
export const TILT = (98 * PI) / 180; // the cracks lie across the painting, so nobody reads them too early
const hypot = (x, y) => Math.sqrt(x * x + y * y);
const LONGEST = 9, // of an edge on the glaze
  LIFT = 0.05;
const turn = ([x, y]) => [x * cos(TILT) - y * sin(TILT), x * sin(TILT) + y * cos(TILT)];
export const BLOW = turn([-R, 0]); // where it hits the floor

export function* plate(rows, { chips = 260, seed = 5 } = {}) {
  const { pieces: parts, seams, beads } = yield* broken(rows),
    dice = random(seed),
    data = [],
    index = [],
    pieces = [];
  let many = 0;
  const point = (x, y, z, d, kind, sx, sy, id) => {
    data.push(x, y, z, d, kind, sx, sy, id);
    return many++;
  };
  // a flat outline becomes a thing with a top, an underside and a broken edge
  function solid(ring, id, { thick = 1, from = 0, chip = false } = {}) {
    const onRim = ring.map(([x, y]) => hypot(x, y) > R - 0.05);
    const { points, faces } = chip ? fan(ring) : finer(ears(ring), ring, LONGEST);
    const high = (x, y) => dish(hypot(x, y));
    const top = points.map(([x, y]) =>
      point(x, y, high(x, y)[0] - from * high(x, y)[2], from, from ? CLAY : GLAZE, 0, 0, id),
    );
    const foot = points.map(([x, y]) => {
      const [z, , t] = high(x, y);
      return point(x, y, z - t * (from + thick), from + thick, from + thick > 0.99 ? FOOT : CLAY, 0, 0, id);
    });
    for (const [a, b, c] of faces) index.push(top[a], top[b], top[c], foot[a], foot[c], foot[b]);
    ring.forEach((p, i) => {
      const n = (i + 1) % ring.length,
        q = ring[n],
        long = hypot(q[0] - p[0], q[1] - p[1]) || 1,
        out = [(q[1] - p[1]) / long, -(q[0] - p[0]) / long],
        kind = onRim[i] && onRim[n] ? RIM : CLAY;
      const at = [p, q].flatMap(([x, y]) => {
        const [z, , t] = high(x, y);
        return [from, from + thick].map((d) => point(x, y, z - t * d, d, kind, ...out, id));
      });
      index.push(at[0], at[1], at[2], at[2], at[1], at[3]);
    });
  }
  for (const [id, { ring, middle }] of parts.entries()) {
    if (id % 6 === 5) yield;
    const r = ring.map(turn),
      m = turn(middle);
    solid(r, id);
    pieces.push({
      middle: [...m, dish(hypot(...m))[0] - 2.4],
      reach: max(...r.map((p) => hypot(p[0] - m[0], p[1] - m[1]))),
      wide: Math.sqrt(parts[id].size / PI),
      ring: r,
      side: Math.sign(middle[1]),
      chip: false,
      from: hypot(m[0] - BLOW[0], m[1] - BLOW[1]),
    });
  }
  yield;
  const lines = seams.flatMap((s) => s.line.slice(1).map((p, i) => [s.line[i], p]));
  for (let n = 0; n < chips; n++) {
    const [a, b] = lines[Math.floor(dice() * lines.length)],
      t = dice(),
      size = 0.5 + 3.6 * dice() ** 3,
      m = turn([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]).map((v) => v * 0.985),
      corners = 4 + Math.floor(dice() * 3),
      a0 = dice() * TAU,
      long = 0.5 + dice() * 0.5;
    const ring = Array.from({ length: corners }, (_, i) => {
      const w = a0 + ((i + dice() * 0.7) / corners) * TAU,
        r = size * (0.7 + 0.5 * dice());
      return [m[0] + r * cos(w), m[1] + r * long * sin(w)];
    });
    const flake = dice() < 0.4,
      thick = flake ? 0.16 : 0.3 + 0.7 * dice();
    solid(ring, pieces.length, { chip: true, thick, from: !flake && dice() < 0.4 ? 0.3 : 0 });
    pieces.push({ middle: [...m, dish(hypot(...m))[0] - 1.5], reach: size, wide: size, side: 0, chip: true, flake, from: hypot(m[0] - BLOW[0], m[1] - BLOW[1]) }); // prettier-ignore
  }

  yield;
  // the piece that a crack belongs to: the one whose middle is nearest
  const owner = (x, y) => {
    let best = 0,
      near = Infinity;
    parts.forEach((_, i) => {
      const p = pieces[i],
        d = hypot(p.middle[0] - x, p.middle[1] - y) / p.reach;
      if (d < near) [near, best] = [d, i];
    });
    return best;
  };
  const gold = { data: [], index: [], many: 0 };
  for (const s of seams) {
    if (s.fault) continue;
    const line = s.line.map(turn),
      mid = line[line.length >> 1];
    ribbon(gold, line, { bold: s.bold, order: s.order, from: s.from, id: owner(...mid) });
  }
  yield;
  const knobs = beads.map((b) => ({ ...b, at: turn(b.at) }));
  for (const b of knobs) dome(gold, b.at, { ...b, id: owner(...b.at) });
  const fault = seams.filter((s) => s.fault).map((s) => ({ line: s.line.map(turn), order: s.order }));
  const main = fault
    .sort((a, b) => a.line[0][1] - b.line[0][1])
    .flatMap((s, i) => (i ? s.line.slice(1) : s.line));
  const cracks = seams.map((s) => ({ ...s, line: s.line.map(turn) }));
  return {
    pieces,
    clay: { data: new Float32Array(data), index: new Uint16Array(index) },
    gold,
    lines: cracks,
    fault: main,
  };
}

// Gold across a crack: five points from side to side, so that it stands up a little
const ACROSS = [-1, -0.62, 0, 0.62, 1];
export function ribbon(gold, line, { bold, order, from, id, born = -1 }) {
  const n = line.length,
    first = gold.many;
  line.forEach((p, i) => {
    const a = line[max(0, i - 1)],
      b = line[Math.min(n - 1, i + 1)],
      long = hypot(b[0] - a[0], b[1] - a[1]) || 1,
      out = [-(b[1] - a[1]) / long, (b[0] - a[0]) / long],
      z = dish(hypot(...p))[0] + LIFT;
    for (const v of ACROSS)
      gold.data.push(p[0], p[1], z, v, ...out, bold, id, order[i] ?? order, from[i] ?? from, born, 0);
    gold.many += 5;
    if (i)
      for (let k = 0; k < 4; k++) {
        const q = first + (i - 1) * 5 + k;
        gold.index.push(q, q + 1, q + 5, q + 5, q + 1, q + 6);
      }
  });
}
// and a drop where cracks meet
export function dome(gold, [x, y], { bold, order, from, id, born = -1 }) {
  const first = gold.many,
    z = dish(hypot(x, y))[0] + LIFT;
  gold.data.push(x, y, z, 0, 1, 0, bold, id, order, from, born, 1);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    gold.data.push(x, y, z, 1, cos(a), sin(a), bold, id, order, from, born, 1);
    gold.index.push(first, first + 1 + i, first + 1 + ((i + 1) % 10));
  }
  gold.many += 11;
}

// ---- flat outlines into triangles ----
const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
function fan(ring) {
  return { points: ring, faces: ring.slice(2).map((_, i) => [0, i + 1, i + 2]) };
}
function ears(ring) {
  const left = ring.map((_, i) => i),
    faces = [];
  let stuck = 0;
  while (left.length > 3 && stuck < left.length * 2) {
    // the roundest ear first keeps slivers away
    let best = -1,
      most = 1e-9;
    for (let i = 0; i < left.length; i++) {
      const a = ring[left[(i - 1 + left.length) % left.length]],
        b = ring[left[i]],
        c = ring[left[(i + 1) % left.length]],
        area = cross(a, b, c);
      if (area <= 0) continue;
      const round = area / (hypot(c[0] - a[0], c[1] - a[1]) ** 2 + 1);
      if (round <= most) continue;
      if (left.some((k) => { const p = ring[k]; return p !== a && p !== b && p !== c && cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0; })) continue; // prettier-ignore
      best = i;
      most = round;
    }
    if (best < 0) best = stuck++ % left.length;
    faces.push([left[(best - 1 + left.length) % left.length], left[best], left[(best + 1) % left.length]]);
    left.splice(best, 1);
  }
  if (left.length === 3) faces.push(left);
  return faces;
}
// long edges are halved until the bend of the plate can be seen in them. Both sides of an edge halve it the same way
function finer(faces, ring, longest) {
  const points = ring.map((p) => p),
    between = new Map();
  const far = (a, b) => hypot(points[a][0] - points[b][0], points[a][1] - points[b][1]);
  const mid = (a, b) => {
    const key = a < b ? a * 65536 + b : b * 65536 + a;
    if (!between.has(key))
      between.set(
        key,
        points.push([(points[a][0] + points[b][0]) / 2, (points[a][1] + points[b][1]) / 2]) - 1,
      );
    return between.get(key);
  };
  const out = [],
    todo = [...faces];
  while (todo.length) {
    const [a, b, c] = todo.pop(),
      l = [far(a, b), far(b, c), far(c, a)],
      most = max(...l);
    if (most <= longest) out.push([a, b, c]);
    else if (l[0] === most) todo.push([a, mid(a, b), c], [mid(a, b), b, c]);
    else if (l[1] === most) todo.push([a, b, mid(b, c)], [a, mid(b, c), c]);
    else todo.push([a, b, mid(c, a)], [mid(c, a), b, c]);
  }
  return { points, faces: out };
}
