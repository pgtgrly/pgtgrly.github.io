/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the sheet is made with: the press, the colours, the ground and the size of it.
import { press, QUAD, SKIN, LIGHT } from './press.js';
import { SOLID_V, SOLID_F, SPR_V, SPR_F, LAND_F, RULE_F } from './plates.js';
import { Stage } from './stage.js';
import { band } from './sound.js';
import { canvas, pin, calm, later, view } from './goldleaf.js';

export const G = press(canvas),
  { gl } = G,
  pS = G.make(SOLID_V, SOLID_F, 'solid'),
  pI = G.make(SPR_V, SPR_F, 'part'),
  pL = G.make(QUAD, LAND_F, 'land'),
  pR = G.make(QUAD, RULE_F, 'rule'),
  pK = G.make(QUAD, SKIN, 'skin'),
  pZ = G.make(QUAD, LIGHT, 'light');
export const S = {
  mute: view === undefined ? 0 : 1,
  u: pin ?? +(view || 0),
  U: pin ?? +(view || 0),
  T: 0,
  dt: 0.05,
  speed: 0,
  calm,
  grow: calm || pin !== null ? 9 : 0.3,
  tilt: [0, 0],
  want: [0, 0],
  flame: null,
  dpr: Math.min(devicePixelRatio || 1, 2),
  q: 1,
  stay: [0, 0, 0, 0, 0, 0],
  show: [1, 0, 0, 0, 0, 0],
  gilt: later.map(() => 0), // how golden each of the later letters is
  read: -1,
  fuse: null,
  boom: null,
  bits: [],
  hoist: 0,
  cam: 0,
  lean: 0,
};
export let buf = null;
export const MAXI = 9000,
  N = 20,
  inst = new Float32Array(MAXI * N),
  stage = new Stage(),
  snd = band();
export const iv = G.vao([
  {
    bytes: MAXI * N * 4,
    usage: gl.DYNAMIC_DRAW,
    stride: N,
    div: 1,
    attrs: [
      [0, 4],
      [1, 4],
      [2, 4],
      [3, 4],
      [4, 4],
    ],
  },
]);
export const buffers = (w, h) => {
  if (buf) {
    for (const t of buf.t) gl.deleteTexture(t);
    for (const t of buf.r) gl.deleteRenderbuffer(t);
    for (const t of buf.f) gl.deleteFramebuffer(t);
  }
  const a = G.tex(w, h, gl.RGBA8, { fil: gl.NEAREST }),
    b = G.tex(w, h, gl.RGBA8, { fil: gl.NEAREST }),
    v = G.tex(w, h, gl.RGBA8, { fil: gl.NEAREST }),
    fa = G.fbo(a),
    fb = G.fbo(b),
    fv = G.fbo(v),
    n = Math.min(S.dpr > 1.5 || w * h > 1700000 ? 2 : 4, gl.getParameter(gl.MAX_SAMPLES)),
    rb = (f) => {
      const r = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, r);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, f, w, h);
      return r;
    },
    r = [rb(gl.RGBA8), rb(gl.RGBA8), rb(gl.DEPTH_COMPONENT24)],
    f = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, r[0]);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.RENDERBUFFER, r[1]);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r[2]);
  gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
  buf = { a, b, v, w, h, F: f, t: [a, b, v], r, f: [f, fa, fb, fv], fs: [fa, fb, fv] };
};
