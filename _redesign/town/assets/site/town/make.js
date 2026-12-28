/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The model maker's bench: one skin that knows plaster, tiles, tin, tar and glass, and the shapes a street is made of.
import * as T from '../kit/three.min.js';
import { clamp, mix, rng, TAU } from '../kit/shape.js';
import { V, at, ball, can, box, turn, pipe, paint, join, painted, geo } from '../kit/geo.js';
import { choose, lean, onlyInSight, together } from './spare.js';

// what a surface is made of
export const K = {
  plaster: 0,
  wall: 1,
  roof: 2,
  tile: 3,
  tin: 4,
  shop: 5,
  paving: 6,
  glass: 7,
  raw: 8,
  soil: 9,
  tar: 10,
  paint: 11,
  lawn: 12,
  sign: 13,
  matt: 14,
  shine: 15,
  lamp: 16,
  kolam: 17,
  water: 18,
  stripe: 19,
  cloth: 20,
};
export const U = {
  uNight: { value: 0 },
  uWet: { value: 0 },
  uTime: { value: 0 },
  uSigns: { value: null },
  uLamps: { value: null },
  uLift: { value: null },
  uSpan: { value: 176 },
  uParty: { value: 0 },
  uStop: { value: 0 },
};
const C = new T.Color(),
  N0 = V(),
  A = V(),
  B = V(),
  M3 = new T.Matrix3();

// Everything that stands still goes in here and is drawn in a few goes.
export class Heap {
  constructor() {
    this.P = [];
    this.N = [];
    this.U = [];
    this.C = [];
    this.M = [];
    // the triangles, in five lots: round things as they look close by, what lies level, rails and wires, all the rest,
    // and the round things from afar
    this.round = [];
    this.level = [];
    this.thin = [];
    this.rest = [];
    this.plain = [];
    this.I = this.rest;
  }
  quad(a, b, c, d, uv, colour, kind, seed = 0, id = 0) {
    // corners go round anticlockwise as you look at it
    const o = this.P.length / 3;
    A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    B.set(d[0] - a[0], d[1] - a[1], d[2] - a[2]);
    N0.copy(A).cross(B).normalize();
    C.set(colour);
    for (const [i, p] of [a, b, c, d].entries()) {
      this.P.push(p[0], p[1], p[2]);
      this.N.push(N0.x, N0.y, N0.z);
      this.U.push(uv[i][0], uv[i][1]);
      this.C.push(C.r, C.g, C.b);
      this.M.push(kind, seed, id);
    }
    (N0.y > 0.9999 ? this.level : this.I).push(o, o + 1, o + 2, o, o + 2, o + 3);
    if (kind === K.cloth) this.I.push(o, o + 2, o + 1, o, o + 3, o + 2);
  }
  // a wall from one corner to the next, seen from outside. across and up are how many windows and floors it has
  wall(a, b, y0, y1, colour, kind, seed = 0, id = 0, across = null, up = null) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = across ?? l,
      v = up ?? y1 - y0;
    this.quad(
      [b[0], y0, b[1]],
      [a[0], y0, a[1]],
      [a[0], y1, a[1]],
      [b[0], y1, b[1]],
      [
        [0, 0],
        [u, 0],
        [u, v],
        [0, v],
      ],
      colour,
      kind,
      seed,
      id,
    );
  }
  flat(x0, z0, x1, z1, y, colour, kind, seed = 0, id = 0) {
    this.quad(
      [x0, y, z1],
      [x1, y, z1],
      [x1, y, z0],
      [x0, y, z0],
      [
        [x0, z1],
        [x1, z1],
        [x1, z0],
        [x0, z0],
      ],
      colour,
      kind,
      seed,
      id,
    );
  }
  // a block. yaw turns it; top can be made of something else
  box(
    x,
    y,
    z,
    w,
    h,
    d,
    colour,
    kind,
    { seed = 0, id = 0, yaw = 0, top = kind, topc = colour, foot = false, across = null, up = null } = {},
  ) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw),
      q = (a, b) => [x + ((a * w) / 2) * c + ((b * d) / 2) * s, z - ((a * w) / 2) * s + ((b * d) / 2) * c],
      p = [q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)];
    if (Math.min(Math.max(w, h), Math.max(h, d), Math.max(w, d)) < 0.06) this.I = this.thin;
    for (let i = 0; i < 4; i++)
      this.wall(p[i], p[(i + 1) % 4], y, y + h, colour, kind, seed + i * 0.13, id, across, up);
    const f = (Y, l, k, cc) =>
      this.quad(
        ...l.map((j) => [p[j][0], Y, p[j][1]]),
        l.map((j) => [p[j][0], p[j][1]]),
        cc,
        k,
        seed,
        id,
      );
    f(y + h, [3, 2, 1, 0], top, topc);
    if (foot) f(y, [0, 1, 2, 3], kind, colour);
    this.I = this.rest;
  }
  // any made shape, painted one colour. If it has a plainer one to go with it, both go in
  add(g, m, ...look) {
    const e = m.elements;
    if (!g.plain || Math.hypot(e[0], e[1], e[2]) > g.upto) return this.pour(g, m, this.rest, ...look);
    this.pour(g, m, this.round, ...look);
    this.pour(g.plain, m, this.plain, ...look);
  }
  pour(g, m, into, colour, kind = K.shine, seed = 0, id = 0) {
    const p = g.attributes.position,
      n = g.attributes.normal,
      u = g.attributes.uv,
      k = g.attributes.color,
      o = this.P.length / 3;
    C.set(colour);
    M3.getNormalMatrix(m);
    for (let i = 0; i < p.count; i++) {
      A.fromBufferAttribute(p, i).applyMatrix4(m);
      B.fromBufferAttribute(n, i).applyMatrix3(M3).normalize();
      this.P.push(A.x, A.y, A.z);
      this.N.push(B.x, B.y, B.z);
      this.U.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0);
      k ? this.C.push(k.getX(i) * C.r, k.getY(i) * C.g, k.getZ(i) * C.b) : this.C.push(C.r, C.g, C.b);
      this.M.push(kind, seed, id);
    }
    if (g.index) for (const i of g.index.array) into.push(o + i);
    else for (let i = 0; i < p.count; i++) into.push(o + i);
  }
  put(g, x, y, z, yaw, s, colour, kind, seed = 0, id = 0) {
    this.add(
      g,
      PUT.compose(
        A2.set(x, y, z),
        Q2.setFromEuler(E2.set(0, yaw, 0)),
        Array.isArray(s) ? S2.set(...s) : S2.set(s, s, s),
      ),
      colour,
      kind,
      seed,
      id,
    );
  }
  // a flat shape with holes, laid level
  slab(poly, holes, y, colour, kind, seed = 0, id = 0) {
    const all = [poly, ...holes].flat(),
      tri = T.ShapeUtils.triangulateShape(
        poly.map((p) => new T.Vector2(...p)),
        holes.map((h) => h.map((p) => new T.Vector2(...p))),
      ),
      o = this.P.length / 3;
    C.set(colour);
    for (const [x, z] of all) {
      this.P.push(x, y, z);
      this.N.push(0, 1, 0);
      this.U.push(x, z);
      this.C.push(C.r, C.g, C.b);
      this.M.push(kind, seed, id);
    }
    for (const [a, b, c] of tri) {
      const [p, q, r] = [all[a], all[b], all[c]],
        s = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
      s < 0 ? this.level.push(o + a, o + b, o + c) : this.level.push(o + a, o + c, o + b);
    }
  }
  get size() {
    return this.P.length / 9;
  }
  mesh(mat, depth) {
    const g = new T.BufferGeometry(),
      f = (a, n) => new T.BufferAttribute(new Float32Array(a), n),
      { round, level, thin, rest, plain } = this;
    // The town has hundreds of thousands of vertices. Unit normals
    // and linear RGB both fit in two bytes per component. Keep exact
    // positions, texture coordinates and seeds, and any overbright paint.
    const normals = new Int16Array(this.N.length);
    for (let i = 0; i < normals.length; i++) normals[i] = Math.round(this.N[i] * 32767);
    const colours = this.C.every((v) => v >= 0 && v <= 1) ? new Uint16Array(this.C.length) : null;
    if (colours) for (let i = 0; i < colours.length; i++) colours[i] = Math.round(this.C[i] * 65535);
    g.setAttribute('position', f(this.P, 3));
    g.setAttribute('normal', new T.BufferAttribute(normals, 3, true));
    g.setAttribute('uv', f(this.U, 2));
    g.setAttribute('color', colours ? new T.BufferAttribute(colours, 3, true) : f(this.C, 3));
    g.setAttribute('aM', f(this.M, 3));

    // Leave the all-ones index free for WebGL's primitive restart.
    const Type = this.P.length / 3 <= 65535 ? Uint16Array : Uint32Array;
    const faces = [round, level, thin, rest, plain];
    const index = new Type(faces.reduce((n, set) => n + set.length, 0));
    let from = 0;
    for (const group of faces) {
      index.set(group, from);
      from += group.length;
    }
    g.setIndex(new T.BufferAttribute(index, 1));
    g.computeBoundingBox();
    const m = onlyInSight(new T.Mesh(g, mat), V(1, 8, 1)); // room for roofs that lift
    m.castShadow = m.receiveShadow = true;
    m.customDepthMaterial = depth;
    // the sun is always above, so what lies level has its lit side up and draws no shadow of its own
    const [a, b, c, d, e] = faces.map((l) => l.length);
    choose(m, {
      near: [0, a + b + c + d],
      away: [a, b + c + d + e],
      shadow: [a + b, c + d + e],
      awayShadow: [a + b + c, d + e],
    });
    this.P = this.N = this.U = this.C = this.M = null;
    this.round = this.level = this.thin = this.rest = this.plain = this.I = null;
    return m;
  }
}
const PUT = new T.Matrix4(),
  A2 = V(),
  S2 = V(),
  Q2 = new T.Quaternion(),
  E2 = new T.Euler();
