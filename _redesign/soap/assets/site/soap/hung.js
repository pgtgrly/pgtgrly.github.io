/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The wire frames along the room: two rings, a cube, a helix with a turn for every post, and a pyramid.
import {
  steels,
  SPOT,
  u,
  views,
  val,
  uSoap,
  metal,
  front,
  soft,
  $$,
  any,
  say,
  still,
  drops,
  foam,
} from './stage.js';
import * as T from '../kit/three.min.js';
import { skinMaterial, Skin, rings, cube, tetra, helix } from './frames.js';
import { join, at, ball, can, V, paint } from '../kit/geo.js';
import { wire } from './wire.js';
import { TAU } from '../kit/shape.js';
import { it } from './state.js';
import { right } from './blow.js';

/* ---- the other frames, each in its own place along the room ---- */
export const frames = [];
const PLACE = {
  rings: { stop: 1, s: 560 },
  cube: { stop: 3, s: 800 },
  helix: { stop: 4, s: 1120 },
  tetra: { stop: 5, s: 520, at: [9300, 2350, 100] },
};
export const SILL = 1052;
export function build() {
  for (const [id, o] of Object.entries(PLACE)) {
    const s = o.s,
      steel = steels[o.stop],
      g = new T.Group(),
      f = { id, g, s, stop: o.stop, on: 1, hole: -1, wait: 0, age: 0.3, spin: 0, vs: 0, skins: [] };
    g.position.set(...(o.at || SPOT[o.stop]));
    const M = () => {
        const m = skinMaterial({ ...u, ...views[o.stop], uGain: val(5.2), uHue: val(0.88) }, uSoap);
        m.uniforms.uBack.value = o.stop === 4 ? 1 : 0;
        m.uniforms.uVeil.value = [0, 0, 0, 0.34, 0.12, 0.2][o.stop];
        m.uniforms.uSize.value = f.size;
        m.uniforms.uSeed.value = frames.length * 1.7;
        return m;
      },
      bars = (W, r) => {
        const m = new T.Mesh(
          join(
            W.flatMap((w) => [
              metal(wire(w, r, false, 10)),
              ...[w[0], w[w.length - 1]].map((q) => metal(at(ball(r * 1.6, 12, 10), ...q))),
            ]),
          ),
          steel,
        );
        g.add(m);
        return m;
      },
      rad = s / 210;
    const skin = (d) => {
      const k = new Skin(d.patches, d.held, M());
      for (let i = 0; i < 90; i++) k.step(0.2, 0.9, 1);
      k.home.set(k.p);
      k.v.fill(0);
      k.write();
      f.skins.push(k);
      g.add(k.mesh);
      return k;
    };
    if (id === 'rings') {
      f.size = s * 0.42;
      f.R = s * 0.36;
      f.gap = f.R * 0.74;
      const d = rings(f.R, f.gap);
      f.neck = skin(d);
      f.rim = [1, -1].map((k) => {
        const m = new T.Mesh(
          join([
            metal(wire(d.ring(0), rad, true, 10)),
            ...[0, 1, 2].map((i) => {
              const a = (i / 3) * TAU + 0.5,
                p = [Math.cos(a) * f.R, 0, Math.sin(a) * f.R];
              return metal(
                wire(
                  [p, [p[0] * 0.5, k * f.R * 0.36, p[2] * 0.5], [0, k * f.R * 0.52, 0]],
                  rad * 0.62,
                  false,
                  7,
                ),
              );
            }),
            k > 0
              ? metal(
                  wire(
                    [
                      [0, f.R * 0.52, 0],
                      [0, f.R * 0.8, 0],
                    ],
                    rad * 0.7,
                    false,
                    7,
                  ),
                )
              : null,
          ]),
          steel,
        );
        g.add(m);
        return m;
      });
      f.discs = [1, -1].map((k) => {
        const D = new Skin(d.discs(0), (p) => Math.hypot(p[0], p[2]) > f.R - 0.5, M());
        D.mesh.visible = false;
        f.skins.push(D);
        g.add(D.mesh);
        return D;
      });
      f.low = SILL + 40 + f.R * 0.52;
      const st = new T.Mesh(
        join([metal(at(can(5, 5, 44, 12), 0, SILL + 22, 0)), metal(at(can(46, 52, 9, 36), 0, SILL + 4, 0))]),
        steel,
      );
      st.position.set(g.position.x, 0, g.position.z);
      front.add(st);
      f.foot = st;
    }
    if (id === 'cube') {
      f.size = s * 0.3;
      const d = cube(s * 0.3, soft ? 8 : 10);
      skin(d);
      bars(d.wires, rad);
      f.hook = V(-s * 0.3, s * 0.3, -s * 0.3);
      f.tilt = [0.42, 0.62];
      f.turn = 0.16;
    }
    if (id === 'tetra') {
      f.size = s * 0.46;
      const d = tetra(s * 0.46);
      skin(d);
      bars(d.wires, rad);
      f.hook = V(0, s * 0.46, 0);
      f.tilt = [0.16, 0.3];
      f.turn = 0.2;
    }
    if (id === 'helix') {
      f.size = s * 0.47;
      const turns = $$('.posts-list li').length || 5,
        d = helix(s * 0.27, s * 0.9, turns);
      skin(d);
      bars(d.wires, rad);
      f.tilt = [0.1, 0];
      f.turn = 0.12;
      f.hook = V(0, s * 0.45 + 26, 0);
    }
    f.thread = new T.Mesh(
      paint(
        wire(
          [
            [0, 0, 0],
            [0, 1, 0],
          ],
          0.9,
          false,
          5,
        ),
        '#7d8890',
        0.7,
      ),
      steel,
    );
    front.add(f.thread, g);
    frames.push(f);
  }
}
export function popFrame(f, p) {
  if (!f.on || f.hole >= 0) return;
  f.hole = 0;
  f.at = p || V((any() - 0.5) * f.size, f.size * 0.3, 0);
  say.pop(0.8);
}
export function frame(f, dt) {
  const seen =
    Math.abs(it.shown - f.stop) < (f.id === 'tetra' ? 0.75 : 0.8) || (f.stop === 5 && it.shown > 4.4);
  f.g.visible = f.thread.visible = seen;
  if (f.foot) f.foot.visible = seen;
  if (!seen) return;
  f.age = Math.min(1, f.age + dt / 80);
  f.vs += -f.vs * dt * 0.8;
  f.spin += (f.vs + (f.turn || 0) * (still ? 0 : 1)) * dt;
  const [a, b] = f.tilt || [0, 0];
  if (f.id === 'rings') {
    f.want = f.R * (0.62 + (f.stretch || 0) * 0.95 + 0.05 * Math.sin(it.t * 0.7));
    f.gap += (f.want - f.gap) * Math.min(1, dt * 2.6);
    f.g.position.y = f.low + f.gap / 2;
    f.rim[0].position.y = f.gap / 2;
    f.rim[1].position.y = -f.gap / 2;
    const k = f.neck;
    for (let i = 0; i < k.n; i++) if (k.held[i]) k.p[i * 3 + 1] = (Math.sign(k.home[i * 3 + 1]) * f.gap) / 2;
    let lo = 1e9;
    if (k.mesh.visible) {
      for (let i = 0; i < k.n; i++) lo = Math.min(lo, k.p[i * 3] ** 2 + k.p[i * 3 + 2] ** 2);
      if (Math.sqrt(lo) < f.R * 0.2 && f.on && f.hole < 0) snap(f);
    }
    f.discs.forEach((D, i) => {
      D.mesh.position.y = ((i ? -1 : 1) * f.gap) / 2;
    });
    if (!k.mesh.visible && !(f.stretch >= 0.06) && f.gap < f.R * 0.8) {
      k.reset();
      k.mesh.visible = true;
      f.discs.forEach((D) => (D.mesh.visible = false));
    }
    f.hook ??= V();
    f.hook.set(0, f.gap / 2 + f.R * 0.8, 0);
  }
  f.g.rotation.set(
    f.id === 'rings' ? 0 : a + Math.sin(it.t * 0.4 + f.s) * 0.02,
    b + f.spin,
    f.id === 'rings' ? 0 : Math.sin(it.t * 0.33 + f.s) * 0.012,
  );
  f.g.updateMatrixWorld();
  f.thread.position.copy(f.hook).applyMatrix4(f.g.matrixWorld);
  f.thread.scale.set(1, 3600, 1);
  for (const k of f.skins)
    if (k.mesh.visible) {
      const b = it.blow && it.blow.f === f ? it.blow : null;
      if (b) {
        const m = V().copy(b.o).applyMatrix4(f.inv.copy(f.g.matrixWorld).invert()),
          d = V().copy(b.d).transformDirection(f.inv);
        k.poke = {
          x: m.x,
          y: m.y - k.mesh.position.y,
          z: m.z,
          dx: d.x,
          dy: d.y,
          dz: d.z,
          r: Math.max(16, b.r * 0.8),
          f: 0.5 * Math.min(1, b.t * 2),
        };
      } else k.poke = null;
      if (!still) {
        const w = 0.03 * Math.sin(it.t * 0.9) + 0.02 * Math.sin(it.t * 2.3 + 1),
          q = 3.2 / f.s;
        for (let o = 0; o < k.n; o++)
          if (!k.held[o]) {
            const X = k.p[o * 3] * q,
              Y = k.p[o * 3 + 1] * q,
              Z = k.p[o * 3 + 2] * q;
            k.v[o * 3 + 2] += w * Math.sin(X * 2.1 + it.t * 0.8) * Math.cos(Y * 1.7 - it.t * 0.6);
            k.v[o * 3] += w * 0.8 * Math.sin(Y * 2.3 - it.t * 0.7 + Z);
            k.v[o * 3 + 1] += w * 0.6 * Math.cos(X * 1.9 + Z * 2 + it.t);
          }
      }
      k.step(0.13, 0.972, soft && !still ? 1 : 2);
      k.write();
      const U = k.mesh.material.uniforms;
      U.uAge.value = f.age;
      U.uTop.value = it.down;
      if (f.hole >= 0) U.uHole.value.set(f.at.x, f.at.y - k.mesh.position.y, f.at.z, f.hole);
      else U.uHole.value.w = f.on ? -1 : 1e5;
    }
  if (f.hole >= 0) {
    const was = f.hole;
    f.hole += dt * 1100;
    for (const k of f.skins)
      if (k.mesh.visible)
        for (let i = 0; i < 40; i++) {
          const o = Math.floor(any() * k.n) * 3,
            d = Math.hypot(k.p[o] - f.at.x, k.p[o + 1] - f.at.y, k.p[o + 2] - f.at.z);
          if (d > was && d < f.hole) {
            const p = V(k.p[o], k.p[o + 1] + k.mesh.position.y, k.p[o + 2]).applyMatrix4(f.g.matrixWorld),
              a = any() * TAU,
              c = Math.cos(a) * 260;
            drops.add(
              p.x,
              p.y,
              p.z,
              right.x * c,
              Math.sin(a) * 260 + 60,
              right.z * c,
              1 + any() * any() * 4,
              1 + any(),
            );
          }
        }
    if (f.hole > f.size * 4) {
      f.hole = -1;
      f.on = 0;
      f.wait = 2.4;
    }
  } else if (!f.on) {
    f.wait -= dt;
    if (f.wait < 0) {
      f.on = 1;
      f.age = 0;
      for (const k of f.skins) k.reset();
    }
  }
}
function snap(f) {
  f.neck.mesh.visible = false;
  f.discs.forEach((D, i) => {
    D.reset();
    D.mesh.visible = true;
    for (let k = 0; k < D.n; k++)
      if (!D.held[k]) D.v[k * 3 + 1] = (i ? -1 : 1) * -3 * (1 - Math.hypot(D.p[k * 3], D.p[k * 3 + 2]) / f.R);
  });
  const p = V(0, 0, 0).applyMatrix4(f.g.matrixWorld),
    b = foam.add(p.x, p.y, p.z, f.R * 0.2, { life: 12 });
  foam.kick(b, 0.3, 0, 1);
  say.pop(1);
}
