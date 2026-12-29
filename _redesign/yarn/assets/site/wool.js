/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Wool. One stitch is one loop of a tube, placed by three vectors on whatever it is part of; every loop knows its place along the strand, so the strand can be pulled out again.
import * as T from './kit/three.min.js';
import { state } from './state.js';
import { TAU, clamp, rng } from './kit/shape.js';
import { V, col } from './kit/geo.js';

// a loop: how far it swings sideways, how high it is, how deep, how thick the yarn is; then how many plies, and how tightly they are twisted
export const KIND = {
  knit: { k: [0.205, 0.95, 0.2, 0.245], ply: 3, twist: 1.55 },
  crochet: { k: [0.1, 0.6, 0.26, 0.29], ply: 3, twist: 1.5 },
  roving: { k: [0.2, 0.94, 0.22, 0.285], ply: 0, twist: 0.3 },
};
const LOOP = `uniform vec4 uK,uPoke,uDent;uniform float uN,uTime,uLoose,uShut;attribute vec3 aO,aX,aY,aC;attribute vec4 aI;
float live,going;vec3 nrm;
vec3 loop(float t){float q=6.2831853*t,h=sin(3.14159*t);if(uK.x<0.){float a=q*1.55+aI.z*6.;return aO+aX*cos(a)*(.46-.12*t)+aY*sin(a)*(.52-.12*t)+nrm*length(aX)*(-.12+.62*h+.10*sin(a*2.));}h*=h*h;vec3 p=vec3(t-.5+uK.x*sin(2.*q),-uK.y*cos(q),-uK.z*cos(2.*q));
p.z+=live*h*(.62+.25*sin(uTime*2.3+aI.z*40.));p.y+=live*h*(.10+.08*sin(uTime*1.7+aI.z*60.));p.x*=1.+live*.22*h;
if(going>0.){vec3 s=vec3((t-.5)*2.2,.3+.35*sin(q*1.5+aI.z*9.),1.0+.5*sin(q+aI.z*20.));p=mix(p,s,going);}
return aO+aX*p.x+aY*p.y+nrm*length(aX)*p.z;}
vec3 lT,lN;float lA;
vec3 stitchAt(vec2 b,float fat){live=aI.y>uN+.5&&aI.y<9e8?uLoose:0.;going=smoothstep(uN-4.,uN+1.,aI.x);nrm=normalize(cross(aX,aY));float t=b.x;vec3 c=loop(t);
#ifdef POKE
vec2 e1=c.xz-uPoke.xz,e2=c.xz-uDent.xz;c.y-=uPoke.w*exp(-dot(e1,e1)/2.6)+uDent.w*exp(-dot(e2,e2)/(1.+uDent.y*uDent.y*.8));
#endif
lT=normalize(loop(t+.012)-loop(t-.012));vec3 B=normalize(cross(lT,nrm)+1e-5),M=cross(B,lT);lN=cos(b.y)*B+sin(b.y)*M;
float r=uK.w*length(aX)*fat;float z=dot(c-aO,nrm)/length(aX)+uK.w*lN.x*0.+uK.w*dot(lN,nrm);lA=smoothstep(-(uK.z+uK.w)*.95,uK.z+uK.w*.55,z);if(aI.x>uN)return aO;return c+lN*r;}
`;
const YARN = `varying vec3 vTan,vCol;varying vec2 vS;varying float vAo;uniform vec3 uSunV,uSunCol;uniform float uRim;
float yh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float yn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(yh(i),yh(i+vec2(1,0)),f.x),mix(yh(i+vec2(0,1)),yh(i+vec2(1)),f.x),f.y);}
vec3 yN;float yS;
// plies wound round each other, and the fibres in them
void yarn(vec3 N){vec3 t=normalize(vTan),d=cross(N,t);float a=vS.y,s=vS.x;vec3 n=N;yS=1.;
#if PLY>0
float ph=a*float(PLY)+s*TWIST*float(PLY),fw=fwidth(ph),fade=1.-smoothstep(1.0,2.9,fw),hs=sin(ph*.5),v=abs(hs);n-=fade*.85*(d+t*TWIST)*cos(ph*.5)*sign(hs)*(.35+.65*(1.-v));yS*=mix(.84,.46+.62*smoothstep(0.,.72,v),fade);
float fa=ph*1.6+s*3.4;
#else
float fa=a*3.+s*TWIST*3.;
#endif
float ff=1.-smoothstep(.5,1.6,fwidth(fa)*2.2);float f1=yn(vec2(fa*2.2,s*.55)),f2=yn(vec2(fa*6.5+9.,s*1.3)),f3=yn(vec2(fa*.55+3.,s*.18));n+=ff*d*((f1-.5)*.75+(f2-.5)*.85);yS*=1.+ff*((f1-.5)*.34+(f2-.5)*.42)+(f3-.5)*.22;yN=normalize(n);}
`;
export const U = {
  uTime: { value: 0 },
  uSunV: { value: V(0, 1, 0) },
  uSunCol: { value: V(1, 0.9, 0.7) },
  uRim: { value: 1 },
  uPoke: { value: new T.Vector4(0, 0, 0, 0) },
  uDent: { value: new T.Vector4(0, 0, 0, 0) },
};
const shared = {
  uTime: U.uTime,
  uSunV: U.uSunV,
  uSunCol: U.uSunCol,
  uRim: U.uRim,
  uPoke: U.uPoke,
  uDent: U.uDent,
};
function dress(m, kind, inst, u, soft = 1) {
  const K = KIND[kind];
  m.defines = { ...m.defines, PLY: K.ply, TWIST: K.twist.toFixed(3) };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, shared, u);
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        `#include <common>\n${inst ? LOOP : 'attribute vec3 aT;attribute vec2 aS;'}varying vec3 vTan,vCol;varying vec2 vS;varying float vAo;`,
      )
      .replace(
        '#include <beginnormal_vertex>',
        inst
          ? 'float SA=(aI.y>uN+.5&&aI.y<9e8&&uLoose>0.)||aI.x>uN-4.?1.5708+(position.y-1.5708)*uShut:position.y;vec3 SP=stitchAt(vec2(position.x,SA),1.),objectNormal=lN;'
          : 'vec3 objectNormal=normal;',
      )
      .replace(
        '#include <begin_vertex>',
        inst
          ? `vec3 transformed=SP;vTan=normalMatrix*lT;vS=vec2(position.x*13.+aI.z*50.,SA);vCol=aC*(1.+(fract(aI.z*7.31)-.5)*.16);vAo=mix(.16,1.,lA);`
          : 'vec3 transformed=position;vTan=normalMatrix*aT;vS=aS;vCol=color;vAo=1.;',
      );
    if (!inst) sh.vertexShader = sh.vertexShader.replace('#include <color_vertex>', '');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + YARN)
      .replace('#include <color_fragment>', 'yarn(normalize(vNormal));diffuseColor.rgb*=vCol*yS;')
      .replace('#include <normal_fragment_maps>', 'normal=yN;')
      .replace(
        '#include <lights_fragment_end>',
        '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse*=vAo;reflectedLight.directDiffuse*=mix(.30,1.,vAo);reflectedLight.indirectSpecular*=vAo*.35;reflectedLight.directSpecular*=.30*vAo;',
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
{vec3 e=normalize(vViewPosition),n0=normalize(vNormal);float f=pow(1.-clamp(dot(n0,e),0.,1.),2.2),b=.30+.9*smoothstep(.5,-.7,dot(e,uSunV)),w=smoothstep(-.6,.5,dot(n0,uSunV));totalEmissiveRadiance+=(diffuseColor.rgb+.03)*uSunCol*f*b*w*vAo*uRim*${soft.toFixed(2)};}`,
      );
  };
  m.customProgramCacheKey = () => ['wool', kind, inst, soft, m.defines.POKE].join();
  return m;
}
const mats = new Map();
const wool = (kind, inst, u) => {
  if (inst) return dress(new T.MeshStandardMaterial({ roughness: 0.92, envMapIntensity: 1 }), kind, true, u);
  if (!mats.has(kind))
    mats.set(
      kind,
      dress(new T.MeshStandardMaterial({ roughness: 0.92, vertexColors: true }), kind, false, {}),
    );
  return mats.get(kind);
};

/* fibres that have come out of the yarn: a few hairs on every loop, lit through */
function fuzzMat(u, len, thick) {
  const m = new T.MeshLambertMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false });
  m.forceSinglePass = true; // flat hairs have no back to draw first
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, shared, u, { uHair: { value: new T.Vector2(len, thick) } });
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        `#include <common>\n${LOOP}attribute vec3 aH;varying vec3 vCol;varying float vH;uniform vec2 uHair;uniform vec3 uSunV;`,
      )
      .replace('#include <beginnormal_vertex>', 'vec3 SP=stitchAt(position.xy,1.),objectNormal=lN;')
      .replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal=uSunV;')
      .replace(
        '#include <begin_vertex>',
        `float hk=position.z,hs=fract(aI.z*91.7+aH.y*7.13),L=uHair.x*length(aX)*(.45+1.5*hs*hs*hs)*step(aI.x,uN);vec3 hb=cross(lN,lT),hd=normalize(lN*(.55+.4*hs)+lT*(aH.y*2.-1.)*1.5+hb*(fract(hs*13.)-.5)*1.8),hc=normalize(cross(hd,lT)+.4*lN);vec3 transformed=SP+hd*L*hk+hc*L*.62*sin(hk*(2.5+3.*hs)+hs*40.)*hk+hb*L*.55*sin(hk*3.6+hs*70.)*hk-hd*L*.28*hk*hk;vH=1.-hk*.8;
{vec3 eye=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz;transformed+=normalize(cross(hd,eye-SP))*aH.x*uHair.y*length(aX)*(1.-.5*hk);}vCol=mix(aC,vec3(dot(aC,vec3(.4))+.25),.12)*(.75+.5*hs)*mix(.25,1.,lA);`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vCol;varying float vH;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb*=vCol*1.25;diffuseColor.a=vH*.62;')
      .replace(
        '#include <normal_fragment_begin>',
        'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;',
      );
  };
  m.customProgramCacheKey = () => 'fuzz' + (m.defines?.POKE || '');
  return m;
}

