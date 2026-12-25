// The place: a bay, a meadow with a name standing in it, a street, a square, a harbour, a hill. Never seen directly, only through letters.
import * as T from './kit/three.min.js';
import { clamp, mix, smooth, rng, noise } from './kit/shape.js';
import { write, distance } from './kit/strokes.js';
import { bomb } from './kit/studio.js';
import { HASH, KIND as K } from './type.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  M = (x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) =>
    new T.Matrix4().compose(
      V(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')),
      Array.isArray(s) ? V(...s) : V(s, s, s),
    );
export const INK = { main: 0, sea: 1, red: 2, gold: 3, ice: 4, pale: 5, orange: 6 };
export const shore = (z) => 36 + 9 * Math.sin(z * 0.04 + 1.2) - 16 * Math.exp(-(((z + 150) / 26) ** 2));
export const HILL = [-36, -214],
  ROW = { x: -25.4, z: -204.9, a: 0.862, s: 3.35, gap: 3.62 }; // the bomb, and the row of letters at its feet
export function ground(x, z) {
  const s = shore(z) - x;
  let y = s < 0 ? Math.max(-5, s * 0.16) : Math.min(4.2, s * 0.2);
  y += 15 * Math.exp(-(((z + 21) / 8.5) ** 2)) * smooth(-38, -26, x) * (1 - smooth(25, 34, x));
  if (x < -42) y += Math.min(46, (-42 - x) * 0.34) * (1 - 0.7 * Math.exp(-(((z + 214) / 40) ** 2)));
  y += 25 * Math.exp(-((x - HILL[0]) ** 2 + (z - HILL[1]) ** 2) / 900);
  const flat = smooth(-48, -40, z) + 1 - smooth(-134, -126, z);
  if (s > 0)
    y += noise(x * 0.07, z * 0.07, 3) * 1.3 * smooth(4, 18, s) * (x < -26 ? 1 + (-26 - x) * 0.05 : 0.5);
  return y;
}
/* every surface carries: which ink, how light it is, what kind of mark it's made with, which page of words */
export class Mould {
  constructor() {
    this.P = [];
    this.N = [];
    this.A = [];
    this.B = [];
  }
  put(g, m, { ink = 0, tone = 0.8, kind = K.words, page = 0, id = 0, flat = 1, sway = 0, rune = 0 } = {}) {
    if (g.index) g = g.toNonIndexed();
    if (!g.attributes.normal) g.computeVertexNormals();
    const p = g.attributes.position,
      n = g.attributes.normal,
      v = V(),
      nm = new T.Matrix3();
    if (m) nm.getNormalMatrix(m);
    id = id || ++Mould.id;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      if (m) v.applyMatrix4(m);
      this.P.push(v.x, v.y, v.z);
      v.fromBufferAttribute(n, i);
      if (m) v.applyMatrix3(nm).normalize();
      this.N.push(v.x, v.y, v.z);
      this.A.push(ink, tone, kind, page);
      this.B.push(id % 211, flat, sway, rune);
    }
    return this;
  }
  quad(a, b, c, d, o) {
    const g = new T.BufferGeometry();
    g.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array([...a, ...b, ...c, ...a, ...c, ...d]), 3),
    );
    g.computeVertexNormals();
    return this.put(g, null, o);
  }
  mesh(mat) {
    const g = new T.BufferGeometry(),
      F = (a, n) => new T.BufferAttribute(new Float32Array(a), n);
    g.setAttribute('position', F(this.P, 3));
    g.setAttribute('normal', F(this.N, 3));
    g.setAttribute('aA', F(this.A, 4));
    g.setAttribute('aB', F(this.B, 4));
    const m = new T.Mesh(g, mat);
    return m;
  }
}
Mould.id = 0;
const box = (w, h, d) => new T.BoxGeometry(w, h, d),
  ball = (r, d = 2) => new T.IcosahedronGeometry(r, d),
  can = (a, b, h, n = 12) => new T.CylinderGeometry(a, b, h, n),
  cone = (r, h, n = 10) => new T.ConeGeometry(r, h, n);

/* solid letters, from pen strokes */
function outline(f, x0, y0, x1, y1, c) {
  const nx = Math.ceil((x1 - x0) / c) + 1,
    ny = Math.ceil((y1 - y0) / c) + 1,
    g = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g.push(f(x0 + i * c, y0 + j * c) || 1e-6);
  const next = new Map(),
    pt = new Map(),
    H = (i, j) => {
      const k = 'h' + i + ',' + j,
        a = g[j * nx + i],
        b = g[j * nx + i + 1];
      pt.set(k, [x0 + (i + a / (a - b)) * c, y0 + j * c]);
      return k;
    },
    W = (i, j) => {
      const k = 'v' + i + ',' + j,
        a = g[j * nx + i],
        b = g[(j + 1) * nx + i];
      pt.set(k, [x0 + i * c, y0 + (j + a / (a - b)) * c]);
      return k;
    },
    E = [
      [],
      ['B', 'L'],
      ['R', 'B'],
      ['R', 'L'],
      ['T', 'R'],
      ['B', 'L', 'T', 'R'],
      ['T', 'B'],
      ['T', 'L'],
      ['L', 'T'],
      ['B', 'T'],
      ['R', 'B', 'L', 'T'],
      ['R', 'T'],
      ['L', 'R'],
      ['B', 'R'],
      ['L', 'B'],
      [],
    ];
  for (let j = 0; j < ny - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const e =
          E[
            (g[j * nx + i] < 0) |
              ((g[j * nx + i + 1] < 0) << 1) |
              ((g[(j + 1) * nx + i + 1] < 0) << 2) |
              ((g[(j + 1) * nx + i] < 0) << 3)
          ],
        F = { B: () => H(i, j), T: () => H(i, j + 1), L: () => W(i, j), R: () => W(i + 1, j) };
      for (let k = 0; k < e.length; k += 2) next.set(F[e[k]](), F[e[k + 1]]());
    }
  const L = [];
  while (next.size) {
    let k = next.keys().next().value;
    const l = [];
    while (next.has(k)) {
      const q = next.get(k);
      next.delete(k);
      l.push(pt.get(k));
      k = q;
    }
    if (l.length > 5) L.push(l);
  }
  const area = (l) =>
    l.reduce((s, p, i) => {
      const q = l[(i + 1) % l.length];
      return s + p[0] * q[1] - q[0] * p[1];
    }, 0);
  return { out: L.filter((l) => area(l) > 0), holes: L.filter((l) => area(l) < 0) };
}
export function letters(word, h, w, { gap = 0.3 } = {}) {
  const t = write(word, { height: h, gap });
  return t.letters.map((l, i) => {
    const S = t.strokes.filter((_, k) => t.of[k] === i).map((s) => s.map(([a, b]) => [a - l.x, b - l.y])),
      D = distance(S),
      sharp = !'GCSO'.includes(l.c),
      f = (x, y) => Math.max(D(x, y) - w / 2, sharp ? Math.abs(y) - h / 2 : -9),
      q = outline(f, -h * 0.75, -h * 0.7, h * 0.75, h * 0.7, h / 34);
    return { c: l.c, x: l.x, y: l.y, ...q };
  });
}
function solid(mould, l, depth, face, side, m) {
  const V2 = (L) => L.map((p) => new T.Vector2(...p)),
    sh = new T.Shape(V2(l.out[0]));
  sh.holes = l.holes.map((L) => new T.Path(V2(L)));
  const g = new T.ShapeGeometry(sh),
    T1 = (z, ry) => {
      const a = new T.Matrix4().makeTranslation(0, 0, z);
      return m ? m.clone().multiply(a) : a;
    };
  mould.put(g, T1(depth / 2), face);
  const b = g.clone();
  b.scale(1, 1, -1);
  const I = b.index.array;
  for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]];
  b.computeVertexNormals();
  mould.put(b, T1(-depth / 2), side);
  const P = [],
    N = [];
  for (const L of [...l.out, ...l.holes])
    L.forEach((p, i) => {
      const q = L[(i + 1) % L.length],
        dx = q[0] - p[0],
        dy = q[1] - p[1],
        n = Math.hypot(dx, dy) || 1,
        z = depth / 2;
      P.push(p[0], p[1], z, p[0], p[1], -z, q[0], q[1], -z, p[0], p[1], z, q[0], q[1], -z, q[0], q[1], z);
      for (let k = 0; k < 6; k++) N.push(dy / n, -dx / n, 0);
    });
  const s = new T.BufferGeometry();
  s.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
  s.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3));
  mould.put(s, m, side);
}

