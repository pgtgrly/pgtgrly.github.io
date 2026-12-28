/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch at the pool. Botch lights the fuse with his feeler, which stretches as far as it has to. Fetch keeps watch,
// and when he shakes himself his patches fly off and grow back somewhere else.
import * as T from '../kit/three.min.js';
import { clamp, mix, smooth } from '../kit/shape.js';
import { hide, body, V3 } from '../coat.js';
import { f4, num, Blinker, breath, feeler } from './parts.js';
import { BOTCH, FETCH } from '../forms/index.js';

const vec = (p) => `vec3(${p.map(f4).join()})`,
  A = V3(),
  B = V3();
// two tall lights on a dark screen. They look about, blink to lines, and turn into roofs when he is pleased
function eyes(w, h, apart) {
  const G = new T.Group(),
    m = new T.MeshBasicMaterial({ color: '#d5f7cf', toneMapped: false }),
    bar = (x, y, sx, sy, a) => {
      const o = new T.Mesh(new T.PlaneGeometry(1, 1), m);
      o.position.set(x, y, 0);
      o.scale.set(sx, sy, 1);
      o.rotation.z = a;
      return o;
    },
    open = [-1, 1].map((s) => bar(s * apart, 0, w, h, 0)),
    glad = [-1, 1].flatMap((s) =>
      [-1, 1].map((q) => bar(s * apart + q * w * 0.38, -h * 0.05, w * 1.05, w * 0.42, -q * 0.75)),
    );
  G.add(...open, ...glad);
  return {
    group: G,
    set(shut, happy, x, y) {
      for (const o of open) {
        o.visible = !happy;
        o.scale.y = mix(h, w * 0.3, shut);
      }
      for (const o of glad) o.visible = happy;
      G.position.x = this.at.x + x;
      G.position.y = this.at.y + y;
    },
    at: V3(),
  };
}
// what the two have in common: a head on a neck that follows the shader's own sums, a look, a blink
class Pal {
  constructor(d, { key, pose, coat, neck, uniforms = {} }) {
    this.U = { uHead: { value: V3() }, ...uniforms };
    this.H = hide({ key, gloss: 0.55, relief: 0.012, uniforms: this.U, pose, coat });
    this.b = body(d, this.H);
    this.group = new T.Group();
    this.turn = new T.Group();
    this.group.add(this.turn);
    this.turn.add(this.b.group);
    this.neck = V3(...neck);
    this.head = new T.Group();
    this.head.position.copy(this.neck);
    this.inHead = new T.Group();
    this.inHead.position.copy(this.neck).negate();
    this.head.add(this.inHead);
    this.turn.add(this.head);
    this.lid = new Blinker(3.6);
    this.look = V3();
    this.t = 0;
    this.glad = 0;
    this.fear = 0;
    this.reach = 0;
  }
  // everything both do in a frame; gives back how far to blink
  pass(dt, look) {
    this.t += dt;
    const k = Math.min(1, dt * 4);
    this.look.x += (look.x - this.look.x) * k;
    this.look.y += (look.y - this.look.y) * k;
    this.glad = Math.max(0, this.glad - dt);
    this.fear = Math.max(0, this.fear - dt);
    this.H.U.uT.value = this.t;
    this.H.U.uBreath.value = breath(this.t, 2.9);
    this.turn.rotation.y = this.face;
    return Math.max(this.lid.step(dt), smooth(0, 0.3, this.fear));
  }
}

