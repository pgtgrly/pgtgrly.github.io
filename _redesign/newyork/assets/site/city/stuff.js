/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the city is made of: one long list of faces, one material that knows every surface, a box of lamplight, and wet ground.
import * as T from '../kit/three.min.js';
import { GLSL } from '../kit/look.js';

export const K = {
  plain: 0,
  brick: 1,
  stone: 2,
  wall: 3,
  pane: 4,
  shop: 5,
  lamp: 6,
  metal: 7,
  sign: 8,
  car: 9,
  curtain: 10,
  tile: 11,
  led: 12,
  wood: 13,
  news: 14,
  train: 15,
  road: 20,
  walk: 21,
  cobble: 22,
  floor: 23,
};

const seen = new Map(),
  rgb = (c) => {
    if (Array.isArray(c)) return c;
    let v = seen.get(c);
    if (!v) {
      const n = parseInt(c.slice(1), 16);
      seen.set(c, (v = [n >> 16, (n >> 8) & 255, n & 255]));
    }
    return v;
  };
/* A bag of faces. "to" sets a place and a turn, and everything after it is measured from there: x to the right, y up, z towards you. */
export class Bag {
  constructor(n = 1 << 14) {
    this.n = 0;
    this.m = 0;
    this.size(n);
    this.I = new Uint32Array(n * 2);
    this.to(0, 0, 0);
    this.rand = Math.random;
  }
  size(n) {
    const g = (A, k, o) => {
      const a = new A(n * k);
      if (o) a.set(o);
      return a;
    };
    this.cap = n;
    this.P = g(Float32Array, 3, this.P);
    this.N = g(Int8Array, 4, this.N);
    this.C = g(Uint8Array, 4, this.C);
    this.U = g(Float32Array, 2, this.U);
    this.E = g(Uint8Array, 4, this.E);
  }
  to(x, y, z, turn = 0) {
    this.x = x;
    this.y = y;
    this.z = z;
    this.c = Math.round(Math.cos(turn) * 1e6) / 1e6;
    this.s = Math.round(Math.sin(turn) * 1e6) / 1e6;
    return this;
  }
  out(x, y, z) {
    return [this.x + x * this.c + z * this.s, this.y + y, this.z - x * this.s + z * this.c];
  }
  face(p, n, col, kind, uv, seed = 0, a = 0, b = 0, ao = 255) {
    // four corners, anticlockwise from the bottom left
    if (this.n + 4 > this.cap) this.size(this.cap * 2);
    if (this.m + 6 > this.I.length) {
      const I = new Uint32Array(this.I.length * 2);
      I.set(this.I);
      this.I = I;
    }
    const { c, s } = this,
      q = rgb(col),
      nx = n[0] * c + n[2] * s,
      nz = -n[0] * s + n[2] * c,
      v = this.n,
      U = uv || [0, 0, 1, 1],
      aoT = Array.isArray(ao) ? ao : [ao, ao, ao, ao];
    for (let i = 0; i < 4; i++) {
      const j = v + i,
        r = p[i];
      this.P[j * 3] = this.x + r[0] * c + r[2] * s;
      this.P[j * 3 + 1] = this.y + r[1];
      this.P[j * 3 + 2] = this.z - r[0] * s + r[2] * c;
      this.N[j * 4] = nx * 127;
      this.N[j * 4 + 1] = n[1] * 127;
      this.N[j * 4 + 2] = nz * 127;
      this.C[j * 4] = q[0];
      this.C[j * 4 + 1] = q[1];
      this.C[j * 4 + 2] = q[2];
      this.C[j * 4 + 3] = kind;
      this.U[j * 2] = i === 0 || i === 3 ? U[0] : U[2];
      this.U[j * 2 + 1] = i < 2 ? U[1] : U[3];
      this.E[j * 4] = seed;
      this.E[j * 4 + 1] = a;
      this.E[j * 4 + 2] = b;
      this.E[j * 4 + 3] = aoT[i];
    }
    const I = this.I,
      m = this.m;
    I[m] = v;
    I[m + 1] = v + 1;
    I[m + 2] = v + 2;
    I[m + 3] = v;
    I[m + 4] = v + 2;
    I[m + 5] = v + 3;
    this.n += 4;
    this.m += 6;
    return this;
  }
  // a flat piece facing you, from x0,y0 to x1,y1, standing at z
  wall(x0, y0, x1, y1, z, col, kind = 0, o = {}) {
    return x1 - x0 < 1e-4 || y1 - y0 < 1e-4
      ? this
      : this.face(
          [
            [x0, y0, z],
            [x1, y0, z],
            [x1, y1, z],
            [x0, y1, z],
          ],
          [0, 0, 1],
          col,
          kind,
          o.uv,
          o.seed,
          o.a,
          o.b,
          o.ao,
        );
  }
  // a block: x and z are its middle, y its underside. "no" leaves faces out: f b l r t u
  box(x, y, z, w, h, d, col, kind = 0, o = {}) {
    const a = x - w / 2,
      b = x + w / 2,
      e = z - d / 2,
      f = z + d / 2,
      t = y + h,
      no = o.no || '',
      q = (p, n) => this.face(p, n, col, kind, o.uv, o.seed, o.a, o.b, o.ao);
    if (!no.includes('f'))
      q(
        [
          [a, y, f],
          [b, y, f],
          [b, t, f],
          [a, t, f],
        ],
        [0, 0, 1],
      );
    if (!no.includes('b'))
      q(
        [
          [b, y, e],
          [a, y, e],
          [a, t, e],
          [b, t, e],
        ],
        [0, 0, -1],
      );
    if (!no.includes('r'))
      q(
        [
          [b, y, f],
          [b, y, e],
          [b, t, e],
          [b, t, f],
        ],
        [1, 0, 0],
      );
    if (!no.includes('l'))
      q(
        [
          [a, y, e],
          [a, y, f],
          [a, t, f],
          [a, t, e],
        ],
        [-1, 0, 0],
      );
    if (!no.includes('t'))
      q(
        [
          [a, t, f],
          [b, t, f],
          [b, t, e],
          [a, t, e],
        ],
        [0, 1, 0],
      );
    if (!no.includes('u'))
      q(
        [
          [a, y, e],
          [b, y, e],
          [b, y, f],
          [a, y, f],
        ],
        [0, -1, 0],
      );
    return this;
  }
  // a square bar from one point to another
  bar(p, q, r, col, kind = 7, o = {}) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
      l = Math.hypot(...d) || 1,
      z = d.map((v) => v / l),
      u = Math.abs(z[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0],
      x = [u[1] * z[2] - u[2] * z[1], u[2] * z[0] - u[0] * z[2], u[0] * z[1] - u[1] * z[0]],
      lx = Math.hypot(...x),
      X = x.map((v) => v / lx),
      Y = [z[1] * X[2] - z[2] * X[1], z[2] * X[0] - z[0] * X[2], z[0] * X[1] - z[1] * X[0]];
    const at = (o, a, b) => [
        o[0] + (X[0] * a + Y[0] * b) * r,
        o[1] + (X[1] * a + Y[1] * b) * r,
        o[2] + (X[2] * a + Y[2] * b) * r,
      ],
      c = [
        [1, -1],
        [1, 1],
        [-1, 1],
        [-1, -1],
      ];
    for (let i = 0; i < 4; i++) {
      const [a, b] = c[i],
        [e, f] = c[(i + 1) % 4],
        n = i === 0 ? X : i === 1 ? Y : i === 2 ? X.map((v) => -v) : Y.map((v) => -v);
      this.face(
        [at(p, a, b), at(p, e, f), at(q, e, f), at(q, a, b)].reverse(),
        n,
        col,
        kind,
        o.uv,
        o.seed,
        o.a,
        o.b,
        o.ao,
      );
    }
    return this;
  }
  // a round post, cone or drum standing at x,z
  drum(x, y, z, r0, r1, h, col, kind = 0, n = 12, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.2832,
        b = ((i + 1) / n) * 6.2832,
        m = (a + b) / 2,
        k = (r0 - r1) / h,
        l = Math.hypot(1, k);
      this.face(
        [
          [x + Math.sin(a) * r0, y, z + Math.cos(a) * r0],
          [x + Math.sin(b) * r0, y, z + Math.cos(b) * r0],
          [x + Math.sin(b) * r1, y + h, z + Math.cos(b) * r1],
          [x + Math.sin(a) * r1, y + h, z + Math.cos(a) * r1],
        ],
        [Math.sin(m) / l, k / l, Math.cos(m) / l],
        col,
        kind,
        o.uv,
        o.seed,
        o.a,
        o.b,
        o.ao,
      );
      if (r1 > 0.01 && !o.open)
        this.face(
          [
            [x, y + h, z],
            [x + Math.sin(a) * r1, y + h, z + Math.cos(a) * r1],
            [x + Math.sin(b) * r1, y + h, z + Math.cos(b) * r1],
            [x, y + h, z],
          ],
          [0, 1, 0],
          col,
          kind,
          o.uv,
          o.seed,
          o.a,
          o.b,
          o.ao,
        );
    }
    return this;
  }
  orb(x, y, z, r, col, kind = 6, n = 10, o = {}) {
    const m = Math.ceil(n * 0.6),
      p = (i, j) => {
        const a = (i / n) * 6.2832,
          b = (j / m - 0.5) * Math.PI;
        return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)];
      },
      sq = o.flat || 1;
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const c = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)],
          k = p(i + 0.5, j + 0.5);
        this.face(
          c.map((v) => [x + v[0] * r, y + v[1] * r * sq, z + v[2] * r]),
          k,
          col,
          kind,
          o.uv,
          o.seed,
          o.a,
          o.b,
          o.ao,
        );
      }
    return this;
  }
  // any other shape, painted one colour
  shape(g, col, kind = 0, o = {}) {
    const p = g.attributes.position,
      n = g.attributes.normal,
      idx = g.index?.array,
      k = idx ? idx.length : p.count,
      q = rgb(col);
    while (this.n + p.count > this.cap) this.size(this.cap * 2);
    while (this.m + k > this.I.length) {
      const I = new Uint32Array(this.I.length * 2);
      I.set(this.I);
      this.I = I;
    }
    const v = this.n,
      { c, s } = this;
    for (let i = 0; i < p.count; i++) {
      const j = v + i,
        x = p.getX(i),
        z = p.getZ(i),
        nx = n.getX(i),
        nz = n.getZ(i);
      this.P[j * 3] = this.x + x * c + z * s;
      this.P[j * 3 + 1] = this.y + p.getY(i);
      this.P[j * 3 + 2] = this.z - x * s + z * c;
      this.N[j * 4] = (nx * c + nz * s) * 127;
      this.N[j * 4 + 1] = n.getY(i) * 127;
      this.N[j * 4 + 2] = (-nx * s + nz * c) * 127;
      const w = o.by ? rgb(o.by(x, p.getY(i), z, nx, n.getY(i), nz) || col) : q;
      this.C[j * 4] = w[0];
      this.C[j * 4 + 1] = w[1];
      this.C[j * 4 + 2] = w[2];
      this.C[j * 4 + 3] = kind;
      this.U[j * 2] = o.uv?.[0] || 0;
      this.U[j * 2 + 1] = o.uv?.[1] || 0;
      this.E[j * 4] = o.seed || 0;
      this.E[j * 4 + 1] = o.a || 0;
      this.E[j * 4 + 2] = o.b || 0;
      this.E[j * 4 + 3] = o.ao ?? 255;
    }
    for (let i = 0; i < k; i++) this.I[this.m + i] = v + (idx ? idx[i] : i);
    this.n += p.count;
    this.m += k;
    return this;
  }
  done() {
    const g = new T.BufferGeometry(),
      n = this.n,
      a = (k, A, s, norm) => g.setAttribute(k, new T.BufferAttribute(A.slice(0, n * s), s, norm));
    a('position', this.P, 3);
    a('normal', this.N, 4, true);
    a('aC', this.C, 4, true);
    a('aU', this.U, 2);
    a('aE', this.E, 4, true);
    const index = this.I.subarray(0, this.m);
    g.setIndex(new T.BufferAttribute(n <= 65535 ? new Uint16Array(index) : index.slice(), 1));
    g.computeBoundingSphere();
    this.P = this.N = this.C = this.U = this.E = this.I = null;
    return g;
  }
}

