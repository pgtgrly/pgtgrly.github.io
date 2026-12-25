// The cast: a small tinkerer, a bomb on legs and a penguin. Carved from distance functions, then inked by the press. Their faces are drawn on, line by line.
import * as T from './kit/three.min.js';
import { V, at, ball, box, can, ring, blob, bend } from './kit/geo.js';
import { ball as B, egg, bone, smin, smax, clamp, mix, smooth, TAU } from './kit/shape.js';
import { P, pen, merge, tint, newId } from './ink.js';

export const INKS = {
  skin: tint(6, 34, 52),
  hair: tint(70, 45, 10),
  suit: tint(0, 100, 92),
  suit2: tint(0, 100, 92),
  glove: tint(0, 6, 28),
  boot: tint(35, 60, 70),
  scarf: tint(0, 12, 100),
  steel: tint(26, 8, 6),
  brass: tint(0, 28, 95),
  glass: tint(48, 0, 8),
  blue: tint(82, 38, 0),
  sky: tint(50, 4, 0),
  white: [0, 0, 0],
  beak: tint(0, 38, 100),
  orange: tint(0, 72, 100),
  black: tint(45, 40, 25),
};
let plain;
export const PLAIN = () => (plain ||= pen({ key: 'plain' }));
export const solid = (g, m) => {
  const o = new T.Mesh(g, m || PLAIN());
  o.frustumCulled = false;
  return o;
};
const carve = (f, lo, hi, cell, c, o) => P(blob(f, lo, hi, cell), c, o);

/* a sheet laid on a carved surface from the front, for drawing on */
export function decal(f, x0, x1, y0, y1, n = 34, lift = 0.006, far = 1, id = 51) {
  const g = new T.PlaneGeometry(1, 1, n, n),
    p = g.attributes.position,
    u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = mix(x0, x1, u.getX(i)),
      y = mix(y0, y1, u.getY(i));
    let z = far,
      k = 0;
    for (; k < 40; k++) {
      const d = f(x, y, z);
      if (d < 0.001) break;
      z -= Math.max(d * 0.8, 0.002);
      if (z < -0.2) break;
    }
    p.setXYZ(i, x, y, z + lift);
  }
  g.computeVertexNormals();
  return P(g, [0, 0, 0], { line: 0, id });
}

