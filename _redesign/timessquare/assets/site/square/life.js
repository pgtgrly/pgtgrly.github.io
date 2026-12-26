/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What moves: bulbs that chase, cars, people, pigeons, steam, snow and trains.
import * as T from '../kit/three.min.js';

// every light bulb on the signs, in one draw
export function bulbs(w, group, list, lamps) {
  const g = new T.InstancedBufferGeometry(),
    s = new T.IcosahedronGeometry(1, 1);
  g.setAttribute('position', s.attributes.position);
  g.setAttribute('normal', s.attributes.normal);
  const a = new Float32Array(list.length * 4);
  list.forEach((p, i) => a.set(p, i * 4));
  g.setAttribute('aB', new T.InstancedBufferAttribute(a, 4));
  g.instanceCount = list.length;
  const off = new Float32Array(list.length).fill(1);
  const sw = new T.InstancedBufferAttribute(off, 1);
  w.bulbOn ||= sw;
  g.setAttribute('aOn', sw);
  const u = { ...w.stuff.u, uHue: (w.hue ||= { value: 0 }) },
    m = new T.ShaderMaterial({
      uniforms: u,
      vertexShader: `attribute vec4 aB;attribute float aOn;uniform float uTime,uPower,uHue;uniform vec4 uDark;varying vec3 vC;varying vec3 vN;varying float vF;float h(float p){return fract(sin(p*91.7)*4371.3);}void main(){float n=aB.w,id=float(gl_InstanceID);bool name=n<89.;float s=name?.105:.075;vec3 p=aB.xyz+position*s;float t=uTime,wave=name?.8+.35*smoothstep(.2,1.,sin(id*.35-t*3.2)):.55+.6*step(.5,fract(id*.25-t*1.4));float d=distance(aB.xz,uDark.xy)+3.*h(floor(aB.x*.12));float on=uPower*mix(1.,.0,step(d,uDark.z)*step(uDark.w,d))*aOn;vec3 c=name?mix(vec3(1.,.66,.3),vec3(1.,.82,.52),h(id)):vec3(1.,.72,.36);c=mix(c,vec3(.45,1.,.6),uHue*step(h(id+3.),.5));vC=c*(.05+on*wave*(name?9.:6.5));vN=normal;vec4 v=viewMatrix*modelMatrix*vec4(p,1.);vF=1.;gl_Position=projectionMatrix*v;}`,
      fragmentShader: 'varying vec3 vC,vN;void main(){gl_FragColor=vec4(vC*(.6+.4*max(vN.z,0.)),1.);}',
    }),
    o = new T.Mesh(g, m);
  o.frustumCulled = false;
  group.add(o);
  return o;
}

import { Bag, K } from './stuff.js';
import { Many, V, blob } from '../kit/geo.js';
import { Limbs, Birds, Flock, person } from '../kit/life.js';
import { clamp, mix, smooth, smin, TAU } from '../kit/shape.js';

/* Cars: one smooth body made from a distance function, windows and lamps painted on by its material. */
const rbox = (x, y, z, a, b, c, r) => {
  const X = Math.max(0, Math.abs(x) - a + r),
    Y = Math.max(0, Math.abs(y) - b + r),
    Z = Math.max(0, Math.abs(z) - c + r);
  return (
    Math.hypot(X, Y, Z) +
    Math.min(0, Math.max(Math.abs(x) - a + r, Math.abs(y) - b + r, Math.abs(z) - c + r)) -
    r
  );
};
const shell = (x, y, z) => {
  const ax = Math.abs(x),
    az = Math.abs(z),
    nose = smooth(1.3, 2.4, az);
  let d = rbox(
    x / (1 - 0.07 * nose),
    y - 0.64 + 0.05 * smooth(0.9, 2.3, z),
    z,
    0.92,
    0.33 - 0.06 * nose,
    2.36,
    0.17,
  );
  const h = y - 0.92,
    cab = Math.max(
      (ax - 0.8 + h * 0.3) * 0.95,
      (z - 0.98 + h * 1.55) * 0.6,
      (-z - 1.62 + h * 1.25) * 0.66,
      y - 1.45,
      0.7 - y,
    );
  d = smin(d, cab, 0.16);
  d = Math.max(d, -Math.max(Math.hypot(az - 1.43, y - 0.34) - 0.41, 0.62 - ax));
  return Math.max(d, 0.2 - y);
};
let body = null;
const carShape = () => (body ||= blob(shell, [-1.1, 0.1, -2.6], [1.1, 1.65, 2.6], 0.1));
const YELLOW = '#f2a900',
  PAINT = ['#16181c', '#5b6167', '#c9ccce', '#1c2b45', '#5a1416', '#2f3a33', '#8d9296'];
