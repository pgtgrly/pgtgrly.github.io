/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A finished painting on the wall, seen under one of four lamps, and the brown on top of it that a wet swab takes away.
import { Swabs } from './swabs.js';
import * as T from './kit/three.min.js';
import { Many, sheet, join, painted, at, ball } from './kit/geo.js';
import { clamp, mix, smooth, TAU } from './kit/shape.js';
import { GLSL } from './kit/look.js';

const v = (x) => ({ value: x }),
  V3 = T.Vector3,
  V4 = T.Vector4;
export const U = {
  uMode: v(new V4(1, 0, 0, 0)),
  uLamp: v(new V3(-5, 9, 13)),
  uT: v(0),
  uSwA: v(new V3(99, 99, 99)),
  uSwB: v(new V3(99, 99, 99)),
};
// the camera's film bends colours; this bends them back, so a painted red arrives as that red
export const FILM = `vec3 film(vec3 c){c=clamp(c,0.,.94);mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);vec3 y=clamp(inverse(B)*c,0.,.965),a=1.-.983729*y,b=.0245786-.4329510*y,d=-(.000090537+.238081*y);return max(inverse(A)*((-b+sqrt(max(b*b-4.*a*d,0.)))/(2.*a)),0.)/1.35;}`;
// one tall window with a tree outside it, thrown on to the wall again and again as you go down
const TALL = innerWidth < innerHeight * 0.9;
export const WINDOW = `float wh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1)),f.x),f.y);}float pane(vec2 q,float t){float id=floor((q.y+9.)/22.);vec2 p=vec2(0.,mod(q.y+9.,22.)-11.);p.x=q.x-p.y*.32-${TALL ? '(-1.)' : '(mod(id,2.)*18.-9.)'};vec2 a=abs(p-vec2(-1.5,0.)),b=smoothstep(vec2(4.4,8.3),vec2(3.5,7.2),a);float k=b.x*b.y;vec2 g=abs(fract(p/vec2(2.3,3.7)+.5)-.5)*vec2(2.3,3.7);k*=smoothstep(.02,.22,g.x)*smoothstep(.02,.24,g.y);vec2 l=p*.55+vec2(sin(t*.31+p.y*.2),sin(t*.23+p.x*.3))*.22;float n=wn(l*1.3)*.5+wn(l*2.9+3.)*.3+wn(l*6.1+vec2(t*.05,0.))*.2;return k*(.10+.90*smoothstep(.70,.46,n+.16*smoothstep(-7.,7.,p.y)))${TALL ? '*step(-9.,q.y)' : ''};}`;
const VERT =
  'varying vec2 vU;varying vec3 vP;void main(){vU=uv;vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}';
