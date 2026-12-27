/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// White dots on grey roads. Every dot is white. The dark ones are wherever you are not looking.
import { Plate, clamp, smooth, TAU, still, wake } from './bench.js';
export const ROAD = '#8b8b8b',
  BG = '#0c0c0d';
export function grid(section) {
  let lift = 0,
    want = 0,
    U = 60,
    field,
    ox = 0,
    oy = 0;
  const plate = new Plate(section, {
    busy: () => lift !== want,
    lay(p) {
      field = p.box('.field');
      const [left, top, width, height] = field;
      U = clamp(width / 9, 28, 72);
      ox = left + (width % U) / 2;
      oy = top + (height % U) / 2;
    },
    draw(x, p) {
      x.fillStyle = BG;
      x.fillRect(0, 0, p.w, p.h);
      x.save();
      x.beginPath();
      x.rect(...field);
      x.clip();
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
      x.restore();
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
      if (still || !plate.seen) {
        lift = want;
        plate.draw();
      }
      wake();
    },
  };
}