export class Cars {
  constructor(w, group, lamps, n, parked = false) {
    const b = new Bag(1 << 13);
    b.shape(carShape(), '#ffffff', K.car);
    for (const z of [-1.43, 1.43])
      for (const s of [-1, 1]) {
        const g = new T.CylinderGeometry(0.335, 0.335, 0.22, 18)
          .rotateZ(Math.PI / 2)
          .translate(s * 0.77, 0.335, z);
        b.shape(g, '#0e0f11', K.plain);
        b.shape(
          new T.CylinderGeometry(0.2, 0.2, 0.23, 12).rotateZ(Math.PI / 2).translate(s * 0.775, 0.335, z),
          '#7e8488',
          K.metal,
        );
      }
    this.m = new Many(b.done(), w.stuff.city(lamps, T.FrontSide, { uOn: { value: parked ? 0 : 1 } }), n, {
      shadow: false,
      colours: true,
    });
    const t = new Bag(256),
      id = w.signs.id.taxi,
      o = { seed: 1, a: id, b: parked ? 1 : 26 };
    t.box(0, 1.45, -0.2, 0.62, 0.19, 0.16, '#ffffff', K.sign, o);
    this.t = new Many(t.done(), this.m.mesh.material, n, { shadow: false });
    group.add(this.m.mesh, this.t.mesh);
    this.list = [];
    this.w = w;
    this.parked = parked;
    this.n = n;
  }
  add(x, z, dir, o = {}) {
    const r = this.w.rand,
      cab = o.cab ?? r() < 0.5,
      c = {
        x,
        z,
        dir,
        v: 0,
        want: o.v ?? 9 + r() * 3,
        cab,
        col: new T.Color(cab ? YELLOW : PAINT[Math.floor(r() * PAINT.length)]),
        lane: x,
        turn: o.turn || 0,
        sway: 0,
        ...o,
      };
    this.list.push(c);
    return c;
  }
  update(dt, rule) {
    const L = this.list;
    for (const c of L) {
      if (this.parked) continue;
      let gap = 99;
      for (const e of L)
        if (e !== c && Math.abs(e.lane - c.lane) < 0.5) {
          const d = (e.z - c.z) * c.dir;
          if (d > 0 && d < gap) gap = d;
        }
      const stop = rule ? rule(c) : 99,
        room = Math.min(gap - 6.4, stop),
        want = clamp(room * 0.8, 0, c.pull ? 0 : c.want);
      c.v += clamp(want - c.v, -9 * dt, 3.4 * dt);
      if (c.v < 0.02) c.v = 0;
      c.z += c.v * c.dir * dt;
      c.x += (c.lane - c.x) * Math.min(1, dt * 1.6);
      if (c.dir < 0 && c.z < c.end) c.z = c.start;
      if (c.dir > 0 && c.z > c.end) c.z = c.start;
    }
    this.draw();
  }
  draw() {
    this.m.clear();
    this.t.clear();
    for (const c of this.list) {
      const i = this.m.put(c.x, c.y || 0, c.z, 0, (c.dir > 0 ? 0 : Math.PI) + c.turn, 0);
      if (i < 0) break;
      this.m.tint(i, c.col);
      if (c.cab) this.t.put(c.x, c.y || 0, c.z, 0, (c.dir > 0 ? 0 : Math.PI) + c.turn, 0);
    }
    this.m.done();
    this.t.done();
  }
}

/* People going somewhere. Each keeps to a line, and steps round you. */
const SKIN = ['#5b3a29', '#8d5b3f', '#c68c65', '#e8bd99', '#3f281d', '#b07a55'].map((c) => new T.Color(c)),
  COAT = [
    '#15171d',
    '#2b2f3a',
    '#6b1f22',
    '#c2a06a',
    '#1f3b38',
    '#7d7f86',
    '#39304d',
    '#b5521f',
    '#e3ded2',
    '#1b2d55',
  ].map((c) => new T.Color(c)),
  LEG = ['#14161c', '#22283a', '#3a3530', '#1c1c1f'].map((c) => new T.Color(c)),
  HAIR = ['#0d0a09', '#2a1a11', '#5c3a1e', '#a9854f', '#8b8b8b'].map((c) => new T.Color(c));
