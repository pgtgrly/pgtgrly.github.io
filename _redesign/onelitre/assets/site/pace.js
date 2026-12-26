/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How much of the picture is worth drawing on this machine right now.
import { state } from './state.js';
import { canvas } from './onelitre.js';
import { G, gl, W, H, U, places, pressed, skin, sheets } from './stage.js';
import { tilt, view } from './step.js';
import { alive, both, DROPS, SHAPE, SMALL, SHADOW, SUNLIT, HAZE, FINAL, SHOW, render } from './draw.js';

// when nothing moves, a slow machine finishes the picture at full size: a strip of one step at a time,
// and the next only when the card is done with it, so nobody has to wait for it.
// After that only the patches with something alive in them are drawn again
const sharp = (f) => {
  const was = [state.w, state.h, state.T];
  state.hi ||= { w: W, h: H, T: { ...sheets(W, H), done: G.target(W, H, { byte: true }) } };
  [state.w, state.h, state.T] = [state.hi.w, state.hi.h, state.hi.T];
  state.tex = 'fine';
  try {
    f();
  } finally {
    [state.w, state.h, state.T] = was;
    state.tex = 'tex';
  }
};
let raw = null,
  half = null,
  fence = null;
export const wake = () => {
  state.rest = 0;
  state.plan = state.cold = null;
  raw?.drop();
  half?.drop();
  raw = half = null;
};
let hopped = null;
const nest = (a) => {
  const q = Math.abs(a.uHop[2]) * 2;
  return [a.uHop[0] - q, a.uHop[1] - q, a.uHop[0] + q + 0.02, a.uHop[1] + q + 0.02];
};
export const settle = (now) => {
  const v = view();
  if (!state.plan) {
    state.cold = { t: state.t, tilt: tilt.slice(), live: alive(v) };
    hopped = state.cold.live.uTail ? nest(state.cold.live) : null;
    state.plan = [];
    state.rest = 1;
    const IJ = [...new Set(both(v))],
      rx = Math.min(1250, Math.round((U * W) / canvas.clientWidth));
    places.forEach((p, n) => {
      if (p?.fine && Math.abs(n - IJ[0]) > 1) {
        p.fine.drop();
        p.fine = null;
      }
    });
    for (const n of IJ) {
      const p = places[n];
      if (!p.fine) {
        state.plan.push(() => {
          raw = pressed(p, rx);
        });
        for (let k = 0; k < 5; k++)
          state.plan.push(() => {
            half = skin(p, raw, 1, half || undefined, k, 5);
            if (k > 3) {
              p.fine = half;
              raw = half = null;
            }
          });
      }
    }
    const M = (W * H) / 1e6,
      strips = (part, n) => {
        n = Math.max(1, Math.round(n * M));
        for (let k = 0; k < n; k++)
          state.plan.push(() =>
            render(part, [[0, v[1] + (v[3] * k) / n, v[2], v[1] + (v[3] * (k + 1)) / n]]),
          );
      };
    state.plan.push(() => render(DROPS));
    strips(SHAPE, 2);
    state.plan.push(() => render(SMALL));
    strips(SHADOW, 2);
    strips(SUNLIT, 3);
    state.plan.push(() => render(HAZE));
    strips(FINAL, 2);
    state.plan.push(() => {
      render(SHOW);
      state.rest = 2;
    });
  }
  if (fence) {
    if (gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) return;
    gl.deleteSync(fence);
    fence = null;
  }
  const f = state.plan.shift();
  if (f) {
    sharp(f);
    fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    return;
  }
  if (now - state.live < 80) return;
  state.live = now;
  const a = alive(v);
  if (!a.uTail) return;
  const box = (r) => [r[0] - 0.012, r[1] - 0.01, r[0] + r[2] + 0.034, r[1] + r[3] + 0.034],
    b = nest(a),
    L = [box(a.uWash), box(a.uTail)];
  if (!hopped || hopped.some((x, i) => Math.abs(x - b[i]) > 5e-4)) L.push(b, ...(hopped ? [hopped] : []));
  hopped = b;
  const m = Math.floor(Date.now() / 1000);
  if (m !== settle.m) {
    settle.m = m;
    const d = a.uDial;
    L.push([d[0] - d[2], d[1] - d[2], d[0] + d[2], d[1] + d[2]]);
  }
  sharp(() => render(SHAPE | SHADOW | SUNLIT | FINAL | SHOW, L));
};
