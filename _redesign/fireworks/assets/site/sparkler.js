/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Drawing on the night with a sparkler.
import { state } from './state.js';
import { sky, show } from './page.js';
import { ahead, plane } from './glass.js';

const ROW = 98;
export function trail() {
  if (state.ink.length > 1) {
    const u =
      trail.s && show.live.includes(trail.s)
        ? trail.s
        : (trail.s = show.add({
            kind: 12,
            at: trail.S.o,
            ax: trail.S.r,
            up: trail.S.u,
            n: 2,
            segs: 2,
            X: [ROW, 0, 0, 0],
            shut: 2.2,
            gain: 2.6,
            wide: 2.2,
            end: 9e9,
          }));
    u.u[20] = u.n = state.ink.length;
    u.u[27] = show.now;
    if (trail.new) {
      sky.points(ROW, state.ink);
      trail.new = false;
    }
    if (show.now - state.ink.at(-1)[3] > 6) {
      u.end = 0;
      state.ink = [];
    }
  }
}
export const draw = (x, y, first) => {
  if ((first && !state.ink.length) || !trail.S) {
    const A = sky.axes,
      c = (i) => [A[i], A[i + 1], A[i + 2]];
    trail.S = { o: ahead(state.W / 2, state.H / 2, 60), r: c(0), u: c(3), n: c(6) };
    trail.s = null;
  }
  const p = plane(x, y, trail.S),
    l = state.ink.at(-1);
  if (!first && l && Math.hypot(p[0] - l[0], p[1] - l[1]) < 0.3) return;
  if (state.ink.length > 1000) state.ink.splice(0, 200);
  state.ink.push([p[0], p[1], first ? 1 : 0, show.now]);
  trail.new = true;
  if (state.ink.length % 2)
    show.add({
      kind: 0,
      stuff: 1,
      at: ahead(x, y, 60),
      v: [0, 0.4, 0],
      speed: 9,
      drag: 4.5,
      g: 5,
      n: 16,
      segs: 3,
      life: 0.55,
      shut: 0.14,
      X: [0, 0, 0, 0.6],
      T: 3000,
      gain: 0.8,
      wide: 1,
    });
};