const FRAG = `${GLSL.NOISE}${FILM}${WINDOW}varying vec2 vU;varying vec3 vP;uniform sampler2D tA,tN,tA2,tN2,tA3,tN3,tV,tI,tM,tClock;uniform vec4 uDial;uniform vec2 uClock;uniform vec4 uMode,uR2,uR3;uniform vec3 uLamp,uSwA,uSwB;uniform float uT,uK2,uFl,uAsp,uHw,uOld,uSoot,uYears;uniform vec2 uGl,uGp;uniform vec3 uGc;
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}float vf(vec2 p){return vn(p)*.5+vn(p*2.1+7.)*.27+vn(p*4.3+3.)*.15+vn(p*9.+5.)*.08;}
void over(inout vec4 a,inout vec4 n,sampler2D A,sampler2D N,vec4 R,vec2 p,float k,float f){if(k<=0.)return;vec2 q=(p-R.xy)/(R.zw-R.xy);vec2 e=min(q,1.-q);float m=min(e.x,e.y);if(m<=0.)return;k*=smoothstep(0.,f,m);vec4 b=texture2D(A,q),c=texture2D(N,q);a.rgb=mix(a.rgb,b.rgb,k);n=mix(n,c,k);}
void main(){vec2 p=vec2(vU.x*uAsp,vU.y);vec4 a=texture2D(tA,vU),n=texture2D(tN,vU);float gr=a.a;
over(a,n,tA2,tN2,uR2,p,uK2,.05);
if(uFl>0.){vec2 g=p*46.;float w=vf(g*.35);vec2 c=floor(g+w*3.);float k=smoothstep(h21(c)*.8,h21(c)*.8+.12,uFl);over(a,n,tA3,tN3,uR3,p,k,.03);}
// Thin varnish over a painted clock. Carry the height of the old impasto
// through the new colour and lift the gold when the clock is wound.
float gilt=0.;
if(uClock.x>0.){
  vec2 uv=(p-uDial.xy)/(uDial.zw-uDial.xy);
  if(all(greaterThan(uv,vec2(0)))&&all(lessThan(uv,vec2(1)))){
    vec2 warp=vec2(vn(p*155.),vn(p*240.+34.))-.5;
    vec4 glaze=texture2D(tClock,uv+.003*warp+.003*(n.xy-.5));
    float edge=smoothstep(.08,.95,glaze.a);
    float brush=.86+.18*vn(p*460.)+.124*vn(p*105.);
    a.rgb=mix(a.rgb,glaze.rgb*brush,edge);
    gilt=edge*(.42+.58*uClock.y)*smoothstep(.44,.92,a.r);
    gr*=1.-.4*edge;
  }
}
vec4 cv=texture2D(tV,vU);float low=n.a,cr=n.b,cl=cv.r;float dirt=1.-smoothstep(.02+low*.30,.50+low*.42,cl);dirt=mix(dirt,1.,uOld);float d=(.62+1.45*gr)*dirt+.09*low+uSoot*(.5+vf(p*5.));
d*=uYears*(1.-gilt*.38);vec3 c=pow(a.rgb,vec3(2.2));c*=mix(1.,.22,cr*(1.-.35*dirt));float lum=dot(c,vec3(.3,.59,.11));
// light. the paint stands up from the canvas, so a low lamp finds every stroke
vec3 N=normalize(vec3((n.xy*2.-1.)*mix(1.05,1.85,uMode.y)*mix(1.,.75,dirt),1.)),L=uLamp-vP;float D=length(L);L/=D;float flatL=L.z,df=max(dot(N,L),0.)/max(flatL,.09);df=mix(1.,df,mix(.85,1.,uMode.y));float fall=mix(1.,clamp(90./(D*D),.12,1.7),uMode.y);
float edge=min(min(vU.x*uAsp,(1.-vU.y)*1.25),min((1.-vU.x)*uAsp*3.,vU.y*3.));float fr=mix(.42,1.,smoothstep(-.004,.045,edge));vec2 sp=vP.xy+vec2(.10,-.13)*(1.+uSwA.z);{vec2 ab=uSwB.xy-uSwA.xy,ap=sp-uSwA.xy;float t=clamp(dot(ap,ab)/max(dot(ab,ab),1e-4),0.,1.);float z=mix(uSwA.z,uSwB.z,t),r=length(ap-ab*t)-mix(.17,.05,smoothstep(.0,.12,t));fr*=1.-.55*(1.-smoothstep(-.02,.10+z*.16,r))*exp(-z*.35);}
fr*=.90+.42*pane(vP.xy,uT);vec3 lit=c*(df*fall*fr*mix(vec3(1.),vec3(1.18,1.,.78),uMode.y));
vec3 K=vec3(.60,1.28,2.55);vec3 col=lit*exp(-d*K);col+=vec3(.040,.0215,.0065)*(1.-exp(-d*1.4))*fr*(.6+.4*df)*(1.-uMode.y*.5);{float q=length(p-uGp);col+=uGc*exp(-d*K)*(uGl.x*exp(-q*q/(uGl.y*uGl.y))*(.25+c*2.4));}
vec3 V=normalize(cameraPosition-vP),Hh=normalize(L+V);float gl=mix(mix(.16,.75,dirt),1.,cv.a),nh=max(dot(N,Hh),0.);float spec=pow(nh,mix(30.,170.,gl))*gl*.55+pow(nh,10.)*.030*gl;col+=vec3(1.,.95,.86)*spec*fr*(1.-uMode.y*.35)*(1.-uMode.z)*(1.-uMode.w);
if(gilt>0.)col+=gilt*vec3(.52,.32,.11)*(.18+uClock.y*1.15*pow(max(0.,.5+dot(N.xy,vec2(.7,.4))),3.));
if(uMode.z>0.){vec4 m=texture2D(tM,vU);float g=(.30+1.4*vf(p*3.+3.))*(1.-exp(-(d+.03)*1.3));vec3 f=vec3(.13,.34,.20)*g*1.35;f+=pow(lum,.8)*vec3(.20,.17,.62)*(1.-dirt)*1.2+vec3(.012,.006,.045);f*=mix(1.,.22,m.g*(1.-dirt*.4));f+=m.r*vec3(.62,1.,.28)*.95*(1.-dirt*.72);f*=.75+.4*df*.5;f*=mix(1.,.4,cr);col=mix(col,f*fr,uMode.z);}
if(uMode.w>0.){vec4 I=texture2D(tI,vU);float b=.30+.50*pow(lum,.42);b*=1.-.05*cr;b*=mix(1.,.10,I.r);b*=.93+.10*vn(gl_FragCoord.xy*.7);col=mix(col,vec3(b*b)*vec3(.98,1.,.99)*fr,uMode.w);}
gl_FragColor=vec4(film(col),1.);}`;
const NONE = () => {
  const t = new T.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1);
  t.needsUpdate = true;
  return t;
};
export class Panel {
  // A: width over height; H: height on the wall; x, y: its middle
  constructor(w, { A, H, x, y, z = 0, frame }) {
    const n = NONE();
    Object.assign(this, { w, A, H, x, y, z });
    this.group = new T.Group();
    this.group.position.set(x, y, z);
    const cw = 640,
      ch = Math.round(cw / A);
    this.cover = new T.WebGLRenderTarget(cw, ch, { depthBuffer: false });
    this.reset();
    this.u = {
      ...U,
      tA: v(n),
      tN: v(n),
      tA2: v(n),
      tN2: v(n),
      tA3: v(n),
      tClock: v(n),
      uDial: v(new V4()),
      uClock: v(new T.Vector2()),
      tN3: v(n),
      tV: v(this.cover.texture),
      tI: v(n),
      tM: v(n),
      uR2: v(new V4()),
      uR3: v(new V4()),
      uK2: v(0),
      uFl: v(0),
      uAsp: v(A),
      uHw: v(H),
      uOld: v(0),
      uSoot: v(0),
      uYears: v(1),
      uGp: v(new T.Vector2()),
      uGl: v(new T.Vector2()),
      uGc: v(new V3()),
    };
    this.mat = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: this.u });
    this.mesh = new T.Mesh(new T.PlaneGeometry(A * H, H), this.mat);
    this.group.add(this.mesh);
    this.jobs = [];
    this.dab = w.swabs ??= new Swabs(w.look);
    this.gx = Math.round(40 * A);
    this.est = new Float32Array(this.gx * 40);
    this.dry = 0;
  }
  // rub from a to b (painting heights). Returns how much brown came off
  rub(ax, ay, bx, by, r = 0.05, k = 0.5, wet = 1) {
    this.jobs.push([ax, ay, bx, by, r, k, wet]);
    let got = 0;
    const g = this.gx,
      s = 40,
      x0 = Math.max(0, Math.floor((Math.min(ax, bx) - r) * s)),
      x1 = Math.min(g - 1, Math.ceil((Math.max(ax, bx) + r) * s)),
      y0 = Math.max(0, Math.floor((Math.min(ay, by) - r) * s)),
      y1 = Math.min(39, Math.ceil((Math.max(ay, by) + r) * s)),
      dx = bx - ax,
      dy = by - ay,
      l = dx * dx + dy * dy || 1e-9;
    for (let j = y0; j <= y1; j++)
      for (let i = x0; i <= x1; i++) {
        const px = (i + 0.5) / s - ax,
          py = (j + 0.5) / s - ay,
          t = clamp((px * dx + py * dy) / l),
          d = Math.hypot(px - dx * t, py - dy * t);
        if (d < r) {
          const o = j * g + i,
            a = Math.min(1 - this.est[o], k);
          this.est[o] += a;
          got += a;
        }
      }
    return got / 1600;
  }
  get clean() {
    let s = 0;
    for (const e of this.est) s += e;
    return s / this.est.length;
  }
  reset() {
    const { r } = this.w.look;
    r.setRenderTarget(this.cover);
    r.setClearColor(0, 0);
    r.clear();
    r.setRenderTarget(null);
    r.setClearColor(0, 1);
    this.wet = this.dry = 0;
  }
  update(dt) {
    if (!this.jobs.length && !this.wet) return;
    this.dry += dt * 0.16;
    const dry = Math.floor(this.dry * 255) / 255;
    if (!this.jobs.length && dry < 2 / 255) return;
    this.wet = Math.max(0, this.wet - dry);
    for (const job of this.jobs) this.wet = Math.max(this.wet, job[6]);
    this.dab.draw(this.cover, this.A, this.jobs, dry);
    this.dry -= dry;
  }
  wear(s) {
    this.u.tA.value = s.col;
    this.u.tN.value = s.nor;
  }
  toPaint(x, y) {
    return [(x - this.x) / this.H + this.A / 2, (y - this.y) / this.H + 0.5];
  }
  toWall(px, py) {
    return [this.x + (px - this.A / 2) * this.H, this.y + (py - 0.5) * this.H];
  }
}

