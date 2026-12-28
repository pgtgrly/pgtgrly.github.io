/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two displays with their fronts cut off: the ten letters of the name in one, the studio's bomb and robot in the other. And the ball on its pole.
import * as T from '../kit/three.min.js';
import { LIGHT } from './stuff.js';
import { V, paint, join, blob, box, drawn, Many } from '../kit/geo.js';
import { GLYPH } from '../kit/strokes.js';
import { bomb, BRAND } from '../kit/studio.js';
import { robot, fetch } from '../kit/mascot.js';
import { Sparks } from '../kit/nature.js';
import { clamp, mix, smooth, smin, rng } from '../kit/shape.js';
import { WALL, Z0 } from './place.js';
import { font, loaded } from '../faces.js';
import { before, tiles, spelling } from '../speller.js';
import { Neon } from './neon.js';
await loaded;

/* A room behind the picture. Shiny things in it see its walls, or the square if they look out of the front */
const ROOM = `uniform mat4 uInv;uniform vec3 uHalf,uCa,uCb;uniform float uGo;
vec3 paper(vec3 q){float d=clamp(-q.z/uHalf.z,0.,1.);vec2 u=q.xy/uHalf.xy;float e=max(abs(u.x),abs(u.y));vec3 c;if(d>.97){float r=length(u*vec2(1.,.85)-vec2(0.,.1));c=mix(uCa*1.35,uCb,smoothstep(.05,1.2,r));c+=vec3(1.5)*smoothstep(.972,.985,e);}
else{bool side=abs(u.x)>abs(u.y);c=mix(uCb*.42,mix(uCb,uCa,.35)*.95,d*d*.6+d*.4);if(!side)c*=u.y>0.?.72:1.12;float k=d*4.,l=abs(k-floor(k+.5));c+=vec3(1.7,1.6,1.5)*smoothstep(.035,.018,l)*step(.1,d);if(!side&&u.y>0.)c+=vec3(2.6,2.5,2.4)*smoothstep(.1,.0,abs(fract(u.x*1.5)-.5)-.2)*smoothstep(.16,.0,abs(d-.5)-.16);}return c*uGo;}
// lamps on a rig out in front, which only the shiny things notice
vec3 rig(vec3 r,float ro){float e=.05+ro;vec2 a=vec2(atan(r.x,r.z),asin(clamp(r.y,-1.,1.)));float k=smoothstep(.62+e,.62-e,abs(a.x+.25))*smoothstep(.17+e*.6,.17-e*.6,abs(a.y-.78)),l=smoothstep(.1+e*.5,.1-e*.5,abs(a.x-1.15))*smoothstep(.75+e,.75-e,abs(a.y-.1)),m=smoothstep(.05+e*.4,.05-e*.4,abs(a.x+1.25))*smoothstep(.6+e,.6-e,abs(a.y));return (vec3(1.,.97,.93)*k*4.2+vec3(.55,.75,1.)*l*2.4+vec3(1.,.5,.75)*m*2.6)*uGo;}
vec3 out0(vec3 P,vec3 R,vec3 r,float ro){return around(P,R,max(ro,.05))*1.7+rig(r,ro)+mix(uCb,uCa,.5+.5*r.y)*.16*uGo;}
vec3 seen(vec3 P,vec3 R,float ro){vec3 q=(uInv*vec4(P,1.)).xyz,r=mat3(uInv)*R;if(q.z>0.){if(r.z>=-.001)return out0(P,R,r,ro);q+=r*(-q.z/r.z);if(abs(q.x)>uHalf.x||abs(q.y)>uHalf.y)return out0(P,R,r,ro)*.6+uCb*.12*uGo;q.z=-.001;}r+=vec3(1e-4);vec3 t=(vec3(sign(r.x)*uHalf.x,sign(r.y)*uHalf.y,r.z>0.?0.:-uHalf.z)-q)/r;float m=min(t.x,min(t.y,t.z));if(m==t.z&&r.z>0.)return out0(P,R,r,ro);return paper(q+r*m);}
`;
const VERT = `attribute vec3 color,aM;varying vec3 vP,vN,vC,vM,vL;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vL=position;vN=normalize(mat3(modelMatrix)*normal);vC=color;vM=aM;gl_Position=projectionMatrix*viewMatrix*p;}`;
// one finish for everything in there. uFin: what it is made of now and next (chrome, gold, foil, glass, or 9 for its own paint). uTurn: how far the change has got
const GLOSS =
  LIGHT +
  ROOM +
  `varying vec3 vP,vN,vC,vM,vL;uniform vec2 uFin;uniform vec3 uTint;uniform float uTurn,uOut;
// polished metal needs something bright above and something dark below to look polished
vec3 polish(vec3 R){vec3 r=mat3(uInv)*R;float y=r.y*.9+vL.y*.5+.1*r.x+.04;vec3 c=y>.03?mix(vec3(1.75,1.5,1.45),vec3(.16,.14,.32),smoothstep(.03,.85,y)):mix(vec3(.02,.012,.02),vec3(.62,.2,.34),smoothstep(.0,.8,-y));return c*smoothstep(-.3,.35,r.z)*uGo;}
vec3 finish(float k,vec3 P,vec3 N,vec3 V){float nv=max(dot(N,V),0.),f=pow(1.-nv,5.);vec3 R=reflect(-V,N),q=mat3(uInv)*N;float key=max(dot(q,normalize(vec3(-.35,.75,.6))),0.),up=.5+.5*q.y;vec3 bounce=mix(uCa,uCb,up)*uGo;
if(k<.5)return (seen(P,R,.02)*.8+polish(R)*.85)*mix(vec3(.93,.94,.97),vec3(1.),f);
if(k<1.5){vec3 r2=normalize(R+(vec3(vn(vL.xy*9.),vn(vL.yz*9.),vn(vL.zx*9.))-.5)*.05);return (seen(P,r2,.07)*.9+polish(r2)*1.25+.22*key*uGo)*mix(vec3(1.05,.66,.2),vec3(1.,.92,.72),f)+vec3(.12,.05,.006)*uGo;}
if(k<2.5){vec3 s=seen(P,R,.05);return uTint*mix(uTint,vec3(1.),.25)*(.12+.8*key*uGo+.22*bounce)+s*mix(uTint*.8+.05,vec3(1.),clamp(f+.12,0.,1.));}
if(k<3.5){vec3 c=vec3(0.);for(int i=0;i<3;i++){float e=.76-.035*float(i);vec3 d=refract(-V,N,e);d=normalize(d+vec3(0.,0.,0.)-N*.25);vec3 s=seen(P+d*1.2,d,.03);c[i]=s[i];}float rim=smoothstep(.75,.15,nv);c=mix(c*c*.95+c*.12,c*.18,rim*.8)*vec3(.72,1.,1.12);return c+seen(P,R,.02)*(.1+.9*f)+polish(R)*(.05+.7*f)+vec3(.0,.10,.13)*rim*uGo;}
float ro=vM.x;vec3 c=vC*(.16+1.05*key*uGo+bounce*.42)+vC*uHaze*.5;c+=seen(P,R,ro)*mix(.045+.5*vM.y,1.,f)*(1.-ro*.7);return c+vC*vM.z;}
void main(){vec3 P=vP,N=normalize(vN),V=normalize(cameraPosition-P);if(dot(N,V)<0.)N=normalize(N-V*dot(N,V)*1.02);float a=uFin.x;vec3 g=vec3(0.);if(uTurn>0.&&uTurn<1.){float y=vL.y+.5+.06*step(.5,h21(floor(vec2(vL.x*14.,uTime*24.))));float e=uTurn*1.5-.2;if(y<e)a=uFin.y;g=vec3(2.6,2.2,1.6)*smoothstep(.045,.0,abs(y-e));}vec3 c=finish(a,P,N,V)+g;gl_FragColor=vec4(max(c,0.),1.);}`;
const WALLS =
  LIGHT +
  ROOM +
  `varying vec3 vP,vN,vC,vM,vL;uniform vec4 uBlob[10];void main(){vec3 q=(uInv*vec4(vP,1.)).xyz;vec3 c=paper(q);float s=1.;for(int i=0;i<10;i++){vec4 b=uBlob[i];if(b.w<=0.)continue;vec3 d=q-b.xyz;d.xy*=.95;float l=length(d);s*=1.-.62*smoothstep(1.9*b.w,.3*b.w,l);}c*=s;vec3 N=normalize(vN),V=normalize(cameraPosition-vP);c+=paper(q+reflect(-V,-N)*2.)*.0;gl_FragColor=vec4(c,1.);}`;
