/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How large a picture this machine can keep up with.
import { state } from './state.js';
import { clamp, smooth } from './kit/shape.js';
import { set, full, onto, P, soft, liquid } from './stage.js';
import { cam, see, T } from './places.js';
import { pos, rotI } from './hands.js';
import { advance } from './step.js';
import { render } from './draw.js';

export const show = (L) => {
  const bl = (from, to, dx, dy, cut) => {
    onto(to);
    set(P.blur, { tA: from, uD: [dx, dy], uCut: cut });
    full();
  };
  bl(L, T.b1, 1.6 / T.b1.w, 0, 1.05);
  bl(T.b1, T.b2, 0, 1.6 / T.b1.h, 0);
  bl(T.b2, T.c1, 1.4 / T.c1.w, 0, 0);
  bl(T.c1, T.c2, 0, 1.4 / T.c1.h, 0);
  // the burning end of the fuse
  const lit =
      (state.shapes[0] === 1 ? 1 - state.shapes[2] : 0) +
      (state.shapes[1] === 1 && state.shapes[0] !== 1 ? state.shapes[2] : 0),
    yaw = Math.sin(state.t * 0.4) * 0.22,
    e = [0.9 * Math.cos(yaw), 1.22, -0.9 * Math.sin(yaw)],
    [ey, ez] = rotI(-cam.pitch * 0.85, e[1], e[2]),
    s = see(cam, [pos[0] + e[0] * pos[3], pos[1] + ey * pos[3], pos[2] + ez * pos[3]]);
  onto(null, state.W, state.H);
  set(P.finish, {
    tA: L,
    tB: T.b2,
    tC: T.c2,
    uPx: [1 / state.w, 1 / state.h],
    uT: state.t,
    uAsp: state.asp,
    uFar: 1e3,
    uSpark: lit > 0.6 ? (lit - 0.6) * 2 * clamp(1 - state.boom * 3) * 0.8 : 0,
    uTip: [s[0] * 0.5 + 0.5, s[1] * 0.5 + 0.5, (0.24 * pos[3] * 5.4) / s[2]],
  });
  full();
};

/* still pictures get finished over a few frames */
let busy = 0;
export const again = (hard) => {
  state.more = soft ? 2 : hard ? 10 : Math.max(state.more, 6);
  if (!busy) {
    busy = 1;
    requestAnimationFrame(function go() {
      if (state.more-- <= 0) {
        busy = 0;
        return;
      }
      const at0 = state.u;
      advance(0.016);
      if (Math.round(at0) !== Math.round(state.u) || hard) {
        liquid.settle([0, 0], 1);
        state.seen = 0;
        for (let i = 0; i < 40; i++) advance(0.05);
        hard = 0;
      }
      render(0.016, soft ? 3 : 4);
      requestAnimationFrame(go);
    });
  }
};
export const settle = (n = 40) => {
    state.seen = 0;
    advance(0.016);
    liquid.settle([pos[0], pos[2]], smoothFill());
    for (let i = 0; i < n; i++) advance(0.05);
  },
  smoothFill = () => 1 - smooth(0.16, 0.46, Math.abs(state.u - Math.round(state.u)));