/* faces: eyes, lids, brows and mouth as an inker's marks. Units: the head is about .35 across its half */
const FACE = `uniform vec4 uEye,uBrow,uMou,uAt;uniform vec3 uSkin,uIn;uniform vec2 uSoot;in vec2 vU;float el(vec2 p,vec2 r){float k=length(p/r);return (k-1.)*min(r.x,r.y);}
float sg(vec2 p,vec2 a,vec2 b,float r0,float r1){vec2 e=b-a,w=p-a;float h=clamp(dot(w,e)/dot(e,e),0.,1.);return length(w-e*h)-mix(r0,r1,h);}`;
const FRAG = `vec2 p=vP.xy;bool on=false;c=uSkin;float aw=fwidth(p.x)*.8+1e-5;
for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec2 e=vec2(p.x*s-uAt.x,p.y-uAt.y),r=vec2(uAt.z,uAt.w);e.x*=1.;float d=el(e,r),lid=mix(-r.y*1.15,r.y*1.25,uEye.z),low=-r.y*mix(1.3,.35,uEye.w);
float top=lid-e.x*uBrow.y*.5;bool open=e.y<top&&e.y>low+abs(e.x)*.3*uEye.w;
if(d<.012){on=true;if(d<0.&&open){c=vec3(0.);flt=1.;vec2 q=vec2(p.x*s,p.y)-uAt.xy-vec2(uEye.x*s,uEye.y)*r*.46;float pu=el(q,r*uBrow.w),gl=el(q-vec2(-.35*s,.35)*r*uBrow.w,r*uBrow.w*.3);K=max(K,smoothstep(aw,-aw,pu)*smoothstep(-aw,aw,gl));K=max(K,smoothstep(.008+aw,.008-aw,abs(e.y-top))*step(-r.y,top));}K=max(K,smoothstep(.0065+aw,.0065-aw,abs(d+.001)-.004*smoothstep(-.02,.06,e.y)));if(d<0.&&!open){flt=max(flt,.0);K=max(K,smoothstep(.007+aw,.007-aw,abs(e.y-min(top,r.y))));}}
vec2 b=vec2(p.x*s,p.y)-uAt.xy-vec2(0.,uAt.w*1.42+uBrow.x);float bw=uBrow.z,bd=min(sg(b,vec2(-uAt.z*1.05,-uBrow.y*.055),vec2(uAt.z*.1,uBrow.y*.02+.014),bw*.85,bw),sg(b,vec2(uAt.z*.1,uBrow.y*.02+.014),vec2(uAt.z*1.35,uBrow.y*.05-.012),bw,bw*.2));if(bw>0.&&bd<aw){on=true;K=max(K,smoothstep(aw,-aw,bd));}}
{vec2 m=p-vec2(uMou.w,uIn.x);float w=uMou.z,x=m.x/w,cu=uMou.y*(x*x-.25)*w*1.1;if(abs(x)<1.25){float op=uMou.x*w*sqrt(max(0.,1.-x*x)),y=m.y-cu,ti=smoothstep(1.02,.8,abs(x)),up=y-op*.35,dn=-(y+op*1.0);if(uMou.x>.04&&abs(x)<1.&&up<0.&&dn<0.){on=true;flt=1.;c=vec3(0.,.85,.7);float th=op*.35-.03*smoothstep(.1,.4,uMou.x);if(y>th){c=vec3(0.);K=max(K,smoothstep(.006,.002,abs(y-th)));}else{float to=el(m-vec2(0.,cu-op*.95),vec2(w*.55,op*.55));if(to>0.)K=1.;}}
float ld=min(abs(up),uMou.x>.04?abs(dn):9.);float lw=(.0075+.004*(1.-abs(x)))*ti;if(abs(x)<1.03&&ld<lw+aw){on=true;K=max(K,smoothstep(lw+aw,lw-aw,ld));}for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec2 q=m-vec2(s*w,uMou.y*.75*w*1.1);float cd=abs(length(q-vec2(-s*.02,0.))-.022);if(q.x*s>-.004&&cd<.005){on=true;K=max(K,smoothstep(.005+aw,.005-aw,cd));}}}}
if(uIn.y>0.){for(int i=0;i<6;i++){float f=float(i),s=mod(f,2.)*2.-1.;vec2 q=p-vec2(s*(.17+.035*floor(f/2.)),uIn.z-.012*floor(f/2.)*s);if(length(q)<.0075){on=true;K=1.;}}}
if(uSoot.x>0.){float so=vn(p*13.+3.)*.6+vn(p*31.)*.4+smoothstep(.12,.34,length(p-vec2(0.,-.02)))*.35;if(so>1.12-uSoot.x*.62&&K<.5&&flt<.5){on=true;K=max(K,smoothstep(.35,.65,fract((p.x+p.y*1.4)*60.))*.9);}}
if(!on)discard;`;
export class Face {
  constructor(
    sdf,
    {
      eye = [0.108, 0.045, 0.083, 0.108],
      skin = INKS.skin,
      mouth = -0.16,
      wide = 0.1,
      brow = 0.018,
      pupil = 0.46,
      freckle = 0,
      fy = -0.09,
      box: b = [-0.3, 0.3, -0.3, 0.3],
      far = 1,
      id = 51,
    } = {},
  ) {
    const u = (this.u = {
      uEye: { value: new T.Vector4(0, 0, 1, 0) },
      uBrow: { value: new T.Vector4(0, 0, brow, pupil) },
      uMou: { value: new T.Vector4(0, 0.5, wide, 0) },
      uAt: { value: new T.Vector4(...eye) },
      uSkin: { value: new T.Vector3(...skin) },
      uIn: { value: new T.Vector3(mouth, freckle, fy) },
      uSoot: { value: new T.Vector2(0, 0) },
    });
    this.wide = wide;
    this.mesh = solid(
      decal(sdf, ...b, 40, 0.007, far, id),
      pen({ key: 'face', uniforms: u, head: FACE, vhead: 'out vec2 vU;', vert: 'vU=uv;', frag: FRAG }),
    );
    this.mesh.userData.noCast = true;
  }
  /* look: x, y in -1..1. lid: 1 open, 0 shut. squint 0..1. brow: height, slant (minus is angry). mouth: open 0..1, smile -1..1 */
  set({
    look = [0, 0],
    lid = 1,
    squint = 0,
    brow = [0, 0],
    open = 0,
    smile = 0.5,
    wide = 1,
    side = 0,
    soot = 0,
    pupil,
  } = {}) {
    const u = this.u;
    u.uEye.value.set(clamp(look[0], -1, 1), clamp(look[1], -1, 1), lid, squint);
    u.uBrow.value.x = brow[0];
    u.uBrow.value.y = brow[1];
    if (pupil) u.uBrow.value.w = pupil;
    u.uMou.value.set(open, smile, this.wide * wide, side);
    u.uSoot.value.x = soot;
  }
}

/* a sleeve or a leg: a tube through three points, rebuilt when it moves */
const a = V(),
  b = V(),
  c = V(),
  d = V(),
  e = V(),
  n1 = V(),
  n2 = V(),
  tq = V(),
  UP = V(0, 1, 0),
  TQ = new T.Quaternion(),
  TE = new T.Euler();
