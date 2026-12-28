/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The picture that stands for an app: one outline from the data, on a square of 100 by 100 with y going down.
// Every design makes it out of its own stuff. New apps bring their own outline, so nothing here changes for them.
//
//   draw(ctx, app, x, y, size)          fill it on a canvas, centred on x, y
//   loops(app, step)                    the outlines as lists of points around 0, 0 (y up, 1 high): for ribbons, stitches, shapes to extrude
//   dots(app, count)                    points spread evenly over the filled part, for grains, stars, ants (same space as loops)
const FALLBACK = 'M50 10A40 40 0 1 0 50 90A40 40 0 1 0 50 10Z'; // an empty catalogue
const kept = new Map();
// Counts can depend on the viewport. A long series of resizes should not keep
// every density of the same outline. Drawing a hot path does not churn the cache.
const POINTS = 24000,
  VARIANTS = 24;
let points = 0;
function keep(key, make) {
  const old = kept.get(key);
  if (old) return old.value;
  const value = make();
  const used = key.startsWith('loops ') ? value.reduce((n, path) => n + path.length, 0) : (value.length ?? 0);
  if (used > POINTS) return value;
  while (kept.size >= VARIANTS || points + used > POINTS) {
    const first = kept.keys().next().value;
    points -= kept.get(first).used;
    kept.delete(first);
  }
  points += used;
  kept.set(key, { value, used });
  return value;
}
// Before an app gets its own artwork, give it a small scalloped seal.
// The slug follows the app through translations and changes in list order.
// Even scenes made of thread or cut strips can follow a single closed edge.
function seal(key) {
  let seed = 23;
  for (const c of key) seed = (Math.imul(seed, 31) + c.codePointAt(0)) >>> 0;
  const lobes = 4 + (seed % 7);
  const step = (2 * Math.PI) / lobes;
  const offset = ((seed >> 5) % 173) * (step / 173);
  const waist = 19 + ((seed >>> 12) % 12);
  const point = (i, r) => {
    const a = offset - step * i;
    return Math.round(50 + r * Math.cos(a)) + ' ' + Math.round(50 + r * Math.sin(a));
  };
  let path = 'M' + point(0, waist);
  for (let i = 0; i < lobes; i++) {
    const peak = 39 + ((seed >>> ((i * 3) % 29)) & 7);
    const reach = 2 * peak - waist * Math.cos(step / 2);
    path += 'Q' + point(i + 0.5, reach) + ' ' + point(i + 1, waist);
  }
  return path + 'Z';
}

export function outline(app) {
  if (app?.mark) return app.mark;
  const key = app?.slug || app?.name;
  return key ? keep('seal ' + key, () => seal(key)) : FALLBACK;
}

export const draw = (ctx, app, x, y, size) => {
  const path = keep(`path ${outline(app)}`, () => new Path2D(outline(app)));
  ctx.save();
  ctx.translate(x - size / 2, y - size / 2);
  ctx.scale(size / 100, size / 100);
  ctx.fill(path, 'evenodd');
  ctx.restore();
};

