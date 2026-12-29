/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The end of the table: two clear dice, plaques pushed across to you, and a house of cards that will not survive much.
import * as T from './kit/three.min.js';
import { clamp, mix, smooth, rng } from './kit/shape.js';
import { V, box, join, mesh } from './kit/geo.js';
import { mat, U } from './mats.js';
import { BOX, REST, LIVE, HELD } from './body.js';
import { as, brass, RESIN } from './stuff.js';
import { CW, CH } from './cards.js';
import { FACE } from './art.js';
const PI = Math.PI;
export const DIE = 0.98;
// At this index of refraction a ray entering one face must reflect
// internally at each of the four adjoining walls. Its largest lateral
// displacement is less than one whole side, so it can hit at most two
// of them. Unfold that path to the opposite face, test the enamel along
// it, then fold the exit and the room reflection back into place. No
// iterative ray tracer for a browser to unroll into the lighting shader.
const glass = () =>
  mat('dice', {
    vhead: 'varying vec3 vCam;varying mat3 vRot;',
    vert: `{mat4 mm=modelMatrix;
#ifdef USE_INSTANCING
mm=mm*instanceMatrix;
#endif
vRot=mat3(mm);vCam=transpose(vRot)*(cameraPosition-mm[3].xyz);}`,
    head: `varying vec3 vCam;varying mat3 vRot;
const float B=${DIE.toFixed(3)};
vec3 foldDie(vec3 p) {return p-2.*sign(p)*max(abs(p)-B,vec3(0.));}
float pips(vec3 p){
  vec3 a=abs(p);
  vec2 q; float n;
  if(a.x>a.y&&a.x>a.z){q=p.zy;n=p.x>0.?3.:4.;}
  else if(a.y>a.z){q=p.xz;n=p.y>0.?1.:6.;}
  else {q=p.xy;n=p.z>0.?2.:5.;}
  q/=B;
  float best=mod(n,2.)>0.?dot(q,q):9.;
  if(n>1.){
    vec2 v=(n>3.?abs(q):q*sign(q.x+q.y))-.5;
    best=min(best,dot(v,v));
  }
  if(n>5.){vec2 v=abs(q)-vec2(.5,0.);best=min(best,dot(v,v));}
  return sqrt(best);
}
vec3 room(vec3 d){if(d.y<0.){float s=smoothstep(-.12,-.75,d.y);return mix(vec3(.016,.10,.05),vec3(1.25,.16,.09),s)*(.12+1.0*pool(vWp)*uDim);}float l=max(abs(d.x+.35)-.34,abs(d.z-.10)-.20);vec3 c=vec3(.055,.010,.008)+vec3(.35,.13,.03)*pow(max(0.,1.-abs(d.y-.15)*3.),2.)*step(.5,fract(d.x*5.+d.z*3.));return c+vec3(15.,9.4,4.6)*smoothstep(.06,-.05,l)*smoothstep(.45,.8,d.y)*uDim;}`,
    frag: `
vec3 v=normalize(vO-vCam),an=abs(vO)/B;
vec3 fn=an.x>an.y&&an.x>an.z?vec3(sign(vO.x),0.,0.):an.y>an.z?vec3(0.,sign(vO.y),0.):vec3(0.,0.,sign(vO.z));
float pp=pips(vO),pw=fwidth(pp)+.004,pip=smoothstep(.165+pw,.165-pw,pp);
vec3 d=refract(v,fn,1./1.49);
float travel=(B+dot(vO,fn))/max(.74,-dot(d,fn));
vec3 endAt=vO+d*travel;
vec3 outRay=v*(vec3(1.)-2.*step(vec3(B+.0001),abs(endAt)));
float mark=smoothstep(.184,.153,pips(foldDie(endAt)));
vec3 side=(B-sign(d)*vO)/max(abs(d),vec3(.00001));
vec2 walls=abs(fn.x)>.5?side.yz:abs(fn.y)>.5?side.xz:side.xy;
float crossing=min(walls.x,walls.y),second=max(walls.x,walls.y);
if(second<travel && pips(foldDie(vO+d*second))<.17){travel=second;mark=1.;}
if(crossing<travel && pips(vO+d*crossing)<.17){travel=crossing;mark=1.;}
float lamp=pool(vWp)*uDim;
float fresnel=.04+.96*pow(1.-clamp(-dot(v,fn),0.,1.),5.);
vec3 tr=exp(-travel*vec3(.16,2.3,2.6));
vec3 shine=room(normalize(vRot*outRay))*(1.-fresnel)+vec3(.10,.004,.004)*fresnel;
vec3 c=tr*mix(shine,vec3(.92,.86,.74)*(.25+.9*lamp),mark);
c+=vec3(.085,.004,.003)*lamp;
float edge=smoothstep(.90,.985,max(min(an.x,an.y),max(min(an.y,an.z),min(an.x,an.z))));
c=mix(c,vec3(.55,.05,.04)*(.2+.8*lamp),edge*.35);
diffuseColor.rgb=mix(vec3(.02,.001,.001),vec3(.86,.82,.72),pip);E=c*(1.-pip)*.95;R=mix(.035,.42,pip);H=-.02*pip;V=mix(vec3(.5,.02,.02),vec3(.3,.5,1.),pip);`,
  });
