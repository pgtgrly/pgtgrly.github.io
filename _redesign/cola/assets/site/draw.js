/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One picture of the glass.
import { state } from './state.js';
import { apps } from './apps.js';
import { rows, PICTURES } from './pictures.js';
import { band, root, $, canvas, clamp, smooth, G, turned } from './cola.js';
import {
  gl,
  set,
  full,
  onto,
  P,
  cam,
  fizz,
  beads,
  tN,
  tWord,
  tLime,
  tMark,
  cubes,
  sig,
  tint,
} from './stage.js';
import { word } from './places.js';
import { world, bomb, geyser, drops, hangX, spark } from './bomb.js';
import { crewAt } from './step.js';
import { seen, spray, onIce } from './scene.js';

export const pourX = () => (state.phone ? 0.12 : 0.16),
  tip = () => [state.phone ? 0.3 : 0.22, 0.1],
  strings = Array.from({ length: 9 }, (_, i) => ({
    x: [-0.71, -0.47, -0.12, 0.33, 0.57, 0.79, 0.05, -0.3, 0.92][i],
    y: 0,
    z: [0.02, 0.12, 0.3, 0.02, 0.5, 0.06, 0.02, 0.7, 0.3][i],
    p: 0.13 + 0.07 * (i % 4),
    t: 0,
    r: 0.0026 + 0.0007 * (i % 3),
  }));
