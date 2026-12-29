/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The first picture: who is in it, how they climb up as their photographs come in, and how it runs down the glass when you scroll. */
import { box } from './title.js';
const { min, max, ceil, round, sin, random } = Math,
  clamp = (x, a = 0, b = 1) => min(b, max(a, x)),
  ease = (x) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  };
// how late each pair of columns starts to run
export const delays = (n) => {
  const c = [random() * 0.3];
  for (let i = 1; i < ceil(n / 2) + 1; i++) c.push(clamp(c[i - 1] + (random() - 0.5) * 0.11, 0, 0.34));
  return c;
};
/* `over` slides down in strips and shows what is in px already. t: 0 all of it, 1 none */
export function drip(px, over, t, W, H, late) {
  for (let x = 0; x < W; x++) {
    const y = (max(0, t * 1.36 - late[x >> 1]) ** 1.35 * H * 1.06) | 0;
    for (let q = H - 1, i = q * W + x; q >= y; q--, i -= W) px[i] = over[i - y * W];
  }
}
export class Front {
  constructor(cast, { still, album }) {
    this.cast = cast;
    this.still = still;
    this.album = album;
    this.born = {};
    this.wave = 0;
  }
  /* two plates of letters, made in the workshop; q: how large everything is */
  set({ first, last }, q, W, VH, lip, tall, low) {
    Object.assign(this, { a: first, b: last, q, W, VH, lip, tall, low, f: q * (tall ? 1.5 : 1), born: {} });
    const f = this.f,
      cast = this.cast,
      T = (this.tag = `t${f.toFixed(3)}/`),
      base = {
        w: ceil(260 * f),
        h: ceil(240 * f),
        oy: round(200 * f),
        key: [-0.45, -0.6, 0.62],
        rim: [0.3, 0.7, -0.6],
      },
      S = (o) => ({ ...base, ...o, size: o.size * f });
    cast.title(T);
    const looks = this.album ? [0.5] : [0.5, -0.6];
    const two = (n, pose, o, rank) =>
      looks.forEach((look, i) => {
        cast.want(T + n + i, 'fork', { ...pose, look }, S(o), rank + i * 14);
        // The tiny inscription still sits in front of the crew. A
        // second set of hands over it would cover the narrow stems.
        if (first.h >= 70)
          cast.want(
            `${T}${n}h${i}`,
            'fork',
            { ...pose, look },
            S({ ...o, shadow: false }),
            rank + i * 14 - 0.5,
            true,
          );
      });
    two('a', { hang: 1, gape: 1 }, { yaw: 0.12, size: 1.22, up: 0 }, 1);
    two('b', { hang: 1, gape: 0.5 }, { yaw: -0.1, size: 1, up: 0 }, 2);
    const dog = { yaw: -0.55, size: 1.4, up: 0, ox: round(130 * f) },
      fe = { yaw: -0.5, size: 1.25, up: 0.06 },
      bo = { yaw: -0.3, size: 1.15, up: 0.04 };
    [
      ['c0', 'watchdog', { step: 0.1, gape: 1, crouch: 0.6, hand: 2 }, dog, 3],
      ['c1', 'watchdog', { step: 0.1, gape: 0.2, crouch: 0.6, hand: 1 }, dog, 18],
      ['d0', 'fetch', { sit: 1, look: 0.5, wag: 0.2 }, fe, 4],
      ['d1', 'fetch', { sit: 1, look: 0.5, wag: 1, happy: 1 }, fe, 19],
      ['e0', 'botch', { look: 0.4, whole: true, throws: 1 }, bo, 5],
      ['e1', 'botch', { look: 0.4, whole: true, throws: 1, mood: 'blink' }, bo, 20],
      ['e2', 'botch', { look: 0.4, whole: true, throws: 1, mood: 'glad' }, bo, 21],
    ].forEach(([n, fig, pose, o, r]) => {
      if (!this.album || n.endsWith('0')) cast.want(T + n, fig, pose, S(o), r);
    });
  }
  draw(view, fire, now, pointer) {
    const { a, b, tag: T, q, f, W, VH, lip, tall, low, cast } = this,
      ax = ((W - a.w) / 2) | 0,
      bx = ((W - b.w) / 2) | 0,
      foot = VH - lip,
      by = foot - b.h + round((tall ? (low ? -64 : -82) : 13) * q),
      ay = by - a.h + round((tall ? (low ? 29 : -2) : 26) * q),
      out = [],
      who = pointer.x < 0.5 ? 1 : 0,
      X = (p) => ax + a.w * p,
      h = a.h;
    const put = (n, x, y, o, alt = who) => {
      const im = cast.one(T + n + alt) || cast.one(T + n + '0');
      if (!im) return;
      const t0 = (this.born[n] ??= now),
        t = this.still ? 9 : (now - t0) / 700,
        hold = o.holds && (cast.one(`${T}${n}h${alt}`) || cast.one(`${T}${n}h0`)),
        up = (1 - ease(t - (hold ? 0.4 : 0))) ** 2 * 90 * f,
        bob = o.back ? (sin(now / 900 + x) * 1.6) | 0 : 0;
      out.push({ img: im, x, y: (y + up + bob) | 0, ...o });
      if (hold)
        out.push({ img: NONE, hold, x, y: (y + (1 - ease(t)) * 26 * f) | 0, light: o.light, tint: o.tint });
    };
    put('c', X(0.768), ay + h * 0.55, { back: true, light: 27 }, ((now / 1100) | 0) % 5 === 0 ? 1 : 0);
    put('b', X(0.49), ay + h * 0.56, { back: true, light: 29, tint: 0, holds: true });
    put('a', X(0.232), ay + h * 0.74, { back: true, light: 31, tint: 0, holds: true });
    this.robot = { x: tall ? W * 0.2 : max(24, ax + 8 * q), y: foot - (tall ? 26 : 22) * f, r: 34 * f };
    this.dog = { x: tall ? W * 0.84 : min(W - 24, ax + a.w - 8 * q), y: foot + 5 * f, r: 28 * f };
    put('e', this.robot.x, this.robot.y, { front: true }, now < this.wave ? 2 : now % 4300 < 160 ? 1 : 0);
    put(
      'd',
      this.dog.x,
      this.dog.y,
      { front: true },
      now < this.wave || pointer.x > 0.8 || ((now / 2600) | 0) % 3 === 0 ? 1 : 0,
    );
    box(view, { fire, lip, first: { img: a, x: ax, y: ay }, last: { img: b, x: bx, y: by }, folk: out });
  }
  /* who is under this pixel */
  hit(x, y, now) {
    for (const n of ['robot', 'dog']) {
      const o = this[n];
      if (o && Math.abs(x - o.x) < o.r && y < o.y + 6 && y > o.y - o.r * 2.4) {
        this.wave = now + 1500;
        return n;
      }
    }
    return null;
  }
}
const NONE = { w: 0, h: 0, ox: 0, oy: 0, d: [] };
