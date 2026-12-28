/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bomb in the margin, and what the animals make of it.
import { state } from './state.js';
import { rng, clamp, smooth } from './pen.js';
import { letters } from './heraldry.js';
import { before } from './speller.js';
import { pin, calm, later } from './goldleaf.js';
import { S, snd } from './desk.js';
import { draw } from './draw.js';

// ---- the bomb
export const bombAt = () => {
  const B = state.L.bas,
    r = state.L.tall ? clamp(B.h * 0.2, 22, 35) : B.h * 0.47;
  return {
    x: state.L.tall ? B.x1 - r * 2.18 : B.x0 + (B.x1 - B.x0) * 0.6,
    y: B.y - r - (state.L.tall ? 0 : 2),
    r,
  };
};
export function light() {
  if (!letters()) {
    S.shone = S.T;
    S.shine = ((S.shine || 0) + 0.125) % 1;
    snd.play('botch');
    if (calm) draw();
    return;
  }
  if (S.fuse !== null || S.boom !== null) return;
  if (calm) {
    S.gilt = later.map(() => 1);
    draw();
    return;
  }
  S.fuse = 0;
  snd.play('fuse');
}
function bang() {
  const r = rng((S.T * 1000) | 0),
    b = bombAt();
  S.boom = 0;
  S.fuse = null;
  S.jolt = 1;
  snd.play('bang');
  S.bits = Array.from({ length: state.L.tall ? 90 : 130 }, (_, i) => {
    const to = i < 22 * later.length ? later[i % later.length].i : -1,
      a = -0.35 - r() * 2.4,
      v = (0.35 + r() * 0.9) * state.L.H;
    return {
      to,
      x: b.x,
      y: b.y,
      vx: Math.cos(a) * v * (state.L.tall ? 0.55 : 1.1),
      vy: Math.sin(a) * v * 1.25,
      t: 0,
      d: to > 0 ? 0.75 + r() * 1.5 : 9,
      ox: (r() - 0.5) * 1.0,
      oy: (r() - 0.5) * 1.0,
      k: ((state.L.tall ? 9 : 14) * (0.5 + r())) / 40,
      w: 3 + r() * 6,
      p: r() * 6,
      bend: (r() - 0.5) * 0.9,
      on: 1,
    };
  });
}
export function mind(dt) {
  if (S.fuse !== null) {
    S.fuse += dt;
    if (S.fuse > 2.3) bang();
  }
  if (S.boom !== null) {
    S.boom += dt;
    if (S.boom > 6.5) {
      S.boom = null;
    }
  }
  S.jolt = Math.max(0, (S.jolt || 0) - dt * 1.4);
  const want = S.fuse !== null ? smooth(0.5, 1.5, S.fuse) : S.boom !== null && S.boom < 0.9 ? 1 : 0;
  S.scare = (S.scare || 0) + (want - (S.scare || 0)) * Math.min(1, dt * 9);
  S.joy = S.boom > 1.6 && S.boom < 4.4 ? 1 : 0;

  for (const f of S.bits) {
    f.t += dt;
    if (f.to > 0) {
      if (f.t > f.d) {
        if (f.on) {
          f.on = 0;
          S.gilt[f.to - before.length] = Math.min(1, S.gilt[f.to - before.length] + 1 / 20);
          snd.play('tick');
        }
      }
    } else {
      const g = state.L.H * 0.55,
        drag = Math.exp(-dt * 1.6);
      f.vx *= drag;
      f.vy = f.vy * drag + g * dt * 0.55;
      f.x += (f.vx + Math.sin(f.t * f.w + f.p) * 60) * dt;
      f.y += f.vy * dt;
      if (f.y > state.L.bas.y - 4) {
        f.y = state.L.bas.y - 4 + (f.p % 1) * 10;
        f.vx = f.vy = 0;
        f.w = 0;
        f.on -= dt * 0.22;
      }
    }
  }
  S.bits = S.bits.filter((f) => f.on > 0);
  if (letters() && pin === null && !calm && S.stay[2] > 2.2 && !S.once && S.gilt[0] < 1) {
    S.once = 1;
    light();
  }
}
