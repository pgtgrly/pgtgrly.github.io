/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One picture of the wood.
import { clamp, mix, smooth, TAU } from './kit/shape.js';
import { norm, cross } from './see.js';
import { high, EYE, logAt } from './plant.js';
import { band, pin, still, calm, EVE, turnOf } from './woods.js';
import { gl, asp, tall, L, V, W, H, P } from './stage.js';
import { slot, faces, based, photo, dirty, develop, net } from './plates.js';
import { cam, aim, ray, ground } from './things.js';
import { S, PF, level } from './mood.js';
import { alive, words_ } from './live.js';

/* drawing */
const scene = (() => {
  const mk = (w, h) => {
    const t = L.tex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT),
      z = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, z);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
    const f = L.fbo([t]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return {
      t,
      f,
      z,
      w,
      h,
      drop() {
        gl.deleteTexture(t);
        gl.deleteFramebuffer(f);
        gl.deleteRenderbuffer(z);
      },
    };
  };
  return { mk, now: mk(W, H) };
})();
export let scale = 1;
export const rescale = (k) => {
  scale = k;
  scene.now.drop();
  scene.now = scene.mk(Math.round(W * k), Math.round(H * k));
};
const pickPhoto = (id, not) =>
  photo.find((p) => p.of === id) || photo.find((p) => p !== not && p.of !== not?.of) || photo[0];
export const NONE = [0, 0, 0],
  EX = [3.0, 2.7, 2.4, 2.6, 2.6, 2.5, 3.1];
