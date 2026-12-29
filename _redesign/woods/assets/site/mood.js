/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the wood is seen at this hour, how it answers the hand, and one step of time.
import { clamp, mix, smooth, rng, TAU } from './kit/shape.js';
import { frame } from './see.js';
import { COLS } from './stuff.js';
import { before, tiles, speller } from './speller.js';
import { apps } from './apps.js';
import { puffAt } from './plant.js';
import { band, pin, calm, memo, SELF, DAY } from './woods.js';
import { shortBank, tall, V } from './stage.js';
import { aim, ray, ground, turnq, mulq } from './things.js';
import { voice, puffSound } from './voice.js';
import { hand, wake } from './scene.js';

/* the state of the day */
export const S = {
  u: pin ?? band ?? 0,
  T: 40,
  open: 1,
  plain: memo.get('plain') === '1',
  still: 0,
  rush: 0,
  look: [0.5, 0.5],
  lookT: [0.5, 0.5],
  att: 0,
  gaze: [0, 0],
  hand: null,
  lids: new Float32Array(6),
  dev: 0,
  born: 0,
  since: 0,
  bang: null,
  drift: 0,
  spelt: before.length, // how many letters lie there
  found: false,
  dyaw: 0,
  dpitch: 0,
  cur: 0,
  clock: 0,
};
if (S.plain) S.open = 0;
export const mouse = { x: 0, y: 0, on: false, touch: false },
  scatter = (() => {
    const r = rng(88);
    return Array.from({ length: 2600 }, () => {
      const a = r() * TAU,
        y = r() * 2 - 1,
        q = Math.sqrt(1 - y * y);
      return { d: [q * Math.cos(a), y, q * Math.sin(a)], m: r(), k: r(), j: r(), t: r() * COLS };
    });
  })();
export const PF = puffAt(),
  tileAt = (() => {
    const v = V[2],
      fr = frame(v.yaw, v.pitch),
      out = [];
    const few = Math.min(1, 5 / COLS), // five at full size, or more of them smaller
      part = (i) => (COLS > 1 ? i / (COLS - 1) : 0.5);
    for (let i = 0; i < COLS; i++) {
      aim(v.yaw, v.pitch, v.fov);
      const nx = tall ? mix(-0.74, 0.74, part(i)) : mix(shortBank ? 0.2 : 0.03, 0.86, part(i)),
        ny = tall ? 0.57 + 0.03 * Math.sin(i * 2) : -0.5 + 0.03 * Math.sin(i * 2.1),
        p = ground(ray(nx, ny)) || [0, 0, 0];
      out.push({
        p: [p[0], p[1] + 0.05, p[2]],
        q: mulq(
          turnq(fr.R, 0.62 + 0.05 * Math.sin(i * 3)),
          turnq([0, 1, 0], -v.yaw + 0.1 * Math.sin(i * 2.7 + 1)),
        ),
        s: (tall ? 0.115 : 0.092) * few,
      });
    }
    return out;
  })();
export const bang = () => {
  if (apps.app !== speller || !tiles.length) {
    S.drift = 1;
    wake();
    return;
  }
  if (S.bang && S.bang.t < 7) return;
  S.bang = { t: 0, from: S.spelt };
  S.pop = 1;
  puffSound();
  wake();
};
// the shape a bang has in a drawing
export const spike = (a, y) => {
  const k = 8,
    f = Math.abs((((((a / TAU) * k + 0.5) % 1) + 1) % 1) - 0.5) * 2;
  return 0.52 + 0.6 * f ** 1.15;
};

export const level = () => {
  const u = S.u,
    i = Math.round(u),
    far = Math.abs(u - i),
    k = 1 - smooth(0.1, 0.26, far),
    o = {};
  SELF.forEach((n, j) => (o[n] = DAY[i][j] * k * S.open * (1 - 0.55 * S.rush)));
  o.lid = DAY[i][10] * k * S.open;
  o.k = k * S.open;
  o.vis = 1 - smooth(0.29, 0.42, far);
  return o;
};
export function advance(dt) {
  if (calm) {
    const i = Math.round(S.u);
    if (i !== S.cur) {
      S.cur = i;
      S.hand = null;
    }
    S.open = S.plain ? 0 : 1;
    S.dev = 1;
    S.lids.fill(level().lid * 0.92);
    return;
  }
  S.T += dt;
  S.since += dt;
  S.open += ((S.plain ? 0 : 1) - S.open) * (1 - Math.exp(-dt / 1.1));
  S.dev = Math.min(1, S.dev + dt / 2.4);
  const i = Math.round(S.u);
  if (i !== S.cur) {
    S.cur = i;
    S.since = 0;
    S.hand = S.queue = null;
  }
  S.rush *= Math.exp(-dt / 1.6);
  S.still += dt;
  const want = S.open * smooth(1.2, 7, S.still) * (mouse.on ? 1 : 0.8) * (i === 0 ? 0.6 : 1);
  S.att += (want - S.att) * (1 - Math.exp(-dt / (want < S.att ? 0.5 : 1.2)));
  if (!mouse.on && S.still > 3) {
    const d = [
      [0.3, 0.55],
      [0.62, 0.4],
      [0.62, 0.45],
      [0.5, 0.5],
      [0.5, 0.5],
      [0.55, 0.5],
      [0.4, 0.6],
    ][i];
    S.lookT = [d[0] + 0.12 * Math.sin(S.T * 0.13), d[1] + 0.1 * Math.cos(S.T * 0.11)];
  }
  S.look = S.look.map((v, k) => v + (S.lookT[k] - v) * (1 - Math.exp(-dt / 0.5)));
  const L_ = level(),
    gx = mouse.on ? mouse.x : 0.8 * Math.sin(S.T * 0.19),
    gy = mouse.on ? mouse.y : 0.3 * Math.sin(S.T * 0.13) - 0.2;
  S.gaze = S.gaze.map((v, k) => v + (clamp([gx, gy][k], -1, 1) - v) * (1 - Math.exp(-dt / 0.45)));
  for (let k = 0; k < 6; k++) {
    const b = (S.T * 0.13 + k * 0.37) % 1,
      wink = 1 - smooth(0.955, 0.97, b) * (1 - smooth(0.985, 1, b)),
      to = L_.lid * smooth(0.6 + k * 1.1, 2.4 + k * 1.1, S.since) * wink;
    S.lids[k] += (to - S.lids[k]) * (1 - Math.exp(-dt / (to < S.lids[k] ? 0.1 : 0.5)));
  }
  if (S.hand) {
    const h = S.hand;
    h.t = (h.t || 0) + dt;
    h.r += dt * 1.5;
    const to = h.out || h.t > 7 ? 0 : 1;
    h.k = (h.k || 0) + (to - (h.k || 0)) * (1 - Math.exp(-dt / (to ? 0.5 : 0.8)));
    if (!to && h.k < 0.02) {
      S.hand = null;
      if (S.queue) {
        const q = S.queue;
        S.queue = null;
        hand(q);
      }
    }
  }
  S.drift = Math.max(0, S.drift - dt * 1.4);
  S.pop = Math.max(0, (S.pop || 0) - dt * 0.8);
  if (S.bang) {
    S.bang.t += dt;
    if (S.bang.t > 14) S.bang = null;
  }
  if (
    i === 2 &&
    apps.app === speller &&
    tiles.length &&
    !S.bang &&
    !S.auto &&
    S.since > 3.2 &&
    !S.plain &&
    pin == null &&
    !calm
  ) {
    S.auto = true;
    bang();
  }
  S.clock += dt;
  if (S.up?.gone) S.up.gone += dt;
  voice(dt, L_);
}
