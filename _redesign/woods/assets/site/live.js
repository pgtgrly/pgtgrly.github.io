/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything that moves in it: what grows, crawls and flies, and the studio’s own two.
import { state } from './state.js';
import { clamp, mix, smooth, TAU } from './kit/shape.js';
import { M4, norm } from './see.js';
import { before, after, tiles, speller } from './speller.js';
import { COLS } from './stuff.js';
import { apps } from './apps.js';
import { high, EYE } from './plant.js';
import { $, root, band, Q, pin, calm, stops } from './woods.js';
import { gl, asp, tall, phone, L, V, P } from './stage.js';
import { light } from './plates.js';
import { cam, ray, G, put, turnq, mulq, caps, dA, dB, dva, db, dot, glyphs } from './things.js';
import { S, scatter, PF, tileAt, spike } from './mood.js';
import { NONE } from './draw.js';

export function alive(O, eve, p, sc, v) {
  for (const k in G) G[k].count = 0;
  state.nd = 0;
  const i = Math.round(S.u),
    T = S.T,
    li = light(eve),
    sun = v.sun[eve > 0.5 ? 1 : 0],
    w = eve > 0.5 ? li.wB[0] : li.wA[0],
    VP = M4.mul(M4.lens(cam.ty, asp, 0.06, 60, 0, 0), M4.view(cam.R, cam.U, cam.F, EYE));
  if (i === 0 || i === 6)
    for (const c of caps) {
      const k =
        i === 6 || calm || (pin != null && !Q.has('grow'))
          ? 1
          : smooth(0, 1, clamp((S.clock - c.at) / 3.6, 0, 1));
      if (k <= 0.01) continue;
      put(
        G.shrooms,
        c.p[0],
        c.p[1] + c.up * 0.6 - 0.02 * (1 - k),
        c.p[2],
        c.s * (0.25 + 0.75 * k) * O.vis,
        c.q,
        c.seed,
      );
    }
  // leaves coming down, and one that has it the wrong way round
  if (i !== 4) {
    const n = 9,
      tr = O.trail > 0.15 ? 5 : 0;
    for (let q = 0; q < n; q++) {
      const back = i === 6 && q === 0;
      if (back && S.up?.gone > 9) continue;
      const r = (h) => {
          const x = Math.sin(q * 127.1 + h * 311.7 + v.id * 74.7) * 43758.5453;
          return x - Math.floor(x);
        },
        life = 9 + 5 * r(1);
      for (let k = tr; k >= 0; k--) {
        const tm = T - k * 0.16,
          z = (((tm / life + r(2)) % 1) + 1) % 1,
          dist = back ? 2.1 : 1.5 + 1.8 * r(3),
          side = back ? 0.42 * cam.tx * dist : (r(4) - 0.5) * 1.5 * cam.tx * dist,
          F = v.fr.F,
          Rr = v.fr.R,
          bx = (F[0] / Math.hypot(F[0], F[2])) * dist + Rr[0] * side,
          bz = (F[2] / Math.hypot(F[0], F[2])) * dist + Rr[2] * side,
          h0 = high(bx, bz);
        let grow_ = 1,
          y = h0 + (1 - z) * 2.2,
          sway = Math.sin(tm * 1.5 + q * 2) * 0.16;
        if (back) {
          const f_ = (tm / 11) % 1,
            top = EYE[1] + 2.1 * Math.tan(V[0].pitch + V[0].fov * 0.5) - 0.16;
          y = mix(h0 + 0.1, top, f_);
          grow_ = S.up?.gone ? 1 : smooth(0, 0.07, f_) * (1 - smooth(0.93, 1, f_));
          if (S.up?.gone) y = Math.max(h0 + 0.02, S.up.y - 0.32 * Math.max(0, S.up.gone - k * 0.16));
          S.upAt = k ? S.upAt : [bx + sway * Rr[0], y, bz + sway * Rr[2]];
        }
        const al = k ? 0.34 * O.trail * (1 - k / (tr + 1)) : O.vis;
        if (al < 0.02) continue;
        put(
          G.leaves,
          bx + sway * Rr[0],
          y,
          bz + sway * Rr[2],
          back ? 0.088 * grow_ : 0.062 + 0.02 * r(5),
          mulq(
            turnq([r(6) - 0.5, r(7) - 0.5, r(8) - 0.5], tm * (0.8 + r(9)) + q),
            turnq([1, 0, 0], 0.6 * Math.sin(tm * 1.5 + q)),
          ),
          3 + q * 1.7,
          0,
          1,
          0.2,
        );
        G.leaves.alpha ||= [];
        G.leaves.alpha[G.leaves.count - 1] = al;
      }
    }
  }
  // dust in the light
  if (i !== 4)
    for (let q = 0; q < (phone ? 60 : 110); q++) {
      const r = (h) => {
          const x = Math.sin(q * 91.7 + h * 47.3 + v.id * 13.1) * 43758.5453;
          return x - Math.floor(x);
        },
        d = 0.8 + 2.6 * r(1),
        nx = (r(2) * 2 - 1) * 1.05 + 0.05 * Math.sin(T * 0.1 + q),
        ny = ((((r(3) + T * 0.006 * (r(4) - 0.3)) % 1) + 1) % 1) * 2 - 1,
        D = ray(nx, ny);
      dot(
        EYE[0] + D[0] * d,
        EYE[1] + D[1] * d,
        EYE[2] + D[2] * d,
        0.0026 * (1 + r(6)),
        1.1,
        0.85,
        0.55,
        (0.06 + 0.22 * (0.5 + 0.5 * Math.sin(T * (0.4 + r(5)) + q))) * w * 0.7 * O.vis,
      );
    }
  if (i === 2) studio(T, O);
  const lit = {
    tD: 7,
    tG1: 1,
    uSun: norm(sun.dir),
    uSunC: sun.col.map((c) => c * w * 0.95),
    uSkyC: li.tint.map((c) => c * 0.62),
    uEyeP: EYE,
    uRes: [sc.w, sc.h],
    uVP: VP,
    uN: 0,
    uPoolL: sun.pool,
    uBias: 0.02,
    uA: 1,
    uEm: NONE,
    uGl: 12,
    uEyes: v.eyes,
  };
  L.bind(1, L.gobo);
  L.bind(7, p.D);
  L.bind(12, glyphs);
  gl.enable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  for (const [g, pr] of [
    [G.shrooms, P.solid],
    [G.tiles, P.solid],
    [G.puff, P.solid],
    [G.pod, P.solid],
  ]) {
    if (!g.count) continue;
    gl.bindBuffer(gl.ARRAY_BUFFER, g.ib);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, g.d, 0, g.count * 12);
    L.use(pr);
    L.set(pr, lit);
    gl.bindVertexArray(g.va);
    gl.drawElementsInstanced(gl.TRIANGLES, g.m.n, g.m.type, 0, g.count);
  }
  if (G.leaves.count) {
    const g = G.leaves;
    gl.bindBuffer(gl.ARRAY_BUFFER, g.ib);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, g.d, 0, g.count * 12);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    L.use(P.leaf);
    gl.bindVertexArray(g.va);
    const al = g.alpha;
    let s = 0;
    while (s < g.count) {
      let e = s;
      while (e < g.count && al[e] === al[s]) e++;
      for (let q = 0; q < 3; q++) gl.vertexAttribPointer(4 + q, 4, gl.FLOAT, false, 48, q * 16 + s * 48);
      L.set(P.leaf, { ...lit, uA: al[s] });
      gl.depthMask(al[s] === 1);
      gl.drawElementsInstanced(gl.TRIANGLES, g.m.n, g.m.type, 0, e - s);
      s = e;
    }
    gl.depthMask(true);
  }
  if (state.nd) {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    [dA, dB].forEach((a, q) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, db[q]);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, a, 0, state.nd * 4);
    });
    L.use(P.dots);
    L.set(P.dots, { uVP: VP, uRes: [sc.w, sc.h], uEyeP: EYE, tD: 7 });
    gl.bindVertexArray(dva);
    gl.drawArrays(gl.POINTS, 0, state.nd);
    gl.depthMask(true);
  }
  gl.bindVertexArray(null);
  gl.disable(gl.BLEND);
}
const poses = { orbit: 1, attract: 2, pour: 3 };
const steady = [0, 0, 0, 1];
function studio(T, O) {
  const app = apps.app;
  if (!app) return;
  const game = app === speller && tiles.length > 0;
  const look = poses[app.motion] ?? 0;
  const wind = calm ? 0 : S.drift;
  const turn = wind * Math.sin(wind * Math.PI);
  const r = game ? 1 : 1.18;
  const swing = (1 - 0.1 * turn + 0.014 * Math.sin(T * 1.7) * O.swell) * r;
  put(
    game ? G.puff : G.pod,
    PF.at[0],
    PF.at[1] + (r - 1) * PF.r,
    PF.at[2],
    swing * O.vis,
    steady,
    T,
    0,
    COLS + apps.at,
    look,
  );
  if (!game) {
    // Bioluminescent spores follow the wind, spiral, or rain down into the cap.
    const { R, U, F } = V[2].fr;
    const tone = look === 2 ? [1.5, 0.45, 0.18] : look === 1 ? [0.45, 1.38, 1.6] : [0.68, 1.45, 0.29];
    for (let k = 0; k < 108; k++) {
      const s = scatter[k],
        q = (s.m + T * (0.15 + 0.08 * s.k)) % 1;
      const a = s.j * TAU + q * (look === 1 ? TAU : 1.1) + wind * 1.2;
      const h = PF.r * (r + 0.21 + s.k * 0.35 + wind * 0.9);
      let x = Math.cos(a) * h,
        y = Math.sin(a) * h;
      if (look === 2) {
        x = (s.j < 0.5 ? -1 : 1) * h * (1.76 - q * 0.76);
        y = (s.k - 0.5) * h * 1.7;
      }
      if (look === 3) {
        x = (s.j - 0.5) * h * 2.2;
        y = h * (1.88 - q * 1.45);
      }
      const z = 0.055 * s.d[2],
        g = Math.sin(q * Math.PI);
      dot(
        PF.at[0] + R[0] * x + U[0] * y + F[0] * z,
        PF.at[1] + R[1] * x + U[1] * y + F[1] * z,
        PF.at[2] + R[2] * x + U[2] * y + F[2] * z,
        (0.004 + 0.007 * s.k) * O.vis,
        ...tone,
        0.8 * g,
      );
    }
    return;
  }
  const b = S.bang,
    t = b?.t ?? 99,
    tip = PF.tip,
    fl = 0.8 + 0.2 * Math.sin(T * 5) * Math.sin(T * 3.1);
  for (let k = 0; k < 14; k++) {
    const a = k * 2.4 + Math.floor(T * 3) * 0.9,
      q = (T * 1.3 + k * 0.37) % 1,
      l = 0.045 * q;
    dot(
      tip[0] + Math.cos(a) * l * V[2].fr.R[0],
      tip[1] + Math.sin(a) * l + 0.012 * q,
      tip[2] + Math.cos(a) * l * V[2].fr.R[2],
      0.007 * (1.2 - q),
      3.2,
      1.7,
      0.5,
      (1 - q) * fl,
    );
  }
  dot(...tip, 0.075, 1.5, 0.62, 0.15, 0.55 * fl);
  dot(...tip, 0.022, 4, 2.6, 1.2, fl);
  // a quiet puff now and then
  if (!b && !calm)
    for (let k = 0; k < 90; k++) {
      const s = scatter[k],
        q = (T * 0.07 + s.m) % 1,
        y = q * 0.34;
      dot(
        PF.at[0] + s.d[0] * 0.05 * (1 + q * 3) + 0.03 * Math.sin(T * 0.6 + k),
        PF.at[1] + PF.r * 0.95 + y,
        PF.at[2] + s.d[2] * 0.05 * (1 + q * 3),
        0.006,
        0.55,
        0.4,
        0.22,
        0.2 * (1 - q) * smooth(0, 0.1, q),
      );
    }
  const F = V[2].fr;
  if (b) {
    const c = [0, 1, 2].map(
        (i) => PF.at[i] + F.F[i] * 0.03 + F.U[i] * (tall ? 0.17 : 0.185) + F.R[i] * (tall ? 0.02 : 0.045),
      ),
      out = 1 - Math.exp(-t * 3.0),
      fall = smooth(2.7, 5.0, t);
    for (const s of scatter) {
      const a = Math.atan2(s.d[1], s.d[0]),
        ring = s.k < 0.54 ? 1 : s.k < 0.86 ? 0.6 : 0.6 * s.j,
        r =
          spike(a + 0.2 + (ring < 1 ? 0.35 : 0), 0) *
          (tall ? 0.25 : 0.285) *
          ring *
          (0.982 + 0.036 * s.m) *
          out *
          (1 + 0.035 * Math.sin(t * 1.6 + s.t)),
        dx = Math.cos(a),
        dy = Math.sin(a),
        dz = s.d[2] * 0.03,
        P0 = [0, 1, 2].map((i) => c[i] + (F.R[i] * dx + F.U[i] * dy) * r + F.F[i] * dz * r);
      const q = Math.floor(s.t),
        k = tileAt[q],
        e = smooth(s.m * 0.35, 0.65 + s.m * 0.35, fall) * (q >= before.length ? smooth(4.6, 6.4, t) : 1),
        g = [k.p[0] + (s.k - 0.5) * k.s, k.p[1] + 0.01, k.p[2] + (s.j - 0.5) * k.s],
        hang = Math.sin(Math.PI * e) * 0.05;
      const X = P0.map(
        (v, i) =>
          mix(v, g[i], e) +
          (i === 1 ? hang : 0) +
          (0.003 + 0.02 * smooth(2.2, 3.4, t)) * Math.sin(T * 0.9 + s.m * 40 + i * 2) * (1 - e),
      );
      const done = smooth(q > 2 ? 6.0 : 4.9, q > 2 ? 7.0 : 6.0, t);
      if (done >= 1) continue;
      const y = q === 1;
      const hot = s.k < 0.5;
      dot(
        ...X,
        0.0085 + 0.004 * s.j,
        mix(hot ? 1.5 : 1.3, y ? 1.0 : 1, e),
        mix(hot ? 1.15 : 0.95, y ? 0.55 : 1, e),
        mix(hot ? 0.62 : 0.3, y ? 0.08 : 0.95, e),
        0.85 * (1 - done) * smooth(0, 0.25, t),
      );
    }
    if (t > 7.2) S.spelt = after.length;
    const soft = smooth(0, 0.5, t) * (1 - smooth(2.6, 4.4, t));
    if (soft > 0.01)
      for (let k = 0; k < 420; k++) {
        const s = scatter[k + 900],
          a = s.k * TAU,
          f = k < 290,
          r =
            spike(a + 0.2, 0) *
            (tall ? 0.25 : 0.285) *
            Math.sqrt(s.j) *
            (f ? 0.92 : 0.54) *
            out *
            (1 + 0.03 * Math.sin(t * 1.4 + s.t));
        dot(
          ...[0, 1, 2].map(
            (i) => c[i] + (F.R[i] * Math.cos(a) + F.U[i] * Math.sin(a)) * r + F.F[i] * (f ? 0.02 : 0.0),
          ),
          (f ? 0.062 : 0.055) * (1.15 - 0.75 * s.j) * (0.8 + 0.5 * s.m),
          f ? 1.05 : 1.3,
          f ? 0.26 : 0.78,
          f ? 0.025 : 0.06,
          (f ? 0.42 : 0.4) * soft,
        );
      }
  }
  for (let q = 0; q < tiles.length; q++) {
    const k = tileAt[q];
    let s;
    if (b) {
      const old = q < b.from ? 1 - smooth(0.05, 0.45, t) : 0,
        neu = tiles[q].late ? smooth(6.0, 6.9, t) : smooth(4.7, 5.6, t);
      s = Math.max(old, neu);
    } else s = q < S.spelt ? 1 : 0;
    if (s < 0.02) continue;
    const br = 1 + 0.03 * O.swell * Math.sin(T * 0.95 + q * 0.6);
    put(
      G.tiles,
      k.p[0],
      k.p[1] + 0.004 * Math.sin(T * 0.95 + q) * O.swell,
      k.p[2],
      k.s * s * br * O.vis,
      k.q,
      0.5,
      0,
      q,
      q === 1 ? 1 : 0,
    );
  }
}

/* the words */
export const at5 = $('.stones') ? [...document.querySelectorAll('.stones li')] : [];
export function words_() {
  if (band != null) return;
  const u = S.u;
  for (const s of stops) {
    const d = Math.abs(u - s.dataset.stop),
      o = 1 - smooth(0.12, 0.3, d);
    s.style.opacity = o.toFixed(3);
    s.classList.toggle('on', o > 0.5);
  }
  const i = Math.round(u);
  if (root.dataset.at !== String(i)) root.dataset.at = i;
}
