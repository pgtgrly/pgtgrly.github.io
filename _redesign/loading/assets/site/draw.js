/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One picture.
import { state } from './state.js';
import { mix, smooth } from './tube.js';
import { pen, blank } from './things.js';
import { fixed, still, G, W, pl, folk, out, two, look, sizeAt, K, pal, rate } from './stage.js';
import { aim } from './places.js';
import { PAGE } from './text.js';

const NEVER = -400; // below everything: nothing is cut off

/* one picture */
export const taps4 = new Float32Array(24),
  hand4 = new Float32Array(4);
export function draw(dt) {
  G.size(state.w, state.h, sizeAt || dprNow());
  aim();
  const see = pl.L.map(
      (L) =>
        L.x + L.w + 3 > state.cam.x - state.cam.wide &&
        L.x - 3 < state.cam.x + state.cam.wide &&
        Math.abs(L.y + 4 - state.cam.y) < (state.cam.tall / 2) * 1.6 + 6 &&
        state.p > L.t0 - 0.01,
    ),
    far = state.cam.px < 26;
  const moving = blank(),
    y = pen(moving, { x: 0, y: 0, z: 0 });
  for (const m of W.movers)
    if (see[m.k] && state.p > m.a && Math.abs(m.X.x - state.cam.x) < state.cam.wide + 4) {
      y.X = { x: m.X.x, y: m.X.y, z: m.X.z, g: smooth(m.a, m.a + 0.006, state.p) };
      m.f(y, state.now, state.p, W);
    }
  // a fire that is being listened to
  if (W.hot && W.hot.kind === 'talk') {
    const f = W.talks[W.hot.i];
    if (f && state.p > 0.2) {
      y.X = { x: f.x, y: f.y, z: f.z };
      const k = W.hot.k;
      for (let i = 0; i < 16; i++) {
        const u = (state.now * 0.8 + i / 16) % 1;
        y.ball(
          0.1 * Math.sin(i * 2.4 + state.now * 2) * (1 - u),
          0.1 + u * 1.15 * k,
          0.08 * Math.cos(i * 1.7),
          0.17 * (1 - u) * k,
          u < 0.3 ? '#ffd27a' : '#ff8a2a',
          { em: 0.9 * (1 - u * 0.5), h: 0.24 * (1 - u) * k },
        );
      }
    }
  }
  y.X = { x: 0, y: 0, z: 0 };
  for (const f of W.fires)
    if (see[f.k] && state.p > f.a) {
      const g = smooth(f.a, f.a + 0.005, state.p);
      for (let i = 0; i < 6; i++) {
        const u = (state.now * 1.1 + i / 6 + f.x) % 1,
          r = 0.13 * f.s * (1 - u) * g;
        y.p(
          3,
          f.x + 0.045 * f.s * Math.sin(state.now * 5 + i * 2 + f.x) * (1 - u * 0.5),
          f.y + 0.02 + u * 0.42 * f.s,
          f.z + 0.03 * Math.cos(i * 2),
          r,
          r * 1.9,
          r,
          u < 0.25 ? '#ffe08a' : u < 0.6 ? '#ffa03c' : '#f0602a',
          { em: 0.95 - u * 0.3 },
        );
      }
    }
  const lamps = W.lamps.slice();
  if (W.hot) {
    const l = W.hot.kind === 'talk' ? W.talks[W.hot.i] : W.posts[W.hot.i],
      k = W.hot.k;
    if (l)
      lamps.push(
        l.x,
        l.y + 0.45,
        0.6,
        2.1 * k,
        1.5 * k,
        0.85 * k,
        0.38 * k,
        0.2,
        -2,
        l.y - 0.5,
        l.y + 1.9,
        0,
      );
  }
  const n = folk.paint(state.p, state.now, dt, see, state.cam, moving, y, state.cam.px * 0.4),
    end = pl.end;
  let away = null,
    outN = 0;
  if (state.cam.flat > 0.3 || state.p > 0.9) {
    away = blank();
    const q = pen(away, { x: 0, y: 0, z: 0 });
    out.paint(q, state.now, end, smooth(0.93, 0.968, state.p));
    outN = out.crowd(q, state.now, end, W.hand);
  }
  state.taps.forEach((a, i) => {
    if (i < 6) taps4.set([a.x, a.y, state.now - a.at, state.now - a.at < 2.2 ? 1 : 0], i * 4);
  });
  hand4.set([W.hand[0], W.hand[1], W.hand[2], 0]);
  G.draw({
    cam: state.cam,
    p: state.p,
    t: state.now,
    h: state.h,
    show: see.map((s, k) => s && { k, part: far ? 0.55 : 1 }).filter(Boolean),
    moving,
    folk: folk.buf,
    folkN: n,
    lamps,
    pal,
    K,
    row: pl.L[6].y,
    rate,
    page: PAGE,
    taps: taps4,
    sway: [look.x, look.y],
    hand: hand4,
    cut: two
      ? mix(mix(-1.15, -24, smooth(0.553, 0.572, state.at)), NEVER, smooth(0.25, 0.75, state.cam.flat))
      : NEVER,
    out: out.buf,
    outN,
    away,
  });
}
// as sharp as the machine can manage
const dprNow = () => {
  const d = Math.min(devicePixelRatio || 1, 2);
  if (fixed || still) return d;
  return Math.min(d, Math.sqrt(3.6e6 / (state.w * state.h)));
};
