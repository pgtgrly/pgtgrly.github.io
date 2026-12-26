/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A cotton swab, the shelf where used ones end up, and the fly that will not leave the picture alone.
import * as T from './kit/three.min.js';
import { V, at, ball, can, join, mesh, Many, pipe, paint, painted, sheet, geo } from './kit/geo.js';
import { clamp, mix, noise, rng, smooth, TAU } from './kit/shape.js';
import { U } from './panel.js';

const LEAN = V(0.5, -0.62, 0.74).normalize(); // which way the stick points, away from the cotton
export class Hand {
  constructor(w, shelf) {
    this.w = w;
    this.shelf = shelf;
    this.dirt = 0;
    this.used = 0;
    this.pos = V(9, -9, 2);
    this.lift = 1;
    this.v = V();
    this.old = null;
    this.away = 0;
    this.uD = { value: 0 };
    this.show = 0;
    this.turn = 0;
    const cot = ball(1, 30, 22),
      p = cot.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        n = 1 + 0.1 * noise(x * 3, y * 3, z * 3) + 0.05 * noise(x * 9, y * 9, z * 9),
        k = z > 0 ? 1 - 0.55 * z * z : 1;
      p.setXYZ(i, x * 0.5 * n * k, y * 0.5 * n * k, z * 1.05 * n);
    }
    cot.computeVertexNormals();
    const g = join([
      paint(cot, '#f6f1e6', 0.95),
      paint(at(can(0.15, 0.15, 15, 12), 0, 0, 7.6, Math.PI / 2), '#cda36a', 0.55),
    ]);
    this.mesh = mesh(
      g,
      painted({
        key: 'swab',
        uniforms: { uD: this.uD },
        head: 'uniform float uD;float hq(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.7)))*43758.5);}float nq(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hq(i),hq(i+vec3(1,0,0)),f.x),mix(hq(i+vec3(0,1,0)),hq(i+vec3(1,1,0)),f.x),f.y),mix(mix(hq(i+vec3(0,0,1)),hq(i+vec3(1,0,1)),f.x),mix(hq(i+vec3(0,1,1)),hq(i+vec3(1)),f.x),f.y),f.z);}',
        frag: 'if(vO.z<1.25&&pr>.8){float n=nq(vO*vec3(7.,7.,3.5))*.6+nq(vO*vec3(19.,19.,5.))*.4;float k=smoothstep(1.35,-.55,vO.z+(n-.5)*1.1-uD*1.5+.4)*smoothstep(0.,.12,uD);diffuseColor.rgb*=.86+.24*n;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.46,.23,.07),vec3(.11,.045,.014),clamp(uD*1.1-.15+(n-.5)*.5,0.,1.)),k);}',
      }),
    );
    this.mesh.rotation.set(0, 0, 0);
    w.scene.add(this.mesh);
    this.q = new T.Quaternion();
  }
  // where to go this frame: a point on the wall, how far off the paint, how big one unit of cotton is, and what it is rubbing
  move(dt, x, y, up, size, rub, quick = 14) {
    if (this.away > 0) {
      this.away -= dt;
      const t = 1 - this.away / 0.75;
      if (t < 0.5) {
        const k = t * 2;
        this.pos.y -= dt * size * (10 + 90 * k);
        this.pos.z += dt * size * 14;
      } else {
        if (!this.fresh) {
          this.fresh = true;
          this.shelf.drop(this.dirt);
          this.dirt = 0;
          this.pos.set(x + size * 9, y - size * 16, size * 5);
        }
        const k = Math.min(1, dt * 11);
        this.pos.x += (x - this.pos.x) * k;
        this.pos.y += (y - this.pos.y) * k;
        this.pos.z += (size * 0.3 - this.pos.z) * k;
      }
      this.old = null;
    } else {
      const k = 1 - Math.exp(-dt * quick),
        px = this.pos.x,
        py = this.pos.y;
      this.pos.x += (x - px) * k;
      this.pos.y += (y - py) * k;
      this.pos.z += (size * (up ? 2.6 : 0.3) - this.pos.z) * (1 - Math.exp(-dt * 12));
      const down = !up && this.pos.z < size * 0.9;
      if (down && rub) {
        const a = this.old || [this.pos.x, this.pos.y],
          got = rub(a[0], a[1], this.pos.x, this.pos.y);
        this.dirt += got;
        this.old = [this.pos.x, this.pos.y];
        if (this.dirt > 1) {
          this.dirt = 1;
          this.away = 0.75;
          this.fresh = false;
          this.used++;
        }
      } else this.old = null;
      this.v.set(this.pos.x - px, this.pos.y - py, 0).multiplyScalar(1 / Math.max(dt, 0.001));
    }
    this.uD.value += (clamp(this.dirt) - this.uD.value) * Math.min(1, dt * 9);
    const m = this.mesh,
      sway = (this.sway ||= V());
    sway.lerp(
      V(clamp((this.v.x / size) * 0.012, -0.35, 0.35), clamp((this.v.y / size) * 0.012, -0.35, 0.35), 0),
      Math.min(1, dt * 8),
    );
    const d = LEAN.clone().sub(sway).normalize();
    this.turn += ((this.v.x * dt) / size) * 0.5;
    m.quaternion.setFromUnitVectors(V(0, 0, 1), d).multiply(this.q.setFromAxisAngle(V(0, 0, 1), this.turn));
    m.position.copy(this.pos);
    m.scale.setScalar(size);
    U.uSwA.value.copy(this.pos);
    U.uSwA.value.z = Math.max(0.02, this.pos.z - size * 0.25);
    U.uSwB.value.copy(this.pos).addScaledVector(d, size * 14);
  }
  hide(yes) {
    this.mesh.visible = !yes;
    if (yes) {
      U.uSwA.value.set(99, 99, 99);
      U.uSwB.value.set(99, 99, 99);
      this.old = null;
    }
  }
}