export class Room {
  constructor(w, uL, { at: p, turn = 0, half, a, b, go = 1 }) {
    this.w = w;
    const g = (this.g = new T.Group());
    g.position.set(...p);
    g.rotation.y = turn;
    g.updateMatrixWorld(true);
    w.scene.add(g);
    this.half = half;
    this.u = {
      ...w.stuff.u,
      ...uL,
      uInv: { value: g.matrixWorld.clone().invert() },
      uHalf: { value: V(...half) },
      uCa: { value: V(...a) },
      uCb: { value: V(...b) },
      uGo: { value: go },
      uBlob: { value: Array.from({ length: 10 }, () => new T.Vector4()) },
    };
    const B = new T.BoxGeometry(half[0] * 2, half[1] * 2, half[2] - 0.12);
    B.translate(0, 0, -half[2] / 2 + 0.06);
    const I = B.index.array,
      keep = [];
    for (let i = 0; i < I.length; i += 3)
      if (B.attributes.normal.getZ(I[i]) < 0.5) keep.push(I[i], I[i + 1], I[i + 2]);
    B.setIndex(keep);
    paint(B, '#ffffff');
    this.box = new T.Mesh(
      B,
      new T.ShaderMaterial({ uniforms: this.u, vertexShader: VERT, fragmentShader: WALLS, side: T.BackSide }),
    );
    g.add(this.box);
  }
  mat(o = {}) {
    return new T.ShaderMaterial({
      uniforms: {
        ...this.u,
        uFin: { value: new T.Vector2(o.fin ?? 9, o.fin ?? 9) },
        uTint: { value: new T.Color(o.tint || '#ffffff') },
        uTurn: { value: 0 },
        uOut: { value: 0 },
      },
      vertexShader: VERT,
      fragmentShader: GLOSS,
    });
  }
}

