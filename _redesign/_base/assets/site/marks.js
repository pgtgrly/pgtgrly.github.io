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

export const loops = (app, step = 2) =>
  keep(`loops ${step} ${outline(app)}`, () =>
    outline(app)
      .split(/(?=M)/)
      .map((d) => {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', d);
        const long = path.getTotalLength();
        const n = Math.max(3, Math.round(long / step));
        return Array.from({ length: n }, (_, i) => {
          const p = path.getPointAtLength((i / n) * long);
          return [(p.x - 50) / 100, (50 - p.y) / 100];
        });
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