// Sampling a curved SVG with getPointAtLength for every vertex makes some
// browsers walk the whole curve hundreds of times during the first tap.
// Walk an outline once. Keep SVG's own length for the number of stitches,
// and leave paths outside this small set of commands to the browser.
function trace(d, n) {
  if (!/^M[\d.\s,MLHVQAZ-]+$/.test(d)) return;
  const points = [];
  let x,
    y,
    length = 0;
  const to = (a, b) => {
    const span = Math.hypot(a - x, b - y);
    if (span) {
      length += span;
      points.push([a, b, length]);
    }
    x = a;
    y = b;
  };
  for (const part of d.match(/[MLHVQAZ][^MLHVQAZ]*/g)) {
    const op = part[0];
    const args = part.slice(1).trim();
    const data = args ? args.split(/[\s,]+/).map(Number) : [];
    if (
      data.some((a) => !Number.isFinite(a)) ||
      data.length !== { M: 2, L: 2, H: 1, V: 1, Q: 4, A: 7, Z: 0 }[op]
    )
      return;
    const [a, b, c, e] = data;
    if (op === 'M') {
      x = a;
      y = b;
      points.push([x, y, 0]);
    } else if (op === 'L') to(a, b);
    else if (op === 'H') to(a, y);
    else if (op === 'V') to(x, a);
    else if (op === 'Z') to(points[0][0], points[0][1]);
    else if (op === 'Q') {
      const u = x,
        v = y;
      // Bound the error of each chord in the 100-unit drawing.
      const steps = Math.ceil(Math.sqrt(64 * Math.hypot(u - 2 * a + c, v - 2 * b + e)));
      if (steps > 256) return;
      for (let j = 1; j < steps; j++) {
        const t = j / steps,
          r = 1 - t;
        to(r * r * u + 2 * t * r * a + t * t * c, r * r * v + 2 * t * r * b + t * t * e);
      }
      to(c, e);
    } else {
      // Circular arc. The large-arc and sweep flags pick the centre and direction.
      const [, , , large, sweep, u, v] = data;
      const dx = u - x,
        dy = v - y,
        chord = Math.hypot(dx, dy);
      if (a !== b || a <= 0 || !chord || a > 200 || ![0, 1].includes(large) || ![0, 1].includes(sweep))
        return;
      const r = Math.max(a, chord / 2);
      const k = ((large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, r * r - (chord * chord) / 4))) / chord;
      const cx = (u + x) / 2 - k * dy,
        cy = (v + y) / 2 + k * dx;
      const start = Math.atan2(y - cy, x - cx);
      const small = 2 * Math.asin(chord / (2 * r));
      const angle = (large ? 2 * Math.PI - small : small) * (sweep ? 1 : -1);
      const steps = Math.ceil(Math.abs(angle) * Math.sqrt(32 * r));
      for (let j = 1; j < steps; j++) {
        const t = start + (angle * j) / steps;
        to(cx + r * Math.cos(t), cy + r * Math.sin(t));
      }
      to(u, v);
    }
  }
  if (!length || !Number.isFinite(length)) return;
  let j = 1;
  return Array.from({ length: n }, (_, i) => {
    const along = (length * i) / n;
    while (points[j][2] < along) j++;
    const [u, v, lo] = points[j - 1],
      [a, b, hi] = points[j];
    const t = (along - lo) / (hi - lo);
    return [(u + (a - u) * t - 50) / 100, (50 - v - (b - v) * t) / 100];
  });
}

export const loops = (app, step = 2) =>
  keep(`loops ${step} ${outline(app)}`, () =>
    outline(app)
      .split(/(?=M)/)
      .map((d) => {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', d);
        const long = path.getTotalLength();
        const n = Math.max(3, Math.round(long / step));
        return (
          trace(d, n) ??
          Array.from({ length: n }, (_, i) => {
            const p = path.getPointAtLength((i / n) * long);
            return [(p.x - 50) / 100, (50 - p.y) / 100];
          })
        );
      }),
  );

export const dots = (app, count = 400) =>
  keep(`dots ${count} ${outline(app)}`, () => {
    const c = Object.assign(document.createElement('canvas'), { width: 200, height: 200 });
    const x = c.getContext('2d', { willReadFrequently: true });
    draw(x, app, 100, 100, 200);
    const px = x.getImageData(0, 0, 200, 200).data;
    const inside = (u, v) => px[(Math.floor(v * 200) * 200 + Math.floor(u * 200)) * 4 + 3] > 127;
    const out = [];
    // a low-discrepancy walk: even, never a grid, the same every time
    for (let i = 1; out.length < count && i < count * 40; i++) {
      const u = (0.5 + i * 0.7548776662466927) % 1;
      const v = (0.5 + i * 0.5698402909980532) % 1;
      if (inside(u, v)) out.push([u - 0.5, 0.5 - v]);
    }
    return out;
  });
// Cut a filled mark into horizontal trapezoids. Use extra levels for
// boundaries between pigments. Coordinates match loops(), with y going up.
export function strips(app, step, levels, emit) {
  const cuts = [...levels],
    edges = [];
  for (const path of loops(app, step)) {
    for (let i = 0; i < path.length; i++) {
      const [x, y] = path[i],
        [u, v] = path[(i + 1) % path.length];
      if (Math.abs(v - y) < 1e-7) continue;
      cuts.push(y, v);
      edges.push({ lo: Math.min(y, v), hi: Math.max(y, v), at: (t) => x + ((u - x) * (t - y)) / (v - y) });
    }
  }
  cuts.sort((a, b) => a - b);
  for (let i = 1; i < cuts.length; i++) {
    const bottom = cuts[i - 1],
      top = cuts[i],
      y = (bottom + top) * 0.5;
    if (top - bottom < 0.000001) continue;
    const row = edges.filter((e) => e.lo < y && e.hi > y).sort((a, b) => a.at(y) - b.at(y));
    for (let j = 1; j < row.length; j += 2) {
      const a = row[j - 1],
        b = row[j];
      emit(
        [
          [a.at(bottom), bottom],
          [b.at(bottom), bottom],
          [b.at(top), top],
          [a.at(top), top],
        ],
        (a.at(y) + b.at(y)) * 0.5,
        y,
      );
    }
  }
}