// nobody sees the underside of a loop, so it is left open there: two sides fewer. One that comes loose is shut again by its shader
const bases = new Map();
function base(seg, sides, open = false) {
  const key = seg + ':' + sides + open,
    a0 = -Math.PI / 2 + (open ? TAU / sides : 0),
    step = TAU / sides;
  if (open) sides -= 2;
  if (!bases.has(key)) {
    const P = [],
      I = [];
    for (let i = 0; i <= seg; i++) for (let j = 0; j <= sides; j++) P.push(i / seg, a0 + j * step, 0);
    for (let i = 0; i < seg; i++)
      for (let j = 0; j < sides; j++) {
        const a = i * (sides + 1) + j,
          b = a + sides + 1;
        I.push(a, b, a + 1, a + 1, b, b + 1);
      }
    bases.set(key, {
      P: new T.BufferAttribute(new Float32Array(P), 3),
      I: new T.BufferAttribute(new Uint16Array(I), 1),
    });
  }
  return bases.get(key);
}
const furs = new Map();
function fur(n, joints) {
  const key = n + ':' + joints;
  if (!furs.has(key)) {
    const P = [],
      H = [],
      I = [],
      r = rng(5);
    for (let h = 0; h < n; h++) {
      const t = 0.06 + (0.88 * (h + r())) / n,
        a = -0.6 + r() * (Math.PI + 1.2),
        s = r(),
        o = P.length / 3;
      for (let k = 0; k <= joints; k++)
        for (const e of [-1, 1]) {
          P.push(t, a, k / joints);
          H.push(e, s, 0);
        }
      for (let k = 0; k < joints; k++) {
        const q = o + k * 2;
        I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
      }
    }
    furs.set(key, {
      P: new T.BufferAttribute(new Float32Array(P), 3),
      H: new T.BufferAttribute(new Float32Array(H), 3),
      I: new T.BufferAttribute(new Uint16Array(I), 1),
    });
  }
  return furs.get(key);
}