export class Limb {
  constructor(c0, o = {}, N = 12, M = 10) {
    this.N = N;
    this.M = M;
    const g = new T.BufferGeometry(),
      n = (N + 1) * (M + 1) + 2,
      I = [];
    this.p = new Float32Array(n * 3);
    this.q = new Float32Array(n * 3);
    g.setAttribute('position', new T.BufferAttribute(this.p, 3));
    g.setAttribute('normal', new T.BufferAttribute(this.q, 3));
    for (let i = 0; i < N; i++)
      for (let j = 0; j < M; j++) {
        const k = i * (M + 1) + j;
        I.push(k, k + 1, k + M + 1, k + 1, k + M + 2, k + M + 1);
      }
    g.setIndex(I);
    P(g, c0, o);
    const h = g.attributes.aH;
    for (let i = 0; i <= N; i++)
      for (let j = 0; j <= M; j++) h.setX(i * (M + 1) + j, (i / N) * (o.len || 0.5));
    this.g = g;
    this.mesh = solid(g);
  }
  set(A, K, C, r0, r1, r2 = r1, fold = 0.1) {
    const { N, M, p, q } = this;
    for (let i = 0; i <= N; i++) {
      const t = i / N,
        u = 1 - t;
      a.copy(A)
        .multiplyScalar(u * u)
        .addScaledVector(K, 2 * u * t)
        .addScaledVector(C, t * t);
      d.copy(K)
        .sub(A)
        .multiplyScalar(2 * u);
      e.copy(C)
        .sub(K)
        .multiplyScalar(2 * t);
      d.add(e).normalize();
      n1.set(0.13, 0.2, 1).cross(d).normalize();
      n2.copy(d).cross(n1);
      let r = t < 0.5 ? mix(r0, r1, t * 2) : mix(r1, r2, t * 2 - 1);
      r *= 1 + fold * Math.max(0, Math.sin(t * 17)) * smooth(0.25, 0.5, t) * smooth(1, 0.7, t);
      for (let j = 0; j <= M; j++) {
        const w = (j / M) * TAU,
          x = Math.cos(w),
          y = Math.sin(w),
          k = (i * (M + 1) + j) * 3;
        for (let s = 0; s < 3; s++) {
          const nn = n1.getComponent(s) * x + n2.getComponent(s) * y;
          q[k + s] = nn;
          p[k + s] = a.getComponent(s) + nn * r;
        }
      }
    }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
}

const headF = (x, y, z) => {
  let f = egg(x, y, z, 0, 0.05, -0.02, 0.335, 0.335, 0.335);
  f = smin(f, egg(x, y, z, 0, -0.15, 0.055, 0.225, 0.18, 0.23), 0.14);
  const X = Math.abs(x);
  f = smin(f, B(X, y, z, 0.165, -0.09, 0.18, 0.11), 0.1);
  f = smin(f, B(0 * x + x, y, z, 0, -0.3, 0.16, 0.075), 0.09);
  f = smin(f, bone(x, y, z, 0, 0, 0.31, 0, -0.05, 0.385, 0.03, 0.056), 0.04);
  f = smin(f, egg(X, y, z, 0.335, -0.03, -0.03, 0.045, 0.088, 0.065), 0.03);
  return smax(f, -egg(X, y, z, 0.385, -0.03, 0.0, 0.03, 0.055, 0.04), 0.02);
};
const lock = (x, y, z, pts, r) => {
  let f = 1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const u = i / (pts.length - 1),
      v = (i + 1) / (pts.length - 1);
    f = smin(f, bone(x, y, z, ...pts[i], ...pts[i + 1], r * (1 - u) + 0.006, r * (1 - v) + 0.006), 0.02);
  }
  return f;
};
const LOCKS = [
  [
    [-0.05, 0.3, 0.1],
    [-0.02, 0.5, 0.13],
    [0.1, 0.64, 0.08],
    [0.25, 0.69, 0.02],
  ],
  [
    [0.12, 0.28, 0.08],
    [0.2, 0.44, 0.1],
    [0.33, 0.52, 0.06],
    [0.46, 0.5, 0.02],
  ],
  [
    [-0.18, 0.26, 0.06],
    [-0.24, 0.43, 0.08],
    [-0.2, 0.57, 0.02],
    [-0.08, 0.68, -0.04],
  ],
  [
    [-0.05, 0.28, -0.1],
    [-0.02, 0.46, -0.16],
    [0.1, 0.6, -0.22],
    [0.24, 0.62, -0.28],
  ],
  [
    [0.24, 0.14, -0.04],
    [0.36, 0.24, -0.06],
    [0.45, 0.26, -0.1],
    [0.52, 0.22, -0.14],
  ],
  [
    [-0.27, 0.12, -0.02],
    [-0.38, 0.22, -0.02],
    [-0.43, 0.32, -0.06],
    [-0.42, 0.43, -0.1],
  ],
  [
    [0.06, 0.12, -0.3],
    [0.12, 0.2, -0.43],
    [0.2, 0.2, -0.52],
    [0.28, 0.14, -0.56],
  ],
  [
    [-0.14, 0.02, -0.28],
    [-0.2, 0.06, -0.4],
    [-0.24, 0.02, -0.48],
    [-0.28, -0.08, -0.5],
  ],
];
const hairF = (x, y, z) => {
  let f = egg(x, y, z, 0, 0.065, -0.035, 0.368, 0.362, 0.358);
  f = smax(f, -egg(x, y, z, 0, -0.1, 0.34, 0.35, 0.3, 0.42), 0.04);
  f = smax(f, -0.2 - y - 0.1 * smooth(0.0, 0.3, -z), 0.03);
  for (const [i, L] of LOCKS.entries()) f = smin(f, lock(x, y, z, L, i > 3 ? 0.1 : 0.125), 0.035);
  return f;
};
const bodyF = (x, y, z) => {
  let f = egg(x, y, z, 0, -0.06, 0, 0.235, 0.235, 0.2);
  f = smin(f, egg(x, y, z, 0, 0.16, 0, 0.185, 0.2, 0.155), 0.14);
  f = smin(f, B(Math.abs(x), y, z, 0.17, 0.24, 0, 0.085), 0.08);
  return f;
};
const gripF = (x, y, z) => {
  let f = egg(x, y, z, 0, 0, 0, 0.085, 0.092, 0.07);
  for (let i = 0; i < 4; i++)
    f = smin(
      f,
      bone(
        x,
        y,
        z,
        -0.055 + i * 0.037,
        0.045 - Math.abs(i - 1.4) * 0.008,
        0.055,
        -0.05 + i * 0.034,
        -0.03,
        0.085,
        0.027,
        0.025,
      ),
      0.012,
    );
  f = smin(f, bone(x, y, z, 0.075, -0.02, 0.02, 0.04, 0.035, 0.1, 0.032, 0.026), 0.02);
  return smin(f, turnCuff(x, y, z), 0.02);
};
const turnCuff = (x, y, z) =>
  smax(Math.abs(Math.hypot(x, z) - 0.078) - 0.02, Math.abs(y + 0.115) - 0.035, 0.02);