export class Crowd {
  constructor(w, group, lamps, n, { brolly = 0 } = {}) {
    this.w = w;
    this.L = new Limbs(w, n * 26, { rough: 0.8, sheen: 0, a: 8, b: 3 });
    w.stuff.people(this.L.mesh.material, lamps);
    this.L.mesh.castShadow = false;
    group.add(this.L.mesh);
    this.list = [];
    this.p = V();
    if (brolly) {
      const b = new Bag(512),
        k = 10;
      for (let i = 0; i < k; i++) {
        const a = (i / k) * TAU,
          e = ((i + 1) / k) * TAU,
          q = (t, r, y) => [Math.sin(t) * r, y, Math.cos(t) * r],
          m = (a + e) / 2;
        const ring = [
          [0.0, 0.3],
          [0.26, 0.26],
          [0.46, 0.13],
          [0.56, -0.03],
        ];
        for (let j = 0; j < 3; j++) {
          const [r0, y0] = ring[j],
            [r1, y1] = ring[j + 1],
            f = [q(a, r1, y1), q(e, r1, y1), q(e, r0, y0), q(a, r0, y0)],
            s = 0.3 + j * 0.32;
          b.face(f, [Math.sin(m) * s, Math.sqrt(1 - s * s), Math.cos(m) * s], '#ffffff', K.metal);
          b.face([...f].reverse(), [0, -1, 0], '#1b1b1f', K.plain);
        }
      }
      b.bar([0, -0.95, 0], [0, 0.38, 0], 0.009, '#2a2a2c');
      this.u = new Many(b.done(), w.stuff.city(lamps), n, { shadow: false, colours: true });
      group.add(this.u.mesh);
    }
  }
  add(path, o = {}) {
    const r = this.w.rand,
      p = {
        path,
        s: r(),
        v: 1.15 + r() * 0.5,
        size: 0.93 + r() * 0.16,
        ph: r(),
        skin: SKIN[Math.floor(r() * SKIN.length)],
        top: COAT[Math.floor(r() * COAT.length)],
        legs: LEG[Math.floor(r() * LEG.length)],
        hair: HAIR[Math.floor(r() * HAIR.length)],
        hat: r() < 0.22 ? COAT[Math.floor(r() * COAT.length)] : null,
        dress: r() < 0.55 ? 'coat' : 'trousers',
        dir: r() < 0.5 ? 1 : -1,
        off: r() - 0.5,
        brolly: 0,
        col: new T.Color(
          ['#15161a', '#15161a', '#8f1b1b', '#e0a21a', '#1c3f6b', '#2a5c46'][Math.floor(r() * 6)],
        ),
        wait: 0,
        ...o,
      };
    this.list.push(p);
    return p;
  }
  update(dt, held) {
    const { L, p, w } = this,
      cam = w.cam.position;
    L.begin();
    this.u?.clear();
    for (const q of this.list) {
      const P = q.path,
        len = Math.hypot(P[2] - P[0], P[3] - P[1]),
        ux = (P[2] - P[0]) / len,
        uz = (P[3] - P[1]) / len,
        stop = q.stay || (held && held(q));
      if (!stop) {
        q.s += (dt * q.v * q.dir) / len;
        q.ph += (dt * q.v) / 1.32;
      }
      if (q.s > 1 || q.s < 0) {
        if (q.turn) {
          q.dir *= -1;
          q.s = clamp(q.s);
        } else q.s = (q.s + 1) % 1;
      }
      q.go = mix(q.go ?? 1, stop ? 0 : 1, Math.min(1, dt * 6));
      let x = P[0] + ux * len * q.s + uz * q.off * (P[4] || 2),
        z = P[1] + uz * len * q.s - ux * q.off * (P[4] || 2);
      const dx = x - cam.x,
        dz = z - cam.z,
        d = Math.hypot(dx, dz);
      if (d < 2.6 && d > 0.01) {
        x += (dx / d) * (2.6 - d) * 0.9;
        z += (dz / d) * (2.6 - d) * 0.9;
      }
      for (const a of this.avoid || []) {
        const ax = x - a[0],
          az = z - a[1],
          l = Math.hypot(ax, az);
        if (l < a[2] && l > 0.01) {
          const k = (a[2] - l) / l;
          q.fx = mix(q.fx || 0, ax * k, 0.25);
          q.fz = mix(q.fz || 0, az * k, 0.25);
        }
      }
      if (q.fx || q.fz) {
        x += q.fx;
        z += q.fz;
        q.fx *= 0.985;
        q.fz *= 0.985;
      }
      if (d > (P[6] || 95)) continue;
      p.set(x, P[5] ?? 0.15, z);
      const fx = q.face?.[0] ?? ux * q.dir,
        fz = q.face?.[1] ?? uz * q.dir;
      let arms = null;
      if (q.brolly) {
        const h = V(x + fx * 0.22 + fz * 0.16, p.y + 1.18 * q.size, z + fz * 0.22 - fx * 0.16);
        arms = [null, h];
        const i = this.u.put(h.x, h.y + 0.88, h.z, fz * 0.1, 0, -fx * 0.1);
        if (i >= 0) this.u.tint(i, q.col);
      } else if (q.phone) {
        const b = Math.sin(w.t * 0.7 + q.ph * 9) * 0.02,
          h = V(x + fx * 0.44, p.y + (q.sit ? 1.02 : 1.55) * q.size + b, z + fz * 0.44),
          g = V(x + fx * 0.4 + fz * 0.1, h.y - 0.05, z + fz * 0.4 - fx * 0.1);
        arms = [g, h];
        w.phones?.put(h.x, h.y + 0.07, h.z, 0.12, Math.atan2(-fx, -fz), 0);
      }
      person(L, p, fx, fz, { ...q, arms, lean: 0.03 * q.go });
    }
    L.end();
    this.u?.done();
  }
}

