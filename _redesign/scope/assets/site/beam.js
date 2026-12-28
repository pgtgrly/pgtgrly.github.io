/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One whole trip of the beam: the figure first, then the words. Knobs, magnet, hum and bang are all just more voltage.
import { Loop, box } from './signal.js';
import { NN, S, w, N, seen } from './box.js';
import { state } from './state.js';
import { band, FIGS } from './page.js';
import { writing } from './writing.js';
import * as F from './figures.js';
import { clamp, smooth, mix, noise } from './kit/shape.js';
import { list } from './words.js';

/* one whole trip of the beam: the figure first, then the words */
const A = new Loop(NN);
const B = new Loop(NN);
export const out = { n: NN, z: new Float32Array(NN), fx: new Float32Array(NN), fy: new Float32Array(NN) };
state.used = NN;
state.hover = null;
state.bx = 0;
state.by = 0;
state.vx = 0;
state.vy = 0;
// what the studio's figure has to know, in its own measure: where the pointer is, and how far a sweep has got
const toStudio = (pl) => {
  const own = (x, y) => [(x - pl.x) / pl.k, (y - pl.y) / pl.k],
    { TW } = state.L;
  w.hand = magnet.on ? own(magnet.x, magnet.y) : null;
  w.front = state.sweep ? own(mix(-TW - 0.6, TW + 0.6, state.sweep.p), 0)[0] : null;
  S[1].was = list[state.sweep?.from] ?? null;
};
function trip(i, loop) {
  const txt = band ? null : writing(i).l,
    room = NN - (txt ? txt.n : 0),
    spare = state.hover && i === state.current ? 190 : 0,
    pl = state.L.at[i];
  loop.reset();
  if (i === 0) F.name(S[0], w, loop, room - 40 - spare, pl);
  else {
    if (i === 1) toStudio(pl);
    const P = F[FIGS[i]](S[i], w);
    let len = 0;
    for (const s of P) {
      for (let j = 1; j < s.p.length; j++)
        len += Math.hypot(s.p[j][0] - s.p[j - 1][0], s.p[j][1] - s.p[j - 1][1]);
    }
    const ds = Math.max(0.018, (len * pl.k) / Math.max(100, room - 60 - spare - P.length * 15));
    for (const s of P) loop.trace(s.p, s.b * 0.075, ds, 0.0006, 3, pl);
  }
  const drawn = loop.k;
  if (spare) {
    const e = state.hover.r;
    loop.trace(
      box(e[0] - 0.1, e[1] - 0.06, e[2] + 0.2, e[3] + 0.12, 0.1),
      0.11 + 0.03 * Math.sin(w.t * 11),
      0.06,
    );
  }
  while (loop.k < room) loop.put(loop.px, loop.py, 0);
  if (txt) {
    loop.x.set(txt.x, room);
    loop.y.set(txt.y, room);
    loop.z.set(txt.z, room);
  }
  return drawn;
}
export function compose(pos, traceOnly = false) {
  const i = clamp(Math.floor(pos + 1e-4), 0, N - 1),
    f = clamp(pos - i),
    e = smooth(0.12, 0.88, f);
  state.used = trip(i, A);
  // No photons are deposited on the warm-up frames of a still.
  // The final two actual traces still run the voltage integrator.
  if (traceOnly) return;
  if (e > 0.001 && i < N - 1) {
    trip(i + 1, B);

    for (let j = 0; j < NN; j++) {
      const g = j / NN,
        a = clamp(e * 1.5 - g * 0.5 * 1),
        s = a * a * (3 - 2 * a),
        x = mix(A.x[j], B.x[j], s),
        y = mix(A.y[j], B.y[j], s),
        r = Math.sin(s * Math.PI) * 0.55;
      A.x[j] = x + Math.sin(y * 1.1 + w.t * 2) * r;
      A.y[j] = y + Math.sin(x * 0.9 - w.t * 2.3) * r * 0.8;
      A.z[j] = mix(A.z[j], B.z[j], s) * (1 - 0.45 * Math.sin(s * Math.PI));
    }
  }
  // knobs, the magnet in your hand, noises, faults: all just more voltage
  const { TW } = state.L,
    ca = Math.cos(seen.turn),
    sa = Math.sin(seen.turn),
    sw = seen.sweep,
    gx = seen.width,
    gy = seen.height,
    mg = magnet.k * (state.current === 1 ? 0.2 : 1), // the two of them don't care to be bent
    mx = magnet.x,
    my = magnet.y,
    wake = state.warmup < 1 ? smooth(0.0, 0.28, state.warmup) : 1,
    open = state.warmup < 1 ? smooth(0.22, 0.75, state.warmup) : 1,
    cx = state.off ? 1 - smooth(0.0, 0.16, state.off) * (1 - smooth(1.0, 1.35, state.off)) : 1,
    cy = state.off ? 1 - smooth(0.0, 0.08, state.off) * (1 - smooth(0.85, 1.1, state.off)) : 1,
    bang = state.boom;
  if (!Number.isFinite(state.bx + state.by)) state.bx = state.by = state.vx = state.vy = 0; // one bad number must not put it out for good
  const K = 0.52,
    C = 0.92;
  for (let j = 0; j < NN; j++) {
    let x = A.x[j],
      y = A.y[j],
      z = A.z[j];
    if (bang > 0) {
      const h = Math.sin(j * 12.9898) * 43758.5453,
        r = h - Math.floor(h),
        g = noise(j * 0.02, 3, 1),
        d = bang * (0.6 + 2.2 * r);
      x += (x - state.L.at[1].x) * d * 0.5 + g * d * 2.2 + (r - 0.5) * d;
      y += (y - state.L.at[1].y) * d * 0.5 + noise(j * 0.02, 9, 4) * d * 2.0 + (r - 0.5) * d;
    }
    if (mg > 0.001) {
      const dx = x - mx,
        dy = y - my,
        r2 = dx * dx + dy * dy,
        a = mg * Math.exp(-r2 / 1.5) * (j < state.used ? 1 : 0.0);
      x += (-dy * 0.55 + dx * 0.5) * a;
      y += (dx * 0.55 + dy * 0.5) * a;
    }
    if (state.buzz > 0.003) {
      y += Math.sin(j * 0.011 + w.t * 90) * state.buzz * 0.05;
    }
    if (sw > 0.001) x = mix(x, ((j / NN) * 2 - 1) * TW * 0.96, sw);
    x *= gx;
    y *= gy;
    const X = x * ca - y * sa,
      Y = x * sa + y * ca;
    x = X * open * cx;
    y = Y * mix(open, 1, 0) * open * cy;
    if (cx < 0.02 && cy < 0.02) z = 0.00035;
    state.vx += (x - state.bx) * K - state.vx * C;
    state.bx += state.vx;
    state.vy += (y - state.by) * K - state.vy * C;
    state.by += state.vy;
    out.fx[j] = state.bx;
    out.fy[j] = state.by;
    out.z[j] = z * wake;
  }
}
export const magnet = { x: 0, y: 0, k: 0, on: 0 };
export const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