/* Letters blown up like foil balloons: round in every direction, so they hold the whole square */
const bow = (a, b, w) => {
  const r = (b - a) / 2,
    P = [
      [0, b],
      [w - r, b],
    ];
  for (let i = 0; i <= 14; i++) {
    const t = Math.PI / 2 - (i / 14) * Math.PI;
    P.push([w - r + Math.cos(t) * r, (a + b) / 2 + Math.sin(t) * r]);
  }
  P.push([0, a]);
  return P;
};
const EXTRA = {
    A: [
      0.96,
      [
        [
          [0, 0],
          [0.48, 1],
          [0.96, 0],
        ],
        [
          [0.13, 0.22],
          [0.83, 0.22],
        ],
      ],
    ],
    N: [
      0.82,
      [
        [
          [0, 0],
          [0, 1],
          [0.82, 0],
          [0.82, 1],
        ],
      ],
    ],
    V: [
      0.88,
      [
        [
          [0, 1],
          [0.44, 0],
          [0.88, 1],
        ],
      ],
    ],
    P: [
      0.62,
      [
        [
          [0, 0],
          [0, 1],
        ],
        bow(0.4, 1, 0.62),
      ],
    ],
    R: [
      0.66,
      [
        [
          [0, 0],
          [0, 1],
        ],
        bow(0.42, 1, 0.62),
        [
          [0.3, 0.42],
          [0.68, 0],
        ],
      ],
    ],
  },
  FAT = 0.19,
  GAP = 0.4,
  shapes = new Map();
const glyph = (c) => EXTRA[c] || GLYPH[c];
function puffed(c, sq) {
  const key = c + sq;
  if (shapes.has(key)) return shapes.get(key);
  const [wide, st] = glyph(c),
    S = st.map((s) =>
      s.slice(1).map((p, i) => [s[i][0] * sq, s[i][1], (p[0] - s[i][0]) * sq, p[1] - s[i][1]]),
    ),
    W = wide * sq,
    near = (x, y) => {
      let m = null;
      for (const s of S) {
        let d = 1e9;
        for (const [a, b, dx, dy] of s) {
          const px = x - a,
            py = y - b,
            t = clamp((px * dx + py * dy) / (dx * dx + dy * dy || 1e-9)),
            e = (px - dx * t) ** 2 + (py - dy * t) ** 2;
          if (e < d) d = e;
        }
        d = Math.sqrt(d);
        m = m === null ? d : smin(m, d, 0.1);
      }
      return m;
    };
  const Z = FAT * 1.12,
    f = (x, y, z) => {
      const d = Math.max(0, near(x + W / 2, y + 0.5)) / FAT,
        k = Math.abs(z) / Z;
      return ((d ** 2.5 + k ** 2.5) ** 0.4 - 1) * FAT;
    },
    g = paint(
      blob(
        f,
        [-W / 2 - FAT - 0.05, -0.5 - FAT - 0.05, -Z - 0.05],
        [W / 2 + FAT + 0.05, 0.5 + FAT + 0.05, Z + 0.05],
        0.031,
      ),
      '#ffffff',
    );
  shapes.set(key, g);
  return g;
}
const TINTS = [
    '#ffbf1f',
    '#18cfd6',
    '#ff3d8f',
    '#3f6bff',
    '#ff7a1f',
    '#a04dff',
    '#18cfd6',
    '#ffbf1f',
    '#ff3d8f',
    '#3f6bff',
  ],
  v = V();
