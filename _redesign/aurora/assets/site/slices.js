/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Long nets of points are cut into slices from left to right, and only the slices that the window shows are drawn. Most of
// a ridge lies beside the window all the time.
const ACROSS = 6; // columns in a slice

// `at(i, j)` is where a point lies, `from` the number of the first one. Gives the triangles in the order of the slices, and
// for each slice how many there are and the box that they lie in
export function slices(nx, nz, at, { from = 0, before = 0 } = {}) {
  const index = new Uint32Array((nx - 1) * (nz - 1) * 6),
    parts = [];
  let o = 0;
  for (let a = 0; a < nx - 1; a += ACROSS) {
    const b = Math.min(nx - 1, a + ACROSS),
      first = o,
      low = [Infinity, Infinity, Infinity],
      high = [-Infinity, -Infinity, -Infinity];
    for (let j = 0; j < nz; j++)
      for (let i = a; i <= b; i++) {
        const p = at(i, j);
        for (let k = 0; k < 3; k++) {
          low[k] = Math.min(low[k], p[k]);
          high[k] = Math.max(high[k], p[k]);
        }
        if (i === b || j === nz - 1) continue;
        const q = from + j * nx + i;
        index.set([q, q + 1, q + nx, q + 1, q + nx + 1, q + nx], o);
        o += 6;
      }
    parts.push({ first: before + first, count: o - first, low, high });
  }
  return { index, parts };
}

// is anything of this box in the window? `rows` are the four rows of what the eye sees, one after the other
const PLANES = [
  [0, 1],
  [0, -1],
  [1, 1],
  [1, -1],
  [2, 1],
];
function shown(rows, { low, high }, move) {
  for (const [r, side] of PLANES) {
    let most = rows[15] + side * rows[r * 4 + 3];
    for (let k = 0; k < 3; k++) {
      const n = rows[12 + k] + side * rows[r * 4 + k],
        m = move ? move[k] : 0;
      most += Math.max(n * (low[k] + m), n * (high[k] + m));
    }
    if (most < 0) return false;
  }
  return true;
}
// draws them, those beside each other in one go
export function drawSlices(gl, parts, rows, move) {
  let first = 0,
    count = 0;
  const go = () => count && gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, first * 4);
  for (const part of parts) {
    if (!shown(rows, part, move)) continue;
    if (first + count !== part.first) {
      go();
      first = part.first;
      count = 0;
    }
    count += part.count;
  }
  go();
}