const _x = V(),
  _y = V(),
  _a = V(),
  _b = V(),
  _c = new T.Color();
export class Knit {
  // a piece of fabric, one loop after another
  constructor({
    kind = 'knit',
    seg = 14,
    sides = 6,
    hairs = 6,
    joints = 3,
    long = 0.75,
    thin = 0.011,
    cast = false,
    N = { value: 1e9 },
    loose = 0,
    k = null,
    poke = false,
  } = {}) {
    if (state.light) {
      // The open turn at the back of every loop already hides two sides.
      // Keep the two plies at the front and a few fine fibres at its edge.
      seg = Math.min(seg, Math.max(7, Math.min(12, Math.round(0.7 * seg))));
      sides = Math.min(sides, 5);
      hairs = hairs ? Math.max(1, Math.min(6, Math.round(hairs * 0.22))) : 0;
      joints = Math.min(2, joints);
    }
    Object.assign(this, { kind, seg, sides, hairs, joints, long, thin, cast, N, loose, k, poke });
    this.O = [];
    this.X = [];
    this.Y = [];
    this.C = [];
    this.I = [];
    this.n = 0;
  }
  put(o, x, y, c, above = 1e9, seed = (this.n * 0.6180339) % 1) {
    this.O.push(o.x, o.y, o.z);
    this.X.push(x.x, x.y, x.z);
    this.Y.push(y.x, y.y, y.z);
    c = c.isColor ? c : _c.set(c);
    this.C.push(c.r, c.g, c.b);
    this.I.push(this.n, above, seed, 0);
    return this.n++;
  }
  /* a piece worked over any surface: at(i, j, out) says where stitch i of row j is. colour(i, j) may answer null to leave a stitch out */
  over(cols, rows, at, colour, { shut = false, turn = true } = {}) {
    const ids = Array.from({ length: rows }, () => new Array(cols).fill(-1)),
      O = V();
    for (let j = 0; j < rows; j++)
      for (let q = 0; q < cols; q++) {
        const i = turn && j & 1 ? cols - 1 - q : q,
          c = colour(i, j);
        if (!c) continue;
        at(i, j, O);
        at(i + 0.5, j, _a);
        at(i - 0.5, j, _b);
        _x.subVectors(_a, _b);
        at(i, j + 0.5, _a);
        at(i, j - 0.5, _b);
        _y.subVectors(_a, _b);
        ids[j][i] = this.put(O, _x, _y, c);
        if (j && ids[j - 1][i] >= 0) this.I[ids[j - 1][i] * 4 + 1] = this.n - 1;
      }
    return ids;
  }
  done() {
    const g = new T.Group(),
      A = {},
      mk = (k, a, s) => (A[k] = new T.InstancedBufferAttribute(new Float32Array(a), s));
    mk('aO', this.O, 3);
    mk('aX', this.X, 3);
    mk('aY', this.Y, 3);
    mk('aC', this.C, 3);
    mk('aI', this.I, 4);
    // Only the original colours are needed again for mending. Share the
    // coordinates and loop order with their GPU attributes.
    this.A = A;
    this.at = this.O = A.aO.array;
    this.X = A.aX.array;
    this.Y = A.aY.array;
    this.I = A.aI.array;
    this.C = A.aC.array.slice();
    const u = (this.u = {
        uK: { value: new T.Vector4(...(this.k || KIND[this.kind].k)) },
        uN: this.N,
        uLoose: { value: this.loose },
        uShut: { value: this.sides / (this.sides - 2) },
      }),
      round = this.reach(),
      make = (P, I, H) => {
        const q = new T.InstancedBufferGeometry();
        q.setAttribute('position', P);
        q.setAttribute('normal', P);
        if (H) q.setAttribute('aH', H);
        q.setIndex(I);
        for (const k in A) q.setAttribute(k, A[k]);
        q.instanceCount = this.n;
        q.boundingSphere = round;
        return q;
      };
    const b = base(this.seg, this.sides, true),
      pk = (q) => {
        if (this.poke) {
          q.defines = { ...q.defines, POKE: 1 };
        }
        return q;
      },
      m = (this.mesh = new T.Mesh(make(b.P, b.I), pk(wool(this.kind, true, u))));
    m.receiveShadow = true;
    if (this.cast) {
      const lb = base(...(this.seg > 6 ? [8, 4] : [4, 2])),
        sh0 = (this.shade = new T.Mesh(
          make(lb.P, lb.I),
          mats.get('none') ||
            (mats.set('none', new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })),
            mats.get('none')),
        ));
      sh0.castShadow = true;
      sh0.onBeforeShadow = () => {
        sh0.geometry.instanceCount = this.n;
      };
      sh0.onBeforeRender = () => {
        sh0.geometry.instanceCount = 0;
      };
      g.add(sh0);
      const d = (sh0.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }));
      d.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, shared, u);
        sh.vertexShader = sh.vertexShader
          .replace('#include <common>', '#include <common>\n' + LOOP)
          .replace('#include <begin_vertex>', 'vec3 transformed=stitchAt(position.xy,1.);');
      };
      d.customProgramCacheKey = () => 'wooldepth';
    }
    g.add(m);
    if (this.hairs) {
      const f = fur(this.hairs, this.joints),
        h = (this.fuzz = new T.Mesh(make(f.P, f.I, f.H), pk(fuzzMat(u, this.long, this.thin))));
      h.receiveShadow = true;
      g.add(h);
    }
    this.g = g;
    return this;
  }
  // the ball it all fits in, with room for loops that come loose
  reach() {
    const b = new T.Box3().setFromArray(this.O),
      s = b.getBoundingSphere(new T.Sphere());
    let far = 0;
    for (let i = 0; i < this.X.length; i += 3)
      far = Math.max(
        far,
        Math.hypot(this.X[i], this.X[i + 1], this.X[i + 2]),
        Math.hypot(this.Y[i], this.Y[i + 1], this.Y[i + 2]),
      );
    s.radius += far * 2;
    this.room = b.expandByScalar(far * 1.2);
    return s;
  }
  tint(i, c) {
    const a = this.A.aC;
    a.array[i * 3] = c.r;
    a.array[i * 3 + 1] = c.g;
    a.array[i * 3 + 2] = c.b;
    a.needsUpdate = true;
  }
  where(i, out) {
    i = clamp(Math.floor(i), 0, this.n - 1) * 3;
    return out.set(this.O[i], this.O[i + 1], this.O[i + 2]);
  }
}

