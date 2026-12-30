/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where it is light. Each firefly drops its glow into a small field over the window, and everything that is painted looks up
// there how bright it is and from which side. So a thousand lamps cost no more than one, and a wave of them can be seen
// running over the leaves.
//
//   const l = light({ cells });
//   l.size(W, H); l.begin(); l.lamp(x, y, r, how bright, far, warm); … l.end(gl, dt); l.values
//
// Two fields: a fine one with four numbers for each cell (light from far away, half way, near, and warm light at any
// distance), and one eight times as coarse in which it has spread out: the glow of the wet air, and the way to the light.
import { grid } from './stage/grid.js';

const COARSE = 5,
  AFTER = 7, // how quickly the air forgets, a second
  WIDEST = 15; // cells

export function light({ cells = 7000 } = {}) {
  let fine = null,
    broad = null,
    sum = null,
    W = 1,
    H = 1,
    cell = 8;
  const split = (far) => {
    // how much of a lamp counts as far, half way and near
    const a = Math.max(0, Math.min(1, (far - 0.55) / 0.25)),
      c = Math.max(0, Math.min(1, (0.42 - far) / 0.22));
    return [a, 1 - Math.max(a, c), c];
  };
  const l = {
    values: { light: null, mist: null },
    size(w, h) {
      [W, H] = [w, h];
      const cols = Math.round(Math.sqrt((cells * w) / h));
      l.putAway();
      fine = grid({ cols, room: [w, h], parts: 4 });
      broad = grid({ cols: Math.max(8, Math.round(cols / COARSE)), room: [w, h], parts: 4 });
      cell = w / cols;
      sum = new Float32Array(broad.cols * broad.rows);
    },
    begin() {
      fine.clear();
    },
    // `r` in px. A wide lamp goes only into the coarse field, where it costs next to nothing
    lamp(x, y, r, bright, far = 0.5, warm = false) {
      if (bright < 0.003) return;
      const u = x / W,
        v = y / H,
        wide = Math.min(WIDEST, Math.max(1.6, r / cell));
      if (u < -0.4 || u > 1.4 || v < -0.3 || v > 1.3) return;
      if (warm) return fine.drop(3, u, v, wide, bright);
      split(far).forEach((k, i) => k > 0.01 && fine.drop(i, u, v, wide, bright * k));
    },
    // what the coarse field forgets slowly is the glow that stays in wet air after a flash
    end(gl, dt) {
      const { cols, rows, parts } = broad,
        [A, B, C, D] = fine.parts,
        [air, amber, dx, dy] = parts,
        fx = fine.cols / cols,
        fy = fine.rows / rows;
      const stay = dt > 0 ? Math.exp(-dt * AFTER) : 0;
      for (let j = 0, k = 0; j < rows; j++)
        for (let i = 0; i < cols; i++, k++) {
          const x0 = Math.floor(i * fx),
            x1 = Math.min(fine.cols, Math.ceil((i + 1) * fx)),
            y0 = Math.floor(j * fy),
            y1 = Math.min(fine.rows, Math.ceil((j + 1) * fy));
          let g = 0,
            w = 0;
          for (let y = y0; y < y1; y++)
            for (let x = x0, q = y * fine.cols + x0; x < x1; x++, q++) {
              g += A[q] + B[q] * 0.9 + C[q] * 0.7;
              w += D[q];
            }
          const m = (x1 - x0) * (y1 - y0);
          dx[k] = g / m;
          dy[k] = w / m;
        }
      // spread out: dx and dy are only paper to work on here
      for (let i = 0; i < 5; i++) {
        broad.spread(2, 0.23);
        broad.spread(3, 0.23);
      }
      for (let k = 0; k < cols * rows; k++) {
        air[k] = Math.max(dx[k], air[k] * stay);
        amber[k] = Math.max(dy[k], amber[k] * stay);
        sum[k] = air[k] + amber[k];
      }
      for (let j = 0, k = 0; j < rows; j++)
        for (let i = 0; i < cols; i++, k++) {
          const a = i ? sum[k - 1] : sum[k],
            b = i < cols - 1 ? sum[k + 1] : sum[k],
            c = j ? sum[k - cols] : sum[k],
            d = j < rows - 1 ? sum[k + cols] : sum[k];
          const x = b - a,
            y = d - c,
            long = Math.hypot(x, y) + 0.02 + sum[k] * 0.06;
          dx[k] = x / long;
          dy[k] = y / long;
        }
      l.values.light = fine.send(gl);
      l.values.mist = broad.send(gl);
    },
    putAway() {
      fine?.putAway();
      broad?.putAway();
    },
    get cells() {
      return [fine.cols, fine.rows, broad.cols, broad.rows];
    },
  };
  return l;
}
