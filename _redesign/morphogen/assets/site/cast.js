// The models. Each knows how to stand, where to look, and what to do when touched.
import * as T from './kit/three.min.js';
import { clamp, mix, smooth, rng } from './kit/shape.js';
import { hide, body, eyeball, eyelids, V3 } from './coat.js';
import { FORMS, HEAD, CAT, ZEYE, GAP, CHAM, PY } from './forms.js';
import { BRAND } from './brand.js';

const f4 = (v) => v.toFixed(4),
  f = f4,
  num = (v) => ({ value: v }),
  Mx = () => new T.Matrix4();
const Q = new T.Quaternion(),
  E3 = new T.Euler(),
  A = V3(),
  B = V3();
const thread = (pts, r, n = 14, m = 5) => {
  const c = new T.CatmullRomCurve3(pts);
  const g = new T.TubeGeometry(c, n, 1, m),
    p = g.attributes.position;
  for (let i = 0; i <= n; i++) {
    const o = c.getPointAt(i / n),
      k = r * (1 - (i / n) * 0.9);
    for (let j = 0; j <= m; j++) {
      const q = i * (m + 1) + j;
      A.fromBufferAttribute(p, q).sub(o).multiplyScalar(k).add(o);
      p.setXYZ(q, A.x, A.y, A.z);
    }
  }
  return g;
};
class Blinker {
  constructor(gap = 4) {
    this.t = 1.5;
    this.gap = gap;
    this.v = 0;
    this.hold = 0;
  }
  step(dt) {
    this.t -= dt;
    if (this.t < 0) this.t = this.gap * (0.5 + Math.random());
    const b = this.t < 0.22 ? Math.sin((this.t / 0.22) * Math.PI) : 0;
    this.hold += ((this.want || 0) - this.hold) * Math.min(1, dt * 5);
    return (this.v = Math.max(b, this.hold));
  }
}

// the opening between two lids, for the page's own shaders: below zero there is no skin. Same sums as `eye` in leopard.js
export const LIDS = (E, at, k) =>
  `uniform vec3 uOpen;uniform float uShut,uWry;float lidAt(vec3 R,out float l){vec3 q=(R-${at})/${f4(k)};vec3 d=vec3(abs(q.x),q.yz)-vec3(${E.at.map(f4)});float a=d.x*${f4(Math.cos(E.yaw))}-d.z*${f4(Math.sin(E.yaw))},g=d.x*${f4(Math.sin(E.yaw))}+d.z*${f4(Math.cos(E.yaw))},p=a*${f4(Math.cos(E.tilt))}+d.y*${f4(Math.sin(E.tilt))},s=-a*${f4(Math.sin(E.tilt))}+d.y*${f4(Math.cos(E.tilt))};l=length(d)/${f4(E.r)};if(g<0.||l>1.7)return 9.;p/=length(d);s/=length(d);float h=1.-p*p/(uOpen.x*uOpen.x);return max(s-mix(uOpen.y,-uOpen.z*.86,min(1.,uShut+(q.x>0.?uWry:0.)))*h,-uOpen.z*h-s);}`;
export class Leopard {
  static form = 'leopard';
  constructor(d) {
    const E = CAT,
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
    this.sleepy = 0;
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
    this.flick = Math.max(0, (this.flick || 0) - dt);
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
// in, a little rest, slowly out, a longer rest
const breath = (t, T) => {
  const p = (((t / T) % 1) + 1) % 1;
  return p < 0.3 ? smooth(0, 0.3, p) : p < 0.38 ? 1 : 1 - smooth(0.38, 0.84, p);
};
const ear = (t) => {
  const p = t % 6.3;
  return p < 0.5 ? Math.sin((p / 0.5) * Math.PI * 3) * 0.45 * (1 - p / 0.5) : Math.sin(t * 0.4) * 0.06;
};

/* a fin: a fan of rays with a thin skin between, see-through at the rim */
function fin(a0, a1, r0, r1, color, wavy = 0.06) {
  const n = 26,
    m = 6,
    g = new T.PlaneGeometry(1, 1, n, m),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5,
      v = p.getY(i) + 0.5,
      a = a0 + (a1 - a0) * u,
      r = r0 + (r1 - r0) * v * (0.86 + 0.14 * Math.cos((u - 0.5) * 3));
    p.setXYZ(i, Math.cos(a) * r, Math.sin(a) * r, Math.cos(u * 60) * 0.012 * v);
  }
  g.computeVertexNormals();
  const U = { uT: num(0), uW: num(wavy) },
    M = new T.MeshPhysicalMaterial({
      color,
      roughness: 0.35,
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      clearcoat: 0.6,
    });
  M.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uT,uW;varying vec2 vF;')
      .replace(
        '#include <begin_vertex>',
        'vec3 transformed=position;vF=uv;transformed.z+=sin(uT*7.+uv.x*7.-uv.y*2.5)*uW*uv.y;',
      );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vF;')
      .replace(
        '#include <color_fragment>',
        'float ry=pow(abs(cos(vF.x*31.4)),6.);diffuseColor.rgb*=mix(.75,1.15,ry);diffuseColor.a=mix(.62,.96,ry)*mix(1.,.55,vF.y);',
      );
  };
  const o = new T.Mesh(g, M);
  o.U = U;
  o.castShadow = true;
  return o;
}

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
    this.chew = Math.max(0, (this.chew || 0) - dt);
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

