/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One picture.
import { state } from './state.js';
import { STRIP } from './plates.js';
import { mix, clamp, smooth } from './pen.js';
import { below } from './margin.js';
import { road, play, height } from './acts.js';
import { calm, LAST, view } from './goldleaf.js';
import { G, gl, pS, pI, pL, pR, pZ, S, buf, MAXI, N, inst, stage, iv } from './desk.js';
import { camera, base, words } from './sheet.js';
import { studio, gold, hand } from './studio.js';

const push = (o, n) => {
  const a = state.atlas.at[o.name];
  if (!a || n >= MAXI) return n;
  const w = (o.w || a.w) * o.k * (o.kx || 1),
    h = (o.h || a.h) * o.k * (o.ky || 1),
    i = n * N;
  inst[i] = o.x;
  inst[i + 1] = o.y + (o.sink || 0);
  inst[i + 2] = o.s + (o.ds || 0);
  inst[i + 3] = o.rot;
  inst[i + 4] = w;
  inst[i + 5] = h;
  inst[i + 6] = o.px;
  inst[i + 7] = o.py;
  inst[i + 8] = a.u[0];
  inst[i + 9] = a.u[1];
  inst[i + 10] = a.u[2];
  inst[i + 11] = a.u[3];
  inst[i + 12] = o.free;
  inst[i + 13] = o.a;
  inst[i + 14] = o.flip;
  inst[i + 15] = o.seed || 0;
  inst[i + 16] = o.wave || 0;
  inst[i + 17] = a.p;
  inst[i + 18] = o.force || 0;
  inst[i + 19] = o.lit || 0;
  return n + 1;
};
export function draw() {
  const V = (S.V = camera()),
    u = base(V),
    w = buf.w,
    h = buf.h,
    t = S.T;
  stage.begin(state.L, V, t);
  play(stage, S);
  const slide = V.cam * (1 - state.L.w2 / state.L.w1);
  for (const o of state.rows.items) {
    o.ds = o.grp === 2 ? slide : 0;
    stage.list.push({ ...o, s: o.s + o.ds, ds: 0 });
  }
  if (view === undefined) {
    for (let j = 0; j <= LAST; j++) {
      const v = S.show[j],
        w = v * (1 + 0.55 * v * (1 - v));
      if (v > 0.02) j === 2 ? studio(w) : below(stage, j, w, S);
    }
    // the snail is as far along as the reader, but dawdles before the studio: the arrows of its apps are just ahead
    const wait = state.L.tall ? 0 : 0.1 * smooth(0, 1, 1 - Math.abs(S.u - 2)),
      p = S.u / Math.max(1, LAST) - wait,
      k = state.L.turf * 0.3,
      x0 = (state.L.short ? state.L.bas.x0 : state.L.box[0]) + 130 * k,
      x1 = (state.L.short ? state.L.bas.x1 : state.L.box[2]) - 130 * k;
    stage.walk(
      'snail',
      mix(x0, x1, clamp(p)),
      state.L.bas.y + state.L.turf * 24,
      k * (state.L.tall ? 1.1 : 1.3),
      { id: 'pace', flip: 1, go: S.cam * 1.2 + (calm ? 0 : t * 0.1), seed: 7 },
      true,
    );
    gold();
    hand(V);
  }
  let n = 0;
  for (const l of state.leaves) {
    const k = clamp((S.grow - l.t) * 9),
      e = k * k * (3 - 2 * k) * (1 + 0.35 * Math.sin(k * Math.PI));
    if (k > 0.01)
      n = push(
        {
          ...l,
          k: l.k * (l.still ? 1 : e),
          rot:
            l.rot +
            (l.live && !calm ? l.live * 0.5 * Math.sin(t * 0.8 + l.seed) : 0) +
            (l.still ? 0 : (1 - k) * 0.9),
        },
        n,
      );
  }
  for (const o of stage.low) n = push(o, n);
  const nl = n;
  const dyn = stage.list.sort((a, b) => b.s - a.s),
    fix = state.ground.items;
  let i = 0,
    j = 0;
  const see = (o) => {
    const ww = state.L.D + V.cam - o.s;
    if (ww < 0.4) return false;
    o.sink = o.free !== 1 && ww < V.wh ? -V.hi * (1 - ww / V.wh) : 0;
    const k = V.f / ww;
    if (
      V.e > 0 &&
      o.free === 0 &&
      Math.abs(o.x - road(state.L, o.s)) > mix(9, state.L.isle * 0.97, smooth(0, 0.3, V.e))
    )
      return false;
    if (o.free === 0 && k * o.k * 100 < 2.4) return false;
    if (o.free === 0 && o.grows) {
      if (ww < V.wh * 0.96) return false;
      o.a = smooth(V.wh * 0.96, V.wh * 1.03, ww);
    }
    const X = Math.abs(V.X + (o.x - V.lean) * k - state.W / 2);
    return X < state.W * 0.5 + 460 * o.k * k;
  };
  while (i < dyn.length || j < fix.length) {
    const o = j >= fix.length || (i < dyn.length && dyn[i].s > fix[j].s) ? dyn[i++] : fix[j++];
    if (see(o)) n = push(o, n);
  }
  const nw = n;
  for (const o of stage.top) n = push(o, n);
  state.figures = n;
  gl.bindBuffer(gl.ARRAY_BUFFER, iv.bufs[0]);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst, 0, n * N);
  gl.bindFramebuffer(gl.FRAMEBUFFER, buf.F);
  gl.viewport(0, 0, w, h);
  gl.depthMask(true);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  G.bind(0, G.tN);
  G.bind(1, state.tex[0].a);
  G.bind(2, state.tex[0].m);
  G.bind(3, state.tex[1].a);
  G.bind(4, state.tex[1].m);
  if (state.coat) {
    G.bind(5, state.coat.a);
    G.bind(6, state.coat.m);
  }
  const spr = { ...u, tA: 1, tM: 2, tA2: 3, tM2: 4, tA3: state.coat ? 5 : 1, tM3: state.coat ? 6 : 2 };
  const some = (a, b) => {
    if (b <= a) return;
    G.set(pI, spr);
    gl.bindVertexArray(iv.v);
    gl.bindBuffer(gl.ARRAY_BUFFER, iv.bufs[0]);
    for (let l = 0; l < 5; l++) gl.vertexAttribPointer(l, 4, gl.FLOAT, false, N * 4, a * N * 4 + l * 16);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, STRIP, b - a);
  };
  G.set(pL, { ...u, uHor: V.wh });
  G.tri();
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  G.set(pR, { ...u, uTk: state.L.tk });
  G.tri();
  some(0, nl);
  gl.disable(gl.BLEND);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  state.solids.forEach((o, i) => {
    G.set(pS, {
      ...u,
      uHor: V.wh,
      uOff: [0, 0, i === 1 ? slide : 0],
      uRise: i === 3 ? [height(S) * state.L.work.k * 1.35, S.u > 1.62 ? 0 : 1] : [0, 0],
    });
    gl.bindVertexArray(o.v);
    gl.drawArrays(gl.TRIANGLES, 0, o.n);
  });
  gl.enable(gl.BLEND);
  gl.depthMask(false);
  some(nl, nw);
  gl.disable(gl.DEPTH_TEST);
  some(nw, n);
  gl.bindVertexArray(null);
  gl.depthMask(true);
  gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, buf.F);
  for (const [i, f] of [
    [0, buf.fs[0]],
    [1, buf.fs[1]],
  ]) {
    gl.readBuffer(gl.COLOR_ATTACHMENT0 + i);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, f);
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, w, h);
  G.bind(1, buf.a);
  G.bind(2, buf.b);
  G.bind(3, buf.v);
  const fl = S.flame || [state.W * 0.62, state.H * 0.3];
  G.set(pZ, {
    uRes: [state.W, state.H],
    uDpr: w / state.W,
    uTilt: S.tilt,
    uFlame: [fl[0], state.H - fl[1], 0],
    uGlow: 1,
    tA: 1,
    tB: 2,
    tV: 3,
  });
  G.tri();
  words(false);
}
