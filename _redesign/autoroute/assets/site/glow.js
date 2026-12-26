/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Light running along the tracks, and the wire that finds its way to where you point.
import { state } from './state.js';
import { SPEC } from './bench.js';
import { NETS } from './shade.js';
import { C } from './main.js';
import { B, S, E, lamps, ptr, lv, cam } from './stage.js';

/* ---------- lamps, wires and the meter ---------- */
export function glow(dt) {
  const N = S.net.image.data,
    near = Math.round(state.u);
  lamps.length = 0;
  const add = (x, y, z, c, i, rad) => {
    const dx = x - cam.x,
      dz = z - cam.z;
    if (i > 0.3) lamps.push({ x, y, z, c, i, r: rad, k: i / (500 + dx * dx + dz * dz) });
  };
  for (const p of B.parts) {
    const s = SPEC[p.kind];
    if (!s.lamp) continue;
    const l = lv[p.sec] * p.live * (p.off ? 0 : 1);
    if (p.kind === 'valve') {
      const w = l * (0.85 + 0.15 * Math.sin(state.time * 7.3) * Math.sin(state.time * 3.1));
      S.on(p, w);
      add(p.X, 12, p.Z, '#ff6a1c', w * 260, 6);
    } else if (p.kind === 'bulb') {
      const w = l * (0.92 + 0.08 * Math.sin(state.time * 9.1));
      S.on(p, w * w);
      add(p.X, 13, p.Z, '#ffb45a', w * w * 620, 7);
    } else {
      const q = p.seed * 9,
        k =
          state.odd === 'dance' || state.odd === 'hue'
            ? 0.5 + 0.5 * Math.sin(state.time * 9 - p.x * 0.09 - p.z * 0.05)
            : q < 3
              ? 0.8
              : q < 5
                ? 0.25 + 0.75 * (Math.sin(state.time * (1.2 + q * 0.3) + q * 9) > 0)
                : q < 7
                  ? 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(state.time * 1.6 + q * 7))
                  : 0.2 + 0.8 * Math.max(0, Math.sin(state.time * 2.6 - p.x * 0.12 - p.z * 0.1)) ** 3,
        b = l * (state.still ? 0.85 : k) * (p.kick = Math.max(1, (p.kick || 1) * Math.exp(-dt * 3)));
      S.on(p, b);
      add(
        p.X,
        p.y + (p.kind === 'led' ? 6 : 1.4),
        p.Z,
        p.hue || '#fff0d8',
        b * (p.kind === 'led' ? 95 : 26),
        p.kind === 'led' ? 4 : 2,
      );
    }
  }
  const c = S.can.position;
  if (state.over != null) add(c.x, 15, c.z, '#ffcf8a', 80 + state.over * 420, 6);
  else add(c.x, 15, c.z, '#ffcf8a', 46 * lv[2], 6);
  S.heat.value =
    state.over != null
      ? 1 + state.over * 5 + Math.random() * state.over * 3
      : 0.75 + 0.25 * Math.sin(state.time * 2);
  const bs = B.big;
  add(bs.screen[0], 13, bs.screen[1] + 8, '#ff9a2e', 210 * lv[3], 12);
  if (ptr.in && !state.still && ptr.type !== 'touch' && !ptr.over)
    lamps.push({ x: ptr.g[0], y: 9, z: ptr.g[1], c: '#fff1da', i: 150, r: 6, k: 9 });
  S.lamps(lamps, cam.x, cam.z);
  const put = (i, a, b, c2, d, col, m, sp) => {
      const o = i * 4,
        q = (NETS + i) * 4;
      N[o] = a;
      N[o + 1] = b;
      N[o + 2] = c2;
      N[o + 3] = d;
      N[q] = col[0] * m;
      N[q + 1] = col[1] * m;
      N[q + 2] = col[2] * m;
      N[q + 3] = sp;
    },
    col = (n) =>
      (n.col ||=
        n.bus >= 0 || n.w > 0.7
          ? [1, 0.6, 0.16]
          : n.b.p?.hue
            ? (C.set(n.b.p.hue), [C.r * 0.8 + 0.06, C.g * 0.8 + 0.06, C.b * 0.8 + 0.06])
            : [
                [0.2, 1, 0.55],
                [1, 0.66, 0.2],
                [0.35, 0.85, 1],
              ][n.id % 3]);
  if (state.odd === 'hue' && state.oddT < 0.1) for (const n of B.nets) n.col = null;
  for (const n of B.nets) {
    const l =
      n.bus >= 0
        ? n.bus
          ? lv[n.bus - 1]
          : E.fuse && !E.open[0]
            ? 1
            : 0.7
        : lv[n.sec] * (n.a.p ? n.a.p.live : 1);
    if (n.front < 900) {
      n.front += dt * (n.bus >= 0 ? 190 : 110) * (l > 0.05 ? 1 : 0);
      if (n.front > n.len + 4) n.front = 1e3;
    }
    n.fl = (n.fl || n.id * 0.37) + dt * (n.bus >= 0 ? 1.3 : 0.5 + (n.id % 5) * 0.14) * state.back * (0.2 + l);
    put(n.id, l * (n.bus >= 0 ? 1.1 : 0.9), n.front, n.cut, n.fl % 1, col(n), 1, n.bus >= 0 ? 0.045 : 0.07);
  }
  for (let k = 0; k < 8; k++)
    put(
      310 + k,
      (k + Math.floor(state.time * 3)) % 4 === 0
        ? lv[near === 4 ? 4 : 1] * 0.9
        : lv[near === 4 ? 4 : 1] * 0.22,
      1e3,
      -1,
      (state.time * (1 + k * 0.13)) % 1,
      k % 2 ? [0.25, 1, 0.6] : [1, 0.7, 0.25],
      1,
      0.16,
    );
  if (state.probe) put(state.probe.id, 1.5, 1e3, -1, (state.time * 1.6) % 1, [0.75, 0.95, 1], 1, 0.09);
  S.net.needsUpdate = true;
  const v = state.probe?.pts ? E.v[near] : E.v[0];
  state.volts += (v - state.volts) * (1 - Math.exp(-dt * 8));
  S.digits(state.volts.toFixed(2));
  S.oled.material.uniforms.uLev.value = S.die.material.uniforms.uLev.value = 1;
  S.oled.material.uniforms.uLev.value = lv[3];
  S.die.material.uniforms.uLev.value = lv[4];
  S.oled.material.uniforms.uVoice.value = 0.55 + 0.45 * Math.sin(state.time * 0.9);
}
// a wire that finds its way to wherever you point
export function follow() {
  if (!ptr.in || state.still || ptr.type === 'touch' || ptr.part || ptr.tile || ptr.over) {
    if (state.probe) {
      state.probe = null;
      state.wires = true;
    }
    return;
  }
  const [x, z] = ptr.g;
  if (state.probe && Math.hypot(state.probe.x - x, state.probe.z - z) < 0.45) return;
  const from = (() => {
    let best = null,
      m = 1e9;
    const near = Math.round(state.u);
    for (const p of B.parts) {
      if (p.sec !== near || p.kind === 'jack') continue;
      SPEC[p.kind].pins.forEach((_, i) => {
        const e = { p, i },
          [a, b] = B.pin(e),
          d = Math.abs(Math.hypot(a - x, b - z) - 26) + (state.probe?.a?.p === p ? -14 : 0);
        if (d < m) {
          m = d;
          best = e;
        }
      });
    }
    return best;
  })();
  if (!from) return;
  const n = { id: 308, w: 0.2, a: from, b: { x, z }, bus: -1, x, z };
  if (state.probe?.cells) B.router.lay(state.probe.cells, -1);
  B.route(n);
  B.router.lay(n.cells || [], -1);
  if (n.cells) n.cells = null;
  if (n.air) {
    if (state.probe) state.probe.cells = null;
    return;
  }
  state.probe = n;
  state.wires = true;
}
