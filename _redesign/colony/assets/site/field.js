/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Three meetings on open ground: a war, an escape, and a search for sugar.
import * as T from './kit/three.min.js';
import { Toys } from './toys.js';
import { clamp, smooth, rng, TAU } from './shape.js';
import { stand } from './insects.js';
import { PLACE, rock, pebbleMaterial } from './land.js';
import { Ant, Near } from './ants.js';
import { Lots } from './nest.js';
import { write } from './kit/strokes.js';
import { spelling } from './words.js';
import { apps } from './apps.js';
import { crystals } from './sugar.js';
const sugarWhite = [1, 1, 1];

const Q = [0, 0, 0, 1],
  rnd = (a, b) => a + Math.random() * (b - a);
// Specks in the air: acid, dust, honeydew, pollen
export class Specks {
  constructor(scene, cap = 400, color = '#fff6e0') {
    this.cap = cap;
    this.i = 0;
    this.p = new Float32Array(cap * 3);
    this.a = new Float32Array(cap * 2);
    this.v = Array.from({ length: cap }, () => [0, 0, 0, 0, 1, 0]);
    const g = new T.BufferGeometry();
    this.gp = new T.BufferAttribute(this.p, 3);
    this.ga = new T.BufferAttribute(this.a, 2);
    g.setAttribute('position', this.gp);
    g.setAttribute('aS', this.ga);
    this.m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uK: { value: 900 }, uC: { value: new T.Color(color) } },
      vertexShader:
        'attribute vec2 aS;varying float vA;uniform float uK;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(aS.x*uK/-m.z,0.,90.);vA=aS.y;}',
      fragmentShader:
        'varying float vA;uniform vec3 uC;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.||vA<=0.)discard;gl_FragColor=vec4(uC*1.5,vA*(1.-d*d));}',
    });
    this.o = new T.Points(g, this.m);
    this.o.frustumCulled = false;
    this.o.renderOrder = 8;
    scene.add(this.o);
  }
  add(x, y, z, vx, vy, vz, size, life, fall = 0) {
    const i = (this.i = (this.i + 1) % this.cap),
      v = this.v[i];
    this.p.set([x, y, z], i * 3);
    v[0] = vx;
    v[1] = vy;
    v[2] = vz;
    v[3] = life;
    v[4] = life;
    v[5] = fall;
    this.a[i * 2] = size;
  }
  step(dt, k) {
    this.m.uniforms.uK.value = k;
    for (let i = 0; i < this.cap; i++) {
      const v = this.v[i];
      if (v[3] <= 0) {
        this.a[i * 2 + 1] = 0;
        continue;
      }
      v[3] -= dt;
      v[1] -= v[5] * dt;
      const d = Math.exp(-dt * 2.2);
      v[0] *= d;
      v[1] *= v[5] ? 1 : d;
      v[2] *= d;
      this.p[i * 3] += v[0] * dt;
      this.p[i * 3 + 1] += v[1] * dt;
      this.p[i * 3 + 2] += v[2] * dt;
      this.a[i * 2 + 1] = clamp(v[3] / v[4]) * 0.55;
    }
    this.gp.needsUpdate = this.ga.needsUpdate = true;
  }
}