export const place = (x, y, z, yaw = 0, s = 1, rx = 0, rz = 0) =>
  new T.Matrix4().compose(
    V(x, y, z),
    new T.Quaternion().setFromEuler(new T.Euler(rx, yaw, rz, 'YXZ')),
    Array.isArray(s) ? V(...s) : V(s, s, s),
  );

/* ---- light that people make: street lamps, shop fronts, windows. Worked out once into a small map of the town. ---- */
export function lampMap(lights, span) {
  const n = 768,
    c = document.createElement('canvas');
  c.width = c.height = n;
  const x = c.getContext('2d');
  x.fillStyle = '#000';
  x.fillRect(0, 0, n, n);
  x.globalCompositeOperation = 'lighter';
  for (const [lx, lz, r, col, k = 1] of lights) {
    const X = ((lx / span) * 0.5 + 0.5) * n,
      Y = ((lz / span) * 0.5 + 0.5) * n,
      R = (r / span) * 0.5 * n,
      g = x.createRadialGradient(X, Y, 0, X, Y, R);
    C.set(col);
    const s = (a) => `rgba(${(C.r * 255 * k) | 0},${(C.g * 255 * k) | 0},${(C.b * 255 * k) | 0},${a})`;
    g.addColorStop(0, s(1));
    g.addColorStop(0.25, s(0.62));
    g.addColorStop(0.6, s(0.17));
    g.addColorStop(1, s(0));
    x.fillStyle = g;
    x.fillRect(X - R, Y - R, R * 2, R * 2);
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.NoColorSpace;
  t.generateMipmaps = false;
  t.minFilter = T.LinearFilter;
  t.flipY = false;
  return t;
}
const LAMP = `uniform float uNight,uWet,uTime,uSpan;uniform sampler2D uLamps;vec3 lampAt(vec3 p){return texture2D(uLamps,p.xz/uSpan*.5+.5).rgb*exp(-max(p.y-3.2,0.)*.42)*uNight;}`;
// let any material be lit by the street lamps
export function lampLit(m, key = '') {
  const was = m.onBeforeCompile,
    k0 = m.customProgramCacheKey?.bind(m);
  m.onBeforeCompile = (sh, r) => {
    was?.call(m, sh, r);
    Object.assign(sh.uniforms, {
      uNight: U.uNight,
      uWet: U.uWet,
      uTime: U.uTime,
      uSpan: U.uSpan,
      uLamps: U.uLamps,
    });
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + LAMP)
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n{vec3 lw=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;totalEmissiveRadiance+=diffuseColor.rgb*lampAt(lw)*1.6;}',
      );
  };
  m.customProgramCacheKey = () => (k0 ? k0() : '') + 'lamp' + key;
  return m;
}