/* Lamplight, worked out once for a box of air: how much falls on each spot, and mostly from where. */
const half = (() => {
  const f = new Float32Array(1),
    i = new Int32Array(f.buffer);
  return (v) => {
    f[0] = v;
    const x = i[0],
      e = ((x >> 23) & 255) - 112;
    return e <= 0 ? 0 : e > 30 ? 31743 : (e << 10) | ((x >> 13) & 1023);
  };
})();
export class Lamps {
  constructor(lo, hi, cell = 1.6) {
    this.lo = lo;
    this.cell = cell;
    this.d = hi.map((h, i) => Math.max(2, Math.ceil((h - lo[i]) / cell)));
    const n = this.d[0] * this.d[1] * this.d[2];
    this.L = new Float32Array(n * 3);
    this.D = new Float32Array(n * 3);
    this.count = 0;
  }
  // a lamp at p. c is its colour and strength; size softens it close up; n is the way a sign faces (none: it shines all round)
  add(p, c, size = 0.6, reach = 26, n = null) {
    const { lo, d, cell, L, D } = this,
      r = [0, 1, 2].map((i) => [
        Math.max(0, Math.floor((p[i] - reach - lo[i]) / cell)),
        Math.min(d[i] - 1, Math.ceil((p[i] + reach - lo[i]) / cell)),
      ]),
      R2 = reach * reach,
      s2 = size * size + 0.3;
    this.count++;
    for (let z = r[2][0]; z <= r[2][1]; z++) {
      const dz = p[2] - (lo[2] + (z + 0.5) * cell);
      for (let y = r[1][0]; y <= r[1][1]; y++) {
        const dy = p[1] - (lo[1] + (y + 0.5) * cell),
          b = dz * dz + dy * dy;
        if (b > R2) continue;
        let o = (z * d[1] + y) * d[0] + r[0][0];
        for (let x = r[0][0]; x <= r[0][1]; x++, o++) {
          const dx = p[0] - (lo[0] + (x + 0.5) * cell),
            l2 = b + dx * dx;
          if (l2 > R2) continue;
          let w = (1 / (l2 + s2)) * (1 - l2 / R2) ** 2;
          const l = Math.sqrt(l2) + 0.001;
          if (n) {
            const f = -(dx * n[0] + dy * n[1] + dz * n[2]) / l;
            w *= f > 0 ? f * 1.6 + 0.015 : 0.015;
          }
          const i = o * 3,
            k = w * (c[0] + c[1] + c[2]);
          L[i] += c[0] * w;
          L[i + 1] += c[1] * w;
          L[i + 2] += c[2] * w;
          D[i] += (dx / l) * k;
          D[i + 1] += (dy / l) * k;
          D[i + 2] += (dz / l) * k;
        }
      }
    }
  }
  at(x, y, z) {
    const { lo, d, cell, L } = this,
      i = [x, y, z].map((v, k) => Math.min(d[k] - 1, Math.max(0, Math.floor((v - lo[k]) / cell)))),
      o = ((i[2] * d[1] + i[1]) * d[0] + i[0]) * 3;
    return [L[o], L[o + 1], L[o + 2]];
  }
  done() {
    const n = this.d[0] * this.d[1] * this.d[2],
      A = new Uint16Array(n * 4),
      B = new Uint8Array(n * 4),
      { L, D } = this;
    for (let i = 0; i < n; i++) {
      const a = i * 3,
        b = i * 4,
        s = L[a] + L[a + 1] + L[a + 2] + 1e-6;
      for (let k = 0; k < 3; k++) {
        A[b + k] = half(L[a + k]);
        B[b + k] = Math.max(0, Math.min(255, 127.5 + (127 * D[a + k]) / s));
      }
    }
    const mk = (d, type) => {
      const t = new T.Data3DTexture(d, ...this.d);
      t.format = T.RGBAFormat;
      t.type = type;
      t.minFilter = t.magFilter = T.LinearFilter;
      t.wrapS = t.wrapT = t.wrapR = T.ClampToEdgeWrapping;
      t.unpackAlignment = 4;
      t.needsUpdate = true;
      return t;
    };
    const u = {
      uLA: { value: mk(A, T.HalfFloatType) },
      uLB: { value: mk(B, T.UnsignedByteType) },
      uLo: { value: new T.Vector3(...this.lo) },
      uLs: { value: new T.Vector3(...this.d.map((v) => 1 / (v * this.cell))) },
    };
    this.D = null;
    return u;
  }
}

