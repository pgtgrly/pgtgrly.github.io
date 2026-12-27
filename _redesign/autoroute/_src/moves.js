/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What moves on the board: loose parts, the letters’ tiles, Botch and Fetch.
import { state } from './state.js';
import { SPEC } from './bench.js';
import { clamp, mix } from './kit/shape.js';
import { r, B, S, ptr, lv, rest } from './stage.js';

/* ---------- parts move ---------- */
export function move(dt) {
  const g = state.odd === 'float' ? 26 : 520;
  let any = false;
  for (const p of B.parts) {
    if (p.late > 0) {
      p.late -= dt;
      any = true;
      continue;
    }
    if (p === ptr.part) {
      p.y += (8 - p.y) * (1 - Math.exp(-dt * 12));
      const k = 1 - Math.exp(-dt * 18),
        vx = p.x - p.X,
        vz = p.z - p.Z;
      p.X += vx * k;
      p.Z += vz * k;
      p.tz += (clamp(-vx * 0.05, -0.35, 0.35) - p.tz) * k * 0.6;
      p.tx += (clamp(vz * 0.05, -0.35, 0.35) - p.tx) * k * 0.6;
      S.put(p);
      any = true;
      continue;
    }
    const far = Math.abs(p.X - p.x) + Math.abs(p.Z - p.z);
    if (far > 0.01) {
      const k = 1 - Math.exp(-dt * 9);
      p.X += (p.x - p.X) * k;
      p.Z += (p.z - p.Z) * k;
      if (far < 0.06) {
        p.X = p.x;
        p.Z = p.z;
      }
    }
    if (p.y > 0 || p.vy > 0 || far > 0.01) {
      p.vy -= g * dt;
      p.y += p.vy * dt;
      p.tx += (p.wx || 0) * dt;
      p.tz += (p.wz || 0) * dt;
      if (p.y <= 0) {
        p.y = 0;
        if (p.vy < -60) state.sound?.land(SPEC[p.kind].w, -p.vy / 260);
        p.vy = p.vy < -70 ? -p.vy * 0.28 : 0;
        p.wx = p.wz = 0;
      }
      if (p.y < 5) {
        const f = Math.exp(-dt * 14);
        p.tx *= f;
        p.tz *= f;
      }
      S.put(p);
      any = true;
    } else if (p.tx || p.tz) {
      const f = Math.exp(-dt * 16);
      p.tx = Math.abs(p.tx) < 0.002 ? 0 : p.tx * f;
      p.tz = Math.abs(p.tz) < 0.002 ? 0 : p.tz * f;
      S.put(p);
      any = true;
    }
  }
  return any;
}
export function tiles(dt) {
  S.tiles.forEach((t, i) => {
    const G = t.g;
    if (t === ptr.tile) {
      const k = 1 - Math.exp(-dt * 18);
      t.x += (t.tx - t.x) * k;
      t.z += (t.tz - t.z) * k;
      t.y += (11 - t.y) * k;
      t.r *= 1 - k * 0.3;
    } else if (t.t < 1) {
      if (t.wait > 0) t.wait -= dt;
      else {
        t.t = Math.min(1, t.t + dt / 0.75);
        const e = t.t * t.t * (3 - 2 * t.t),
          q = t.in ? t.home : [t.out[0], t.out[1], 0],
          to = [...q, t.in ? 0 : t.out[2]];
        t.x = mix(t.from[0], to[0], e);
        t.z = mix(t.from[1], to[1], e);
        t.y = mix(t.from[2], to[2], e) + Math.sin(e * Math.PI) * 20;
        t.r = mix(t.from[3], to[3], e) + (1 - e) * e * 5;
        if (t.t >= 1) {
          rest(t);
          state.sound?.click();
          if (t.in) S.spark(t.x, 5, t.z, 6, 36, [2, 3, 6]);
        }
      }
    }
    const bob =
        !state.still && t.in && t.t >= 1 && state.over == null
          ? Math.max(0, Math.sin(state.time * 1.7 - i * 0.5)) ** 14 * 0.5
          : 0,
      jit = state.over != null ? Math.sin(state.time * 70 + i * 2) * state.over * 0.22 : 0;
    G.position.set(t.x + jit, t.y + bob, t.z);
    G.rotation.set(0, t.r, 0);
    const on = t.in ? lv[2] * (t.t >= 1 ? 1 : 0.2) : 0;
    t.f.material.emissiveIntensity = 0.06 + on * (0.42 + (state.over || 0) * 0.3);
  });
}
export const drawCrew = (f, dt) => {
  const { m, at: h, size } = f;
  if (!state.still) {
    f.t -= dt;
    if (f.t < 0 && f.y <= 0) {
      f.t = 3 + r() * 4;
      f.v = 32;
    }
  }
  if (f.v || f.y > 0) {
    f.v -= (state.odd === 'float' ? 30 : 300) * dt;
    f.y += f.v * dt;
    f.a += f.w * dt;
    if (f.y <= 0) {
      f.y = 0;
      f.v = f.v < -60 ? -f.v * 0.3 : 0;
      if (!f.v) {
        f.w = 0;
      }
    }
  }
  if (f.y <= 0 && f.a) {
    f.a = Math.atan2(Math.sin(f.a), Math.cos(f.a)) * Math.exp(-dt * 10);
    if (Math.abs(f.a) < 0.01) f.a = 0;
  }
  m.position.set(h[0], h[1] + f.y, h[2]);
  m.rotation.set(0, Math.sin(state.time * 1.3) * 0.05 * (state.still ? 0 : 1), f.a);
  const q = clamp(-f.v * 0.0012, -0.1, 0.1);
  m.scale.set(size * (1 + q), size * (1 + Math.min(0.8, f.y * 0.02)), size * (1 - q));
};
