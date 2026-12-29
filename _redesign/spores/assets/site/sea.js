/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sea: spores deep enough to sail on. Long steep swells with sharp crests, worked out on a square around you, with their own shadows and with how much light gets through the top of each.
import * as T from './kit/three.min.js';
import { bake } from './prepare.js';
import { GLSL } from './kit/look.js';
import { clamp, mix, rng, smooth } from './kit/shape.js';

/* the swell. Every ridge fits a whole number of times into a square of P metres, so one small picture of it covers the sea to the horizon.
   The same sums are here and on the graphics chip. [across, away, height, speed, start] */
export const GAP = 340,
  P = 400,
  K = (Math.PI * 2) / P;
const WAVES = [
    [5, 2, 3.7, 0.3, 0.4],
    [4, -5, 1.7, 0.27, 2.1],
    [9, 3, 1.25, 0.42, 4.4],
    [-4, 11, 0.5, 0.48, 1.2],
    [18, 7, 0.36, 0.66, 3.3],
    [23, -14, 0.18, 0.85, 5.1],
    [39, 17, 0.085, 1.15, 0.7],
  ],
  MEAN = 2.62,
  f = (v) => Number(v).toFixed(5);
const rg = (a) => {
    const s = Math.sin(0.5 * (a + 0.5 * Math.sin(a)));
    return 1 - Math.sqrt(s * s + 0.012);
  },
  { sin, sqrt, exp, abs } = Math;
export function swell(x, z, t) {
  const a = K * x,
    b = K * z,
    X = a + K * (9 * sin(a + 2 * b + 1) + 3 * sin(5 * a - 3 * b)),
    Z = b + K * (11 * sin(2 * a - b + 2) + 4 * sin(4 * a + 3 * b + 0.5)),
    m = 0.78 + 0.3 * sin(2 * a + b + 0.9) * sin(3 * b - a + 2.2);
  let h = 0;
  for (const [i, j, c, s, o] of WAVES) h += c * rg(i * X + j * Z + s * t + o);
  return (h - MEAN) * m;
}
export const SWELL = `const float KK=${f(K)};float rg(float a){float s=sin(.5*(a+.5*sin(a)));return 1.-sqrt(s*s+.012);}
float swell(vec2 p,float t){vec2 q=KK*p,w=q+KK*vec2(9.*sin(q.x+2.*q.y+1.)+3.*sin(5.*q.x-3.*q.y),11.*sin(2.*q.x-q.y+2.)+4.*sin(4.*q.x+3.*q.y+.5));float m=.78+.30*sin(2.*q.x+q.y+.9)*sin(3.*q.y-q.x+2.2),h=0.;${WAVES.map(([i, j, c, s, o]) => `h+=${f(c)}*rg(${f(i)}*w.x+${f(j)}*w.y+${f(s)}*t+${f(o)});`).join('')}return (h-${f(MEAN)})*m;}`;
// one great swell that stands still: the first word comes up out of the top of it. [x, z, height, half width in front, behind, half length]
const HILL =
  'uniform vec4 uHill;uniform vec2 uHill2;float hill(vec2 p){if(uHill.z<=0.)return 0.;float x=p.x-uHill.x,z=p.y-uHill.y+.0022*x*x-2.2*sin(x*.06+1.);z/=z>0.?uHill.w:uHill2.x;float e=smoothstep(uHill2.y,uHill2.y*.35,abs(x));return uHill.z*e*exp(-1.55*(sqrt(z*z+.018)-.134))*(1.+.05*sin(x*.13));}';

// the seas, one after another along x: [shade, body, what glows through a crest]
export const SEAS = [
  ['#022b38', '#0fa25f', '#8affa0'],
  ['#5c2204', '#f29a26', '#ffcf5a'],
  ['#4f0f3f', '#ec5f80', '#ffc0a0'],
  ['#0b0d30', '#34389a', '#a9c6ff'],
  ['#4f7ea6', '#f3f8f6', '#d2f3ff'],
];
export const lin = (h) => {
  const c = new T.Color(h);
  return new T.Vector3(c.r, c.g, c.b);
};
const S5 = SEAS.map((s) => s.map(lin));