export class End {
  constructor(w, group, deck, base, X, P, B, say) {
    this.w = w;
    this.deck = deck;
    this.base = base;
    this.X = X;
    this.P = P;
    this.B = B;
    this.say = say;
    this.g = group;
    const M = w.M.stuff;
    /* plaques */
    const [pw, pd] = P.plaque,
      cols = ['#5d1216', '#101a33', '#0c3a36', '#1b1a1e', '#4a1a3a', '#4a2a08'];
    this.plaques = P.spots.map(([x, z, yaw], i) => {
      const o = new T.Group(),
        a = new T.Shape(),
        hw = pw / 2,
        hd = pd / 2,
        r = 0.42;
      const rr = (s, w2, h2, q) => {
        s.moveTo(-w2 + q, -h2);
        s.lineTo(w2 - q, -h2);
        s.quadraticCurveTo(w2, -h2, w2, -h2 + q);
        s.lineTo(w2, h2 - q);
        s.quadraticCurveTo(w2, h2, w2 - q, h2);
        s.lineTo(-w2 + q, h2);
        s.quadraticCurveTo(-w2, h2, -w2, h2 - q);
        s.lineTo(-w2, -h2 + q);
        s.quadraticCurveTo(-w2, -h2, -w2 + q, -h2);
        return s;
      };
      rr(a, hw, hd, r);
      const g = new T.ExtrudeGeometry(a, {
        depth: 0.16,
        bevelEnabled: true,
        bevelThickness: 0.06,
        bevelSize: 0.06,
        bevelSegments: 4,
        curveSegments: 8,
      });
      g.rotateX(-PI / 2);
      g.translate(0, 0.06, 0);
      as(g, cols[i % cols.length], 0.09, RESIN);
      const f = rr(new T.Shape(), hw - 0.16, hd - 0.16, r - 0.1);
      f.holes.push(rr(new T.Path(), hw - 0.23, hd - 0.23, r - 0.15));
      const e = new T.ShapeGeometry(f, 8);
      e.rotateX(-PI / 2);
      e.translate(0, 0.283, 0);
      o.add(mesh(join([g, brass(e, '#e0b060', 0.2)]), M));
      group.add(o);
      return { o, x: X + x, z, yaw, tip: P.tip, k: 0 };
    });
    /* the rake that pushes them is the one that tidies the rest of the table */
    this.rake = w.play.R;
    /* dice */
    const g = box(DIE * 2, DIE * 2, DIE * 2, 0.09, 2);
    this.dice = [0, 1].map((i) => {
      const id = B.add(BOX, [DIE, DIE, DIE], X + P.dice[0] + i * 3, DIE, P.dice[1] + i * 0.9, {
          state: REST,
          mass: 3,
          bounce: 0.38,
          grip: 0.42,
          q: [0, Math.sin(0.3 + i * 0.5), 0, Math.cos(0.3 + i * 0.5)],
        }),
        o = new T.Mesh(g, (w.M.dice ||= glass()));
      o.castShadow = true;
      o.receiveShadow = false;
      group.add(o);
      return { id, o, held: false };
    });
    this.turnTo(0, 5, 0.4);
    this.turnTo(1, 2, -0.35);
    this.shown = true;
    const T0 = P.keep.map((v, i) => (i < 2 ? X + v : v));
    B.push.push((b, h) => {
      for (const d of this.dice) {
        if (b.state[d.id] !== LIVE) continue;
        const a = d.id * 3,
          x = b.p[a],
          z = b.p[a + 2];
        if ((x > T0[0] && x < T0[1] && z > T0[2] && z < T0[3]) || z > T0[3]) b.v[a + 2] -= 85 * h;
        if (z < -25.5) b.v[a + 2] += 130 * h;
        const o = x - X;
        if (Math.abs(o) > P.wide) b.v[a] -= Math.sign(o) * 85 * h;
      }
    }); // dice don't stop on the words
    const gl = (this.glow = new T.InstancedMesh(
      new T.PlaneGeometry(1, 1).rotateX(-PI / 2),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        uniforms: { uDim: U.uDim },
        vertexShader:
          'varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 vU;uniform float uDim;void main(){float d=length(vU),a=smoothstep(1.,0.,d);float r=smoothstep(.5,.2,abs(d-.35))*.5;gl_FragColor=vec4(vec3(1.5,.10,.05)*(a*a*.55+r*a*.35)*uDim,1.);}',
      }),
      2,
    ));
    gl.frustumCulled = false;
    group.add(gl);
    /* the house */
    const k = (this.k = P.house[2]),
      lean = 0.315,
      H = CH * k * Math.cos(lean),
      D = CH * k * Math.sin(lean) * 2,
      yaw = P.house[3],
      c = Math.cos(yaw),
      s = Math.sin(yaw),
      L = P.house[4],
      r = rng(8);
    this.house = [];
    const put = (x, y, roll) => {
      const q = new T.Quaternion().setFromEuler(new T.Euler(0, 0, roll, 'YXZ')),
        tq = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw),
        turn = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), PI / 2);
      const full = tq.clone().multiply(q).multiply(turn),
        px = X + P.house[0] + x * c,
        pz = P.house[1] - x * s;
      const id = B.add(BOX, [(CW / 2) * k, 0.05, (CH / 2) * k], px, y, pz, {
        state: HELD,
        mass: 0.5,
        bounce: 0.12,
        grip: 0.42,
        q: [full.x, full.y, full.z, full.w],
      });
      this.house.push({ id, p: [px, y, pz], q: full, face: 8 + Math.floor(r() * 52), t: 9, d: 0 });
    };
    for (let l = 0; l < L; l++) {
      const n = L - l,
        y0 = l * (H + 0.09);
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * D * 1.04;
        put(x - D / 4, y0 + H / 2, PI / 2 - lean);
        put(x + D / 4, y0 + H / 2, PI / 2 + lean);
      }
      for (let i = 0; i < n - 1; i++) put((i - (n - 2) / 2) * D * 1.04, y0 + H + 0.045, 0);
    }
    this.up = true;
    this.fell = 0;
    this.near = [X + P.house[0], P.house[1]];
    this.tall = L * H;
    this.drawHouse();
  }
  turnTo(i, n, yaw) {
    // the die shows n
    const B = this.B,
      id = this.dice[i].id,
      q = { 1: [0, 0], 6: [PI, 0], 2: [-PI / 2, 0], 5: [PI / 2, 0], 3: [0, PI / 2], 4: [0, -PI / 2] }[n],
      e = new T.Quaternion()
        .setFromAxisAngle(V(0, 1, 0), yaw)
        .multiply(new T.Quaternion().setFromEuler(new T.Euler(q[0], 0, q[1])));
    B.put(id, B.p[id * 3], DIE, B.p[id * 3 + 2], [e.x, e.y, e.z, e.w]);
  }
  top(i) {
    const m = this.B.m,
      o = this.dice[i].id * 9,
      a = [m[o + 3], m[o + 4], m[o + 5]],
      k = a.map(Math.abs).indexOf(Math.max(...a.map(Math.abs)));
    return [
      [3, 4],
      [1, 6],
      [2, 5],
    ][k][a[k] > 0 ? 0 : 1];
  }
  throw(vx, vz) {
    const B = this.B,
      w = this.w;
    this.shown = false;
    if (w.still) {
      this.dice.forEach((d, i) => this.turnTo(i, 1 + Math.floor(Math.random() * 6), Math.random() * 3));
      this.tell();
      return;
    }
    this.dice.forEach((d, i) => {
      const a = d.id * 3,
        back = vx == null;
      if (back || B.p[a + 1] < 2)
        B.put(
          d.id,
          this.X + this.P.dice[0] + i * 2.6 + (back ? 6 : 0),
          3.4 + i,
          this.P.dice[1] + (back ? 8 : 0) + i,
        );
      B.set(d.id, LIVE);
      const R = () => (Math.random() - 0.5) * 26;
      B.v.set(back ? this.aim(i) : [clamp(vx, -30, 30), 2, clamp(vz, -34, 30)], a);
      B.w.set([R(), R(), R()], a);
    });
    w.click?.('throw');
  }
  aim(i) {
    const B = this.B,
      a = this.dice[i].id * 3,
      x = this.near[0] - B.p[a],
      z = this.near[1] - B.p[a + 2],
      l = Math.hypot(x, z),
      s = 25 + Math.random() * 6,
      o = (i ? 0.1 : -0.04) + (Math.random() - 0.5) * 0.34;
    return [((x * Math.cos(o) - z * Math.sin(o)) / l) * s, 3, ((z * Math.cos(o) + x * Math.sin(o)) / l) * s];
  }
  tell() {
    this.shown = true;
    const a = this.top(0),
      b = this.top(1);
    this.say(`${a} and ${b}.`);
    this.rolled?.(a, b);
  }
  grab(ray) {
    for (const d of this.dice) {
      const a = d.id * 3,
        p = this.B.p;
      if (ray.distanceSqToPoint(V(p[a], p[a + 1], p[a + 2])) < 3.2) {
        this.held = true;
        this.shown = false;
        for (const e of this.dice) this.B.set(e.id, HELD);
        return true;
      }
    }
    return false;
  }
  drag(p, dt) {
    this.at = p;
  }
  drop() {
    if (!this.held) return;
    this.held = false;
    const v = this.vel || [0, 0];
    const s = Math.hypot(...v);
    this.throw(s < 3 ? (Math.random() - 0.5) * 6 : v[0], s < 3 ? -8 : v[1]);
  }
  blow(x, z, s) {
    if (!this.up) return;
    this.up = false;
    this.fell = 0;
    const B = this.B;
    this.w.click?.('house');
    for (const c of this.house) {
      B.set(c.id, LIVE);
      const a = c.id * 3,
        h = B.p[a + 1] / this.tall;
      B.v.set(
        [x * s * (0.3 + h) + (Math.random() - 0.5) * 1.5, 0, z * s * (0.3 + h) + (Math.random() - 0.5) * 1.5],
        a,
      );
      B.w.set([(Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2], a);
    }
    if (this.w.still) for (let i = 0; i < 260; i++) B.step(1 / 60);
    this.say('Down it comes.');
  }
  build() {
    const B = this.B;
    this.up = null;
    this.house.forEach((c, i) => {
      B.set(c.id, HELD);
      const a = c.id * 3,
        b = c.id * 4;
      c.from = [...B.p.subarray(a, a + 3)];
      c.q0 = new T.Quaternion(...B.q.subarray(b, b + 4));
      c.t = -i * 0.13;
    });
    this.last = this.house.length;
    if (this.w.still) {
      this.house.forEach((c) => (c.t = 2));
    }
  }
  drawHouse() {
    const B = this.B,
      M = (this._m ||= new T.Matrix4()),
      q = (this._q ||= new T.Quaternion()),
      p = (this._p ||= V()),
      s = (this._s ||= V());
    this.house.forEach((c, i) => {
      const a = c.id * 3,
        b = c.id * 4;
      M.compose(
        p.set(B.p[a], B.p[a + 1], B.p[a + 2]),
        q.set(B.q[b], B.q[b + 1], B.q[b + 2], B.q[b + 3]),
        s.set(this.k, this.k, this.k),
      );
      this.deck.set(
        this.base + i,
        M,
        0,
        this.up === false ? 0.05 : 0,
        c.face,
        FACE.back + 0.1 * (1 + (i % 5)),
      );
    });
  }
  update(dt, u) {
    const { w, B, P } = this,
      a = w.stop('end');
    const o = w.still ? 1 : smooth(a - 0.55, a - 0.06, u),
      inn = 1 - (1 - o) ** 2;
    this.plaques.forEach((p, i) => {
      const z = p.z - (1 - inn) * 21,
        y = p.tip * 1.0;
      p.k += ((p.want ? 1 : 0) - p.k) * (w.still ? 1 : Math.min(1, dt * 12));
      p.o.rotation.set(Math.asin(clamp(y / P.plaque[1], 0, 0.6)) * inn + p.k * 0.1, p.yaw * inn, 0, 'YXZ');
      p.o.position.set(p.x, 0.02 + (Math.sin(p.o.rotation.x) * P.plaque[1]) / 2, z);
      p.o.updateMatrixWorld(true);
    });

    if (!(w.play.rk.t < 3)) {
      this.rake.visible = inn > 0.02 && inn < 0.985;
      this.rake.position.set(
        this.X,
        0,
        Math.min(...this.plaques.map((p) => p.z)) -
          (1 - inn) * 21 -
          P.plaque[1] / 2 -
          0.5 -
          smooth(0.9, 0.985, inn) * 9,
      );
    }
    if (this.held && this.at) {
      this.dice.forEach((d, i) => {
        const k = d.id * 3,
          tx = this.at.x + (i ? 1.1 : -1.1),
          tz = this.at.z,
          ty = 4;
        const vx = (tx - B.p[k]) * 14,
          vy = (ty - B.p[k + 1]) * 14,
          vz = (tz - B.p[k + 2]) * 14;
        if (!i) this.vel = [mix((this.vel || [0, 0])[0], vx, 0.4), mix((this.vel || [0, 0])[1], vz, 0.4)];
        const e = (this._e ||= new T.Euler()),
          q = (this._q2 ||= new T.Quaternion());
        e.set(w.t * 3 + i * 2, w.t * 2.2, w.t * 1.7 + i);
        q.setFromEuler(e);
        B.put(d.id, B.p[k] + vx * dt, B.p[k + 1] + vy * dt, B.p[k + 2] + vz * dt, [q.x, q.y, q.z, q.w]);
      });
    }
    let moving = false;
    this.dice.forEach((d, i) => {
      const k = d.id * 3,
        b = d.id * 4;
      d.o.position.set(B.p[k], B.p[k + 1], B.p[k + 2]);
      d.o.quaternion.set(B.q[b], B.q[b + 1], B.q[b + 2], B.q[b + 3]);
      if (B.state[d.id] === LIVE) moving = true;
      const h = B.p[k + 1],
        m = this._m;
      const L = 2.6 + h * 0.4;
      m.makeScale(L * 1.5, 1, L);
      m.setPosition(B.p[k] + (h * 1.9 + 0.5), 0.012, B.p[k + 2] + h * 0.42);
      this.glow.setMatrixAt(i, m);
      if (
        this.up &&
        B.state[d.id] === LIVE &&
        Math.hypot(B.p[k] - this.near[0], B.p[k + 2] - this.near[1]) < (4.6 * this.k) / 0.7 &&
        B.p[k + 1] < this.tall
      )
        this.blow(Math.sign(B.v[k]) * 0.5 || 0.3, Math.sign(B.v[k + 2]) || -1, 5);
    });
    this.glow.instanceMatrix.needsUpdate = true;
    if (!moving && !this.held && !this.shown) this.tell();
    if (this.up === false) {
      this.fell += dt;
      if (this.fell > 9) this.build();
    }
    if (this.up === null) {
      let busy = false;
      for (const c of this.house) {
        if (c.t >= 1) continue;
        c.t += dt / 0.7;
        busy = true;
        const s = clamp(c.t),
          e = s * s * (3 - 2 * s),
          q = this._q.copy(c.q0).slerp(c.q, e),
          y = mix(c.from[1], c.p[1], e) + Math.sin(e * PI) * (1.5 + c.p[1] * 0.3) * (1 - 0.5 * e);
        B.put(c.id, mix(c.from[0], c.p[0], e), y, mix(c.from[2], c.p[2], e), [q.x, q.y, q.z, q.w]);
        if (c.t >= 1) w.click?.('card');
      }
      if (!busy) this.up = true;
    }
    if (this.up !== true || !this.drew) {
      this.drawHouse();
      this.drew = this.up === true;
    }
  }
}
