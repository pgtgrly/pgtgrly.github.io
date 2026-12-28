/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One picture of the wall, or only the patches with something alive in them.
import { state } from './state.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { pin, still, inner, sum } from './onelitre.js';
import {
  G,
  gl,
  set,
  full,
  onto,
  P,
  rain,
  tC,
  table,
  led,
  W,
  H,
  A,
  tall,
  tops,
  places,
  res,
  build,
  bake,
} from './stage.js';
import { stop, since, tilt, lamp, day, name, near, ask, view } from './step.js';
import { beat, bird } from './scene.js';

export const pass = () => {
  if (still || pin || document.hidden) return;
  const n = name(stop),
    L = led.things.filter((o) => o?.place === stop && o.seen);
  if (n === 'job' && since > 7 && beat('tide', 7)) {
    state.turn++;
    const c = L.find((o) => o.tide),
      low = state.turn % 2;
    led.aims((o) =>
      o.place !== stop
        ? null
        : o === c
          ? o.want.map((v) => v * (low ? 1.65 : 1))
          : o.want.map((v) => v * (low ? 0.7 : 1)),
    );
    return;
  }
  if (state.quiet < 8 || since < 8) return;
  if (n === 'town' && state.phase === 1 && beat('town', 6)) {
    state.turn++;
    if (state.turn % 3 === 0) return ask();
    const c = L.filter((o) => !o.letter && sum(o.own) > 40 && !led.total(o));
    if (c.length) led.fill(c[Math.floor(led.R() * c.length)], near);
  }
  if (n === 'talks' && beat('talks', 9)) {
    const c = L.filter((o) => o.letter),
      a = c.map((o) => o.aim.slice());
    c.forEach((o, i) => (o.aim = a[(i + a.length - 1) % a.length]));
  }
  if (n === 'end' && state.drained && beat('end', 11)) {
    state.phase = state.phase === 2 ? 1 : 2;
    ask();
  }
};

/* what goes into the picture about each thing: how high it stands, what is in it */
const fill = () => {
  const a = table.a,
    TW = table.w;
  for (let c = 1; c < led.things.length; c++) {
    const o = led.things[c];
    if (!o.seen) {
      a[c * 4] = 1e3;
      continue;
    }
    const s = sum(o.a),
      f = s > 0.5 ? o.a.map((v) => v / s) : o.last || [1, 0, 0],
      cap = o.cap || 1;
    if (s > 1) o.last = f;
    const b = c * 4,
      r1 = TW * 4 + b,
      r2 = TW * 8 + b,
      r3 = TW * 12 + b,
      y0 = o.y0,
      run = o.run ? 1 : 0,
      lv = run ? (o.top + o.bottom) / 2 : s < 0.5 ? o.bottom + 0.02 : o.at(s / cap);
    a[b] = y0 + lv;
    a[b + 1] = y0 + o.at(o.a[2] / cap);
    a[b + 2] = y0 + o.at((o.a[2] + o.a[0]) / cap);
    a[b + 3] = o.deep ? 1 : 0.62;
    a.set([f[0], f[1], f[2], o.comb ? o.stir : 1], r1);
    a.set([run ? 1e3 : y0 + o.at(o.high), 0.16 * clamp(o.high * 3), o.drip, Math.abs(o.slope || 0) * 3], r2);
    a.set(
      [
        run ? o.x0 - 0.01 + (o.w + 0.02) * clamp(s / cap) : (o.x0 + o.x1) / 2,
        run ? 40 : o.slope || 0,
        o.z || 0,
        o.round || 0.026,
      ],
      r3,
    );
  }
  table.send();
};
// small things that are alive: washing, a tail, the hands of the clock, and a bird
export const alive = (v) => {
  const p = places[0],
    o = { uWash: [0, 0, 0, 0], uDial: [0, 0, 0, 0] };
  if (inner || !p?.dial || v[1] > p.y0 + 0.6) return o;
  const at = (r) => (r ? [r[0], r[1] + p.y0, r[2], r[3]] : [9, 9, 1, 1]),
    d = new Date(),
    m = d.getMinutes() + d.getSeconds() / 60,
    L = p.perch,
    each = 6.5,
    n = Math.floor(state.t / each),
    f = still ? 0 : smooth(0.8, 1, state.t / each - n),
    [a, b] = [L[(n * 2) % L.length], L[((n + 1) * 2) % L.length]],
    k = (state.t * 2.2) % 5,
    hop = still || f ? 0 : k < 1 ? Math.sin(k * 3.1416) : 0,
    x = mix(a[0], b[0], f),
    arc = Math.sin(f * 3.1416);
  return {
    uWash: still ? [9, 9, 1, 1] : at(p.wash),
    uTail: still ? [9, 9, 1, 1] : at(p.tail),
    uDial: at(p.dial),
    uHands: [((d.getHours() % 12) + m / 60) * 0.5236, m * 0.10472],
    uHop: [
      x + (f ? 0 : ((Math.floor((state.t * 2.2) / 5) % 2) - 0.5) * p.hop * 2.2),
      p.y0 + mix(a[1], b[1], f) - p.hop * (0.72 + hop * 0.8) - arc * 0.07,
      (f ? Math.sign(b[0] - a[0]) : Math.floor(state.t / 2.3) % 2 ? 1 : -1) *
        p.hop *
        (1 + 0.25 * arc * Math.sin(state.t * 30)),
      mix(a[2], b[2], f) + arc * 0.02,
    ],
  };
};
const SUN = (() => {
  const v = [-0.6, -0.5, 0.5],
    l = Math.hypot(...v);
  return v.map((a) => a / l);
})();
// which stretches of wall are in the window
export const both = (v) => {
  let i = 0;
  while (i < tops.length - 1 && v[1] >= tops[i + 1]) i++;
  build(i);
  let j = Math.min(tops.length - 1, i + 1);
  if (v[1] + v[3] <= tops[j] || j === i) j = i;
  else build(j);
  return [i, j];
};
export const DROPS = 1,
  SHAPE = 2,
  SMALL = 4,
  SHADOW = 8,
  SUNLIT = 16,
  HAZE = 32,
  FINAL = 64,
  SHOW = 128;
