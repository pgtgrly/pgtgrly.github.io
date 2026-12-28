/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What they do: one step of time for the lamp, the animals and the letters.
import { state } from './state.js';
import { clamp, mix, smooth, TAU } from './kit/shape.js';
import { write, ink } from './kit/strokes.js';
import { apps } from './apps.js';
import { dots, loops } from './marks.js';
import { game, before, tiles } from './speller.js';
import { FIRST, WHOLE, still, PI, dot, unit, add, sub, spin, qm, ro, alongX, qv } from './abyss.js';
import { FOV, W, gl, vw, vh, hw, R, T, cam, look, swim, mouse, lamp, shock, glow, glowC } from './stage.js';
import { put1, mid } from './cast.js';
import { bubble, bang } from './mine.js';
import { proj, ray, goal } from './draw.js';
import { sound } from './scene.js';

export const letters = () => {
  const c = document.createElement('canvas');
  c.width = 128 * Math.max(1, tiles.length);
  c.height = 128;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = x.strokeStyle = '#fff';
  tiles.forEach(({ letter, i }) => ink(x, write([letter], { height: 1 }), i * 128 + 64, 64, 84, 84, 23));
  const d = x.getImageData(0, 0, c.width, 128).data,
    o = new Uint8Array(c.width * 128);
  for (let i = 0; i < o.length; i++) o[i] = d[i * 4 + 3];
  const tx = gl.createTexture();
  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_2D, tx);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, c.width, 128, 0, gl.RED, gl.UNSIGNED_BYTE, o);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.activeTexture(gl.TEXTURE3);
  W.ink = tx;
};

// ---- what they do ----
export const lit = (p, r = 0) => {
    if (lamp.k < 0.1) return 0;
    const v = sub(p, lamp.p),
      d = Math.hypot(...v),
      a = Math.acos(clamp(dot(v, lamp.d) / d, -1, 1));
    return smooth(HALF + r / d, HALF * 0.55, a) * lamp.k * (1 - state.inky);
  },
  near = (p, r) => {
    const v = sub(p, cam),
      a = dot(v, state.fwd),
      sx = dot(v, state.right) / a,
      sy = dot(v, state.upv) / a,
      k = Math.tan(FOV / 2);
    return mouse.on
      ? Math.exp(-(((sx / k - (mouse.x * vw) / vh) ** 2 + (sy / k - mouse.y) ** 2) * (a / (r * 5.2)) ** 2))
      : 0;
  };
export const HALF = T(0.15, 0.078);
export let deep = 0,
  roll = 0;