const openF = (x, y, z) => {
  let f = egg(x, y, z, 0, 0, 0, 0.08, 0.085, 0.045);
  const F = [
    [-0.055, 0.06, -0.1, 0.19],
    [-0.018, 0.08, -0.028, 0.235],
    [0.02, 0.078, 0.04, 0.225],
    [0.053, 0.055, 0.105, 0.175],
  ];
  for (const [x0, y0, x1, y1] of F) f = smin(f, bone(x, y, z, x0, y0, 0, x1, y1, 0.02, 0.029, 0.024), 0.02);
  f = smin(f, bone(x, y, z, 0.06, -0.03, 0.01, 0.155, 0.045, 0.03, 0.034, 0.027), 0.025);
  return smin(f, turnCuff(x, y, z), 0.02);
};
const pointF = (x, y, z) => {
  let f = egg(x, y, z, 0, 0, 0, 0.08, 0.088, 0.065);
  f = smin(f, bone(x, y, z, -0.04, 0.06, 0.02, -0.055, 0.25, 0.03, 0.03, 0.025), 0.02);
  for (let i = 1; i < 4; i++)
    f = smin(
      f,
      bone(x, y, z, -0.045 + i * 0.036, 0.05, 0.055, -0.04 + i * 0.033, -0.02, 0.08, 0.027, 0.025),
      0.012,
    );
  f = smin(f, bone(x, y, z, 0.07, -0.02, 0.02, 0.03, 0.03, 0.1, 0.032, 0.026), 0.02);
  return smin(f, turnCuff(x, y, z), 0.02);
};
const bootF = (x, y, z) => {
  let f = bone(x, y, z, 0, 0.12, -0.03, 0, 0.02, -0.02, 0.075, 0.08);
  f = smin(f, egg(x, y, z, 0, -0.02, 0.1, 0.092, 0.075, 0.13), 0.07);
  return smax(f, -0.075 - y, 0.012);
};
const scarfF = (x, y, z) => {
  let f = smax(
    Math.hypot(Math.hypot(x, z) - 0.135, (y - 0.012 * Math.sin(Math.atan2(z, x) * 3)) * 0.8) - 0.062,
    -1,
    0.01,
  );
  return f;
};