/* Used swabs, lying on the edge of the shelf at the bottom of the window. Flat drawing, but they do pile up */
export class Shelf {
  constructor(canvas, still) {
    this.c = canvas;
    this.still = still;
    this.list = [];
    this.fall = [];
    this.r = rng(9);
    this.fit();
    addEventListener('resize', () => this.fit());
  }
  fit() {
    if (!this.c) return;
    const k = Math.min(devicePixelRatio, 2),
      W = this.c.clientWidth,
      H = this.c.clientHeight;
    if (!W) return;
    this.c.width = W * k;
    this.c.height = H * k;
    this.k = k;
    this.W = W;
    this.H = H;
    this.back = document.createElement('canvas');
    this.back.width = W * k;
    this.back.height = H * k;
    const x = this.back.getContext('2d');
    x.scale(k, k);
    this.list.forEach((s) => this.one(x, s));
    this.paint();
  }
  one(x, { X, Y, a, d, l, s }) {
    x.save();
    x.translate(X, Y);
    x.rotate(a);
    const r = 5.4 * s,
      L = l * s,
      g = x.createLinearGradient(0, -2.4, 0, 2.6);
    x.shadowColor = 'rgba(0,0,0,.55)';
    x.shadowBlur = 5;
    x.shadowOffsetY = 3;
    g.addColorStop(0, '#e8c793');
    g.addColorStop(0.5, '#c6965a');
    g.addColorStop(1, '#6e4722');
    x.fillStyle = g;
    x.fillRect(-L / 2, -1.5 * s, L, 3 * s);
    const R = rng(Math.round(X * 7 + Y));
    for (const [q, w] of [
      [-1, d],
      [1, d * (0.1 + 0.75 * R())],
    ]) {
      const cx = q * (L / 2 + r * 0.5),
        h = x.createRadialGradient(cx - 1, -r * 0.5, 1, cx, 0, r * 2.1);
      const m = (a, b) => a.map((v, i) => Math.round(mix(v, b[i], w))).join();
      h.addColorStop(0, `rgb(${m([255, 251, 242], [150, 88, 36])})`);
      h.addColorStop(0.6, `rgb(${m([232, 224, 208], [96, 48, 17])})`);
      h.addColorStop(1, `rgb(${m([150, 138, 118], [40, 18, 7])})`);
      x.fillStyle = h;
      x.beginPath();
      for (let i = 0; i <= 24; i++) {
        const t = (i / 24) * TAU,
          e = 1 + 0.09 * Math.sin(t * 5 + X) + 0.05 * R();
        x.lineTo(cx + Math.cos(t) * r * 1.95 * e, Math.sin(t) * r * e);
      }
      x.fill();
    }
    x.restore();
  }
  drop(d) {
    if (!this.c || !this.W) return;
    const n = this.list.length + this.fall.length,
      r = this.r,
      s = this.W < 260 ? 0.8 : 1,
      wide = 6;
    let k = n,
      y = 0,
      m = wide;
    while (k >= m && m > 1) {
      k -= m;
      m--;
      y++;
    }
    const X = this.W / 2 + ((k + 0.5) / m - 0.5) * (this.W - 150 * s) * (m / wide) + (r() - 0.5) * 26,
      S = {
        X,
        Y: this.H - 5 * s - y * 7.5 * s,
        a: (r() - 0.5) * 0.34 * (y ? 1 : 0.35),
        d: clamp(d),
        l: 96 + r() * 14,
        s,
      };
    if (n > 20) {
      S.Y = this.H - 5 * s - r() * 40 * s;
      S.X = this.W / 2 + (r() - 0.5) * (this.W - 170 * s) * 0.8;
    }
    if (this.still) {
      this.list.push(S);
      this.one(this.back.getContext('2d'), S);
      this.paint();
    } else this.fall.push({ ...S, t: 0, y: -26, a0: S.a + (r() - 0.5) * 2.4 });
  }
  paint() {
    const x = this.c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, this.c.width, this.c.height);
    if (this.back) x.drawImage(this.back, 0, 0);
    x.scale(this.k, this.k);
    for (const f of this.fall) this.one(x, { ...f, Y: f.y, a: f.at ?? f.a0 });
  }
  update(dt) {
    if (!this.fall.length) return;
    for (const f of this.fall) {
      f.t += dt;
      const T0 = 0.3,
        k = clamp(f.t / T0);
      f.y =
        mix(-26, f.Y, k * k) -
        (f.t > T0 ? Math.abs(Math.sin((f.t - T0) * 16)) * 7 * Math.exp(-(f.t - T0) * 9) : 0);
      f.at = mix(f.a0, f.a, Math.min(1, f.t / 0.42));
    }
    for (const f of this.fall.filter((f) => f.t > 0.7)) {
      f.y = f.Y;
      const S = { ...f };
      this.list.push(S);
      this.one(this.back.getContext('2d'), S);
    }
    this.fall = this.fall.filter((f) => f.t <= 0.7);
    this.paint();
  }
  get count() {
    return this.list.length + this.fall.length;
  }
}