const shell = (p) => (shock.r > 0 ? Math.exp(-((Math.hypot(...sub(p, shock.p)) - shock.r) ** 2) * 0.12) : 0);
function stage() {
  let i = 0;
  while (i < state.Y.length - 2 && cam[1] < state.Y[i + 1]) i++;
  return state.Y.length < 2 ? 0 : i + clamp((state.Y[i] - cam[1]) / (state.Y[i] - state.Y[i + 1]));
}
// with nobody at the pointer the lamp looks about by itself, at whatever is worth seeing at this depth
const sights = () => [
  [0, [T(-1.2, 0), state.Y[0] + T(0.9, 1.0), 0]],
  [0.35, [T(-2.7, -0.5), mid(0.46), 3]],
  [0.62, [T(2.4, 0.6), mid(0.6), 0.5]],
  [1, state.L.mine ? add(state.L.mine.o, [T(-0.1, 0.4), T(-1.0, -0.5), 0.6]) : [2, state.Y[1], 0]],
  [1.4, state.L.vamp ? state.L.vamp.p : [0, mid(1.4), 2]],
  [1.68, state.L.squidAt ? add(state.L.squidAt.p, [0, 0.6, 0]) : [0, mid(1.66), 2]],
  [2, [T(1.7, -0.6), state.Y[2] + T(1.8, 2.7), 0]],
  [2.5, state.L.dumbo ? state.L.dumbo.p : [0, mid(2.5), 2]],
  [3, [T(3.6, 0.9), state.Y[3] + T(-1.6, 1.35), -2]],
  [3.55, [0, mid(3.55), 0.8]],
  [4, [T(3.2, 0.5), state.Y[4] + T(-0.6, -1.5), 1.2]],
];
function wander(u) {
  const s = sights();
  let i = 0;
  while (i < s.length - 2 && u > s[i + 1][0]) i++;
  const k = smooth(0.25, 0.75, clamp((u - s[i][0]) / (s[i + 1][0] - s[i][0]))),
    a = s[i][1],
    b = s[i + 1][1],
    w = still ? 0 : 1,
    m = u < 0.3 ? T(3.4, 0.8) : T(0.55, 0.25);
  return [
    mix(a[0], b[0], k) + w * Math.sin(state.t * 0.31) * m,
    mix(a[1], b[1], k) + w * Math.sin(state.t * 0.43 + 1) * m * 0.32,
    mix(a[2], b[2], k),
  ];
}
const glows = [];
export const light = (p, r, c) => {
  const d = Math.abs(p[1] - cam[1]);
  if (d < 8 + r) glows.push([d - r * 2, p, r, c]);
};
export function step(dt, elapsed = dt) {
  state.t += dt;
  const ty = goal();
  state.open += dt * 0.55;
  // swimming: a heavy body follows the pointer sideways, and sinks and rises with the page
  const mx = mouse.on ? mouse.x : 0,
    my = mouse.on ? mouse.y : 0;
  const free = smooth(0.12, 0.5, stage());
  swim[0] += (mx * T(mix(0.3, 1.05, free), 0.16) - swim[0]) * Math.min(1, dt * 0.9);
  swim[1] += (my * 0.28 - swim[1]) * Math.min(1, dt * 0.9);
  deep += (ty - deep) * (state.jump ? 1 : 1 - Math.exp(-7.8 * elapsed));
  state.jump = false;
  cam[0] = swim[0] + (still ? 0 : Math.sin(state.t * 0.23) * T(0.14, 0.05));
  cam[1] = deep + swim[1] + (still ? 0 : Math.sin(state.t * 0.37) * 0.09);
  look[0] += (mx * T(mix(0.012, 0.05, free), 0.012) - look[0]) * Math.min(1, dt * 1.2);
  look[1] += (my * 0.03 - look[1]) * Math.min(1, dt * 1.2);
  state.fall += dt * 0.1 * (state.turn < 9 ? -5 : 1);
  roll = state.turn < 9 ? smooth(0, 9, state.turn) * TAU : 0;
  state.turn += dt;
  // lamp
  lamp.k += ((lamp.on ? 1 : 0) - lamp.k) * Math.min(1, dt * (lamp.on ? 9 : 14));
  state.dark += ((lamp.on ? 0 : 1) - state.dark) * Math.min(1, dt * (lamp.on ? 3 : 0.55));
  state.inky = Math.max(0, state.inky - dt * 0.17);
  const u = stage(),
    aim = mouse.on ? ray(mouse.x, mouse.y, u > 2.8 && u < 3.4 ? 11.5 : 9.4) : wander(u),
    k = state.jumpLamp ? 1 : Math.min(1, dt * (mouse.on ? 9 : 1.6));
  for (let i = 0; i < 3; i++) lamp.aim[i] += (aim[i] - lamp.aim[i]) * k;
  state.jumpLamp = false;
  lamp.p = add(cam, [T(-2.5, 0.7) + mx * T(1.2, 0.3), T(-1.9, -2.1), T(-1.2, -0.7)]);
  lamp.d = unit(sub(lamp.aim, lamp.p));
  if (!state.L.colony) return;
  glows.length = 0;
  if (cam[1] > state.Y[0] - 8) {
    light([T(-3, -0.7), state.Y[0] + T(1.6, 1.9), -0.9], T(1.0, 0.55), [0.02, 0.16, 0.55]);
    light([T(2.9, 0.8), state.Y[0] + T(1.5, 1.9), -0.9], T(1.0, 0.55), [0.01, 0.24, 0.42]);
    light([T(-1.6, 0), state.Y[0] - T(0.9, 0.3), -0.9], T(1.0, 0.55), [0.01, 0.3, 0.22]);
  }
  const D = (o, i, a = 1) => [
    o[0] + Math.sin(state.t * 0.17 + i * 2.1) * 0.45 * a,
    o[1] + Math.sin(state.t * 0.23 + i * 1.3) * 0.32 * a,
    o[2] + Math.cos(state.t * 0.19 + i) * 0.3 * a,
  ];
  state.L.combs?.forEach((c, i) => {
    c.p = D(c.o, i);
    const e = Math.max(near(c.p, c.s * 0.8), shell(c.p));
    c.c[3] += (e - c.c[3]) * Math.min(1, dt * 2);
    put1(state.L.comb, i, {
      ...c,
      q: ro(
        0.15 * Math.sin(state.t * 0.3 + i),
        0.4 * Math.sin(state.t * 0.13 + i * 2),
        c.tilt + 0.15 * Math.sin(state.t * 0.21 + i),
      ),
    });
  });
  state.L.crowns?.forEach((c, i) => {
    c.p = D(c.o, i + 3, i > 4 ? 2 : 1);
    const e = Math.max(lit(c.p, c.s * 0.4) * 0.9, near(c.p, c.s * 0.7), shell(c.p));
    c.a = Math.max(c.a - dt * 0.22, e > 0.35 ? 1 : 0);
    c.c[3] = c.a;
    put1(state.L.crown, i, {
      ...c,
      q: ro(0.28 + 0.1 * Math.sin(state.t * 0.3 + i), i, 0.25 * Math.sin(state.t * 0.2 + i)),
    });
    if (c.a > 0.05) light(c.p, c.s * 0.6, [0.01 * c.a, 0.2 * c.a, 0.8 * c.a]);
  });
  if (state.L.fish && Math.abs(cam[1] - state.L.fishY) < 14) {
    const A = [
        Math.sin(state.t * 0.16) * T(3.2, 0.8),
        state.L.fishY + Math.sin(state.t * 0.21) * 1.0,
        -1.2 + Math.cos(state.t * 0.13) * 1.6,
      ],
      n = Math.max(1, Math.round(dt / 0.025)),
      h = dt / n;
    for (let q = 0; q < n; q++)
      state.L.fish.forEach((f, i) => {
        const r = 1.0 + f.h * 1.9,
          a = i * 2.399 + state.t * 0.45 * (1.2 - f.h * 0.5),
          T1 = [
            A[0] + Math.cos(a) * r * 1.6,
            A[1] + Math.sin(i * 1.7 + state.t * 0.3) * r * 0.55,
            A[2] + Math.sin(a) * r,
          ],
          d = sub(T1, f.p);
        let s = 1.1;
        const l = lamp.k > 0.2 ? lit(f.p, 0.1) : 0,
          b = Math.max(
            l > 0.45 ? 1 : 0,
            near(f.p, 0.8) > 0.5 && mouse.fast > 0.02 ? 1 : 0,
            shell(f.p) > 0.4 ? 1 : 0,
          );
        if (b && f.f < 0.4 && R() < 0.25) f.f = 1;
        f.f = Math.max(0, f.f - h * 0.75);
        let ac = d.map((v) => v * 0.9);
        if (b) {
          const v = sub(f.p, lamp.p),
            al = dot(v, lamp.d),
            out = unit(
              sub(
                v,
                lamp.d.map((q) => q * al),
              ),
            );
          ac = add(ac, out, 14);
          s = 3.4;
        }
        for (let k = 0; k < 3; k++) f.v[k] += ac[k] * h;
        const sp = Math.hypot(...f.v),
          m = clamp(sp, 0.5, s + f.f * 1.6);
        for (let k = 0; k < 3; k++) {
          f.v[k] *= m / (sp || 1);
          f.p[k] += f.v[k] * h;
        }
      });
    state.L.fish.forEach((f, i) =>
      state.L.shoal.put(i, f.p, T(0.62, 0.4) * (0.8 + f.h * 0.5), alongX([f.v[0], f.v[1] * 0.5, f.v[2]]), [
        f.h,
        clamp(Math.hypot(...f.v) - 0.8, 0, 1.6),
        0,
        f.f,
      ]),
    );
  }
  const spelling = spells();
  if (state.L.mine) state.L.chain.on = state.L.iron.on = spelling;
  if (state.L.mine && spelling) {
    const m = state.L.mine;
    m.away = Math.max(0, m.away - dt);
    m.sway = (m.sway || 0) * Math.exp(-dt * 0.5);
    const bob = [Math.sin(state.t * 0.35) * 0.1, Math.sin(state.t * 0.5) * 0.07, 0],
      sink = smooth(2.6, 0, m.away);
    m.p = add(m.o, [bob[0], bob[1] + (m.away > 0 ? (1 - sink) * 7 : 0), 0]);
    m.heat += (Math.max(near(m.p, m.s), state.fuse) - m.heat) * Math.min(1, dt * 3);
    state.L.iron.me[2] = m.heat + state.fuse * 1.6;
    const vis = m.away > 2.6 ? 0.0001 : m.s,
      q = ro(
        0.05 * Math.sin(state.t * 0.4),
        -0.12 + 0.1 * Math.sin(state.t * 0.27),
        0.05 * Math.sin(state.t * 0.35) + 0.3 * m.sway * Math.sin(state.t * 3.2),
      );
    state.L.iron.put(0, m.p, vis, q, [0, 0, 0, 0]);
    state.L.chain.put(0, m.p, m.s, ro(0, 0, 0.04 * Math.sin(state.t * 0.3)), [0, 0, 0, 0]);
    if (vis > 0.1) {
      light(add(m.p, [0.1, 0.12, 1.15 * m.s]), 0.3 * m.s, [1.6 + m.heat * 3, 0.42 + m.heat * 0.8, 0.05]);
      light(add(m.p, qv(q, [1.42 * m.s, 1.72 * m.s, 0.5 * m.s])), 0.22 * m.s, [1.1, 0.95, 0.65]);
    }
    if (state.fuse > 0) {
      state.fuse += dt * 0.55;
      if (state.fuse > 1.5) {
        state.fuse = 0;
        bang();
      }
    }
  }
  if (shock.k > 0) {
    shock.r += dt * 9;
    shock.k = Math.max(0, shock.k - dt * 0.13);
    if (shock.k <= 0) shock.r = 0;
  }
  if (state.L.ceph) {
    const v = state.L.vamp,
      e = Math.max(lit(v.p, 0.3), near(v.p, 0.9));
    v.w +=
      ((e > 0.4 && !still && (mouse.on || Math.sin(state.t * 0.42) > 0.3) ? 1 : 0) - v.w) *
      Math.min(1, dt * 1.7);
    const vp = D(v.p, 7);
    state.L.ceph.put(
      0,
      vp,
      v.s,
      ro(0.3 + v.w * 0.25, -0.35 + 0.2 * Math.sin(state.t * 0.2), 0.16 * Math.sin(state.t * 0.33)),
      [0.31, 0, 0, v.w],
    );
    if (v.w > 0.1) light(add(vp, [0, 0.6 * v.s, 0.5]), 0.3 * v.s, [0.02, 0.35 * v.w, 1.1 * v.w]);
    const d = state.L.dumbo;
    if (mouse.on && lamp.on && Math.abs(cam[1] - d.o[1]) < 4) {
      const g = add(lamp.aim, [0, 0, 1.4]);
      d.p = d.p.map((q, i) => q + (clamp(g[i], d.o[i] - 2.4, d.o[i] + 2.4) - q) * Math.min(1, dt * 0.28));
    } else d.p = d.p.map((q, i) => q + (d.o[i] - q) * Math.min(1, dt * 0.15));
    state.L.ceph.put(
      1,
      D(d.p, 4),
      d.s,
      ro(0.18, 0.28 * Math.sin(state.t * 0.23) - 0.25, 0.13 * Math.sin(state.t * 0.4)),
      [0.72, 1, 0, 0],
    );
    state.L.dumbos.forEach((b, i) => {
      if (b.s > 0.01) {
        b.age += dt;
        b.v = b.v.map(
          (q, k) =>
            q * (1 - dt * 0.55) +
            ([
              Math.sin(state.t * 0.5 + i * 2.2),
              Math.sin(state.t * 0.37 + i) + 0.15,
              Math.cos(state.t * 0.41 + i * 1.3) * 0.5,
            ][k] *
              0.55 -
              (b.p[k] - b.home[k]) * 0.2) *
              dt,
        );
        b.p = add(b.p, b.v, dt);
        b.s = Math.min(b.full, b.s + dt * 0.3);
      }
      state.L.ceph.put(2 + i, b.p, b.s, ro(0.2, i, 0.3 * Math.sin(state.t + i)), [i * 0.11, 1, 0, 0]);
    });
    state.L.ceph.put(
      11,
      D(state.L.whaleO ? add(state.L.whaleO, T([1.9, 1.05, 1.5], [0.95, 0.6, 0.8])) : [0, -999, 0], 5, 0.3),
      T(0.42, 0.24),
      ro(0.2, -0.3, 0.2),
      [0.5, 1, 0, 0],
    );
    const q = state.L.squidAt;
    q.gone = Math.max(0, q.gone - dt);
    const seen = lit(q.p, 0.35) > 0.55 || near(q.p, 0.7) > 0.6;
    q.seen = seen && !q.gone && mouse.on ? q.seen + dt : Math.max(0, q.seen - dt);
    q.w += ((seen ? 1 : 0) - q.w) * Math.min(1, dt * 3);
    if (q.seen > 1.1 && !still) {
      q.seen = 0;
      q.gone = 13;
      state.inky = 1.12;
      state.inkP = proj(q.p);
      q.v = [T(3.4, 1.6), 5.2, -5];
    }
    if (q.gone > 9) {
      q.p = add(q.p, q.v, dt);
      q.v = q.v.map((v) => v * (1 - dt * 0.3));
    } else if (q.gone > 0 && q.gone < 5)
      q.p = q.p.map((v, i) =>
        q.gone > 4.8 ? add(q.o, [T(-7, -4), -2, -3])[i] : v + (q.o[i] - v) * Math.min(1, dt * 0.9),
      );
    else if (!q.gone) q.p = q.p.map((v, i) => v + (q.o[i] - v) * Math.min(1, dt * 0.6));
    state.L.squid.put(
      0,
      D(q.p, 9, q.gone ? 0 : 0.7),
      q.s,
      ro(0.25, 0.5 + 0.2 * Math.sin(state.t * 0.3), T(-0.72, -0.5) + 0.1 * Math.sin(state.t * 0.4)),
      [0.4, 0, 0, q.w],
    );
  }
  if (state.L.box) {
    const { boxes, lanterns } = state.L;
    boxes.on = spelling;
    lanterns.on = !!apps.app && !spelling;
    if (spelling) letterStep(dt);
    else studio();
  }
  if (state.L.ang) {
    const a = state.L.ang;
    a.snap = Math.max(0, a.snap - dt);
    const e = Math.max(lit(a.p, 0.5), near(a.p, 1.2)),
      want = a.snap > 1.1 ? 0 : a.snap > 0 ? 0.2 : e > 0.4 ? 0.95 : 0.42 + 0.08 * Math.sin(state.t * 0.8);
    a.jaw += (want - a.jaw) * Math.min(1, dt * (a.snap > 1 ? 16 : 1.6));
    a.lure += ((a.snap > 0.2 ? 0 : 1) - a.lure) * Math.min(1, dt * 7);
    const p = D(a.o, 2, 0.5);
    if (a.snap > 0.9) p[0] -= smooth(1.7, 1.45, a.snap) * smooth(0.9, 1.3, a.snap) * 0.9 * a.s;
    a.p = p;
    a.q = ro(
      0.0,
      PI + 0.62 + 0.1 * Math.sin(state.t * 0.23) - (mouse.on ? mouse.x * 0.12 : 0),
      0.06 * Math.sin(state.t * 0.4),
    );
    state.L.angler.me[1] = a.lure * (0.85 + 0.15 * Math.sin(state.t * 2.1) + (state.L.far?.wink || 0) * 1.1);
    state.L.angler.put(0, p, a.s, a.q, [0, 0, 0, a.jaw]);
    const w = state.t * 1.6,
      b = [
        1.55 + 0.05 * Math.sin(w * 0.9 - 1),
        1.1 + 0.055 * Math.sin(w * 1.3 - 2),
        0.1 * Math.sin(w * 0.7 - 1.5),
      ];
    a.tip = add(
      p,
      qv(
        a.q,
        b.map((v) => v * a.s),
      ),
    );
    light(
      a.tip,
      0.52 * a.s,
      [0.62, 2.5, 2.1].map((v) => v * a.lure * (1 + (state.L.far?.wink || 0) * 0.9)),
    );
  }
  if (state.L.far) {
    state.L.far.lure = state.L.ang?.tip;
    state.L.far.step(dt, state.t);
    while (state.L.far.say.length && state.t >= state.L.far.say[0]) {
      state.L.far.say.shift();
      sound?.low();
    }
  }
  if (state.L.vents) {
    state.L.vents.forEach((v, i) => {
      if (i < 3) light(add(v.top, [0, 0.12, 0.1]), 0.26 * v.r, [2.2, 0.32, 0.03]);
    });
    if (Math.abs(cam[1] - state.L.vents[0].top[1]) < 11) {
      state.L.smoke.forEach((s, i) => {
        const k = (s.k + state.t * 0.075) % 1,
          v = s.v,
          a = s.h * 9;
        state.L.puffs.put(
          i,
          [
            v.top[0] + Math.sin(a + k * 5) * 0.3 * k + k * k * 0.9,
            v.top[1] + k * 4.6 * Math.sqrt(v.r),
            v.top[2] + Math.cos(a + k * 4) * 0.3 * k,
          ],
          v.r * (0.1 + 0.75 * k ** 0.8),
          [0, 0, 0, 1],
          [s.h, smooth(0, 0.05, k) * smooth(1, 0.45, k) * 0.85, smooth(0.2, 0, k), 0],
        );
      });
      state.L.pigs.forEach((p, i) => {
        p.a += Math.sin(state.t * 0.2 + i * 2) * dt * 0.25;
        p.x += Math.cos(p.a) * dt * 0.09;
        p.z += Math.sin(p.a) * dt * 0.05;
        const lim = T(6, 1.6);
        if (Math.abs(p.x) > lim) {
          p.x = Math.sign(p.x) * lim;
          p.a += PI;
        }
        const e = state.L.edge ?? T(0.5, 0.2);
        p.z = clamp(p.z, e + 2, e + 6);
        state.L.pig.put(i, [p.x, state.L.g.down(p.x, p.z) + 0.34 * p.s, p.z], p.s, ro(0, -p.a, 0), [
          i * 0.7,
          1,
          0,
          0,
        ]);
      });
    }
  }
  if (state.L.crabs && Math.abs(cam[1] - state.L.g.up(0, 0)) < 20)
    state.L.crabs.forEach((c, i) => {
      const y = c.up ? state.L.g.up(c.x, c.z) : state.L.g.down(c.x, c.z),
        p = [c.x, y + 0.3 * c.s, c.z],
        e = Math.max(lit(p, 0.3), near(p, 0.5));
      if (e > 0.5 && c.v < 0.2) {
        c.a = R() * TAU;
        c.v = 1;
      }
      c.v = Math.max(0, c.v - dt * 0.6);
      const go = c.v > 0 ? 1 : 0,
        e0 = T(0.5, 0.2);
      c.x = clamp(c.x + Math.cos(c.a) * dt * 0.8 * go, -T(5.6, 1.6), T(5.6, 1.6));
      c.z = clamp(c.z + Math.sin(c.a) * dt * 0.5 * go, c.up ? e0 - 3 : e0 + 2, c.up ? e0 - 0.4 : e0 + 5);
      state.L.crab.put(i, p, c.s, ro(0, i * 1.1 + 0.1 * Math.sin(state.t * 0.5 + i), 0), [i, go, 0, 0]);
    });
  if (state.L.leviathan) {
    const g = state.L.leviathan;
    g.t += dt;
    state.L.big.on = g.t < 17;
    if (state.L.big.on) {
      const k = g.t / 17;
      state.L.big.put(
        0,
        [mix(17, -21, k) * T(1, 0.7), g.y + 0.6 * Math.sin(k * 5), T(-11, -13)],
        T(1, 0.8),
        ro(0, PI + 0.1, 0.03 * Math.sin(state.t * 0.5)),
        [0, 0, 0, 0],
      );
      state.L.big.me[3] = smooth(0.5, 2.2, g.t) * 5;
    }
  }
  state.odd += ((state.odds > 0 ? 1 : 0) - state.odd) * Math.min(1, dt * 2.5);
  state.odds = Math.max(0, state.odds - dt);
  mouse.fast *= Math.exp(-dt * 6);
  glows.sort((a, b) => a[0] - b[0]);
  glow.fill(0);
  glows.slice(0, 8).forEach(([, p, r, c], i) => {
    glow.set([...p, r], i * 4);
    glowC.set(
      state.odd > 0.01
        ? c.map((v, k) => mix(v, [c[2] * 1.2 + c[0], c[1] * 0.3, c[1] * 0.4][k], state.odd))
        : c,
      i * 3,
    );
  });
}
// The short word now, or wait for the long one. The letters live in box jellies; Fetch pushes the late ones in; the mine throws the lot about, and they come home in some other order
function letterStep(dt) {
  const w = state.L.word,
    f = state.L.dog;
  w.t += dt;
  const go = w.want === 'whole' && w.t < 9;
  if (go && w.t > 1.5) w.spell = WHOLE;
  if (w.back && w.t > w.back) {
    w.spell = w.next || FIRST;
    w.t = 0;
    w.back = w.next ? 13 : 0;
    w.next = null;
  }
  if (w.want === 'whole' && w.t > 14 && !w.hold) {
    w.want = '';
    w.spell = FIRST;
  }
  w.shift =
    (w.shift || 0) +
    ((w.spell.length > before.length ? -Math.max(0, w.x + (tiles.length - 0.25) * w.gap - hw * 0.94) : 0) -
      (w.shift || 0)) *
      (still ? 1 : Math.min(1, dt * 3));
  state.L.box.forEach((b, i) => {
    const slot = w.spell.indexOf(i),
      here = slot >= 0,
      hop = w.hop > 0 && here ? Math.abs(Math.sin(w.hop * 3.2 + slot * 0.35)) * 0.3 : 0,
      to = here
        ? [
            w.x + w.shift + slot * w.gap,
            w.y + Math.sin(state.t * 0.8 + i * 1.1) * 0.09 + hop,
            w.z + Math.sin(state.t * 0.5 + i) * 0.1,
          ]
        : [hw + 3 + i, w.y + 1.4, w.z],
      stiff = here ? 7 : 1.6;
    if (still) {
      b.p = to;
      b.v.fill(0);
      b.r = 0;
    } else
      for (let k = 0; k < 3; k++) {
        b.v[k] += ((to[k] - b.p[k]) * stiff - b.v[k] * (here ? 3.6 : 2)) * dt;
        b.v[k] = clamp(b.v[k], -9, 9);
        b.p[k] += b.v[k] * dt;
      }
    b.r *= Math.exp(-dt * 0.9);
    b.g += ((hop > 0 ? 1 : shell(b.p) * 2) - b.g) * Math.min(1, dt * 4);
    state.L.boxes.put(
      i,
      b.p,
      b.s * (b.p[0] > hw + 2 ? 0.0001 : 1),
      ro(
        0.06 * Math.sin(state.t + i) + b.r,
        T(-0.12, 0) + 0.1 * Math.sin(state.t * 0.6 + i * 1.7),
        0.06 * Math.sin(state.t * 0.7 + i) - clamp(b.v[0] * 0.12, -0.7, 0.7) + b.r * 1.3,
      ),
      [i * 0.21, i, 0, Math.min(1.4, b.g)],
    );
    if (i % 2 === 0 && b.p[0] < hw + 1)
      light(add(b.p, [0, 0, 0.5]), 0.42 * b.s, b.late ? [0.5, 0.6, 0.8] : [1.1, 0.55, 0.06]);
  });
  w.hop = Math.max(0, (w.hop || 0) - dt);
  const X = w.x + w.shift + (tiles.length - 0.05) * w.gap + T(0.2, 0.1);
  let p, q, flap;
  if (go && !still) {
    const k = w.t;
    if (k > 3.7 && !w.won) {
      w.won = 1;
      w.hop = 3.4;
      if (state.L.mine) state.L.mine.sway = 1;
    }
    p =
      k < 3.7
        ? [mix(hw + 3.6, X, smooth(0, 3.6, k)), w.y + 1.3 * (1 - k / 3.7) + 0.25 * Math.sin(k * 3), w.z + 0.1]
        : [
            X - T(1.6, 0.9) * smooth(3.7, 5.2, k) + (k > 7 ? (k - 7) ** 2 * 1.6 : 0),
            w.y - T(1.15, -0.9) * smooth(3.7, 5.2, k) + (k > 7 ? (k - 7) ** 2 * 1.1 : 0),
            w.z + 0.6,
          ];
    q = k < 3.7 ? ro(0, -0.9, 1.15) : ro(0, -0.25 + Math.sin(k * 6) * 0.2, 0.15 * Math.sin(k * 9));
    flap = 1;
  } else {
    const k = still ? 0.56 : (state.t * 0.038 + 0.15) % 1,
      full = w.spell.length > before.length,
      hx = full
        ? w.x + w.shift + ((tiles.length - 1) / 2) * w.gap
        : Math.min(T(4.62, 1.04), w.x + (before.length + 0.35) * w.gap),
      hy = w.y + (full ? T(-1.25, 0.92) : T(-0.28, 0.62)),
      away = k > 0.86 ? ((k - 0.86) * 8) ** 2 * 3 : 0;
    p = [
      mix(hw + 2, hx, smooth(0, 0.2, k)) + away,
      mix(w.y + T(3.4, 2.2), hy, smooth(0, 0.22, k)) + Math.sin(state.t * 1.1) * 0.1 + away,
      w.z + 0.5,
    ];
    q =
      k < 0.2
        ? ro(0, -0.7, 0.75 * (1 - k))
        : ro(
            0,
            mouse.on ? mouse.x * 0.5 : 0.25 * Math.sin(state.t * 0.7) - 0.2,
            0.1 * Math.sin(state.t * 1.7),
          );
    flap = k < 0.2 || k > 0.86 ? 1 : 0.35;
  }
  f.off = f.off.map((o, k) => {
    f.v[k] += (-o * 2.2 - f.v[k] * 1.5) * dt;
    return o + f.v[k] * dt;
  });
  f.spin *= Math.exp(-dt * 0.8);
  if (f.spin > 0.2) {
    q = qm(q, spin(0, 0, 1, f.spin * 3));
    flap = 1;
  }
  p = add(p, f.off);
  f.p = p;
  state.L.dogs.put(0, p, f.s, q, [0, flap, 0, 0]);
  // Botch comes along behind, and has to work for it
  const g = state.L.bot,
    to = add(p, [T(0.35, 0.1) * f.s, T(1.85, -1.75) * f.s - 0.12 * Math.sin(state.t * 2.1), -0.5]),
    near = 1 - Math.exp(-dt * 1.5);
  if (still) g.p = to;
  else g.p = g.p.map((v, k) => v + (to[k] - v) * near);
  g.q += (clamp((to[0] - g.p[0]) * -0.35, -0.6, 0.6) - g.q) * near;
  state.L.bots.put(
    0,
    g.p,
    f.s * 0.9,
    ro(0.1, 0.35 + 0.15 * Math.sin(state.t * 0.6), g.q + 0.07 * Math.sin(state.t * 1.3)),
    [0, flap, 0, 0],
  );
  if (Math.abs(p[0]) < hw + 2) light(add(p, [-0.2, 0.5 * f.s, 0.9 * f.s]), 0.4 * f.s, [0.55, 0.75, 1]);
  f.b = (f.b || 0) + dt * (flap > 0.6 ? 16 : 2.5);
  while (f.b > 1) {
    f.b--;
    bubble(add(p, [(R() - 0.5) * 0.4 * f.s, 0.5 * f.s, 0.3]), (0.02 + R() * 0.05) * f.s * 1.3);
  }
  state.L.bubbles.forEach((b, i) => {
    b.p[1] += b.v * dt;
    b.p[0] += Math.sin(state.t * 5 + b.h * 40) * dt * 0.22;
    state.L.air.put(i, b.p, b.s, [0, 0, 0, 1], [b.h, 1, 0, 1]);
  });
}
export const spells = () => !!tiles.length && apps.app === game;
let when = -99,
  turn = 0;
