/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One step of time, and how fine the picture is.
import { state } from './state.js';
import { mix, clamp, smooth } from './pen.js';
import { WAY, road } from './acts.js';
import { root, canvas, pin, calm, stops, LAST } from './goldleaf.js';
import { G, gl, pK, S, buf, snd, buffers } from './desk.js';
import { build, bombB } from './sheet.js';
import { bombAt, mind } from './bomb.js';

export function size() {
  const w = canvas.clientWidth || innerWidth,
    h = canvas.clientHeight || innerHeight;
  if (!w || !h) return false;
  const d = Math.min(S.dpr, Math.sqrt(2450000 / (w * h))) * S.q,
    pw = Math.round(w * d),
    ph = Math.round(h * d);
  if (state.W === w && state.H === h && buf?.w === pw && buf.h === ph) return true;
  const re = state.W !== w || state.H !== h;
  state.W = w;
  state.H = h;
  canvas.width = pw;
  canvas.height = ph;
  buffers(pw, ph);
  if (re) build();
  G.bind(0, G.tN);
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, buf.fs[2]);
  gl.viewport(0, 0, pw, ph);
  G.set(pK, { uRes: [state.W, state.H], uDpr: pw / state.W, uSide: 0, tN: 0 });
  G.tri();
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  if (re && bombB) {
    const b = bombAt();
    bombB.style.cssText = `left:${b.x - b.r}px;top:${b.y - b.r}px;width:${b.r * 2}px;height:${b.r * 2}px`;
  }
  return true;
}

export const far = () => Math.max(1, root.scrollHeight - innerHeight);
export function step(dt, elapsed = dt) {
  S.T += dt;
  S.dt = dt;
  if (pin === null && LAST > 0) {
    const p = clamp(scrollY / far()) * LAST,
      i = Math.min(LAST - 1, Math.floor(p)),
      f = p - i;
    S.U = i + mix(f, smooth(0.04, 0.96, f), 0.8);
    if (calm) S.U = Math.round(p);
  }
  const k = calm || pin !== null ? 1 : 1 - Math.exp(-elapsed * 7.5),
    was = S.cam;
  S.u += (S.U - S.u) * k;
  if (Math.abs(S.U - S.u) < 1e-4) S.u = S.U;
  const i = Math.min(WAY.length - 2, Math.floor(S.u));
  S.cam = mix(WAY[i], WAY[i + 1], S.u - i);
  S.speed = elapsed > 0 ? Math.abs(S.cam - was) / elapsed : 0;
  S.grow = Math.min(9, S.grow + dt * 0.62);
  for (const j of [0, 1])
    S.tilt[j] +=
      (S.want[j] +
        (calm ? 0 : Math.sin(S.T * (0.31 + j * 0.12) + j) * 0.06 + Math.sin(S.cam * 0.5 + j * 2) * 0.14) -
        S.tilt[j]) *
      k;
  S.lean = road(state.L, S.cam + 7.6) + S.tilt[0] * 0.22 * (1 - smooth(4.2, 5, S.u));
  stops.forEach((e, j) => {
    const d = Math.abs(S.u - j),
      at = Math.round(S.u) === j ? 1 : 0,
      q = (S.show[j] =
        calm || pin !== null
          ? at
          : clamp(S.show[j] + Math.sign(at - S.show[j] || 0) * elapsed * (at ? 4.6 : 6.2))),
      v = at ? smooth(0.35, 1, q) : smooth(0.4, 1, q);
    if (d < 0.3) S.stay[j] += dt;
    else if (d > 0.8) S.stay[j] = 0;
    e.style.opacity = v;
    e.classList.toggle('on', v > 0.5);
  });
  if (!document.activeElement?.closest('.books'))
    S.read = S.stay[4] > 0.6 && Math.abs(S.u - 4) < 0.4 ? Math.floor(S.stay[4] / 3.4) % 5 : -1;
  mind(dt);
  snd.at(S.u, S.boom !== null && S.boom < 1);
}
