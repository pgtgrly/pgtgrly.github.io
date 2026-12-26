/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The leopard: lies along the wall, breathes, and turns its head to you.
import * as T from '../kit/three.min.js';
import { clamp, smooth, rng } from '../kit/shape.js';
import { hide, body, eyeball, V3 } from '../coat.js';
import { f4, num, Mx, thread, Blinker, LIDS, breath, ear } from './parts.js';
import { HEAD, LEYE } from '../forms/index.js';

export class Leopard {
  static form = 'leopard';
  constructor(d) {
    const E = LEYE,
      H = HEAD,
      at = `vec3(${f4(H.x)},${f4(H.y)},${f4(H.z)})`,
      U = (this.U = {
        uYaw: num(0),
        uPitch: num(0),
        uRoll: num(0),
        uEar: { value: new T.Vector2() },
        uTail: num(0),
        uTip: num(0),
        uPaw: num(0),
        uSwing: num(0),
        uRose: num(1),
        uPurr: num(0),
      }),
      lid = { uOpen: { value: V3(...E.open) }, uShut: num(0), uWry: num(0.22) };
    Object.assign(U, lid);
    this.H = hide({
      key: 'leopard',
      sheen: 0.25,
      uniforms: U,
      own: ['uOpen', 'uShut', 'uWry'],
      pose: `vec3 hq=(p-${at})/${f4(H.k)};float sx=hq.x<0.?-1.:1.;
if(w.z>.002){float q=sx<0.?uEar.x:uEar.y;vec3 e=vec3(sx*.56,.6,-.4);mat3 m=turn(vec3(0.,1.,0.),-sx*q*w.z)*turn(vec3(1.,0.,0.),-q*w.z*.5);hq=e+m*(hq-e);n=m*n;}
vec3 v=vec3(0.,-.35,-.75);mat3 h=turn(vec3(0.,1.,0.),uYaw*w.x)*turn(vec3(1.,0.,0.),uPitch*w.x)*turn(vec3(0.,0.,1.),uRoll*w.x);hq=v+h*(hq-v);n=h*n;p=hq*${f4(H.k)}+${at};
p+=n*(uBreath*.09+uPurr)*w.w;p.xy+=(p.xy-vec2(-.9,-1.9))*uBreath*.018*w.w;p.y+=uBreath*(w.w*.03+w.x*.035);
if(p.x<-5.2&&p.y<-2.2){vec3 r=vec3(-6.1,-2.5,0.);mat3 m=turn(vec3(0.,0.,1.),uTail*smoothstep(-2.3,-4.6,p.y));p=r+m*(p-r);n=m*n;r=vec3(-6.1,-5.2,.25);m=turn(vec3(0.,0.,1.),uTip*smoothstep(-4.9,-6.1,p.y+(p.x<-6.4?-.6:0.)));p=r+m*(p-r);n=m*n;}
if(w.y>.002){vec3 r=vec3(2.32,-2.62,.72);mat3 m=turn(vec3(0.,0.,1.),uSwing*w.y)*turn(vec3(1.,0.,0.),uPaw*w.y);p=r+m*(p-r);n=m*n;}`,
      head: LIDS(E, at, H.k),
      trim: `float l;float a=lidAt(R,l);return a>8.?1.:l>1.3?1.:smoothstep(.02,.16,a);`,
      coat: `float l,al=lidAt(R,l);if(al<0.&&l<1.45)discard;float s=w.x,hi=mix(.735,2.,smoothstep(.2,.8,s)),lo=mix(.565,.6,s);hi=mix(2.,hi,uRose);float br=vn(R*7.)*.16-.08;float in1=smoothstep(lo,lo+.035,a+br*.3),in2=smoothstep(hi,hi+.05,a+br*.8);c=mix(c,vec3(.012,.008,.006),in1*(1.-in2)*k);c=mix(c,c*vec3(.62,.44,.3),in2*k);c*=.9+.2*vn(R*vec3(60.,30.,60.));if(l<1.5)c=mix(vec3(.006,.004,.004),c,smoothstep(.03,.12,al));`,
    });
    this.b = body(d, this.H);
    this.group = new T.Group();
    this.group.add(this.b.group);
    const h = (this.head = new T.Group());
    h.matrixAutoUpdate = false;
    this.group.add(h);
    this.eyes = [-1, 1].map((s) => {
      const e = eyeball(E.r, { inner: '#efc552', outer: '#8a8a35', iris: 1.12, pupil: 0.3, ring: '#1d1206' });
      e.position.set(s * E.at[0], E.at[1], E.at[2]);
      h.add(e);
      e.s = s;
      return e;
    });
    const R = rng(3),
      w = [];
    for (const s of [-1, 1])
      for (let r = 0; r < 4; r++)
        for (let k = 0; k < 4; k++) {
          const x = 0.17 + k * 0.066 + r * 0.01,
            y = -0.185 - r * 0.056,
            z = 1.31 - (x - 0.1) ** 2 * 1.7,
            L = 0.55 + k * 0.2 - Math.abs(r - 1.3) * 0.08 + R() * 0.16,
            up = 0.2 - r * 0.13 + (R() - 0.5) * 0.06;
          w.push(
            thread(
              [
                V3(s * x, y, z),
                V3(s * (x + L * 0.3), y + L * up * 0.5, z + 0.05 - k * 0.02),
                V3(s * (x + L * 0.68), y + L * up * 0.7 - L * 0.05, z - 0.1 - k * 0.05),
                V3(s * (x + L), y + L * up * 0.55 - L * 0.2, z - 0.38 - k * 0.08),
              ],
              0.0052,
            ),
          );
        }
    for (const s of [-1, 1])
      for (let k = 0; k < 3; k++)
        w.push(
          thread(
            [
              V3(s * (0.27 + k * 0.05), 0.47, 0.84 - k * 0.04),
              V3(s * (0.31 + k * 0.1), 0.66, 0.92),
              V3(s * (0.4 + k * 0.15), 0.84 - k * 0.06, 0.86),
            ],
            0.0036,
          ),
        );
    const wm = new T.MeshPhysicalMaterial({ color: '#fffdf6', roughness: 0.35 });
    for (const g of w) {
      const m = new T.Mesh(g, wm);
      h.add(m);
    }
    this.lid = new Blinker(5.5);
    this.look = V3();
    this.t = 0;
    this.pet = 0;
    this.flick = 0; // seconds its tail goes on flicking
    this.gaze = [3.1, 1]; // its head, from the middle of the animal
  }
  update(dt, look, hot) {
    // look: where the pointer is, seen from the animal, -1 to 1
    this.t += dt;
    const t = this.t,
      U = this.U,
      k = Math.min(1, dt * 2.2);
    this.look.x += (look.x - this.look.x) * k;
    this.look.y += (look.y - this.look.y) * k;
    this.pet = Math.max(0, this.pet - dt * 0.5);
    if (hot) this.pet = Math.min(1.4, this.pet + dt * 2);
    this.lid.want =
      this.pet > 0.7 ? 0.94 : this.pet > 0.3 ? 0.55 : 0.1 + 0.12 * smooth(0.2, 1, Math.sin(t * 0.17));
    U.uWry.value += ((this.pet > 0.3 ? 0 : 0.2) - U.uWry.value) * k; // one eye a little further shut than the other
    const B = (this.H.U.uBreath.value = breath(t, 4.6)),
      late = breath(t - 0.35, 4.6),
      M = smooth(0.4, 1, this.pet);
    U.uYaw.value = -0.1 + this.look.x * 0.5 + Math.sin(t * 0.31) * 0.03;
    U.uPitch.value = 0.02 - this.look.y * 0.2 - late * 0.012 - M * 0.16;
    U.uRoll.value = Math.sin(t * 0.23) * 0.02 - this.look.x * 0.07 + M * 0.1;
    U.uShut.value = this.lid.step(dt);
    U.uPurr.value = M * Math.sin(t * 60) * 0.004;
    U.uEar.value.set(ear(t) - M * 0.3, ear(t * 1.13 + 5) - M * 0.3);
    this.H.U.uT.value = t;
    this.flick = Math.max(0, this.flick - dt);
    U.uTail.value = Math.sin(t * 0.85) * 0.07 + Math.sin(t * 0.31) * 0.04;
    U.uTip.value =
      Math.sin(t * 0.85 - 1.1) * 0.16 + ear(t * 0.8 + 2) * 0.9 + this.flick * Math.sin(t * 8) * 0.4;
    U.uPaw.value = Math.sin(t * 0.7 + 1) * 0.025;
    U.uSwing.value = Math.sin(t * 0.55) * 0.02;
    const y = Mx().makeRotationY(U.uYaw.value),
      p = Mx().makeRotationX(U.uPitch.value),
      r = Mx().makeRotationZ(U.uRoll.value),
      H = HEAD;
    this.head.matrix
      .makeTranslation(H.x, H.y + B * 0.035, H.z)
      .multiply(Mx().makeScale(H.k, H.k, H.k))
      .multiply(Mx().makeTranslation(0, -0.35, -0.75))
      .multiply(y)
      .multiply(p)
      .multiply(r)
      .multiply(Mx().makeTranslation(0, 0.35, 0.75));
    this.head.matrixWorldNeedsUpdate = true;
    for (const e of this.eyes) {
      e.rotation.set(
        clamp(-(look.y * 0.35 + U.uPitch.value * 0.8) + 0.04, -0.3, 0.3),
        clamp(look.x * 0.7 - U.uYaw.value * 0.9, -0.4, 0.4) + e.s * 0.12,
        0,
      );
      e.U.uPupil.value += (0.3 + 0.14 * (1 - Math.min(1, Math.hypot(look.x, look.y))) - e.U.uPupil.value) * k;
    }
  }
}
