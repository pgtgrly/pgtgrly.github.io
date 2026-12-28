/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Cards that bend. One shape is drawn many times; each copy says where it is, how it is curled, and which two pictures it carries.
import * as T from './kit/three.min.js';
import { TAU, clamp, mix, smooth, rng } from './kit/shape.js';
import { V, geo, drawn, box, at, join, mesh } from './kit/geo.js';
import { mat, U } from './mats.js';
import { FACE, faces } from './art.js';
import { enamel, brass } from './stuff.js';
export const CW = 3.2,
  CH = 4.5,
  CT = 0.028;
const PI = Math.PI,
  HW = CW / 2,
  HH = CH / 2,
  R = 0.2;
// curl: a turn about the short way (bend.x) and about the long way (bend.y), then the face and the back
const BEND = `attribute vec4 bend;
void curl(inout vec3 p,inout vec3 n){float a=bend.x,b=bend.y;if(abs(b)>1e-4){float t=p.x*b,c=cos(t),s=sin(t);vec2 m=vec2(-s,c);p.xy=vec2(s/b,(1.-c)/b)+m*p.y;n.xy=vec2(c,s)*n.x+m*n.y;}if(abs(a)>1e-4){float t=p.z*a,c=cos(t),s=sin(t);vec2 m=vec2(-s,c);p.zy=vec2(s/a,(1.-c)/a)+m*p.y;n.zy=vec2(c,s)*n.z+m*n.y;}}`;
function shape(nx, nz) {
  const P = [],
    N = [],
    I = [],
    zs = [];
  for (let i = 0; i <= 3; i++) zs.push(-HH + R * (1 - Math.cos(((i / 3) * PI) / 2)));
  for (let i = 1; i < nz; i++) zs.push(-HH + R + ((CH - R * 2) * i) / nz);
  for (let i = 3; i >= 0; i--) zs.push(HH - R * (1 - Math.cos(((i / 3) * PI) / 2)));
  const wide = (z) => {
    const d = Math.max(0, Math.abs(z) - (HH - R));
    return HW - R + Math.sqrt(Math.max(0, R * R - d * d));
  };
  for (const s of [1, -1]) {
    const o = P.length / 3;
    for (const z of zs) {
      const w = wide(z);
      for (let i = 0; i <= nx; i++) {
        P.push(((i / nx) * 2 - 1) * w, (s * CT) / 2, z);
        N.push(0, s, 0);
      }
    }
    const W = nx + 1;
    for (let j = 0; j < zs.length - 1; j++)
      for (let i = 0; i < nx; i++) {
        const a = o + j * W + i,
          b = a + W;
        s > 0 ? I.push(a, b, a + 1, a + 1, b, b + 1) : I.push(a, a + 1, b, a + 1, b + 1, b);
      }
  }
  const rim = [...zs.map((z) => [wide(z), z]), ...[...zs].reverse().map((z) => [-wide(z), z])],
    o = P.length / 3,
    n = rim.length;
  rim.forEach(([x, z], i) => {
    const a = rim[(i + n - 1) % n],
      b = rim[(i + 1) % n],
      dx = b[0] - a[0],
      dz = b[1] - a[1],
      l = Math.hypot(dx, dz) || 1;
    for (const y of [CT / 2, -CT / 2]) {
      P.push(x, y, z);
      N.push(dz / l, 0, -dx / l);
    }
  });
  for (let i = 0; i < n; i++) {
    const a = o + i * 2,
      b = o + ((i + 1) % n) * 2;
    I.push(a, b, a + 1, b, b + 1, a + 1);
  }
  return geo(P, N, I);
}
export function board(w) {
  const k = w.lean ? 0.5 : w.phone ? 0.75 : 1;
  U.uCards.value = drawn(2048 * k, 2160 * k, faces);
  if (w.lean) U.uCards.value.anisotropy = 2;
  const M = mat('card', {
    vhead: BEND + 'varying vec4 vB;varying vec3 vN3;',
    vert: 'vB=bend;vN3=normal;{vec3 nn=normal;curl(transformed,nn);}\n//n{vec3 pp=position;curl(pp,objectNormal);}',
    head: `varying vec4 vB;varying vec3 vN3;uniform sampler2D uCards;vec2 place(float i,vec2 q){if(i<8.)return vec2((mod(i,4.)+q.x)*512./2048.,1.-(floor(i/4.)+q.y)*720./2160.);i-=8.;return vec2((mod(i,16.)+q.x)*128./2048.,1.-(1440.+(floor(i/16.)+q.y)*180.)/2160.);}`,
    frag: `
bool up=vN3.y>.5,dn=vN3.y<-.5;vec2 q=vec2(vO.x/${CW.toFixed(3)}*(dn?-1.:1.)+.5,vO.z/${CH.toFixed(3)}+.5);float face=dn?floor(vB.w+.02):floor(vB.z+.5),mk=dn?floor(fract(vB.w)*10.+.5):0.;vec3 c=vec3(.80,.74,.60);
if(up||dn){vec2 uv=place(face,clamp(q,.004,.996));c=texture2D(uCards,uv).rgb;float px=fwidth(vO.x),near=1.-smoothstep(.012,.045,px);vec2 l=vO.xz*${(TAU * 7).toFixed(3)};H=.0016*(sin(l.x)*sin(l.y)+.5*sin(l.x*.5+l.y*.5))*near;vec2 e=vec2(${HW.toFixed(2)},${HH.toFixed(2)})-abs(vO.xz);float rub=1.-smoothstep(0.,.07,min(e.x,e.y));c=mix(c,vec3(.72,.66,.53),rub*.45);c*=.95+.07*n2(vO.xz*3.+face);
if(mk>.5){float m=texture2D(uCards,place(59.+mk,clamp((q-.5)*vec2(1.25,1.25)+.5,0.,1.))).r;V=vec3(.35,1.,.5)*1.5*m;}}
R=.34;glow=dn?.10:.55;diffuseColor.rgb=c;`,
  });
  const D = new T.MeshDepthMaterial({ depthPacking: T.BasicDepthPacking });
  D.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + BEND)
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n{vec3 nn=vec3(0.,1.,0.);curl(transformed,nn);}',
      );
  };
  D.customProgramCacheKey = () => 'carddepth';
  return { M, D };
}
const _m = new T.Matrix4(),
  _q = new T.Quaternion(),
  _e = new T.Euler(),
  _p = V(),
  _s = V();