export class Sea {
  constructor(w, { sky, span = 150, lite = false } = {}) {
    this.w = w;
    this.span = span;
    this.t = 40;
    this.air = 1;
    this.lite = lite;
    this.drift = new T.Vector2();
    this.hits = Array.from({ length: 8 }, () => new T.Vector4(0, 0, 0, 0));
    this.hit = 0;
    this.mid = new T.Vector2();
    this.distance = this.age = 0;
    this.win = 230;
    this.big = 1;
    const look = w.look;
    const RT = (n, o = {}) =>
        new T.WebGLRenderTarget(n, n, {
          type: T.HalfFloatType,
          depthBuffer: false,
          magFilter: T.LinearFilter,
          minFilter: T.LinearFilter,
          ...o,
        }),
      mip = { minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true },
      Nw = (this.Nw = lite ? 192 : w.phone ? 384 : 512),
      Nn = (this.Nn = lite ? 224 : w.phone ? 448 : 704),
      Nf = lite ? 192 : w.phone ? 320 : 512;
    this.a = RT(Nw);
    this.b = RT(Nw);
    this.h1 = RT(Nn);
    this.n1 = RT(Nn, mip);
    this.h2 = RT(Nf, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping });
    this.n2 = RT(Nf, { ...mip, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping });
    this.n1.texture.anisotropy = this.n2.texture.anisotropy = lite ? 2 : 8;
    // small things: ripples the air leaves, puffy skin, grains. x and y are slopes, z is height, w is a number for each grain
    const S = (this.fine = new T.WebGLRenderTarget(512, 512, {
      depthBuffer: false,
      wrapS: T.RepeatWrapping,
      wrapT: T.RepeatWrapping,
      ...mip,
    }));
    S.texture.anisotropy = lite ? 2 : 8;
    {
      const H = RT(512, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping });
      bake(
        look,
        look.mat(
          GLSL.TILE +
            `float pf(vec2 p,float n){float b=0.,k=.5;for(int i=0;i<4;i++){b+=k*abs(tn(p*n,n)*2.-1.);n*=2.;k*=.5;}return b;}void main(){vec2 p=vUv;float a=tf(p,4.),q=6.28318*(9.*p.x+1.6*a+.7*tn(p*7.,7.)),r=.5+.5*sin(q+.5*sin(q)),on=smoothstep(.36,.60,tf(p+.37,3.));float g=h21(gl_FragCoord.xy),l=0.;vec3 id=vec3(0.);grains(p,64.,.75,.62,.3,l,id);gl_FragColor=vec4(r*r*.030*on+pf(p,6.)*.045+l*.85+(g-.5)*.0016,id.x*.7+.3*g,g,1.);}`,
          {},
        ),
        H,
      );
      bake(
        look,
        look.mat(
          `uniform sampler2D t;float H(vec2 o){return texture2D(t,vUv+o/512.).x;}void main(){vec4 a=texture2D(t,vUv);vec2 g=vec2(H(vec2(1,0))-H(vec2(-1,0)),H(vec2(0,1))-H(vec2(0,-1)))*512./12.8*3.2;gl_FragColor=vec4(clamp(g*.5+.5,0.,1.),clamp(a.x*9.,0.,1.),a.y);}`,
          { t: { value: H.texture } },
        ),
        S,
      );
      look.r.setRenderTarget(null);
      H.dispose();
    }
    const F = sky.F.texture,
      V3 = () => ({ value: new T.Vector3() }),
      u = (this.u = {
        uFlow: { value: 0 },
        uDrift: { value: this.drift },
        uAir: { value: 1 },
        uClock: w.time,
        uBig: { value: 1 },
        uHill: { value: new T.Vector4(0, 0, 0, 20) },
        uHill2: { value: new T.Vector2(20, 60) },
        tWake: { value: this.a.texture },
        uMid: { value: this.mid },
        uSpan: { value: span },
        uWin: { value: new T.Vector3(0, 0, 230) },
        tNear: { value: this.n1.texture },
        tFar: { value: this.n2.texture },
        tFine: { value: S.texture },
        tF: { value: F },
        uEye: V3(),
        uSunD: w.look.U.uSunD,
        uSunC: V3(),
        uSkyC: V3(),
        uHorC: V3(),
        uL0: V3(),
        uL1: V3(),
        uL2: V3(),
        uR0: V3(),
        uR1: V3(),
        uR2: V3(),
        uK0: V3(),
        uK1: V3(),
        uK2: V3(),
        uEdge: { value: 0 },
        uRing: { value: new T.Vector4(0, 0, 0, 0) },
        uInner: { value: 0.5 },
        uSpark: { value: 1 },
        uTide: { value: new T.Vector4(0, 0, 0, 200) },
        uPile: { value: Array.from({ length: 12 }, () => new T.Vector4(0, 0, 0, 0)) },
      });
    this.u.uRingK = {
      set value(k) {
        u.uK0.value.copy(S5[k][0]);
        u.uK1.value.copy(S5[k][1]);
        u.uK2.value.copy(S5[k][2]);
      },
    };
    /* the wake, kept in a small map that travels with the ship: how high, and how freshly turned over. It opens behind the hull, slumps, and closes over */
    this.trail = look.mat(
      `uniform sampler2D t;uniform vec2 uShift;uniform vec4 uHull,uHit[8];uniform float uDt,uSpan,uGo,uSeed;float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 c=vUv-.5,ax=uHull.zw,sd=vec2(-ax.y,ax.x);float back=smoothstep(.02,-.10,dot(c,ax));vec2 u=vUv+uShift;u-=sd*dot(c,sd)*back*uDt*.055*uGo;vec4 a=vec4(0.);if(all(greaterThan(u,vec2(0.)))&&all(lessThan(u,vec2(1.)))){vec2 e=vec2(1./${Nw}.,0.);vec4 m=texture2D(t,u),n=(texture2D(t,u+e)+texture2D(t,u-e)+texture2D(t,u+e.yx)+texture2D(t,u-e.yx))*.25;a=mix(m,n,clamp(uDt*1.6,0.,.5));}a.x*=exp(-uDt*.080);a.y*=exp(-uDt*.075);
vec2 p=c*uSpan-uHull.xy,d=vec2(p.x*uHull.z+p.y*uHull.w,-p.x*uHull.w+p.y*uHull.z);float hw=2.5*sqrt(clamp(1.-pow(abs(d.x)/8.8,2.6),0.,1.)),inside=smoothstep(.6,-.6,abs(d.y)-hw)*step(abs(d.x),8.8),n=h2(floor(vUv*${Nw}.)+uSeed);
float k=1.-exp(-uDt*9.);a.x=mix(a.x,-1.7,inside*k);a.y=mix(a.y,1.,inside*k);float bow=exp(-pow((abs(d.y)-hw-.9-.13*(8.8-d.x))*.85,2.))*smoothstep(-9.,5.,d.x)*smoothstep(11.,7.6,d.x);a.x=mix(a.x,1.25*uGo*(.72+.56*n),bow*k*uGo);a.y=max(a.y,bow*uGo*.85);
for(int i=0;i<8;i++){vec4 H=uHit[i];if(H.w<=0.)continue;float r=length(c*uSpan-H.xy),R=H.z;a.x+=H.w*(-.95*exp(-r*r/(R*R*.35))+.55*exp(-pow((r-R*1.05)/(R*.34),2.)))*(.8+.4*n);a.y=max(a.y,exp(-r*r/(R*R*2.2)));}
a.x=clamp(a.x,-2.2,1.9);gl_FragColor=a;}`,
      {
        t: { value: null },
        uShift: { value: new T.Vector2() },
        uHull: { value: new T.Vector4(0, 0, 1, 0) },
        uHit: { value: this.hits },
        uDt: { value: 0 },
        uSpan: u.uSpan,
        uGo: { value: 1 },
        uSeed: { value: 0 },
      },
    );
    // heights, near and far. Whatever stands in the sea has a bank blown up against it and a tail behind it
    const wake =
      'uniform sampler2D tWake;uniform vec2 uMid;uniform float uSpan;vec4 wake(vec2 p){vec2 u=(p-uMid)/uSpan+.5,e=smoothstep(.5,.44,abs(u-.5));return textureLod(tWake,u,0.)*e.x*e.y;}';
    this.mH = (near) =>
      look.mat(
        `uniform float uFlow,uBig;uniform vec3 uWin;uniform vec2 uDrift;uniform sampler2D tF;uniform vec4 uPile[12];${SWELL}${HILL}${wake}void main(){${near ? 'vec2 p=(vUv-.5)*uWin.z+uWin.xy;' : `vec2 p=vUv*${P}.;`}float h=swell(p,uFlow)*uBig${near ? '*(uHill.z>0.?1.-.72*exp(-pow((p.x-uHill.x-6.)/46.,4.)-pow((p.y-6.)/17.,2.)):1.)' : ''};${
          near
            ? `float H=hill(p);vec4 w=wake(p);float b=textureLod(tF,(p+uDrift*.5)/31.,0.).g,b2=textureLod(tF,(p.yx+uDrift.yx*.5)/9.,0.).g;h+=H+w.x;h+=(b*.75+b2*.16)*(.25+.55*smoothstep(-1.5,2.5,h-H*.6)+.5*w.y);
for(int i=0;i<12;i++){vec4 q=uPile[i];if(q.w<=0.)continue;vec2 d=(p-q.xy)/q.z;float tail=d.x<0.?exp(d.x*.36)*exp(-d.y*d.y*(1.4+.0*d.x)):exp(-dot(d,d)*1.3);h+=q.w*(tail*.85+.5*exp(-dot(d-vec2(.7,0.),d-vec2(.7,0.))*1.5))*(.8+.5*b);}`
            : ''
        }gl_FragColor=vec4(h,0.,0.,1.);}`,
        {
          uFlow: u.uFlow,
          uBig: u.uBig,
          uWin: u.uWin,
          uDrift: u.uDrift,
          tF: u.tF,
          uPile: u.uPile,
          uHill: u.uHill,
          uHill2: u.uHill2,
          tWake: u.tWake,
          uMid: u.uMid,
          uSpan: u.uSpan,
        },
      );
    this.mNear = this.mH(true);
    this.mFar = this.mH(false);
    // then the slope, and how much sun is left after passing through whatever swell is in the way: none behind a big one, a lot through the thin top of a crest
    const shade = (n, size) =>
      look.mat(
        `uniform sampler2D t;uniform vec3 uSunD;uniform float uSize,uThru;float H(vec2 u){return textureLod(t,u,0.).x;}void main(){float h=H(vUv),e=1./${n}.;vec2 g=vec2(H(vUv+vec2(e,0.))-H(vUv-vec2(e,0.)),H(vUv+vec2(0.,e))-H(vUv-vec2(0.,e)))*${n}./(2.*uSize);float tau=0.,l=.7,d=.25,tn=uSunD.y/max(length(uSunD.xz),.05);vec2 s=normalize(uSunD.xz+1e-5);for(int i=0;i<${lite ? 9 : 16};i++){float o=H(vUv+s*(d+l*.5)/uSize)-(h+tn*(d+l*.5)+.10);tau+=l*smoothstep(0.,.9,o);d+=l;l*=${lite ? 1.55 : 1.24};}gl_FragColor=vec4(h,clamp(g,-3.,3.),exp(-tau*uThru));}`,
        { t: { value: null }, uSunD: u.uSunD, uSize: { value: size }, uThru: this.thru },
      );
    this.thru = { value: 0.115 };
    this.sNear = shade(Nn, 230);
    this.sFar = shade(Nf, P);
    this.sNear.uniforms.uThru = this.sFar.uniforms.uThru = this.thru;
    // a fan of points that travels with the camera, close together near it
    const N = lite ? 120 : w.phone ? 170 : 300,
      M = lite ? 100 : w.phone ? 170 : 260,
      A = new Float32Array((N + 1) * (M + 1) * 3),
      I = [];
    for (let j = 0; j <= M; j++)
      for (let i = 0; i <= N; i++) {
        const o = (j * (N + 1) + i) * 3,
          a = (i / N) * 2 - 1,
          k = j / M;
        A[o] = Math.sign(a) * Math.pow(Math.abs(a), 1.25) * 1.95;
        A[o + 1] = k ? 0.6 * Math.pow(2600 / 0.6, k ** 0.86) : 0;
        A[o + 2] = k ? A[o + 1] - 0.6 * Math.pow(2600 / 0.6, ((j - 1) / M) ** 0.86) : 0.5;
      }
    for (let j = 0; j < M; j++)
      for (let i = 0; i < N; i++) {
        const a = j * (N + 1) + i,
          b = a + N + 1;
        I.push(a, a + 1, b, a + 1, b + 1, b);
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(A, 3));
    g.setAttribute('normal', new T.BufferAttribute(new Float32Array(A.length).fill(1), 3));
    g.setIndex(I);
    this.MAP = `uniform sampler2D tNear,tFar;uniform vec3 uWin;uniform vec4 uTide;float edge(vec2 p){vec2 e=smoothstep(.5,.43,abs((p-uWin.xy)/uWin.z));return e.x*e.y;}float tide(vec2 p){vec2 d=(p-uTide.xy)/uTide.w;return uTide.z*exp(-dot(d,d)*vec2(1.).x);}`;
    const face = (this.face = { value: new T.Vector2(0, 1) }),
      m = new T.MeshLambertMaterial({ side: T.DoubleSide });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u, { uFace: face });
      s.vertexShader = s.vertexShader
        .replace(
          '#include <common>',
          `#include <common>\nvarying vec3 vS;uniform vec3 uEye;uniform vec2 uFace;${this.MAP}`,
        )
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);')
        .replace(
          '#include <begin_vertex>',
          `float an=position.x;vec2 fd=vec2(uFace.x*cos(an)-uFace.y*sin(an),uFace.x*sin(an)+uFace.y*cos(an)),sp=uEye.xz+fd*position.y;float lo=max(position.z,position.y*${f((3.9 / N) * 1.3)}),k=edge(sp),sh=mix(textureLod(tFar,sp/${P}.,max(0.,log2(lo*${f(Nf / P)}))).x,textureLod(tNear,(sp-uWin.xy)/uWin.z+.5,max(0.,log2(lo*${Nn}./uWin.z)-.5)).x,k)+tide(sp);sh*=smoothstep(2300.,700.,position.y);vec3 transformed=vec3(sp.x,sh,sp.y);vS=transformed;`,
        );
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>\nvarying vec3 vS;uniform sampler2D tFine,tF;uniform float uClock,uAir,uEdge,uInner,uSpark;uniform vec4 uRing;uniform vec2 uDrift;uniform vec3 uSunD,uSunC,uSkyC,uHorC,uL0,uL1,uL2,uR0,uR1,uR2,uK0,uK1,uK2;${this.MAP}${wake}
vec3 h33(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
vec3 sea(float sh){vec2 p=vS.xz,g=p+uDrift;float far=length(vS-cameraPosition);vec3 V=(cameraPosition-vS)/far;vec2 un=(p-uWin.xy)/uWin.z+.5;float k=edge(p);vec4 a=texture2D(tNear,un),b=texture2D(tFar,p/${P}.),m=mix(b,a,k),lo=mix(textureLod(tFar,p/${P}.,3.6),textureLod(tNear,un,4.6),k);float thin=smoothstep(.12,1.75,m.x-lo.x)*smoothstep(700.,120.,far),low=smoothstep(.4,-1.9,m.x-lo.x);vec4 w=wake(p);
// skin: ripples, puffs and grains, from one small square at three sizes
vec4 f1=texture2D(tFine,g/6.4),f2=${lite ? 'f1.zwxy' : 'texture2D(tFine,vec2(g.x*.8-g.y*.6,g.x*.6+g.y*.8)/23.+.3)'},f0=${lite ? 'f1' : 'texture2D(tFine,g/1.9+.6)'};float nr=smoothstep(90.,14.,far);vec2 G=m.yz+(f1.xy-.5)*vec2(1.0,.8)*mix(.55,1.,uAir)*smoothstep(150.,20.,far)+(f2.xy-.5)*.55*smoothstep(260.,30.,far)+(f0.xy-.5)*1.0*nr;vec3 n=normalize(vec3(-G.x,1.,-G.y)),N=normalize(vec3(-m.y,1.,-m.z));
float side=step((uEdge-cameraPosition.x)*(1.+far/90.)+(f2.z-.5)*30.+(f1.w-.5)*46.,p.x-cameraPosition.x);vec3 A=mix(uL0,uR0,side),B=mix(uL1,uR1,side),C=mix(uL2,uR2,side);{float rr=length(p-uRing.xy)*(.92+.18*texture2D(tF,p/90.).r)+(f1.w-.5)*5.;float q=step(rr,uRing.w)*step(uRing.z,rr);A=mix(A,uK0,q);B=mix(B,uK1,q);C=mix(C,uK2,q);}
B=mix(A,B,clamp(.66+.5*(f1.z-.35)+.4*(f2.z-.4)+(f1.w-.5)*.35+.34*thin-.42*low,0.,1.3));
float nl=dot(n,uSunD),sun=smoothstep(.45,.96,m.w)*sh,lit=clamp(nl*1.12+.10,0.,1.2)*sun;float nv=max(dot(N,V),0.),rim=pow(1.-nv,4.),ph=pow(max(dot(-V,uSunD),0.),4.);
// dust that runs along the skin in the wind, up the long side of every swell and off the top
float st=0.;{vec2 q=vec2(p.x*.030+uClock*.16*uAir,p.y*.21+sin(p.x*.07)*.5);float x=texture2D(tF,q).b*texture2D(tF,q*vec2(.43,.61)+.37+vec2(uClock*.05*uAir,0.)).r;st=smoothstep(.22,.62,x)*uAir*smoothstep(-2.2,1.6,m.x-lo.x)*smoothstep(260.,30.,far);}
vec3 c=B*uSunC*lit;float thru=m.w*(1.-smoothstep(-.10,.30,dot(N,uSunD))*sun)*sh;
c+=mix(B*1.15,C,smoothstep(.25,1.,m.w))*uSunC*thru*(.08+.80*ph+.62*thin)*(1.-.5*low)*clamp(1.+2.2*dot(n-N,uSunD)+.5*(f1.w-.5)+.35*(f2.z-.4),.25,2.);                 // the sun, through the top of a swell
c+=C*uInner*(thin*thin*(.35+.65*f2.z)+step(.86,f0.w)*nr*(.25+.9*thin+w.y)*smoothstep(.7,1.4,uInner)*1.6)+mix(B,C,.8)*(uInner*.8+uHorC*.62+uSunC*.10)*w.y*w.y*(.55+.8*f1.z)*(1.+.7*clamp(w.x,-1.,1.));                    // and light of its own, where it is thin or has just been turned over
float occ=mix(1.,.42,low)*(.55+.45*n.y);c+=B*mix(uHorC,uSkyC,clamp(n.y*.95,0.,1.))*occ*.52+mix(B,C,.4)*uHorC*rim*.42*occ;
c+=(mix(B,C,.6)*uSunC*(.30*sun+.10)*(1.+2.*ph)+uHorC*C*.25)*st*.55;
float gl=pow(max(dot(normalize(n+vec3(f0.w-.5,0.,f1.w-.5)*1.5),normalize(V+uSunD)),0.),80.)*step(.80,f0.w)*nr;c+=mix(uSunC,C*uSunC,.5)*gl*sun*uSpark*2.6;
return c;}`,
        )
        .replace('#include <lights_fragment_begin>', '')
        .replace('#include <lights_fragment_maps>', '')
        .replace('#include <lights_fragment_end>', '')
        .replace(
          '#include <opaque_fragment>',
          `{float sh=1.;
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
sh=receiveShadow?getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowIntensity,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]):1.;
#endif
outgoingLight=sea(sh);}
#include <opaque_fragment>`,
        );
    };
    const o = (this.mesh = new T.Mesh(g, m));
    o.frustumCulled = false;
    o.receiveShadow = true;
    w.scene.add(o);
    o.onBeforeRender = (_, __, c) => {
      u.uEye.value.setFromMatrixPosition(c.matrixWorld);
    };
    this.loose = this.grains(lite ? 1400 : w.phone ? 3600 : 9000);
    this.blow = this.plumes(lite ? 150 : w.phone ? 420 : 1000);
  }
  // single spores that hop along the top, and leave with the wind
  grains(n) {
    const g = new T.InstancedBufferGeometry();
    g.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3),
    );
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const r = rng(5),
      a = new Float32Array(n * 4);
    for (let i = 0; i < n * 4; i++) a[i] = r();
    g.setAttribute('aS', new T.InstancedBufferAttribute(a, 4));
    g.instanceCount = n;
    this.reach = { value: 60 };
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { ...this.u, uReach: this.reach, uDim: (this.dim = { value: 1 }), uFace: this.face },
      vertexShader: `attribute vec4 aS;uniform float uClock,uReach,uAir,uEdge;uniform vec2 uDrift,uFace;uniform vec3 uEye,uSunD,uSunC,uHorC,uL1,uL2,uR1,uR2;varying vec2 vU;varying vec4 vC;${this.MAP}
void main(){vU=position.xy;float R=uReach*mix(.14,1.,aS.w*aS.w);vec2 mid=uEye.xz+uFace*R*.8,p=aS.xy*R*2.-uDrift*(1.6+aS.z*2.);p=mod(p-mid,R*2.)-R+mid;vec2 u=(p-uWin.xy)/uWin.z+.5;vec4 m=textureLod(tNear,u,0.);float c=smoothstep(.2,1.6,m.x-textureLod(tNear,u,5.).x),q=aS.z*aS.z,hop=(.04+(.4+2.4*c)*q)*uAir*(.3+.7*abs(sin(uClock*(.8+aS.w)+aS.x*60.)));vec4 v=viewMatrix*vec4(p.x,m.x+hop+.01,p.y,1.);float s=mix(.008,.020,q)*(1.+R*.032);v.xy+=position.xy*s;gl_Position=projectionMatrix*v;
float sd=step(uEdge,p.x),b=pow(max(dot(normalize(v.xyz),(viewMatrix*vec4(uSunD,0.)).xyz),0.),4.),d=length(p-mid);vec3 C=mix(uL2,uR2,sd),B=mix(uL1,uR1,sd);vC=vec4(mix(B,C,.5)*(uSunC*(.35+2.2*b)*m.w+uHorC*.6),(.15+.75*c)*smoothstep(R,R*.7,d)*smoothstep(.5,2.,-v.z)*uAir*edge(p));}`,
      fragmentShader:
        'uniform float uDim;varying vec2 vU;varying vec4 vC;void main(){float d=length(vU);gl_FragColor=vec4(vC.rgb*uDim,vC.a*smoothstep(1.,.55,d));}',
    });
    const o = new T.Mesh(g, m);
    o.frustumCulled = false;
    o.renderOrder = 4;
    this.w.scene.add(o);
    return o;
  }
  // smoke of spores torn off the crests. Each scrap looks for the nearest ridge and streams away from the top of it
  plumes(n) {
    const g = new T.InstancedBufferGeometry();
    g.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3),
    );
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const r = rng(15),
      a = new Float32Array(n * 4);
    for (let i = 0; i < n * 4; i++) a[i] = r();
    g.setAttribute('aS', new T.InstancedBufferAttribute(a, 4));
    g.instanceCount = n;
    this.box = { value: new T.Vector2(150, 190) };
    this.gale = { value: 1 };
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { ...this.u, uBox: this.box, uGale: this.gale, uFace: this.face },
      vertexShader: `attribute vec4 aS;uniform float uClock,uAir,uGale,uEdge;uniform vec2 uBox,uFace;uniform vec3 uEye,uSunD,uSunC,uHorC,uSkyC,uL1,uL2,uR1,uR2;varying vec2 vU,vP;varying vec4 vC;varying vec3 vN;${this.MAP}vec4 M(vec2 p){return textureLod(tNear,(p-uWin.xy)/uWin.z+.5,2.);}
void main(){vec2 mid=uEye.xz+uFace*uBox.y*.5,p=aS.xy*uBox;p=mod(p-mid,uBox)-uBox*.5+mid;vec4 k=M(p);for(int i=0;i<5;i++){vec2 s=k.yz;float l=length(s);p+=s/max(l,.02)*min(l*16.,i<2?4.5:i<4?2.4:1.);k=M(p);}
float lo=textureLod(tNear,(p-uWin.xy)/uWin.z+.5,5.4).x,top=smoothstep(.55,1.9,k.x-lo)*smoothstep(.72,.26,length(k.yz)),rate=.13+.09*aS.z,q=fract(uClock*rate+aS.w),gust=.45+.75*pow(.5+.5*sin(uClock*.35+p.x*.05+p.y*.031),2.);float big=mix(.75,1.5,aS.z)*(1.+3.2*q),go=(3.+15.*q+4.*q*q)*mix(.7,1.2,aS.z)-3.;vec3 c=vec3(p.x-go,k.x+.10+big*.18+(1.5*q-1.2*q*q)*2.2*aS.w,p.y+(aS.z-.5)*5.*q);
vec4 v=viewMatrix*vec4(c,1.);vec2 wv=(viewMatrix*vec4(-1.,.10,0.,0.)).xy;float wl=clamp(length(wv),.3,1.);wv=normalize(wv+1e-4);vec2 e=position.xy*vec2(big*2.3*wl,big*.62);v.xy+=wv*e.x+vec2(-wv.y,wv.x)*e.y;gl_Position=projectionMatrix*v;vU=position.xy;vP=aS.xy*7.+vec2(-uClock*.10,0.);
float b=pow(max(dot(normalize(v.xyz),(viewMatrix*vec4(uSunD,0.)).xyz),0.),3.),sd=step(uEdge,p.x);vec3 C=mix(uL2,uR2,sd),B=mix(uL1,uR1,sd);vC=vec4(mix(B,C,.7)*uSunC*(.62+2.2*b)*k.w+mix(B,C,.5)*(uHorC*.75+uSkyC*.30),top*smoothstep(0.,.10,q)*pow(1.-q,1.3)*gust*uAir*uGale*edge(p)*smoothstep(20.,46.,-v.z));if(vC.a<.012)gl_Position=vec4(9.);vN=(inverse(viewMatrix)*v).xyz;}`,
      fragmentShader: `varying vec2 vU,vP;varying vec4 vC;varying vec3 vN;uniform sampler2D tF;${this.MAP}void main(){float r=dot(vU*vec2(1.,1.),vU);if(r>1.)discard;vec2 u=vU*vec2(.17,.075)+vP;float n=texture2D(tF,u).r*.62+texture2D(tF,u*2.7+.4).b*.5;float a=smoothstep(.22,1.05,n*(1.28-r*.9)+.12*(1.-r))*vC.a;${this.lite ? '' : 'a*=smoothstep(-.1,1.1,vN.y-textureLod(tNear,(vN.xz-uWin.xy)/uWin.z+.5,1.).x);'}gl_FragColor=vec4(vC.rgb*(.75+.5*n),a*.85);}`,
    });
    const o = new T.Mesh(g, m);
    o.frustumCulled = false;
    o.renderOrder = 4;
    this.w.scene.add(o);
    return o;
  }
  hill(x, z) {
    const { x: a, y: b, z: H, w: f1 } = this.u.uHill.value,
      { x: f2, y: L } = this.u.uHill2.value;
    if (H <= 0) return 0;
    x -= a;
    z = z - b + 0.0022 * x * x - 2.2 * sin(x * 0.06 + 1);
    z /= z > 0 ? f1 : f2;
    return (
      H *
      smooth(L, L * 0.35, abs(x)) *
      exp(-1.55 * (sqrt(z * z + 0.018) - 0.134)) *
      (1 + 0.05 * sin(x * 0.13))
    );
  }
  at(x, z) {
    const H = this.u.uHill.value;
    return (
      swell(x, z, this.t) *
        this.u.uBig.value *
        (H.z > 0 ? 1 - 0.72 * exp(-(((x - H.x - 6) / 46) ** 4) - ((z - 6) / 17) ** 2) : 1) +
      this.hill(x, z) +
      0.3
    );
  }
  slope(x, z, e = 1.5) {
    return [
      (this.at(x + e, z) - this.at(x - e, z)) / (2 * e),
      (this.at(x, z + e) - this.at(x, z - e)) / (2 * e),
    ];
  }
  splash(x, z, r = 1, k = 1) {
    const h = this.hits[this.hit++ % 8];
    h.set(x, z, r, k);
    h.new = 1;
  }
  pile(list) {
    const p = this.u.uPile.value;
    for (let i = 0; i < 12; i++) p[i].set(...(list[i] || [0, 0, 1, 0]));
  }
  // the light everything here is lit by, taken from the hour
  light(L, sun) {
    const u = this.u,
      k = L.sunI / Math.PI;
    u.uSunC.value.set(L.sunC[0] * k, L.sunC[1] * k, L.sunC[2] * k);
    u.uSkyC.value
      .set(...L.zen)
      .multiplyScalar(0.9 * L.env)
      .addScaledVector(HOR.set(...L.hor), 0.3 * L.env);
    u.uHorC.value.set(...L.hor).multiplyScalar(L.env);
  }
  // ship: { x, z, yaw, go }. go: how fast it's sailing, 0 to 1
  update(dt, ship, u5) {
    const u = this.u,
      a = this.air;
    this.t += dt * a * 1.05;
    {
      const v = dt * a * 4.4;
      this.drift.x += v * Math.cos(ship.yaw);
      this.drift.y -= v * Math.sin(ship.yaw);
    }
    u.uFlow.value = this.t;
    u.uAir.value = a;
    this.distance += dt * a * 4.4;
    this.age += dt * mix(0.12, 1, a);
    {
      const i = clamp(Math.floor(u5), 0, 3);
      for (let j = 0; j < 3; j++) {
        u['uL' + j].value.copy(S5[i][j]);
        u['uR' + j].value.copy(S5[i + 1][j]);
      }
      u.uEdge.value = GAP * (i + 0.5);
    }
  }
  // While the camera settles, dozens of wave steps can pass between
  // visible pictures. Carry the distance and impacts to the next frame
  // and draw one wake. Normal animation uses the same one-step travel.
  wake() {
    const { ship, look } = this.w,
      nx = ship.x,
      nz = ship.z,
      dx = nx - this.mid.x,
      dz = nz - this.mid.y,
      U = this.trail.uniforms;
    this.mid.set(nx, nz);
    U.t.value = this.a.texture;
    U.uShift.value.set(
      (dx + this.distance * Math.cos(ship.yaw)) / this.span,
      (dz - this.distance * Math.sin(ship.yaw)) / this.span,
    );
    if (Math.abs(dx) + Math.abs(dz) > this.span * 0.6) U.uShift.value.set(9, 9);
    U.uHull.value.set(0, 0, Math.cos(ship.yaw), -Math.sin(ship.yaw));
    U.uDt.value = Math.min(0.65, this.age);
    this.distance = this.age = 0;
    U.uGo.value = ship.go * this.air;
    U.uSeed.value = Math.floor(this.w.t * 6) % 50;
    for (const h of this.hits)
      if (h.new) {
        h.x -= nx;
        h.y -= nz;
      }
    look.blit(this.trail, this.b);
    for (const h of this.hits) {
      h.w = 0;
      h.new = 0;
    }
    [this.a, this.b] = [this.b, this.a];
    this.u.tWake.value = this.a.texture;
    this.dirty = 1;
  }
  // called once a frame, after the camera has been placed: draws the heights and the light for it
  prepare() {
    this.wake();
    const u = this.u,
      look = this.w.look,
      c = this.w.cam,
      e = c.matrixWorld.elements,
      l = Math.hypot(e[8], e[10]) || 1,
      fx = -e[8] / l,
      fz = -e[10] / l;
    this.face.value.set(fx, fz);
    const W = this.win,
      q = W / this.Nn,
      ahead = this.ahead ?? W * 0.42;
    u.uWin.value.set(Math.round((e[12] + fx * ahead) / q) * q, Math.round((e[14] + fz * ahead) / q) * q, W);
    look.blit(this.mNear, this.h1);
    this.sNear.uniforms.t.value = this.h1.texture;
    this.sNear.uniforms.uSize.value = W;
    look.blit(this.sNear, this.n1);
    this.tick = (this.tick || 0) + 1;
    if (!this.lite || this.w.still || this.tick % 3 === 1) {
      look.blit(this.mFar, this.h2);
      this.sFar.uniforms.t.value = this.h2.texture;
      look.blit(this.sFar, this.n2);
    }
    look.r.setRenderTarget(null);
  }
}
const HOR = new T.Vector3();