/* ---------- red against black ---------- */
export class War {
  reach = 0.95;
  constructor(land, scene, n = 70) {
    this.land = land;
    this.t = 0;
    this.n = n;
    [this.x, this.z] = PLACE.war;
    this.near = new Near(2.6);
    this.army = [];
    this.sp = new Specks(scene, 500);
    for (let i = 0; i < n * 2; i++) this.join(i % 2, true);
    this.sway = 0;
  }
  join(red, first, goal) {
    const a = new Ant(red ? 'raider' : 'dusky', red ? rnd(1.08, 1.42) : rnd(0.95, 1.28), Math.random() * 10),
      s = red ? -1 : 1;
    a.red = red;
    a.hp = rnd(7, 15);
    a.max = a.hp;
    a.on = [];
    a.foe = null;
    a.state = 'go';
    a.pace = rnd(1.7, 3);
    a.p.x = this.x + s * (first ? rnd(0.5, 17) : rnd(19, 23));
    a.p.z = this.z + rnd(-9.5, 11);
    a.d.x = -s;
    a.d.z = 0;
    a.goal = goal || null;
    a.flank = rnd(-10, 10);
    a.deep = rnd(-8, 5);
    this.land.snap(a.p, a.n);
    this.army.push(a);
    return a;
  }
  tap(x, z) {
    for (let i = 0; i < 16; i++) this.join(1, false, { x: x + rnd(-2, 2), z: z + rnd(-2, 2) });
    for (const a of this.army)
      if (a.red && a.state === 'go' && Math.hypot(a.p.x - x, a.p.z - z) < 14) {
        a.goal = { x: x + rnd(-1.5, 1.5), z: z + rnd(-1.5, 1.5) };
        a.pace = 4.4;
      }
  }
  leave(a) {
    const f = a.foe;
    if (f) {
      f.on = f.on.filter((b) => b !== a);
      a.foe = null;
    }
    if (a.state === 'fight') a.state = 'go';
  }
  update(dt) {
    this.t += dt;
    const t = this.t,
      A = this.army;
    this.near.fill(A);
    this.sway = Math.sin(t * 0.05) * 5;
    let red = 0,
      black = 0;
    for (const a of A) {
      if (a.state !== 'dead' && a.state !== 'taken') a.red ? red++ : black++;
      if (a.hurt > 0) a.hurt -= dt;
    }
    for (const a of A) {
      const s = a.red ? 1 : -1,
        o = a.o;
      if (a.state === 'dead') {
        a.gone += dt;
        o.tuck += (1 - o.tuck) * dt * 2.4;
        a.rest(dt);
        a.n.x += (a.side.x - a.n.x) * dt * 2;
        a.n.y += (0.25 - a.n.y) * dt * 2;
        a.n.z += (a.side.z - a.n.z) * dt * 2;
        a.p.y += (this.land.y(a.p.x, a.p.z) + 0.1 * a.size - a.p.y) * dt * 3;
        if (a.gone > 50) a.p.y -= dt * 0.05;
        if (a.gone > 58) a.dead = true;
        continue;
      }
      if (a.state === 'taken') {
        const c = a.by;
        if (c.state !== 'carry') {
          a.state = 'dead';
          continue;
        }
        a.p.x = c.p.x + c.d.x * 0.62 * c.size;
        a.p.y = c.p.y + 0.16 * c.size;
        a.p.z = c.p.z + c.d.z * 0.62 * c.size;
        a.d.x = c.d.z;
        a.d.z = -c.d.x;
        continue;
      }
      if (a.state === 'carry') {
        o.jaw = 0.55;
        o.pitch = 0.25;
        a.step(dt, this.land, -s * 3, 0, Math.sin(t + a.seed) * 0.6, 1.5, 3);
        if (Math.abs(a.p.x - this.x) > 22) {
          a.load.dead = true;
          a.load = null;
          a.state = 'go';
          a.hp = a.max;
          o.pitch = 0;
        }
        continue;
      }
      if (a.state === 'fight') {
        const f = a.foe;
        if (!f || f.state === 'dead' || f.dead) {
          this.leave(a);
          continue;
        }
        const dx = f.p.x - a.p.x,
          dz = f.p.z - a.p.z,
          l = Math.hypot(dx, dz) || 1,
          lead = f.foe === a,
          want = lead ? 0.43 * (a.size + f.size) : 0.36 * a.size + 0.3 * f.size,
          pull = lead
            ? 0.55 * Math.sin(t * 2.1 + a.seed * 7) * Math.sin(t * 0.7 + a.seed)
            : 0.35 * Math.sin(t * 3 + a.seed * 5) - 0.25;
        if (l > 3) {
          this.leave(a);
          continue;
        }
        a.step(dt, this.land, dx, 0, dz, 0, 6);
        const m = (l - want) * 5 + pull;
        a.p.x += ((dx / l) * m + (dz / l) * 0.22 * Math.sin(a.seed * 9)) * dt;
        a.p.z += ((dz / l) * m - (dx / l) * 0.22 * Math.sin(a.seed * 9)) * dt;
        f.p.x += (dx / l) * -pull * 0.3 * dt;
        f.p.z += (dz / l) * -pull * 0.3 * dt;
        this.near.each(a.p.x, a.p.z, (b) => {
          if (b === a || b === f || b.foe === a || b.foe === f) return;
          const x = a.p.x - b.p.x,
            z = a.p.z - b.p.z,
            q = x * x + z * z;
          if (q < 1.9 && q > 1e-4) {
            const k = (dt * 0.9) / Math.max(0.3, q);
            a.p.x += x * k;
            a.p.z += z * k;
          }
        });
        a.go += (0.55 + 0.45 * Math.sin(t * 5 + a.seed) - a.go) * dt * 5;
        a.ph += dt * (1.1 + 0.7 * Math.sin(t * 3 + a.seed * 4)) * (pull < 0 ? -1 : 1);
        o.jaw = 0.35 + 0.4 * Math.max(0, Math.sin(t * 9 + a.seed * 20));
        o.pitch = -0.12 + 0.22 * Math.sin(t * 4 + a.seed * 3);
        o.yaw = 0.2 * Math.sin(t * 5 + a.seed);
        a.spray = (a.spray || rnd(1, 9)) - dt;
        const bend = a.spray < 1.1 ? 1 : 0;
        o.gaster += (bend * 1.75 - o.gaster) * dt * 5;
        if (bend && a.spray < 0.6 && Math.random() < dt * 34) {
          const y = a.p.y + 0.3 * a.size;
          this.sp.add(
            a.p.x - a.d.x * 0.05,
            y - 0.1,
            a.p.z - a.d.z * 0.05,
            a.d.x * rnd(2.5, 4.5) + rnd(-0.4, 0.4),
            rnd(0.2, 1.1),
            a.d.z * rnd(2.5, 4.5) + rnd(-0.5, 0.5),
            rnd(0.02, 0.055),
            rnd(0.25, 0.55),
            2.5,
          );
        }
        if (a.spray < 0) a.spray = rnd(4, 14);
        f.hp -= dt * (0.75 + 0.55 * (f.on.length - 1));
        if (f.hp <= 0) {
          f.state = 'dead';
          f.gone = 0;
          f.off = true;
          f.side = { x: f.d.z * 0.95, z: -f.d.x * 0.95 };
          const q = f.on;
          f.on = [];
          if (f.foe) f.foe.on = f.foe.on.filter((b) => b !== f);
          f.foe = null;
          for (const b of q) {
            b.foe = null;
            b.state = 'go';
            b.o.gaster = 0;
            b.hp = Math.min(b.max, b.hp + 2);
          }
        }
        continue;
      }
      // on the move: find someone to bite, or a fallen one to carry home
      o.gaster *= Math.exp(-dt * 5);
      o.jaw += (0.5 - o.jaw) * dt * 3;
      o.pitch *= Math.exp(-dt * 3);
      let foe = null,
        m = 4.6,
        px = 0,
        pz = 0;
      this.near.each(a.p.x, a.p.z, (b) => {
        if (b === a) return;
        const x = b.p.x - a.p.x,
          z = b.p.z - a.p.z,
          q = x * x + z * z;
        if (b.red !== a.red) {
          if (b.on.length < (b.seed > 8 ? 4 : 2) && b.state !== 'carry') {
            const c = q + b.on.length * 1.1;
            if (c < m) {
              m = c;
              foe = b;
            }
          }
        } else if (q < 1.7 && q > 1e-5) {
          px -= x / q;
          pz -= z / q;
        }
      });
      if (foe) {
        const x = foe.p.x - a.p.x,
          z = foe.p.z - a.p.z,
          l = Math.hypot(x, z);
        if (l < 0.62 * (a.size + foe.size)) {
          a.foe = foe;
          a.state = 'fight';
          foe.on.push(a);
          if (!foe.foe && foe.state === 'go') {
            foe.foe = a;
            foe.state = 'fight';
            a.on.push(foe);
          }
        } else a.step(dt, this.land, x / l + px * 0.1, 0, z / l + pz * 0.1, a.pace * 1.35, 7);
        continue;
      }
      if (!a.goal && Math.random() < dt * 0.25) {
        const c = A.find(
          (b) =>
            b.state === 'dead' && !b.dead && b.gone > 6 && Math.hypot(b.p.x - a.p.x, b.p.z - a.p.z) < 1.8,
        );
        if (c) {
          c.state = 'taken';
          c.by = a;
          a.load = c;
          a.state = 'carry';
          continue;
        }
      }
      let gx, gz;
      if (a.goal) {
        gx = a.goal.x - a.p.x;
        gz = a.goal.z - a.p.z;
        if (Math.hypot(gx, gz) < 1.5) {
          a.goal = null;
          a.pace = rnd(1.7, 3);
        }
      } else {
        gx = this.x + this.sway * 0.6 + s * (4 + a.deep) - a.p.x;
        gz = (this.z + a.flank - a.p.z) * 0.8 + 2.5 * Math.sin(t * 0.9 + a.seed * 6);
        if (Math.hypot(gx, gz) < 2) {
          a.flank = rnd(-10, 10);
          a.deep = rnd(-8, 5);
        }
      }
      const l = Math.hypot(gx, gz) || 1;
      a.step(dt, this.land, gx / l + px * 0.28, 0, gz / l + pz * 0.28, a.pace, 4);
    }
    if (red < this.n && Math.random() < dt * 5) this.join(1);
    if (black < this.n * (1 + 0.0) && Math.random() < dt * 5) this.join(0);
    if (A.some((a) => a.dead)) this.army = A.filter((a) => !a.dead);
    this.red = red;
    this.black = black;
  }
  draw(herd) {
    for (const a of this.army) a.draw(herd);
    this.sp.step(1 / 60, herd.k);
  }
}