export class Puffer {
  // black, round, short fuse
  static form = 'puffer';
  constructor(d) {
    const U = (this.U = { uPuff: num(0), uHot: num(0.25), uKiss: num(0), uSwim: num(0) });
    this.H = hide({
      key: 'puffer',
      gloss: 0.55,
      relief: 0.02,
      uniforms: U,
      pose: `float k=uPuff;vec3 g=vec3(1.+k*.46,1.+k*.5,1.+k*.36);float keep=max(w.y*.55,w.x*.8);vec3 q=p*mix(g,vec3(1.+k*.3),keep);q.z-=w.z*k*.12*1.;q.z+=w.z*uKiss*.12;p=q+n*uBreath*.045*(1.-w.x)*(1.-w.y);float a=sin(uSwim)*.35*w.x;p.x+=a*(-.4-p.z)*.5;`,
      coat: `vec2 g=grains(R,23.,.6,.5);float l=smoothstep(.5,.56,a)*k,e=smoothstep(.42,.52,a)*k;c=mix(c,c*2.,smoothstep(.5,.1,g.x)*.4);ro=mix(ro,.36,l);float pulse=.72+.28*sin(uT*2.4+R.y*3.+R.x*2.);c=mix(c,vec3(1.,.105,.008)*(.35+uHot*1.6)*pulse,l*clamp(uHot*1.5+.12,0.,1.));c+=vec3(1.,.3,.05)*smoothstep(.62,.72,a)*k*uHot*.9*pulse;`,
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
    this.fuse = new T.Mesh(new T.BufferGeometry(), this.fuseMat);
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
    this.last = -1;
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
    this.I = this.inner;
    this.inner.rotation.set(
      -this.look.y * 0.22 + Math.sin(t * 0.8) * 0.04,
      this.look.x * 0.5 +
        Math.sin(t * 0.5) * 0.08 -
        0.1 +
        this.kick * t * 0 +
        Math.sin(this.kick * 9) * this.kick * 0.8,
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
    if (Math.abs(sw - this.last) > 0.006 || this.burn) {
      this.last = sw;
      const c = new T.CatmullRomCurve3([
          V3(0, 0.28, 0),
          V3(0.05 + sw * 0.2, 0.55, 0),
          V3(0.3 + sw, 0.8, 0.05),
          V3(0.62 + sw * 1.4, 0.86, 0.12),
        ]),
        cut = new T.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => c.getPoint((i / 8) * len)));
      this.fuse.geometry.dispose();
      this.fuse.geometry = new T.TubeGeometry(cut, 18, 0.062, 9);
      this.star.position.copy(cut.getPoint(1));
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

export class Boxfish {
  // C A T, then E R turn up and make it CATER
  static form = 'box';
  constructor(d) {
    const U = (this.U = {
      uAt0: { value: new T.Vector4() },
      uAt1: { value: new T.Vector4() },
      uAt2: { value: new T.Vector4() },
      uAt3: { value: new T.Vector4() },
      uAt4: { value: new T.Vector4() },
      uKiss: num(0),
    });
    this.H = hide({
      key: 'box',
      gloss: 0.8,
      relief: 0.012,
      uniforms: U,
      pose: `float id=floor(w.x*4.+.5);vec4 q=id<.5?uAt0:id<1.5?uAt1:id<2.5?uAt2:id<3.5?uAt3:uAt4;p.x-=(id-2.)*${f(GAP)};p.z+=sin(uT*9.+id*2.)*w.y*(p.x-.6)*.5;p.x-=w.z*(.5+.5*sin(uT*2.3+id*1.7))*.05;p*=1.+vec3(.02,.05,.06)*(.5+.5*sin(uT*1.7+id*1.1));float cy=cos(q.w),sy=sin(q.w);mat3 m=mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy)*turn(vec3(0.,0.,1.),sin(uT*1.7+id*1.3)*.06);p=m*p+q.xyz;n=m*n;`,
      coat: `vec2 hq=abs(R.z)>.5||abs(R.y)<.45?R.xy:R.xz;vec2 hs=vec2(1.,1.732);hq*=5.2;vec2 ha=mod(hq,hs)-hs*.5,hb=mod(hq-hs*.5,hs)-hs*.5;vec2 hc=dot(ha,ha)<dot(hb,hb)?ha:hb;float he=.5-max(dot(abs(hc),vec2(.5,.866)),abs(hc.x));h=smoothstep(.0,.07,he);c*=mix(.84,1.02,h);sG-=vec3(hc,0.)*5.*(1.-smoothstep(.0,.3,he))*3.;float l=smoothstep(.5,.56,a)*k;c=mix(c,vec3(.006,.018,.075),l);`,
    });
    this.b = body(d, this.H);
    this.group = new T.Group();
    this.group.add(this.b.group);
    this.fish = [0, 1, 2, 3, 4].map((i) => {
      const G = new T.Group();
      this.group.add(G);
      const e = eyeball(0.16, {
        inner: '#7fd0ff',
        outer: '#1b62c9',
        white: '#fff8ea',
        iris: 0.8,
        pupil: 0.42,
        ring: '#07163c',
      });
      e.position.set(-0.52, 0.3, 0.64);
      G.add(e);
      const l = eyelids({ at: [0, 0, 0], r: 0.162, yaw: 0, tilt: 0, open: [0.97, 0.74, 0.74] }, 1, {
        edge: '#0c1b45',
        skin: i % 2 ? '#f3e6cd' : '#eba91c',
        out: 1.5,
      });
      l.position.copy(e.position);
      l.rotation.z = [0.0, 0.22, -0.3, 0.1, 0.16][i];
      /* bored, half asleep, suspicious, keen, out of breath */ G.add(l);
      const col = i % 2 ? '#ffd9a0' : '#ffb52e',
        p = fin(-0.5, 0.5, 0.03, 0.34, col, 0.05),
        t = fin(-0.62, 0.62, 0.03, 0.52, col, 0.06),
        u = fin(0.75, 1.5, 0.02, 0.36, col, 0.03),
        v = fin(-1.5, -0.75, 0.02, 0.34, col, 0.03);
      p.position.set(-0.06, -0.36, 0.68);
      p.rotation.y = -0.7;
      t.position.set(1.08, 0.03, 0);
      u.position.set(0.52, 0.62, 0);
      v.position.set(0.52, -0.6, 0);
      G.add(p, t, u, v);
      return {
        G,
        e,
        l,
        fins: [p, t, u, v],
        p,
        t,
        lid: new Blinker(3 + i * 0.7),
        x: 0,
        y: 0,
        z: 0,
        ry: 0,
        vx: 0,
        vy: 0,
      };
    });
    this.t = 0;
    this.join = 0;
    this.look = V3();
    this.spots = (i) => [(i - 2) * 2.2, 0];
    this.trio = (i) => [(i - 1) * 2.2, 0];
  }
  tap() {
    this.spin = 1;
  }
  update(dt, look, hot, more = 1) {
    // more: 0 is CAT, 1 is CATER
    this.t += dt;
    const t = this.t,
      U = this.U;
    this.H.U.uT.value = t;
    this.H.U.uBreath.value = Math.sin(t * 2);
    this.join += (more - this.join) * Math.min(1, dt * 1.8);
    const j = this.join;
    this.spin = Math.max(0, (this.spin || 0) - dt * 0.7);
    this.fish.forEach((q, i) => {
      const late = i > 2 ? clamp(j * 1.5 - (i - 3) * 0.35) : 1,
        away = (1 - smooth(0, 1, late)) * 9,
        a = this.trio(Math.min(i, 2)),
        b = this.spots(i),
        e = smooth(0, 1, j);
      let x = (i > 2 ? b[0] : mix(a[0], b[0], e)) + away,
        y =
          (i > 2 ? b[1] : mix(a[1], b[1], e)) +
          Math.sin(t * 1.3 + i * 1.1) * 0.07 +
          Math.sin(this.spin * 3.14159) * 0.5 * (i < 3 ? 1 : 0),
        z = 0;
      const dx = x - look.x * this.half,
        dy = y - look.y * this.high,
        r = Math.hypot(dx, dy);
      if (hot && r < 1.1) {
        q.z += (0.5 - q.z) * Math.min(1, dt * 6);
        q.ry += (Math.sin(t * 8) * 0.5 - q.ry) * Math.min(1, dt * 8);
      } else {
        q.z += (0 - q.z) * Math.min(1, dt * 3);
        q.ry += (look.x * 0.2 - x * 0.02 - q.ry) * Math.min(1, dt * 3);
      }
      if (this.spin && i < 3) q.ry = (1 - this.spin) * 6.283;
      q.x = x;
      q.y = y;
      const v = U['uAt' + i].value.set(x, y, q.z, q.ry);
      q.G.position.set(x, y, q.z);
      q.G.rotation.set(0, q.ry, Math.sin(t * 1.7 + i * 1.3) * 0.06, 'YXZ');
      q.e.rotation.set(
        -clamp((look.y * this.high - y) * 0.3, -0.4, 0.4),
        clamp((look.x * this.half - x) * 0.3, -0.6, 0.5),
        0,
      );
      q.l.shut(clamp(Math.max(q.lid.step(dt), [0.3, 0.46, 0.36, 0.06, 0.24][i])));
      for (const n of q.fins) n.U.uT.value = t * 1.5 + i;
      q.t.rotation.y = Math.sin(t * 9 + i * 2) * 0.5;
      q.p.rotation.y = -0.7 + Math.sin(t * 11 + i) * 0.4;
      q.away = away;
      q.G.visible = away < 8;
    });
  }
  half = 5;
  high = 3;
}

export class Chameleon {
  static form = 'cham';
  constructor(d) {
    const U = (this.U = {
      uC0: { value: new T.Color('#1fbf8f') },
      uC1: { value: new T.Color('#1fbf8f') },
      uWave: num(1),
      uYaw: num(0),
      uPitch: num(0),
      uRock: num(0),
      uMood: num(0),
    });
    this.H = hide({
      key: 'cham',
      gloss: 0.28,
      relief: 0.01,
      uniforms: U,
      pose: `vec3 v=vec3(-1.25,.2,0.);mat3 h=turn(vec3(0.,1.,0.),uYaw*w.x)*turn(vec3(0.,0.,1.),uPitch*w.x);p=v+h*(p-v);n=h*n;if(w.w<.5){p.y-=w.y*(p.x<-1.2?.03+.03*sin(uT*4.6):uBreath*.1);float k=smoothstep(-1.3,-.2,p.y);p.x+=uRock*k*.12;p.y+=uBreath*.03*k;p.z*=1.+uBreath*.03;}`,
      coat: `if(w.w>.5){sC=.05;rough(R,vec3(4.,22.,22.),2.);rough(R,vec3(9.,50.,50.),.5);}else{float big=smoothstep(.55,.8,vn(R*5.));vec3 s0=sG;vec2 g=grains(R,27.,.55,.6);if(big>.5){sG=s0;g=grains(R,14.,.6,.7);}h=smoothstep(.72,.36,g.x);float f=smoothstep(w.z-.12,w.z+.12,uWave*1.24-.12);vec3 b=mix(uC0,uC1,f);float lum=dot(b,vec3(.3,.6,.1));vec3 deep=b*b*.35+b*.07,pale=mix(b,vec3(1.),.45);float band=smoothstep(.4,.62,a);c=mix(b*1.05,deep,band*k)*(k<.5?.75:1.);c=mix(c,pale,smoothstep(.3,.18,a)*.75*k);c=mix(c,pale,smoothstep(.1,.0,abs(R.y+.05-.12*sin(R.x*1.3)))*step(-1.2,R.x)*step(R.x,1.2)*.55*(1.-band));c=mix(c,vec3(1.,.55,.1),big*band*.35*k);c*=mix(.62,1.06,h)*(.93+.14*g.y);ro=mix(.62,.42,h);}`,
    });
    this.b = body(d, this.H);
    this.group = new T.Group();
    this.group.add(this.b.group);
    this.head = new T.Group();
    this.head.matrixAutoUpdate = false;
    this.group.add(this.head);
    const E = CHAM.eye,
      n = 40,
      prof = [];
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * 2.0;
      prof.push(
        new T.Vector2(
          Math.max(0.052, Math.sin(a) * CHAM.r) * (i === 0 ? 0.85 : 1),
          Math.cos(a) * CHAM.r * (i < 5 ? 1.02 : 1),
        ),
      );
    }
    const tg = new T.LatheGeometry(prof.reverse(), 48);
    tg.rotateX(Math.PI / 2);
    const tm = new T.MeshPhysicalMaterial({ roughness: 0.5, clearcoat: 0.3 });
    tm.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vD;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvD=position;');
      sh.fragmentShader = sh.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying vec3 vD;uniform vec3 uC0,uC1;uniform float uWave;',
        )
        .replace(
          '#include <color_fragment>',
          `vec3 b=mix(uC0,uC1,smoothstep(0.,.3,uWave));vec3 d=normalize(vD);float a=acos(d.z),t=atan(d.y,d.x);float ray=smoothstep(.1,.5,sin(t*9.+sin(a*6.)*.4))*smoothstep(.35,.6,a)*smoothstep(1.9,1.2,a);vec3 c=mix(b*1.05,b*b*.35+b*.07,ray);c=mix(c,mix(b,vec3(1.),.45),smoothstep(.42,.3,a)*.7);float r=sin(a*42.)*sin(t*22.+floor(a*6.7)*1.7);c*=.88+.14*r;c=mix(c,vec3(.01),smoothstep(.27,.23,a));diffuseColor.rgb=c;`,
        );
    };
    this.eyes = [1, -1].map((s) => {
      const g = new T.Group();
      g.position.set(E[0], E[1], E[2] * s);
      const cup = new T.Mesh(tg, tm);
      cup.castShadow = cup.receiveShadow = true;
      g.add(cup);
      const b = new T.Mesh(
        new T.SphereGeometry(CHAM.r * 0.93, 24, 16),
        new T.MeshPhysicalMaterial({ color: '#050404', roughness: 0.08, clearcoat: 1 }),
      );
      g.add(b);
      g.s = s;
      g.yaw = 0;
      g.pitch = 0;
      g.rest = 0;
      this.head.add(g);
      return g;
    });
    const tongue = (this.tongue = new T.Mesh(
        new T.CylinderGeometry(0.05, 0.07, 1, 14, 1).translate(0, 0.5, 0).rotateZ(Math.PI / 2),
        new T.MeshPhysicalMaterial({ color: '#e8657e', roughness: 0.25, clearcoat: 1 }),
      )),
      tip = (this.tip = new T.Mesh(new T.SphereGeometry(0.13, 24, 16), tongue.material));
    tongue.visible = tip.visible = false;
    this.group.add(tongue, tip);
    const fly = (this.fly = new T.Group()),
      bd = new T.Mesh(
        new T.SphereGeometry(0.05, 14, 10).scale(1.5, 1, 1),
        new T.MeshPhysicalMaterial({ color: '#16202b', roughness: 0.2, metalness: 0.5 }),
      );
    fly.add(bd);
    this.wings = [-1, 1].map((s) => {
      const w = new T.Mesh(
        new T.CircleGeometry(0.075, 14).scale(1, 0.5, 1).translate(0.075, 0, 0),
        new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, side: T.DoubleSide }),
      );
      w.s = s;
      fly.add(w);
      return w;
    });
    this.group.add(fly);
    this.t = 0;
    this.look = V3();
    this.shot = 0;
    this.to = V3(-3.4, 1, 0.4);
    this.lid = new Blinker(6);
    this.gone = 0;
  }
  paint(c) {
    const U = this.U;
    if (U.uC1.value.getHexString() === new T.Color(c).getHexString()) return;
    U.uC0.value.copy(U.uC1.value);
    U.uC1.value.set(c);
    U.uWave.value = 0;
  }
  tap() {
    if (this.shot || this.gone > 0) return false;
    this.shot = 0.001;
    this.to.copy(this.fly.position);
    return true;
  }
  update(dt, look, hot) {
    this.t += dt;
    const t = this.t,
      U = this.U,
      k = Math.min(1, dt * 1.6);
    this.look.x += (look.x - this.look.x) * k;
    this.look.y += (look.y - this.look.y) * k;
    U.uWave.value = Math.min(1, U.uWave.value + dt * 0.55);
    U.uYaw.value = 0.28 + this.look.x * 0.3;
    U.uPitch.value = -this.look.y * 0.14 + Math.sin(t * 0.6) * 0.02;
    const stop = Math.floor(t * 1.2) / 1.2;
    U.uRock.value = Math.sin(t * 2.2) * (0.4 + 0.6 * Math.sin(t * 0.31));
    this.H.U.uBreath.value = breath(t, 3.8);
    this.H.U.uT.value = t;
    const m = this.head.matrix,
      b = Mx();
    m.makeTranslation(-1.25 + U.uRock.value * 0.1, 0.2 + this.H.U.uBreath.value * 0.03, 0)
      .multiply(b.makeRotationY(U.uYaw.value))
      .multiply(b.makeRotationZ(U.uPitch.value))
      .multiply(b.makeTranslation(1.25, -0.2, 0));
    this.head.matrixWorldNeedsUpdate = true;
    this.gone = Math.max(0, this.gone - dt);
    const F = this.fly;
    F.visible = !this.gone;
    if (!this.shot)
      F.position.set(
        -3.7 + Math.sin(t * 0.9) * 0.7 + Math.sin(t * 5.3) * 0.06,
        0.75 + Math.sin(t * 1.3 + 1) * 0.5 + Math.sin(t * 7) * 0.04,
        0.5 + Math.sin(t * 0.7) * 0.3,
      );
    F.rotation.z = Math.sin(t * 1.3) * 0.4;
    for (const w of this.wings) w.rotation.set(-0.9, w.s > 0 ? 0 : Math.PI, Math.sin(t * 60) * 0.9 + 0.5);
    this.eyes.forEach((g, i) => {
      let y, p;
      if (this.shot || (hot && i === 1)) {
        y = -0.95 * g.s;
        p = 0;
      } else if (i === 0) {
        y = clamp(look.x * 0.95 - U.uYaw.value * 0.6 + 0.35, -1.0, 1.0);
        p = clamp(-look.y * 0.8, -0.7, 0.7);
      } else {
        const q = Math.floor(t * 0.7);
        y = -1.1 + Math.sin(q * 12.9) * 0.6;
        p = Math.sin(q * 7.7) * 0.5;
      }
      const r = Math.min(1, dt * 7);
      g.yaw += (y - g.yaw) * r;
      g.pitch += (p - g.pitch) * r;
      g.rotation.set(g.pitch, (g.s < 0 ? Math.PI : 0) + g.yaw * g.s, 0, 'YXZ');
    });
    const T1 = this.tongue;
    if (this.shot) {
      this.shot += dt;
      const q = this.shot,
        r = q < 0.16 ? q / 0.16 : Math.max(0, 1 - (q - 0.24) / 0.4);
      A.set(-2.62, 0.1, 0.02).applyMatrix4(m);
      B.copy(this.to).sub(A);
      const L = B.length() * clamp(r);
      T1.visible = this.tip.visible = L > 0.02;
      T1.position.copy(A);
      T1.quaternion.setFromUnitVectors(V3(-1, 0, 0), B.normalize());
      T1.scale.set(L, 1, 1);
      this.tip.position.copy(A).addScaledVector(B, L);
      if (q > 0.16) F.position.copy(this.tip.position);
      if (r <= 0) {
        this.shot = 0;
        this.gone = 5;
      }
    } else T1.visible = this.tip.visible = false;
  }
}