export class Name {
  constructor(w, uL, lines, { X, lo, hi, deep }) {
    this.w = w;
    const hy = (hi - lo) / 2;
    this.r = rng(4);
    this.room = new Room(w, uL, {
      at: [0, (hi + lo) / 2, Z0],
      half: [X, hy, deep],
      a: [1.25, 0.34, 0.3],
      b: [0.36, 0.03, 0.2],
    });
    const sq = w.narrow ? 0.82 : 1,
      unit = (s) =>
        [...s].reduce((a, c) => a + glyph(c)[0] * sq, 0) +
        (s.length - 1) * (GAP + (w.narrow ? -0.03 : 0)) +
        FAT * 2,
      room = X * 2 - 1.5,
      tallest = hy * 2 - 1,
      H = lines.map((s) => Math.min(room / unit(s), tallest * 0.7)),
      fat = 1 + FAT * 2 + 0.02,
      all = H.reduce((a, h) => a + h, 0) * fat,
      k = Math.min(1, tallest / all);
    this.list = [];
    let top = (all * k) / 2;
    lines.forEach((s, j) => {
      const h = H[j] * k;
      let x = -unit(s) / 2 + FAT;
      const y = top - (h * fat) / 2;
      top -= h * fat;
      for (const c of s) {
        const W = glyph(c)[0] * sq,
          m = new T.Mesh(puffed(c, sq), this.room.mat({ fin: 2, tint: TINTS[this.list.length % 10] }));
        m.scale.setScalar(h);
        const o = {
          m,
          c,
          h,
          home: V((x + W / 2) * h, y, j ? 0.1 : -1.9),
          p: V(),
          v: V(),
          rot: V(),
          spin: V(),
          mode: 0,
          t: 0,
          i: this.list.length,
        };
        o.p.copy(o.home);
        m.position.copy(o.p);
        this.room.g.add(m);
        this.list.push(o);
        x += W + GAP + (w.narrow ? -0.03 : 0);
      }
    });
    this.kind = 2;
    this.next = 9;
    this.wave = -1;
  }
  pick(ray) {
    let best = null,
      far = 1e9;
    for (const o of this.list) {
      const c = this.room.g.localToWorld(v.copy(o.p)),
        d = ray.distanceSqToPoint(c),
        k = c.distanceTo(ray.origin);
      if (d < (o.h * 0.52) ** 2 && k < far) {
        far = k;
        best = o;
      }
    }
    return best;
  }
  knock(o) {
    if (o.mode) return;
    o.mode = 1;
    o.t = 0;
    o.v.set((this.r() - 0.5) * 6, 4.5, 6 + this.r() * 3);
    o.spin.set((this.r() - 0.5) * 2.4 - 1, (this.r() - 0.5) * 2, (this.r() - 0.5) * 1.8);
  }
  update(dt) {
    const { w } = this,
      t = w.t,
      m = w.mouse,
      base = -this.room.g.position.y,
      C = this.room.u.uBlob.value;
    if (t > this.next && this.wave < 0) {
      this.wave = 0;
      this.to = (this.kind + 1) % 4;
    }
    if (this.wave >= 0) {
      this.wave += dt;
      if (this.wave > this.list.length * 0.13 + 1.3) {
        this.kind = this.to;
        this.wave = -1;
        this.next = t + 8;
      }
    }
    for (const o of this.list) {
      const floor = base + o.h * 0.5,
        U = o.m.material.uniforms,
        k = this.wave < 0 ? 0 : clamp((this.wave - o.i * 0.13) / 1.2);
      U.uFin.value.set(this.kind, this.to ?? this.kind);
      U.uTurn.value = k;
      if (k >= 1) U.uFin.value.set(this.to, this.to);
      if (!o.mode) {
        const s = Math.sin(t * 0.8 + o.i * 0.9),
          px = (m.on ? m.px : 0) * 20 - o.home.x;
        o.p.set(
          o.home.x,
          o.home.y + 0.16 * Math.sin(t * 0.7 + o.i * 1.7),
          o.home.z + s * 0.7 + 2.2 * Math.exp(-(px * px) / 40) * (m.on ? 1 : 0),
        );
        const e = Math.min(1, dt * 4 || 1);
        o.rot.x += (0.05 * Math.sin(t * 0.6 + o.i) - o.rot.x) * e;
        o.rot.y += (0.16 * Math.sin(t * 0.5 + o.i * 0.7) + clamp(px * 0.012, -0.25, 0.25) - o.rot.y) * e;
        o.rot.z += (0.045 * Math.sin(t * 0.77 + o.i * 2.1) - o.rot.z) * e;
      } else if (o.mode === 1) {
        o.t += dt;
        o.v.y -= 16 * dt;
        o.p.addScaledVector(o.v, dt);
        o.rot.addScaledVector(o.spin, dt);
        if (o.p.y < floor && o.v.y < 0) {
          o.p.y = floor;
          if (o.v.y < -3) {
            w.shake = Math.min(0.35, -o.v.y * 0.018);
            w.noise?.bounce(-o.v.y);
            w.bump?.(o.p.x, o.p.z + Z0);
          }
          o.v.y *= -0.52;
          o.v.x *= 0.7;
          o.v.z *= 0.62;
          o.spin.multiplyScalar(0.6);
        }
        if (o.t > 7) {
          o.mode = 2;
          o.t = 0;
          o.from = o.p.clone();
          o.r0 = o.rot.clone();
        }
      } else {
        o.t += dt;
        const e = smooth(0, 2.8, o.t);
        o.p.lerpVectors(o.from, o.home, e);
        o.p.y += Math.sin(e * Math.PI) * 5;
        o.p.z += Math.sin(e * Math.PI) * 7;
        o.rot.copy(o.r0).multiplyScalar(1 - e);
        if (o.t > 2.8) o.mode = 0;
      }
      o.m.position.copy(o.p);
      o.m.rotation.set(o.rot.x, o.rot.y, o.rot.z);
      C[o.i]?.set(o.p.x, o.p.y, o.p.z, o.p.z < 4 ? o.h * 0.5 : 0);
    }
    const falling = this.list.some((o) => o.mode && o.p.z > 0.8);
    if (falling !== this.was) {
      this.was = falling;
      document.querySelector('.zip')?.classList.toggle('under', falling);
    }
    this.out = this.list
      .filter((o) => o.mode === 1 && o.p.y < base + o.h * 0.5 + 3)
      .map((o) => [o.p.x, o.p.z + Z0, 6]);
  }
}

