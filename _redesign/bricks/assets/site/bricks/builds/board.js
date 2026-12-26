/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The board of 576 little tiles, white on one side and black on the other, standing up or lying down.
import { COLS, KIND, P24, PL, ROWS, T11, WHITE, YAW } from '../pieces.js';

export function board(
  out,
  x,
  y,
  z,
  { cols = COLS, rows = ROWS, flat = false, step = 1, lean = 0, g = 0, back = false } = {},
) {
  out.mos = { cols, rows, flat };
  const a = Math.PI / 2 - lean,
    q = flat ? YAW[0] : [Math.sin(a / 2), 0, 0, Math.cos(a / 2)],
    cu = Math.cos(lean),
    su = Math.sin(lean);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const h = (rows - 1 - j + 0.5) * step;
      out.s.push({
        t: T11,
        c: WHITE,
        x: x + (i + 0.5) * step,
        y: flat ? y + PL / 2 : y + h * cu,
        z: flat ? z + (j + 0.5) * step : z - h * su,
        q,
        g,
        k: KIND.turn,
        m: j * cols + i,
      });
    }
  // plates behind them, where there is nothing else that keeps the light out
  if (back)
    for (let j = 1; j < rows; j += 2)
      for (let i = 2; i < cols; i += 4)
        out.lay(P24, WHITE, [x + i * step, y + j * step * cu - PL * su, z - j * step * su - PL * cu], q, g);
}