export function draw() {
  const { a, b, t } = turnOf(S.u),
    va = V[a % 6],
    vb = V[b % 6],
    ka = slot(va),
    kb = slot(vb),
    eve = mix(EVE[a], EVE[b], t);
  const at = t < 0.5 ? ka : kb,
    other = t < 0.5 ? kb : ka,
    main = at.v;
  const span = b === 6 ? vb.yaw - TAU : vb.yaw,
    bump = 4 * t * (1 - t);
  aim(mix(va.yaw, span, t), mix(va.pitch, vb.pitch, t), mix(va.fov, vb.fov, t) + bump * 0.1);
  S.main = main;
  const pa = at.plate?.k ? pickPhoto(main.id, null) : null,
    dev = (s, p) => {
      if (p.of !== s.v.id || Math.abs(p.eve - eve) > 0.002 || dirty.has(s.v.id)) {
        develop(s, eve, p);
        L.bind(15, p.t);
        gl.generateMipmap(gl.TEXTURE_2D);
        p.of = s.v.id;
        p.eve = eve;
        dirty.delete(s.v.id);
      }
    };
  if (pa) dev(at, pa);
  const pb = t > 0 && t < 1 && other.plate?.k ? photo.find((p) => p !== pa) : null;
  if (pb) dev(other, pb);
  at.used = other.used = performance.now();
  const slide = [
    clamp(((cam.yaw - (S.yaw0 ?? cam.yaw)) / cam.tx) * 1.1, -0.4, 0.4),
    clamp(((cam.pitch - (S.pitch0 ?? cam.pitch)) / cam.ty) * 1.1, -0.4, 0.4),
  ];
  S.yaw0 = cam.yaw;
  S.pitch0 = cam.pitch;
  if (pin != null || calm) slide[0] = slide[1] = 0;
  slide[0] += bump * 0.1 * (slide[0] < 0 ? -1 : 1);
  const O = level(),
    sc = scene.now,
    C = cam,
    one = t === 0 || t === 1,
    p = at.plate,
    sh = shade(t, a, b);
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, sc.f);
  gl.viewport(0, 0, sc.w, sc.h);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const T = Math.tan(main.fov / 2),
    o = pb ? other.v : main,
    T2 = Math.tan(o.fov / 2),
    seenA = pin != null || calm ? 1 : smooth(0, 1, at.fade || 0),
    seenB = pin != null || calm ? 1 : smooth(0, 1, other.fade || 0),
    wa = pa ? (1 - smooth(0.6, 1, t < 0.5 ? t : 1 - t)) * seenA : 0,
    wb = pb ? seenB * smooth(0, 0.45, t < 0.5 ? t : 1 - t) : 0,
    X = C.R.map((v) => v * C.tx),
    Y = C.U.map((v) => v * C.ty),
    mid = MID[main.id],
    hand = S.hand ? [S.hand.x, S.hand.z, S.hand.r] : NONE,
    lg = logAt();
  {
    [
      pa?.t || photo[0].t,
      pb?.t || photo[1].t,
      p?.G || null,
      p?.N || null,
      p?.D || null,
      p?.E || null,
      net,
    ].forEach((x, i) => L.bind(3 + i, x));
    L.bind(0, L.noise);
    gl.activeTexture(gl.TEXTURE10);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, faces[0]);
    gl.activeTexture(gl.TEXTURE11);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, faces[1]);
    L.use(P.see);
    L.set(P.see, {
      tPh: 3,
      tPh2: 4,
      tG: 5,
      tNo: 6,
      tD: 7,
      tE: 8,
      tNet: 9,
      uN: 0,
      tB0: 10,
      tB1: 11,
      uRay: [...X, ...Y, ...C.F],
      uEye: EYE,
      uF: main.fr.F,
      uR: main.fr.R,
      uU: main.fr.U,
      uTan: [T * asp, T],
      uF2: o.fr.F,
      uR2: o.fr.R,
      uU2: o.fr.U,
      uTan2: [T2 * asp, T2],
      uW: [one ? (pa ? seenA : 0) : Math.min(wa, 0.998), wb],
      uSlide: one ? [0, 0] : slide,
      uMip: Math.max(0, -Math.log2(scale)),
      uT: S.T,
      uEve: eve,
      uBase: based === 6 ? 1 : 0,
      uC: mid.c,
      uCT: mid.t,
      uCB: mid.b,
      uHand: hand,
      uGaze: S.gaze,
      uLook: S.look,
      uEyes: main.eyes,
      uLid: S.lids,
      uCol: O.col,
      uSwell: O.swell,
      uFlow: O.flow,
      uRim: O.rim,
      uFold: O.fold,
      uForm: O.form,
      uTwist: O.twist,
      uHeld: (S.hand?.k || 0) * O.k,
      uHush: S.bang ? smooth(0, 0.7, S.bang.t) * (1 - smooth(3.4, 5.6, S.bang.t)) * O.k : 0,
      uNet: Math.max(O.net, S.hand ? 0.01 : 0),
      uTun: O.tun * (still || calm || pin != null ? 0.9 : smooth(0.5, 9, S.since)),
      uAt: calm ? 0 : S.att * 0.8,
      uWater: main.brook ? O.vis : 0,
      uPop: (S.pop || 0) ** 2 * 0.035,
      uPuff: [...PF.at, PF.r / 0.155],
      uLog: [...lg.at, lg.r],
      uAsp: asp,
      uShade: sh.slice(0, 4),
      uDark: sh[4] * (one ? 1 : 1),
    });
    L.tri();
  }
  if (pa && one && seenA > 0.98) alive(O, eve, p, sc, main);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  gl.viewport(0, 0, W, H);
  L.bind(3, sc.t);
  L.use(P.film);
  L.set(P.film, {
    t: 3,
    ex: mix(EX[a], EX[b], t),
    sd: calm ? 0 : (S.T % 7) * 31,
    open: calm || pin != null ? 1 : smooth(0, 1, S.dev),
    px: [(1 / sc.w) * scale, (1 / sc.h) * scale],
  });
  L.tri();
  words_();
}
// ground in the middle of each view, where patterns start from
const MID = V.map((v) => {
  aim(v.yaw, v.pitch, v.fov);
  const c = ground(ray(0, tall && v.brook ? -0.8 : -0.35)) || [v.fr.F[0] * 2, 0.2, v.fr.F[2] * 2],
    e = 0.1,
    n = norm([
      high(c[0] - e, c[2]) - high(c[0] + e, c[2]),
      2 * e,
      high(c[0], c[2] - e) - high(c[0], c[2] + e),
    ]),
    t = norm(cross(v.fr.F, n)),
    b = cross(n, t);
  return { c, t, b };
});
// shade falls where there are words
const SHADE =
    band != null
      ? Array(7).fill([0.5, 0.5, 1, 1, 0])
      : tall
        ? [
            [0.5, 0.19, 1.1, 0.3, 0.6],
            [0.5, 0.17, 1.2, 0.34, 0.8],
            [0.5, 0.2, 1.25, 0.44, 0.84],
            [0.5, 0.5, 1, 1, 0],
            [0.5, 0.5, 1, 1, 0],
            [0.5, 0.12, 1.1, 0.24, 0.6],
            [0.5, 0.15, 1.1, 0.27, 0.72],
          ]
        : [
            [0.36, 0.07, 0.46, 0.17, 0.55],
            [0.22, 0.42, 0.46, 0.52, 0.62],
            [0.19, 0.47, 0.5, 0.8, 0.8],
            [0.5, 0.5, 1, 1, 0],
            [0.5, 0.5, 1, 1, 0],
            [0.17, 0.1, 0.3, 0.22, 0.5],
            [0.3, 0.08, 0.44, 0.2, 0.66],
          ],
  shade = (t, a, b) => {
    const k = t < 0.5 ? a : b,
      s = SHADE[k].slice();
    s[4] *= 1 - smooth(0, 0.5, Math.min(t, 1 - t) * 1.6);
    return s;
  };