/* loose yarn: a tube along points, which may move */
export class Strand {
  constructor(n, r, { sides = 6, kind = 'knit', shadow = true, colour = () => '#fff' } = {}) {
    const c = (n + 1) * (sides + 1),
      I = [];
    Object.assign(this, { n, r, sides });
    for (let i = 0; i < n; i++)
      for (let j = 0; j < sides; j++) {
        const a = i * (sides + 1) + j,
          b = a + sides + 1;
        I.push(a, b, a + 1, a + 1, b, b + 1);
      }
    const g = (this.geo = new T.BufferGeometry()),
      at = (k, s) => {
        const a = new T.BufferAttribute(new Float32Array(c * s), s);
        g.setAttribute(k, a);
        return a.array;
      };
    this.P = at('position', 3);
    this.Nr = at('normal', 3);
    this.Tn = at('aT', 3);
    this.S = at('aS', 2);
    this.C = at('color', 3);
    g.setIndex(I);
    this.mesh = new T.Mesh(g, wool(kind, false));
    this.mesh.castShadow = shadow;
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    this.paint(colour);
  }
  paint(f) {
    const k = this.sides + 1;
    for (let i = 0; i <= this.n; i++) {
      const c = f(i / this.n);
      _c.set(c.isColor ? c : col(c));
      for (let j = 0; j < k; j++) this.C.set([_c.r, _c.g, _c.b], (i * k + j) * 3);
    }
    this.geo.attributes.color.needsUpdate = true;
    return this;
  }
  // pts: flat array x,y,z of n + 1 places
  lay(pts, r = this.r) {
    const { n, sides, P, Nr, Tn, S } = this,
      k = sides + 1;
    let bx = 0,
      by = 1,
      bz = 0,
      s = 0;
    for (let i = 0; i <= n; i++) {
      const a = Math.max(0, i - 1) * 3,
        b = Math.min(n, i + 1) * 3,
        x = pts[i * 3],
        y = pts[i * 3 + 1],
        z = pts[i * 3 + 2];
      let tx = pts[b] - pts[a],
        ty = pts[b + 1] - pts[a + 1],
        tz = pts[b + 2] - pts[a + 2],
        l = Math.hypot(tx, ty, tz) || 1;
      tx /= l;
      ty /= l;
      tz /= l;
      const d = bx * tx + by * ty + bz * tz;
      bx -= tx * d;
      by -= ty * d;
      bz -= tz * d;
      l = Math.hypot(bx, by, bz);
      if (l < 1e-4) {
        bx = tz;
        by = 0;
        bz = -tx;
        l = Math.hypot(bx, bz) || 1;
      }
      bx /= l;
      by /= l;
      bz /= l;
      const cx = by * tz - bz * ty,
        cy = bz * tx - bx * tz,
        cz = bx * ty - by * tx;
      if (i) s += Math.hypot(x - pts[a], y - pts[a + 1], z - pts[a + 2]) / this.r;
      const R = typeof r === 'function' ? r(i / n) : r;
      for (let j = 0; j < k; j++) {
        const q = (j / sides) * TAU,
          c = Math.cos(q),
          e = Math.sin(q),
          nx = bx * c + cx * e,
          ny = by * c + cy * e,
          nz = bz * c + cz * e,
          o = (i * k + j) * 3;
        P[o] = x + nx * R;
        P[o + 1] = y + ny * R;
        P[o + 2] = z + nz * R;
        Nr[o] = nx;
        Nr[o + 1] = ny;
        Nr[o + 2] = nz;
        Tn[o] = tx;
        Tn[o + 1] = ty;
        Tn[o + 2] = tz;
        S[(i * k + j) * 2] = s;
        S[(i * k + j) * 2 + 1] = q;
      }
    }
    for (const a of ['position', 'normal', 'aT', 'aS']) this.geo.attributes[a].needsUpdate = true;
    return this;
  }
  show(f) {
    this.geo.setDrawRange(0, Math.floor(clamp(f) * this.n) * this.sides * 6);
  }
}
// a still piece of yarn through some points
export function along(pts, n, closed = false) {
  const c = new T.CatmullRomCurve3(
    pts.map((p) => (p.isVector3 ? p : V(...p))),
    closed,
    'centripetal',
  );
  c.arcLengthDivisions = Math.max(200, n);
  const o = new Float32Array((n + 1) * 3);
  for (let i = 0; i <= n; i++) {
    const p = c.getPointAt(i / n, _a);
    o.set([p.x, p.y, p.z], i * 3);
  }
  o.len = c.getLength();
  return o;
}
