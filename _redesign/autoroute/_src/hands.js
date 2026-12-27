/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a finger does: pick a part up, drop it, press, probe.
import { state } from './state.js';
import { SPEC } from './bench.js';
import { D, tidy, flat } from './main.js';
import { r, W, H, B, S, cv, ptr, sway, span } from './stage.js';
import { snip, say, overload, reads, label, modules } from './modules.js';
import { jump } from './scene.js';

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

addEventListener(
  'pointermove',
  (e) => {
    see(e);
    ptr.in = true;
    if (state.still) return;
    sway.X = (e.clientX / W - 0.5) * 2;
    sway.Y = (e.clientY / H - 0.5) * 2;
    if (!ptr.down) {
      const h = !ptr.over && e.pointerType !== 'touch';
      cv.style.cursor = !h
        ? ''
        : pickTile(ptr.x, ptr.y) || pickPart(ptr.x, ptr.y)
          ? 'grab'
          : B.near(...ptr.g, 0.9)
            ? 'crosshair'
            : '';
      return;
    }
    if (!ptr.moved && Math.hypot(e.clientX - ptr.x0, e.clientY - ptr.y0) > 6) {
      ptr.moved = true;
      if (ptr.want) {
        const p = (ptr.part = ptr.want);
        p.home ||= [p.x, p.z];
        B.lift(p);
        state.prints = true;
        ptr.held = p.nets.filter((n) => n.id != null);
        cv.style.cursor = 'grabbing';
        state.sound?.lift();
      } else if (ptr.wantT) {
        ptr.tile = ptr.wantT;
        ptr.tile.t = 1;
        ptr.tile.tx = ptr.tile.x;
        ptr.tile.tz = ptr.tile.z;
        cv.style.cursor = 'grabbing';
      }
    }
    if (ptr.part) {
      const p = ptr.part,
        [x, z] = S.ground(ptr.x, ptr.y, 8),
        nx = x + ptr.dx,
        nz = z + ptr.dz,
        [a, b] = B.half(p),
        ok = (X, Z) => B.free(X, Z, a, b, p, 0, true);
      if (ok(nx, nz)) {
        p.x = nx;
        p.z = nz;
      } else if (ok(nx, p.z)) p.x = nx;
      else if (ok(p.x, nz)) p.z = nz;
      state.list = ptr.held;
    } else if (ptr.tile) {
      const [x, z] = S.ground(ptr.x, ptr.y, 10);
      ptr.tile.tx = x + ptr.dx;
      ptr.tile.tz = z + ptr.dz;
    }
  },
  { passive: true },
);
export function listen() {
  cv.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    see(e);
    ptr.in = true;
    if (state.still) return;
    ptr.down = true;
    ptr.moved = false;
    ptr.x0 = e.clientX;
    ptr.y0 = e.clientY;
    ptr.wantT = pickTile(ptr.x, ptr.y);
    ptr.want = ptr.wantT ? null : pickPart(ptr.x, ptr.y);
    const q = ptr.want || ptr.wantT;
    if (q) {
      const [x, z] = S.ground(ptr.x, ptr.y, ptr.want ? 8 : 10);
      ptr.dx = (q.x ?? 0) - x;
      ptr.dz = q.z - z;
      if (e.pointerType !== 'touch') cv.setPointerCapture?.(e.pointerId);
    }
  });
  cv.addEventListener('webglcontextlost', (e) => {
    if (e.target !== cv) return;
    e.preventDefault();
    state.alive = false;
    flat();
  });
  cv.addEventListener(
    'touchmove',
    (e) => {
      if (ptr.part || ptr.tile) e.preventDefault();
    },
    { passive: false },
  );
}
const up = (e) => {
  if (!ptr.down) return;
  const p = ptr.part,
    t = ptr.tile;
  ptr.down = false;
  ptr.part = ptr.tile = null;
  if (p) {
    B.spot(p);
    p.x = Math.round(p.x * 2) / 2;
    p.z = Math.round(p.z * 2) / 2;
    p.vy = 0;
    B.land(p);
    state.wires = state.prints = true;
    tidy.hidden = false;
    state.list = [];
  } else if (t) {
    const d = Math.hypot(t.tx - t.home[0], t.tz - t.home[1]),
      was = t.in;
    t.in = d < 9;
    t.from = [t.x, t.z, t.y, t.r];
    t.t = 0;
    t.wait = 0;
    state.whole = S.tiles.every((q) => q.in);
    label();
    if (t.in && !was) {
      jump(60);
      say(state.whole ? reads() : '');
    }
  } else if (!ptr.moved && e.type === 'pointerup') tap();
  if (e.pointerType === 'touch') ptr.in = false;
  cv.style.cursor = '';
};
addEventListener('pointerup', up, { passive: true });
addEventListener('pointercancel', up, { passive: true });
D.addEventListener('mouseleave', () => {
  ptr.in = false;
  sway.X = sway.Y = 0;
});
function tap() {
  if (ptr.wantT) {
    modules(!state.whole);
    return;
  }
  const [x, z] = S.ground(ptr.x, ptr.y, 8),
    c = S.can.position;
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