const LEAN = 1.3; // how far up an arm goes when he waves
export class Botch extends Pal {
  static form = 'botch';
  constructor(d) {
    super(d, {
      key: 'botch',
      neck: BOTCH.neck,
      uniforms: { uArm: { value: new T.Vector2() } },
      pose: `p+=n*uBreath*.018*(1.-w.x);if(w.x>.002){vec3 v=${vec(BOTCH.neck)};mat3 h=turn(vec3(0.,1.,0.),uHead.y*w.x)*turn(vec3(1.,0.,0.),uHead.x*w.x)*turn(vec3(0.,0.,1.),uHead.z*w.x);p=v+h*(p-v);n=h*n;}float g=w.y>.002?uArm.x*w.y:-uArm.y*w.z;if(g!=0.){vec3 s=${vec(BOTCH.arm)};s.x*=w.y>.002?1.:-1.;mat3 h=turn(vec3(0.,0.,1.),g);p=s+h*(p-s);n=h*n;}`,
      coat: `vec2 g=grains(R,19.,.55,.45);h=smoothstep(.72,.36,g.x);float l=smoothstep(.47,.53,a)*k;c*=mix(.86,1.03,h);c=mix(c,vec3(.78,.13,.012)*mix(.8,1.12,h),l);c=mix(c,vec3(.35,.04,.006),smoothstep(.42,.5,a)*(1.-smoothstep(.52,.6,a))*k*.7);`,
    });
    this.eyes = eyes(0.17, 0.42, 0.25);
    this.eyes.at.set(0, 0.62, 0.56);
    this.eyes.group.position.copy(this.eyes.at);
    this.inHead.add(this.eyes.group);
    this.feeler = feeler(0.045, 0.2);
    this.inHead.add(this.feeler.group);
    this.face = -0.32;
    this.wave = 5;
  }
  // stretch the feeler to a place in the scene, then say so
  light(where, done) {
    this.goal = where;
    this.done = done;
  }
  // his feeler: up with a bend when it has nothing to do
  lay(dt) {
    const at = this.goal ? 1 : 0;
    this.reach = clamp(this.reach + dt * (at ? 1.9 : -2.4));
    const k = smooth(0, 1, this.reach),
      t = this.t,
      sway = Math.sin(t * 1.7) * 0.05 - this.look.x * 0.06,
      [x, y] = BOTCH.root,
      P = this.feeler.points;
    P[0].set(x, y, 0);
    P[1].set(x + 0.1 + sway * 0.4, y + 0.34, 0);
    P[2].set(x + 0.34 + sway, y + 0.6, 0.02);
    P[3].set(x + 0.42 + sway * 1.6, y + 0.82, 0.04);
    if (k > 0 && (this.goal || this.last)) {
      if (this.goal) this.last = this.goal;
      this.group.updateMatrixWorld(true);
      const end = this.inHead.worldToLocal(A.copy(this.last));
      P.forEach((p, i) => {
        const f = [0, 0.3, 0.68, 1][i];
        B.set(
          mix(x, end.x, f),
          mix(y, end.y, f) + Math.sin(f * 3.14) * 0.35,
          mix(0, end.z, f) + Math.sin(f * 3.14) * 0.5,
        );
        p.lerp(B, k);
      });
    }
    this.feeler.lay();
    this.feeler.lamp.material.emissiveIntensity = 0.55 + 0.25 * Math.sin(t * 2.6) + k * 1.6;
    if (this.reach === 1 && this.goal) {
      this.goal = null;
      this.done?.();
      this.glad = 1.2;
    }
  }
  update(dt, look, hot) {
    const shut = this.pass(dt, look),
      t = this.t,
      k = Math.min(1, dt * 7),
      duck = smooth(0, 0.25, this.fear);
    this.wave -= dt;
    if (this.wave < -2.2) this.wave = 9;
    const hello = this.wave < 0 && !duck ? smooth(0, 0.3, -this.wave) * smooth(2.2, 1.8, -this.wave) : 0,
      party = this.glad > 0 && !this.goal ? 1 : 0,
      arm = this.U.uArm.value,
      up = Math.max(party * (LEAN + Math.sin(t * 14) * 0.25), duck * 1.6);
    arm.x += (Math.max(up, hello * (LEAN + Math.sin(t * 9) * 0.3)) + Math.sin(t * 1.3) * 0.05 - arm.x) * k;
    arm.y += (up + (hot ? 0.5 : 0) - Math.sin(t * 1.3 + 1) * 0.05 - arm.y) * k;
    const H = this.U.uHead.value;
    H.set(
      -this.look.y * 0.3 + duck * 0.35 + (this.goal ? -0.2 : 0),
      this.look.x * 0.5 - this.face * 0.4,
      Math.sin(t * 0.7) * 0.05 + hello * 0.12 + party * Math.sin(t * 10) * 0.08,
    );
    this.head.rotation.set(H.x, H.y, H.z, 'YXZ');
    this.turn.position.y = party * Math.abs(Math.sin(t * 7)) * 0.16 - duck * 0.1;
    this.turn.scale.set(1 + duck * 0.06, 1 - duck * 0.1, 1);
    this.eyes.set(shut, !!party || hot, this.look.x * 0.09, this.look.y * 0.06);
    this.lay(dt);
  }
}