/* how it's lit. two pictures at once, one for the day and one for the night; the letters take whichever they need */
const LIT = `uniform vec3 uSun,uMoon,uEye;uniform mat4 uShade;uniform highp sampler2DShadow tShade;uniform vec4 uLamps[8];uniform float uT,uWarm,uOrange;uniform vec4 uBeam;
float shade(vec3 p,vec3 n){vec4 q=uShade*vec4(p+n*.35,1.);vec3 c=q.xyz*.5+.5;if(c.x<.01||c.y<.01||c.x>.99||c.y>.99||c.z>1.)return 1.;float s=0.;for(int j=0;j<2;j++)for(int i=0;i<2;i++)s+=texture(tShade,vec3(c.xy+(vec2(i,j)-.5)*1.4/1536.,c.z-.0012));return s*.25;}
vec2 light(vec3 p,vec3 n,float tone,float d){float sh=shade(p,n),up=.5+.5*n.y;float day=tone*(.30+.20*up+.62*max(dot(n,uSun),0.)*sh);float nt=tone*(.055+.07*up+.26*max(dot(n,uMoon),0.)*sh);for(int i=0;i<8;i++){vec4 l=uLamps[i];if(l.w<=0.)continue;vec3 v=l.xyz-p;float r=dot(v,v);nt+=tone*l.w/(1.+r*.035)*(.35+.65*max(dot(n,normalize(v)),0.));}float f=1.-exp(-d*d/52000.);return vec2(mix(day,.93,f),mix(nt,.02,f));}
void put(float day,float night,float ink,float kind,float page,float id,float d,float x){oA=vec4(clamp(day,0.,1.),clamp(night,0.,1.),(floor(ink+.5)*16.+kind)/255.,page/255.);float z=clamp(d/600.,0.,1.)*65535.;oB=vec4(floor(z/256.)/255.,mod(floor(z),256.)/255.,id/255.,x);}`;
const HEADV = `precision highp float;in vec3 position,normal;in vec4 aA,aB;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform float uT,uWind;out vec3 vP,vN;out vec4 vA;flat out vec4 vB;`,
  HEADF = `precision highp float;precision highp int;precision highp sampler2DShadow;layout(location=0) out vec4 oA;layout(location=1) out vec4 oB;in vec3 vP,vN;in vec4 vA;flat in vec4 vB;${HASH}`,
  SWAY = `vec3 q=position;vec4 w=modelMatrix*vec4(q,1.);w.xz+=aB.z*vec2(sin(uT*1.7+w.x*.21+w.z*.17),cos(uT*1.3+w.x*.19))*uWind;`;
