/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Build and upload one tile at a time. The small bench is released when the last tile is ready.
import { Bench, CELL, SIDE } from './bench.js';
export function atlas(g, recipes) {
  const { gl } = g,
    side = SIDE * CELL,
    todo = [...recipes],
    shape = g.tex(side, side, { bytes: true, mips: true }),
    coat = g.tex(side, side, { bytes: true, mips: true });
  let bench = new Bench();
  return {
    shape,
    coat,
    at: bench.at,
    get left() {
      return todo.length;
    },
    bake(n) {
      if (!bench) return;
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      while (n-- > 0 && todo.length) {
        const x = (bench.n % SIDE) * CELL,
          y = Math.floor(bench.n / SIDE) * CELL;
        todo.shift()[1](bench);
        for (const [t, data] of [
          [shape, bench.A],
          [coat, bench.B],
        ]) {
          gl.bindTexture(gl.TEXTURE_2D, t);
          gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, CELL, CELL, gl.RGBA, gl.UNSIGNED_BYTE, data);
        }
      }
      g.mips(shape);
      g.mips(coat);
      if (!todo.length) bench = null;
    },
  };
}