/* the line a snake lies along: its direction swings like a sine, so it is as long as it looks */
const Wn = 0.8,
  J = [0.369, 0.5802, 0.2941, 0.092, 0.0213],
  way = (q) => {
    const a = Wn * q;
    return [
      J[0] * q + (J[2] / Wn) * Math.sin(2 * a) + (J[4] / 2 / Wn) * Math.sin(4 * a),
      -((2 * J[1]) / Wn) * Math.cos(a) - ((2 * J[3]) / 3 / Wn) * Math.cos(3 * a),
    ];
  };
export class Python {
  static form = 'python';
  constructor(d) {
    const U = (this.U = { uAt: num(20), uUp: { value: new T.Vector3() } });
    this.H = hide({
      key: 'python',
      gloss: 0.5,
      relief: 0.02,
      uniforms: U,
      pose: `float d=p.x,dn=max(d,1.4);vec3 c0=lie(dn+.03),c1=lie(dn-.03),t=normalize(c1-c0),b=normalize(vec3(0.,0.,1.)-t*t.z),u=cross(b,t);vec3 c=lie(dn)+t*(dn-d);float br=1.+.035*sin(uT*1.5-d*1.1)*smoothstep(2.,7.,d);vec3 r=n;p=c+(u*p.y+b*p.z)*br;n=normalize(u*r.y+b*r.z-t*r.x);`,
      coat: `float th=atan(R.z,R.y),rr=max(.0004,dot(R.yz,R.yz)),fn=R.x<1.4?1.6-.42857*R.x:1.;vec2 q=vec2((R.x<1.4?1.6*R.x-.214286*R.x*R.x:R.x+.42)*8.5,th*4.45634),a2=vec2(q.x+q.y,q.x-q.y),fr=fract(a2)-.5;vec3 gx=vec3(8.5,0.,0.)*fn,gy=vec3(0.,-R.z,R.y)*4.45634/rr;float e=.5-max(abs(fr.x),abs(fr.y));h=smoothstep(0.,.16,e)*(.7+.3*(1.-fr.x-fr.y));sG-=(fr.x*(gx+gy)+fr.y*(gx-gy))*1.1*smoothstep(.0,.3,R.x);float l=smoothstep(.46,.54,a)*k,rim=smoothstep(.4,.5,a)*(1.-smoothstep(.56,.66,a))*k;c=mix(c,vec3(1.,.5,.012),l);c=mix(c,vec3(.93,.2,.01),rim*.75);c=mix(c,vec3(1.,.72,.1),smoothstep(.7,.85,a)*k);c*=mix(.7,1.04,smoothstep(0.,.1,e));ro=mix(.6,.3,h);if(R.x<.5){vec2 s=vec2(R.x-.085,abs(R.y)-.075);c=mix(vec3(.02,.004,.004),c,smoothstep(.016,.026,length(s*vec2(1.,.8))));for(int i=0;i<3;i++){float X=.12+float(i)*.095;vec2 w=vec2(R.x-X,R.z-.03-float(i)*.012);c=mix(vec3(.16,.02,.015),c,mix(1.,smoothstep(.014,.026,length(w)),step(.12,abs(R.y))));}}`,
    });
    const pre = `vec3 lie(float d){float q=uAt-d,a=${f(Wn)}*q;vec3 p=vec3(${f(J[0])}*q+${f(J[2] / Wn)}*sin(2.*a)+${f(J[4] / 2 / Wn)}*sin(4.*a),-${f((2 * J[1]) / Wn)}*cos(a)-${f((2 * J[3]) / 3 / Wn)}*cos(3.*a),0.);float k=1.-smoothstep(0.,4.2,d);k*=k;return p+uUp*k;}`;
    for (const m of [this.H.skin, this.H.shade]) {
      const o = m.onBeforeCompile;
      m.onBeforeCompile = (sh) => {
        o(sh);
        sh.vertexShader = sh.vertexShader.replace('void pose(', pre + '\nvoid pose(');
      };
    }
    this.b = body(d, this.H);
    this.group = new T.Group();
    this.group.add(this.b.group);
    const h = (this.head = new T.Group());
    this.group.add(h);
    this.eyes = [-1, 1].map((s) => {
      const e = eyeball(0.082, {
        inner: '#ffb45a',
        outer: '#e2571e',
        iris: 1.2,
        pupil: 0.26,
        slit: 1,
        ring: '#5a1505',
        white: '#7a2a10',
      });
      e.position.set(-0.45, s * 0.272, 0.125);
      {
        const z = V3(0.42, s, 0.3).normalize(),
          y = V3(0, 0, 1).addScaledVector(z, -z.z).normalize();
        e.quaternion.setFromRotationMatrix(Mx().makeBasis(y.clone().cross(z), y, z));
      }
      e.s = s;
      h.add(e);
      return e;
    });
    const tm = new T.MeshPhysicalMaterial({ color: '#d11a3c', roughness: 0.3, clearcoat: 1 });
    this.tongue = new T.Group();
    for (const s of [-1, 1])
      this.tongue.add(
        new T.Mesh(
          thread(
            [V3(0, 0, 0), V3(0.32, 0, 0.02), V3(0.5, s * 0.05, 0.04), V3(0.68, s * 0.14, 0.01)],
            0.022,
            16,
            6,
          ),
          tm,
        ),
      );
    this.tongue.position.set(-0.02, 0, -0.02);
    h.add(this.tongue);
    this.t = 0;
    this.look = V3();
    this.go = 0;
    this.at = 20;
  }
  lie(d) {
    if (d < 1.4) {
      const a = this.lie(1.4),
        b = this.lie(1.43);
      return a.add(
        a
          .clone()
          .sub(b)
          .normalize()
          .multiplyScalar(1.4 - d),
      );
    }
    const p = way(this.U.uAt.value - d),
      s = clamp(d / 4.2),
      k = (1 - s * s * (3 - 2 * s)) ** 2,
      u = this.U.uUp.value;
    return V3(p[0] + u.x * k, p[1] + u.y * k, u.z * k);
  }
  update(dt, look, hot) {
    this.t += dt;
    const t = this.t,
      U = this.U,
      k = Math.min(1, dt * 1.8);
    this.look.x += (look.x - this.look.x) * k;
    this.look.y += (look.y - this.look.y) * k;
    this.go += ((this.want ?? this.at) - this.go) * Math.min(1, dt * 0.9);
    U.uAt.value = this.go + Math.sin(t * 0.35) * 0.18;
    U.uUp.value.set(
      0.25 + this.look.x * 1.1 + Math.sin(t * 0.8) * 0.12,
      0.35 + this.look.y * 0.9 + Math.sin(t * 0.6) * 0.08,
      1.35,
    );
    this.H.U.uBreath.value = Math.sin(t * 1.1);
    this.H.U.uT.value = t;
    const a = this.lie(0.02),
      b = this.lie(0.55),
      X = a.clone().sub(b).normalize(),
      Z = V3(0, 0, 1).addScaledVector(X, -X.z).normalize(),
      Y = Z.clone().cross(X);
    this.head.matrixAutoUpdate = false;
    this.head.matrix.makeBasis(X, Y, Z).setPosition(a);
    this.head.matrixWorldNeedsUpdate = true;
    const q = (t % 3.4) / 0.55,
      on = hot ? (t % 0.9) / 0.55 : q,
      L = on < 1 ? Math.sin(on * Math.PI) : 0;
    this.tongue.visible = L > 0.03;
    this.tongue.scale.set(Math.max(0.03, L), 1, 1);
    this.tongue.rotation.set(0, Math.sin(t * 26) * 0.3 * L, 0);
  }
  rest(p) {
    let m = 1e9,
      b = 0;
    for (let d = 0; d < PY.L; d += 0.25) {
      const q = this.lie(d),
        e = Math.hypot(q.x - p.x, q.y - p.y);
      if (e < m) {
        m = e;
        b = d;
      }
    }
    return m < 0.62 ? V3(b, 0, PY.h(b)) : null;
  }
}