export function place(texts) {
  const U = {
      uSun: { value: V(0.5, 0.5, -0.7).normalize() },
      uMoon: { value: V(-0.4, 0.8, 0.35).normalize() },
      uEye: { value: V() },
      uShade: { value: new T.Matrix4() },
      tShade: { value: null },
      uLamps: { value: Array.from({ length: 8 }, () => new T.Vector4()) },
      uT: { value: 0 },
      uWind: { value: 1 },
      uWarm: { value: 0 },
      uOrange: { value: 0 },
      uBeam: { value: new T.Vector4() },
      uCover: { value: 0.5 },
      uDark: { value: 0 },
    },
    scene = new T.Scene(),
    cast = new T.Scene(),
    raw = (v, f, o = {}) =>
      new T.RawShaderMaterial({
        glslVersion: '300 es',
        vertexShader: v,
        fragmentShader: f,
        uniforms: U,
        side: T.DoubleSide,
        ...o,
      });
  const stuff = raw(
    HEADV +
      `void main(){${SWAY}vP=w.xyz;vN=mat3(modelMatrix)*normal;vA=aA;vB=aB;gl_Position=projectionMatrix*viewMatrix*w;}`,
    HEADF +
      LIT +
      `void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float d=distance(vP,uEye);float kind=floor(vA.z+.5),x=vB.w;vec2 l=light(vP,n,vA.y,d);float ink=vA.x;
if(kind==9.){vec2 c=floor(gl_FragCoord.xy/vec2(4.,6.));if(h2(c+floor(uT*9.))>.42*exp(-length(vP-uBeam.xyz)*.006))discard;put(.5,.9,ink,9.,vA.w,250.,d,0.);return;}
if(kind==6.){bool win=vB.y>1.5;l=win?vec2(.22,h1(floor(vB.x*7.))>.32?.95:.10):vec2(.0,1.);put(l.x,l.y,ink,6.,0.,vB.x,d,x/255.);return;}
if(kind==4.||kind==3.){float s=exp2(floor(log2(max(d,2.)*.011)));x=h2(floor(vP.xz/s+vP.y/s*.7)+3.7);if(kind==4.){float q=h2(floor(vP.xz/s*.5+vP.y/s)+9.);l*=.72+.5*q;}}
if(kind==5.&&vB.y>2.5){l=vec2(.02+.3*h1(floor(uT*14.)),1.);}
float id=vB.x;if(vB.y>.5&&vB.y<1.5){vec3 k=floor(n*1.6+.5);id=mod(id+dot(k,vec3(23.,57.,91.))+400.,211.);}put(l.x,l.y,ink,kind,vA.w,id,d,x);}`,
  );
  const land = raw(
    HEADV +
      `void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normal;vA=aA;vB=aB;gl_Position=projectionMatrix*viewMatrix*w;}`,
    HEADF +
      LIT +
      `void main(){vec3 n=normalize(vN);float d=distance(vP,uEye);vec2 l=light(vP,n,vA.y,d);float s=exp2(floor(log2(max(d,2.)*.014)));vec2 g=floor(vP.xz/s);float x=h2(g+.5),big=fb(vP.xz*.09);l*=.80+.42*big;float ink=0.,kind=3.;
float path=vA.x;if(path>.5){kind=7.;l=l*1.15+.06;}else if(vP.y<1.1){kind=7.;l=l*1.2+.05;}else if(d<90.&&h2(floor(vP.xz/.7)+7.)>.985&&path<.2){kind=6.;put(.05,.4,h2(floor(vP.xz/.7))>.5?2.:3.,6.,0.,212.,d,10./255.);return;}
if(vP.y>19.&&d>110.)ink=1.;l.x=mix(l.x,.93,smoothstep(120.,330.,d)*.6);put(l.x,l.y,ink,kind,0.,212.,d,x);}`,
  );
  const sea = raw(
    `precision highp float;in vec3 position;uniform mat4 viewMatrix,projectionMatrix;out vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    `precision highp float;precision highp sampler2DShadow;layout(location=0) out vec4 oA;layout(location=1) out vec4 oB;in vec3 vP;${HASH}` +
      LIT +
      `uniform vec4 uRip;void main(){float d=distance(vP,uEye);vec2 p=vP.xz;float f=1./(1.+d*.012);float a=sin(p.x*.32+uT*1.1+vn(p*.10)*5.),b=sin(p.x*.13-p.y*.22+uT*.8+vn(p*.07+4.)*4.),c=vn(p*.7+vec2(-uT*.7,uT*.3));float h=a*.30+b*.34+(c-.5)*.9*f;vec3 n=normalize(vec3(cos(p.x*.32+uT*1.1)*.10+(c-.5)*.35,1.,b*.12));vec3 v=normalize(uEye-vP),R=reflect(-v,n);float g=pow(max(dot(R,uSun),0.),26.),m=pow(max(dot(R,uMoon),0.),20.);float r=length(p-uRip.xy);h+=sin(r*1.6-uRip.z*7.)*exp(-pow((r-uRip.z*4.5)*.25,2.))*uRip.w;float day=.60-h*.26-g*0.+smoothstep(80.,420.,d)*.18;day=mix(day,.98,smoothstep(.15,.7,g));float nt=.10+.10*h+m*.9;for(int i=0;i<8;i++){vec4 l=uLamps[i];if(l.w<=0.)continue;vec2 q=p-l.xz;vec2 e=normalize(uEye.xz-l.xz);float al=dot(q,e),ac=abs(q.x*e.y-q.y*e.x);nt+=l.w*.8*step(0.,al)*exp(-ac*ac*.5/(1.+al*.02))*exp(-al*.03)*(.5+h);}put(day,nt,1.,2.,46.,251.,d,clamp(.5+h*.75+m*.3,0.,1.));}`,
    {},
  );
  U.uRip = { value: new T.Vector4(0, 0, 9, 0) };
  const sky = raw(
    `precision highp float;in vec3 position;uniform mat4 viewMatrix,projectionMatrix;out vec3 vD;void main(){vec4 q=inverse(projectionMatrix)*vec4(position.xy,1.,1.);vD=transpose(mat3(viewMatrix))*(q.xyz/q.w);gl_Position=vec4(position.xy,.99999,1.);}`,
    `precision highp float;precision highp sampler2DShadow;layout(location=0) out vec4 oA;layout(location=1) out vec4 oB;in vec3 vD;uniform float uCover;${HASH}` +
      LIT +
      `uniform float uDark;void main(){vec3 d=normalize(vD);float sd=dot(d,uSun),up=max(d.y,0.);vec2 p=d.xz/(up+.16)*1.25+vec2(uT*.012,0.);float c=fb(p*1.1),e=fb(p*1.1+uSun.xz*.22),k=smoothstep(.62-uCover*.32,.92-uCover*.25,c)*smoothstep(.0,.10,d.y);
if(uDark<.5){if(sd>mix(.9927,.9962,uWarm)){put(uWarm>.5?.05:.16,.9,2.,1.,47.,252.,599.,0.);return;}float day=1.-step(.10,k)*(.17+.55*k*clamp((e-c)*2.4+.45,0.,1.)),ink=1.;if(uWarm>.05){float lay=.5+.5*sin(d.y*62.+vn(vec2(atan(d.z,d.x)*5.,d.y*9.))*5.),w=uWarm*exp(-up*5.)*(.30+.70*smoothstep(.2,1.,sd))*smoothstep(.35,.9,lay);if(w>1.-day){day=1.-w*.85;ink=h2(floor(gl_FragCoord.xy/vec2(4.,6.)))>.5*sd?2.:3.;}}put(day,k*.1,ink,8.,48.,253.,599.,0.);return;}
float md=dot(d,uMoon);if(md>.9958){put(1.,.70+.30*vn(d.xy*60.),5.,1.,47.,254.,599.,0.);return;}
vec2 u=vec2(atan(d.z,d.x)*40.*sqrt(1.-d.y*d.y),d.y*46.),i=floor(u);float h=h2(i);vec2 f=abs(fract(u)-vec2(.3)-.4*vec2(h2(i+3.),h2(i+5.)));if(h>.74&&f.x<.045&&f.y<.17&&k<.35){float tw=.5+.5*sin(uT*(1.+3.*h)+h*90.);put(1.,h>.96?.75+.25*tw:.22+.4*tw,h>.985?3.:5.,6.,0.,253.,599.,(h>.955?10.:h>.90?11.:14.)/255.);return;}
put(1.-k*.4,k*.22,1.,8.,48.,253.,599.,0.);}`,
    { depthWrite: false },
  );
  const add = (o, shadow = true) => {
    o.frustumCulled = false;
    scene.add(o);
    return o;
  };
  {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const m = add(new T.Mesh(g, sky));
    m.renderOrder = -9;
    m.layers.set(1);
    const w = new T.PlaneGeometry(1300, 1100, 1, 1);
    w.rotateX(-Math.PI / 2);
    w.translate(390, 0, -100);
    const s = add(new T.Mesh(w, sea));
    s.layers.set(1);
  }

  /* pages of words. a page can be fixed to a wall: its four corners say where */
  const pages = [],
    page = (text, corners, node) => {
      pages.push({ text, corners, node });
      return pages.length - 1;
    };
  const fount = new Mould(),
    M0 = new Mould(),
    R = rng(11),
    hot = [],
    walls = [],
    lampAt = [];
  // the walk, as a line on the ground
  const way = [
      [-2, 66],
      [-14, 40],
      [-32, 14],
      [-38, -10],
      [-36, -24],
      [-22, -36],
      [-8, -39],
      [1, -40],
      [0, -56],
      [1, -75],
      [-1, -95],
      [1, -112],
      [4.5, -121],
      [12, -130],
      [20, -138],
      [25, -146],
      [16, -162],
      [4, -180],
      [-8, -190],
      [8, -198],
      [26, -205],
    ],
    onWay = (x, z) => {
      let m = 1e9;
      for (let i = 1; i < way.length; i++) {
        const [ax, az] = way[i - 1],
          [bx, bz] = way[i],
          dx = bx - ax,
          dz = bz - az,
          t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
        m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t));
      }
      return m;
    };
  {
    const nx = 150,
      nz = 190,
      X = (i) => mix(-190, 70, (i / nx) ** 0.62),
      Z = (j) => mix(74, -420, (j / nz) ** 1.25),
      P = [],
      N = [],
      A = [],
      B = [],
      I = [];
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const x = X(i),
          z = Z(j),
          y = ground(x, z),
          e = 0.6;
        P.push(x, y, z);
        const n = V(
          ground(x - e, z) - ground(x + e, z),
          2 * e,
          ground(x, z - e) - ground(x, z + e),
        ).normalize();
        N.push(n.x, n.y, n.z);
        const w = onWay(x, z),
          sq = Math.hypot(x - 7, z + 136);
        A.push(w < 2.3 || sq < 15 ? 1 : 0, 0.86, 3, 0);
        B.push(212, 0, 0, 0);
        if (i < nx && j < nz) {
          const a = j * (nx + 1) + i;
          I.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1);
        }
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
    g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3));
    g.setAttribute('aA', new T.BufferAttribute(new Float32Array(A), 4));
    g.setAttribute('aB', new T.BufferAttribute(new Float32Array(B), 4));
    g.setIndex(I);
    add(new T.Mesh(g, land));
  }

  /* the name */
  page(texts.about);
  const name = [];
  for (const [word, z, h, base, gap] of [
    ['PRANAV', -21, 11.6, 18.9, 0.26],
    ['GARG', 1, 10.6, 3.4, 0.3],
  ])
    for (const l of letters(word, h, 2.55, { gap })) {
      const X = l.out[0].map((p) => p[0]),
        Y = l.out[0].map((p) => p[1]),
        x0 = Math.min(...X),
        x1 = Math.max(...X),
        y0 = Math.min(...Y),
        y1 = Math.max(...Y),
        m = new Mould(),
        g = new T.Group(),
        pg = page(
          texts.posts[name.length % texts.posts.length].slice(name.length * 41),
          [V(x0, y1, 1.6), V(x1, y1, 1.6), V(x1, y0, 1.6), V(x0, y0, 1.6)],
          g,
        );
      solid(
        m,
        l,
        3.2,
        { ink: INK.red, tone: 1.0, page: pg, kind: K.block, flat: 0 },
        { ink: INK.main, tone: 0.12, page: pg, kind: K.solid, flat: 1 },
      );
      const o = m.mesh(stuff);
      o.frustumCulled = false;
      g.add(o);
      g.position.set(l.x - 1, base + h / 2, z);
      g.userData = { home: g.position.clone(), hop: 9, letter: l.c };
      scene.add(g);
      o.userData.hot = ['letter', g];
      hot.push(o);
      name.push(g);
    }

  /* houses. words on the wall that faces you, a red roof, windows that light up */
  function house(
    x,
    z,
    w,
    d,
    h,
    ry,
    text,
    { roof = 1, big = false, tone = 0.97, lean = 0.55, base = null } = {},
  ) {
    const y = (base ?? ground(x, z)) - 0.3,
      m = M(x, y, z, ry),
      at = (a, b, c) => V(a, b, c).applyMatrix4(m),
      W = w / 2,
      D = d / 2,
      r = h + W * lean * roof,
      pg = page(text, [at(-W, h, D), at(W, h, D), at(W, 0, D), at(-W, 0, D)]),
      o = { ink: 0, tone, page: pg },
      q = (a, b, c, e, k) =>
        M0.quad(at(...a).toArray(), at(...b).toArray(), at(...c).toArray(), at(...e).toArray(), k);
    Mould.id += 1;
    const id = ((Mould.id * 7) % 199) + 1;
    q([-W, 0, D], [W, 0, D], [W, h, D], [-W, h, D], { ...o, id });
    q([W, 0, D], [W, 0, -D], [W, h, -D], [W, h, D], { ...o, id, tone: tone * 0.86 });
    q([-W, 0, -D], [-W, 0, D], [-W, h, D], [-W, h, -D], { ...o, id, tone: tone * 0.86 });
    q([W, 0, -D], [-W, 0, -D], [-W, h, -D], [W, h, -D], { ...o, id });
    const ov = 0.5,
      e = h - ov * lean;
    q([-W - ov, e, D + ov], [0, r, D + ov], [0, r, -D - ov], [-W - ov, e, -D - ov], {
      ink: INK.red,
      tone: 0.62,
      page: pg,
      id: id + 3,
    });
    q([0, r, D + ov], [W + ov, e, D + ov], [W + ov, e, -D - ov], [0, r, -D - ov], {
      ink: INK.red,
      tone: 0.62,
      page: pg,
      id: id + 5,
    });
    for (const s of [1, -1])
      M0.put(
        (() => {
          const g = new T.BufferGeometry();
          g.setAttribute(
            'position',
            new T.BufferAttribute(
              new Float32Array([...at(-W, h, D * s), ...at(W, h, D * s), ...at(0, r, D * s)]),
              3,
            ),
          );
          g.computeVertexNormals();
          return g;
        })(),
        null,
        { ...o, id },
      );
    M0.put(box(1, 2, 1), m.clone().multiply(M(W * 0.45, r - 0.2, -D * 0.4)), {
      ink: 0,
      tone: 0.7,
      page: pg,
      id: id + 9,
    });
    const win = (a, b, face) => {
      const s = 0.62,
        k = face
          ? [
              [W + 0.06, b - 0.8, a + s],
              [W + 0.06, b - 0.8, a - s],
              [W + 0.06, b + 0.8, a - s],
              [W + 0.06, b + 0.8, a + s],
            ]
          : [
              [a - s, b - 0.8, D + 0.06],
              [a + s, b - 0.8, D + 0.06],
              [a + s, b + 0.8, D + 0.06],
              [a - s, b + 0.8, D + 0.06],
            ];
      q(...k, { ink: INK.gold, kind: K.rune, rune: 3, flat: 2, id: 20 + Math.floor(R() * 170) });
      if (face)
        q(...k.map((p) => [-p[0], p[1], p[2]]), {
          ink: INK.gold,
          kind: K.rune,
          rune: 3,
          flat: 2,
          id: 20 + Math.floor(R() * 170),
        });
    };
    if (big) {
      win(0, h + W * lean * 0.42);
    } else
      for (let a = -W + 1.6; a < W - 1; a += 2.7)
        for (let b = 2; b < h - 0.8; b += 3) if (!(Math.abs(a) < 1 && b < 3)) win(a, b);
    for (let a = -D + 1.7; a < D - 1; a += 3) for (let b = 2; b < h - 0.8; b += 3) win(a, b, true);
    q([-0.75, 0, D + 0.08], [0.75, 0, D + 0.08], [0.75, 2.3, D + 0.08], [-0.75, 2.3, D + 0.08], {
      ink: INK.red,
      tone: 0.25,
      kind: K.solid,
      id: id + 11,
    });
    walls.push({ x, z, r: Math.max(W, D) + 1.1, m: m.clone().invert(), W: W + 0.9, D: D + 0.9 });
    return pg;
  }
  // five walls with five posts on them
  const street = [
    [10.8, -60, 11, 9, 9.2],
    [-10.6, -74, 11, 8, 8.6],
    [11, -90, 11.5, 8, 9.6],
    [-10.6, -104, 11, 8, 8.4],
    [12, -117, 11, 7, 8.8],
  ];
  texts.posts.slice(0, 5).forEach((t, i) => {
    const [x, z, w, d, h] = street[i];
    house(x, z, w, d, h, x > 0 ? -0.1 : 0.1, t, { big: true, base: ground(x, z + d / 2) });
  });
  // the rest of the town, up the slope and along the water
  const spare = texts.rest,
    small = [
      [-24, -56],
      [-26, -70],
      [-23, -88],
      [-27, -103],
      [-25, -120],
      [24, -76],
      [23, -104],
      [-38, -64],
      [-40, -82],
      [-38, -98],
      [-41, -116],
      [-16, -132],
      [-24, -142],
      [-52, -74],
      [-54, -92],
      [-52, -110],
      [-36, -134],
      [-48, -130],
      [25, -62],
      [-14, -154],
      [-27, -160],
      [-66, -86],
      [-65, -104],
      [-42, -150],
    ];
  small.forEach(([x, z], i) => {
    const w = 5.5 + R() * 3.5,
      h = 4.2 + Math.floor(R() * 3) * 1.5;
    if (pages.length < 44)
      house(x + R() * 3, z, w, 5.5 + R() * 3, h, (R() - 0.5) * 0.7, spare[i % spare.length], {
        tone: 0.9 + R() * 0.1,
      });
  });
  // a tower with a bell
  {
    const x = -13,
      z = -122,
      y = ground(x, z);
    M0.put(box(4.4, 17, 4.4), M(x, y + 8.5, z), { tone: 0.98, page: 5, id: 171 });
    M0.put(box(5, 0.8, 5), M(x, y + 17.2, z), { tone: 0.7, page: 5 });
    for (const [a, b] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ])
      M0.put(box(0.7, 3, 0.7), M(x + a * 1.8, y + 19, z + b * 1.8), { tone: 0.9, page: 5 });
    M0.put(cone(3.9, 5, 4), M(x, y + 23, z, Math.PI / 4), { ink: INK.red, tone: 0.6, page: 5 });
    M0.put(cone(1, 1.8, 10), M(x, y + 19, z), { ink: INK.gold, tone: 0.5, kind: K.solid });
    walls.push({ x, z, r: 3.6, m: M(x, 0, z).invert(), W: 3, D: 3 });
  }
  /* trees */
  const tree = (x, z, s, tall) => {
    const y = ground(x, z);
    if (y < 1.4 || onWay(x, z) < 3.4 || walls.some((w) => Math.hypot(w.x - x, w.z - z) < w.r + 2 * s)) return;
    const id = 60 + Math.floor(R() * 90);
    if (Math.hypot(x - ROW.x, z - ROW.z) < 16) return;
    if (tall) {
      M0.put(can(0.16 * s, 0.22 * s, 1.4 * s, 6), M(x, y + 0.7 * s, z), { tone: 0.4, kind: K.solid, id });
      M0.put(new T.SphereGeometry(1, 9, 8), M(x, y + 4.6 * s, z, 0, 0, 0, [1.05 * s, 3.9 * s, 1.05 * s]), {
        tone: 0.62,
        kind: K.leaf,
        flat: 0,
        sway: 0.12,
        id,
        ink: INK.main,
      });
    } else {
      M0.put(can(0.22 * s, 0.34 * s, 2.6 * s, 6), M(x, y + 1.3 * s, z), { tone: 0.4, kind: K.solid, id });
      for (let i = 0; i < 4; i++) {
        const a = i * 1.9 + x;
        M0.put(
          ball(1, 1),
          M(x + Math.cos(a) * 1.1 * s, y + (3.2 + i * 0.45) * s, z + Math.sin(a) * 1.1 * s, a, 0, 0, [
            1.7 * s,
            1.35 * s,
            1.7 * s,
          ]),
          { tone: 0.85, kind: K.leaf, flat: 0, sway: 0.1, id, ink: INK.main },
        );
      }
    }
  };
  for (let i = 0; i < 150; i++) {
    const x = -20 - R() * 95,
      z = 40 - R() * 300;
    if (Math.abs(x) < 34 && z > -34) continue;
    tree(x, z, 1 + R() * 0.8, R() > 0.55);
  }
  for (const [x, z] of [
    [-37, 26],
    [-41, 8],
    [31, -40],
    [27, -36],
    [19, -50],
    [-19, -48],
    [20, -86],
    [-19, -96],
    [21, -128],
    [-20, -66],
  ])
    tree(x, z, 1.25, R() > 0.5);
  /* harbour: a mole of stones, a lighthouse, a jetty */
  const LH = V(80, 0, -120);
  {
    for (let i = 0; i < 26; i++) {
      const t = i / 25;
      M0.put(
        ball(1, 0),
        M(mix(36, 82, t), -0.2 + R() * 0.5, mix(-104, -120, t) + R() * 2, R() * 6, R() * 3, 0, [
          2.6 + R(),
          1.5,
          2.4 + R(),
        ]),
        { tone: 0.75, kind: K.dots, ink: 0 },
      );
    }
    M0.put(can(6.5, 8, 2.6, 14), M(LH.x, 1, LH.z), { tone: 0.7, page: 6, flat: 0 });
    for (let i = 0; i < 6; i++) {
      const a = 3.5 - i * 0.32,
        b = 3.5 - (i + 1) * 0.32;
      M0.put(new T.CylinderGeometry(b, a, 3.6, 18, 1, true), M(LH.x, 4 + i * 3.6, LH.z), {
        ink: i % 2 ? INK.red : 0,
        tone: i % 2 ? 0.5 : 1,
        page: 7 + (i % 2),
        flat: 0,
        id: 31 + i,
      });
    }
    M0.put(can(2.5, 2.5, 0.6, 16), M(LH.x, 24, LH.z), { tone: 0.5, page: 7 });
    M0.put(can(1.3, 1.3, 2.6, 12), M(LH.x, 25.6, LH.z), {
      ink: INK.gold,
      kind: K.rune,
      rune: 10,
      flat: 0,
      id: 44,
    });
    M0.put(cone(2.2, 2, 14), M(LH.x, 28, LH.z), { ink: INK.red, tone: 0.4, page: 7 });
    for (let i = 0; i < 16; i++) M0.put(box(3, 0.3, 1.3), M(27 + i * 1.6, 1.4, -147), { tone: 0.8, page: 5 });
    for (let i = 0; i < 9; i++)
      for (const s of [-1.3, 1.3])
        M0.put(can(0.18, 0.18, 4, 5), M(27 + i * 3, 0, -147 + s), { tone: 0.4, kind: K.solid });
  }
  const world = add(M0.mesh(stuff));
  /* the light that goes looking */
  const beam = (() => {
    const m = new Mould();
    for (const s of [0]) {
      const g = new T.CylinderGeometry(0.6, 13, 150, 12, 1, true);
      g.translate(0, -75, 0);
      g.rotateZ(Math.PI / 2);
      m.put(g, null, { ink: INK.gold, kind: K.beam, tone: 1, page: 45, flat: 0, id: 250 });
    }
    const o = add(m.mesh(stuff));
    o.position.set(LH.x, 25.6, LH.z);
    o.layers.set(1);
    return o;
  })();
  /* three boats, three talks */
  const boats = texts.talks.map((t, i) => {
    const g = new T.Group(),
      m = new Mould(),
      pg = page(
        t + '  ' + t,
        [V(-0.4, 11.6, 0.12), V(6.4, 11.6, 0.12), V(6.4, 2.6, 0.12), V(-0.4, 2.6, 0.12)],
        g,
      ),
      hull = new T.Shape(
        [
          [-4.6, 1.6],
          [6.4, 1.6],
          [4.9, -0.6],
          [-3.6, -0.6],
        ].map((p) => new T.Vector2(...p)),
      );
    m.put(new T.ExtrudeGeometry(hull, { depth: 2.4, bevelEnabled: false }), M(0, 0.3, -1.2), {
      ink: INK.red,
      tone: 0.45,
      page: pg,
    });
    m.put(can(0.13, 0.16, 12.4, 6), M(-0.7, 7, 0), { tone: 0.3, kind: K.solid });
    m.quad([-0.3, 2.6, 0.1], [6.2, 2.9, 0.1], [5.2, 11.2, 0.1], [-0.3, 11.9, 0.1], { tone: 1.02, page: pg });
    m.quad([-1, 11.4, 0], [-4.4, 2.4, 0], [-1, 2.6, 0], [-1, 11.4, 0], { tone: 0.9, page: pg });
    m.put(ball(0.42, 1), M(-3.9, 3.1, 0), { ink: INK.gold, kind: K.rune, rune: 10, flat: 0 });
    const o = m.mesh(stuff);
    o.frustumCulled = false;
    g.add(o);
    g.userData = { x: [66, 84, 66][i], z: [-154, -147, -138.5][i], ph: i * 2.1, find: 0 };
    g.scale.setScalar(1.25);
    scene.add(g);
    o.userData.hot = ['boat', g];
    hot.push(o);
    return g;
  });
  /* CAT, or CATER: they stand below the bomb, which has opinions */
  const tiles = [...'CATER'].map((c, i) => {
    const m = new Mould(),
      g = new T.Group(),
      s = 4.1,
      l = letters(c, 2.75, 0.92)[0];
    m.put(box(s, s, 1.7), null, {
      ink: i > 2 ? INK.gold : INK.ice,
      tone: i > 2 ? 0.5 : 0.7,
      kind: K.dots,
      page: 9 + i,
      id: 90 + i,
    });
    solid(
      m,
      l,
      0.3,
      { ink: i > 2 ? INK.orange : INK.main, kind: K.rune, rune: 32, flat: 0, id: 120 + i },
      { ink: INK.main, tone: 0.06, kind: K.blank, flat: 0, id: 120 + i },
      M(0, 0, 0.95),
    );
    const o = m.mesh(stuff);
    o.frustumCulled = false;
    g.add(o);
    g.userData = {
      k: i,
      y: i > 2 ? 70 : 0,
      vy: 0,
      hx: (i - (i > 2 ? 2 : 1)) * ROW.gap,
      ox: 0,
      vx: 0,
      rot: 0,
      spin: 0,
      f: 0,
    };
    g.scale.setScalar(ROW.s / s);
    g.rotation.order = 'YXZ';
    scene.add(g);
    o.userData.hot = ['tile', g];
    hot.push(o);
    return g;
  });
  const fizz = (() => {
    const m = new Mould(),
      g = new T.Group(),
      S = (r, x, y, z, s, o, rz = 0) =>
        m.put(
          new T.SphereGeometry(1, 16, 12),
          M(
            x,
            y,
            z,
            0,
            0,
            rz,
            s.map((q) => q * r),
          ),
          { flat: 0, kind: K.words, ...o },
        );
    S(1, 0, 2.3, 0, [1.75, 2.3, 1.55], { ink: INK.sea, tone: 0.52, page: 15, id: 130 });
    S(1, 0, 4.7, 0, [1.35, 1.25, 1.25], { ink: INK.sea, tone: 0.52, page: 15, id: 130 });
    S(1, 0, 2.1, 0.62, [1.25, 1.75, 1.1], { ink: INK.ice, tone: 1.15, page: 15, id: 131 });
    for (const s of [-1, 1]) {
      S(1, s * 0.48, 5.0, 0.98, [0.36, 0.42, 0.3], { ink: INK.main, tone: 1.2, kind: K.blank, id: 132 });
      S(1, s * 0.46, 5.0, 1.24, [0.17, 0.21, 0.12], { ink: INK.main, tone: 0, kind: K.solid, id: 133 });
      S(1, s * 1.9, 2.7, 0, [0.42, 1.45, 0.7], { ink: INK.sea, tone: 0.42, page: 15, id: 134 }, s * 0.5);
      S(1, s * 0.75, 0.2, 0.7, [0.7, 0.26, 0.9], { ink: INK.gold, tone: 0.5, kind: K.solid, id: 135 });
    }
    g.rotation.order = 'YXZ';
    g.scale.setScalar(0.62);
    m.put(cone(0.42, 1, 8), M(0, 4.55, 1.6, 0, Math.PI / 2), {
      ink: INK.gold,
      tone: 0.45,
      kind: K.solid,
      flat: 0,
      id: 136,
    });
    const o = m.mesh(stuff);
    o.frustumCulled = false;
    g.add(o);
    scene.add(g);
    o.userData.hot = ['fizz', g];
    hot.push(o);
    return g;
  })();
  /* the bomb on the hill. its fuse is the one character that schedules everything */
  const bang = (() => {
    const k = bomb(),
      m = new Mould(),
      g = new T.Group(),
      s = 7.4,
      o = (G, q) => {
        G.scale(s, s, s);
        m.put(G, null, q);
      };
    o(k.body, { ink: INK.main, tone: 0.92, page: 16, flat: 0, id: 140 });
    o(k.cap, { ink: INK.main, tone: 0.85, page: 17, flat: 0, id: 141 });
    o(k.fuse, { ink: INK.main, tone: 0.9, kind: K.solid, flat: 0, id: 142 });
    o(k.crack, { ink: INK.orange, tone: 0.1, kind: K.solid, flat: 3, id: 143 });
    const st = new Mould(),
      sk = k.star;
    sk.translate(-k.end.x, -k.end.y, 0);
    sk.scale(s * 1.5, s * 1.5, s * 1.5);
    st.put(sk, null, { ink: INK.orange, tone: 0.1, kind: K.solid, flat: 3, id: 144 });
    const a = m.mesh(stuff),
      b = st.mesh(stuff);
    a.frustumCulled = b.frustumCulled = false;
    b.position.copy(k.end).multiplyScalar(s);
    g.add(a, b);
    const y = ground(...HILL);
    g.position.set(HILL[0], y + s - 0.8, HILL[1]);
    g.rotation.y = 0.72;
    scene.add(g);
    for (const q of [a, b]) {
      q.userData.hot = ['bomb', g];
      hot.push(q);
    }
    return { g, star: b };
  })();
  /* a fountain, where the square is */
  {
    const y = ground(7, -143);
    fount.put(can(4.4, 4.7, 1.3, 16), M(7, y + 0.5, -143), { tone: 0.8, page: 5 });
    fount.put(can(3.8, 3.8, 0.3, 16), M(7, y + 1.15, -143), { ink: INK.sea, tone: 0.6, kind: K.dots });
    fount.put(can(0.5, 0.8, 4, 8), M(7, y + 2.4, -143), { tone: 0.85, page: 5 });
    fount.put(can(2, 0.6, 0.7, 14), M(7, y + 4.4, -143), { tone: 0.9, page: 5 });
    fount.put(new T.CylinderGeometry(2.5, 0.3, 3, 9, 4, true), M(7, y + 5.8, -143), {
      ink: INK.sea,
      tone: 0.8,
      kind: K.leaf,
      flat: 0,
      sway: 0.12,
      id: 170,
    });
    add(fount.mesh(stuff));
  }
  /* animals */
  const beast = (parts, h) => {
      const g = new T.Group();
      g.legs = [];
      const m = new Mould();
      parts(m);
      const o = m.mesh(stuff);
      o.frustumCulled = false;
      g.add(o);
      g.body = o;
      for (const [x, z, l, r, q] of h) {
        const n = new Mould();
        n.put(can(r, r * 0.8, l, 6), M(0, -l / 2, 0), { flat: 0, ...q });
        const e = n.mesh(stuff);
        e.frustumCulled = false;
        e.position.set(x, l, z);
        g.add(e);
        g.legs.push(e);
      }
      scene.add(g);
      return g;
    },
    S = (m, s, x, y, z, q, rx = 0) =>
      m.put(new T.SphereGeometry(1, 12, 9), M(x, y, z, 0, rx, 0, s), { flat: 0, ...q });
  const dark = { ink: 0, tone: 0.06, kind: K.solid, id: 150 },
    cat = beast(
      (m) => {
        S(m, [0.62, 0.66, 1.45], 0, 1.75, 0, dark);
        S(m, [0.56, 0.54, 0.54], 0, 2.6, 1.6, dark);
        for (const s of [-1, 1]) m.put(cone(0.22, 0.55, 4), M(s * 0.32, 3.18, 1.55), { ...dark, flat: 0 });
        S(m, [0.1, 0.12, 0.06], -0.2, 2.68, 2.1, { ink: INK.gold, kind: K.rune, rune: 47, id: 152 });
        S(m, [0.1, 0.12, 0.06], 0.2, 2.68, 2.1, { ink: INK.gold, kind: K.rune, rune: 47, id: 152 });
      },
      [
        [-0.36, 1, 1.5, 0.17, dark],
        [0.36, 1, 1.5, 0.17, dark],
        [-0.36, -1, 1.5, 0.18, dark],
        [0.36, -1, 1.5, 0.18, dark],
      ],
    );
  cat.tail = (() => {
    const c = new T.CatmullRomCurve3([V(0, 0, 0), V(0, 0.5, -0.7), V(0, 1.5, -0.9), V(0, 2.2, -0.5)]),
      m = new Mould();
    m.put(new T.TubeGeometry(c, 14, 0.14, 6), null, { ...dark, flat: 0 });
    const o = m.mesh(stuff);
    o.frustumCulled = false;
    o.position.set(0, 1.95, -1.3);
    cat.add(o);
    return o;
  })();
  cat.body.userData.hot = ['cat', cat];
  hot.push(cat.body);
  const wool = { ink: 0, tone: 1.18, kind: K.leaf, id: 160 },
    face = { ink: 0, tone: 0.1, kind: K.solid, id: 161 },
    sheep = [
      [17, 21],
      [23, 27],
      [12, 33],
      [-12, 24],
      [28, 14],
      [20, 36],
      [-22, 32],
    ].map(([x, z], i) => {
      const g = beast(
        (m) => {
          S(m, [1.15, 1.05, 1.6], 0, 1.75, 0, wool);
          S(m, [0.42, 0.5, 0.6], 0, 1.95, 1.75, face);
          for (const s of [-1, 1]) S(m, [0.32, 0.12, 0.16], s * 0.5, 2.2, 1.55, face);
        },
        [
          [-0.55, 0.85, 0.95, 0.14, face],
          [0.55, 0.85, 0.95, 0.14, face],
          [-0.55, -0.85, 0.95, 0.14, face],
          [0.55, -0.85, 0.95, 0.14, face],
        ],
      );
      g.userData = { x, z, a: i * 2.4, hop: 9, ph: i * 1.7 };
      g.body.userData.hot = ['sheep', g];
      hot.push(g.body);
      return g;
    });
  const birds = Array.from({ length: 16 }, (_, i) => {
    const g = new T.Group();
    g.w = [-1, 1].map((s) => {
      const m = new Mould();
      m.quad([0, 0, 0.5], [s * 2.1, 0, 0.1], [s * 2.1, 0, -0.25], [0, 0, -0.6], {
        ...dark,
        tone: 0,
        id: 155,
      });
      const o = m.mesh(stuff);
      o.frustumCulled = false;
      g.add(o);
      return o;
    });
    g.userData = { ph: i * 1.3, r: 20 + ((i * 7) % 17), h: (i * 5) % 9 };
    scene.add(g);
    return g;
  });
  const whale = (() => {
    const m = new Mould(),
      g = new T.Group(),
      skin = { ink: INK.sea, tone: 0.35, page: 18, kind: K.words, id: 165 };
    S(m, [3.4, 3, 8.5], 0, 0, 0, skin);
    S(m, [3.0, 1.4, 6.4], 0, -1.5, 1.2, { ...skin, tone: 1, id: 166 });
    m.put(cone(1.5, 7, 8), M(0, 0.6, -9.5, 0, -Math.PI / 2 + 0.25), { ...skin, flat: 0 });
    for (const s of [-1, 1]) {
      m.quad([0, 1.6, -12], [s * 4.4, 2.6, -14.4], [s * 3.8, 2.4, -15.4], [0, 1.6, -13.6], skin);
      m.quad([s * 2.8, -0.6, 3], [s * 7, -2.4, 0.2], [s * 6.4, -2.4, -1.2], [s * 2.6, -0.8, 0.6], skin);
      S(m, [0.25, 0.25, 0.25], s * 2.9, 0.2, 5.4, { ...dark, id: 167 });
    }
    const o = m.mesh(stuff);
    o.frustumCulled = false;
    g.add(o);
    const n = new Mould();
    n.put(new T.CylinderGeometry(2.6, 0.3, 7, 9, 4, true), M(0, 6.6, 4), {
      ink: INK.sea,
      tone: 0.55,
      kind: K.leaf,
      flat: 0,
      sway: 0.3,
      id: 168,
    });
    n.put(ball(2.2, 1), M(0, 10.4, 4, 0, 0, 0, [1.5, 0.7, 1.5]), {
      ink: INK.sea,
      tone: 0.6,
      kind: K.leaf,
      flat: 0,
      sway: 0.3,
      id: 168,
    });
    g.spout = n.mesh(stuff);
    g.spout.frustumCulled = false;
    g.add(g.spout);
    scene.add(g);
    o.userData.hot = ['whale', g];
    hot.push(o);
    return g;
  })();
  while (pages.length < 45) page(texts.about);
  page(texts.about);
  page(texts.sea);
  page(texts.sun);
  page(texts.sky); // 45 the light, 46 the sea, 47 the sun, 48 the sky

  /* shadows */
  const srt = new T.WebGLRenderTarget(1536, 1536, { depthTexture: new T.DepthTexture(1536, 1536) });
  srt.depthTexture.compareFunction = 515;
  srt.depthTexture.minFilter = srt.depthTexture.magFilter = T.LinearFilter;
  U.tShade.value = srt.depthTexture;
  const dm = raw(
      HEADV + `void main(){${SWAY}vP=vN=vec3(0.);vA=aA;vB=aB;gl_Position=projectionMatrix*viewMatrix*w;}`,
      'precision highp float;layout(location=0) out vec4 o;void main(){o=vec4(1.);}',
      { side: T.DoubleSide },
    ),
    sc = new T.OrthographicCamera(-1, 1, 1, -1, 1, 400),
    sx = V(),
    S0 = 62;
  const shadow = (r, eye, dir, night) => {
    const L = night > 0.5 ? U.uMoon.value : U.uSun.value,
      y = Math.max(L.y, 0.16);
    sx.copy(eye).addScaledVector(dir, S0 * 0.62);
    sx.y = 6;
    sx.x = Math.round(sx.x / 2) * 2;
    sx.z = Math.round(sx.z / 2) * 2;
    sc.left = sc.bottom = -S0;
    sc.right = sc.top = S0;
    sc.position.copy(sx).addScaledVector(V(L.x, y, L.z).normalize(), 180);
    sc.lookAt(sx);
    sc.updateProjectionMatrix();
    sc.updateMatrixWorld();
    U.uShade.value.multiplyMatrices(sc.projectionMatrix, sc.matrixWorldInverse);
    scene.overrideMaterial = dm;
    r.setRenderTarget(srt);
    r.clear(true, true, false);
    r.render(scene, sc);
    scene.overrideMaterial = null;
  };
  return {
    U,
    scene,
    pages,
    name,
    boats,
    beam,
    LH,
    tiles,
    fizz,
    bang,
    cat,
    sheep,
    birds,
    whale,
    hot,
    walls,
    shadow,
    way,
    street,
  };
}