/* A carved frame: a moulding with beads, a hollow, a run of leaves and a rope, gilded over red clay and worn where people have held it */
const leaf = (x, y) => {
  const s = Math.abs(x),
    wf =
      0.5 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(y), 0.72)), 0.75) * (1 + 0.2 * Math.sin(y * 21 - 1.2));
  const k = 1 - s / Math.max(wf, 0.001);
  if (k < 0) return 0;
  return (
    Math.pow(k, 0.45) * 0.72 +
    0.16 * Math.cos((s * 2.6 - y * 3.1) * TAU) * k +
    0.24 * Math.exp(-((x / 0.035) ** 2))
  );
};
const PROF = [
  [0, -0.02],
  [0.03, 0.16],
  [0.07, 0.22],
  [0.1, 0.16],
  [0.17, 0.2],
  [0.24, 0.16],
  [0.27, 0.1],
  [0.36, 0.02],
  [0.46, 0.1],
  [0.54, 0.3],
  [0.66, 0.52],
  [0.78, 0.56],
  [0.84, 0.46],
  [0.88, 0.5],
  [0.94, 0.46],
  [1, 0.2],
  [1.02, -0.3],
];
const prof = (t) => {
  let i = 0;
  while (i < PROF.length - 2 && t > PROF[i + 1][0]) i++;
  const [a, b] = PROF[i],
    [c, d] = PROF[i + 1],
    k = clamp((t - a) / (c - a));
  return mix(b, d, k * k * (3 - 2 * k));
};
function relief(a, t, W, plain) {
  let z = prof(t);
  if (t > 0.12 && t < 0.245) {
    const p = 0.2 * W,
      u = ((((a / p) % 1) + 1) % 1) - 0.5,
      q = (t - 0.182) / 0.062;
    z += 0.085 * Math.sqrt(Math.max(0, 1 - (u * u * 4.6 + q * q)));
  }
  if (!plain && t > 0.44 && t < 0.86) {
    const p = 0.92 * W,
      u = ((((a / p) % 1) + 1) % 1) - 0.5,
      y = (t - 0.44) / 0.42;
    z += 0.2 * leaf(u, y) + 0.13 * leaf(((u + 1) % 1) - 0.5, y * 1.35) - 0.04;
  }
  if (t > 0.84 && t < 0.985) {
    const q = (t - 0.912) / 0.07,
      u = a / (0.16 * W) + q * 0.55;
    z += 0.05 * Math.max(0, 1 - q * q) * (Math.abs(Math.sin(u * Math.PI)) * 1.5 - 0.6);
  }
  return z;
}
function goldLeaf(plain = false) {
  const mat = painted({
    vert: 'vM=vec3(aM.x,1.,aM.y);',
    key: 'gold',
    uniforms: { uT: U.uT },
    head:
      'uniform float uT;' +
      WINDOW +
      'float hh(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.7)))*43758.5);}float nn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1)),f.x),f.y),f.z);}',
    frag: 'float w0=nn(vWp*2.3)*.6+nn(vWp*9.)*.4,w1=nn(vWp*24.);float rub=smoothstep(.56,.80,w0+.25*vM.z)*.8,dirt2=smoothstep(.62,.30,vM.z)*.85;diffuseColor.rgb*=.82+.36*w1;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.062,.026),rub*.55);pm=mix(pm,.15,rub*.6);pr=mix(pr+.12*w1,.62,rub);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.026,.012),dirt2);pm*=1.-dirt2*.9;pr=mix(pr,.9,dirt2);diffuseColor.rgb*=.80+.50*pane(vWp.xy,uT);glowC=vec3(0.);',
  });
  mat.vertexColors = false;
  if (plain) mat.color.setRGB(0.62, 0.4, 0.13);
  else mat.color.setRGB(1, 0.68, 0.25);
  return mat;
}
let gold, bronze, carving;

