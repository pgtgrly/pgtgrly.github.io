/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The game plays itself: along the route, faster when the page is ahead of him.
import { state } from './state.js';
import { clamp, mix } from './kit/shape.js';
import { still } from './page.js';
import { Z, N, hero, G } from './stage.js';
import { A, near, hop, enter } from './runner.js';
const { abs, max, min } = Math;

export const heroAuto = (dt) => {
  const z = Z[A.i],
    r = z.route,
    m = z.marks;
  let rate = 1,
    dir = 1;
  const k = Math.round(state.f),
    move = state.f - state.lastF;
  if (A.hop) {
    const h = A.hop;
    h.t += dt;
    const q = clamp(h.t / h.D),
      t = q * h.T;
    hero.x = mix(h.x0, h.x, q);
    hero.y = h.y0 + h.a * t - 23 * t * t;
    hero.pose = q < h.k1 ? 'up' : 'down';
    hero.face = Math.sign(h.x - h.x0) || hero.face;
    hero.v = 0;
    if (q >= 1) {
      A.hop = null;
      hero.sq = 0.8;
      h.then?.();
    }
    return;
  }
  if (A.run) {
    const u = A.run;
    u.x += u.dir * 6 * dt;
    const end = u.dir > 0 ? u.x >= u.l.x1 - 0.1 : u.x <= u.l.x0 + 0.1;
    hero.x = u.x;
    hero.y = u.l.at(u.x);
    hero.pose = 'run';
    hero.face = u.dir;
    hero.v = 6;
    hero.z = u.l.z;
    if (end || !u.l.on) {
      A.run = null;
      A.t = near();
      const p = r.at(A.t);
      hop(p.x, p.y);
    }
    return;
  }
  if (abs(k - A.i) > 1) {
    hero.shown = max(0, hero.shown - dt * 6);
    if (hero.shown <= 0) {
      enter(k, 0);
      hero.J = null;
    }
    hero.v = 0;
    return;
  }
  hero.shown = min(1, hero.shown + dt * 4);
  if (k > A.i) {
    if (A.t >= m.go && m.end > m.go && A.t < m.splitL) A.t += m.end - m.go;
    rate = clamp((r.t - A.t) / 1.1, 1.4, 8);
  } else if (k < A.i) {
    dir = -1;
    if (A.t > m.end && A.t - (m.end - m.go) < m.splitL) A.t -= m.end - m.go;
    rate = clamp(A.t / 1.1, 1.4, 8);
  } else {
    if (A.t > m.end) {
      if (A.t - (m.end - m.go) <= m.splitL) A.t -= m.end - m.go;
      else {
        dir = -1;
        rate = 3;
      }
    }
    rate += min(4, (abs(move) / max(dt, 0.001)) * 5);
    if (move < -0.0005 && A.t > m.go + 0.1) dir = -1;
    if (still) rate = 0;
  }
  A.t += dt * rate * dir;
  if (k === A.i && A.t >= m.end && dir > 0) {
    A.t = m.go + (A.t - m.end);
    z.again?.(G);
  }
  if (A.t >= r.t) {
    if (A.i < N - 1 && k > A.i) enter(A.i + 1, A.t - r.t);
    else A.t = r.t - 0.001;
  } else if (A.t < 0) {
    if (A.i > 0 && k < A.i) {
      const o = Z[A.i - 1].route.t;
      enter(A.i - 1, o - 0.001);
    } else A.t = 0;
  }
  const zz = Z[A.i],
    p = zz.route.at(A.t),
    leg = p.leg;
  hero.x = p.x;
  hero.y = p.y;
  if (A.leg !== leg) {
    if (A.leg && A.was === 'air' && !p.air) {
      hero.sq = 0.8;
      A.leg.on?.land?.(p.x, G);
    }
    A.leg = leg;
    if (dir > 0 && leg.cue) zz.cue?.(leg.cue, G);
  }
  A.was = p.air ? 'air' : '';
  hero.pose = p.pose;
  if (p.f) hero.face = p.f * (dir < 0 && p.v ? -1 : 1);
  hero.v = (p.v || 0) * rate * 0.7 + (p.v ? 1.5 * Math.sign(p.v) : 0);
  hero.swingA = p.swing || 0;
  if (p.on && !p.air) p.on.press?.(hero.x);
  if (p.rope) p.rope.a = p.swing;
};
