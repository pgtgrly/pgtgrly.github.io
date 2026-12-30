/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hollow where he sleeps beside a lantern, under a sky that is nearly empty. He breathes. A tap, and one eye opens.
import { skin } from './mesh.js';
import { ground } from './land.js';
import { curled, EYE, lantern, lids } from './sleeper.js';
import { BONES } from './fur.js';
import { DEN } from './path.js';
import { ease } from './paintbox.js';
import { SPARK } from './sprites.js';

const { sin, max } = Math;
export function den(w) {
  const { coats, hard, how, next } = w,
    out = new Float32Array(BONES * 12),
    light = w.cut.list(3);
  const size = 1.12,
    y = ground(DEN, 0.2) - 0.03,
    lamp = [DEN + 0.92, ground(DEN + 0.92, 0.1), 0.1];
  let coat,
    face,
    lit,
    open = 0,
    wake = 0,
    seen = false;
  next.add(
    function* () {
      coat = coats.coat(yield* skin(curled(), { cell: how.cell * 1.05, melt: 0.024 }));
      face = hard.load(lids());
      lit = hard.load(lantern());
    },
    { at: 2.4 },
  );
  const put = (i, sx, sy, at = [0, 0, 0]) =>
    out.set(
      [
        sx,
        0,
        0,
        DEN + at[0] * (size - sx),
        0,
        sy,
        0,
        y + at[1] * (size - sy),
        0,
        0,
        sx,
        0.2 + at[2] * (size - sx),
      ],
      i * 12,
    );
  const flicker = (t) => 1 + 0.06 * sin(t * 9.1) + 0.05 * sin(t * 14.7 + 1);
  const me = {
    wake() {
      wake = 2.6;
      w.noise('eye');
    },
    // at the very end he looks as well
    step(s, dt) {
      const { u, t } = s;
      seen = u > 2.7 && u < 3.3;
      if (!seen) return;
      wake = max(0, wake - dt);
      open += ((wake > 0 ? 1 : 0) - open) * (1 - Math.exp(-dt * 9));
      const breath = 0.02 * sin(t * 1.5);
      put(0, size * (1 + breath * 0.25), size * (1 + breath));
      const o = max(0.001, open);
      put(1, size * o, size * o, EYE);
      put(2, size * max(0.001, 1 - open * 1.2), size * max(0.001, 1 - open * 1.2), EYE);
    },
    lamp(s) {
      const k = 1.0 * flicker(s.t) * ease((s.u - 2.7) / 0.2) * ease((3.4 - s.u) / 0.25);
      return {
        at: [lamp[0] - 0.1, lamp[1] + 0.42, lamp[2] + 0.35],
        hue: [2.5 * k, 1.35 * k, 0.5 * k],
        reach: 0.85,
      };
    },
    opaque(s, lamps) {
      if (!seen || !lit) return;
      hard.draw(face, out, {}, lamps);
      const at = new Float32Array(BONES * 12);
      at.set([1, 0, 0, lamp[0], 0, 1, 0, lamp[1], 0, 0, 1, lamp[2]]);
      hard.draw(lit, at, { glow: flicker(s.t) }, lamps);
    },
    marks(s, marks, dark) {
      if (seen) marks.flat([DEN, y + 0.08, 0.25], [0.75, 0, 0], [0, 0, 0.6], dark);
    },
    fur(s, lamps) {
      if (seen && coat) coats.draw(coat, out, { shells: how.shells + 1, size, exposure: 1.35 }, lamps);
    },
    soft(s, eye) {
      if (!seen) return;
      light.clear();
      light.face([lamp[0], lamp[1] + 0.18, lamp[2] + 0.05], 0.75 * flicker(s.t), {
        shape: SPARK,
        hue: [1, 0.55, 0.18],
        alpha: 0.5,
        add: 1,
      });
      light.draw(eye);
    },
  };
  return me;
}
