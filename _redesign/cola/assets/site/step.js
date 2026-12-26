/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One step of time for everything in the glass.
import { state } from './state.js';
import * as S from './sound.js';
import { clamp, mix, smooth } from './cola.js';
import { R, rnd, cam, was, fizz, cubes, SIG, TINT, sig, tint } from './stage.js';
import { at } from './places.js';
import { geyser, drops, splash, moveBomb } from './bomb.js';
import { hand } from './hands.js';
import { drag } from './scene.js';
import { pourX, tip, strings, aim } from './draw.js';

// where Botch (0) and Fetch (1) stand: x, y, how big, how far their ice leans
export const crewAt = (who) => {
  if (state.U < 1.2 || state.U > 2.8) return null;
  const s = state.phone ? 0.125 : 0.162,
    k = state.phone ? 0 : smooth(state.longer),
    seat = state.phone ? 0 : 1,
    a = cubes[who ? 1 - seat : seat],
    b = cubes[who ? 3 : 2];
  return [
    mix(a.p[0], b.p[0], k),
    mix(a.p[1] + a.h * 0.93, b.p[1] + b.h * 0.93, k) + s * (who ? 0.5 : 0.56) + state.hop * (who ? 0.6 : 1),
    s * (who ? 0.9 : 1),
    a.a[2],
  ];
};
// --- one step of time
export function advance(dt, jump = false) {
  state.time += dt;
  state.now = at(state.U);
  const p = state.now;
  if (state.pour < 9) state.pour += dt;
  const k = jump ? 1 : Math.min(1, dt * 9);
  cam.y = mix(cam.y, p.y, k);
  cam.w = mix(cam.w, p.w, k);
  let want = p.lev;
  const lo = p.y - p.w * state.asp;
  if (state.pour < 2.7) {
    want = mix(lo + (state.phone ? 0.5 : 0.3), p.lev, smooth(state.pour, -0.1, 2.6) ** 1.1);
    state.lev = want;
  } else state.lev = mix(state.lev, want, jump ? 1 : Math.min(1, dt * 7));
  const fell = (state.lev0 - state.lev) / Math.max(dt, 0.001);
  state.lev0 = state.lev;
  state.slurp += ((fell > 0.12 && state.U > 1.2 ? 1 : 0) - state.slurp) * Math.min(1, dt * 6);
  state.film = p.film;
  for (let j = 0; j < 3; j++) {
    sig[j] += (SIG[state.flavour][j] - sig[j]) * Math.min(1, jump ? 1 : dt * 1.5);
    tint[j] += (TINT[state.flavour][j] - tint[j]) * Math.min(1, jump ? 1 : dt * 1.5);
  }
  // cubes keep to their places on soft springs, bob, and can be thrown about
  const melt = 1 - 0.22 * smooth(state.time / 60, 1.5, 9);
  for (const c of cubes) {
    const h = p.ice[c.i],
      under_ = h[1] < state.lev;
    if (drag && drag.c === c) {
      const tx = hand.x - drag.dx - h[0],
        ty = hand.y - drag.dy - h[1];
      c.v[0] += ((tx - c.o[0]) * 90 - c.v[0] * 14) * dt;
      c.v[1] += ((ty - c.o[1]) * 90 - c.v[1] * 14) * dt;
      c.w[2] += hand.u * dt * 1.2;
    } else if (c.fall) {
      c.v[1] -= 4.4 * dt;
      if ((c.p[1] < state.lev && state.lev > lo) || c.o[1] <= 0) {
        c.fall = false;
        if (c.p[1] < state.lev + 0.05) {
          splash(c.p[0], 34, 1.3);
          state.ripple = [0.04, c.p[0]];
          S.plop();
        }
        c.v[1] *= 0.4;
        S.clink();
        for (let i = 0; i < 60; i++)
          fizz.free(
            c.p[0] + rnd(-1, 1) * c.h,
            c.p[1] + rnd(-0.8, 0.8) * c.h,
            rnd(-0.1, 0.2),
            rnd(0.002, 0.011),
            rnd(-0.3, 0.3),
            rnd(-0.4, 0.2),
          );
      }
    } else for (let j = 0; j < 3; j++) c.v[j] += (-c.o[j] * 9 - c.v[j] * 2.3) * dt;
    for (let j = 0; j < 3; j++) {
      c.o[j] += c.v[j] * dt;
      c.w[j] += (-c.r[j] * 5 - c.w[j] * 1.7) * dt;
      c.r[j] += c.w[j] * dt;
    }
    const b = c.i * 2.1,
      am = c.i < 5 && state.U > 1.5 && state.U < 2.5 ? 0.7 : 1;
    c.p = [
      h[0] + c.o[0] + Math.sin(state.time * 0.43 + b) * 0.006 * am,
      h[1] +
        c.o[1] +
        Math.sin(state.time * 0.71 + b * 1.7) * 0.01 * am +
        (under_ && state.U > 1.6 && state.U < 2.4 ? state.ripple[0] * Math.sin(state.time * 9 + b) * 0.5 : 0),
      h[2] + c.o[2],
    ];
    c.a = [
      h[3] + c.r[0] + Math.sin(state.time * 0.37 + b) * 0.03,
      h[4] + c.r[1] + Math.sin(state.time * 0.29 + b * 1.3) * 0.05 * am,
      h[5] + c.r[2] + Math.sin(state.time * 0.53 + b) * 0.025,
    ];
    c.h = h[6] * melt;
    const s = smooth(state.U, 1.35, 1.8) * (1 - smooth(state.U, 2.6, 3));
    c.word =
      c.i < 5
        ? c.i + 2 + 0.985 * s
        : c.i > 5
          ? 0
          : 1 + 0.985 * smooth(state.U, 0.35, 0.8) * (1 - smooth(state.U, 1.35, 1.7));
  }
  if (!jump)
    for (let i = 0; i < 8; i++)
      for (let j = i + 1; j < 8; j++) {
        const a = cubes[i],
          b = cubes[j],
          dx = a.p[0] - b.p[0],
          dy = a.p[1] - b.p[1],
          dz = a.p[2] - b.p[2],
          d = Math.hypot(dx, dy, dz),
          m = (a.h + b.h) * 0.96;
        if (d < m && d > 0.01 && (a === drag?.c || b === drag?.c || a.fall || b.fall)) {
          const f = ((m - d) / d) * 34 * dt;
          for (const [c, s] of [
            [a, 1],
            [b, -1],
          ]) {
            c.v[0] += dx * f * s;
            c.v[1] += dy * f * s;
            c.w[2] += dx * f * s * 2;
          }
          if (!(a.hit > state.time - 0.4)) {
            a.hit = b.hit = state.time;
            S.clink(0.7);
          }
        }
      }
  // liquid
  state.flow.place(cam.x - cam.w * 1.0, cam.y - cam.w * state.asp, cam.w * 2, cam.w * state.asp * 2);
  aim(p);
  if (jump) state.flow.w.set(state.flow.wet);
  if (hand.on && hand.fresh) {
    const u = clamp(hand.u, -5, 5),
      v = clamp(hand.v, -5, 5),
      sp = Math.hypot(u, v);
    state.flow.splat(hand.x, hand.y, 0.16, (i, w) => {
      state.flow.u[i] += (u * 0.55 - state.flow.u[i]) * w * 0.55;
      state.flow.v[i] += (v * 0.55 - state.flow.v[i]) * w * 0.55;
      state.flow.f[i] *= 1 - w * Math.min(0.5, sp * 0.1);
      state.flow.w[i] *= 1 - w * w * Math.min(0.95, sp * 0.5);
    });
    if (sp > 0.5)
      for (let i = 0; i < fizz.n; i++)
        if (fizz.r[i] > 0) {
          const d = Math.hypot(fizz.x[i] - hand.x, fizz.y[i] - hand.y);
          if (d < 0.045 && R() < sp * 0.1) fizz.letGo(i, u * 0.1);
        }
    hand.fresh = false;
  }
  hand.u *= 0.8;
  hand.v *= 0.8;
  hand.turns = Math.max(0, hand.turns - dt * 2.4);
  if (state.blown > 0) {
    state.blown -= dt;
    const [bx, b0] = tip(),
      by = Math.max(b0, fizz.low + 0.02);
    for (let i = 0; i < 3; i++)
      if (R() < dt * 34)
        fizz.free(bx + rnd(-0.03, 0.03), by, rnd(0, 0.3), rnd(0.012, 0.042), rnd(-0.4, 0.4), 0.5);
    state.flow.splat(bx, by + 0.1, 0.2, (i, w) => {
      state.flow.v[i] += (state.U > 3.3 ? 1.5 : 5) * w * dt;
      state.flow.u[i] += Math.sin(state.time * 17) * w * dt * 6;
    });
    if (R() < dt * 12) S.glug();
    if (state.lev < cam.y + cam.w * state.asp)
      for (const o of [-0.26, 0, 0.24])
        state.flow.splat(bx + o, state.lev + 0.02, 0.13, (i, w) => {
          if (state.flow.box[1] + ((i / state.flow.nx) | 0) * state.flow.hy > state.lev - 0.02)
            state.flow.f[i] = Math.min(0.9, state.flow.f[i] + w * dt * 2.4);
        });
  }
  moveBomb(dt);
  state.flow.step(
    dt,
    cam.x - was.x,
    cam.y - was.y,
    state.U > 2.55 && state.U < 3.5 ? 99 : state.lev,
    0.9,
    state.U > 3.3 ? 1.5 : 0.34,
  );
  was.x = cam.x;
  was.y = cam.y;
  state.ripple[0] *= Math.exp(-dt * 1.2);
  state.shook -= dt;
  state.spill *= Math.exp(-dt * 0.8);
  // new bubbles: strings of beads from a few points, and odd ones from below
  fizz.low = cam.y - cam.w * state.asp;
  const y0 = Math.max(fizz.low - 0.03, 0.01),
    flat = 1 - 0.45 * smooth(state.time / 60, 2, 10);
  for (const s of strings) {
    s.t -= dt * flat;
    if (s.t < 0 && y0 < state.lev) {
      s.t += s.p;
      const words_ =
          state.U < 0.6
            ? state.phone
              ? 0.4
              : -0.3
            : state.U < 1.5
              ? state.phone
                ? 0.3
                : 0
              : state.U > 1.5 && state.U < 2.5
                ? state.phone
                  ? 0.5
                  : -0.1
                : -9,
        x = s.x < -0.7 && !state.phone ? -0.835 : s.x;
      if (x < -0.8 || x > words_) fizz.free(x, Math.max(y0, s.y), s.z, s.r, 0, 0.1, 0.8);
    }
  }
  if (R() < dt * (11 + Math.max(0, state.shook) * 60) * flat && y0 < state.lev)
    fizz.free(
      (R() * 2 - 1) * cam.w,
      y0,
      R() < 0.22 ? -0.2 - R() * 0.4 : R() * 1.2,
      0.0025 + 0.012 * R() ** 4,
    );
  if (state.pour < 2.6)
    for (let i = 0; i < 5; i++)
      if (R() < dt * 60) {
        const x = pourX() + rnd(-0.25, 0.25);
        fizz.free(
          x,
          state.lev - rnd(0.02, 0.35),
          rnd(-0.1, 0.4),
          rnd(0.002, 0.012),
          rnd(-1, 1),
          rnd(-0.6, 0.2),
        );
      }
  fizz.step(
    dt,
    (x, y) => state.flow.at(x, y),
    state.lev,
    state.pour < 5 ? 2.6 : flat,
    state.U < 1 && state.shook < 0,
    1,
  );
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i];
    d.v -= (d.k === 4 ? 1.2 : 3.4) * dt;
    d.x += d.u * dt;
    d.y += d.v * dt;
    if (
      (d.l !== undefined && (d.l -= dt) < 0) ||
      (d.k === 3 && d.y < state.lev && d.v < 0) ||
      d.y < fizz.low - 0.1
    ) {
      if (d.k === 3 && R() < 0.3) S.ping(d.r);
      drops.splice(i, 1);
    }
  }
  if (drops.length > 260) drops.splice(0, drops.length - 260);
  state.hopV -= 4.6 * dt;
  state.hop += state.hopV * dt;
  if (state.hop < 0) {
    state.hop = 0;
    if (state.hopV < -0.4) cubes[1].v[1] += state.hopV * 0.25;
    state.hopV = 0;
  }
  state.blink -= dt;
  if (state.blink < -3.4 - R() * 3) state.blink = 0.16;
  S.level(
    0.12 + fizz.f / 2600 + state.spill * 0.4 + (geyser > 0 ? 0.5 : 0),
    geyser > 0 ? 0.6 : state.pour < 2.6 ? 0.4 : state.slurp * 0.35,
    geyser > 0 ? 500 : state.pour < 2.6 ? 420 : 900,
  );
  if (state.pour < 2.6 && R() < dt * 9) S.glug();
  if (state.slurp > 0.4 && R() < dt * 14) S.glug();
}
