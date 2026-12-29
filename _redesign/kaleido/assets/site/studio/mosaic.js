/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The selected emblem is cut from coloured glass, with a gold edge. Its two maps
// share the stones' shader and lighting, so every mirror sees the same bevel.
import { whenIdle } from '../visible.js';
import { draw } from '../marks.js';
import { Bench, CELL, M } from '../cap/bench.js';
import { GOLD, round } from '../cap/shapes.js';
const glass = {
  orbit: [0.79, 0.5, 1],
  pour: [0.08, 0.83, 1],
  attract: [1, 0.29, 0.11],
};
export function enamel(g, signal, list) {
  if (!list.length) return null;
  const { gl } = g,
    shape = g.tex(CELL, CELL, { bytes: true, mips: true }),
    coat = g.tex(CELL, CELL, { bytes: true, mips: true }),
    cache = new Map();
  let bench = null,
    last;
  function cut(app) {
    if (cache.has(app)) return cache.get(app);
    const mask = (x) => draw(x, app, 0, 0, 1.98);
    bench ??= new Bench();
    bench.n = 0;
    bench.make('app', [
      { draw: mask, h: round(0.076), mat: M.metal, col: GOLD },
      {
        draw: mask,
        h: (d) => 0.06 + Math.min(0.16, d) * 1.36,
        inset: 0.029,
        mat: M.gloss,
        col: glass[app.motion] ?? [1, 0.82, 0.43],
      },
    ]);
    const pair = [bench.A.slice(), bench.B.slice()];
    if (cache.size >= 4) cache.delete(cache.keys().next().value);
    cache.set(app, pair);
    return pair;
  }
  // A catalogue can contain just one app, or open on an app
  // without tiles. Only warm the shapes the tube will actually use.
  let next = 0;
  const limit = Math.min(list.length, 4);
  const prepare = () => {
    if (signal.aborted) return;
    while (next < limit && cache.has(list[next])) next++;
    if (next >= limit) {
      bench = null;
      return;
    }
    cut(list[next++]);
    later(prepare);
  };
  const later = (fn) => whenIdle(fn, { timeout: 900, fallback: 80 });
  later(prepare);
  return {
    shape,
    coat,
    choose(app) {
      if (last === app) return;
      last = app;
      const [a, b] = cut(app);
      if (next >= limit) bench = null;
      for (const [t, bytes] of [
        [shape, a],
        [coat, b],
      ]) {
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, CELL, CELL, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
        g.mips(t);
      }
    },
  };
}