/* Steam and smoke: a few soft puffs that rise, spread and thin out. */
const puff = `varying vec2 vU;varying vec3 vI;uniform vec3 uTint;uniform float uA,uTime;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1)),f.x),f.y);}void main(){float r=length(vU);vec2 q=vU*1.6+vI.x*9.+vec2(0.,-uTime*.25);float m=n(q*1.3)*.55+n(q*2.9)*.3+n(q*6.1)*.15;float a=smoothstep(1.,.15,r+(.5-m)*.9)*vI.y*uA;gl_FragColor=vec4(uTint*(.7+.6*m),a);}`;
export function steam(
  w,
  at,
  {
    n = 26,
    rise = 6,
    wide = 2.4,
    start = 0.35,
    life = 5,
    wind = [0.5, 0],
    tint = [0.62, 0.5, 0.46],
    alpha = 0.34,
  } = {},
) {
  const g = new T.InstancedBufferGeometry();
  g.setAttribute(
    'position',
    new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3),
  );
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.instanceCount = n;
  const u = { uTime: w.time, uP: { value: V(...at) }, uTint: { value: V(...tint) }, uA: { value: alpha } };
  const m = new T.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      vertexShader: `uniform float uTime;uniform vec3 uP;varying vec2 vU;varying vec3 vI;float h(float p){return fract(sin(p*91.345)*47453.5);}void main(){float i=float(gl_InstanceID),k=fract(uTime/${life.toFixed(2)}+i/${n.toFixed(1)}),r=h(i+floor(uTime/${life.toFixed(2)}+i/${n.toFixed(1)}));vU=position.xy;float s=mix(${start.toFixed(2)},${wide.toFixed(2)},pow(k,.7));vec3 p=uP+vec3((r-.5)*k*1.6+${wind[0].toFixed(2)}*k*k*4.,k*${rise.toFixed(2)},(h(r*7.)-.5)*k*1.6+${wind[1].toFixed(2)}*k*k*4.);float a=r*6.28+k*.8;vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*position.xy;vI=vec3(r,smoothstep(0.,.08,k)*(1.-k)*(1.-k),0.);vec4 v=viewMatrix*vec4(p,1.);v.xy+=q*s;gl_Position=projectionMatrix*v;}`,
      fragmentShader: puff,
    }),
    o = new T.Mesh(g, m);
  o.frustumCulled = false;
  o.renderOrder = 6;
  o.userData.u = u;
  return o;
}
export { Birds, Flock };