/* the code every surface shares */
const LIGHT = `precision highp sampler3D;${GLSL.NOISE}
uniform sampler3D uLA,uLB;uniform vec3 uLo,uLs,uZen,uHor,uGlow,uSunD,uSunC;uniform vec4 uDark,uStreet,uDyn[4],uDynC[4];uniform float uEnv,uTime,uLit,uSnow,uWet,uShade,uPower,uSkyIn;uniform sampler2D uAtlas;uniform vec4 uRect[48];uniform float uSwap;uniform vec2 uEye;
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}
// is the power on here? A blackout rolls outwards from uDark.xy, and the light comes back the same way
float power(vec3 P){float d=distance(P.xz,uDark.xy)+3.*h21(floor(P.xz*.12));float off=step(d,uDark.z)*step(uDark.w,d);float edge=step(abs(d-uDark.w),7.)*step(.5,h11(floor(uTime*17.)+floor(d*.3)));return uPower*mix(1.,.012+.7*edge,off);}
vec3 lampA(vec3 P){return textureLod(uLA,(P-uLo)*uLs,0.).rgb*power(P);}
vec3 sky(vec3 d){float s=max(dot(d,uSunD),0.);return mix(uHor,uZen,pow(clamp(d.y,0.,1.),.55))+uGlow*(pow(s,6.)*.5+pow(s,40.)*1.4)*(1.-.5*clamp(d.y,0.,1.));}
// what a shiny thing sees: sky in the gap, the houses over the way with their lit windows, and the glow of nearby signs
vec3 around(vec3 P,vec3 R,float ro){float s=R.x>0.?uStreet.y:uStreet.x,t=(s-P.x)/(abs(R.x)<1e-3?1e-3:R.x);vec3 c=sky(vec3(R.x,abs(R.y),R.z))*uEnv*uSkyIn;if(t>0.&&t<260.){vec3 h=P+R*t;float top=uStreet.z+uStreet.w*h11(floor(h.z/13.)+3.);if(h.y<top){vec2 q=vec2(h.z/2.7,h.y/3.4),f=fract(q);float l=step(1.-uLit*.6,h21(floor(q)+7.))*smoothstep(.5,.5-.12-ro,abs(f.x-.5)+.12)*smoothstep(.5,.5-.12-ro,abs(f.y-.5)+.08);c=mix(vec3(.02,.022,.03)+lampA(h)*.12,vec3(1.3,.85,.45)*(.4+h21(floor(q)+2.))*uPower,l*.8);}}
if(R.y<-.02)c=mix(c,vec3(.02),smoothstep(-.02,-.3,R.y)*.8);vec3 a=lampA(P+R*2.5)*.35+lampA(P+R*7.)*.45;return c+a*(.35+.4*ro);}
// all the light that falls on a spot. al: colour, ro: roughness, f0: shine, ao: how open it is
vec3 lit(vec3 P,vec3 N,vec3 V,vec3 al,float ro,float f0,float ao,vec3 sheen){
  vec3 q=P+N*.45,A=lampA(q);vec4 b=textureLod(uLB,(q-uLo)*uLs,0.);vec3 D=b.xyz*2.-1.;float k=length(D);vec3 L=D/max(k,1e-3);float nl=dot(N,L),d=mix(.42,max(nl,0.)*1.5+.08,clamp(k*1.1,0.,1.));
  float open=mix(.42,1.,smoothstep(0.,48.,P.y));vec3 am=(mix(uHor*.8,uZen,.5+.5*N.y)*.55+uGlow*.22*max(dot(N,uSunD),0.))*uEnv*uSkyIn*open*(.72+.28*N.y);float sh=smoothstep(uShade-3.,uShade+3.,P.y+2.*vn(P.xz*.3));vec3 c=al*(A*d+am)*ao+al*uSunC*max(dot(N,uSunD),0.)*sh;
  float nv=max(dot(N,V),0.),F=f0+(1.-f0)*pow(1.-nv,5.)*(1.-ro*.8);vec3 H=normalize(L+V);float g=max(1.-ro,.02),e=2./max(ro*ro*ro*ro,.002);vec3 s=A*pow(max(dot(N,H),0.),e)*(e+2.)*.02*g*k;s+=around(P,reflect(-V,N),ro)*(1.-ro*.75)*ao;c+=s*F*sheen;
  vec3 h2=normalize(uSunD+V);c+=uSunC*sh*pow(max(dot(N,h2),0.),e)*(e+2.)*.03*F*step(0.,dot(N,uSunD));
  for(int i=0;i<4;i++){vec3 l=uDyn[i].xyz-P;float r=uDyn[i].w;if(r<=0.)continue;float m=dot(l,l);if(m>r*r)continue;float z=1.-m/(r*r);l/=sqrt(m)+1e-3;c+=uDynC[i].rgb*(al*max(dot(N,l)*.8+.2,0.)+F*pow(max(dot(N,normalize(l+V)),0.),e)*g*2.)*z*z/(m+.4);}
  return c;}
vec3 warm(float t){return mix(vec3(1.25,.62,.24),vec3(1.05,.95,.86),t);}
// a room seen through a window. q: metres from the middle of the pane. d: which way you look: right, up, in
vec3 room(vec2 q,vec2 hf,vec3 d,float s,float shop,out float on){
  vec3 r=vec3(h11(s*7.1+.3),h11(s*3.7+1.9),h11(s*5.3+4.1));on=step(1.-mix(uLit,1.,shop),r.x);vec2 rs=mix(vec2(1.9,1.35),vec2(hf.x*1.02,1.9),shop);float dep=mix(3.6,5.5,shop);d.z=max(d.z,.04);d.xy+=vec2(1e-4);
  vec3 lo=vec3(-rs.x,-rs.y,0.),hi=vec3(rs.x,rs.y,dep),o=vec3(q,0.);vec3 t3=(mix(lo,hi,step(vec3(0.),d))-o)/d;float t=min(t3.x,min(t3.y,t3.z));vec3 h=o+d*t;vec3 lamp=vec3((r.y-.5)*rs.x,rs.y-.35,dep*.55),w=warm(r.z*r.z*.9),pa=mix(vec3(.75,.66,.52),mix(vec3(.45,.6,.62),vec3(.78,.45,.38),r.y),step(.55,r.z)*.7);
  float e=1./(.5+dot(h-lamp,h-lamp)*.5);vec3 c=pa*w*e;
  if(t==t3.y)c=d.y>0.?w*(.35+e*.7):vec3(.3,.2,.12)*w*e;else{vec2 u=t==t3.z?h.xy:h.zy;vec2 g=u/vec2(.55,.42);float id=h21(floor(g)+s);if(shop>.5){float sty=h11(s*1.7);if(sty<.5){vec2 k=u/vec2(.13+.1*sty,.42),f=fract(k);float sec=h11(floor(u.x/1.3)+s);vec3 pc=mix(vec3(.62,.5,.36),.5+.45*cos(6.283*(sec+.18*h21(floor(k)+s)+vec3(0.,.3,.62))),.6)*(.55+.6*h21(floor(k)+s+4.));float item=step(.1,f.x)*step(.16,f.y)*step(f.y,.62+.32*h21(floor(k)+s+8.));c=mix(c*.35,pc*w*e*1.25,item*step(u.y,rs.y-.8));}else{float rail=step(abs(u.y+.35),.04),low2=step(u.y,-.35);c=mix(c*vec3(.8,.62,.45),vec3(.2,.1,.05)*w*e,max(low2*.85,rail));float pic=step(abs(fract(u.x/1.1)-.5),.3)*step(abs(u.y-.42),.34);c=mix(c,(.35+.4*cos(6.283*(h11(floor(u.x/1.1)+s)+vec3(0.,.2,.45))))*w*e,pic);}}
    else{float pic=step(.72,h21(floor(u/vec2(.9,.8))+s))*step(abs(fract(u.x/.9)-.5),.33)*step(abs(fract(u.y/.8)-.5),.3)*step(-.2,u.y);c=mix(c,(.3+.5*cos(6.283*(id+vec3(.1,.4,.6))))*w*e,pic*.8);float fur=step(u.y,-rs.y+.55+.9*step(.5,h21(vec2(floor(u.x/.8),s))));c=mix(c,vec3(.2,.12,.08)*w*e,fur*.75);}}
  c+=w*2.2*smoothstep(.2,.05,length((o+d*((lamp.z-o.z)/d.z)).xy-lamp.xy))*step(lamp.z,t*d.z+.01);
  if(shop>.5&&h11(s*1.7)>=.5){for(int i=0;i<3;i++){float z=1.2+float(i)*1.1;vec2 m=(o+d*(z/d.z)).xy;float x=(h11(s+float(i)*3.7)-.5)*rs.x*1.5;float a=smoothstep(.02,.0,length(m-vec2(x,rs.y-1.05))-.13);c=mix(c,w*3.2,a*step(z,t*d.z));vec2 q2=m-vec2(-x+.2*sin(uTime*.3+float(i)*2.+s),-.35);float b2=max(smoothstep(.12,.1,length(q2-vec2(0.,.4))),smoothstep(.02,0.,max(abs(q2.x)-.22+max(q2.y-.12,0.)*.6,q2.y-.28)));c=mix(c,vec3(.05,.03,.02),b2*step(z,t*d.z));}}
  // somebody at home
  if(shop<.5&&r.y>.86){vec2 m=(o+d*(1.1/d.z)).xy-vec2(sin(uTime*.23+s*9.)*.75,-.25);float a=max(smoothstep(.13,.11,length(m-vec2(0.,.42))),smoothstep(.02,0.,max(abs(m.x)-.2+max(m.y-.1,0.)*.5,m.y-.3)));c=mix(c,vec3(.02,.015,.01),a);}
  if(shop<.5&&r.z>.9)c=mix(c*.12,vec3(.25,.45,1.)*(.35+.5*h11(floor(uTime*3.)+s)),.8);
  // curtains and blinds
  if(shop<.5){float k=h11(s*11.3),x=abs(q.x)/hf.x;if(k<.55){float open=.35+.6*h11(s*2.3);float fold=.75+.25*sin(q.x*60.);if(x>open)c=mix(vec3(.9,.8,.62),vec3(.75,.5,.42),step(.35,k))*w*.5*fold;}else if(k<.8){float down=hf.y*(1.-2.*h11(s*4.7));if(q.y>down)c=vec3(.95,.88,.7)*w*.42*(.82+.18*step(.35,fract(q.y*14.)));}}
  return c*mix(1.,1.7,shop);}
`;
const VERT = `attribute vec4 aC,aE;attribute vec2 aU;varying vec3 vP,vN,vC,vL,vO;varying vec2 vU;varying vec4 vE;flat varying int vK;flat varying float vI;void main(){vec4 p=vec4(position,1.);vec3 n=normal.xyz;vL=position;vO=n;vI=0.;vC=pow(aC.rgb,vec3(2.2));
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;vI=fract(sin(float(gl_InstanceID)*12.9898+3.)*43758.5);
#ifdef USE_INSTANCING_COLOR
if(aC.r+aC.g+aC.b>2.995)vC=instanceColor;
#endif
#endif
p=modelMatrix*p;vP=p.xyz;vN=normalize(mat3(modelMatrix)*n);vU=aU;vE=aE;vK=int(aC.a*255.+.5);gl_Position=projectionMatrix*viewMatrix*p;}`;
const FRAG = `uniform float uOn;varying vec3 vP,vN,vC,vL,vO;varying vec2 vU;varying vec4 vE;flat varying int vK;flat varying float vI;
void main(){vec3 P=vP,N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(cameraPosition-P),al=vC,n=N,glow=vec3(0.),T=abs(N.y)>.8?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),N)),B=abs(N.y)>.8?vec3(0.,0.,-1.):vec3(0.,1.,0.);vec2 q=vec2(dot(P,T),dot(P,B)),fw=fwidth(q)+1e-5;float ro=.86,f0=.04,ao=vE.w,seed=floor(vE.x*255.+.5),aa=max(fw.x,fw.y),pw=1.;vec3 sheen=vec3(1.);
vec3 d=vec3(dot(-V,T),dot(-V,B),dot(V,N));float grime=fb(vec2(q.x*.55+seed,q.y*.16))*.6+fb(q*1.7)*.4;
if(vK==${K.brick}||vK==${K.wall}){vec2 s=vec2(.215,.072),b=q/s;float r=floor(b.y);b.x+=.5*mod(r,2.);vec2 f=abs(fract(b)-.5)*s,j=s*.5-f;float m=smoothstep(.0045,.0085+aa,min(j.x,j.y)),k=1.-smoothstep(.02,.075,aa);vec2 id=vec2(floor(b.x),r);vec3 br=al*(.78+.44*h21(id))*mix(vec3(1.),vec3(1.12,.92,.86),h21(id+9.));al=mix(al*.97,mix(al*.62+.05,br,m),k);al*=.72+.52*grime;if(k>.05){vec2 g=vec2(step(j.x,.012)*sign(fract(b.x)-.5),step(j.y,.012)*sign(fract(b.y)-.5));n=normalize(N+(T*g.x+B*g.y)*.45*k);}}
else if(vK==${K.stone}){vec2 s=vec2(1.15,.46),b=q/s;float r=floor(b.y);b.x+=.5*mod(r,2.);vec2 j=s*.5-abs(fract(b)-.5)*s;float m=smoothstep(.004,.012+aa,min(j.x,j.y)),k=1.-smoothstep(.1,.4,aa);al*=mix(1.,(.9+.2*h21(vec2(floor(b.x),r)))*mix(.55,1.,m),k)*(.7+.55*grime);al*=1.-.14*vn(q*21.)*(1.-smoothstep(.01,.04,aa));}
else if(vK==${K.plain}||vK==${K.wood}){al*=.78+.42*grime;if(vK==${K.wood}){al*=.8+.4*vn(vec2(q.x*2.,q.y*38.));ro=.45;}}
else if(vK==${K.metal}){ro=.42;f0=.05;al*=.82+.3*grime;}
else if(vK==${K.tile}){vec2 s=vec2(.152,.076),b=q/s;float r=floor(b.y);b.x+=.5*mod(r,2.);vec2 e=fract(b)-.5,j=s*.5-abs(e)*s;float m=smoothstep(.0018,.004+aa,min(j.x,j.y)),k=1.-smoothstep(.02,.07,aa);vec2 id=vec2(floor(b.x),r);al*=mix(.93,mix(.42,.9+.16*h21(id),m),k)*(.82+.25*grime);ro=mix(.75,.16,m*k+.35*(1.-k));f0=.05;n=normalize(N+(T*(h21(id)-.5+e.x*.35)+B*(h21(id+5.)-.5+e.y*.35))*.09*k);}
if(vK==${K.wall}||vK==${K.pane}||vK==${K.curtain}||vK==${K.shop}){vec2 hf,p;float s,dep=.22;bool win=true;vec2 cell=vE.yz*8.;
 if(vK==${K.pane}||vK==${K.shop}){hf=vE.yz*4.;p=vU*hf;s=seed+floor(q.x*.31)*3.1+floor(q.y*.29)*7.7;dep=0.;}
 else{vec2 c=vU/cell,i=floor(c);p=(fract(c)-.5)*cell;s=h21(i+seed)*97.+seed;hf=vK==${K.wall}?cell*vec2(.27,.31):cell*.5-vec2(.055,.05);win=abs(p.x)<hf.x&&abs(p.y)<hf.y;if(vK==${K.curtain}){float sp=step(cell.y*.5-.42,-p.y);if(!win){al*=.9;ro=.35;}}
  else if(!win){float lin=step(abs(p.x),hf.x+.12)*step(abs(p.y-hf.y-.11),.11),sil=step(abs(p.x),hf.x+.1)*step(abs(p.y+hf.y+.06),.06);al=mix(al,vec3(.42,.38,.33)*(.7+.5*grime),max(lin,sil));al*=1.-.3*step(abs(p.x),hf.x)*step(-p.y-hf.y,.6)*step(hf.y+.12,-p.y);}}
 if(win){float far=smoothstep(.1,.5,aa);vec2 g=p+d.xy/max(d.z,.05)*dep*.0;vec2 o=p+d.xy/max(d.z,.08)*dep;bool rev=dep>0.&&(abs(o.x)>hf.x||abs(o.y)>hf.y)&&vK==${K.wall};
  if(rev){al*=o.y>hf.y?.35:.6;ao*=.7;}else{vec2 e=hf-abs(o);float bars=vK==${K.shop}?smoothstep(.05,.04,min(e.x,e.y)):vK==${K.curtain}?0.:max(smoothstep(.055,.05-aa,min(e.x,e.y)),smoothstep(.03,.025-aa,abs(o.y)));bars*=1.-far*.6;
   float on;vec3 rm=room(o,hf,d,s,vK==${K.shop}?1.:0.,on);float P0=power(P);vec3 R=reflect(-V,normalize(N+T*(vn(q*.7+s)-.5)*.03+B*(vn(q*.6+s+4.)-.5)*.03));float F=.05+.95*pow(1.-max(d.z,0.),5.);if(vK==${K.curtain})F=max(F,.16);vec3 dk=vec3(.012,.014,.018);glow=mix(dk,rm*P0,on)*(1.-F)*(vK==${K.curtain}?.6:1.)+around(P,R,.05)*F*1.1;glow*=1.-bars;al*=bars*(vK==${K.shop}?.35:1.);if(vK==${K.pane})al=mix(vec3(0.),vC,bars);ro=.5;sheen*=bars;}}}
else if(vK==${K.lamp}){float p=mix(power(P),1.,step(.5,vE.z));float tw=vE.y>0.?mix(1.,.35+.65*step(.33,fract(uTime*1.6-vE.y*255./3.)),.75):1.;glow=vC*(.15+vE.x*255.*.12)*p*tw*(.75+.25*max(d.z,0.));al*=.3;}
else if(vK==${K.sign}){vec4 r=uRect[int(vE.y*255.+.5)];vec2 u=vU;if(uSwap>.5&&vE.x>.25&&distance(P.xz,uDark.xy)<uDark.w)r=uRect[0];vec2 pixels=r.zw*vec2(textureSize(uAtlas,0));vec4 t=textureLod(uAtlas,r.xy+u*r.zw,clamp(log2(max(fwidth(vU.x)*pixels.x,fwidth(vU.y)*pixels.y)),0.,5.));vec3 c=t.rgb*t.rgb;al=c*.8*vC;float p=power(P);glow=c*vC*vE.z*255.*.1*p;ro=.4;}
else if(vK==${K.led}){vec2 g=vec2(96.,60.),c=(floor(vU*g)+.5)/g,f=fract(vU*g)-.5;vec2 a=(c-.5)*vec2(1.6,1.)*2.;vec2 look=clamp(uEye,-1.,1.)*vec2(.42,.2);float bl=pow(abs(sin(uTime*.37+.4)),70.),lid=(1.-bl)*(.78-.5*a.x*a.x);float e=smoothstep(.03,-.03,abs(a.y)-max(lid,0.));float r=length(a-look),an=atan(a.y-look.y,a.x-look.x);vec3 ir=mix(vec3(.05,.55,.5),vec3(1.,.72,.12),smoothstep(.2,.46,r))*(.65+.5*vn(vec2(an*9.,r*7.)));vec3 c2=mix(vec3(.93,.9,.85)-.2*a.x*a.x,ir,smoothstep(.5,.48,r));c2=mix(c2,vec3(.01),smoothstep(.2,.17,r));c2=mix(c2,vec3(1.),smoothstep(.09,.07,length(a-look-vec2(-.13,.15))));vec3 sk=mix(vec3(.85,.16,.25),vec3(.98,.42,.2),c.y)*(.82+.18*sin(length(a*vec2(1.,1.5))*22.-uTime*1.4));c2=mix(sk,c2,e);c2=mix(c2,vec3(.05,.01,.06),smoothstep(.05,.0,abs(abs(a.y)-max(lid,0.)))*step(abs(a.x),1.25));float dot0=mix(smoothstep(.5,.3,length(f)),.62,smoothstep(.25,.7,fwidth(vU.x)*g.x));glow=c2*c2*dot0*2.6*power(P);al=vec3(.01);}
else if(vK==${K.car}){vec3 l=vL,m=normalize(vO);float ax=abs(l.x);bool cab=l.y>.95&&abs(m.y)<.86;ro=.2;f0=.055;al*=.9;float gl=0.;if(cab){float h=l.y-.95;gl=abs(m.x)>.55?step(.05,h)*step(h,.4)*step(l.z,.8-h*1.4)*step(-1.35+h*1.0,l.z)*step(.045,abs(l.z+.18)):step(.04,h)*step(h,.44)*step(ax,.68-h*.22);}
 if(gl>.5){al=vec3(.006);ro=.03;glow=around(P,reflect(-V,N),.05)*.25;}else{float dr=smoothstep(.012,.004,min(abs(l.z-.86),min(abs(l.z+.18),abs(l.z+1.12))))*step(.8,ax)*step(.4,l.y);al*=1.-.7*dr;if(al.r>.55&&al.b<.12&&ax>.84&&abs(l.y-.72)<.045&&l.z>-1.1&&l.z<.85){vec2 ch=floor(vec2(l.z,l.y-.675)*22.);al=mod(ch.x+ch.y,2.)<.5?vec3(.01):vec3(.8);}}
 if(l.y<.36){al=vec3(.012);ro=.8;}
 if(l.z>1.95){if(ax<.5&&l.y>.5&&l.y<.72&&m.z>.4){al=vec3(.015)+.1*step(.5,fract(l.y*28.));ro=.3;}if(ax>.53&&ax<.84&&l.y>.57&&l.y<.75){al=vec3(.5);glow=vec3(1.,.9,.72)*(.12+uOn*9.*smoothstep(.17,.05,length(vec2((ax-.685)*.8,l.y-.66))));}}
 if(l.z<-1.98){if(ax>.56&&l.y>.62&&l.y<.84)glow=vec3(1.,.03,.02)*(.08+uOn*3.4);if(ax<.2&&l.y>.56&&l.y<.68)al=vec3(.8,.55,.1);else if(abs(l.y-.62)<.02)al*=.3;}}
else if(vK==${K.train}){ro=.3;f0=.35;float rib=step(.5,fract(P.y*22.));al*=.75+.3*rib*(1.-smoothstep(.01,.04,aa));n=normalize(N+vec3(0.,(rib-.5)*.18*(1.-smoothstep(.01,.04,aa)),0.));}
else if(vK==${K.news}){vec2 u=vU*vec2(18.,1.);float id=floor(u.x);vec3 c=.55+.45*cos(6.283*(h11(id+seed)+vec3(0.,.3,.6)));vec2 f=vec2(fract(u.x),u.y);float m=step(.06,f.x)*step(f.x,.94);al=mix(vec3(.03),mix(c,vec3(.92,.9,.84),step(.5,h11(id*3.+seed)))*(.55+.45*step(.25,fract(f.y*5.+h11(id)))),m);ro=.6;}
float up=smoothstep(.35,.8,N.y);if(uSnow>0.&&vK!=${K.lamp}&&vK!=${K.sign}){float s=clamp(uSnow*up*1.6-.35+.5*fb(P.xz*1.3),0.,1.);s=max(s,uSnow*.55*smoothstep(.62,.8,fb(q*2.3+P.zx*.2))*(1.-abs(N.y))*.7);al=mix(al,vec3(.86,.9,.96),s);ro=mix(ro,.95,s);glow*=1.-s;n=normalize(mix(n,N,s));}
ro=mix(ro,ro*.55,uWet*(.35+.65*up)*step(float(vK),8.5));vec3 c=lit(P,n,V,al,ro,f0,ao,sheen)+glow;gl_FragColor=vec4(max(c,0.),1.);}`;