let kit; // carved once, used by every figure
const Kit = () => {
  if (kit) return kit;
  const I = INKS,
    line = { line: 1 };
  const seat = newId();
  const gog = [];
  for (const s of [-1, 1]) {
    gog.push(P(at(ring(0.088, 0.024, 26, 9), s * 0.112, 0.262, 0.315, -0.5, s * 0.3), I.brass, { id: 61 }));
    gog.push(
      P(at(new T.SphereGeometry(0.088, 20, 8, 0, TAU, 0, 1.0), 0, -0.055, 0), I.glass, {
        id: 62 + (s > 0),
      }).applyMatrix4(
        new T.Matrix4()
          .makeTranslation(s * 0.112, 0.262, 0.315)
          .multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(Math.PI / 2 - 0.5, 0, -s * 0.3))),
      ),
    );
  }
  gog.push(P(at(box(0.05, 0.035, 0.04, 0.01), 0, 0.275, 0.345, -0.5), I.steel, { id: 64 }));
  gog.push(
    P(
      at(ring(0.374, 0.022, 48, 6), 0, 0.16, -0.035, Math.PI / 2 - 0.3, 0, 0, [1, 0.99, 1]),
      tint(30, 60, 80),
      { id: 65 },
    ),
  );
  const legs = [],
    belt = P(at(ring(0.215, 0.03, 40, 8), 0, -0.1, 0, Math.PI / 2, 0, 0, [1.07, 1, 0.92]), tint(30, 70, 90), {
      id: 71,
    });
  return (kit = {
    head: carve(headF, [-0.45, -0.45, -0.42], [0.45, 0.45, 0.52], 0.021, I.skin, { id: 51 }),
    hair: carve(hairF, [-0.5, -0.32, -0.62], [0.6, 0.76, 0.42], 0.023, I.hair, {
      dark: 0.92,
      id: 52,
      line: 1.1,
    }),
    gog: merge(gog),
    body: merge([
      carve(bodyF, [-0.32, -0.34, -0.26], [0.32, 0.42, 0.26], 0.022, I.suit, { id: 53 }),
      belt,
      P(at(box(0.085, 0.07, 0.03, 0.01), 0, -0.1, 0.215), I.brass, { id: 72 }),
      P(at(box(0.13, 0.1, 0.022, 0.012), 0.085, 0.13, 0.148, -0.12, 0.32), I.suit, { id: 73 }),
      P(at(box(0.13, 0.03, 0.03, 0.01), 0.085, 0.175, 0.15, -0.12, 0.32), I.suit, { id: 74 }),
      P(at(can(0.014, 0.014, 0.16, 8), 0.1, 0.2, 0.165, -0.1, 0, -0.1), I.steel, { id: 75 }),
    ]),
    grip: carve(gripF, [-0.13, -0.17, -0.1], [0.14, 0.13, 0.15], 0.0125, I.glove, { id: 54 }),
    open: carve(openF, [-0.16, -0.17, -0.1], [0.21, 0.28, 0.1], 0.0125, I.glove, { id: 54 }),
    point: carve(pointF, [-0.14, -0.17, -0.1], [0.14, 0.3, 0.15], 0.0125, I.glove, { id: 54 }),
    boot: merge([
      carve(bootF, [-0.13, -0.1, -0.14], [0.13, 0.22, 0.26], 0.016, I.boot, { id: 55, dark: 0.45 }),
      P(at(box(0.18, 0.03, 0.37, 0.014), 0, -0.085, 0.045), I.scarf, { id: 76 }),
      P(at(ring(0.078, 0.022, 22, 7), 0, 0.13, -0.03, Math.PI / 2), I.boot, { id: 77, dark: 0.3 }),
    ]),
    scarf: carve(scarfF, [-0.22, -0.09, -0.22], [0.22, 0.09, 0.22], 0.016, I.scarf, { id: 56 }),
  });
};

