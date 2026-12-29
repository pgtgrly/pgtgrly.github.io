/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name, in stacks of chips. Where each chip belongs is worked out from the letters; how it gets there is left to physics.
import * as T from './kit/three.min.js';
import { TAU, clamp, noise, rng } from './kit/shape.js';
import { turn } from './kit/geo.js';
import { write, beads } from './kit/strokes.js';
import { Table, DISC, REST } from './body.js';
import { clay } from './mats.js';
export const TH = 0.2; // how thick a chip is, when its radius is 1

// the name in lines that suit the window
export function lines(name, tall) {
  const w = name.trim().split(/\s+/);
  if (w.length < 2) return w;
  if (tall || w.length === 2) return w;
  let best = null;
  for (let i = 1; i < w.length; i++) {
    const a = w.slice(0, i).join(' '),
      b = w.slice(i).join(' '),
      m = Math.max(a.length, b.length);
    if (!best || m < best[0]) best = [m, [a, b]];
  }
  return best[1];
}
// where the stacks stand: evenly along every stroke, and pushed apart wherever two strokes meet
export function layout(name, tall) {
  const L = lines(name, tall),
    plain = L.map((s) => s.normalize('NFD').replace(/[^A-Za-z0-9 .'&-]/g, '')),
    sx = tall ? 9.2 : 12.4,
    sz = tall ? 17 : 17.2,
    t = write(plain, { gap: tall ? 0.36 : 0.33, lead: tall ? 1.42 : 1.3 }),
    s = { strokes: t.strokes.map((k) => k.map(([x, y]) => [x * sx, -y * sz])), of: t.of };
  let P = beads(s, 2.1).map(([x, z, , l, f]) => ({ x, z, X: x, Z: z, l }));
  const out = [];
  for (const p of P)
    if (!out.some((q) => q.l === p.l && Math.hypot(q.x - p.x, q.z - p.z) < 1.25)) out.push(p);
  P = out;
  for (let k = 0; k < 60; k++) {
    for (let i = 0; i < P.length; i++)
      for (let j = i + 1; j < P.length; j++) {
        const a = P[i],
          b = P[j];
        if (Math.abs(a.x - b.x) > 2.1) continue;
        const dx = b.x - a.x,
          dz = b.z - a.z,
          d = Math.hypot(dx, dz) || 0.01;
        if (d < 2.09) {
          const m = (2.09 - d) / 2 / d;
          a.x -= dx * m;
          a.z -= dz * m;
          b.x += dx * m;
          b.z += dz * m;
        }
      }
    for (const p of P) {
      p.x += (p.X - p.x) * 0.04;
      p.z += (p.Z - p.z) * 0.04;
    }
  }
  return {
    P,
    w: t.box.w * sx,
    h: sz * (1 + (L.length - 1) * (tall ? 1.42 : 1.3)),
    letters: t.letters.length,
    lines: L.length,
  };
}
export class Chips {
  constructor(w, scene, { extra = 260 } = {}) {
    this.w = w;
    const tall = w.tall,
      r = rng(11),
      L = (this.L = layout(w.words, tall)),
      stacks = (this.stacks = []);
    for (const p of L.P) {
      const a = noise(p.x * 0.13, p.z * 0.13, 3.1),
        n = clamp(
          Math.round(((tall ? 4.4 : 5.8) + a * 5.4 + (r() - 0.5) * 3) * (p.z < 0 && L.lines > 1 ? 0.8 : 1)),
          2,
          10,
        );
      stacks.push({ x: p.x, z: p.z, n, l: p.l, chips: [] });
    }
    const count = stacks.reduce((s, p) => s + p.n, 0),
      max = (this.max = count + extra);
    const B = (this.T = new Table(max + 220)),
      seg = w.lean ? 18 : w.phone ? 28 : 40;
    const g = turn(
      w.lean
        ? [
            [0, -0.1],
            [0.93, -0.1],
            [1, -0.06],
            [1, 0.06],
            [0.93, 0.1],
            [0, 0.1],
          ]
        : [
            [0, -0.1],
            [0.93, -0.1],
            [0.985, -0.088],
            [1, -0.06],
            [1, 0.06],
            [0.985, 0.088],
            [0.93, 0.1],
            [0, 0.1],
          ],
      seg,
    );
    g.deleteAttribute('uv');
    const kind = (this.kind = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4));
    g.setAttribute('kind', kind);
    {
      const p = g.attributes.position,
        n = g.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        const q = Math.hypot(p.getX(i), p.getZ(i));
        if (q < 0.95 && Math.abs(p.getY(i)) > 0.09) n.setXYZ(i, 0, Math.sign(p.getY(i)), 0);
      }
    }
    const m = (this.mesh = new T.InstancedMesh(g, (w.M.clay ||= clay()), max));
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    m.count = 0;
    scene.add(m);
    this.homes = [];
    this.r = r;
    this.ready = false;
    const ink = (this.ink = new Float32Array(max * 4));
    this.ids = new Uint32Array(max);
    this.previous = new T.Matrix4();
    this.view = new T.Matrix4();
    this.clip = new T.Frustum();
    this.bounds = new T.Sphere();
    w.pre.push(() => this.write(w.cam));
    const paint = (i, c, s, n, face) => {
      const o = i * 4;
      ink[o] = c;
      ink[o + 1] = s;
      ink[o + 2] = n;
      ink[o + 3] = face;
    };
    this.paint = paint;
    const half = [1, TH / 2, 1];
    for (const s of stacks) {
      const main = r() < 0.8 ? 0 : r() < 0.7 ? 3 : 5,
        side = [1, 3, 4, 2][Math.floor(r() * 4)];
      for (let k = 0; k < s.n; k++) {
        const top = k === s.n - 1,
          c = top ? main : r() < 0.55 ? main : [0, 1, 1, 2, 3, 4, 5][Math.floor(r() * 7)],
          sp = c === 0 ? side : c === 3 ? [2, 0][Math.floor(r() * 2)] : 0,
          a = r() * TAU,
          i = B.add(DISC, half, s.x + (r() - 0.5) * 0.13, TH / 2 + k * TH, s.z + (r() - 0.5) * 0.13, {
            state: REST,
            q: [0, Math.sin(a / 2), 0, Math.cos(a / 2)],
          });
        paint(i, c, sp, r() < 0.5 ? 8 : 4, r());
        s.chips.push(i);
        this.homes.push({ x: B.p[i * 3], y: B.p[i * 3 + 1], z: B.p[i * 3 + 2], a, k, s });
      }
    }
    this.named = B.n;
  }
  // a stack that belongs where it stands
  pile(x, z, n) {
    const r = this.r,
      B = this.T,
      s = { x, z, n, chips: [] },
      main = [1, 0, 3, 2, 4, 5][Math.floor(r() * 6)];
    for (let k = 0; k < n; k++) {
      if (B.n >= this.max) return;
      const a = r() * TAU,
        i = B.add(DISC, [1, TH / 2, 1], x + (r() - 0.5) * 0.16, TH / 2 + k * TH, z + (r() - 0.5) * 0.16, {
          state: REST,
          q: [0, Math.sin(a / 2), 0, Math.cos(a / 2)],
        }),
        c = r() < 0.8 ? main : Math.floor(r() * 6);
      this.paint(i, c, c === 0 ? 1 + Math.floor(r() * 4) : 0, r() < 0.5 ? 8 : 4, r());
      s.chips.push(i);
      this.homes[i] = { x: B.p[i * 3], y: B.p[i * 3 + 1], z: B.p[i * 3 + 2], a, k, s };
    }
  }
  // chips that belong to nobody, dropped before you came
  strays(list) {
    const B = this.T,
      r = this.r;
    for (const [x, y, z] of list) {
      const a = r() * TAU,
        t = r() * 0.5,
        i = B.add(DISC, [1, TH / 2, 1], x, y, z, {
          q: [Math.sin(t / 2) * Math.cos(a), 0, Math.sin(t / 2) * Math.sin(a), Math.cos(t / 2)],
        });
      const c = [0, 1, 2, 3, 4, 5, 1, 4][Math.floor(r() * 8)];
      this.paint(i, c, c === 0 ? 1 + Math.floor(r() * 4) : 0, r() < 0.5 ? 8 : 4, r());
      this.homes.push(null);
    }
    for (let k = 0; k < 150 && B.live.length; k++) B.step(1 / 40);
    for (const i of [...B.live]) B.set(i, REST);
  }
  // The wide table is continuous. The camera can be four tables away
  // from the name. Keep the simulation whole and only send chips that
  // can be seen (or cast a shadow on the felt in view) to the GPU.
  write(cam) {
    const B = this.T,
      m = this.mesh;
    const view = this.view.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    if (!B.moved.size && view.equals(this.previous)) return;
    this.previous.copy(view);
    this.clip.setFromProjectionMatrix(view);
    const a = m.instanceMatrix.array,
      end = Math.min(this.max, B.n);
    let count = 0,
      kinds = false,
      poses = false;
    for (let i = 0; i < end; i++) {
      if (B.kind[i] !== DISC) continue;
      this.bounds.center.fromArray(B.p, i * 3);
      this.bounds.radius = 1.6 + Math.max(0, this.bounds.center.y) * 2.3;
      if (!this.clip.intersectsSphere(this.bounds)) continue;
      const slot = count++,
        moved = this.ids[slot] !== i + 1;
      if (moved) {
        this.ids[slot] = i + 1;
        const source = i * 4,
          ink = this.ink;
        this.kind.setXYZW(slot, ink[source], ink[source + 1], ink[source + 2], ink[source + 3]);
        kinds = true;
      }
      if (!moved && !B.moved.has(i)) continue;
      poses = true;
      const o = slot * 16;
      const m = i * 9,
        M = B.m,
        p = i * 3;
      a[o] = M[m];
      a[o + 1] = M[m + 3];
      a[o + 2] = M[m + 6];
      a[o + 3] = 0;
      a[o + 4] = M[m + 1];
      a[o + 5] = M[m + 4];
      a[o + 6] = M[m + 7];
      a[o + 7] = 0;
      a[o + 8] = M[m + 2];
      a[o + 9] = M[m + 5];
      a[o + 10] = M[m + 8];
      a[o + 11] = 0;
      a[o + 12] = B.p[p];
      a[o + 13] = B.p[p + 1];
      a[o + 14] = B.p[p + 2];
      a[o + 15] = 1;
    }
    // Inactive slots can move offstage. Refill them when they return.
    if (count < m.count) this.ids.fill(0, count, m.count);
    m.count = count;
    B.moved.clear();
    if (kinds) this.kind.needsUpdate = true;
    if (poses) m.instanceMatrix.needsUpdate = true;
  }
}