function scallop() {
  const out = [];
  {
    const n = 21;
    out.push(
      sheet(72, n, (u, v) => {
        const th = (u - 0.5) * 4.2,
          ribs = Math.abs(Math.cos(th * 5.5)),
          R = 1.45 * (0.86 + 0.14 * Math.sqrt(ribs)) * smooth(2.35, 1.3, Math.abs(th)),
          q = Math.min(1, v * (n / (n - 1))),
          r = q * R,
          z =
            v > 0.999
              ? -0.5
              : 0.24 +
                0.42 * Math.sqrt(Math.max(0, 1 - q * q)) +
                0.14 * ribs * smooth(0.1, 0.8, q) * (1 - q * 0.4) +
                0.04 * Math.sin(q * 9);
        return [Math.sin(th) * r, Math.cos(th) * r - 0.55, z];
      }),
    );
  }
  for (const k of [-1, 1])
    out.push(
      sheet(46, 17, (u, v) => {
        const a = (1 - u) * TAU,
          q = Math.min(1, (v * 17) / 16),
          r = q * 0.56,
          X = Math.cos(a) * r,
          Y = Math.sin(a) * r;
        return [
          k * 0.78 + X,
          -0.72 + Y,
          v > 0.999
            ? -0.5
            : 0.3 +
              0.34 * Math.sqrt(Math.max(0, 1 - q * q)) +
              0.085 * Math.sin(Math.atan2(Y, X * k) + r * 11) * smooth(0, 0.2, q),
        ];
      }),
    );
  out.push(at(ball(0.3, 22, 14), 0, -0.75, 0.5));

  const g = join(out),
    p = g.attributes.position,
    m = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    m[2 * i] = 0.28;
    m[2 * i + 1] = clamp(0.3 + p.getZ(i) * 0.75);
  }
  g.setIndex(new T.BufferAttribute(new Uint16Array(g.index.array), 1));
  g.deleteAttribute('uv');
  g.setAttribute('aM', new T.BufferAttribute(m, 2));
  return g;
}

