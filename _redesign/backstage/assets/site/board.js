/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every later scene shares: painted boards the size of the page's own blocks of type, people of its own, ropes, props, and bits that fly.
import * as T from './kit/three.min.js';
import { V, ball } from './kit/geo.js';
import { clamp, smooth, rng, noise, TAU } from './kit/shape.js';
import { piece, join, stock, front } from './wood.js';
import { plate, side, ply, rect } from './glyph.js';
import { beam, Ropes, G } from './parts.js';
import { COAT as C } from './crew.js';
import { LOOKS } from './cast.js';
const P0 = V(),
  M = new T.Matrix4(),
  Q = new T.Quaternion(),
  E = new T.Euler(),
  S0 = V();
export const ease = (t) => {
    t = clamp(t);
    return t * t * (3 - 2 * t);
  },
  out = (t) => 1 - (1 - clamp(t)) ** 3,
  fall = (t) => clamp(t) ** 2;
export class Act {
  constructor(ctx, el, k) {
    Object.assign(this, { ctx, el, k });
    this.g = new T.Group();
    this.g.visible = false;
    ctx.scene.add(this.g);
    this.keep = { value: 0.62 };
    this.mats = {
      front: front(this.keep),
      stock: ctx.hero.mats.stock,
      glow: new T.MeshBasicMaterial({ color: new T.Color(16, 9, 4) }),
    };
    this.crew = [];
    this.ropes = new Ropes(14, 18);
    this.t0 = 0;
    this.a = -9;
    this.cards = [...el.querySelectorAll('.card')];
  }
  build(W, H, U) {
    for (const o of [...this.g.children]) {
      if (o === this.ropes.mesh) continue;
      this.g.remove(o);
      o.traverse((x) => {
        x.geometry?.dispose();
        if (x.material?.map) {
          x.material.map.dispose();
          x.material.dispose();
        }
      });
    }
    this.g.add(this.ropes.mesh);
    const Ua =
      ((W < 760 ? this.slim : this.zoom) || 1) * Math.min(H * 0.124, Math.max(U, Math.min(100, W * 0.16)));
    this.s = Ua / U;
    U = Ua;
    this.g.scale.setScalar(this.s);
    this.U = U;
    this.w = W / U;
    this.h = H / U;
    this.thin = W < 760;
    this.cy = this.h * (0.5 - (this.thin ? 0.1 : 0.13));
    this.n = 0;
    this.props = [];
    this.boards = [];
    this.el.style.transform = 'none';
    for (const c of this.cards) c.style.transform = 'none';
    this.set();
    for (let i = this.n; i < this.crew.length; i++) this.crew[i].gone = true;
  }
  add(list, mat = this.mats.stock, to = this.g) {
    const m = new T.Mesh(Array.isArray(list) ? join(list) : list, mat);
    m.castShadow = m.receiveShadow = true;
    to.add(m);
    return m;
  }
  one(look, o) {
    const i = this.n++,
      h =
        this.crew[i] ||
        (this.crew[i] = this.ctx.crew.add({ home: this.g, seed: (i * 0.618034 + this.k * 0.37) % 1 }));
    h.gone = false;
    h.wear = {};
    h.top = C.black;
    h.bare = false;
    h.tip = h.roll = h.soot = h.hop = 0;
    h.quick = 1;
    h.warm = false;
    Object.assign(h, LOOKS[look % LOOKS.length], o);
    return h;
  }
  prop(kind, f, place) {
    const m = this.add(typeof kind === 'string' ? G[kind]() : kind);
    this.props.push({ m, f, place });
    return m;
  }
  // a painted board as big as one block of type. Its middle is its origin, its face is at z 0
  board(el, { deep = 0.09, c = '#ffffff', holes = [], frame = true, edge = 0, back = '#b9a893' } = {}) {
    const r = el.getBoundingClientRect(),
      { U, w, h } = this,
      bw = r.width / U + edge * 2,
      bh = r.height / U + edge * 2,
      b = {
        el,
        x0: r.left,
        y0: r.top,
        pw: r.width,
        ph: r.height,
        w: bw,
        h: bh,
        x: (r.left + r.width / 2) / U - w / 2,
        y: this.cy + h / 2 - (r.top + r.height / 2) / U,
        g: new T.Group(),
      },
      R = rect(-bw / 2, -bh / 2, bw / 2, bh / 2),
      HL = holes.map((q) => rect(...q)),
      s = [
        ply(side(R, 0, -deep), deep),
        ...HL.map((q) => ply(side([...q].reverse(), 0, -deep), deep)),
        piece(plate(R, HL, -deep, true), { k: 'ply', c: back, rough: 0.9 }),
      ];
    if (frame) {
      const z = -deep - 0.05;
      for (const q of [-1, 1])
        s.push(
          beam([q * (bw / 2 - 0.08), -bh / 2, z], [q * (bw / 2 - 0.08), bh / 2, z], 0.15, 0.1, {
            over: [0, 0, 1],
          }),
          beam([-bw / 2 + 0.16, q * (bh / 2 - 0.08), z], [bw / 2 - 0.16, q * (bh / 2 - 0.08), z], 0.15, 0.1),
        );
      if (bh > 2.5) s.push(beam([-bw / 2 + 0.16, 0, z], [bw / 2 - 0.16, 0, z], 0.15, 0.1));
    }
    this.add(piece(plate(R, HL, 0), { k: 'page', c, rough: 0.8 }), this.mats.front, b.g);
    this.add(s, this.mats.stock, b.g);
    b.g.position.set(b.x, b.y, 0);
    this.g.add(b.g);
    this.boards.push(b);
    return b;
  }
  local(v) {
    const p = this.g.worldToLocal(P0.copy(v));
    return [p.x, p.y, p.z];
  }
  tick() {}
  rig() {}
  after() {
    const R = this.ropes.start();
    this.rig(R);
    R.done();
    for (const p of this.props) p.place(p.m, p.f);
  }
  enter() {}
  leave() {}
}
// scraps and wool: what a bang is made of in here
export class Bits {
  constructor(to, n = 90, m = 46) {
    const scene = (this.g = new T.Group());
    to.add(scene);
    const g = ball(1, 18, 14),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        k = 1 + 0.2 * noise(x * 2.2, y * 2.2, z * 2.2) + 0.1 * noise(x * 5, y * 5, z * 5);
      p.setXYZ(i, x * k, y * k, z * k);
    }
    g.computeVertexNormals();
    piece(g, { k: 'sack', c: '#e9e4d8', rough: 1 });
    this.wool = new T.InstancedMesh(g, stock({ key: 'wool', bump: 1.6 }), m);
    this.chip = new T.InstancedMesh(
      piece(new T.BoxGeometry(1, 0.5, 0.1), { k: 'ply' }),
      stock({ key: 'chip' }),
      n,
    );
    for (const q of [this.wool, this.chip]) {
      q.frustumCulled = false;
      q.castShadow = q.receiveShadow = true;
      q.count = 0;
      scene.add(q);
    }
    this.dot = new T.InstancedMesh(
      new T.BoxGeometry(1, 1, 1),
      new T.MeshBasicMaterial({ color: new T.Color(12, 6, 2) }),
      60,
    );
    this.dot.frustumCulled = false;
    this.dot.count = 0;
    scene.add(this.dot);
    this.a = [];
    this.b = [];
    this.c = [];
    this.r = rng(5);
  }
  spark(x, y, z) {
    const q = this.r;
    for (let i = 0; i < 2 && this.c.length < 60; i++) {
      const an = q() * TAU,
        s = 0.6 + q() * 1.8;
      this.c.push({
        p: [x, y, z],
        v: [Math.cos(an) * s, Math.sin(an) * s + 1, (q() - 0.3) * s],
        t: 0,
        len: 0.25 + q() * 0.4,
      });
    }
  }
  puff(x, y, z, { n = 8, r = 0.5, up = 1, wide = 2, len = 1.6 } = {}) {
    const q = this.r;
    for (let i = 0; i < n && this.a.length < this.wool.instanceMatrix.count; i++) {
      const an = q() * TAU,
        e = q() * 1.6 - 0.4,
        s = (0.4 + q() * 0.8) * wide;
      this.a.push({
        p: [x, y, z],
        v: [Math.cos(an) * Math.cos(e) * s, Math.sin(e) * s + up, Math.sin(an) * Math.cos(e) * s],
        r: r * (0.6 + q() * 0.7),
        t: 0,
        len: len * (0.7 + q() * 0.6),
        s: q() * 9,
      });
    }
  }
  scrap(x, y, z, { n = 30, pow = 5, size = 0.13 } = {}) {
    const q = this.r;
    for (let i = 0; i < n && this.b.length < this.chip.instanceMatrix.count; i++) {
      const an = q() * TAU,
        e = q() * 2 - 0.5,
        s = (0.3 + q()) * pow;
      this.b.push({
        p: [x, y, z],
        v: [Math.cos(an) * Math.cos(e) * s, Math.sin(e) * s + pow * 0.3, Math.sin(an) * Math.cos(e) * s],
        r: [q() * 6, q() * 6, q() * 6],
        w: [q() * 14 - 7, q() * 14 - 7, q() * 14 - 7],
        k: size * (0.4 + q()),
        t: 0,
        len: 4 + q() * 2,
      });
    }
  }
  tick(dt) {
    for (const f of this.a) {
      f.t += dt;
      const d = Math.exp(-dt * 2.6);
      for (let i = 0; i < 3; i++) {
        f.p[i] += f.v[i] * dt;
        f.v[i] *= d;
      }
      f.v[1] += dt * 0.35;
    }
    this.a = this.a.filter((f) => f.t < f.len);
    for (const f of this.b) {
      f.t += dt;
      if (f.p[1] > 0.02 || f.v[1] > 0) {
        f.v[1] -= 9.8 * dt * 1.1;
        for (let i = 0; i < 3; i++) {
          f.p[i] += f.v[i] * dt;
          f.r[i] += f.w[i] * dt;
        }
        if (f.p[1] < 0.02) {
          f.p[1] = 0.02;
          f.v[1] *= -0.3;
          if (Math.abs(f.v[1]) < 0.6) {
            f.v = [0, 0, 0];
            f.r[0] = Math.PI / 2;
            f.r[1] = 0;
            f.w = [0, 0, 0];
          } else ((f.v[0] *= 0.5), (f.v[2] *= 0.5));
        }
      }
    }
    this.b = this.b.filter((f) => f.t < f.len);
    for (const f of this.c) {
      f.t += dt;
      f.v[1] -= 6 * dt;
      for (let i = 0; i < 3; i++) f.p[i] += f.v[i] * dt;
    }
    this.c = this.c.filter((f) => f.t < f.len);
    this.draw();
  }
  draw() {
    this.c.forEach((f, i) => {
      const k = 0.035 * (1 - f.t / f.len);
      this.dot.setMatrixAt(i, M.compose(P0.set(...f.p), Q.identity(), S0.set(k, k * 1.8, k)));
    });
    this.dot.count = this.c.length;
    this.dot.visible = !!this.c.length;
    this.dot.instanceMatrix.needsUpdate = true;
    this.a.forEach((f, i) => {
      const k = out((f.t / f.len) * 3) * (1 - smooth(0.45, 1, f.t / f.len)) * f.r;
      this.wool.setMatrixAt(
        i,
        M.compose(P0.set(...f.p), Q.setFromEuler(E.set(f.s, f.s * 2 + f.t * 0.4, 0)), S0.set(k, k * 0.9, k)),
      );
    });
    this.wool.count = this.a.length;
    this.wool.visible = !!this.a.length;
    this.wool.instanceMatrix.needsUpdate = true;
    this.b.forEach((f, i) => {
      const k = f.k * (1 - smooth(0.85, 1, f.t / f.len));
      this.chip.setMatrixAt(i, M.compose(P0.set(...f.p), Q.setFromEuler(E.set(...f.r)), S0.set(k, k, k)));
    });
    this.chip.count = this.b.length;
    this.chip.visible = !!this.b.length;
    this.chip.instanceMatrix.needsUpdate = true;
  }
}
