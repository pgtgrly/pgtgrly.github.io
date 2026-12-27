/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a finger does: tap a part, probe a track or plug in a letter.
import { state } from './state.js';
import { SPEC } from './bench.js';
import { flat } from './main.js';
import { r, B, S, cv, ptr, span } from './stage.js';
import { snip, overload, modules } from './modules.js';

/* ---------- hands ---------- */
const pickPart = (px, py) => {
    let best = null,
      m = 1e9;
    for (const p of B.parts) {
      if (p.fixed) continue;
      const s = SPEC[p.kind],
        [a, b] = B.half(p),
        [x, z] = S.ground(px, py, Math.min(s.h * 0.55, 9)),
        e = ptr.type === 'touch' ? 1.6 : 0.4;
      if (Math.abs(x - p.X) < a + e && Math.abs(z - p.Z) < b + e) {
        const d = Math.hypot(x - p.X, z - p.Z);
        if (d < m) {
          m = d;
          best = p;
        }
      }
    }
    return best;
  },
  pickTile = (px, py) =>
    S.tiles.find((t, i) => {
      if (i < 3) return false;
      const [x, z] = S.ground(px, py, t.y + 4);
      return Math.abs(x - t.x) < t.s * 0.62 && Math.abs(z - t.z) < t.s * 0.62;
    });
const see = (e) => {
  ptr.x = e.clientX;
  ptr.y = e.clientY;
  ptr.type = e.pointerType;
  ptr.over = !!e.target.closest?.('a,button');
  if (S) ptr.g = S.ground(ptr.x, ptr.y);
};

export function listen() {
  cv.addEventListener('click', (e) => {
    if (!S || !state.alive) return;
    see(e);
    ptr.wantT = !S.radio && pickTile(ptr.x, ptr.y);
    ptr.want = ptr.wantT ? null : pickPart(ptr.x, ptr.y);
    tap();
    ptr.want = ptr.wantT = null;
    state.dirty = true;
  });
  cv.addEventListener('webglcontextlost', (e) => {
    if (e.target !== cv) return;
    e.preventDefault();
    state.alive = false;
    flat();
  });
}
function tap() {
  if (ptr.wantT) {
    modules(!state.whole);
    return;
  }
  const [x, z] = S.ground(ptr.x, ptr.y, 8),
    c = S.can.position;
  if (S.radio) {
    const [sx, sz, w] = B.big.studio;
    const [px, pz, pw] = B.big.plate;
    if (
      Math.hypot(x - sx, z - sz) < w * 0.54 ||
      (Math.abs(x - px) < pw / 2 && Math.abs(z - (B.layout === 'wide' ? 133 : pz - 22.9)) < 6)
    ) {
      overload();
      return;
    }
  }
  if (Math.hypot(x - c.x, z - c.z) < S.st.R + 2) {
    overload();
    return;
  }
  const o = S.crew.find((o) => Math.hypot(x - o.at[0], z - o.at[2]) < 13 * o.size);
  if (o) {
    o.v = 90;
    o.w = r() < 0.5 ? 9 : -9;
    state.sound?.squeak();
    return;
  }
  const p = ptr.want;
  if (p) {
    p.vy = 60;
    p.wx = (r() - 0.5) * 5;
    p.wz = (r() - 0.5) * 5;
    if (/led/.test(p.kind)) {
      p.off = !p.off;
      p.kick = 3;
    }
    state.sound?.click();
    return;
  }
  const h = B.near(...ptr.g, ptr.type === 'touch' ? 2.4 : 1.1);
  if (h) snip(h);
  else S.spark(ptr.g[0], 0.5, ptr.g[1], 3, 24, [1.5, 2, 2.4]);
}
export const go = (i) => scrollTo({ top: i * span(), behavior: state.still ? 'instant' : 'smooth' });
