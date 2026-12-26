/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A laced panel: rows of scales hanging from each other by silk, in "full lacing". For every scale in every row there is
// a slanted stitch across the two top holes, and a long cord that comes out of the third hole, runs down the face
// and goes in behind the heads of the row below. Colours are chosen stitch by stitch, which is how patterns were made.
import * as T from '../kit/three.min.js';
import { SCALE } from './scales.js';

const { pitch, row: ROW, lean, holes } = SCALE;
const RIB = 1.5; // the cord lies on top of the ribs

// sheet(x, y) gives { at, side, out } for a point of the panel in mm; dye(col, row, 'stitch' | 'long') gives a colour, or null for no cord.
// pick(col, row) says which { scales, cords } a piece goes into, fuzz(col, row) which Hair its loose fibres go into
export function lace({
  cols,
  rows,
  sheet,
  dye,
  pick,
  when = () => -9,
  loose = () => 0,
  last = 'long',
  fuzz = () => null,
  any,
}) {
  const spot = (x, y, z) => {
    const s = sheet(x, y);
    return s.at.clone().addScaledVector(s.out, z);
  };
  const width = cols * pitch;
  for (let r = 0; r < rows; r++) {
    const top = -r * ROW;
    const face = (down) => lean * (1 - down / ROW) + RIB; // how far out the plate is at this depth
    for (let c = 0; c < cols; c++) {
      const x = (c + 0.5) * pitch - width / 2,
        s = sheet(x, top),
        { scales, cords } = pick(c, r),
        floss = fuzz(c, r);
      const grow = s.grow ?? 1; // a skirt that flares needs wider scales lower down
      scales.add(s.at, s.side.clone().multiplyScalar(grow), s.out, r === rows - 1 && last !== 'long');
      const a = dye(c, r, 'stitch'),
        b = dye(c, r, 'long'),
        slack = loose(c, r);
      if (a) {
        const y0 = holes[1] + 0.6,
          y1 = holes[0] - 0.4;
        cords.add(
          spot(x - pitch * 0.62, top - y0, face(y0) + 0.9),
          spot(x + pitch * 1.02, top - y1, face(y1) - 0.5),
          s.out,
          {
            off: 1.6,
            sink: [1.6, 2.2],
            width: 6.2 * grow,
            squeeze: [0.3, 0.12],
            dye: a,
            when: when(c, r, 'stitch'),
            loose: slack * 0.15,
          },
        );
      }
      if (b && (r < rows - 1 || last === 'long')) {
        const y0 = holes[2] - 3.4,
          y1 = ROW + 2.5;
        cords.add(spot(x, top - y0, face(y0)), spot(x, top - y1, face(y1) - 0.2), s.out, {
          off: 1.1,
          sink: [2.6, 1.2],
          width: 7.2 * grow,
          dye: b,
          when: when(c, r, 'long') + 0.4,
          loose: slack,
        });
        // single fibres that have worked loose
        if (floss)
          for (let i = 0; i < 5; i++) {
            const fx = x + (any() - 0.5) * 6.4,
              fy = top - y0 - any() * 15,
              up = face(top - fy) + 2.4,
              reach = 1 + any() * 2.6,
              turn = any() * 6.28;
            const from = spot(fx, fy, up),
              tip = spot(fx + Math.cos(turn) * reach, fy + Math.sin(turn) * reach, up + 0.6 + any() * 1.6);
            floss.add(
              from,
              from
                .clone()
                .lerp(tip, 0.5)
                .addScaledVector(s.out, 0.5 + any()),
              tip,
              { dye: b.map((v) => v * 0.7 + 0.1), seed: any() },
            );
          }
      }
    }
  }
}

// a sheet bent round a body, with a little life in it so no row hangs quite straight
export function bent({ radius = 420, sway = 1 } = {}) {
  return (x, y) => {
    const a = x / radius,
      r = radius + sway * (2.2 * Math.sin(x * 0.021 + y * 0.013) + 1.5 * Math.sin(x * 0.05 - y * 0.031));
    const dip = sway * 1.1 * Math.sin(x * 0.033 + Math.round(y / ROW) * 2.1);
    return {
      at: new T.Vector3(Math.sin(a) * r, y + dip, Math.cos(a) * r - radius),
      side: new T.Vector3(Math.cos(a), 0, -Math.sin(a)),
      out: new T.Vector3(Math.sin(a), 0, Math.cos(a)),
    };
  };
}