const NOISE = `float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
float aa(float e,float x,float w){return smoothstep(e-w,e+w,x);}float bx(vec2 p,vec2 a,vec2 b,vec2 w){vec2 s=smoothstep(a-w,a+w,p)*(1.-smoothstep(b-w,b+w,p));return s.x*s.y;}`;
const LIFTV = `uniform sampler2D uLift;vec4 liftOf(float id){return id<.5?vec4(0.):texelFetch(uLift,ivec2(int(id+.5),0),0);}`;
export function skin() {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 1 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        `#include <common>\nattribute vec3 aM;varying vec3 vA,vPw,vNw;varying vec2 vQ;uniform float uTime;${LIFTV}`,
      )
      .replace(
        '#include <begin_vertex>',
        `vec3 transformed=position;vA=aM;vQ=uv;vNw=normal;vec4 lf=liftOf(aM.z);if(aM.x>19.5&&aM.x<20.5){float k=1.-uv.y;transformed+=vec3(sin(uTime*2.1+position.x*.9+position.z*.6)*.1,0.,sin(uTime*2.9+position.x*1.7+position.z)*.22+.08)*k;transformed.y=mix(transformed.y,position.y+k*.0,0.);}vPw=transformed;transformed.y+=lf.x;transformed.xz+=lf.yz;`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vA,vPw,vNw;varying vec2 vQ;uniform sampler2D uSigns;uniform float uParty;${LAMP}${NOISE}
float sR=.85,sM=0.,sH=0.;vec3 sG=vec3(0.);
void windows(inout vec3 c,vec2 q,float seed){vec2 id=floor(q),f=q-id,w=fwidth(q)*.7+.0015;float k=h1(id+floor(seed*91.)*vec2(3.,7.)),style=floor(fract(seed*7.31)*4.),far=clamp(1.-(w.x-.02)*14.,0.,1.);
 float plinth=1.-aa(.3,q.y,w.y);c*=mix(1.,.72,plinth);
 // rain has run down from every sill for years
 float st=vn(vec2(q.x*13.+seed*40.,q.y*.9))*vn(vec2(q.x*31.,q.y*2.));c*=1.-.34*st*smoothstep(1.,.2,f.y);c*=.9+.2*fb(vPw.xz*.7+vPw.yy*.9+seed*9.);c*=1.-.25*smoothstep(.12,.0,f.y)*vn(vec2(q.x*7.,id.y));
 vec2 lo=vec2(.24,.3),hi=vec2(.76,.79);if(style==1.){lo.x=.18;hi.x=.82;}if(style==2.){lo.y=.24;}float vent=step(.93,k),blank=step(k,.1);if(vent>.5){lo=vec2(.4,.6);hi=vec2(.6,.79);}if(blank>.5)return;
 float sill=bx(f,vec2(lo.x-.05,lo.y-.035),vec2(hi.x+.05,lo.y),w);c=mix(c,vec3(.62,.6,.56),sill*.8);sH+=.05*sill;
 float in_=bx(f,lo,hi,w);if(in_<.003)return;vec2 g=(f-lo)/(hi-lo),gw=w/(hi-lo);vec3 fr=style==0.?vec3(.86,.84,.78):style==1.?vec3(.2,.1,.05):style==2.?vec3(.1,.22,.16):vec3(.75);float n=style==1.?3.:2.,mx=abs(fract(g.x*n+.5)-.5)/n;
 float frame=1.-(1.-smoothstep(.03+gw.x,.03-gw.x,mx))*bx(g,vec2(.05,.06),vec2(.95,.94),gw)*(1.-smoothstep(.022+gw.y,.022-gw.y,abs(g.y-.7)));
 float r=h1(id*1.7+seed*31.),cu=smoothstep(.05,-.05,min(g.x,1.-g.x)-(.12+.36*r)),fold=.7+.3*sin(g.x*60.);vec3 cc=mix(vec3(.75,.2,.12),mix(vec3(.85,.7,.35),vec3(.2,.42,.5),step(.6,r)),step(.3,r))*fold;
 vec3 gl=mix(vec3(.035,.045,.055),cc*.5,cu*.8);float up=smoothstep(.8,1.,g.y)+smoothstep(.1,0.,g.x);gl*=1.-.5*min(up,1.);
 float bars=max(smoothstep(.1+gw.x*7.,.02,abs(fract(g.x*7.)-.5)*.5),smoothstep(.12+gw.y*4.,.02,abs(fract(g.y*4.)-.5)*.5))*far;gl=mix(gl,fr*.55,bars*.75);
 float on=step(.42,h1(id*2.3+seed*53.));vec3 warm=mix(vec3(1.,.6,.24),vec3(1.,.82,.55),r);if(r>.86)warm=vec3(.35,.6,1.)*(.7+.3*sin(uTime*9.+r*40.)*sin(uTime*5.3));sG+=in_*(1.-frame)*uNight*on*mix(warm,warm*cc*1.6,cu*.8)*(1.-.55*bars)*1.5;
 c=mix(c,mix(gl,fr,frame),in_);sR=mix(sR,mix(.13,.6,max(frame,bars*.7)),in_);sH-=in_*(1.-frame*.8)*.09;}
void shops(inout vec3 c,vec2 q,float seed){vec2 id=floor(q),f=q-id,w=fwidth(q)*.7+.002;float k=h1(id+floor(seed*77.)),o=bx(f,vec2(.06,.02),vec2(.94,.8),w);vec2 g=(f-vec2(.06,.02))/vec2(.88,.78);c*=.8+.2*fb(vPw.xz+vPw.yy);if(k<.24){float rib=sin(g.y*110.);vec3 s=mix(vec3(.25,.4,.5),mix(vec3(.6,.6,.58),vec3(.35,.5,.3),step(.16,k)),step(.08,k))*(.85+.15*fb(g*vec2(5.,2.)+k*9.));c=mix(c,s*(1.+.1*rib),o);sR=mix(sR,.45,o);sM=mix(sM,.4,o);sH+=o*rib*.012;return;}
 vec2 s=g*vec2(13.,5.),si=floor(s),sf=fract(s);float ck=h1(si+k*37.);vec3 goods=.55+.45*cos(6.283*(ck+vec3(0.,.33,.6)));goods*=mix(.35,1.,step(sf.y,.5+.4*h1(si+3.)))*(.6+.4*smoothstep(0.,.15,min(sf.x,1.-sf.x)));vec3 shelf=mix(goods*.6,vec3(.25,.16,.09),aa(.88,sf.y,.06));float deep=smoothstep(1.1,.2,g.y)*.6+.35;float ctr=1.-aa(.2,g.y,.01);shelf=mix(shelf,mix(vec3(.3,.18,.1),vec3(.5,.5,.48),step(.5,k))*(.8+.2*vn(g*30.)),ctr);
 c=mix(c,shelf*deep*(1.-.35*smoothstep(.75,1.,g.y)),o);sG+=o*c*vec3(1.,.8,.52)*(uNight*2.6+.10);sR=mix(sR,.55,o);sH-=o*.1;}
void curtain(inout vec3 c,vec2 q,float seed){vec2 id=floor(q),f=q-id,w=fwidth(q)*.8+.004;float mu=1.-bx(f,vec2(.05,.05),vec2(.95,.93),w),k=h1(id+seed*17.);vec3 g=mix(vec3(.02,.06,.075),vec3(.045,.1,.11),k);c=mix(g,vec3(.5,.52,.53),mu);sR=mix(.05+.05*k,.4,mu);sM=.55*(1.-mu);sH-=.03*(1.-mu);sG+=(1.-mu)*uNight*step(.52,h1(id*vec2(.34,1.)+seed*11.+floor(id.x*.25)))*vec3(.9,.92,.8)*(.55+.45*k);}
void tiles(inout vec3 c,vec2 q){float row=floor(q.y/.3);vec2 p=vec2(q.x/.24+mod(row,2.)*.5,q.y/.3),i=floor(p),f=p-i;float k=h1(i),w=clamp(1.2-fwidth(p.y)*1.4,0.,1.);sH+=w*(.05*sin(f.x*3.1416)+.05*f.y);c*=mix(.62,1.22,k);c=mix(c,vec3(.13,.13,.08),.6*smoothstep(.5,.75,fb(q*1.1)));c*=mix(1.,.55+.45*smoothstep(0.,.2,f.y),w);}
`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{vec3 c=diffuseColor.rgb,P=vPw;float kd=floor(vA.x+.5),sd=vA.y;vec2 q=vQ;float up=smoothstep(.55,.95,vNw.y);
if(kd==1.)windows(c,q,sd);else if(kd==5.)shops(c,q,sd);else if(kd==7.)curtain(c,q,sd);else if(kd==3.)tiles(c,q);
else if(kd==0.){c*=.86+.24*fb(P.xz*1.3+P.yy);c*=1.-.3*vn(vec2((P.x+P.z)*5.,P.y*.7))*vn(vec2((P.x-P.z)*11.,P.y));}
else if(kd==2.){float n=fb(P.xz*.55+sd*9.),n2=fb(P.xz*2.3);c*=.82+.3*n;c=mix(c,c*vec3(.55,.54,.5),.75*smoothstep(.52,.72,n));c*=.92+.16*n2;vec2 j=abs(fract(P.xz/1.2)-.5),w=fwidth(P.xz)/1.2+.012;c*=1.-.16*(1.-(1.-smoothstep(.5-w.x,.5,j.x))*(1.-smoothstep(.5-w.y,.5,j.y)));sH+=.01*n2;}
else if(kd==4.){float s=sin(q.x*26.),f=clamp(1.3-fwidth(q.x)*9.,0.,1.);sH+=.028*s*f;float ru=smoothstep(.5,.72,fb(P.xz*1.2+sd*7.)+.12*vn(P.xz*9.));c=mix(c,vec3(.24,.09,.035),ru*.8);sR=mix(.42,.9,ru);sM=.55*(1.-ru);}
else if(kd==6.){vec2 g=P.xz/vec2(.4,.4);vec2 i=floor(g),f=abs(g-i-.5);float k=h1(i),w=clamp(1.1-fwidth(g.x)*1.2,0.,1.),e=smoothstep(.4,.48,max(f.x,f.y));c*=mix(1.,.82+.3*k,w);c*=mix(1.,1.-.45*e,w);sH-=.02*e*w;c*=.75+.4*fb(P.xz*.6);c=mix(c,vec3(.2,.12,.07),.35*smoothstep(.55,.8,fb(P.xz*.9+4.)));}
else if(kd==8.){c*=.8+.35*fb(P.xz*.8+P.yy*1.4);c*=1.-.4*vn(vec2((P.x+P.z)*3.,P.y*.35))*smoothstep(.4,.8,vn(vec2((P.x-P.z)*7.,P.y*.2)));}
else if(kd==9.){float n=fb(P.xz*.5),m=fb(P.xz*3.1);c*=.7+.5*m;c=mix(c,vec3(.09,.115,.03),smoothstep(.46,.62,n)*.8*(.6+.6*m));sH+=.05*m+.03*vn(P.xz*9.);sR=.97;}
else if(kd==10.){float m=fb(P.xz*.33),f=vn(P.xz*14.);c*=.82+.3*m+.16*(f-.5);float pt=smoothstep(.66,.68,vn(P.xz*.21+3.))*step(.4,vn(floor(P.xz*.5)));c*=1.-.22*pt;c=mix(c,vec3(.17,.115,.075),.5*smoothstep(.56,.78,fb(P.xz*.45+11.)));sH+=.012*f;sR=.9;}
else if(kd==11.){float wr=smoothstep(.3,.62,vn(P.xz*3.7)+.35*vn(P.xz*17.));c=mix(vec3(.06),c,.35+.6*wr);}
else if(kd==12.){float s=fb(P.xz*.32),b=vn(P.xz*8.)*.6+vn(P.xz*21.)*.4;c*=.55+.9*b;c=mix(c,vec3(.3,.18,.085)*(.7+.5*b),smoothstep(.5,.72,s));sH+=.05*b;sR=.97;}
else if(kd==13.){vec4 s=texture2D(uSigns,q);c=s.rgb*s.rgb;sR=.42;sG+=c*uNight*(.35+.75*fract(sd*5.7));}
else if(kd==14.){c*=.9+.2*vn(P.xz*3.+P.yy*3.);sR=.9;}else if(kd==15.){c*=.9+.16*vn(P.xz*2.+P.yy*2.);sR=.34;}
else if(kd==16.){sG+=c*(uNight*mix(5.,2.2,sd)+.04);sR=.4;}
else if(kd==17.){vec2 p=q*2.-1.;float r=length(p),a=atan(p.y,p.x),l=smoothstep(.05,.02,abs(r-.62-.22*cos(a*8.)))+smoothstep(.05,.02,abs(r-.34-.12*cos(a*8.+3.14)))+smoothstep(.09,.06,length(vec2(fract(a/6.283*16.)-.5,(r-.9)*4.))*.5);vec3 k=mix(vec3(.9),.5+.5*cos(6.283*(r*1.3+vec3(.0,.35,.62))),step(r,.6)*.8);if(l<.4&&r>.33)discard;c=k*(.8+.3*vn(P.xz*20.));}
else if(kd==18.){sR=.04;c=mix(c,vec3(.05,.16,.13),.5);sH+=.02*sin(P.x*3.+uTime*1.3)*sin(P.z*2.4-uTime);}
else if(kd==19.){float s=step(.5,fract(q.x/.8+q.y*0.));c=mix(vec3(.02),vec3(.85,.62,.04),s)*(.8+.3*vn(P.xz*4.));}
else if(kd==20.){if(uWet>.18+.4*fract(sd*7.7))discard;float t=fract(sd*13.7),b=sin(q.y*38.)*.5+.5,ck=step(.5,fract(q.x*6.))+step(.5,fract(q.y*6.));if(t<.25)c=mix(c,c*c*.5,step(.6,b));else if(t<.45)c=mix(c,vec3(.9),.5*ck);else if(t<.7)c=mix(c,vec3(.85,.55,.08),step(q.y,.12)+step(.92,q.y));sR=.9;}
// rain: everything darkens, and level ground keeps the water
if(uWet>0.&&vA.z>-.5){float pud=0.;if(up>.4&&kd!=12.&&kd!=18.&&kd!=13.){float n=fb(P.xz*.27+2.)+.22*fb(P.xz*1.7);pud=smoothstep(.62,.74,n+.13*uWet-.03*float(kd==2.)-.13*float(kd==2.))*uWet*(kd==10.?1.:.7);if(kd==9.||kd==3.||kd==20.)pud*=.4;}c*=mix(1.,.56,uWet*(.45+.55*up));sR=mix(sR,sR*.5,uWet*(.3+.7*up));if(pud>0.){vec2 g=P.xz*2.6;float r=0.;for(int i=0;i<2;i++){vec2 id=floor(g),f=fract(g)-.5;float t=fract(uTime*1.1+h1(id)),d=length(f-(vec2(h1(id+3.),h1(id+7.))-.5)*.5);r+=sin(d*48.-t*22.)*smoothstep(.45*t,.45*t-.12,d)*(1.-t);g=g*1.37+5.;}c=mix(c,vec3(.018,.02,.022),pud*.8);sR=mix(sR,.03,pud);sH=mix(sH,r*.012*step(.3,uWet),pud);}}
if(kd==2.&&vA.z>.5&&vA.z<10.5)sG+=c*uNight*vec3(1.,.7,.4)*.42;
if(vA.z<-.5)sG+=c*(uNight*.95+.06)*vec3(1.,.8,.56);
diffuseColor.rgb=c;}`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=sR;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=sM;')
      .replace(
        '#include <normal_fragment_maps>',
        '{vec3 s=-vViewPosition,a=dFdx(s),b=dFdy(s);float hx=dFdx(sH),hy=dFdy(sH);vec3 r1=cross(b,normal),r2=cross(normal,a);float d=dot(a,r1);float lim=length(a)*1.4;hx=clamp(hx,-lim,lim);hy=clamp(hy,-lim,lim);normal=normalize(abs(d)*normal-sign(d)*(hx*r1+hy*r2));}',
      )
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=sG+diffuseColor.rgb*lampAt(vPw)*1.6;',
      );
  };
  m.customProgramCacheKey = () => 'townskin';
  const d = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
  d.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLift: U.uLift });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aM;' + LIFTV)
      .replace(
        '#include <begin_vertex>',
        'vec3 transformed=position;vec4 lf=liftOf(aM.z);transformed.y+=lf.x;transformed.xz+=lf.yz;',
      );
  };
  d.customProgramCacheKey = () => 'towndepth';
  return { mat: m, depth: d };
}

