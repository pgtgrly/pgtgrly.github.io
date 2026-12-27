/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio’s two, their workshop, and the gold leaf that sticks to a finger.
import { state } from './state.js';
import { mix, clamp, smooth } from './pen.js';
import { bay } from './acts.js';
import { S, stage } from './desk.js';
import { letters, court } from './heraldry.js';
import { apps } from './apps.js';
import { bombAt } from './bomb.js';

export function studio(v) {
  const b = bombAt(),
    t = S.T,
    r = b.r,
    k = (r / 64) * v,
    gone = S.boom !== null,
    back = gone ? smooth(4.9, 5.6, S.boom) : 1,
    wob = S.fuse !== null ? Math.sin(t * 38) * 0.05 * smooth(0.4, 2.2, S.fuse) : Math.sin(t * 1.4) * 0.02,
    p = (n, x, y, kk, o, top) => stage.page(n, x, y, kk, { py: 0.5, ...o }, top);
  if (v < 0.02) return;
  if (!letters()) {
    if (apps.app) p('roundel', b.x, b.y, k * 0.51, { rot: wob * 1.3 + (S.shine || 0) });
  } else {
    p('mark', b.x, b.y, k, { rot: wob * 0.3 });
    if (back > 0) {
      const c = Math.cos(wob),
        s = Math.sin(wob);
      p(
        'bomb',
        b.x,
        b.y,
        k * back * (S.fuse !== null ? 1 + 0.05 * Math.sin(t * 30) * smooth(1, 2.3, S.fuse) : 1),
        { rot: wob },
      );
      const dx = 15 * 2 * k * back,
        dy = -16.5 * 2 * k * back;
      p(
        'star',
        b.x + dx * c + dy * s,
        b.y - dx * s + dy * c,
        k * back * 1.18 * (S.fuse !== null ? 1.15 + 0.35 * Math.sin(t * 27) : 1 + 0.05 * Math.sin(t * 5)),
        { rot: t * (S.fuse !== null ? 7 : 0.6), lit: S.fuse !== null ? 1 : 0 },
      );
    }
    if (gone) {
      const q = S.boom;
      if (q < 6) p('soot', b.x, b.y, k * 1.0, { a: 0.85 * smooth(6, 3, q) * smooth(0, 0.1, q) });
      if (q < 0.75)
        p(
          'burst',
          b.x,
          b.y,
          k * 1.25 * smooth(-0.04, 0.16, q) * (1 + q * 0.25),
          { rot: q * 0.5, a: 1 - smooth(0.35, 0.75, q) },
          true,
        );
      if (q > 0.12 && q < 2.6)
        for (let i = 0; i < 7; i++) {
          const a = i * 0.9 + 0.3,
            z = q - 0.12;
          p(
            'puff',
            b.x + Math.cos(a) * r * (0.5 + z * 0.8),
            b.y + Math.sin(a) * r * (0.4 + z * 0.5) - z * 26,
            k * (0.35 + z * 0.28),
            { a: clamp(z * 8) * (1 - smooth(1.2, 2.4, z)) * 0.95, rot: z * 0.5 + i },
            true,
          );
        }
    }
  }
  // Botch, with a light, and Fetch, who would rather have the stick
  const fk = (state.L.bas.h / (state.L.tall ? 480 : 300)) * v,
    fx = state.L.tall ? b.x - r * 1.65 : b.x - r * 1.72,
    sc = S.scare;
  stage.walk('botch', fx, state.L.bas.y, fk, {
    id: 'botch',
    duck: sc,
    flipB: S.joy ? 2.2 + 0.4 * Math.sin(t * 13) : 1.05 + 0.06 * Math.sin(t * 1.7),
    flipF: S.joy ? -2.2 - 0.4 * Math.sin(t * 13) : undefined,
    seed: 1,
  });
  stage.walk('fetch', state.L.tall ? b.x + r * 1.55 : fx - 175 * fk, state.L.bas.y, fk * 0.86, {
    id: 'fetch',
    flip: state.L.tall ? 1 : 0,
    duck: sc,
    glad: S.joy,
    seed: 2,
  });
  if (sc < 0.3 && !S.joy) {
    stage.page('brush', fx + 92 * fk, state.L.bas.y - 148 * fk, fk * 0.62, {
      rot: -0.55 + 0.06 * Math.sin(t * 1.7),
      py: 0.1,
    });
    stage.page(
      'star',
      fx + 92 * fk + 46 * fk,
      state.L.bas.y - 148 * fk - 74 * fk,
      fk * 0.5 * (1 + 0.12 * Math.sin(t * 21)),
      { rot: t * 3, py: 0.5 },
    );
  }
  if (!state.L.tall) {
    stage.walk(
      letters() ? 'scribe' : court().kind,
      state.L.bas.x0 + (state.L.bas.x1 - state.L.bas.x0) * 0.93,
      state.L.bas.y,
      fk * 0.92 * (letters() ? 1 : 182 / court().h),
      {
        id: 'by',
        duck: sc,
        seed: 4,
        flipF: S.joy ? -2 - 0.3 * Math.sin(t * 12) : undefined,
        flipB: S.joy ? 2 + 0.3 * Math.sin(t * 12) : undefined,
      },
    );
  }
}
export function gold() {
  for (const f of S.bits) {
    let x = f.x,
      y = f.y;
    if (f.to > 0) {
      const q = bay(state.L, f.to),
        k = state.L.room.k,
        [X, Y] = stage.see(q.x + f.ox * 48 * k, q.y + (68 + f.oy * 44) * k, q.s),
        u = clamp(f.t / f.d),
        e = 1 - (1 - u) ** 2;
      if (f.t > f.d) continue;
      const mx = mix(f.x, X, 0.5) + f.bend * state.W * 0.35,
        my = Math.min(f.y, Y) - state.H * 0.12;
      x = (1 - e) * (1 - e) * f.x + 2 * e * (1 - e) * mx + e * e * X;
      y = (1 - e) * (1 - e) * f.y + 2 * e * (1 - e) * my + e * e * Y;
    }
    stage.page(
      'flake',
      x,
      y,
      f.k,
      { rot: f.p + f.t * f.w * 0.4, py: 0.5, kx: Math.cos(f.t * f.w + f.p) || 0.1, a: clamp(f.on * 1.4) },
      true,
    );
  }
}
// the hand
export function hand(V) {
  if (V.e < 0.01) return;
  const k = state.L.tall ? 0.5 : clamp((state.L.fh / 552) * 0.6, 0.4, 1),
    x = V.X + (state.L.tall ? 6 : 4) * k,
    y = V.Y + (1 - smooth(0.35, 1, V.e)) * state.L.H * 0.55,
    r = state.L.tall ? 0.18 : 0.12;
  const F = state.L.tall ? 3 : 2;
  stage.page('cuff', x + 104 * k, y + 176 * k, k * 0.92, { rot: r + 0.04, py: 0.96, free: F }, true);
  stage.page('handFront', x, y, k, { px: 212 / 420, py: 1 - 205 / 420, rot: r, free: F }, true);
  if (V.e > 0.98)
    stage.walk('moth', x - 14 * k, y - 78 * k, k * 0.62, { rest: 1, seed: 1, id: 'last' }, true);
}
