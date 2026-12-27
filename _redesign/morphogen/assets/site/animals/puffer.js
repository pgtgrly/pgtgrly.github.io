/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's bomb, if it were a pufferfish.
import * as T from '../kit/three.min.js';
import { clamp, smooth } from '../kit/shape.js';
import { hide, body, eyeball, eyelids, V3 } from '../coat.js';
import { num, Mx, Blinker, breath, fin } from './parts.js';
import { FORMS } from '../forms/index.js';
import { BRAND } from '../brand.js';

const Q = new T.Quaternion(),
  A = V3();
export class Puffer {
  // black, round, short fuse
  static form = 'puffer';
  constructor(d) {
    const U = (this.U = { uReef: num(0), uPuff: num(0), uHot: num(0.25), uKiss: num(0), uSwim: num(0) });
    this.H = hide({
      key: 'puffer',
      gloss: 0.55,
      relief: 0.02,
      uniforms: U,
      pose: `float k=uPuff;vec3 g=vec3(1.+k*.46,1.+k*.5,1.+k*.36);float keep=max(w.y*.55,w.x*.8);vec3 q=p*mix(g,vec3(1.+k*.3),keep);q.z-=w.z*k*.12;q.z+=w.z*uKiss*.12;p=q+n*uBreath*.045*(1.-w.x)*(1.-w.y);float a=sin(uSwim)*.35*w.x;p.x+=a*(-.4-p.z)*.5;`,
      coat: `vec2 g=grains(R,23.,.6,.5);float l=smoothstep(.5,.56,a)*k,e=smoothstep(.42,.52,a)*k;c=mix(c,c*2.,smoothstep(.5,.1,g.x)*.4);ro=mix(ro,.36,l);float pulse=.72+.28*sin(uT*2.4+R.y*3.+R.x*2.);c=mix(c,vec3(1.,.105,.008)*(.35+uHot*1.6)*pulse,l*clamp(uHot*1.5+.12,0.,1.));c+=vec3(1.,.3,.05)*smoothstep(.62,.72,a)*k*uHot*.9*pulse;
        vec3 reef=mix(vec3(.003,.085,.17),vec3(.055,.62,.72),e);
        c=mix(c,reef*(.85+.3*pulse+.15*g.y),uReef);`,
    });
    this.b = body(d, this.H);
    const G = (this.group = new T.Group()),
      I = (this.inner = new T.Group());
    G.add(I);
    I.add(this.b.group);
    this.eyes = [-1, 1].map((s) => {
      const e = eyeball(0.27, {
        inner: '#ff8a3c',
        outer: '#ff5a1f',
        white: '#f4f0e6',
        iris: 0.72,
        pupil: 0.36,
        ring: '#6b1c05',
      });
      I.add(e);
      e.s = s;
      return e;
    });
    this.lids = [-1, 1].map((s) => {
      const l = eyelids({ at: [0, 0, 0], r: 0.272, yaw: 0.42, tilt: 0.06, open: [0.97, 0.5, 0.62] }, s, {
        edge: '#050506',
        skin: '#26272c',
        out: 1.5,
      });
      I.add(l);
      l.s = s;
      return l;
    });
    const dark = new T.MeshPhysicalMaterial({ color: BRAND.ink, roughness: 0.3, clearcoat: 0.7 }),
      ivory = new T.MeshPhysicalMaterial({
        color: BRAND.ivory,
        roughness: 0.4,
        emissive: '#ffb27a',
        emissiveIntensity: 0.12,
      }),
      cap = (this.cap = new T.Group());
    I.add(cap);
    const pts = [
      [0, 0.3],
      [0.3, 0.3],
      [0.35, 0.26],
      [0.35, 0.06],
      [0.39, 0],
      [0.4, -0.16],
      [0, -0.2],
    ]
      .map((p) => new T.Vector2(...p))
      .reverse();
    const L = new T.Mesh(new T.LatheGeometry(pts, 40), dark);
    L.castShadow = true;
    cap.add(L);
    this.fuseMat = new T.MeshStandardMaterial({ color: '#2b2d35', roughness: 0.8 });
    // Reuse one braided wick. Its glowing end follows the visible rings of
    // the tube as it burns down, without recreating mesh buffers every frame.
    this.thread = new T.CatmullRomCurve3([
      V3(0, 0.28, 0),
      V3(0.05, 0.55, 0),
      V3(0.3, 0.8, 0.05),
      V3(0.62, 0.86, 0.12),
    ]);
    this.fuse = new T.Mesh(new T.TubeGeometry(this.thread, 48, 0.062, 9), this.fuseMat);
    this.fuse.castShadow = true;
    cap.add(this.fuse);
    this.star = new T.Group();
    for (let i = 0; i < 3; i++) {
      const a = new T.Mesh(new T.CapsuleGeometry(0.088, 0.56, 6, 14), ivory);
      a.rotation.z = (i * Math.PI) / 3;
      a.castShadow = true;
      this.star.add(a);
    }
    const hub = new T.Mesh(new T.SphereGeometry(0.1, 20, 14), new T.MeshBasicMaterial({ color: '#ff5a1f' }));
    hub.position.z = 0.05;
    this.star.add(hub);
    cap.add(this.star);
    this.fins = [-1, 1].map((s) => {
      const q = fin(-0.75, 0.75, 0.1, 0.78, '#f4f0e6', 0.12);
      q.s = s;
      I.add(q);
      return q;
    });
    this.tail = fin(-0.6, 0.6, 0.05, 0.95, '#f4f0e6', 0.08);
    I.add(this.tail);
    this.top = fin(0.9, 1.9, 0.05, 0.6, '#f4f0e6', 0.05);
    I.add(this.top);
    const n = (this.n = 330),
      cone = new T.ConeGeometry(0.034, 0.4, 7);
    cone.translate(0, 0.2, 0);
    this.sp = new T.InstancedMesh(cone, new T.MeshPhysicalMaterial({ color: '#e8dfcf', roughness: 0.4 }), n);
    this.sp.castShadow = true;
    this.sp.frustumCulled = false;
    I.add(this.sp);
    const F0 = FORMS.puffer.f;
    this.roots = [];
    for (let i = 0; i < n; i++) {
      const y = 1 - (2 * (i + 0.5)) / n,
        r = Math.sqrt(1 - y * y),
        a = i * 2.39996,
        v = V3(Math.cos(a) * r, y, Math.sin(a) * r);
      let t = 0;
      for (let j = 0; j < 40; j++) t += -F0(v.x * t, v.y * t, v.z * t) * 0.9;
      const p = v.clone().multiplyScalar(t),
        X = Math.abs(p.x);
      if (
        p.z < -1.25 ||
        Math.hypot(X - 0.6, p.y - 0.44, p.z - 1.02) < 0.42 ||
        (Math.hypot(X, p.y + 0.1) < 0.36 && p.z > 0.8) ||
        Math.hypot(X, p.y - 1.2, p.z) < 0.5
      )
        continue;
      this.roots.push([p, v]);
    }
    this.sp.count = this.roots.length;
    this.puff = 0;
    this.want = 0;
    this.lid = new Blinker(3.2);
    this.look = V3();
    this.t = 0;
    this.burn = 0;
    this.kick = 0;
  }
  tap() {
    if (this.burn) return false;
    this.burn = 0.0001;
    return true;
  } // light the fuse
  update(dt, look, hot) {
    this.t += dt;
    const t = this.t,
      U = this.U,
      k = Math.min(1, dt * 3);
    this.look.x += (look.x - this.look.x) * k;
    this.look.y += (look.y - this.look.y) * k;
    let boom = false;
    if (this.burn) {
      this.burn += dt;
      this.want = Math.min(1.12, 0.25 + this.burn * 0.38);
      if (this.burn > 2.7) {
        boom = true;
        this.burn = 0;
        this.want = -0.12;
        this.kick = 1;
        this.after = 1.6;
      }
    } else if (this.after > 0) {
      this.after -= dt;
      this.want = -0.12;
    } else this.want = hot ? 0.55 : 0.12 + 0.05 * Math.sin(t * 0.6);
    const rate = this.kick > 0.9 ? 14 : this.after > 0 ? 9 : 2.4;
    this.puff += (this.want - this.puff) * Math.min(1, dt * rate);
    this.kick = Math.max(0, this.kick - dt * 0.8);
    const P = this.puff + (this.burn ? Math.sin(t * 38) * 0.012 * this.burn : 0);
    U.uPuff.value = P;
    U.uHot.value += ((this.burn ? 0.35 + this.burn * 0.4 : 0.22 + P * 0.3) - U.uHot.value) * k;
    U.uKiss.value = Math.max(0, Math.sin(t * 1.9)) ** 6 + this.kick;
    U.uSwim.value = t * 3.4;
    this.H.U.uBreath.value = breath(t, 3.4);
    this.H.U.uT.value = t;
    const g = V3(1 + P * 0.46, 1 + P * 0.5, 1 + P * 0.36),
      eg = 1 + P * 0.3;
    this.inner.rotation.set(
      -this.look.y * 0.22 + Math.sin(t * 0.8) * 0.04,
      this.look.x * 0.5 + Math.sin(t * 0.5) * 0.08 - 0.1 + Math.sin(this.kick * 9) * this.kick * 0.8,
      Math.sin(t * 0.9) * 0.05 + this.kick * Math.sin(t * 20) * 0.1,
    );
    this.inner.position.y = Math.sin(t * 1.1) * 0.07;
    const B = clamp(this.lid.step(dt) + (this.burn ? 0 : 0.22) + (this.after > 0 ? 0.3 : 0));
    for (const e of this.eyes) {
      A.set(e.s * 0.6, 0.44, 1.0);
      const m = A.clone().multiply(g).lerp(B0.copy(A).multiplyScalar(eg), 0.55);
      m.z -= 0.03;
      e.position.copy(m);
      e.rotation.set(
        clamp(-look.y * 0.4, -0.35, 0.35),
        clamp(look.x * 0.55 - this.inner.rotation.y * 0.5, -0.5, 0.5) +
          e.s * 0.16 -
          (this.burn ? e.s * 0.5 : 0),
        0,
      );
      const z = 1 + P * 0.18 + (this.burn ? 0.1 : 0);
      e.scale.setScalar(z);
      e.U.uPupil.value += ((this.burn ? 0.2 : hot ? 0.46 : 0.36) - e.U.uPupil.value) * k;
    }
    for (const l of this.lids) {
      l.position.copy(this.eyes[l.s < 0 ? 0 : 1].position);
      l.scale.copy(this.eyes[0].scale);
      l.shut(B);
    }
    this.cap.position.set(0.34, 1.17 * g.y - 0.03, -0.05);
    this.cap.rotation.set(-0.05, 0, -0.3);
    const len = this.burn ? 1 - Math.min(0.9, this.burn / 2.7) : 1,
      sw = Math.sin(t * 1.4) * 0.1;
    if (this.cap.visible) {
      const rings = Math.ceil(len * 48);
      this.fuse.geometry.setDrawRange(0, rings * 9 * 6);
      this.fuse.rotation.z = -sw;
      this.star.position.copy(this.thread.getPointAt(rings / 48, A)).applyQuaternion(this.fuse.quaternion);
    }
    this.star.rotation.z = -t * (this.burn ? 9 : 0.7);
    this.star.scale.setScalar(
      this.after > 0
        ? 0.02 + 0.9 * clamp(1 - this.after)
        : 1 + (this.burn ? Math.sin(t * 40) * 0.15 : Math.sin(t * 3) * 0.04),
    );
    for (const q of this.fins) {
      q.position.set(q.s * 1.16 * g.x, -0.1, 0.25);
      q.rotation.set(
        0.2,
        q.s > 0 ? 0.5 + Math.sin(t * 9) * 0.35 : Math.PI - 0.5 - Math.sin(t * 9 + 1) * 0.35,
        0,
      );
      q.U.uT.value = t * 1.6;
    }
    this.tail.position.set(-Math.sin(U.uSwim.value) * 0.2, 0.08, -1.6 * eg);
    this.tail.rotation.set(0, Math.PI / 2 + Math.sin(U.uSwim.value - 0.6) * 0.5, 0);
    this.top.position.set(-0.1, 1.1 * g.y, -0.72 * g.z);
    this.top.rotation.set(0, 0, 0);
    this.tail.U.uT.value = this.top.U.uT.value = t;
    if (Math.abs(P - (this.sl ?? -9)) > 0.004) {
      this.sl = P;
      const up = smooth(0.0, 0.75, P),
        Y = V3(0, 1, 0),
        S = V3(),
        m = Mx(),
        d = V3();
      this.roots.forEach(([p, v], i) => {
        d.copy(v)
          .lerp(B0.set(v.x, v.y, v.z - 1.7).normalize(), (1 - up) * 0.85)
          .normalize();
        Q.setFromUnitVectors(Y, d);
        S.set(0.8 + up * 0.5, 0.28 + up * 0.8, 0.8 + up * 0.5);
        this.sp.setMatrixAt(i, m.compose(A.copy(p).multiply(g).multiplyScalar(0.985), Q, S));
      });
      this.sp.instanceMatrix.needsUpdate = true;
    }
    return boom;
  }
}
const B0 = V3();