/* ---- shapes ---- */
export const area = (p) => {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s / 2;
};
export function inset(p, d) {
  const n = p.length,
    s = Math.sign(area(p)),
    out = [];
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n],
      b = p[i],
      c = p[(i + 1) % n],
      u = [b[0] - a[0], b[1] - a[1]],
      v = [c[0] - b[0], c[1] - b[1]],
      lu = Math.hypot(...u) || 1,
      lv = Math.hypot(...v) || 1,
      n1 = [(-u[1] / lu) * s, (u[0] / lu) * s],
      n2 = [(-v[1] / lv) * s, (v[0] / lv) * s],
      m = [n1[0] + n2[0], n1[1] + n2[1]],
      k = Math.max(0.35, (m[0] * m[0] + m[1] * m[1]) / 2);
    out.push([b[0] + (m[0] / k) * d, b[1] + (m[1] / k) * d]);
  }
  return out;
}
export const inside = (p, x, y) => {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if (
      p[i][1] > y !== p[j][1] > y &&
      x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]
    )
      c = !c;
  return c;
};
export function rounded(pts, n = 5) {
  const out = [],
    N = pts.length;
  pts.forEach((p, i) => {
    const r = p[2] || 0;
    if (!r) return out.push([p[0], p[1]]);
    const a = pts[(i + N - 1) % N],
      c = pts[(i + 1) % N],
      la = Math.hypot(a[0] - p[0], a[1] - p[1]),
      lc = Math.hypot(c[0] - p[0], c[1] - p[1]),
      s = [p[0] + ((a[0] - p[0]) / la) * r, p[1] + ((a[1] - p[1]) / la) * r],
      e = [p[0] + ((c[0] - p[0]) / lc) * r, p[1] + ((c[1] - p[1]) / lc) * r];
    for (let k = 0; k <= n; k++) {
      const t = k / n,
        q = 1 - t;
      const d = q * q + 2 * q * t * 0.707 + t * t;
      out.push([
        (q * q * s[0] + 1.414 * q * t * p[0] + t * t * e[0]) / d,
        (q * q * s[1] + 1.414 * q * t * p[1] + t * t * e[1]) / d,
      ]);
    }
  });
  return out;
}

