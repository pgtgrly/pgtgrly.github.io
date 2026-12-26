/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The python: comes in from the edge and looks around.
import * as T from '../kit/three.min.js';
import { clamp, smooth } from '../kit/shape.js';
import { hide, body, eyeball, V3 } from '../coat.js';
import { f4, num, Mx, thread } from './parts.js';
import { PY } from '../forms/index.js';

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
      lib: `vec3 lie(float d){float q=uAt-d,a=${f4(Wn)}*q;vec3 p=vec3(${f4(J[0])}*q+${f4(J[2] / Wn)}*sin(2.*a)+${f4(J[4] / 2 / Wn)}*sin(4.*a),-${f4((2 * J[1]) / Wn)}*cos(a)-${f4((2 * J[3]) / 3 / Wn)}*cos(3.*a),0.);float k=1.-smoothstep(0.,4.2,d);k*=k;return p+uUp*k;}`,
      pose: `float d=p.x,dn=max(d,1.4);vec3 c0=lie(dn+.03),c1=lie(dn-.03),t=normalize(c1-c0),b=normalize(vec3(0.,0.,1.)-t*t.z),u=cross(b,t);vec3 c=lie(dn)+t*(dn-d);float br=1.+.035*sin(uT*1.5-d*1.1)*smoothstep(2.,7.,d);vec3 r=n;p=c+(u*p.y+b*p.z)*br;n=normalize(u*r.y+b*r.z-t*r.x);`,
      coat: `float th=atan(R.z,R.y),rr=max(.0004,dot(R.yz,R.yz)),fn=R.x<1.4?1.6-.42857*R.x:1.;vec2 q=vec2((R.x<1.4?1.6*R.x-.214286*R.x*R.x:R.x+.42)*8.5,th*4.45634),a2=vec2(q.x+q.y,q.x-q.y),fr=fract(a2)-.5;vec3 gx=vec3(8.5,0.,0.)*fn,gy=vec3(0.,-R.z,R.y)*4.45634/rr;float e=.5-max(abs(fr.x),abs(fr.y));h=smoothstep(0.,.16,e)*(.7+.3*(1.-fr.x-fr.y));sG-=(fr.x*(gx+gy)+fr.y*(gx-gy))*1.1*smoothstep(.0,.3,R.x);float l=smoothstep(.46,.54,a)*k,rim=smoothstep(.4,.5,a)*(1.-smoothstep(.56,.66,a))*k;c=mix(c,vec3(1.,.5,.012),l);c=mix(c,vec3(.93,.2,.01),rim*.75);c=mix(c,vec3(1.,.72,.1),smoothstep(.7,.85,a)*k);c*=mix(.7,1.04,smoothstep(0.,.1,e));ro=mix(.6,.3,h);if(R.x<.5){vec2 s=vec2(R.x-.085,abs(R.y)-.075);c=mix(vec3(.02,.004,.004),c,smoothstep(.016,.026,length(s*vec2(1.,.8))));for(int i=0;i<3;i++){float X=.12+float(i)*.095;vec2 w=vec2(R.x-X,R.z-.03-float(i)*.012);c=mix(vec3(.16,.02,.015),c,mix(1.,smoothstep(.014,.026,length(w)),step(.12,abs(R.y))));}}`,
    });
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
  // seen: how far down the visitor has come, 0 to 1. The head goes that far towards `end`; `now` puts it there at once
  reach(seen, now) {
    const far = this.end / J[0];
    this.want = now ? far : far * (0.35 + 0.65 * smooth(0.25, 0.95, seen));
    if (now) this.go = far;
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
