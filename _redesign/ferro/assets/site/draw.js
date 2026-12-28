/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One picture: the liquid’s own height first, then the light on it.
import { state } from './state.js';
import { smooth } from './kit/shape.js';
import { gl, set, full, onto, P, liquid, draw, catTex, spots } from './stage.js';
import { K, cam, at, see, set_, T } from './places.js';
import { m, ptr, mag, pos, drops, bombAt } from './hands.js';
import { show } from './pace.js';

const REACH = [1.72, 1.95, 2.3, 1.55, 1.85, 1.85, 2.5, 1.84];

/* one frame */
const LIGHT = (() => {
    const v = [-0.62, 1, -0.5],
      l = Math.hypot(...v);
    return v.map((a) => a / l);
  })(),
  SX = (() => {
    const l = Math.hypot(LIGHT[2], LIGHT[0]);
    return [LIGHT[2] / l, 0, -LIGHT[0] / l];
  })(),
  SY = [
    LIGHT[1] * SX[2] - LIGHT[2] * SX[1],
    LIGHT[2] * SX[0] - LIGHT[0] * SX[2],
    LIGHT[0] * SX[1] - LIGHT[1] * SX[0],
  ],
  halton = (i, b) => {
    let f = 1,
      r = 0;
    while (i) {
      f /= b;
      r += f * (i % b);
      i = Math.floor(i / b);
    }
    return r;
  };