// one picture, or some of the steps towards it, or only some patches of it
export function render(part = 255, spots) {
  if (!W) return;
  const v = view(),
    S = state.cold ? state.cold.t : state.t,
    lean = state.cold ? state.cold.tilt : tilt;
  if (!state.grain) {
    state.grain = G.target(512, 512, { mip: true, wrap: true });
    onto(state.grain);
    set(P.grain);
    full();
    state.grain.mips();
  }
  const [i, j] = both(v);
  if (state.tex === 'tex')
    places.forEach((p, n) => {
      if (n === i || n === j) p.tex ||= bake(p, res);
      else if (p?.tex && Math.abs(n - i) > 2) {
        p.tex.drop();
        p.tex = null;
      }
    });
  const R = (p) => [0, p.y0, A, p.H],
    com = {
      uView: v,
      uPx: [1 / state.w, 1 / state.h],
      uT: state.cold && part < 128 ? S : state.t,
      uPxU: v[2] / state.w,
      uRa: R(places[i]),
      uRb: R(places[j]),
    };
  const paint = (T, flip) => {
    if (!spots) return full();
    gl.enable(gl.SCISSOR_TEST);
    for (const [x0, y0, x1, y1] of spots) {
      const a = Math.floor(((x0 - v[0]) / v[2]) * T.w),
        b = Math.ceil(((x1 - v[0]) / v[2]) * T.w),
        c = Math.floor(((y0 - v[1]) / v[3]) * T.h),
        d = Math.ceil(((y1 - v[1]) / v[3]) * T.h);
      gl.scissor(a, flip ? T.h - d : c, Math.max(0, b - a), Math.max(0, d - c));
      full();
    }
    gl.disable(gl.SCISSOR_TEST);
  };
  if (part & DROPS) {
    fill();
    onto(state.T.rain);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (led.shown) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      set(P.drop, com, { uR: tall ? 0.0112 : 0.0132 });
      rain(led.data, led.shown);
      gl.disable(gl.BLEND);
    }
  }
  if (part & SHAPE) {
    onto(state.T.surf);
    set(P.surf, com, state.cold && part < 128 ? state.cold.live : alive(v), {
      tPrint: places[i].print || places[j].print || tC,
      uPrint: places[i].plate || places[j].plate || [0, 0, 0, 0],
      tA: places[i][state.tex],
      tB: places[j][state.tex],
      tT: table,
      tD: state.T.rain,
      uTilt:
        state.shake > 0.01
          ? [
              lean[0] + Math.sin(state.t * 61) * state.shake * 0.35,
              lean[1] + Math.cos(state.t * 53) * state.shake * 0.35,
            ]
          : lean,
    });
    paint(state.T.surf);
  }
  if (part & SMALL) {
    state.T.surf.mips(0);
    state.T.surf.mips(1);
  }
  if (part & SHADOW) {
    onto(state.T.shade);
    set(P.shade, com, {
      uT: S,
      tS: state.T.surf.T[0],
      uSun: SUN,
      uWin: tall ? 0.62 : 1,
      uBird: state.cold ? [0, 0, 0, 0] : bird(v),
      uGo: [(tall ? 0.33 : 0.1) + S * 0.0012 - lean[0] * 0.3, -v[1] + 0.06],
    });
    paint(state.T.shade);
  }
  if (part & SUNLIT) {
    onto(state.T.lit);
    set(P.light, com, {
      tS: state.T.surf.T[0],
      tF: state.T.surf.T[1],
      tH: state.T.shade,
      tN: state.grain,
      tC,
      uSun: SUN,
      uLamp: lamp,
      uDay: day,
    });
    paint(state.T.lit);
  }
  if (part & HAZE) {
    onto(state.T.b1);
    set(P.blur, { tA: state.T.lit, uD: [2.4 / state.T.b1.w, 0], uCut: 1.25 });
    full();
    onto(state.T.b2);
    set(P.blur, { tA: state.T.b1, uD: [0, 2.4 / state.T.b1.h], uCut: 0 });
    full();
  }
  if (part & FINAL) {
    onto(state.T.done || null, W, H);
    set(P.finish, { tA: state.T.lit, tB: state.T.b2, uPx: [1 / state.w, 1 / state.h], uT: still ? 0 : S });
    paint({ w: W, h: H }, true);
  }
  if (part & SHOW) {
    state.scroll0 = v[1];
    if (state.T.done) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, state.T.done.b);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
      gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    }
  }
}