export class Fetch extends Pal {
  static form = 'dog';
  constructor(d) {
    super(d, {
      key: 'fetch',
      neck: FETCH.neck,
      uniforms: { uShake: num(0), uEar: num(0) },
      pose: `p+=n*uBreath*.018*(1.-w.x);if(w.y>.002){vec3 e=${vec(FETCH.ear)};mat3 m=turn(vec3(1.,0.,0.),-uEar*w.y);p=e+m*(p-e);n=m*n;}if(uShake>.001){float s=sin(uT*34.-p.x*2.2)*uShake*smoothstep(-1.3,-.2,p.y);mat3 m=turn(vec3(1.,0.,0.),s*.42);vec3 v=vec3(0.,-.4,0.);p=v+m*(p-v);n=m*n;}if(w.x>.002){vec3 v=${vec(FETCH.neck)};mat3 h=turn(vec3(0.,1.,0.),uHead.y*w.x)*turn(vec3(0.,0.,1.),uHead.z*w.x)*turn(vec3(1.,0.,0.),uHead.x*w.x);p=v+h*(p-v);n=h*n;}`,
      coat: `vec2 g=grains(R,21.,.55,.45);h=smoothstep(.72,.36,g.x);float l=smoothstep(.47,.53,a)*k;c*=mix(.88,1.03,h);c=mix(c,vec3(.006,.115,.1)*mix(.75,1.2,h),l);c=mix(c,vec3(.9,.3,.03),smoothstep(.41,.47,a)*(1.-smoothstep(.5,.56,a))*k*.8);`,
    });
    this.eyes = eyes(0.115, 0.27, 0.13);
    this.eyes.at.set(0, 0, 0.004);
    const S = new T.Group(); // his screen looks along +x
    S.position.set(FETCH.screen.at[0] + 0.005, FETCH.screen.at[1] + 0.03, 0);
    S.rotation.y = Math.PI / 2;
    S.add(this.eyes.group);
    this.inHead.add(S);
    this.feeler = feeler(0.032, 0.14, 3);
    this.inHead.add(this.feeler.group);
    const wet = new T.MeshPhysicalMaterial({ color: '#16181b', roughness: 0.25, clearcoat: 1 }),
      nose = new T.Mesh(new T.SphereGeometry(0.1, 20, 14), wet),
      collar = new T.Mesh(
        new T.TorusGeometry(0.29, 0.06, 12, 40),
        new T.MeshPhysicalMaterial({ color: '#ff6a1c', roughness: 0.4, clearcoat: 0.6 }),
      );
    nose.position.set(...FETCH.nose);
    nose.scale.set(0.9, 0.8, 1.15);
    this.inHead.add(nose);
    collar.position.set(0.2, 0.2, 0);
    collar.rotation.set(Math.PI / 2, 0.42, 0, 'YXZ');
    nose.castShadow = collar.castShadow = true;
    this.turn.add(collar);
    this.tail = feeler(0.045, 0.13, 4, '#c9f3c2');
    this.turn.add(this.tail.group);
    this.face = -0.62;
    this.shaking = 0;
  }
  // `wet` is called when the patches should fly off
  tap(wet) {
    if (this.shaking) return;
    this.shaking = 1;
    this.wet = wet;
  }
  update(dt, look, hot) {
    const shut = this.pass(dt, look),
      t = this.t,
      happy = hot || this.glad > 0,
      H = this.U.uHead.value;
    if (this.shaking) {
      this.shaking = Math.max(0, this.shaking - dt / 1.5);
      if (this.wet && this.shaking < 0.6) {
        this.wet();
        this.wet = null;
      }
    }
    const s = smooth(0, 0.25, this.shaking) * smooth(1, 0.8, this.shaking),
      duck = smooth(0, 0.3, this.fear);
    this.U.uShake.value = s;
    this.U.uEar.value = 0.06 + Math.sin(t * 2.1) * 0.04 + s * (0.8 + Math.sin(t * 31) * 0.6) + duck * 0.5;
    // he faces +x, so nodding is about z and tilting about x
    H.set(
      Math.sin(t * 0.43) ** 5 * 0.4 + s * Math.sin(t * 34) * 0.5,
      -this.look.x * 0.5 - 0.25 + s * Math.sin(t * 30) * 0.2,
      this.look.y * 0.35 + 0.04 - duck * 0.45 + (happy ? 0.12 : 0),
    );
    this.head.rotation.set(H.x, H.y, H.z, 'YZX');
    this.eyes.set(Math.max(shut, s), !!happy && !s, -this.look.x * 0.03, this.look.y * 0.03);
    const [x, y] = FETCH.root,
      w = Math.sin(t * 2.4) * 0.03;
    const P = this.feeler.points;
    P[0].set(x, y, 0);
    P[1].set(x + 0.01, y + 0.12, w * 0.5);
    P[2].set(x - 0.01, y + 0.26, w);
    this.feeler.lay();
    const wag = Math.sin(t * (happy ? 17 : 5)) * (happy ? 0.42 : 0.16) * (1 - duck),
      [tx, ty] = FETCH.tail,
      up = 1 - duck * 0.7;
    const tail = this.tail.points;
    tail[0].set(tx + 0.12, ty, 0);
    tail[1].set(tx - 0.22, ty + 0.1 * up, wag * 0.25);
    tail[2].set(tx - 0.42, ty + 0.42 * up, wag * 0.7);
    tail[3].set(tx - 0.44, ty + 0.78 * up, wag * 1.2);
    this.tail.lay();
  }
}
