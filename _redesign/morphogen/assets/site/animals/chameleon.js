/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The chameleon, which copies its wall.
import * as T from '../kit/three.min.js';
import { clamp } from '../kit/shape.js';
import { hide, body, V3 } from '../coat.js';
import { num, Mx, Blinker, breath } from './parts.js';
import { CHAM } from '../forms/index.js';

const A = V3(),
  B = V3();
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