const trace = (F, o, d, map) => {
  let t = 0;
  for (let i = 0; i < 90; i++) {
    A.copy(o).addScaledVector(d, t);
    const p = map ? map(A) : A,
      h = F(p.x, p.y, p.z);
    if (h < 0.012) return p.clone();
    t += Math.max(h, 0.01) * 0.92;
    if (t > 40) return null;
  }
  return null;
};
export function touch(who, o, d) {
  // o, d: a ray where the animal stands
  if (who.rest) {
    const t = -o.z / d.z;
    return who.rest(V3(o.x + d.x * t, o.y + d.y * t, 0));
  }
  const F = FORMS[who.constructor.form].f;
  o = o.clone();
  d = d.clone();
  if (who.turn) {
    const c = Math.cos(-who.face),
      s = Math.sin(-who.face),
      R = (v) => {
        const x = v.x * c + v.z * s,
          z = -v.x * s + v.z * c;
        v.x = x;
        v.z = z;
        return v;
      };
    R(o);
    R(d);
  }
  // jump to just outside the box the animal fits in
  o.addScaledVector(d, Math.max(0, (o.z - 3.2) / -d.z));
  if (who.fish) {
    for (const [i, q] of who.fish.entries()) {
      const h = trace(F, V3(o.x - q.x + (i - 2) * GAP, o.y - q.y, o.z), d);
      if (h && Math.abs(h.x - (i - 2) * GAP) < 1.45) return h;
    }
    return null;
  }
  return trace(F, o, d);
}