/* ---------- the studio's bomb, lost in the grass. Its spark is the asterisk from a cron line ---------- */
class Bomb {
  constructor(land, x, z, R) {
    this.R = R;
    this.x = x;
    this.z = z;
    this.y0 = land.y(x, z) + R * 0.9;
    this.lit = 0;
    this.v = 0;
    this.h = 0;
    this.w = 0;
    this.t = 0;
    const g = (this.g = new T.Group()),
      d = new T.Vector3(0.55, 0.83, 0).normalize(),
      black = new T.MeshPhysicalMaterial({
        color: '#0a0a0c',
        roughness: 0.28,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
      }),
      put = (geo, m, p) => {
        const o = new T.Mesh(geo, m);
        if (p) o.position.copy(p);
        o.castShadow = o.receiveShadow = true;
        g.add(o);
        return o;
      },
      v = (a, b, c) => new T.Vector3(a, b, c);
    put(new T.SphereGeometry(1, 64, 44), black);
    const cap = put(
      new T.CylinderGeometry(0.31, 0.37, 0.26, 40),
      new T.MeshPhysicalMaterial({ color: '#15161a', roughness: 0.38, metalness: 0.5, clearcoat: 0.6 }),
      d.clone().multiplyScalar(1.06),
    );
    cap.quaternion.setFromUnitVectors(v(0, 1, 0), d);
    const cord = new T.CatmullRomCurve3([
      d.clone().multiplyScalar(1.1),
      v(0.8, 1.3, 0.03),
      v(0.94, 1.44, -0.03),
      v(1.12, 1.46, 0),
    ]);
    put(
      new T.TubeGeometry(cord, 28, 0.075, 8),
      new T.MeshStandardMaterial({ color: '#c4a076', roughness: 0.95 }),
    );
    const crack = [
        [0.64, 0.5],
        [0.5, 0.38],
        [0.68, 0.3],
        [0.5, 0.14],
        [0.62, 0.06],
        [0.44, -0.1],
      ].map(([a, b]) => v(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b))),
      ivory = new T.MeshStandardMaterial({ color: '#f4f0e6', roughness: 0.55 });
    crack.slice(1).forEach((p, i) => {
      const a = crack[i],
        m = a.clone().lerp(p, 0.5).setLength(1.006);
      put(new T.TubeGeometry(new T.CatmullRomCurve3([a, m, p]), 6, 0.034 * (1 - i * 0.12), 6), ivory);
    });
    this.star = new T.Group();
    this.star.position.set(1.24, 1.5, 0);
    this.hot = new T.MeshStandardMaterial({
      color: '#f4f0e6',
      roughness: 0.5,
      emissive: '#ff9a3c',
      emissiveIntensity: 0.25,
    });
    for (let i = 0; i < 3; i++) {
      const m = new T.Mesh(new T.CapsuleGeometry(0.085, 0.46, 4, 12), this.hot);
      m.rotation.z = (i * Math.PI) / 3;
      m.castShadow = true;
      this.star.add(m);
    }
    g.add(this.star);
    g.scale.setScalar(R);
    g.rotation.set(-0.12, -0.42, 0.1);
    land.group.add(g);
    this.fire = new Specks(land.group, 420, '#ffc46a');
    this.smoke = new Specks(land.group, 160, '#b89a78');
    this.tip = v(0, 0, 0);
    this.place();
  }
  place() {
    this.g.position.set(this.x, this.y0 + this.h, this.z);
    this.g.updateMatrixWorld();
    this.star.getWorldPosition(this.tip);
  }
  light() {
    if (!this.lit) this.lit = 1.9;
  }
  step(dt, bang) {
    this.t += dt;
    this.star.rotation.z += dt * (this.lit ? 7 : 0.5);
    this.hot.emissiveIntensity = this.lit ? 3 + Math.sin(this.t * 41) : 0.25 + 0.1 * Math.sin(this.t * 2);
    const p = this.tip;
    if (this.lit) {
      for (let i = 0; i < 3; i++)
        this.fire.add(p.x, p.y, p.z, rnd(-4, 4), rnd(-1, 5), rnd(-4, 4), rnd(0.05, 0.13), rnd(0.2, 0.5), 9);
      this.g.scale.setScalar(this.R * (1 + 0.03 * Math.sin(this.t * 26) * (1.9 - this.lit)));
      this.lit -= dt;
      if (this.lit <= 0) {
        this.lit = 0;
        this.v = 6;
        this.w = rnd(2, 3) * (Math.random() < 0.5 ? -1 : 1);
        this.g.scale.setScalar(this.R);
        for (let i = 0; i < 190; i++) {
          const a = rnd(0, TAU),
            k = rnd(3, 13);
          this.fire.add(
            this.x,
            this.y0,
            this.z,
            Math.cos(a) * k,
            rnd(1, 12),
            Math.sin(a) * k,
            rnd(0.06, 0.2),
            rnd(0.4, 1.1),
            12,
          );
        }
        for (let i = 0; i < 70; i++) {
          const a = rnd(0, TAU),
            k = rnd(2, 8);
          this.smoke.add(
            this.x + Math.cos(a),
            this.y0 - this.R * 0.7,
            this.z + Math.sin(a),
            Math.cos(a) * k,
            rnd(0.2, 2.4),
            Math.sin(a) * k,
            rnd(0.08, 0.34),
            rnd(0.6, 1.5),
          );
        }
        bang();
      }
    }
    if (this.h > 0 || this.v) {
      this.v -= 14 * dt;
      this.h += this.v * dt;
      this.g.rotation.y += this.w * dt;
      if (this.h < 0) {
        this.h = 0;
        this.v = this.v < -2 ? -this.v * 0.36 : 0;
        this.w *= 0.5;
      }
    }
    this.place();
  }
}