/* the hero. Feet at 0,0,0; about 1.42 tall with hair */
export class Hero extends T.Group {
  constructor() {
    super();
    const k = Kit();
    this.hips = new T.Group();
    this.add(this.hips);
    this.body = solid(k.body);
    this.hips.add(this.body);
    this.neck = new T.Group();
    this.neck.position.set(0, 0.33, 0);
    this.body.add(this.neck);
    this.scarf = solid(k.scarf);
    this.scarf.position.y = 0.015;
    this.neck.add(this.scarf);
    this.head = new T.Group();
    this.head.position.set(0, 0.3, 0.02);
    this.neck.add(this.head);
    this.skull = solid(k.head);
    this.hair = solid(k.hair);
    this.gog = solid(k.gog);
    this.face = new Face(headF, { freckle: 1, fy: -0.1 });
    this.head.add(this.skull, this.hair, this.gog, this.face.mesh);
    this.arms = [0, 1].map((i) => new Limb(INKS.suit2, { id: 57 + i, len: 0.55 }));
    this.legs = [0, 1].map((i) => new Limb(INKS.suit2, { id: 59 + i, len: 0.5 }));
    this.tails = [0, 1].map((i) => new Limb(INKS.scarf, { id: 78 + i, len: 0.4 }, 12, 6));
    this.hands = [0, 1].map((i) => {
      const g = new T.Group();
      g.m = { grip: solid(k.grip), open: solid(k.open), point: solid(k.point) };
      for (const m of Object.values(g.m)) {
        m.scale.x = i ? -1 : 1;
        m.visible = false;
        g.add(m);
      }
      g.scale.setScalar(1.12);
      return g;
    });
    this.boots = [0, 1].map(() => solid(k.boot));
    this.add(
      ...this.arms.map((l) => l.mesh),
      ...this.legs.map((l) => l.mesh),
      ...this.tails.map((l) => l.mesh),
      ...this.hands,
      ...this.boots,
    );
    this.pose();
  }
  // hands and feet in the figure's own space; index 0 is the hand on the left of the picture
  pose({
    hip = [0, 0.5, 0],
    lean = [0, 0, 0],
    head = [0, 0, 0],
    hands = [
      [-0.36, 0.5, 0.12],
      [0.36, 0.5, 0.12],
    ],
    feet = [
      [-0.12, 0.1, 0],
      [0.12, 0.1, 0],
    ],
    turn = [
      [0, 0, 0],
      [0, 0, 0],
    ],
    hold = ['grip', 'grip'],
    toe = [
      [0, 0, 0],
      [0, 0, 0],
    ],
    elbow = [
      [-1, -0.5, -0.6],
      [1, -0.5, -0.6],
    ],
    knee = [
      [-0.25, 0, 1],
      [0.25, 0, 1],
    ],
    face = {},
    wind = [0.5, 0.1, -0.25],
    squash = 1,
    wave = 0,
  } = {}) {
    this.hips.position.set(...hip);
    this.body.rotation.set(...lean);
    this.body.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
    this.head.rotation.set(head[0], head[1], head[2], 'YXZ');
    this.face.set(face);
    this.updateMatrixWorld(true);
    const M = this.im || (this.im = new T.Matrix4());
    M.copy(this.matrixWorld).invert();
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1,
        sh = b
          .set(s * 0.2, 0.23, 0)
          .applyMatrix4(this.body.matrixWorld)
          .applyMatrix4(M)
          .clone(),
        h = V(...hands[i]),
        g = this.hands[i];
      const L = 0.27,
        pole = V(...elbow[i]),
        reach = h.clone().sub(sh),
        l = reach.length();
      if (l > 0.56) h.copy(sh).addScaledVector(reach.normalize(), 0.56);
      const kn = bend(sh, h, L + 0.02, L + 0.02, pole, V()),
        mid = kn.clone().multiplyScalar(1.35).addScaledVector(sh, -0.175).addScaledVector(h, -0.175);
      g.position.copy(h);
      tq.copy(h).sub(kn).normalize();
      g.quaternion.setFromUnitVectors(UP, tq).multiply(TQ.setFromEuler(TE.set(...turn[i], 'YXZ')));
      for (const [n, m] of Object.entries(g.m)) m.visible = n === hold[i];
      const wr = c.set(0, -0.12, 0).applyQuaternion(g.quaternion).add(h).clone();
      this.arms[i].set(sh, mid, wr, 0.085, 0.07, 0.068, 0.13);
      const hp = b
          .set(s * 0.1, -0.15, 0)
          .applyMatrix4(this.body.matrixWorld)
          .applyMatrix4(M)
          .clone(),
        f = V(...feet[i]),
        bo = this.boots[i];
      bo.position.copy(f);
      bo.rotation.set(toe[i][0], toe[i][1] + s * 0.18, toe[i][2], 'YXZ');
      const an = c.set(0, 0.12, -0.03).applyEuler(bo.rotation).add(f).clone(),
        kk = bend(hp, an, 0.2, 0.2, V(...knee[i]), V()),
        km = kk.clone().multiplyScalar(1.4).addScaledVector(hp, -0.2).addScaledVector(an, -0.2);
      this.legs[i].set(hp, km, an, 0.115, 0.09, 0.085, 0.14);
    }
    const nk = b.set(0, 0.02, -0.14).applyMatrix4(this.neck.matrixWorld).applyMatrix4(M).clone();
    for (let i = 0; i < 2; i++) {
      const w = V(...wind),
        t = wave + i * 1.3,
        m = nk
          .clone()
          .addScaledVector(w, 0.35)
          .add(V(0, 0.05 * Math.sin(t * 2) + 0.03 - i * 0.04, 0)),
        e2 = nk
          .clone()
          .addScaledVector(w, 0.8 - i * 0.2)
          .add(V(0, 0.09 * Math.sin(t * 2 + 1.7) - i * 0.07, -0.02));
      this.tails[i].set(nk, m, e2, 0.04, 0.055, 0.06 - i * 0.012, 0);
    }
  }
  mouth(o = V()) {
    return o.set(0, -0.17, 0.36).applyMatrix4(this.head.matrixWorld);
  }
  // which way must the head turn to see a point of the world
  see(p, most = [0.5, 0.9]) {
    const q = tq.copy(p);
    this.updateMatrixWorld(true);
    q.applyMatrix4(this._i || (this._i = new T.Matrix4()).copy(this.matrixWorld).invert());
    this._i = null;
    const y = this.hips.position.y + 0.62,
      dx = q.x,
      dy = q.y - y,
      dz = q.z;
    return [
      clamp(-Math.atan2(dy, Math.hypot(dx, dz)), -most[0], most[0]),
      clamp(Math.atan2(dx, dz), -most[1], most[1]),
    ];
  }
}

/* the bomb: the studio's mark with somewhere to be */

