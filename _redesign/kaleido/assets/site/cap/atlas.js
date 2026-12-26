/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pictures of the things on the card. They are baked a few at a time, so the page never stops.
import { Bench, CELL, SIDE } from './bench.js';

export function atlas(g, recipes) {
  const { gl } = g,
    side = SIDE * CELL,
    bench = new Bench(),
    todo = [...recipes],
    shape = g.tex(side, side, { bytes: true, mips: true }),
    coat = g.tex(side, side, { bytes: true, mips: true });
  let sent = 0;
  const send = () => {
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, side);
    for (; sent < bench.n; sent++) {
      const x = (sent % SIDE) * CELL,
        y = Math.floor(sent / SIDE) * CELL;
      gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, x);
      gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y);
      for (const [t, data] of [
        [shape, bench.A],
        [coat, bench.B],
      ]) {
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, CELL, CELL, gl.RGBA, gl.UNSIGNED_BYTE, data);
      }
    }
    for (const k of [gl.UNPACK_SKIP_PIXELS, gl.UNPACK_SKIP_ROWS, gl.UNPACK_ROW_LENGTH]) gl.pixelStorei(k, 0);
    g.mips(shape);
    g.mips(coat);
  };
  return {
    shape,
    coat,
    at: bench.at, // where each one is, once it is there
    get left() {
      return todo.length;
    },
    bake(n) {
      while (n-- > 0 && todo.length) todo.shift()[1](bench);
      send();
    },
  };
}