// The letters of the name, as the ground plans of buildings: width, height, thickness.
export function plan(ch, W, H, t) {
  const r = Math.min(t * 1.25, W * 0.32),
    q = t * 0.34;
  let o,
    h = [];
  if (ch === 'P' || ch === 'R') {
    const b = H * (ch === 'P' ? 0.62 : 0.56);
    o =
      ch === 'P'
        ? [
            [0, 0],
            [W, 0, r],
            [W, b, r],
            [t, b],
            [t, H],
            [0, H],
          ]
        : [
            [0, 0],
            [W - 0.3, 0, r],
            [W - 0.3, b, r],
            [W * 0.72, b],
            [W, H],
            [W - t * 1.18, H],
            [t + 0.5, b + 0.2],
            [t, b + 0.2],
            [t, H],
            [0, H],
          ];
    h = [
      [
        [t, t * 0.92],
        [W - t - (ch === 'R' ? 0.3 : 0), t * 0.92, q],
        [W - t - (ch === 'R' ? 0.3 : 0), b - t * 0.92, q],
        [t, b - t * 0.92],
      ],
    ];
  }
  if (ch === 'A' || ch === 'V') {
    const a = t * 0.5,
      th = t * 1.1,
      L = (v) => (W / 2 - a) * (1 - v / H) + th,
      c0 = H * 0.64,
      c1 = c0 + t * 0.86,
      ap = H * (1 - (W / 2 - th) / (W / 2 - a));
    if (ch === 'A') {
      o = [
        [W / 2 - a, 0],
        [W / 2 + a, 0],
        [W, H],
        [W - th, H],
        [W - L(c1), c1],
        [L(c1), c1],
        [th, H],
        [0, H],
      ];
      h = [
        [
          [W / 2, ap],
          [W - L(c0), c0],
          [L(c0), c0],
        ],
      ];
    } else
      o = [
        [0, 0],
        [th, 0],
        [W / 2, H - ap],
        [W - th, 0],
        [W, 0],
        [W / 2 + a, H],
        [W / 2 - a, H],
      ];
  }
  if (ch === 'N') {
    let e = H * 0.3;
    for (let i = 0; i < 30; i++) {
      const s = (H - e) / (W - 2.15 * t),
        c = 1 / Math.hypot(1, s);
      e += (t * 1.04 - (e + 0.15 * t * s) * c) * 0.7;
    }
    o = [
      [0, 0],
      [t * 1.15, 0],
      [W - t, H - e],
      [W - t, 0],
      [W, 0],
      [W, H],
      [W - t * 1.15, H],
      [t, e],
      [t, H],
      [0, H],
    ];
  }
  if (ch === 'G')
    o = [
      [0, 0, r],
      [W, 0, r],
      [W, t * 1.5],
      [W - t, t * 1.5],
      [W - t, t, q],
      [t, t, q],
      [t, H - t, q],
      [W - t, H - t, q],
      [W - t, H * 0.46 + t * 0.9],
      [W * 0.5, H * 0.46 + t * 0.9],
      [W * 0.5, H * 0.46],
      [W, H * 0.46],
      [W, H, r],
      [0, H, r],
    ];
  return { outer: rounded(o), holes: h.map((k) => rounded(k, 3)) };
}