export class Stuff {
  constructor(w, atlas) {
    this.w = w;
    const N = (v) => ({ value: v }),
      V3 = () => ({ value: new T.Vector3() });
    this.u = {
      uZen: V3(),
      uHor: V3(),
      uGlow: V3(),
      uSunD: { value: w.dir },
      uSunC: V3(),
      uDark: N(new T.Vector4(0, 0, -1, -1)),
      uStreet: N(new T.Vector4(-37, 15, 30, 40)),
      uDyn: N(Array.from({ length: 4 }, () => new T.Vector4())),
      uDynC: N(Array.from({ length: 4 }, () => new T.Vector4())),
      uEnv: N(1),
      uTime: w.time,
      uLit: N(0.5),
      uSnow: N(0),
      uWet: N(1),
      uShade: N(60),
      uPower: N(1),
      uSkyIn: N(1),
      uAtlas: N(atlas.texture),
      uRect: N(atlas.rects),
      uSwap: N(0),
      uOn: N(1),
      uEye: N(new T.Vector2()),
    };
    this.mir = { uMir: N(null), uMat: N(new T.Matrix4()), uRain: N(0) };
  }
  // the same material for each place, with that place's own lamplight
  city(lamps, side = T.FrontSide, more = {}) {
    return new T.ShaderMaterial({
      uniforms: { ...this.u, ...lamps, ...more },
      vertexShader: VERT,
      fragmentShader: LIGHT + FRAG,
      side,
    });
  }
  // streets, pavements, platforms: wet, so they hold the whole scene upside down
  ground(lamps, paint = '') {
    return new T.ShaderMaterial({
      uniforms: { ...this.u, ...lamps, ...this.mir },
      vertexShader: VERT.replace('void main(){', 'varying vec4 vS;uniform mat4 uMat;void main(){').replace(
        'gl_Position=',
        'vS=uMat*p;gl_Position=',
      ),
      fragmentShader:
        LIGHT +
        `varying vec3 vP,vN,vC,vL,vO;varying vec2 vU;varying vec4 vE,vS;flat varying int vK;uniform sampler2D uMir;uniform float uRain;
vec2 rings(vec2 p){vec2 s=vec2(0.);for(int k=0;k<2;k++){vec2 g=p*(1.6+float(k)*1.1)+float(k)*9.,i=floor(g);vec3 r=h23(i+float(k)*31.);float t=fract(uTime*.9+r.z);vec2 d=fract(g)-.25-.5*r.xy;float l=length(d),a=smoothstep(.07,.0,abs(l-t*.42))*(1.-t);s+=d/(l+1e-3)*a;}return s;}
void main(){vec3 P=vP,N=normalize(vN),V=normalize(cameraPosition-P),al=vC,glow=vec3(0.);vec2 p=P.xz;float dist=distance(cameraPosition,P),aa=max(fwidth(p.x),fwidth(p.y)),ro=.9,wet=uWet,pud=0.;vec2 b=vec2(0.);float big=fb(p*.32),mid=fb(p*1.9+7.);
if(vK==${K.road}){float gr=vn(p*46.)*.6+vn(p*21.)*.4;al*=(.62+.62*gr*(1.-smoothstep(.02,.1,aa)))*(.72+.5*big);float crack=smoothstep(.018,.004,abs(fb(p*.55+2.)-.47))*(1.-smoothstep(.03,.12,aa));al*=1.-.6*crack;b=(vec2(vn(p*31.),vn(p*31.+9.))-.5)*.5;${paint}pud=smoothstep(.52,.62,big+.1*mid);}
else if(vK==${K.walk}){vec2 g=p/1.52,f=abs(fract(g)-.5)*1.52,j=.76-f;float m=smoothstep(.006,.016+aa,min(j.x,j.y));al*=mix(.5,1.,m)*(.82+.3*h21(floor(g)))*(.7+.5*mid);float gum=smoothstep(.045,.03,length(fract(p*1.3)-.5+.35*(h23(floor(p*1.3)).xy-.5)))*step(.72,h21(floor(p*1.3)+3.));al*=1.-.55*gum;b=(vec2(vn(p*50.),vn(p*50.+9.))-.5)*.22;pud=smoothstep(.56,.64,big+.1*mid);ro=.8;}
else if(vK==${K.cobble}){vec2 s=vec2(.29,.17),g=p/s;g.x+=.5*mod(floor(g.y),2.)+.2*vn(p*2.);vec2 e=fract(g)-.5;float m=smoothstep(.5,.3,max(abs(e.x),abs(e.y)));al*=(.55+.7*h21(floor(g)))*mix(.35,1.,m);b=e*.8*(1.-smoothstep(.03,.15,aa));ro=.7;}
else{vec2 g=p/.3,e=fract(g)-.5;float m=smoothstep(.5,.46-aa*2.,max(abs(e.x),abs(e.y)));al*=mix(.6,.85+.25*h21(floor(g)),m)*(.7+.45*mid);if(vE.x>.4){al=vec3(.75,.52,.06)*(.7+.4*mid);b=e*.9;}else b=(vec2(vn(p*9.),vn(p*9.+3.))-.5)*.05;ro=.35;wet=.75;pud=smoothstep(.6,.7,big);}
float sn=0.;if(uSnow>0.&&P.y>-1.){float path=vK==${K.walk}?smoothstep(.2,.75,abs(p.x-uStreet.x*.5-uStreet.y*.5)/(uStreet.y-uStreet.x)*2.):1.;float tr=vK==${K.cobble}||vK==${K.road}?smoothstep(.06,.2,abs(abs(abs(p.x-(uStreet.x+uStreet.y)*.5)-1.6)-.76)+.12*mid):1.;sn=clamp(uSnow*1.7*(.45+.55*tr)-.55*(1.-tr)-.5+.7*big+.2*mid,0.,1.);sn=smoothstep(.15,.6,sn);al=mix(al,vec3(.86,.9,.97)*(.86+.2*mid),sn);ro=mix(ro,1.,sn);b=mix(b,(vec2(vn(p*3.),vn(p*3.+4.))-.5)*.5,sn);wet*=1.-sn;}
pud*=wet;b*=1.-pud;b*=1./(1.+dist*.05);if(uRain>0.)b+=rings(p)*.35*uRain*(.3+.7*pud)*(1.-smoothstep(8.,26.,dist));vec3 n=normalize(N+vec3(b.x,0.,b.y));al*=mix(1.,.5,wet*(1.-pud*.2));float nv=max(dot(n,V),0.),fr=.03+.97*pow(1.-nv,5.);
vec2 s=vS.xy/vS.w+b*vec2(.05,.16);float rough=mix(.62,.05,pud);float len=mix(.11,.012,pud)*clamp(7./dist,.12,1.4),j=h21(gl_FragCoord.xy);vec3 m=vec3(0.);float W=0.;for(int i=0;i<7;i++){float k=(float(i)+j)/7.*2.-1.;float g=1.-k*k*.8;m+=textureLod(uMir,clamp(s+vec2((j-.5)*.006*rough,k*len),vec2(.002),vec2(.998)),rough*4.5).rgb*g;W+=g;}m=min(m/W,vec3(14.));
vec3 c=lit(P,n,V,al,mix(ro,.5,wet),.02,vE.w,vec3(1.-wet))+glow;c+=m*mix(fr*.9+.05,fr*1.1+.09,pud)*wet*(1.25);gl_FragColor=vec4(max(c,0.),1.);}`,
    });
  }
  // people and animals are drawn by the kit; this gives them the same lamplight
  people(m, lamps) {
    const old = m.onBeforeCompile,
      key = m.customProgramCacheKey?.() || '';
    m.onBeforeCompile = (sh) => {
      old(sh);
      Object.assign(sh.uniforms, this.u, lamps);
      sh.fragmentShader = sh.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\n' + LIGHT.replace(/float h11[^\n]*\n[^\n]*\n/, (m) => m),
        )
        .replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\n{vec3 wp=(inverse(viewMatrix)*vec4(-vViewPosition,1.)).xyz,wn2=normalize((inverse(viewMatrix)*vec4(normal,0.)).xyz),wv=normalize(cameraPosition-wp);totalEmissiveRadiance+=lit(wp,wn2,wv,diffuseColor.rgb,.7,.04,1.,vec3(1.));diffuseColor.rgb*=0.;}',
        )
        .replace(
          '#include <opaque_fragment>',
          'outgoingLight=totalEmissiveRadiance;\n#include <opaque_fragment>',
        );
    };
    m.customProgramCacheKey = () => 'ny' + key;
    return m;
  }
  // every picture: read the hour, and draw the world upside down for the wet ground
  tick(L) {
    const u = this.u;
    u.uZen.value.set(...L.zen);
    u.uHor.value.set(...L.hor);
    u.uGlow.value.set(...L.glow);
    u.uSunC.value.set(...L.sunC).multiplyScalar(L.sunI);
    u.uEnv.value = L.env;
    for (const k of ['lit', 'snow', 'wet', 'skyIn']) u['u' + k[0].toUpperCase() + k.slice(1)].value = L[k];
    u.uShade.value = L.sunFrom;
    this.mir.uRain.value = L.rain;
  }
  mirror(y, hide, res = 0.5) {
    const { w } = this,
      r = w.look.r,
      W = Math.max(2, Math.round(w.look.W * res)),
      H = Math.max(2, Math.round(w.look.H * res));
    if (!this.t || this.t.width !== W || this.t.height !== H) {
      this.t?.dispose();
      this.t = new T.WebGLRenderTarget(W, H, {
        type: T.HalfFloatType,
        generateMipmaps: true,
        minFilter: T.LinearMipmapLinearFilter,
      });
    }
    const c = w.cam,
      m = (this.cam ||= new T.PerspectiveCamera());
    m.copy(c, false);
    m.matrixAutoUpdate = false;
    const F = new T.Matrix4().set(1, 0, 0, 0, 0, -1, 0, 2 * y, 0, 0, 1, 0, 0, 0, 0, 1),
      X = new T.Matrix4().makeScale(1, -1, 1);
    m.matrixWorld.copy(F).multiply(c.matrixWorld).multiply(X);
    m.matrixWorldInverse.copy(m.matrixWorld).invert();
    m.projectionMatrix.copy(c.projectionMatrix);
    m.position.setFromMatrixPosition(m.matrixWorld);
    const pl = new T.Plane(new T.Vector3(0, 1, 0), -y - 0.02).applyMatrix4(m.matrixWorldInverse),
      P = m.projectionMatrix,
      e = P.elements,
      k = new T.Vector4(
        (Math.sign(pl.normal.x) + e[8]) / e[0],
        (Math.sign(pl.normal.y) + e[9]) / e[5],
        -1,
        (1 + e[10]) / e[14],
      ),
      d = 2 / (pl.normal.x * k.x + pl.normal.y * k.y + pl.normal.z * k.z + pl.constant * k.w);
    e[2] = pl.normal.x * d;
    e[6] = pl.normal.y * d;
    e[10] = pl.normal.z * d + 1;
    e[14] = pl.constant * d;
    m.projectionMatrixInverse.copy(P).invert();
    this.mir.uMat.value
      .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
      .multiply(P)
      .multiply(m.matrixWorldInverse);
    const hid = hide.filter((o) => o.visible);
    w.scene.traverse((o) => {
      if (o.userData.noMirror && o.visible) hid.push(o);
    });
    for (const o of hid) o.visible = false;
    r.setRenderTarget(this.t);
    r.setClearColor(0, 1);
    r.clear();
    r.render(w.scene, m);
    for (const o of hid) o.visible = true;
    r.setRenderTarget(null);
    this.mir.uMir.value = this.t.texture;
  }
}
