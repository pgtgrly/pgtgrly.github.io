/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Three wheels that do not turn. Four tones in a fixed order, dark to light and round again, are enough to make the corner of the eye disagree.
import { Plate, clamp, smooth, TAU, still, wake } from './bench.js';
export const TONES = ['#0b0b12', '#2c46c8', '#ffffff', '#f2c230'],
  BG = '#8d97a3';
export function wheels(section) {
  let flat = 0,
    want = 0,
    W = [];
  const plate = new Plate(section, {
    busy: () => flat !== want,
    lay(p) {
      W = [...section.querySelectorAll('.wheel')].map((e) => {
        const a = e.getBoundingClientRect(),
          b = section.getBoundingClientRect();
        return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2, Math.min(a.width, a.height) / 2];
      });
    },
    draw(x, p) {
      x.fillStyle = BG;
      x.fillRect(0, 0, p.w, p.h);
      W.forEach(([cx, cy, R], n) => {
        const rings = R < 120 ? 7 : 9,
          k = 0.8,
          units = R < 120 ? 20 : 26;
        let r = R;
        for (let i = 0; i < rings; i++) {
          const r2 = r * k,
            dir = (i + n) % 2 ? 1 : -1,
            off = (i % 2) * 0.5; // each unit: a thin dark, a wide dark colour, a thin white, a wide light colour
          for (let u = 0; u < units; u++) {
            let a = ((u + off) / units) * TAU;
            const part = [0.17, 0.33, 0.17, 0.33];
            part.forEach((w, j) => {
              const b = a + ((dir * w) / units) * TAU;
              x.fillStyle = TONES[j];
              x.beginPath();
              x.arc(cx, cy, r, a, b, dir < 0);
              x.arc(cx, cy, r2, b, a, dir > 0);
              x.closePath();
              x.fill();
              a = b;
            });
          }
          r = r2;
        }
        x.fillStyle = BG;
        x.beginPath();
        x.arc(cx, cy, r, 0, TAU);
        x.fill();
        x.fillStyle = TONES[0];
        x.beginPath();
        x.arc(cx, cy, r * 0.34, 0, TAU);
        x.fill();
        if (flat > 0) {
          x.save();
          x.beginPath();
          x.arc(cx, cy, R + 1, 0, TAU);
          x.clip();
          x.globalCompositeOperation = 'saturation';
          x.globalAlpha = 1;
          x.globalCompositeOperation = 'source-over';
          x.fillStyle = BG;
          x.globalAlpha = smooth(0, 1, flat);
          let q = R;
          for (let i = 0; i < rings; i++) {
            if (i % 2 === 0) {
              x.beginPath();
              x.arc(cx, cy, q + 1, 0, TAU);
              x.arc(cx, cy, q * k, 0, TAU, true);
              x.fill();
            }
            q *= k;
          }
          x.restore();
        }
      });
    },
  });
  const d0 = plate.draw.bind(plate);
  plate.move = (dt) => {
    flat = clamp(flat + (Math.sign(want - flat) * dt) / 0.8);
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
        flat = want;
        plate.draw();
      }
      wake();
    },
  };
}