/* The studio's display: a bomb, with Botch and Fetch looking out */
export class Studio {
  constructor(w, uL) {
    this.w = w;
    const S = w.studio,
      hx = S.w / 2,
      hy = (S.hi - S.lo) / 2,
      R = (this.room = new Room(w, uL, {
        at: [WALL - 5, (S.lo + S.hi) / 2, S.z],
        turn: -Math.PI / 2,
        half: [hx, hy, 5],
        a: [1.3, 0.32, 0.06],
        b: [0.62, 0.06, 0.012],
      })),
      q = bomb({ fine: 1.6 }),
      r = (this.rad = Math.min(hx * 0.36, hy * 0.36)),
      mat = R.mat(),
      p = paint;
    this.bomb = new T.Group();
    this.bomb.add(
      new T.Mesh(
        join([
          p(q.body, '#0f1013', 0.14),
          p(q.cap, '#3b3e47', 0.3),
          p(q.fuse, '#c9b48a', 0.8),
          p(q.crack, BRAND.ivory, 0.4, 0, 0.25),
        ]),
        mat,
      ),
    );
    const s = q.star.clone();
    s.translate(-q.end.x, -q.end.y, 0);
    this.star = new T.Mesh(s, new T.MeshBasicMaterial({ color: new T.Color(4.6, 4.1, 2.8) }));
    this.star.position.copy((this.end = q.end));
    this.bomb.add(this.star);
    this.bomb.scale.setScalar(r);
    this.home = V(hx * 0.44, -hy + r * 1.02, -0.9);
    this.bomb.position.copy(this.home);
    R.g.add(this.bomb);
    const k = (this.k = Math.min(hy * 0.92, hx * 0.98));
    this.crew = [robot({ mat, mug: false }).pose('wave'), fetch({ mat }).pose('sit')];
    const [bot, dog] = this.crew;
    this.pal = bot.group;
    this.pal.scale.setScalar(k * 0.48);
    dog.group.scale.setScalar(k * 0.4);
    dog.group.position.set(-hx * 0.019, -hy, 0.72);
    dog.group.rotation.y = 0.34;
    R.g.add(dog.group);
    this.palAt = V(-hx * 0.42, -hy, -0.4);
    this.pal.position.copy(this.palAt);
    R.g.add(this.pal);
    R.u.uBlob.value[0].set(this.home.x, this.home.y, this.home.z, r);
    R.u.uBlob.value[1].set(this.palAt.x, -hy + k * 0.4, -0.4, k * 0.42);
    {
      const z = (this.size = (hx * 2) / 5.7),
        B = box(z, z, z, z * 0.09, 4),
        face = (c, back) =>
          drawn(256, 256, (x, W) => {
            x.fillStyle = back;
            x.fillRect(0, 0, W, W);
            x.fillStyle = '#122a63';
            x.textAlign = 'center';
            x.textBaseline = 'alphabetic';
            x.font = font(200, 900);
            const m = x.measureText(c);
            x.fillText(c, W / 2, (W + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
          });
      const few = Math.min(1, 5 / Math.max(1, tiles.length)); // five blocks at full size, or more of them smaller
      this.tiles = tiles.map(({ letter: c, i, late }) => {
        const col = late ? '#ffc71f' : '#f7f0df',
          o = new T.Mesh(paint(B.clone(), col, 0.16), mat),
          t = face(c, col);
        t.colorSpace = T.SRGBColorSpace;
        const F = new T.Mesh(new T.PlaneGeometry(z * 0.8, z * 0.8), new T.MeshBasicMaterial({ map: t }));
        F.position.z = z / 2 + 0.012;
        o.add(F);
        o.scale.setScalar(few);
        o.userData = {
          at: V((i - (tiles.length - 1) / 2) * z * 1.09 * few, -hy + (z / 2) * few, -0.6 - (i % 2) * 0.15),
          v: 0,
          late,
        };
        o.visible = false;
        R.g.add(o);
        return o;
      });
    }
    this.up = 0;
    this.sp = new Sparks(w, 1400, { stretch: 0.05, gravity: -9, drag: 0.8 });
    this.sp.mesh.userData.noMirror = true;
    w.scene.add(this.sp.mesh);
    this.t = -1;
    this.hop = 0;
    this.r = rng(9);
    this.c = V();
    this.go = 1;
  }
  out(x, y, z) {
    return this.room.g.localToWorld(this.c.set(x, y, z));
  }
  choose(app) {
    if (this.t >= 0 || this.w.wave) this.w.calm?.();
    this.t = -1;
    this.up = 0;
    this.go = 1;
    this.hop = 0;
    for (const tile of this.tiles) tile.visible = false;
    this.other = !!app && !spelling(app).before;
    this.bomb.visible = !this.other;
    const hx = this.w.studio.w / 2;
    this.crew[1].group.position.x = hx * (this.other && !this.w.narrow ? 0.3 : -0.019);
    this.bomb.position.copy(this.home);
    const U = this.room.u;
    U.uBlob.value[0].w = this.rad;
    U.uGo.value = 1;
    if (this.other) this.sign ??= new Neon(this);
    this.sign?.put(this.other ? app : null);
    if (this.other) {
      const { x, y, z } = this.sign.root.position;
      U.uBlob.value[0].set(x, y, z, this.sign.root.scale.x);
      U.uCa.value.fromArray(this.sign.high.toArray());
      U.uCb.value.fromArray(this.sign.low.toArray());
    } else {
      U.uBlob.value[0].set(this.home.x, this.home.y, this.home.z, this.rad);
      U.uCa.value.set(1.3, 0.32, 0.06);
      U.uCb.value.set(0.62, 0.06, 0.012);
    }
  }
  light() {
    if (this.other) {
      this.sign.pulse();
      this.hop = 1.24;
      this.w.noise?.hop();
      if (!this.w.still) this.w.blast?.(this.out(this.home.x, this.home.y, 0.5).clone());
      return true;
    }
    // Set the finished row directly when motion is reduced.
    if (this.w.still) {
      const raised = this.t < 0;
      this.up = raised ? this.size : 0;
      this.bomb.visible = !raised;
      this.t = raised ? 13 : -1;
      this.done = true;
      this.room.u.uBlob.value[0].w = raised ? 0 : this.rad;
      for (const o of this.tiles) {
        o.visible = raised;
        o.position.copy(o.userData.at);
        o.userData.v = 0;
        o.rotation.set(0, 0, 0);
      }
      return true;
    }
    if (this.t >= 0) return false;
    this.t = 0;
    this.done = false;
    this.w.noise?.fuse();
    return true;
  }
  update(dt) {
    const { w, r } = this,
      R = this.rad,
      U = this.room.u;
    this.hop = Math.max(0, this.hop - dt);
    this.star.rotation.z += dt * 0.8;
    if (this.other) this.sign.tick(dt, w.still);
    const T5 = this.t < 0 ? -9 : this.t - 2.4,
      high = T5 > 3.6 ? this.size : 0;
    this.up += (high - this.up) * Math.min(1, dt * 5);
    for (const [i, o] of this.tiles.entries()) {
      const q = o.userData,
        b = T5 - 3.5 - (q.late ? 1.1 + (i - before.length) * 0.5 : i * 0.14);
      if (b < 0) {
        o.visible = false;
        continue;
      }
      if (!o.visible) {
        o.visible = true;
        o.position.copy(q.at).y += this.size * 4.2;
        q.v = 0;
        o.rotation.set(0.3, 0.5 - i * 0.2, 0.2);
      }
      q.v -= 34 * dt;
      o.position.y += q.v * dt;
      if (o.position.y < q.at.y) {
        o.position.y = q.at.y;
        if (q.v < -3) {
          w.noise?.bounce(-q.v * 0.6);
          w.shake = Math.max(w.shake, 0.12);
          if (q.late) this.hop = Math.max(this.hop, 1.2);
        }
        q.v *= -0.3;
      }
      const e = Math.min(1, dt * 7);
      o.rotation.x -= o.rotation.x * e;
      o.rotation.y -= o.rotation.y * e;
      o.rotation.z -= o.rotation.z * e;
    }
    this.pal.position.x = this.palAt.x * (1 - (this.up / this.size) * 0.75);
    this.pal.position.y =
      this.palAt.y + this.up + Math.abs(Math.sin(this.hop * 7)) * R * 0.5 * Math.min(1, this.hop);
    this.crew[0].pose(this.hop > 0 ? 'cheer' : 'wave');
    for (const c of this.crew) c.tick(dt);
    const lean = 0.04 + 0.03 * Math.sin(w.t * 0.8);
    this.pal.rotation.set(
      lean,
      (w.narrow ? 0.12 : 0.55) + 0.24 * Math.sin(w.t * 0.37) + (w.mouse.on ? w.mouse.px * 0.3 : 0),
      Math.sin(w.t * 1.4) * 0.035,
    );
    let burn = 0;
    if (this.t >= 0) {
      const was = this.t;
      if (!w.still) this.t += dt;
      const t = this.t,
        b = t - 2.4;
      if (b < 0) {
        const k = t / 2.4;
        burn = k;
        this.bomb.position.x = this.home.x + Math.sin(t * 46) * 0.06 * k;
      } else {
        if (!this.done) {
          this.done = true;
          this.bomb.visible = false;
          U.uBlob.value[0].w = 0;
          w.shake = 0.7;
          w.noise?.bang();
          const c = this.out(this.home.x, this.home.y, 0.5).clone();
          for (let i = 0; i < 700; i++) {
            const f = r() < 0.5,
              s = 6 + r() * 26;
            this.sp.add(
              c.x,
              c.y,
              c.z,
              -s * (0.35 + r() * 0.65),
              (r() - 0.3) * s * 0.8,
              (r() - 0.5) * s * 1.3,
              1 + r() * 1.8,
              f ? 0.16 : 0.08,
              f ? 8 : 6,
              f ? 2.4 : 4,
              f ? 0.5 : 1.8,
            );
          }
          w.blast?.(c);
          this.hop = 0;
        }
        this.go = b < 0.12 ? 5 : b < 2.4 ? 0.03 : b < 3.2 ? (r() < 0.5 ? 0.1 : 0.8) : 1;
        if (was - 2.4 < 3.4 && b >= 3.4) {
          this.hop = 3;
          w.noise?.back();
        }
        if (b > 15 || (b > 9 && Math.abs(w.u - 1) > 0.8)) {
          this.t = -1;
          this.bomb.visible = true;
          this.bomb.position.copy(this.home);
          U.uBlob.value[0].w = R;
          this.star.position.copy(this.end);
          w.calm?.();
        }
      }
    }
    if (this.bomb.visible) {
      this.star.position.set(this.end.x - 0.35 * burn, this.end.y - 0.42 * burn, 0);
      const e = this.out(
        this.bomb.position.x + this.star.position.x * R,
        this.home.y + this.star.position.y * R,
        this.home.z,
      );
      const n = burn ? 6 : r() < dt * 22 ? 1 : 0;
      for (let i = 0; i < n; i++)
        this.sp.add(e.x, e.y, e.z, -(r() * 5 + 0.6), r() * 5 - 1, (r() - 0.5) * 7, 0.7, 0.055, 6, 4, 1.6);
      const f = burn ? 1.4 + r() : 0.5 + 0.12 * Math.sin(w.t * 9);
      this.star.material.color.setRGB(4.6 * f + 1, 4.1 * f + 0.8, 2.8 * f + 0.4);
    }
    U.uGo.value += (this.go - U.uGo.value) * Math.min(1, dt * 24);
    if (w.gain) w.gain[1] = Math.min(3, U.uGo.value);
  }
}

/* The ball, and the paper that falls when it lands */
const height = (w) => w.roof + (w.narrow ? (w.H < 740 ? 7.04 : 12) : 10);
export class Drop {
  constructor(w, uL) {
    this.w = w;
    const u = (this.u = { ...w.stuff.u, ...uL, uHue: { value: 0 }, uUp: { value: 1 } }),
      r = (this.rad = w.narrow ? 2.2 : 2.7),
      G = new T.IcosahedronGeometry(r, 5),
      n = G.attributes.position.count,
      id = new Float32Array(n);
    for (let i = 0; i < n; i++) id[i] = Math.floor(i / 3);
    G.setAttribute('aI', new T.BufferAttribute(id, 1));
    this.top = height(w);
    this.low = w.roof + 3.6;
    this.y = this.top;
    const z = (this.z = Z0 - 5);
    this.m = new T.Mesh(
      G,
      new T.ShaderMaterial({
        uniforms: u,
        vertexShader:
          'attribute float aI;varying vec3 vP,vN,vL;flat varying float vI;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vL=normalize(position);vN=normalize(mat3(modelMatrix)*normal);vI=aI;gl_Position=projectionMatrix*viewMatrix*p;}',
        fragmentShader:
          LIGHT +
          `varying vec3 vP,vN,vL;flat varying float vI;uniform float uHue,uUp;void main(){vec3 V=normalize(cameraPosition-vP),N=normalize(cross(dFdx(vP),dFdy(vP)));if(dot(N,V)<0.)N=-N;N=normalize(N+(h23(vec2(vI,3.))-.5)*.35);float r=h11(vI*.37),a=atan(vL.z,vL.x),t=uTime;float p=.5+.5*sin(vL.y*7.+a*2.-t*1.6),q=.5+.5*sin(a*5.+t*1.1+vL.y*9.);vec3 k=.55+.45*cos(6.283*(uHue+.12*p+.3*q+vec3(0.,.36,.68)));float tw=pow(.5+.5*sin(t*(1.5+r*3.)+r*60.),6.);vec3 c=k*k*(.35+1.7*p*q)+vec3(1.5)*tw*step(.6,r);c+=around(vP,reflect(-V,N),.05)*(.35+.65*pow(1.-max(dot(N,V),0.),4.));gl_FragColor=vec4(c,1.);}`,
      }),
    );
    this.m.position.set(0, this.y, z);
    w.scene.add(this.m);
    const P = new T.Mesh(
      new T.CylinderGeometry(0.16, 0.26, this.top - w.roof + r + 1, 10),
      new T.MeshBasicMaterial({ color: new T.Color(0.5, 0.48, 0.5) }),
    );
    this.pole = P;
    this.mast = this.top - w.roof + r + 1;
    P.position.set(0, (this.top + w.roof + r + 1) / 2, z);
    w.scene.add(P);
    const C = w.phone ? 1100 : 2600,
      g = new T.InstancedBufferGeometry(),
      q = new Float32Array(C * 4),
      h = new Float32Array(C * 4),
      rr = rng(21);
    g.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3),
    );
    g.setIndex([0, 1, 2, 0, 2, 3]);
    for (let i = 0; i < C; i++) {
      q.set([(rr() - 0.5) * 62, rr() * 42, -84 + rr() * 108, rr()], i * 4);
      const c = new T.Color(TINTS[Math.floor(rr() * 10)]);
      h.set([c.r, c.g, c.b, 0.09 + rr() * 0.13], i * 4);
    }
    g.setAttribute('aP', new T.InstancedBufferAttribute(q, 4));
    g.setAttribute('aK', new T.InstancedBufferAttribute(h, 4));
    g.instanceCount = C;
    this.cu = { uT: { value: -1 }, uTime: w.time, uTop: { value: w.roof + 1 } };
    this.paper = new T.Mesh(
      g,
      new T.ShaderMaterial({
        uniforms: this.cu,
        side: T.DoubleSide,
        vertexShader:
          'attribute vec4 aP,aK;uniform float uT,uTime,uTop;varying vec3 vC;void main(){float r=aP.w,t=max(0.,uT-r*2.2),fall=t*(1.7+1.5*fract(r*17.))+aP.y*.0;vec3 p=vec3(aP.x+sin(t*1.3+r*40.)*1.2,uTop+aP.y*.62-fall,aP.z+cos(t*1.1+r*70.)*1.2);p.y=max(p.y,.17);float still=step(p.y,.175),a=t*(3.+r*5.)*(1.-still)+r*6.,b=t*(2.+fract(r*9.)*5.)*(1.-still)+1.57*still;vec3 X=vec3(cos(a),sin(a)*.6*(1.-still),sin(a)),Y=normalize(vec3(sin(b)*.4,cos(b),sin(b)));p+=(X*position.x*.6+Y*position.y)*aK.w*step(0.001,t);vC=aK.rgb*(.35+.9*abs(sin(a)*cos(b))+.25);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
        fragmentShader: 'varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);}',
      }),
    );
    this.paper.frustumCulled = false;
    this.paper.visible = false;
    this.paper.userData.noMirror = true;
    w.scene.add(this.paper);
    this.t = -1;
  }
  start() {
    if (this.t >= 0) return false;
    this.t = this.w.still ? 10 : 0;
    this.last = 11;
    return true;
  }
  update(dt) {
    const { w } = this;
    const top = height(w);
    if (top !== this.top) {
      this.y = mix(this.low, top, clamp((this.y - this.low) / (this.top - this.low)));
      this.top = top;
      this.pole.scale.y = (top - w.roof + this.rad + 1) / this.mast;
      this.pole.position.y = (top + w.roof + this.rad + 1) / 2;
    }
    this.u.uHue.value = (this.u.uHue.value + dt * 0.035) % 1;
    this.m.rotation.y += dt * 0.25;
    if (this.cu.uT.value >= 0) {
      this.cu.uT.value += dt;
      if (this.cu.uT.value > 46) {
        this.cu.uT.value = -1;
        this.paper.visible = false;
      }
    }
    if (this.t >= 0) {
      this.t += dt;
      const n = Math.ceil(10 - this.t);
      if (n !== this.last && n >= 0) {
        this.last = n;
        if (n > 0) {
          w.count?.(n);
          w.noise?.beep(n);
        } else {
          const d = new Date(),
            y = d.getFullYear() + (d.getMonth() > 5 ? 1 : 0);
          w.count?.(y, true);
          w.noise?.cheer();
          this.cu.uT.value = w.still ? 5 : 0;
          this.paper.visible = true;
          w.shake = 0.3;
        }
      }
      this.y = mix(this.top, this.low, smooth(0, 1, clamp(this.t / 10)));
      if (w.still) this.t = -1;
      if (this.t > 24) {
        this.t = -2;
        w.calm?.();
      }
    } else if (this.t < -1) {
      this.y += dt * 2;
      if (this.y >= this.top) {
        this.y = this.top;
        this.t = -1;
      }
    }
    this.m.position.y = this.y;
  }
}
// the little lit screens in people's hands
export function phones(w, n) {
  const m = new Many(
    box(0.075, 0.15, 0.012, 0.006, 1),
    new T.MeshBasicMaterial({ color: new T.Color(1.5, 1.9, 2.6) }),
    n,
    { shadow: false },
  );
  return m;
}