/* ---------- trap-jaws ---------- */
export class Trap {
  constructor(land, scene) {
    this.land = land;
    [this.x, this.z] = PLACE.trap;
    this.t = 0;
    const R = rng(41);
    this.dust = new Specks(scene, 260, '#d8b48c');
    this.rocks = [
      [-6.8, -4.6, 1.5],
      [4.9, -4.8, 2.1],
      [6.6, 1.6, 1.2],
      [-9.6, -7, 1.3],
      [-7.4, 2.4, 1.1],
      [-1.9, -3.9, 1.15],
    ].map(([x, z, r], i) => {
      x += this.x;
      z += this.z;
      const m = new T.Mesh(
        rock(30 + i, 3, 0.16),
        Object.assign(pebbleMaterial(), {
          color: new T.Color(['#a3927c', '#8f8b84', '#a8947c', '#857a70', '#a08468', '#94877a'][i]),
          roughness: 0.8,
        }),
      );
      const y = land.y(x, z) + r * 0.42;
      m.position.set(x, y, z);
      m.scale.set(r, r * 0.85, r);
      m.rotation.y = R() * 6;
      m.castShadow = m.receiveShadow = true;
      land.group.add(m);
      return { x, y, z, r: r * 0.93 };
    });
    this.ants = Array.from({ length: 11 }, (_, i) => {
      const b = i * 2.4,
        r = 2.6 + 1.25 * Math.sqrt(i),
        a = new Ant('trapjaw', rnd(1.4, 1.75), R() * 10);
      a.p.x = this.x + Math.cos(b) * r;
      a.p.z = this.z + Math.sin(b) * r;
      land.snap(a.p, a.n);
      a.d.x = Math.cos(b * 3);
      a.d.z = Math.sin(b * 3);
      a.o.jaw = 1.45;
      a.cool = i === 0 ? 1 : rnd(3, 14);
      a.vel = null;
      a.t = 0;
      return a;
    });
    this.scouts = Array.from({ length: 5 }, () => {
      const a = new Ant('raider', rnd(1, 1.2), R() * 10);
      a.p.x = this.x + rnd(-9, 9);
      a.p.z = this.z + rnd(-6, 6);
      land.snap(a.p, a.n);
      return a;
    });
  }
  fire(a, from) {
    if (a.vel) return;
    let x = from ? a.p.x - from.x : -a.d.x,
      z = from ? a.p.z - from.z : -a.d.z;
    const l = Math.hypot(x, z) || 1;
    x = x / l + rnd(-0.35, 0.35);
    z = z / l + rnd(-0.35, 0.35);
    const cx = this.x - a.p.x,
      cz = this.z - a.p.z,
      far = Math.hypot(cx, cz);
    if (far > 5) {
      x += (cx / far) * 1.2;
      z += (cz / far) * 1.2;
    }
    const h = rnd(2.4, 4.6);
    a.vel = { x: x * h, y: rnd(7.5, 11), z: z * h };
    a.spin = rnd(5, 9) * (Math.random() < 0.5 ? -1 : 1);
    a.roll = 0;
    a.o.jaw = -0.12;
    a.hops = 0;
    const y = a.p.y + 0.15;
    for (let i = 0; i < 16; i++)
      this.dust.add(
        a.p.x + a.d.x * 0.5,
        y,
        a.p.z + a.d.z * 0.5,
        rnd(-2.4, 2.4),
        rnd(0.3, 2.6),
        rnd(-2.4, 2.4),
        rnd(0.05, 0.16),
        rnd(0.5, 1.3),
        1.5,
      );
  }
  tap(x, z) {
    let hitOne = false;
    for (const a of this.ants)
      if (!a.vel && Math.hypot(a.p.x - x, a.p.z - z) < 3) {
        this.fire(a, { x, z });
        hitOne = true;
      }
    if (!hitOne) {
      let b = null,
        m = 1e9;
      for (const a of this.ants) {
        const d = Math.hypot(a.p.x - x, a.p.z - z);
        if (!a.vel && d < m) {
          m = d;
          b = a;
        }
      }
      if (b) this.fire(b, { x, z });
    }
  }
  update(dt) {
    this.t += dt;
    const near = (a, r) =>
      this.ants.find((b) => b !== a && !b.vel && Math.hypot(a.p.x - b.p.x, a.p.z - b.p.z) < r);
    for (const a of this.scouts) {
      a.t = (a.t || 0) - dt;
      if (a.t < 0) {
        a.t = rnd(1, 3);
        a.g = [this.x + rnd(-8, 8), this.z + rnd(-5, 6)];
      }
      let wx = a.g[0] - a.p.x,
        wz = a.g[1] - a.p.z;
      for (const r of this.rocks) {
        const x = a.p.x - r.x,
          z = a.p.z - r.z,
          d = Math.hypot(x, z);
        if (d < r.r + 1) {
          wx += (x / d) * 8;
          wz += (z / d) * 8;
        }
      }
      a.step(dt, this.land, wx, 0, wz, 2.1, 4);
      const b = near(a, 1.5);
      if (b && b.cool < 0) this.fire(b, a.p);
    }
    for (const a of this.ants) {
      a.cool -= dt;
      if (a.vel) {
        const v = a.vel;
        v.y -= 9.5 * dt;
        a.p.x += v.x * dt;
        a.p.y += v.y * dt;
        a.p.z += v.z * dt;
        a.roll += a.spin * dt;
        a.o.tuck += (0.45 - a.o.tuck) * dt * 6;
        for (const r of this.rocks) {
          const x = a.p.x - r.x,
            y = a.p.y - r.y,
            z = a.p.z - r.z,
            d = Math.hypot(x, y, z),
            R = r.r + 0.3;
          if (d < R) {
            const nx = x / d,
              ny = y / d,
              nz = z / d,
              q = v.x * nx + v.y * ny + v.z * nz;
            if (q < 0) {
              v.x -= 1.7 * q * nx;
              v.y -= 1.7 * q * ny;
              v.z -= 1.7 * q * nz;
              a.spin *= -1;
              for (let i = 0; i < 5; i++)
                this.dust.add(
                  a.p.x,
                  a.p.y,
                  a.p.z,
                  nx + rnd(-1, 1),
                  ny + rnd(-1, 1),
                  nz + rnd(-1, 1),
                  0.07,
                  0.7,
                  1,
                );
            }
            a.p.x = r.x + nx * R;
            a.p.y = r.y + ny * R;
            a.p.z = r.z + nz * R;
          }
        }
        const g = this.land.y(a.p.x, a.p.z) + 0.2;
        if (a.p.y < g && v.y < 0) {
          a.p.y = g;
          for (let i = 0; i < 6; i++)
            this.dust.add(
              a.p.x,
              g,
              a.p.z,
              rnd(-1.5, 1.5),
              rnd(0.2, 1.2),
              rnd(-1.5, 1.5),
              rnd(0.05, 0.12),
              rnd(0.4, 0.9),
              1,
            );
          if (a.hops++ < 2 && v.y < -2) {
            v.y *= -0.38;
            v.x *= 0.6;
            v.z *= 0.6;
            a.spin *= 0.6;
          } else {
            a.vel = null;
            a.cool = rnd(4, 12);
            a.up = 0;
            const b = near(a, 2.1);
            if (b) {
              b.startle = 0.12;
              b.scare = a.p;
            }
          }
        }
      } else {
        a.o.tuck *= Math.exp(-dt * 5);
        a.o.jaw += (1.45 - a.o.jaw) * dt * 1.6;
        if (a.startle > 0 && (a.startle -= dt) <= 0) {
          this.fire(a, a.scare);
          continue;
        }
        a.t -= dt;
        if (a.t < 0) {
          a.t = rnd(1.5, 4);
          a.w = rnd(-1, 1);
          a.v0 = Math.random() < 0.5 ? rnd(0.5, 1.1) : 0;
        }
        const cx = this.x - a.p.x,
          cz = this.z - a.p.z,
          k = Math.hypot(cx, cz) > 6 ? 0.25 : 0;
        let wx = a.d.x + a.d.z * a.w * 0.6 + cx * k,
          wz = a.d.z - a.d.x * a.w * 0.6 + cz * k;
        for (const r of this.rocks) {
          const x = a.p.x - r.x,
            z = a.p.z - r.z,
            d = Math.hypot(x, z);
          if (d < r.r + 1.2) {
            wx += (x / d) * 3;
            wz += (z / d) * 3;
          }
        }
        a.v0 > 0 ? a.step(dt, this.land, wx, 0, wz, a.v0, 3) : a.step(dt, this.land, wx, 0, wz, 0, 0.8);
        if (a.cool < -6 && Math.random() < dt * 0.12) this.fire(a);
      }
    }
  }
  draw(herd) {
    for (const a of this.scouts) a.draw(herd);
    for (const a of this.ants) {
      if (!a.vel) {
        a.draw(herd);
        continue;
      }
      const { d } = a,
        c = Math.cos(a.roll),
        s = Math.sin(a.roll);
      stand(Q, d.x * c, s, d.z * c, -d.x * s, c, -d.z * s);
      const h = 0.2 * a.size;
      herd.put(
        a.kind,
        a.p.x + d.x * s * h,
        a.p.y - c * h + h,
        a.p.z + d.z * s * h,
        Q[0],
        Q[1],
        Q[2],
        Q[3],
        a.size,
        0,
        0,
        a.seed,
        a.o,
      );
    }
    this.dust.step(1 / 60, herd.k);
  }
}