// Opposite rails share the same carving, turned by half a turn. Every frame
// in the room uses the same scallop, including the two along the wide frame.
export function frame(w, h, { W = 1.3, fine = 0.036, plain = false, shell = true } = {}) {
  const group = new T.Group(),
    n = 58;
  gold ||= goldLeaf();
  const material = plain ? (bronze ||= goldLeaf(true)) : gold;
  for (let s = 0; s < 2; s++) {
    const len = s ? h : w,
      off = s ? w / 2 : h / 2,
      nx = Math.max(8, Math.round((len + W * 2) / fine)),
      count = (n + 1) * (nx + 1),
      P = new Float32Array(3 * count),
      M = new Float32Array(2 * count),
      I = new (count > 65535 ? Uint32Array : Uint16Array)(n * nx * 6);
    let v = 0,
      f = 0;
    for (let j = 0; j <= n; j++) {
      const t = (j / n) * 1.02,
        o = t * W,
        base = prof(t),
        y = off + o;
      for (let i = 0; i <= nx; i++) {
        const a = ((i / nx) * 2 - 1) * (len / 2 + o),
          z = relief(a, t, W, plain) * W;
        P[3 * v] = s ? y : a;
        P[3 * v + 1] = s ? -a : y;
        P[3 * v + 2] = z;
        M[2 * v] = 0.3;
        M[2 * v + 1] = clamp(0.55 + (z / W - base) * 3.2 + (t > 0.24 && t < 0.44 ? -0.22 : 0));
        if (i < nx && j < n) {
          const b = v + nx + 1;
          I[f++] = v;
          I[f++] = v + 1;
          I[f++] = b;
          I[f++] = v + 1;
          I[f++] = b + 1;
          I[f++] = b;
        }
        v++;
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(P, 3));
    g.setAttribute('aM', new T.BufferAttribute(M, 2));
    g.setIndex(new T.BufferAttribute(I, 1));
    g.computeVertexNormals();
    const rails = new Many(g, material, 2);
    rails.put(0, 0, 0);
    rails.put(0, 0, 0, 0, 0, Math.PI);
    rails.mesh.frustumCulled = true;
    group.add(rails.mesh);
  }
  if (shell) {
    const X = w / 2 + W * 0.52,
      Y = h / 2 + W * 0.52,
      k = W * 0.82,
      shells = new Many((carving ||= scallop()), gold, shell > 1 ? 6 : 4),
      boss = (x, y, rz, s) => shells.put(x, y, W * 0.12, 0, 0, rz, s);
    boss(X, Y, -Math.PI / 4, k);
    boss(-X, Y, Math.PI / 4, k);
    boss(X, -Y, -Math.PI * 0.75, k);
    boss(-X, -Y, Math.PI * 0.75, k);
    if (shell > 1) {
      boss(0, Y + W * 0.22, 0, k * 0.9);
      boss(0, -Y - W * 0.22, Math.PI, k * 0.9);
    }
    shells.mesh.frustumCulled = true;
    group.add(shells.mesh);
  }
  return group;
}