export class Bomb extends T.Group {
  constructor() {
    super();
    const I = INKS;
    this.core = new T.Group();
    this.add(this.core);
    this.u = { uGrin: { value: 0 }, uHot: { value: 0 } };
    this.ball = solid(
      P(ball(0.3, 44, 30), I.black, { dark: 1, id: 81, line: 1.15 }),
      pen({
        key: 'bomb',
        uniforms: this.u,
        head: 'uniform float uGrin,uHot;float sd(vec2 p,vec2 a,vec2 b){vec2 e=b-a,w=p-a;return length(w-e*clamp(dot(w,e)/dot(e,e),0.,1.));}',
        frag: 'if(vP.z>0.){vec2 q=vP.xy;float d=min(min(sd(q,vec2(.075,.105),vec2(.015,.03)),sd(q,vec2(.015,.03),vec2(.085,-.015))),min(sd(q,vec2(.085,-.015),vec2(.03,-.075)),sd(q,vec2(.03,-.075),vec2(.06,-.13))));float w=.011+.018*uGrin*(1.-abs(q.y+.01)*5.);if(d<w){c=mix(vec3(0.),vec3(0.,.75*uGrin,uGrin),1.);dark=0.;flt=1.;}}c=mix(c,vec3(0.,.9,1.),uHot);dark=mix(dark,.35,uHot);',
      }),
    );
    this.core.add(
      this.ball,
      solid(
        merge([
          P(at(can(0.085, 0.1, 0.085, 22), 0.13, 0.28, 0, 0, 0, -0.42), I.steel, { id: 82, dark: 0.5 }),
          P(at(ring(0.088, 0.02, 24, 8), 0.147, 0.318, 0, Math.PI / 2, 0, -0.42), I.steel, {
            id: 83,
            dark: 0.3,
          }),
        ]),
      ),
    );
    this.fuse = new Limb(tint(0, 14, 40), { id: 84, len: 0.3 }, 14, 7);
    this.core.add(this.fuse.mesh);
    const L = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.1;
      L.push(
        P(at(box(0.06, 0.13, 0.05, 0.02, 2), 0, 0.078, 0).rotateZ(a), tint(0, 0, 10), { id: 85, flat: 1 }),
      );
    }
    this.star = solid(merge(L));
    this.core.add(this.star);
    this.rays = new T.Group();
    const R = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.35,
        r = i % 2 ? 0.3 : 0.24;
      R.push(
        P(at(new T.ConeGeometry(0.016, r * 0.55, 5), 0, r, 0).rotateZ(a), i % 2 ? I.orange : I.scarf, {
          flat: 1,
          id: 86,
          line: 0.5,
        }),
      );
    }
    this.rays.add(solid(merge(R)));
    this.core.add(this.rays);
    this.legs = [0, 1].map((i) => new Limb(tint(30, 20, 20), { id: 87 + i, len: 0.2, dark: 0.8 }, 8, 8));
    const k = Kit();
    this.boots = [0, 1].map(() => {
      const m = solid(k.boot);
      m.scale.setScalar(0.82);
      return m;
    });
    this.add(...this.legs.map((l) => l.mesh), ...this.boots);
    this.run(0);
  }
  // t: steps taken. walk: 0 stands, 1 runs. burn: fuse left, 1 to 0
  run(
    t = 0,
    {
      walk = 1,
      burn = 1,
      roll = 0,
      grin = 0,
      hot = 0,
      lit = 1,
      spin = 0,
      hop = 0,
      legs = true,
      tilt = 0,
    } = {},
  ) {
    const y = 0.47 + walk * 0.05 * Math.abs(Math.sin(t * Math.PI)) + hop;
    this.core.position.set(0, legs ? y : 0.3 + hop, 0);
    this.core.rotation.set(0, 0, roll + tilt + walk * 0.13 * Math.sin(t * Math.PI));
    this.u.uGrin.value = grin;
    this.u.uHot.value = hot;
    const f = clamp(burn, 0.05, 1),
      A = V(0.15, 0.33, 0),
      E = V(0.15 + 0.17 * f, 0.36 + 0.2 * f, 0.03),
      K = V(0.13 + 0.05 * f, 0.36 + 0.2 * f, 0);
    this.fuse.set(A, K, E, 0.024, 0.022, 0.02, 0);
    this.star.position.copy(E);
    this.star.rotation.z = spin;
    this.star.visible = lit > 0;
    this.star.scale.setScalar(lit * (0.9 + 0.1 * Math.sin(spin * 3)));
    this.rays.position.copy(E);
    this.rays.visible = lit > 0.5;
    this.rays.rotation.z = Math.floor(spin * 2) * 1.1;
    this.rays.scale.setScalar(0.75 + 0.35 * ((Math.floor(spin * 2.7) * 0.618) % 1));
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1,
        ph = t * Math.PI + i * Math.PI,
        fx = s * 0.1 + walk * 0.0,
        fz = walk * 0.2 * Math.cos(ph),
        fy = 0.085 + walk * 0.16 * Math.max(0, Math.sin(ph)),
        F = V(fx, fy + hop, fz),
        H = V(s * 0.1, y - 0.24, 0),
        b2 = this.boots[i];
      b2.visible = this.legs[i].mesh.visible = legs;
      b2.position.copy(F);
      b2.rotation.set(walk * 0.55 * Math.max(0, Math.sin(ph)) * Math.sign(Math.cos(ph)) * -1, s * 0.2, 0);
      this.legs[i].set(
        H,
        V((H.x + F.x) / 2, (H.y + F.y) / 2, (H.z + F.z) / 2 + 0.06),
        V(fx, F.y + 0.08, fz - 0.02),
        0.035,
        0.03,
        0.035,
        0,
      );
    }
  }
}