/* one fly. It is not painted */
export class Fly {
  constructor(w) {
    this.w = w;
    const L = [
      paint(at(ball(1, 14, 10), 0, 0, 0.16, 0, 0, 0, [0.17, 0.15, 0.15]), '#23262b', 0.35, 0.4),
      paint(at(ball(1, 16, 12), 0, -0.3, 0.15, 0, 0, 0, [0.19, 0.29, 0.16]), '#1b2a33', 0.22, 0.7),
      paint(at(ball(1, 14, 10), 0, 0.2, 0.15, 0, 0, 0, [0.14, 0.1, 0.11]), '#1a1a1c', 0.5),
    ];
    for (const s of [-1, 1]) {
      L.push(paint(at(ball(1, 12, 10), s * 0.1, 0.22, 0.18, 0, 0, 0, [0.075, 0.09, 0.08]), '#7a1f14', 0.25));
      for (const [a, b, c, d] of [
        [0.08, 0.22, 0.34, 0.42],
        [-0.02, 0.02, 0.42, 0.0],
        [-0.1, -0.16, 0.36, -0.46],
      ])
        L.push(
          paint(
            pipe(
              [
                [s * 0.1, a, 0.12],
                [s * (0.12 + c * 0.42), mix(a, b, 0.5), 0.3],
                [s * c * 0.92, mix(a, d, 0.7), 0.1],
                [s * c * 1.05, d, 0.015],
              ],
              0.016,
              4,
              7,
            ),
            '#0f0f11',
            0.5,
          ),
        );
    }
    this.g = new T.Group();
    this.g.add(mesh(join(L), painted({ key: 'fly' })));
    const wg = (s) =>
      at(
        sheet(6, 8, (u, v) => {
          const l = v * 0.74,
            W = 0.15 * Math.sin(Math.PI * Math.pow(v, 0.7)) + 0.01;
          return [s * (0.06 + 0.26 * v + (u - 0.5) * 2 * W), 0.06 - l, 0.27 + 0.03 * Math.sin(u * 3)];
        }),
        0,
        0,
        0,
      );
    this.wings = [-1, 1].map((s) => {
      const m = new T.Mesh(
        wg(s),
        new T.MeshPhysicalMaterial({
          color: '#d8dccf',
          transparent: true,
          opacity: 0.42,
          roughness: 0.2,
          clearcoat: 1,
          side: T.DoubleSide,
          depthWrite: false,
        }),
      );
      this.g.add(m);
      return m;
    });
    this.g.scale.setScalar(0.62);
    w.scene.add(this.g);
    this.a = 1.2;
    this.wait = 1;
    this.go = 0;
    this.air = 0;
    this.to = null;
    this.r = rng(77);
    this.p = V(0, 0, 0);
    this.g.visible = false;
  }
  land(x, y) {
    this.p.set(x, y, 0);
    this.g.visible = true;
  }
  shoo(box) {
    if (this.to) return;
    const r = this.r;
    for (let i = 0; i < 12; i++) {
      const x = mix(box[0], box[2], r()),
        y = mix(box[1], box[3], r());
      if (Math.hypot(x - this.p.x, y - this.p.y) > (box[3] - box[1]) * 0.45 || i === 11) {
        this.to = [this.p.x, this.p.y, x, y, r() * 6];
        this.air = 0;
        return;
      }
    }
  }
  // box: the part of the painting that is on the screen
  update(dt, t, box, swab, near) {
    if (!this.g.visible) return;
    const p = this.p,
      r = this.r;
    if (this.to) {
      this.air += dt / 1.15;
      const k = clamp(this.air),
        e = k * k * (3 - 2 * k),
        [a, b, c, d, s] = this.to,
        z = Math.sin(k * Math.PI),
        nx = mix(a, c, e) + Math.sin(k * 11 + s) * z * 0.8,
        ny = mix(b, d, e) + Math.cos(k * 9 + s) * z * 0.8 + z * 0.8;
      this.a = Math.atan2(ny - p.y, nx - p.x) - Math.PI / 2;
      p.set(nx, ny, z * 2.6);
      if (k >= 1) {
        this.to = null;
        p.z = 0;
        this.wait = 0.4 + r();
      }
    } else {
      if (swab && Math.hypot(swab.x - p.x, swab.y - p.y) < near && swab.z < near) this.shoo(box);
      if (p.x < box[0] || p.x > box[2] || p.y < box[1] || p.y > box[3]) this.shoo(box);
      this.wait -= dt;
      if (this.wait < 0) {
        if (this.go > 0) {
          this.go = 0;
          this.wait = 0.5 + r() * 2.4;
        } else {
          this.go = 0.5 + r() * 0.9;
          this.wait = 0.25 + r() * 0.7;
          this.a += (r() - 0.5) * 2.2;
        }
      }
      if (this.go) {
        p.x += -Math.sin(this.a) * this.go * dt;
        p.y += Math.cos(this.a) * this.go * dt;
      }
    }
    const g = this.g,
      buzz = this.to ? Math.sin(t * 190) * 1.0 : 0,
      rub = !this.to && !this.go ? Math.sin(t * 30) * 0.02 * smooth(0.6, 0.9, Math.sin(t * 1.7)) : 0;
    g.position.set(p.x + rub, p.y, p.z + 0.02);
    g.rotation.set(0, 0, this.a);
    this.wings.forEach((m, i) =>
      m.rotation.set(0, (i ? -1 : 1) * buzz * 0.8, this.to ? (i ? 1 : -1) * 0.9 : 0),
    );
  }
}

