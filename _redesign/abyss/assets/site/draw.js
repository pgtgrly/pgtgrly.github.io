/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One picture of the sea.
import { state } from './state.js';
import { clamp } from './kit/shape.js';
import { band, still, dot, unit, cross, add, sub, mm, persp, view, inverse } from './abyss.js';
import { FOV, VH, W, gl, vw, vh, herds, own, T, cam, look, lamp, shock, wake, glow, glowC } from './stage.js';
import { HALF, roll } from './moves.js';
import { boxes } from './captions.js';
import { muster } from './sight.js';

const eyes = {}; // the visitor's and the lamp's
function draw(stage) {
  for (const h of herds) {
    if (
      !h.on ||
      !h.n ||
      (!!h.K.glass !== (stage === 'glass') && stage !== 'shade') ||
      (stage === 'shade' && (!h.shade || h.K.glass))
    )
      continue;
    if (cam[1] > h.y[1] + 5.2 || cam[1] < h.y[0] - 5.2) {
      if (!h.wide || !(shock.r > 0)) continue;
    }
    const p = stage === 'shade' ? h.K.s : h.K.p;
    if (!p.u) {
      if (!W.done(p)) continue;
      W.check(p);
    }
    const ranks = h.reach ? muster(h, eyes[stage] ?? eyes.solid) : [h];
    if (h.dirty && !h.reach) {
      gl.bindBuffer(gl.ARRAY_BUFFER, h.b);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, h.d);
      h.dirty = false;
    }
    W.world(p, stage === 'shade' ? state.S.sm : null);
    own(p.u);
    p.u.uMe && gl.uniform4fv(p.u.uMe, h.me);
    for (const { a, g, n } of ranks) {
      if (!n) continue;
      gl.bindVertexArray(a);
      g
        ? gl.drawElementsInstanced(gl.TRIANGLES, g.n, gl.UNSIGNED_INT, 0, n)
        : gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    }
  }
}
export const proj = (p) => {
    const v = sub(p, cam),
      a = dot(v, state.fwd),
      k = Math.tan(FOV / 2) * a;
    return [0.5 + ((dot(v, state.right) / k) * vh) / vw / 2, 0.5 + dot(v, state.upv) / k / 2];
  },
  ray = (x, y, d) => {
    const k = Math.tan(FOV / 2),
      f = unit(add(add(state.fwd, state.right, (x * k * vw) / vh), state.upv, y * k));
    return add(cam, f, d);
  };

export const goal = () =>
  band ? 0 : (-clamp(state.pinned !== null ? state.pinY : scrollY, 0, 1e9) / vh) * VH;

export function render(seed = 0) {
  const a = look[0],
    b = look[1];
  state.fwd = [Math.sin(a) * Math.cos(b), Math.sin(b), -Math.cos(a) * Math.cos(b)];
  state.right = [Math.cos(a), 0, Math.sin(a)];
  state.upv = cross(state.right, state.fwd);
  if (roll) {
    const c = Math.cos(roll),
      s = Math.sin(roll),
      r = state.right,
      u = state.upv;
    state.right = add(
      r.map((v) => v * c),
      u,
      s,
    );
    state.upv = add(
      u.map((v) => v * c),
      r,
      -s,
    );
  }
  const vp = mm(persp(FOV, vw / vh, 0.25, 60), view(cam, state.right, state.upv, state.fwd)),
    lr = unit(cross(lamp.d, [0, 1, 0])),
    lu = cross(lr, lamp.d),
    sm = mm(persp(HALF * 2.5, 1, 1.2, 45), view(lamp.p, lr, lu, lamp.d)),
    c = 1 - Math.min(1, state.inky) * 0.97,
    fl = still ? 1 : 1 - 0.05 * Math.max(0, Math.sin(state.t * 13) * Math.sin(state.t * 7.3));
  state.S = {
    box: boxes,
    vp,
    sm,
    inv: inverse(vp),
    cam,
    aim: lamp.d,
    lampC: [12.5, 7.6, 5.5],
    soft: state.L.far ? state.L.far.far[2] : 0,
    lamp: [...lamp.p, lamp.k * c * fl * T(1, 0.72) * (1 + (state.L.far?.blink || 0) * 0.9)],
    half: HALF,
    t: state.t,
    dark: state.dark,
    glow,
    glowC,
    wake,
    shock: [...shock.p, shock.k > 0 ? shock.r : 0],
    shockC: [0.55 * shock.k ** 1.2 * 3, 1.0 * shock.k ** 1.2 * 3, 1.25 * shock.k ** 1.2 * 3],
    near: 0.25,
    far: 60,
    ink: state.inky,
    inkP: state.inkP,
  };
  const tan = Math.tan(FOV / 2),
    beam = Math.tan(HALF * 1.25);
  eyes.solid = {
    key: 'eye',
    at: cam,
    right: state.right,
    up: state.upv,
    fwd: state.fwd,
    wide: (tan * vw) / vh,
    high: tan,
    dots: W.h / 2 / tan,
  };
  eyes.shade = {
    key: 'lamp',
    at: lamp.p,
    right: lr,
    up: lu,
    fwd: lamp.d,
    wide: beam,
    high: beam,
    dots: W.shadow / 2 / beam,
  };
  W.frame(state.S, draw, { steps: state.steps, seed });
}