/* Fizz */
const penF = (x, y, z) => {
    let f = egg(x, y, z, 0, -0.03, 0, 0.285, 0.335, 0.25);
    f = smin(f, egg(x, y, z, 0, 0.33, 0.015, 0.225, 0.215, 0.21), 0.16);
    f = smin(f, bone(x, y, z, 0, -0.24, -0.2, 0, -0.33, -0.33, 0.07, 0.03), 0.08);
    return f;
  },
  LK = [
    [
      [0, 0.5, 0.0],
      [0.02, 0.62, 0.0],
      [0.08, 0.7, -0.03],
    ],
    [
      [-0.03, 0.5, -0.02],
      [-0.05, 0.6, -0.04],
      [-0.03, 0.67, -0.08],
    ],
  ];
const wingF = (x, y, z) => {
  let f = egg(x, y, z, 0, -0.16, 0, 0.062, 0.21, 0.035);
  return smin(f, bone(x, y, z, 0, 0, 0, 0.02, -0.34, 0, 0.05, 0.016), 0.05);
};
const webF = (x, y, z) => {
  let f = 1e9;
  for (const s of [-0.5, 0, 0.5])
    f = smin(
      f,
      bone(x, y, z, 0, 0, -0.02, Math.sin(s) * 0.15, -0.012, Math.cos(s) * 0.15, 0.035, 0.03),
      0.04,
    );
  return smax(f, -0.03 - y, 0.01);
};
let fk;
const FK = () =>
  (fk ||= {
    body: carve(
      (x, y, z) => {
        let f = penF(x, y, z);
        for (const l of LK) f = smin(f, lock(x, y, z, l, 0.05), 0.03);
        return f;
      },
      [-0.36, -0.42, -0.42],
      [0.36, 0.78, 0.34],
      0.023,
      INKS.blue,
      { id: 91 },
    ),
    wing: carve(wingF, [-0.12, -0.42, -0.09], [0.12, 0.1, 0.09], 0.016, INKS.blue, { id: 92 }),
    web: carve(webF, [-0.14, -0.05, -0.08], [0.14, 0.06, 0.2], 0.013, INKS.beak, { id: 93 }),
    up: carve(
      (x, y, z) => smax(egg(x, y, z, 0, 0, 0, 0.085, 0.06, 0.17), -y, 0.01),
      [-0.11, -0.03, -0.19],
      [0.11, 0.09, 0.19],
      0.012,
      INKS.beak,
      { id: 94 },
    ),
    low: carve(
      (x, y, z) => smax(egg(x, y, z, 0, 0, 0, 0.066, 0.035, 0.13), y, 0.01),
      [-0.09, -0.06, -0.16],
      [0.09, 0.03, 0.16],
      0.012,
      tint(0, 60, 100),
      { id: 95 },
    ),
  });
export class Fizz extends T.Group {
  constructor() {
    super();
    const k = FK();
    this.core = new T.Group();
    this.add(this.core);
    this.body = solid(
      k.body,
      pen({
        key: 'fizz',
        frag: 'float w=max(1.-length((vP.xy-vec2(0.,-.07))/vec2(.205,.29)),1.-length((vec2(abs(vP.x),vP.y)-vec2(.085,.33))/vec2(.115,.125)));if(vP.z>0.&&w>0.){c=vec3(.0,.0,.02);if(w<.035)K=1.;}',
      }),
    );
    this.core.add(this.body);
    this.face = new Face(penF, {
      eye: [0.088, 0.36, 0.05, 0.062],
      skin: [0, 0, 0.02],
      mouth: -9,
      brow: 0.015,
      pupil: 0.5,
      box: [-0.22, 0.22, 0.2, 0.52],
      id: 91,
    });
    this.core.add(this.face.mesh);
    this.wings = [0, 1].map((i) => {
      const m = solid(k.wing);
      this.core.add(m);
      return m;
    });
    this.feet = [0, 1].map(() => {
      const m = solid(k.web);
      this.add(m);
      return m;
    });
    this.up = solid(k.up);
    this.low = solid(k.low);
    this.core.add(this.up, this.low);
    this.pose();
  }
  pose({
    y = 0.4,
    tilt = [0, 0, 0],
    wings = [0.25, 0.25],
    fwd = [0, 0],
    face = {},
    talk = 0,
    feet = [
      [-0.12, 0.035, 0.06],
      [0.12, 0.035, 0.06],
    ],
    squash = 1,
  } = {}) {
    this.core.position.y = y * squash;
    this.core.rotation.set(...tilt);
    this.core.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
    this.face.set({ ...face, open: 0 });
    this.up.position.set(0, 0.285, 0.25);
    this.up.rotation.x = -0.1 - talk * 0.25;
    this.low.position.set(0, 0.285, 0.235);
    this.low.rotation.x = talk * 0.5;
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1,
        w = this.wings[i];
      w.position.set(s * 0.23, 0.14, 0);
      w.rotation.set(fwd[i], 0, s * wings[i]);
      this.feet[i].position.set(...feet[i]);
      this.feet[i].rotation.y = s * 0.3;
    }
  }
  mouth(o = V()) {
    return o.set(0, 0.27, 0.42).applyMatrix4(this.core.matrixWorld);
  }
}