/* ---------- scent ---------- */
const N = 128,
  SPAN = 52;
export class Forage {
  constructor(land, scene, n = 190, still = false) {
    this.land = land;
    [this.x, this.z] = PLACE.forage;
    this.t = 0;
    this.a = new Float32Array(N * N);
    this.b = new Float32Array(N * N);
    this.w = new Float32Array(N * N);
    this.px = new Uint8Array(N * N * 4);
    this.tex = new T.DataTexture(this.px, N, N);
    this.tex.minFilter = this.tex.magFilter = T.LinearFilter;
    this.tex.needsUpdate = true;
    land.trail.value = this.tex;
    this.lag = 0;
    this.near = new Near(1.2);
    const glass = new T.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0.08,
      clearcoat: 1,
      transparent: true,
      opacity: 0.82,
      envMapIntensity: 1.6,
    });
    this.sugar = new Lots(land.group, new T.BoxGeometry(1, 1.15, 0.85), glass, 1500);
    this.food = [];
    this.long = false;
    const slim = n < 150;
    if (slim) this.wide = 0.4;
    this.bomb = slim
      ? new Bomb(land, this.x + 5.2, this.z - 14.6, 1.7)
      : new Bomb(land, this.x + 10.5, this.z + 2.2, 2.1);
    this.toys = slim
      ? new Toys(land, [this.x - 3.15, this.z - 14.1], [this.x - 7.5, this.z - 13.4], 1.82)
      : new Toys(land, [this.x + 9.6, this.z + 9.2], [this.x + 13.4, this.z + 7.6], 1.75);
    this.cx = this.x + (slim ? 1.4 : 3.4);
    this.cz = this.z - (slim ? 8.5 : 6.1);
    this.still = still;
    this.select(apps.app);
    this.drop(this.x + (slim ? -5 : 3), this.z + (slim ? 6 : 10), 60);
    this.ants = Array.from({ length: n }, () => {
      const a = new Ant('lasius', rnd(0.78, 1.02), Math.random() * 10),
        b = rnd(0, TAU);
      a.p.x = this.x + Math.cos(b) * rnd(1, 15);
      a.p.z = this.z + Math.sin(b) * rnd(1, 11);
      a.d.x = Math.cos(b);
      a.d.z = Math.sin(b);
      a.pace = rnd(2.6, 3.7);
      a.age = rnd(0, 20);
      land.snap(a.p, a.n);
      return a;
    });
    this.stock = 0;
  }
  // Start with a few well-worn paths. A tiny plume at every footstep
  // takes hundreds of rounds to make these from scratch.
  trails() {
    for (const g of this.food) {
      const dx = g.x - this.x,
        dz = g.z - this.z;
      const steps = Math.ceil((Math.hypot(dx, dz) * N) / SPAN);
      for (let k = 1; k <= steps; k++) {
        const f = k / steps,
          wave = Math.sin(f * TAU) * 0.084;
        const c = this.cell(this.x + dx * f + dz * wave, this.z + dz * f - dx * wave);
        if (c > 0) this.a[c] = 1.35;
      }
    }
  }
  drop(x, z, n) {
    const l = [];
    for (let i = 0; i < n; i++) {
      const r = 0.17 * Math.sqrt(i),
        b = i * 2.4,
        s = rnd(0.13, 0.24);
      l.push([
        x + Math.cos(b) * r,
        z + Math.sin(b) * r,
        s,
        rnd(0, 6),
        0.5 * Math.max(0, 1 - (r / (0.17 * Math.sqrt(n))) ** 1.5) * (0.5 + n / 130),
      ]);
    }
    this.food.push({ x, z, l, r: 0.17 * Math.sqrt(n) + 0.35 });
    const own = this.food.filter((f) => !f.word);
    if (own.length > 5) this.food.splice(this.food.indexOf(own.find((f) => !f.l.length) || own[0]), 1);
  }
  select(app) {
    this.app = app;
    this.here = this.long = this.blown = this.gilded = false;
    this.words = spelling(app);
    const b = this.bomb;
    b.g.visible = b.fire.o.visible = b.smoke.o.visible = !!this.words.before;
    b.lit = b.v = b.w = b.h = 0;
    b.g.scale.setScalar(b.R);
    for (const bits of [b.fire, b.smoke]) {
      bits.a.fill(0);
      for (const v of bits.v) v[3] = 0;
    }
    this.spell();
  }
  act() {
    this.here = 0;
    if (this.words.before && !this.still) return this.bomb.light();
    this.blown = !this.still;
    if (!this.still) this.toys.bang();
    this.gilded = !this.gilded;
    this.spell();
  }
  // the short word now, or the long one if you wait: the ants eat the first, and the second takes its place
  spell() {
    this.food = this.food.filter((f) => !f.word);
    this.full = 0;
    this.sent = this.blown ? this.t : -9;
    this.blown = false;
    if (!this.app) return;
    if (!this.words.before) {
      for (const g of crystals(this.app, this.cx, this.cz, this.wide ? 11.8 : 16.4, this.gilded)) {
        this.full += g.l.length;
        this.food.push(g);
      }
      return;
    }
    const word = this.long ? this.words.after : this.words.before,
      size = write(word, { gap: 0.3 }).box.w,
      h = Math.min(this.long ? 5.1 : 6.8, (this.wide ? 21 : 26) / Math.max(1, size)),
      text = write(word, { height: h, gap: 0.3 }),
      step = this.long ? 0.24 : 0.25,
      x0 = this.x + (this.wide ?? 3.4),
      z0 = this.z - 4.6 - h / 2;
    this.long = !this.long;
    text.letters.forEach((letter, k) => {
      const l = [];
      for (const s of text.strokes.filter((_, i) => text.of[i] === k))
        for (let i = 1; i < s.length; i++) {
          const [ax, ay] = s[i - 1],
            [bx, by] = s[i],
            len = Math.hypot(bx - ax, by - ay),
            n = Math.max(1, Math.round(len / step));
          for (let j = 0; j < n; j++)
            for (const o of [-1, 0, 1]) {
              const t = (j + rnd(0, 1)) / n,
                nx = -(by - ay) / len,
                nz = (bx - ax) / len;
              l.push([
                x0 + ax + (bx - ax) * t + nx * o * 0.3 + rnd(-0.08, 0.08),
                z0 - (ay + (by - ay) * t) + nz * -o * 0.3 + rnd(-0.08, 0.08),
                rnd(0.24, 0.36),
                rnd(0, 6),
                o ? 0 : rnd(0.05, 0.14),
              ]);
            }
        }
      for (let i = l.length; i-- > 1;) {
        const j = (Math.random() * i) | 0;
        [l[i], l[j]] = [l[j], l[i]];
      }
      this.full += l.length;
      this.food.push({ x: x0 + letter.x, z: z0 - letter.y, l, r: h * 0.55, word: true });
    });
  }
  // it goes off: the ants run, the sugar is thrown up, and what comes down is the other word
  bang() {
    const b = this.bomb;
    this.blown = true;
    this.toys.bang();
    this.spell();
    for (const a of this.ants)
      if (!a.hide && Math.hypot(a.p.x - b.x, a.p.z - b.z) < 17) a.fear = rnd(1.2, 2.6);
  }
  tap(x, z) {
    const b = this.bomb;
    if (this.words.before && Math.hypot(x - b.x, z - b.z + 1) < 4.2) return this.act();
    if (this.app && !this.words.before && Math.hypot(x - this.cx, z - this.cz) < 6.6) return this.act();
    if (Math.abs(x - this.x) < 25 && Math.abs(z - this.z) < 25) this.drop(x, z, 60);
  }
  cell(x, z) {
    const i = (((x - this.x) / SPAN + 0.5) * N) | 0,
      k = (((z - this.z) / SPAN + 0.5) * N) | 0;
    return i < 1 || k < 1 || i > N - 2 || k > N - 2 ? -1 : i + k * N;
  }
  smell(x, z) {
    const c = this.cell(x, z);
    return c < 0 ? -0.2 : this.a[c];
  }
  update(dt, u) {
    this.t += dt;
    const bm = this.bomb;
    if (this.words.before) bm.step(dt, () => this.bang());
    this.toys.step(dt);
    this.here = Math.abs(u) < 0.45 && dt < 0.05 ? (this.here || 0) + dt : 0;
    if (this.words.before && !this.still && this.here > 14) {
      this.here = 0;
      bm.light();
    }
    this.land.trailOn.value = smooth(-0.75, -0.2, u) * smooth(0.75, 0.5, u);
    this.near.fill(this.ants);
    const A = this.a,
      B = this.b,
      W = this.w;
    for (const a of this.ants) {
      const { p, d } = a;
      a.age += dt;
      const hx = this.x - p.x,
        hz = this.z - p.z,
        home = Math.hypot(hx, hz);
      let wx = d.x,
        wz = d.z,
        v = a.pace;
      if (a.load) {
        wx = hx / home + Math.sin(this.t * 1.7 + a.seed * 9) * 0.32;
        wz = hz / home + Math.cos(this.t * 1.3 + a.seed * 7) * 0.32;
        const l = this.smell(p.x + d.z * 0.8, p.z - d.x * 0.8),
          r = this.smell(p.x - d.z * 0.8, p.z + d.x * 0.8);
        wx += d.z * clamp(l - r, -0.4, 0.4);
        wz -= d.x * clamp(l - r, -0.4, 0.4);
        const c = this.cell(p.x, p.z);
        if (c >= 0) A[c] = Math.min(4, A[c] + dt * 3.1 * Math.exp(-a.age * 0.06));
        v *= 0.88;
        if (home < 1.1) {
          a.load = 0;
          a.age = 0;
          this.stock++;
          a.dive = rnd(0.2, 1.4);
          d.x = -hx / home || 1;
          d.z = -hz / home;
          a.n.y = 1;
        }
      } else if (a.dive > 0) {
        a.dive -= dt;
        a.hide = true;
        if (a.dive <= 0) {
          a.hide = false;
          a.go = 1;
          d.x = a.out ? a.out.x : Math.cos(a.seed * 9 + this.t);
          d.z = a.out ? a.out.z : Math.sin(a.seed * 9 + this.t);
          p.x = this.x + d.x;
          p.z = this.z + d.z;
        }
        continue;
      } else {
        const q = 0.62,
          sx = (c, s) => this.smell(p.x + (d.x * c + d.z * s) * 1.5, p.z + (d.z * c - d.x * s) * 1.5),
          f = sx(1, 0),
          l = sx(0.8, q),
          r = sx(0.8, -q),
          best = Math.max(f, l, r);
        a.turnBy = (a.turnBy || 0) * Math.exp(-dt * 1.4) + rnd(-1, 1) * dt * 5.5;
        let k = a.turnBy * 0.5;
        if (best > 0.05) {
          k = k * 0.35 + (l > f && l > r ? 0.95 : r > f && r > l ? -0.95 : 0);
          if (home < 24) {
            const away = -(d.x * hx + d.z * hz) / home;
            if (away < -0.35 && a.age > 0.6) k += 0.6;
          }
        }
        wx = d.x + d.z * k;
        wz = d.z - d.x * k;
        for (const g of this.food) {
          if (!g.l.length) continue;
          const x = g.x - p.x,
            z = g.z - p.z,
            m = x * x + z * z;
          if (m < (g.r + 1.4) ** 2) {
            const dist = Math.sqrt(m) || 0.001;
            wx = x / dist;
            wz = z / dist;
            if (dist < g.r && a.wait <= 0) {
              a.syrup = g.l.pop()[5];
              a.load = rnd(0.16, 0.24);
              a.age = 0;
              a.wait = 0.5;
              a.out = { x: (p.x - this.x) / home, z: (p.z - this.z) / home };
              d.x *= -1;
              d.z *= -1;
            }
            break;
          }
        }
        if (a.age > 26) {
          wx = hx / home + rnd(-0.4, 0.4);
          wz = hz / home + rnd(-0.4, 0.4);
          if (home < 1.1) {
            a.age = 0;
            a.out = null;
            a.dive = rnd(1, 5);
          }
        }
        if (home > 23) {
          wx += hx / home;
          wz += hz / home;
        }
        const c = this.cell(p.x, p.z);
        if (c >= 0) B[c] = Math.min(2, B[c] + dt * 0.5);
      }
      {
        const x = p.x - bm.x,
          z = p.z - bm.z,
          m = Math.hypot(x, z) || 1;
        if (a.fear > 0) {
          a.fear -= dt;
          wx = x / m + d.x * 0.3;
          wz = z / m + d.z * 0.3;
          v *= 2.1;
        }
        if (this.words.before && m < bm.R + 1.1) {
          wx += (x / m) * 5;
          wz += (z / m) * 5;
        }
      }
      a.wait -= dt;
      let meet = 0;
      this.near.each(p.x, p.z, (b) => {
        if (b === a || b.hide) return;
        const x = p.x - b.p.x,
          z = p.z - b.p.z,
          q = x * x + z * z;
        if (q < 0.75 && q > 1e-5) {
          wx += (x / q) * 0.13;
          wz += (z / q) * 0.13;
          if (q < 0.5 && !!a.load !== !!b.load) meet = 1;
        }
      });
      a.o.touch += (meet - a.o.touch) * dt * 6;
      a.o.pitch = a.load ? 0.15 : -0.05;
      a.step(dt, this.land, wx, 0, wz, v * (meet ? 0.55 : 1), 6.5);
    }
    this.lag += dt;
    if (this.lag > 0.09) {
      const fade = Math.exp(-this.lag / 17);
      this.lag = 0;
      W.set(A);
      for (let k = 1; k < N - 1; k++)
        for (let i = 1; i < N - 1; i++) {
          const c = i + k * N,
            v = W[c] * 0.82 + (W[c - 1] + W[c + 1] + W[c - N] + W[c + N]) * 0.045;
          A[c] = v * fade;
          B[c] *= fade;
          this.px[c * 4] = Math.min(255, v * 150);
          this.px[c * 4 + 1] = Math.min(255, B[c] * 110);
        }
      this.tex.needsUpdate = true;
    }
    let left = 0;
    for (const g of this.food) if (g.word) left += g.l.length;
    if (left < this.full * 0.42) this.spell();
    for (const g of this.food) if (!g.word && !g.l.length && !(g.back -= dt) && g.back !== 0) g.back = 30;
    if (this.food.every((g) => !g.l.length)) this.drop(this.x + rnd(-15, 15), this.z + rnd(-12, 12), 90);
  }
  draw(herd) {
    this.sugar.begin();
    const fly = this.t - this.sent < 2.2 ? this.t - this.sent : 0,
      b = this.bomb;
    for (const f of this.food)
      for (let [x, z, s, r, h, syrup] of f.l) {
        if (fly && syrup) {
          // Toss the grains into the air. Iron draws them to its poles, a
          // droplet falls like rain and an orbit turns about the middle.
          const a = clamp((fly - r * 0.047) / 1.24),
            k = 4 * a * (1 - a);
          h += k * (1.8 + s * 5);
          if (this.app.motion === 'attract') {
            x += (this.cx + (x < this.cx ? -3 : 3) - x) * k;
            z += (this.cz - 4 - z) * k;
          } else if (this.app.motion === 'orbit') {
            const dx = x - this.cx,
              dz = z - this.cz,
              th = TAU * (1 - (1 - a) ** 2);
            x = this.cx + dx * Math.cos(th) - dz * Math.sin(th);
            z = this.cz + dz * Math.cos(th) + dx * Math.sin(th);
          } else {
            z -= 3 * k;
            h += 4 * k;
            x += Math.sin(r * 4) * k * 1.6;
          }
          r += k * 4;
        } else if (fly && f.word) {
          const k = clamp((fly - r * 0.09) / 1.45),
            e = 1 - (1 - k) ** 1.7;
          if (k <= 0) continue;
          h += 34 * k * (1 - k) * (0.75 + s);
          x = b.x + (x - b.x) * e;
          z = b.z + (z - b.z) * e;
          r += fly * 9 * (1 - k);
        }
        const i = this.sugar.add(x, this.land.y(x, z) + s * 0.4 + h, z, s, s, s, [
          Math.sin(r) * 0.3,
          Math.sin(r / 2) * 0.9,
          0,
          Math.cos(r / 2) * 0.9,
        ]);
        this.sugar.tint(i, ...(syrup || sugarWhite));
      }
    for (const a of this.ants) {
      if (a.hide) continue;
      a.draw(herd);
      if (a.load) {
        const { p, d, n } = a,
          s = a.size;
        const i = this.sugar.add(
          p.x + d.x * 0.52 * s + n.x * 0.17,
          p.y + d.y * 0.5 * s + 0.17 * s,
          p.z + d.z * 0.52 * s,
          a.load,
        );
        this.sugar.tint(i, ...(a.syrup || sugarWhite));
      }
    }
    this.sugar.end();
    if (!this.words.before) return;
    b.fire.step(1 / 60, herd.k);
    b.smoke.step(1 / 60, herd.k);
  }
}
