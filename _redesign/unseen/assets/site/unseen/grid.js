/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// White dots on grey roads. Every dot is white. The dark ones are wherever you are not looking.
import { Plate, clamp, smooth, TAU, still, wake } from './bench.js';
export const ROAD = '#8b8b8b',
  BG = '#0c0c0d';
export function grid(section) {
  let lift = 0,
    want = 0,
    U = 60,
    boxes = [],
    ox = 0,
    oy = 0;
  const plate = new Plate(section, {
    busy: () => lift !== want,
    lay(p) {
      U = clamp(p.w / 21, 34, 74);
      ox = (p.w % U) / 2;
      oy = U * 0.5;
      const s = section.getBoundingClientRect();
      boxes = [...section.querySelectorAll('[data-block]')].map((e) => {
        const a = e.getBoundingClientRect();
        const x0 = Math.floor((a.left - s.left - ox - U * 0.22) / U) * U + ox,
          y0 = Math.floor((a.top - s.top - oy - U * 0.3) / U) * U + oy,
          x1 = Math.ceil((a.right - s.left - ox + U * 0.22) / U) * U + ox,
          y1 = Math.ceil((a.bottom - s.top - oy + U * 0.3) / U) * U + oy;
        return [x0, y0, x1, y1];
      });
    },
    draw(x, p) {
      x.fillStyle = BG;
      x.fillRect(0, 0, p.w, p.h);
      const w = U * 0.16,
        k = 1 - smooth(0, 1, lift);
      x.fillStyle = ROAD;
      if (k > 0) {
        x.globalAlpha = k;
        for (let a = ox - U; a < p.w + U; a += U) x.fillRect(a - w / 2, 0, w, p.h);
        for (let b = oy - U; b < p.h + U; b += U) x.fillRect(0, b - w / 2, p.w, w);
        x.globalAlpha = 1;
      }
      x.fillStyle = '#fff';
      x.beginPath();
      for (let a = ox - U; a < p.w + U; a += U)
        for (let b = oy - U; b < p.h + U; b += U) {
          x.moveTo(a + w * 0.74, b);
          x.arc(a, b, w * 0.74, 0, TAU);
        }
      x.fill();
      x.fillStyle = BG;
      for (const [a, b, c, d] of boxes) x.fillRect(a + w / 2, b + w / 2, c - a - w, d - b - w);
    },
  });
  const d0 = plate.draw.bind(plate);
  plate.move = (dt) => {
    lift = clamp(lift + (Math.sign(want - lift) * dt) / 0.9);
  };
  plate.draw = (dt) => {
    if (dt) plate.move(dt);
    d0();
  };
  return {
    plate,
    prove(on) {
      want = on ? 1 : 0;
      if (still) {
        lift = want;
        plate.draw();
      }
      wake();
    },
  };
}