export class Deck {
  constructor(w, n, group) {
    const { M, D } = (w.M.card ||= board(w));
    const g = shape(8, w.phone ? 8 : 12);
    this.bend = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    g.setAttribute('bend', this.bend);
    const m = (this.mesh = new T.InstancedMesh(g, M, n));
    m.customDepthMaterial = D;
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    this.n = n;
    group.add(m);
    for (let i = 0; i < n; i++) this.hide(i);
  }
  hide(i) {
    this.mesh.instanceMatrix.array.fill(0, i * 16, i * 16 + 16);
    this.mesh.instanceMatrix.needsUpdate = true;
  }
  set(i, m, a, b, face, back = FACE.back) {
    this.mesh.setMatrixAt(i, m);
    this.bend.setXYZW(i, a, b, face, back);
    this.mesh.instanceMatrix.needsUpdate = this.bend.needsUpdate = true;
  }
  // yaw: which way it points; roll: turned over about its long side; pitch: tipped towards you
  lay(i, x, y, z, yaw, roll, pitch, s, a, b, face, back) {
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(pitch, yaw, roll, 'YXZ')), _s.set(s, s, s));
    this.set(i, _m, a, b, face, back);
    return _m;
  }
}

/* the deal: a shoe, and the cards that come out of it */
export class Deal {
  constructor(w, group, deck, base, X, P, say) {
    this.w = w;
    this.deck = deck;
    this.base = base;
    this.X = X;
    this.P = P;
    this.say = say;
    const k = P.shoe[3],
      S = new T.Group();
    S.position.set(X + P.shoe[0], 0, P.shoe[1]);
    S.rotation.y = P.shoe[2];
    S.scale.setScalar(k);
    group.add(S);
    this.shoe = S;
    const side = (s) => {
      const o = new T.Shape();
      o.moveTo(0, 0);
      o.lineTo(8.4, 0);
      o.bezierCurveTo(8.5, 2.4, 8.2, 3.7, 7.4, 4.0);
      o.bezierCurveTo(5, 3.9, 1.6, 2.1, 0, 0.62);
      o.closePath();
      const g = new T.ExtrudeGeometry(o, {
        depth: 0.16,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.05,
        bevelSegments: 2,
        curveSegments: 14,
      });
      return enamel(at(g, s * 1.86 - 0.08, 0, 0, 0, -PI / 2), '#17171b', 0.1).rotateY(PI);
    };
    S.add(
      mesh(
        join([
          side(-1),
          side(1),
          brass(at(box(3.9, 0.12, 0.16, 0.04, 1), 0, 0.62, 0.02), '#d9a24b', 0.16),
          enamel(at(box(3.7, 0.1, 8.2, 0.03, 1), 0, 0.08, -4.2), '#17171b', 0.12),
          enamel(at(box(3.7, 3.6, 0.16, 0.05, 1), 0, 2.0, -8.0), '#17171b', 0.12),
          ...[-1, 1].flatMap((s) =>
            [2, 4.4, 6.8].map((z) =>
              brass(at(new T.SphereGeometry(0.12, 10, 6), s * 1.98, 0.62, -z), '#e3b058', 0.14),
            ),
          ),
        ]),
        w.M.stuff,
      ),
    );
    {
      const n = 34;
      this.inside = new Deck(w, n, S);
      for (let i = 0; i < n; i++)
        this.inside.lay(
          i,
          0,
          1.18 + i * 0.035,
          -1.6 - i * 0.15,
          0,
          0,
          0.62 - i * 0.004,
          1,
          0,
          0,
          FACE.back,
          FACE.back,
        );
    }
    this.cards = P.cards.map((c, i) => ({
      x: X + c[0],
      z: c[1],
      yaw: c[2] || 0,
      s: P.size,
      face: c[3],
      i: base + i,
      t: w.still ? 9 : -1,
      up: 1,
      over: 0,
      wait: 0,
    }));
    this.mouth = V(X + P.shoe[0] + Math.sin(P.shoe[2]) * 0.4, 0, P.shoe[1] + Math.cos(P.shoe[2]) * 0.4);
    this.dealt = w.still;
  }
  go() {
    if (this.dealt) return;
    this.dealt = true;
    this.cards.forEach((c, i) => (c.t = -0.15 - i * 0.42));
  }
  flip(c) {
    if (c.over > 0) return;
    c.over = 0.0001;
    c.up = 1 - c.up;
    this.w.click?.('card');
    if (this.w.still) c.over = 1;
  }
  hit(ray) {
    for (const c of this.cards) {
      const p = this.w.floor(ray, 0.05);
      if (!p) return;
      const dx = p.x - c.x,
        dz = p.z - c.z,
        k = Math.cos(c.yaw),
        s = Math.sin(c.yaw);
      if (Math.abs(dx * k - dz * s) < HW * c.s && Math.abs(dx * s + dz * k) < HH * c.s && c.t > 1.5) return c;
    }
  }
  update(dt, u) {
    if (u > this.w.stop('work') - 0.55) this.go();
    const M = this.mouth,
      y0 = this.P.shoe[2];
    for (const c of this.cards) {
      if (!this.dealt) {
        this.deck.hide(c.i);
        continue;
      }
      if (c.t < 9) {
        const was = c.t;
        c.t += dt;
        if (was < 0 && c.t >= 0) this.w.click?.('slide');
        if (was < 1.0 && c.t >= 1.0) this.w.click?.('card');
      }
      if (c.t < 0) {
        this.deck.hide(c.i);
        continue;
      }
      const s = clamp(c.t / 0.85),
        e = 1 - (1 - s) ** 3,
        f = clamp((c.t - 1.0) / 0.55),
        g = f * f * (3 - 2 * f),
        x = mix(M.x, c.x, e),
        z = mix(M.z, c.z, e),
        spin = (1 - e) * (4.4 + (c.i % 3)) + (c.yaw - 0) * e + y0 * (1 - e);
      let turn = PI * (1 - g),
        lift = Math.sin(g * PI) * HW * c.s * 1.05,
        curl = Math.sin(f * PI) * 0.3;
      if (c.over > 0) {
        if (c.over < 1) c.over = Math.min(1, c.over + dt / 0.55);
        const h = c.over * c.over * (3 - 2 * c.over);
        turn = c.up ? PI * (1 - h) : PI * h;
        lift = Math.sin(h * PI) * HW * c.s * 1.05;
        curl = Math.sin(c.over * PI) * (c.up ? 0.3 : -0.3);
        if (c.over >= 1) {
          c.rest = c.up ? 0 : PI;
          c.over = 0;
        }
      } else if (c.rest != null) {
        turn = c.rest;
        lift = 0;
        curl = 0;
      }
      const flat = c.t >= 1.6;
      this.deck.lay(
        c.i,
        x,
        CT / 2 + 0.012 + lift + (1 - e) * 0.03 + (c.hot || 0) * 0.5,
        z,
        spin,
        turn,
        -(c.hot || 0) * 0.1,
        c.s,
        flat ? 0.012 : (1 - e) * -0.05,
        curl / c.s + 0.008,
        c.face,
        FACE.back + 0.1 * (1 + (c.i % 5)),
      );
    }
  }
}

