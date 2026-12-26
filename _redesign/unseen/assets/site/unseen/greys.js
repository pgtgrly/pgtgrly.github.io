/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One grey, ten letters. What changes is what is behind them.
import { Plate, letters, clamp, smooth, still, wake } from './bench.js';
import { write } from '../kit/strokes.js';
export const GREY = 122;
export function greys(section, said) {
  const word = said.toUpperCase(),
    cap = said.slice(1).search(/[A-Z ]/) + 1,
    cut = cap || Math.ceil(word.length / 2); // on a phone it breaks where the name does
  let gone = 0,
    want = 0,
    T,
    box,
    g;

  const plate = new Plate(section, {
    busy: () => gone !== want,
    lay(p) {
      box = p.box('.spot');
      T = write(p.slim ? [word.slice(0, cut).trim(), word.slice(cut).trim()] : [word], {
        height: 1,
        gap: 0.42,
        lead: 1.5,
      });
      const slim = p.slim,
        fat = 0.27,
        W = T.box.w + fat,
        sx = box[2] / W,
        cuts = T.letters
          .slice(1)
          .map((l, i) => (T.letters[i].x + T.letters[i].w / 2 + l.x - l.w / 2) / 2 || 0),
        mid = slim
          ? (box[1] + box[3] / 2) / p.h
          : clamp(
              (box[0] + box[2] / 2 + cuts.reduce((a, c) => (Math.abs(c) < Math.abs(a) ? c : a), 9) * sx) /
                p.w,
              0.3,
              0.7,
            );
      g = p.x.createLinearGradient(0, 0, slim ? 0 : p.w, slim ? p.h : 0);
      for (let i = 0; i <= 40; i++) {
        const f = i / 40,
          v = Math.round(GREY + (f < mid ? 110 : 122) * Math.tanh((f - mid) / (slim ? 0.06 : 0.11)));
        g.addColorStop(f, `rgb(${v},${v},${v})`);
      }
    }, // it passes through the letters' own grey just once, in a gap between two of them
    draw(x, p) {
      x.fillStyle = g;
      x.fillRect(0, 0, p.w, p.h);
      if (gone > 0) {
        x.globalAlpha = smooth(0, 1, gone);
        x.fillStyle = '#d9d9d9';
        x.fillRect(0, 0, p.w, p.h);
        x.globalAlpha = 1;
      }
      const fat = 0.27,
        two = p.slim,
        W = T.box.w + fat,
        H = (two ? 2.5 : 1) + fat,
        sx = box[2] / W,
        sy = Math.min(box[3] / H, sx * 1.75),
        cx = box[0] + box[2] / 2,
        cy = box[1] + box[3] / 2;
      x.strokeStyle = `rgb(${GREY},${GREY},${GREY})`;
      letters(x, T, cx, cy, sx, sy, fat * sx * 1.12);
    },
  });
  const d0 = plate.draw.bind(plate);
  plate.move = (dt) => {
    gone = clamp(gone + (Math.sign(want - gone) * dt) / 1.4);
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
        gone = want;
        plate.draw();
      }
      wake();
    },
  };
}