/* chips of paint that come away, and sparks from a fuse */
export class Bits {
  constructor(w) {
    const c = geo(
      [-0.5, -0.3, 0, 0.4, -0.45, 0.05, 0.55, 0.25, 0, -0.1, 0.5, 0.06],
      null,
      [0, 1, 2, 0, 2, 3],
    );
    this.flake = new Many(c, new T.MeshStandardMaterial({ roughness: 0.7, side: T.DoubleSide }), 90, {
      colours: true,
    });
    this.spark = new Many(ball(1, 6, 5), new T.MeshBasicMaterial({ color: '#fff' }), 70, {
      shadow: false,
      receive: false,
      colours: true,
    });
    w.scene.add(this.flake.mesh, this.spark.mesh);
    this.f = [];
    this.s = [];
    this.r = rng(3);
  }
  chip(x, y, c, k = 1) {
    const r = this.r;
    if (this.f.length < 90)
      this.f.push({
        p: V(x, y, 0.05),
        v: V((r() - 0.5) * 2.4 * k, r() * 2 * k, 1 + r() * 2.4 * k),
        a: r() * 6,
        b: r() * 6,
        w: 4 + r() * 9,
        s: 0.07 + r() * 0.15,
        c,
        t: 0,
      });
  }
  fire(x, y, k = 1) {
    const r = this.r;
    if (this.s.length < 70) {
      const a = r() * TAU,
        v = (1 + r() * 3) * k;
      this.s.push({
        p: V(x, y, 0.25),
        v: V(Math.cos(a) * v, Math.sin(a) * v + 1, r() * 2 * k),
        t: 0,
        l: 0.25 + r() * 0.5,
        s: 0.02 + r() * 0.035 * k,
      });
    }
  }
  update(dt) {
    if (!this.f.length && !this.s.length && !this.flake.mesh.count && !this.spark.mesh.count) return;
    const F = this.flake.clear(),
      S = this.spark.clear();
    this.f = this.f.filter((b) => (b.t += dt) < 3);
    this.s = this.s.filter((b) => (b.t += dt) < b.l);
    this.f.forEach((b, i) => {
      b.v.y -= dt * 11;
      b.v.multiplyScalar(1 - dt * 0.7);
      b.p.addScaledVector(b.v, dt);
      F.put(b.p.x, b.p.y, Math.max(0.05, b.p.z), b.a + b.t * b.w, b.b + b.t * b.w * 0.7, 0, b.s);
      F.tint(i, b.c);
    });
    this.s.forEach((b, i) => {
      b.v.y -= dt * 6;
      b.p.addScaledVector(b.v, dt);
      S.put(b.p.x, b.p.y, b.p.z, 0, 0, 0, b.s * (1 - b.t / b.l));
      this.spark.tint(i, HOT);
    });
    F.done();
    S.done();
  }
}
const HOT = new T.Color(9, 5, 1.6);