/* the posts: a hand held in a fan, or on a phone one long column, each card showing its top */
export class Hand {
  constructor(w, group, deck, base, X, P, n) {
    this.w = w;
    this.deck = deck;
    this.base = base;
    this.X = X;
    this.P = P;
    this.n = n;
    this.lift = Array(n).fill(0);
    this.want = -1;
    this.open = 0;
    this.m = Array.from({ length: n }, () => new T.Matrix4());
  }
  hit(ray) {
    const p = this.w.floor(ray, 0.3);
    if (!p) return -1;
    for (let i = this.n - 1; i >= 0; i--) {
      _m.copy(this.m[i]).invert();
      const q = _p.copy(p).applyMatrix4(_m);
      if (Math.abs(q.x) < HW && Math.abs(q.z) < HH) return i;
    }
    return -1;
  }
  update(dt, u) {
    const { P, n, w } = this,
      a = w.stop('writing'),
      o = (this.open = w.still ? 1 : smooth(a - 0.62, a - 0.12, u));
    for (let i = 0; i < n; i++) {
      const k = this.want === i ? 1 : 0;
      this.lift[i] += (k - this.lift[i]) * (w.still ? 1 : Math.min(1, dt * 11));
      const L = this.lift[i],
        f = n > 1 ? (i / (n - 1)) * 2 - 1 : 0;
      let x,
        z,
        yaw,
        s = P.size,
        pitch = 0;
      if (P.column) {
        x = P.at[0];
        z = P.at[1] + i * P.step * mix(0.2, 1, o) + (1 - o) * 22;
        yaw = PI / 2;
        x += L * 1.2;
      } else {
        const spread = Math.min(P.fan, (0.172 * (n - 1)) / 2 + 0.02),
          t = f * spread * o,
          r = P.radius + L * 1.1;
        x = P.at[0] + Math.sin(t) * r;
        z = P.at[1] + P.radius - Math.cos(t) * r + (1 - o) * 9;
        yaw = -t;
      }
      this.deck.lay(
        this.base + i,
        this.X + x,
        0.05 + i * 0.1 + L * 0.75,
        z,
        yaw,
        0,
        pitch + (P.column ? 0 : 0.012),
        s,
        0,
        P.column ? 0 : 0.01 + L * 0.02,
        P.column ? FACE.side : FACE.post,
        FACE.back + 0.1 * (1 + (i % 5)),
      );
      this.m[i].copy(_m);
    }
  }
}