// what the froth and the dew are drawn towards
export function aim(p) {
  const { nx, ny, want, wet, hx, hy } = state.flow,
    [x0, y0] = state.flow.box,
    f = p.froth,
    cover = smooth(f, 1.02, 1.5),
    collar = state.phone ? Math.min(1, f) : smooth(f, 0.6, 1),
    risen = state.pour < 2.6 ? 1 : 0;
  if (cover > 0)
    state.holes = $('.talks .say > h2, .talks .say li').map((e) => {
      const b = e.getBoundingClientRect(),
        [a, c] = world(b.left, b.bottom),
        [d, g] = world(b.right, b.top);
      return [(a + d) / 2, (c + g) / 2, (d - a) / 2, (g - c) / 2];
    });

  for (let j = 0, k = 0; j < ny; j++) {
    const y = y0 + j * hy;
    for (let i = 0; i < nx; i++, k++) {
      const x = x0 + i * hx,
        d = y - state.lev;
      let v = 0;
      const lip = 0.03 + 0.05 * collar * x * x + risen * 0.2 + state.spill * 0.1 + (geyser > 0 ? 0.08 : 0);
      if (d > -lip * 0.45 && d < lip)
        v = Math.max(risen, collar, state.spill * 0.9) * (d > 0 ? 1 - (d / lip) ** 2 * 0.7 : 1);
      if (cover > 0) {
        let c = 1;
        const rag =
          (state.phone ? 0.4 : 1) *
          (0.034 * Math.sin(x * 7.3 + y * 3.1 + 0.6) +
            0.03 * Math.sin(y * 11.7 - x * 4.9 + 2.2) +
            0.018 * Math.sin(x * 19 - y * 13));
        for (const [a, b, w, h] of state.holes) {
          const ax = Math.max(0, Math.abs(x - a) - w),
            ay = Math.max(0, Math.abs(y - b) - h),
            e = Math.hypot(ax, ay) + rag;
          c = Math.min(c, clamp((e - 0.035) * 9));
        }
        const m = 0.5 + 0.5 * Math.sin(x * 5.1 + 1.3) * Math.sin(y * 6.3 + 0.4 + x * 2);
        c *= 0.62 + 0.5 * m;
        v = Math.max(v, c * cover);
      }
      if (p.table > 0 && Math.abs(x) > 0.93) v *= 1 - p.table;
      want[k] = v;
      const ex = Math.abs(x - cam.x) / cam.w,
        ey = Math.abs(y - cam.y) / (cam.w * state.asp);
      wet[k] =
        p.dew *
        (state.U < 1 ? smooth((y - cam.y) / (cam.w * state.asp), -0.72, -0.5) : 1) *
        smooth(Math.max(ex * (state.phone ? 0.95 : 1.03), ey * 0.96) + 0.35 * ex * ey, 0.86, 1.18);
    }
  }
}
// --- one picture
export function render(passes = 1, taken = 0) {
  if (!state.W || !state.now) return;
  const p = state.now,
    sun = [...p.sun, 1],
    base = {
      uCam: [cam.x, cam.y, cam.w, cam.d],
      uAsp: state.asp,
      uSig: sig,
      uSun: sun,
      uLevel: state.lev,
      uTime: state.time,
    },
    iceP = [],
    iceR = [],
    iceQ = [];
  for (const c of cubes) {
    iceP.push(...c.p, c.h);
    iceR.push(...turned(...c.a));
    iceQ.push(c.s, c.milk, c.crack, c.word);
  }
  const [lx, ly, lz, lr, la, lb, lc] = p.lime,
    [tx, ty] = tip(),
    dir = state.phone ? [0.36, 1, -0.14] : [0.14, 1, -0.2],
    dl = Math.hypot(...dir);
  let [A, B] = state.last || [state.T.one, state.T.two];
  const px = cam.w / (state.W / 2) / state.dpr;
  G.over(false);
  for (let i = 0; i < passes; i++) {
    onto(state.T.raw);
    set(P.trace, {
      ...base,
      uFrame: state.frame++,
      uLens: band
        ? 0.04
        : 0.05 -
          0.022 * clamp(1.3 - Math.abs(state.U - 1) * 1.3) -
          0.032 * clamp(1.3 - Math.abs(state.U - 2) * 1.3),
      uRes: [state.T.raw.w, state.T.raw.h],
      uWave: [0.0035, state.ripple[0], state.ripple[1], 0],
      uN: 8,
      uIceP: iceP,
      uIceR: iceR,
      uIceQ: iceQ,
      tN,
      tWord,
      uRows: rows,
      tLime,
      uLimeP: [lx, ly + Math.sin(state.time * 0.6) * 0.008, lz, lr],
      uLimeR: turned(la, lb, lc + Math.sin(state.time * 0.4) * 0.04),
      uStrA: [tx, ty, 0.15, state.phone ? 0.04 : 0.052],
      uStrB: [dir[0] / dl, dir[1] / dl, dir[2] / dl, state.U > 2.6 ? 4 : 0],
      uFlag: p.flag.slice(0, 4),
      uFlagK: p.flag[4],
      uFoamy: smooth(p.froth, 0.1, 1),
      uFilm: state.film,
      uTable: p.table,
      uBase: state.U > 3.2 ? 0.0 : -10,
      uPour: [pourX(), 0.35, state.pour < 2.45 ? 0.055 * smooth(2.45 - state.pour, 0, 0.35) : 0, state.lev],
    });
    full();
    const m = state.fresh ? 1 : passes + taken > 1 ? 1 / (taken + i + 1) : state.blur;
    onto(B);
    set(P.mixin, {
      tNew: state.T.raw.t,
      tOld: A.t,
      uMix: m,
      uHold: passes + taken > 1 ? 1 : 0,
      uShift: [
        (cam.x - seen.x) / seen.w / 2,
        (cam.y - seen.y) / seen.w / state.asp / 2,
        cam.w / seen.w,
        cam.w / seen.w,
      ],
    });
    full();
    Object.assign(seen, { x: cam.x, y: cam.y, w: cam.w });
    state.fresh = false;
    [A, B] = [B, A];
  }
  state.last = [A, B];
  gl.bindTexture(gl.TEXTURE_2D, A.t);
  gl.generateMipmap(gl.TEXTURE_2D);
  const scene = { ...base, uPx: px, tScene: A.t };
  if (!state.tMap) {
    state.tMap = G.tex(state.flow.nx, state.flow.ny, null, { deep: false });
  }
  gl.bindTexture(gl.TEXTURE_2D, state.tMap);
  gl.texSubImage2D(
    gl.TEXTURE_2D,
    0,
    0,
    0,
    state.flow.nx,
    state.flow.ny,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    state.flow.bytes(),
  );
  const deep_ = sig.map((s) => Math.exp(-s));
  onto(state.T.hdr);
  set(P.flat, {
    tA: A.t,
    uDeep: deep_,
    uFoot:
      state.U < 1
        ? [
            band ? 0 : 1 - smooth(state.U, 0.2, 0.7),
            state.phone ? 1.35 : 0.5,
            state.phone ? 0.34 : 0.3,
            state.phone ? 0.01 : 0.66,
          ]
        : [
            (state.phone ? 0.55 : 0.8) * smooth(state.U, 1.5, 1.8) * (1 - smooth(state.U, 2.4, 2.7)),
            state.phone ? 1.35 : 0.6,
            state.phone ? 0.52 : 0.5,
            0.01,
          ],
  });
  full();
  G.over(true);
  if ((!band || word) && state.box[1] - state.box[3] < cam.y + cam.w * state.asp && state.U < 4) {
    set(P.etch, {
      ...scene,
      uBox: state.box,
      uAmt: 0.92,
      uCell: state.phone ? 0.0085 : 0.0125,
      uEmpty: 0,
      tMask: state.tName,
    });
    full();
  }
  if (state.U > 4.3 && !band) {
    const h = 1.34 * state.asp,
      k = state.phone
        ? 0.74 / (state.name.w / 2)
        : Math.min(0.36 / (state.name.w / 2), (0.2 * h) / (state.name.h / 2));
    set(P.etch, {
      ...scene,
      uBox: [
        state.phone ? -0.08 : -0.19,
        state.phone ? 1.14 * state.asp * 1.05 - 0.537 : 0.56 + 0.19 * h,
        (state.name.w / 2 + state.name.pen) * k,
        (state.name.h / 2 + state.name.pen) * k,
      ],
      uAmt: smooth(state.U, 4.4, 4.9),
      uCell: 1,
      uEmpty: 1,
      tMask: state.tName,
    });
    full();
  }
  set(P.bead, { ...scene, uGain: 1.3 });
  beads.draw(fizz.out, fizz.write(0.05, state.lev, onIce));
  const b = bomb,
    showBomb = state.U > 1.15 && state.U < 2.85 && b.s !== 'gone';
  if (showBomb) {
    const deep = Math.max(0, state.lev - b.y),
      veil = sig.map((s) => Math.exp(-s * deep * 1.3));
    if (b.s !== 'fall' && b.s !== 'sink') {
      set(P.cord, {
        ...base,
        uFrom: [b.x + b.a * b.size * 0.5, b.y + b.size * 0.9, hangX(), cam.y + cam.w * state.asp + 0.3],
        uWid: 0.0085,
        uSun: sun,
      });
      full();
    }
    set(P.toy, {
      ...base,
      uAt: [b.x, b.y, b.size, 0],
      uR: turned(
        b.s === 'sink' ? b.t : 0,
        Math.sin(state.time * 0.8) * 0.32 + state.swing * 0.76 + (b.s === 'fall' ? b.t * 3 : 0),
        b.a,
      ),
      uKind: 1,
      uAct: [
        apps.app ? PICTURES + apps.at : -1,
        rows,
        { orbit: 1, attract: 2, pour: 3 }[apps.app?.motion] ?? 0,
        0,
      ],
      tMark: apps.app ? tWord : tMark,
      uVeil: veil,
      uPxT: px / b.size,
    });
    full();
    if (b.s === 'burn') {
      const [sx, sy] = spark();
      set(P.spark, {
        ...base,
        uAt: [sx, sy, 0.07, 0],
        uAct: [state.time * 2.2, 0.8 + 0.4 * Math.sin(state.time * 47), 0, 0],
      });
      full();
    }
  }
  // Botch on one piece of ice, Fetch on the next
  [crewAt(0), crewAt(1)].forEach((at, i) => {
    if (!at) return;
    const glad = state.hop > 0.01;
    set(P.toy, {
      ...base,
      uAt: [at[0], at[1], at[2], 0],
      uR: turned(
        -state.hopV * 0.06,
        state.look[0] * 0.5,
        Math.sin(state.time * 1.3 + i) * 0.03 + at[3] * 0.5,
      ),
      uKind: i ? 2 : 0,
      uAct: [
        i
          ? state.time * (glad ? 1 : 0.35)
          : glad
            ? 0.8 + 0.2 * Math.sin(state.time * 26)
            : 0.75 + 0.18 * Math.sin(state.time * 5),
        clamp(state.blink / 0.05),
        state.look[0],
        state.look[1],
      ],
      tMark,
      uVeil: [1, 1, 1],
      uPxT: px / at[2],
    });
    full();
  });
  set(P.froth, {
    ...scene,
    tMap: state.tMap,
    tN,
    uTop: smooth(p.froth, 1.55, 2),
    uTint: tint,
    uCell: state.phone ? 0.03 : 0.034,
    uDrift: [
      Math.sin(state.time * 0.05) * 0.03,
      state.U > 2.5 && state.U < 3.5 ? state.time * 0.004 : state.lev,
      0,
      0,
    ],
  });
  full();
  if (drops.length) {
    let n = 0;
    const o = spray;
    for (const d of drops) {
      o[n++] = d.x;
      o[n++] = d.y;
      o[n++] = d.z;
      o[n++] = d.r * (d.l !== undefined ? clamp(d.l * 5) : 1);
      o[n++] = Math.abs(d.z) * 0.02;
      o[n++] = 0;
      o[n++] = d.k;
      const s = clamp(Math.abs(d.v) * 0.1, 0, 0.3);
      o[n++] = 1 - s;
    }
    set(P.bead, { ...scene, uGain: 1 });
    beads.draw(o, n / 8);
  }
  if (p.dew > 0.02) {
    set(P.dew, { ...scene, tMap: state.tMap, uCell: state.phone ? 0.034 : 0.04 });
    full();
  }
  G.over(false);
  const soften = (s, a, c, cut) => {
    onto(c);
    set(P.down, { tA: s.t, uD: [1 / a.w, 0], uCut: cut });
    full();
    onto(a);
    set(P.down, { tA: c.t, uD: [0, 1 / a.h], uCut: 0 });
    full();
  };
  soften(state.T.hdr, state.T.b1, state.T.b2, 1.6);
  soften(state.T.b1, state.T.c1, state.T.c2, 0);
  onto(null, canvas.width, canvas.height);
  set(P.finish, {
    tA: state.T.hdr.t,
    tB: state.T.b1.t,
    tC: state.T.c1.t,
    uTime: state.time,
    uDeep: deep_,
    uHead: band
      ? 0
      : 1 - smooth(state.U, 1.57, 1.67) * (1 - smooth(state.U, 2.37, 2.47)) - smooth(state.U, 3.5, 3.6),
    uRes: [canvas.width, canvas.height],
  });
  full();
  root.classList.add('on', 'lit');
}
