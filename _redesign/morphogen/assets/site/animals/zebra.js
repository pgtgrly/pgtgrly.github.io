/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The zebra: only a head and a neck, chewing.
import * as T from '../kit/three.min.js';
import { clamp, mix, smooth, rng } from '../kit/shape.js';
import { hide, body, eyeball, V3 } from '../coat.js';
import { num, Mx, thread, Blinker, LIDS, breath, ear } from './parts.js';
import { ZEYE } from '../forms/index.js';

export class Zebra {
  static form = 'zebra';
  constructor(d) {
    const E = ZEYE,
      U = (this.U = {
        uYaw: num(0),
        uPitch: num(0),
        uRoll: num(0),
        uEar: { value: new T.Vector2() },
        uNeck: num(0),
        uChew: { value: new T.Vector2() },
        uSnort: num(0),
        uOpen: { value: V3(...E.open) },
        uShut: num(0),
        uWry: num(0),
      });
    this.H = hide({
      key: 'zebra',
      sheen: 0.15,
      uniforms: U,
      own: ['uOpen', 'uShut', 'uWry'],
      head: LIDS(E, 'vec3(0.)', 1),
      trim: `float l;float a=lidAt(R,l);return a>8.||l>1.3?1.:smoothstep(.02,.16,a);`,
      pose: `float sx=p.x<0.?-1.:1.;if(w.z>.002){float q=sx<0.?uEar.x:uEar.y;vec3 e=vec3(sx*.3,1.1,-.28);mat3 m=turn(vec3(0.,1.,0.),-sx*q*w.z)*turn(vec3(1.,0.,0.),-q*w.z*.35);p=e+m*(p-e);n=m*n;}
p.x+=uChew.x*w.y*(.3+p.z*.4);p.y-=uChew.y*w.y*(.2+p.z*.45);{float s=length(vec3(abs(p.x)-.215,p.y+.02,p.z-1.9));p+=n*uSnort*.05*smoothstep(.3,.08,s);}
float k=clamp((p.y+4.)/5.,0.,1.);p+=n*uBreath*(1.-w.x)*.07*smoothstep(-1.2,-3.,p.y);vec3 v=vec3(0.,.35,-.55);mat3 h=turn(vec3(0.,1.,0.),uYaw*w.x)*turn(vec3(1.,0.,0.),uPitch*w.x)*turn(vec3(0.,0.,1.),uRoll*w.x);p=v+h*(p-v);n=h*n;p.x+=uNeck*k*k;`,
      coat: `float l,al=lidAt(R,l);if(al<0.&&l<1.4)discard;c=mix(c,vec3(.011,.009,.009),smoothstep(.47,.53,a+(vn(R*9.)-.5)*.09)*k);c*=.92+.16*vn(R*vec3(50.,20.,50.));if(l<1.5)c=mix(vec3(.006,.004,.004),c,smoothstep(.02,.1,al));`,
    });
    this.b = body(d, this.H);
    this.group = new T.Group();
    this.turn = new T.Group();
    this.group.add(this.turn);
    this.turn.add(this.b.group);
    const h = (this.head = new T.Group());
    h.matrixAutoUpdate = false;
    this.turn.add(h);
    this.eyes = [-1, 1].map((s) => {
      const e = eyeball(E.r, {
        inner: '#3a2010',
        outer: '#190c06',
        iris: 1.25,
        pupil: 0.5,
        slit: 0,
        ring: '#0c0604',
      });
      e.position.set(s * E.at[0], E.at[1], E.at[2]);
      h.add(e);
      e.s = s;
      return e;
    });
    const lm = new T.MeshStandardMaterial({ color: '#0b0807', roughness: 0.5 }),
      R = rng(9);
    this.lash = [-1, 1].map((s) => {
      const o = new T.Group(),
        g = new T.Group();
      o.position.set(s * E.at[0], E.at[1], E.at[2]);
      o.rotation.set(0, s * E.yaw, s * E.tilt, 'YXZ');
      o.add(g);
      h.add(o);
      for (let i = 0; i < 17; i++) {
        const u = ((i / 16) * 2 - 1) * 0.82,
          a = u * 1.05,
          q = V3(Math.sin(a), 0, Math.cos(a)),
          L = 0.42 + 0.25 * (1 - u * u) + R() * 0.1;
        g.add(
          new T.Mesh(
            thread(
              [
                q.clone().multiplyScalar(1.04),
                V3(q.x * (1.02 + L * 0.5), 0.02, q.z * (1.04 + L * 0.55)),
                V3(q.x * (1.04 + L * 0.9), 0.2 * L + 0.1, q.z * (1.04 + L * 0.9)),
              ].map((p) => p.multiplyScalar(E.r)),
              0.007,
              8,
              4,
            ),
            lm,
          ),
        );
      }
      return g;
    });
    const stem = (this.stem = new T.Group()),
      sm = new T.MeshPhysicalMaterial({ color: '#5f8f1f', roughness: 0.5 });
    stem.position.set(0.24, -0.4, 1.72);
    h.add(stem);
    const line = [
        V3(-0.15, 0.02, -0.1),
        V3(0.1, 0, 0.15),
        V3(0.3, 0.02, 0.7),
        V3(0.42, -0.16, 1.2),
        V3(0.44, -0.42, 1.5),
      ],
      way1 = new T.CatmullRomCurve3(line);
    stem.add(new T.Mesh(thread(line, 0.024, 26, 6), sm));
    for (let i = 0; i < 16; i++) {
      const k = 0.62 + (i / 16) * 0.38,
        p = way1.getPoint(k),
        d = way1.getTangent(k),
        m = new T.Mesh(new T.SphereGeometry(0.026, 8, 6).scale(1, 1, 2.6), sm);
      m.quaternion.setFromUnitVectors(
        V3(0, 0, 1),
        d
          .clone()
          .add(V3(i & 1 ? 0.5 : -0.5, i & 2 ? 0.5 : -0.3, 0))
          .normalize(),
      );
      m.position.copy(p).add(V3(i & 1 ? 0.025 : -0.025, i & 2 ? 0.025 : -0.012, 0));
      stem.add(m);
    } // it is eating, and it is in no hurry
    this.lid = new Blinker(4.6);
    this.look = V3();
    this.t = 2;
    this.pet = 0;
    this.face = -0.95;
    this.chew = 0; // seconds it chews on
  }
  tap() {
    this.chew = 1.2;
  }
  update(dt, look, hot) {
    this.t += dt;
    const t = this.t,
      U = this.U,
      k = Math.min(1, dt * 2.2);
    this.look.x += (look.x - this.look.x) * k;
    this.look.y += (look.y - this.look.y) * k;
    this.pet = Math.max(0, this.pet - dt * 0.5);
    if (hot) this.pet = Math.min(1.4, this.pet + dt * 2);
    this.lid.want = this.pet > 0.6 ? 0.8 : 0.3;
    this.turn.rotation.y = this.face;
    this.chew = Math.max(0, this.chew - dt);
    const on = smooth(-0.2, 0.3, Math.sin(t * 0.42) + this.chew),
      c = t * 5.2;
    U.uChew.value.set(Math.sin(c) * 0.11 * on, (0.5 - 0.5 * Math.cos(c + 0.5)) * 0.13 * on);
    U.uSnort.value = Math.max(0, Math.sin(t * 0.42 - 2.6)) ** 12 * (0.6 + 0.4 * Math.sin(t * 30)); // chews round and round, stops, thinks
    const B = (this.H.U.uBreath.value = breath(t, 4.2));
    U.uYaw.value = this.look.x * 0.34 + Math.sin(t * 0.37) * 0.04;
    U.uPitch.value =
      -this.look.y * 0.16 + Math.sin(t * 0.7) * 0.02 + this.pet * 0.1 - B * 0.015 + Math.sin(c) * 0.008 * on;
    U.uRoll.value = Math.sin(t * 0.29) * 0.03;
    U.uNeck.value = Math.sin(t * 0.4) * 0.04;
    this.H.U.uT.value = t;
    U.uEar.value.set(ear(t * 1.1) * 1.4 - this.look.x * 0.4, ear(t * 0.93 + 3) * 1.4 + this.look.x * 0.4);
    const m = this.head.matrix,
      b = Mx();
    m.makeTranslation(U.uNeck.value, 0.35, -0.55)
      .multiply(b.makeRotationY(U.uYaw.value))
      .multiply(b.makeRotationX(U.uPitch.value))
      .multiply(b.makeRotationZ(U.uRoll.value))
      .multiply(b.makeTranslation(0, -0.35, 0.55));
    this.head.matrixWorldNeedsUpdate = true;
    this.stem.position.set(0.24 + U.uChew.value.x * 0.9, -0.4 - U.uChew.value.y * 0.5, 1.72);
    this.stem.rotation.set(Math.sin(c + 0.6) * 0.22 * on + 0.05, Math.sin(c) * 0.16 * on, 0);
    const S = (U.uShut.value = this.lid.step(dt)),
      E = ZEYE;
    for (const l of this.lash) l.rotation.x = -Math.asin(mix(E.open[1], -E.open[2] * 0.86, S)) + 0.04;
    for (const e of this.eyes)
      e.rotation.set(
        -look.y * 0.2 + 0.05,
        e.s * 1.15 + clamp((look.x * 0.8 - this.face - e.s * 1.2) * 0.25, -0.25, 0.25),
        0,
      );
  }
}