export function pulse() {
  when = state.t;
  turn = (turn + 0.36) % 1;
}
function glowColour(m, x, y) {
  const pale = [0.85, 1.15, 1.3],
    gold = [1.72, 0.56, 0.085],
    blue = [0.08, 0.73, 1.65];
  if (m === 'attract') return y > 0.2 ? pale : x < 0 ? [1.64, 0.12, 0.04] : blue;
  if (m === 'orbit') return y > 0.19 || Math.hypot(x, y) < 0.17 ? gold : [0.77, 0.19, 1.66];
  if (m === 'pour') return y < -0.16 ? gold : [0.045, 1.28, 1.06];
  return blue;
}
// One upload per app. The lights pulse, drift and scatter in the vertex program.
function colony(group, app, centre, width) {
  const m = app.motion;
  group.app = app;
  group.n = 0;
  const put = ([x, y], k, r) => {
    const colour = glowColour(m, x, y),
      i = group.n++;
    group.put(
      i,
      [centre[0] + x * width, centre[1] + y * width, centre[2]],
      width * r,
      [width, k, (i * 0.75487766) % 1, k === 2 ? 0 : (i * 0.0123) % 1],
      [...colour, k === 2 ? 1 : 0],
    );
  };
  for (const path of loops(app, 1.65)) for (const p of path) if (group.n < 350) put(p, 0, 0.027);
  for (const p of dots(app, 420)) put(p, 1, 0.019);
  for (let i = 0; i < 49; i++) put([0, 0], 2, i % 9 === 0 ? 0.04 : 0.023);
  group.me[2] = m === 'attract' ? 1 : m === 'orbit' ? 2 : 3;
}
function studio() {
  const { lanterns, dogs, bots, air } = state.L;
  const origin = [T(2.66, -0.36), state.Y[1] + T(0.38, 2.34), T(1, 0.34)],
    width = T(3.98, 2.11);
  if (Math.abs(origin[1] - cam[1]) > 10) return;
  const age = Math.max(0, state.t - when),
    wave = still ? 0 : Math.min(1, age * 9) * Math.exp(-age * 2.55) * 1.85;
  if (lanterns.on) {
    if (apps.app !== lanterns.app) colony(lanterns, apps.app, origin, width);
    lanterns.me[0] = wave;
    lanterns.me[1] = turn;
    light(origin, 0.14 * width, [0.18, 0.95, 1.42]);
  }
  const t = state.t,
    swim = still ? 0 : Math.sin(1.26 * t),
    dx = T(1.63, 1.41),
    dy = T(-0.13, -0.04);
  const dog = add(origin, [dx, T(-2.16, -0.56) + 0.12 * swim, 0.26]),
    bot = add(origin, [T(-1.69, 1.42), T(-2.15, 0.41) - 0.08 * swim, 0.12]);
  dogs.put(0, dog, T(0.88, 0.49), ro(0.05, -0.32, 0.12 * swim + wave * 0.34), [0, 0.36 + wave, 0, 0]);
  bots.put(0, bot, T(0.89, 0.49), ro(0.08, T(0.36, -0.2), -0.12 * swim - wave * 0.18), [
    0,
    0.43 + wave,
    0,
    0,
  ]);
  light(add(bot, [0, 0.4, 0.7]), 0.46, [0.94, 0.74, 0.51]);
  light(add(dog, [0, 0.3, 0.7]), 0.45, [0.34, 0.71, 1.21]);
  if (!air.seeded) {
    air.seeded = true;
    for (let i = 0; i < air.n; i++) {
      const b = state.L.bubbles[i];
      b.p = [0, -999, 0];
      b.s = 0.01;
    }
  }
  for (let i = 0; i < air.n; i++) {
    const k = (i * 0.382 + 0.12 * t + turn) % 1;
    const w = i % 2 ? dog : bot;
    const s = (0.015 + 0.032 * ((i * 0.21) % 1)) * Math.sin(k * Math.PI);
    air.put(
      i,
      [
        w[0] + 0.2 * Math.sin(i + 2 * k) + k * (i % 2 ? 0.31 : -0.31),
        w[1] + k * T(3.4, 1.28) + dy,
        w[2] - 0.24,
      ],
      s,
      [0, 0, 0, 1],
      [i * 0.04, 1, 0, 1],
    );
  }
}