/* ---- things made from a side view: x is forward, y is up ---- */
export function side(pts, wide, { r = 0.05, seg = 2, hole } = {}) {
  const s = new T.Shape(pts.map((p) => new T.Vector2(...p)));
  if (hole) s.holes.push(new T.Path(hole.map((p) => new T.Vector2(...p))));
  const g = new T.ExtrudeGeometry(s, {
    depth: Math.max(0.01, wide - r * 2),
    bevelEnabled: r > 0,
    bevelSize: r,
    bevelThickness: r,
    bevelOffset: -r,
    bevelSegments: seg,
    curveSegments: 4,
  });
  g.translate(0, 0, -(wide - r * 2) / 2);
  g.rotateY(-Math.PI / 2);
  return g;
}
/* the shapes a vehicle and its driver are put together from. few: the same with fewer sides, for the far side of town */
function parts(few) {
  const n = (k, least = 5) => (few ? Math.max(least, Math.round(k * 0.45)) : k),
    tube = (a, b, h, k, open) => can(a, b, h, n(k, 7), open),
    globe = (r, a, b) => lean(ball(r, n(a), n(b, 3))),
    ring = (R, r, a, b) => new T.TorusGeometry(R, r, n(a, 3), n(b, 10)),
    rod = (pts, r, a, steps) => pipe(pts, r, n(a, 3), n(steps, Math.min(steps, 2))),
    block = (w, h, d, r, seg) => box(w, h, d, r, n(seg, 1)),
    cut = (pts, wide, o = {}) => side(pts, wide, { ...o, seg: few ? 1 : o.seg });
  const wheel = (x, y, z, r, w) => [
    paint(at(tube(r, r, w, 18), x, y, z, 0, 0, Math.PI / 2), '#17171a', 0.85),
    paint(at(tube(r * 0.55, r * 0.55, w + 0.02, 14), x, y, z, 0, 0, Math.PI / 2), '#b9bcc0', 0.35, 0.7),
  ];
  const man = (x, y, z, top, legs, o = {}) => {
    const s = '#6d3f22',
      L = [];
    const cap = (a, b, r, c) => {
      const p = V(...a),
        q = V(...b),
        d = q.clone().sub(p),
        g = lean(new T.CapsuleGeometry(r, d.length(), n(3, 1), n(7, 4)));
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
      const m = p.add(V(...b)).multiplyScalar(0.5);
      g.translate(m.x + x, m.y + y, m.z + z);
      L.push(paint(g, c, 0.8));
    };
    const h = o.hold || [0.2, 0.42, 0.42];
    cap([0, 0.05, 0], [0, 0.48, 0.03], 0.15, top);
    cap([0, 0.62, 0.05], [0, 0.74, 0.06], 0.09, s);
    L.push(
      paint(at(globe(0.115, 10, 8), x, y + 0.78, z + 0.03), o.helmet || '#14110f', o.helmet ? 0.3 : 0.8),
    );
    for (const e of [-1, 1]) {
      cap([e * 0.18, 0.47, 0.03], [e * 0.24, 0.26, 0.2], 0.05, top);
      cap([e * 0.24, 0.26, 0.2], [e * h[0], h[1], h[2]], 0.042, s);
      cap([e * 0.09, 0.02, 0.05], [e * 0.12, -0.02, 0.42], 0.075, legs);
      cap([e * 0.12, -0.02, 0.42], [e * 0.12, -0.4, 0.4], 0.055, legs);
    }
    return L;
  };
  return { tube, globe, ring, rod, block, cut, wheel, man };
}
function fleet(few) {
  const { tube, globe, ring, rod, block, cut, wheel, man } = parts(few),
    mk = (list) => join(list),
    quad = (w, h, x, y, z, rx = 0, ry = 0) => at(new T.PlaneGeometry(w, h), x, y, z, rx, ry);
  const auto = mk(
    [
      // green and yellow, three wheels
      paint(
        cut(
          [
            [-1.28, 0.34],
            [-1.3, 0.98],
            [-0.3, 0.98],
            [-0.22, 0.5],
            [0.3, 0.46],
            [0.34, 0.34],
          ],
          1.26,
        ),
        '#1c7a3c',
        0.35,
      ),
      paint(
        cut(
          [
            [0.28, 0.3],
            [0.3, 0.46],
            [0.5, 0.5],
            [0.55, 1.02],
            [0.74, 1.04],
            [1.0, 0.82],
            [1.14, 0.52],
            [1.1, 0.32],
          ],
          0.92,
          { r: 0.12, seg: 3 },
        ),
        '#1c7a3c',
        0.32,
      ),
      paint(
        cut(
          [
            [-1.32, 0.96],
            [-1.31, 1.42],
            [-1.14, 1.66],
            [-0.8, 1.73],
            [0.42, 1.73],
            [0.7, 1.62],
            [0.68, 1.55],
            [0.4, 1.64],
            [-0.78, 1.64],
            [-1.06, 1.58],
            [-1.22, 1.4],
            [-1.23, 0.96],
          ],
          1.3,
          { r: 0.04 },
        ),
        '#f2b705',
        0.6,
      ),
      ...[-1, 1].map((s) =>
        paint(at(new T.BoxGeometry(0.03, 0.5, 0.62), s * 0.63, 1.3, -0.92), '#e6ac04', 0.6),
      ),
      paint(at(new T.BoxGeometry(1.1, 0.6, 0.03), 0, 1.3, 0.62, -0.26), '#0b1013', 0.08, 0.3),
      paint(at(new T.BoxGeometry(1.14, 0.05, 0.05), 0, 1.0, 0.72), '#101214', 0.5),
      ...[-1, 1].map((s) =>
        paint(rod([V(s * 0.6, 0.98, 0.62), V(s * 0.6, 1.64, 0.46)], 0.028, 6, 2), '#141414', 0.5),
      ),
      paint(at(new T.BoxGeometry(1.1, 0.3, 0.4), 0, 0.66, -0.86), '#3a1512', 0.6),
      paint(at(new T.BoxGeometry(1.1, 0.55, 0.1), 0, 1.02, -1.1), '#3a1512', 0.6),
      ...man(0, 0.72, 0.1, '#a98b52', '#a98b52', { hold: [0.22, 0.4, 0.46] }),
      paint(at(globe(0.12, 12, 8), 0, 0.84, 1.04), '#fff1cc', 0.2, 0, 1),
      paint(at(ring(0.12, 0.022, 6, 14), 0, 0.84, 1.06), '#d9dcde', 0.2, 0.9),
      ...[-1, 1].map((s) =>
        paint(at(new T.BoxGeometry(0.12, 0.07, 0.03), s * 0.5, 0.84, -1.33), '#ff2a14', 0.3, 0, 1),
      ),
      paint(quad(0.5, 0.12, 0, 0.58, -1.335, 0, Math.PI), '#ffd21c', 0.5),
      paint(at(new T.BoxGeometry(1.27, 0.06, 1.02), 0, 0.72, -0.8), '#f2b705', 0.4),
      ...[-1, 1].map((s) => paint(at(globe(0.07, 8, 6), s * 0.66, 1.12, 0.7), '#c9ccce', 0.15, 0.9)),
      wheel(0, 0.24, 0.86, 0.24, 0.13),
      wheel(0.52, 0.24, -0.82, 0.24, 0.15),
      wheel(-0.52, 0.24, -0.82, 0.24, 0.15),
    ].flat(),
  );
  const car = mk(
    [
      paint(
        cut(
          [
            [-1.9, 0.3],
            [-1.95, 0.72],
            [-1.75, 0.86],
            [-0.95, 0.92],
            [0.75, 0.92],
            [1.62, 0.76],
            [1.88, 0.58],
            [1.88, 0.3],
          ],
          1.62,
          { r: 0.1, seg: 3 },
        ),
        '#ffffff',
        0.22,
        0.1,
      ),
      paint(
        cut(
          [
            [-1.62, 0.84],
            [-1.28, 1.36],
            [-0.9, 1.44],
            [0.18, 1.44],
            [0.86, 0.9],
          ],
          1.44,
          { r: 0.1, seg: 3 },
        ),
        '#0c1114',
        0.08,
        0.3,
      ),
      paint(
        cut(
          [
            [-1.2, 1.36],
            [-0.88, 1.47],
            [0.16, 1.47],
            [0.32, 1.36],
          ],
          1.34,
          { r: 0.05 },
        ),
        '#ffffff',
        0.22,
        0.1,
      ),
      ...[-1, 1].flatMap((s) => [
        paint(at(new T.BoxGeometry(0.3, 0.13, 0.06), s * 0.56, 0.66, 1.86), '#fff3d6', 0.15, 0, 1),
        paint(at(new T.BoxGeometry(0.24, 0.16, 0.06), s * 0.6, 0.7, -1.94), '#ff2410', 0.25, 0, 1),
        wheel(s * 0.74, 0.3, 1.16, 0.3, 0.18),
        wheel(s * 0.74, 0.3, -1.16, 0.3, 0.18),
        paint(at(globe(0.09, 8, 6), s * 0.86, 0.98, 0.62), '#ffffff', 0.25),
      ]),
      paint(at(new T.BoxGeometry(1.5, 0.12, 0.06), 0, 0.4, 1.88), '#15171a', 0.5),
      paint(quad(0.5, 0.12, 0, 0.5, -1.965, 0, Math.PI), '#f4f4ee', 0.5),
    ].flat(),
  );
  const bus = mk(
    [
      paint(at(block(2.36, 2.3, 8.6, 0.16, 2), 0, 1.72, 0), '#e9edf0', 0.35),
      paint(at(block(2.4, 0.62, 8.64, 0.1, 2), 0, 0.86, 0), '#1f63b5', 0.35),
      paint(at(block(2.39, 0.1, 8.63, 0.04, 1), 0, 1.24, 0), '#e8a317', 0.4),
      paint(at(block(2.1, 0.16, 7.6, 0.07, 1), 0, 2.92, 0), '#cfd6da', 0.5),
      ...[-1, 1].flatMap((s) =>
        Array.from({ length: 7 }, (_, i) =>
          paint(
            at(new T.BoxGeometry(0.03, 0.78, 0.94), s * 1.185, 1.9, -3.4 + i * 1.08),
            '#10171b',
            0.08,
            0.3,
          ),
        ),
      ),
      ...[-2.3, 2.9].map((z) =>
        paint(at(new T.BoxGeometry(0.04, 1.9, 0.86), -1.2, 1.36, z), '#26343c', 0.15, 0.2),
      ),
      paint(at(new T.BoxGeometry(2.1, 1.1, 0.04), 0, 1.72, 4.31), '#0e1519', 0.06, 0.3),
      paint(at(new T.BoxGeometry(1.9, 0.8, 0.04), 0, 1.86, -4.31), '#0e1519', 0.06, 0.3),
      paint(at(new T.BoxGeometry(1.7, 0.3, 0.06), 0, 2.56, 4.32), '#ff9a1e', 0.4, 0, 0.9),
      paint(at(new T.BoxGeometry(1.7, 0.26, 0.06), 0, 2.52, -4.32), '#ff9a1e', 0.4, 0, 0.9),
      ...[-1, 1].flatMap((s) => [
        paint(at(new T.BoxGeometry(0.34, 0.2, 0.06), s * 0.86, 0.78, 4.33), '#fff3d6', 0.15, 0, 1),
        paint(at(new T.BoxGeometry(0.2, 0.3, 0.06), s * 1, 0.9, -4.33), '#ff2410', 0.25, 0, 1),
        wheel(s * 1.05, 0.46, 2.75, 0.46, 0.28),
        wheel(s * 1.05, 0.46, -2.55, 0.46, 0.3),
        paint(
          rod([V(s * 1.05, 2.4, 4.3), V(s * 1.36, 2.36, 4.5), V(s * 1.38, 2.0, 4.5)], 0.035, 5, 6),
          '#15181a',
          0.5,
        ),
      ]),
      paint(at(new T.BoxGeometry(2.3, 0.22, 0.1), 0, 0.5, 4.33), '#22282c', 0.6),
    ].flat(),
  );
  const scooter = mk(
    [
      paint(
        cut(
          [
            [-0.72, 0.5],
            [-0.66, 0.74],
            [-0.1, 0.74],
            [-0.02, 0.5],
            [0.02, 0.3],
            [0.34, 0.28],
            [0.4, 0.34],
            [0.1, 0.36],
            [0.06, 0.52],
          ],
          0.34,
          { r: 0.06 },
        ),
        '#ffffff',
        0.25,
        0.1,
      ),
      paint(
        cut(
          [
            [0.36, 0.3],
            [0.3, 0.92],
            [0.42, 1.0],
            [0.5, 0.9],
            [0.52, 0.4],
          ],
          0.36,
          { r: 0.05 },
        ),
        '#ffffff',
        0.25,
        0.1,
      ),
      paint(
        cut(
          [
            [-0.62, 0.74],
            [-0.62, 0.82],
            [0, 0.82],
            [0.02, 0.74],
          ],
          0.28,
          { r: 0.03 },
        ),
        '#15130f',
        0.7,
      ),
      paint(rod([V(-0.3, 1.02, 0.3), V(0, 0.98, 0.42), V(0.3, 1.02, 0.3)], 0.025, 5, 6), '#1b1d1f', 0.5),
      paint(at(globe(0.075, 8, 6), 0, 0.92, 0.5), '#fff3d6', 0.15, 0, 1),
      paint(at(new T.BoxGeometry(0.16, 0.06, 0.04), 0, 0.66, -0.74), '#ff2410', 0.3, 0, 1),
      wheel(0, 0.22, 0.56, 0.22, 0.1),
      wheel(0, 0.22, -0.52, 0.22, 0.1),
    ].flat(),
  );
  const rider = mk(man(0, 0.84, -0.12, '#ffffff', '#23314a', { hold: [0.28, 0.2, 0.4], helmet: '#c7ccd2' })),
    pillion = mk(man(0, 0.86, -0.46, '#ffffff', '#3a2430', { hold: [0.12, 0.3, 0.3] }));
  const cycle = mk(
    [
      ...[-0.5, 0.5].flatMap((z) => [
        paint(at(ring(0.32, 0.022, 5, 20), 0, 0.34, z, 0, Math.PI / 2), '#17171a', 0.8),
      ]),
      ...[
        [
          [0, 0.34, -0.5],
          [0, 0.84, -0.18],
        ],
        [
          [0, 0.84, -0.18],
          [0, 0.86, 0.36],
        ],
        [
          [0, 0.86, 0.36],
          [0, 0.34, 0.5],
        ],
        [
          [0, 0.34, -0.5],
          [0, 0.34, 0],
        ],
        [
          [0, 0.34, 0],
          [0, 0.84, 0.34],
        ],
        [
          [0, 0.34, 0],
          [0, 0.88, -0.2],
        ],
      ].map(([a, b]) => paint(rod([V(...a), V(...b)], 0.022, 5, 1), '#17523a', 0.4)),
      paint(rod([V(-0.24, 1.0, 0.28), V(0, 0.98, 0.38), V(0.24, 1.0, 0.28)], 0.018, 5, 5), '#888', 0.3, 0.8),
      ...man(0, 0.92, -0.2, '#ffffff', '#4a4a4a', { hold: [0.22, 0.14, 0.46] }),
      paint(at(tube(0.24, 0.2, 0.4, 12), 0, 0.82, -0.6), '#a58a5a', 0.9),
    ].flat(),
  );
  return { auto, car, bus, scooter, rider, pillion, cycle };
}
// each kind as it is close by and as it is from afar. The shadow is always the plainer one's
export function vehicles() {
  const night = 'glowC*=.12+uNight*3.;',
    near = fleet(false),
    away = fleet(true),
    kinds = Object.keys(near).map((k) => {
      const { shape, parts } = together([near[k], away[k]]);
      return [k, { shape, near: parts[0], away: parts[1] }];
    });
  const mat = (o) => lampLit(painted({ head: '', frag: night, coat: 0, vary: 0.06, key: 'veh', ...o }));
  return { ...Object.fromEntries(kinds), mat };
}
export { V, at, ball, can, box, turn, pipe, paint, join, geo, clamp, mix, rng, TAU, T };