/* a whole pack: spread in a ribbon that turns over like a wave, and a riffle and a bridge you can stop anywhere */
export class Pack {
  constructor(w, group, deck, base, X, P) {
    this.w = w;
    this.deck = deck;
    this.base = base;
    this.X = X;
    this.P = P;
    this.n = P.n;
    this.s = 0;
    this.wave = 0;
    this.to = 0;
    const r = rng(17);
    this.order = Array.from({ length: 52 }, (_, i) => i)
      .sort(() => r() - 0.5)
      .slice(0, P.n);
    this.dirty = true;
  }
  mix2() {
    const o = this.order;
    for (let i = o.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [o[i], o[j]] = [o[j], o[i]];
    }
  }
  pose(i, s) {
    // x, y, z, yaw, roll, curl. Spread out, each card leans on the one before it
    const { P, n } = this,
      k = P.size,
      W = CW * k,
      t = CT * k * 0.82,
      f = i / (n - 1),
      len = P.len,
      left = i % 2 === 0,
      h = left ? -1 : 1,
      j = i >> 1,
      S = (a, b) => smooth(a, b, s);
    const rib = 1 - S(0, 0.14) + S(0.9, 1),
      split = S(0.15, 0.27) * (1 - S(0.6, 0.7)),
      x0 = P.at[0] + (((f * 2 - 1) * len) / 2) * rib,
      bow = P.bow * (4 * (f - 0.5) ** 2) * rib;
    const lean = Math.asin(Math.min(0.5, (CT * k * 1.25) / (len / (n - 1)))) * rib;
    let x = x0,
      y = mix(CT / 2 + i * t, CT / 2 + (W / 2) * Math.sin(lean) + 0.01, rib),
      z = P.at[1] + bow,
      yaw = -(f - 0.5) * P.bow * 0.1 * rib,
      roll = PI - lean,
      curl = 0;
    if (split > 0) {
      // two halves, corners up; the cards fall in turn from the bottom
      const fall = clamp((s - 0.3 - f * 0.26) / 0.035),
        gone = fall * fall * (3 - 2 * fall),
        over = mix(W * 0.56, W * 0.36, gone),
        ys = CT / 2 + j * t,
        yi = CT / 2 + i * t;
      x = mix(P.at[0], P.at[0] + h * over, split);
      yaw = h * -0.1 * split * (1 - S(0.56, 0.62));
      const up = S(0.22, 0.29) * (1 - gone);
      y = mix(CT / 2 + i * t, mix(ys, yi, gone), split) + up * (0.3 + j * 0.012) * k;
      roll = PI + h * up * 0.34;
      curl = -h * up * 0.0 - up * 0.16;
      z = P.at[1];
    }
    const br = S(0.6, 0.68) * (1 - clamp((s - 0.7 - f * 0.12) / 0.05));
    if (s > 0.56 && s < 0.92) {
      const push = S(0.7, 0.84);
      const arch = br,
        open = 1 - push;
      x = P.at[0] + h * W * mix(0.36, 0.4, arch) * open;
      yaw = 0;
      z = P.at[1];
      curl += ((arch * 0.4) / k) * mix(0.8, 1, open);
      roll = PI - h * arch * 0.52 * open;
      y = CT / 2 + i * t + arch * mix(0.32, 1.05, open) * k;
    }
    return [x, y, z, yaw, roll, curl];
  }
  update(dt, u) {
    const { w, P, n } = this;
    if (!w.still) {
      const d = this.to - this.wave;
      if (Math.abs(d) > 1e-4) {
        this.wave += Math.sign(d) * Math.min(Math.abs(d), dt * (this.held ? 9 : 0.9));
        this.dirty = true;
      }
    } else if (this.wave !== this.to) {
      this.wave = this.to;
      this.dirty = true;
    }
    if (!this.dirty) return;
    this.dirty = false;
    const flat = this.s <= 0.0001 || this.s >= 0.9999,
      W = CW * P.size;
    for (let i = 0; i < n; i++) {
      let [x, y, z, yaw, roll, curl] = this.pose(i, this.s >= 0.9999 ? 0 : this.s);
      if (flat && this.wave > 0) {
        const a = clamp((this.wave * 1.24 - i / (n - 1)) / 0.24 + 0),
          g = a * a * (3 - 2 * a),
          th = PI * g;
        const le = PI - roll;
        x -= (W / 2) * (1 - Math.cos(th));
        y += (Math.sin(th) * W) / 2;
        roll = PI - le + (PI + 2 * le) * g;
        curl = (Math.sin(a * PI) * 0.22) / P.size;
      }
      this.deck.lay(
        this.base + i,
        this.X + x,
        y,
        z,
        yaw,
        roll,
        0,
        P.size,
        0,
        curl,
        8 + this.order[i],
        FACE.back + 0.1 * (1 + (i % 5)),
      );
    }
  }
  along(p) {
    return clamp(
      (p.x - this.X - this.P.at[0] + this.P.len / 2 + CW * this.P.size * 0.3) /
        (this.P.len + CW * this.P.size * 0.3),
    );
  }
  over(p) {
    return (
      p &&
      Math.abs(p.z - this.P.at[1] - 0.4) < CH * this.P.size * 0.62 &&
      Math.abs(p.x - this.X - this.P.at[0]) < this.P.len / 2 + CW * this.P.size
    );
  }
}
