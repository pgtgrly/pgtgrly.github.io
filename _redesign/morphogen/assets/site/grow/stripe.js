/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One reusable vellum-sized pixel buffer. The page sends it back after drawing,
// so a slow main thread never has a stack of unused frames waiting for it.
import { sheet } from './sheet.js';

const ramp = (v, from) => Math.min(1, Math.max(0, (v - from) / 12));
function paint(sheet, d, { X, Y, skin, mark, heart }) {
  const { a, w, h } = sheet;
  for (let y = 0, i = 0; y < Y; y++) {
    const v = Math.min(h - 1.001, (y / Y) * h),
      y0 = v | 0,
      fy = v - y0,
      A = y0 * w,
      B = Math.min(h - 1, y0 + 1) * w;
    for (let q = 0; q < X; q++, i += 4) {
      const u = Math.min(w - 1.001, (q / X) * w),
        x0 = u | 0,
        fx = u - x0,
        s =
          (a[A + x0] * (1 - fx) + a[A + x0 + 1] * fx) * (1 - fy) +
          (a[B + x0] * (1 - fx) + a[B + x0 + 1] * fx) * fy,
        hair = (((q * 73) ^ (y * 151)) & 31) * 0.35 - 5,
        dark = ramp(s + hair * 0.5, 142),
        pale = heart ? ramp(s + hair, 196) : 0;
      for (let c = 0; c < 3; c++) {
        let z = skin[c] + (mark[c] - skin[c]) * dark;
        if (heart) z += (heart[c] - z) * pale;
        d[i + c] = z + hair * (1 - dark);
      }
      d[i + 3] = 255;
    }
  }
}

let page,
  step,
  film,
  grid,
  waiting,
  suspended = false;
function develop() {
  waiting = 0;
  if (suspended || !film) return;
  const exposure = step(false, page.still, grid);
  if (!exposure) {
    waiting = setTimeout(develop);
    return;
  }
  paint(exposure, film, page);
  postMessage({ image: film, done: exposure.done }, [film.buffer]);
  film = null;
}
onmessage = ({ data: m }) => {
  if (m.t === 'start') {
    page = m;
    step = sheet(page);
    film = new Uint8ClampedArray(m.X * m.Y * 4);
    grid = new Uint8Array(m.w * m.h);
  } else if (m.t === 'pause') {
    suspended = m.yes;
    if (suspended && waiting) {
      clearTimeout(waiting);
      waiting = 0;
    }
  } else film = m.image;
  if (!waiting) develop();
};