let turn = 0;
function liquidPass(dt) {
  // the part of the sheet that holds liquid
  const C = cam,
    a = at(C, -1.02, state.tall ? 0.9 : 0.9),
    b = at(C, 1.02, state.tall ? 0.9 : 0.9),
    near = at(C, 0, -1.02),
    z0 = a[2] - 0.2,
    z1 = Math.min(near[2], z0 + (state.tall ? 16 : 9)),
    hx = Math.min(state.tall ? 4.4 : 7, Math.max(-a[0], b[0])),
    bx = [-hx, z0, 1 / (2 * hx), 1 / (z1 - z0)];
  if (
    !state.box.k ||
    Math.abs(state.box[0] - bx[0]) > 0.12 ||
    Math.abs(state.box[1] - bx[1]) > 0.12 ||
    state.fresh
  ) {
    state.box = Object.assign([bx[0] - 0.1, bx[1] - 0.1, 1 / (2 * hx + 0.2), 1 / (z1 - z0 + 0.2)], { k: 1 });
    state.fresh = state.fresh || 2;
  }
  const cell = 1 / state.box[2] / T.skin.w;
  onto(T.splat);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  set(P.splat, { uBox: state.box });
  draw(liquid.data, liquid.count);
  gl.disable(gl.BLEND);
  onto(T.skin);
  set(P.skin, { tA: T.splat, uPx: [1 / T.splat.w, 1 / T.splat.h], uCell: cell });
  full();
  T.skin.mips();
  onto(T.m0);
  set(P.tall, { tA: T.skin, uHow: 0 });
  full();
  onto(T.m1);
  set(P.tall, { tA: T.m0, uHow: 1 });
  full();
  onto(T.m2);
  set(P.tall, { tA: T.m1, uHow: 2 });
  full();
  onto(T.stain);
  if (state.fresh) {
    gl.clear(gl.COLOR_BUFFER_BIT);
  }
  const k = Math.exp(-dt / 2.6);
  gl.enable(gl.BLEND);
  gl.blendColor(k, k, k, k);
  gl.blendFunc(gl.ONE, gl.CONSTANT_COLOR);
  set(P.stain, { tA: T.skin, uAmt: 1 - k });
  full();
  gl.disable(gl.BLEND);
  return cell;
}
// Botch and Fetch, out of the sheet while the bomb is near; they look at the magnet, and jump up when it goes off
function company(C, jit) {
  const up = bombAt < 0 ? 0 : smooth(0.62, 0.22, Math.abs(state.u - bombAt)),
    Q = up > 0 && set_[bombAt].p.crew;
  if (!Q) return null;
  const a = at(C, Q[0], Q[1]),
    b = at(C, Q[2], Q[3]),
    high = (Q[4] * K * see(C, a)[2]) / Math.cos(Math.abs(C.pitch)) / 1.2,
    face = (p) => Math.atan2((m.on > 0 ? ptr[0] : C.eye[0]) - p[0], 2.6),
    since = state.t - (state.emblem ? state.struck : state.bang0);
  return {
    uJit: jit,
    uBot: [a[0], 0, a[2], high],
    uDog: [b[0], 0, b[2], high],
    uUp: [up * (2 - up), smooth(0, 0.35, up), smooth(0, 0.15, since) * smooth(2.4, 1.6, since)],
    uFace: [face(a), face(b)],
  };
}
export function render(dt, passes = 1) {
  if (!state.W) return;
  const cell = liquidPass(dt),
    se = pos[3] * 2.3,
    com = {
      uEye: cam.eye,
      uLight: LIGHT,
      uCam: cam.m,
      uLens: [K * state.asp, K],
      uBox: state.box,
      uAt: pos,
      tH: T.skin,
      uT: state.t,
      uPress: state.press,
      uPow: state.glow,
      uPulse: 0,
      uBoom: state.boom,
      uLong: state.long,
      uK: state.shapes[2],
      uFa: state.shapes[0],
      uFb: state.shapes[1],
      uNeck: state.lift,
      uTilt: -cam.pitch * 0.85,
      uFoot: [pos[0], 0, pos[2]],
      uYaw: [Math.sin(state.t * 0.4) * 0.22, 0],
      uMag: mag,
      uB: drops.flatMap((d) => [
        ...d.p,
        d.R *
          (state.shapes[1] === 5 || state.shapes[0] === 5 ? 0 : 1) *
          (state.shapes[0] === 6 ? 0.6 : 1) *
          (1 + state.boom * 2.4),
      ]),
      uCat: state.emblem || catTex,
      uMotion: state.motion || 0,
      uRise: state.emblem ? Math.max(0, 1 - (state.t - state.struck) / 1.15) : 0,
      tSa: spots[0],
      tSb: spots[1],
      uSx: SX,
      uSy: SY,
      uLoose: state.t - state.bang0 < 3.2 ? 1 : 0,
      uReach: state.lift > 0.004 || state.boom > 0 ? 2.75 : 2.3,
      uSkin: Math.max(REACH[state.shapes[0]], REACH[state.shapes[1]]) + (state.boom ? 1 : 0),
      uSe: se,
      uJit: [0, 0],
    };
  onto(T.shade);
  set(P.shade, com, { uNeck: 0 });
  full();
  T.shade.mips();
  for (let i = 0; i < passes; i++) {
    turn = (turn % 64) + 1;
    const jit = [(halton(turn, 2) - 0.5) / state.w, (halton(turn, 3) - 0.5) / state.h];
    onto(T.now);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.ALWAYS);
    set(P.sheet, com, {
      uJit: jit,
      tM: T.m1,
      tN: T.m2,
      tS: T.shade,
      tW: T.stain,
      uTop: liquid.top,
      uCell: cell,
      uSeed: halton(turn, 5),
      uShade: state.tall ? 0.74 : 0.92,
      uPtr: [ptr[0], ptr[1], 0.55 * ptr[2] * (1 + state.press * 0.5), 0],
    });
    full();
    const two = company(cam, jit);
    if (two) {
      // their shadow darkens the sheet that is already there
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.DST_COLOR, gl.ZERO, gl.ZERO, gl.ONE);
      set(P.pair, com, two, { uUnder: 1 });
      full();
      gl.disable(gl.BLEND);
      gl.depthMask(true);
    }
    gl.depthFunc(gl.LESS);
    set(P.drop, com, { uJit: jit });
    full();
    if (two) {
      set(P.pair, com, two, { uUnder: 0 });
      full();
    }
    gl.disable(gl.DEPTH_TEST);
    const [a, b] = turn & 1 ? [T.a, T.b] : [T.b, T.a];
    onto(b);
    set(P.mixin, com, {
      tNew: T.now,
      tOld: a,
      uMix: state.fresh ? 1 : passes > 1 ? 1 / (i + 1) : 0.16,
      uHold: passes > 1 ? 1 : 0,
      uEye0: cam.eye0,
      uCam0: cam.m0,
    });
    full();
    T.last = b;
    T.keep = 1;
    state.fresh = 0;
  }
  show(T.last);
}
