/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The crew. Small turned wooden people with elbows, knees, opinions and a job each. A job only says where the hands, feet, hips and eyes want to be; springs carry the weight there.
import * as T from './kit/three.min.js';
import { V, at, ball, can, turn, pipe, bend } from './kit/geo.js';
import { clamp, mix, TAU } from './kit/shape.js';
import { piece, join, stock } from './wood.js';

const HIP = 0.47,
  TOR = 0.4,
  UA = 0.205,
  FA = 0.195,
  TH = 0.225,
  SH = 0.215,
  FOOT = 0.035,
  HEAD = 0.168;
const C = {
  beech: '#ffffff',
  black: '#0d0d10',
  ink: '#17171b',
  red: '#b3240f',
  blue: '#1f4a86',
  tan: '#c08a4e',
  gold: '#d59a1c',
  ivory: '#e9e0cc',
  green: '#2f5a3a',
  grey: '#55565c',
};
export { C as COAT };
const limb = (r0, r1, l) =>
  turn(
    [
      [0, -r0 * 0.9],
      [r0 * 0.7, -r0 * 0.7],
      [r0, 0],
      [r0 * 1.02, l * 0.12],
      [r1 * 1.04, l * 0.55],
      [r1, l],
      [r1 * 0.7, l + r1 * 0.7],
      [0, l + r1 * 0.9],
    ],
    14,
  );
const PART = {
  torso: () => {
    const g = turn(
      [
        [0, -0.05],
        [0.09, -0.05],
        [0.118, -0.02],
        [0.124, 0.035],
        [0.12, 0.05],
        [0.126, 0.06],
        [0.136, 0.14],
        [0.152, 0.24],
        [0.156, 0.3],
        [0.142, 0.352],
        [0.1, 0.388],
        [0.06, 0.402],
        [0, 0.404],
      ],
      26,
    );
    g.scale(1, 1, 0.8);
    return g;
  },
  pel: () => {
    const g = turn(
      [
        [0, -0.06],
        [0.07, -0.055],
        [0.112, -0.02],
        [0.122, 0.02],
        [0.12, 0.05],
        [0, 0.055],
      ],
      24,
    );
    g.scale(1, 1, 0.84);
    return g;
  },
  neck: () => at(can(0.046, 0.05, 0.1, 14), 0, 0.02, 0),
  ua: () => limb(0.05, 0.043, UA),
  fa: () => limb(0.043, 0.035, FA),
  hand: () =>
    join([
      piece(at(ball(0.05, 14, 10), 0, 0.028, 0, 0, 0, 0, [0.86, 1.06, 0.62]), { k: 'beech', dir: 'y' }),
      piece(at(ball(0.02, 8, 6), 0.036, 0.02, 0.012, 0, 0, -0.5, [0.8, 1.5, 0.8]), { k: 'beech', dir: 'y' }),
    ]),
  th: () => limb(0.07, 0.058, TH),
  sh: () => limb(0.056, 0.046, SH),
  foot: () => {
    const g = ball(1, 18, 12),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i),
        z = p.getZ(i);
      p.setXYZ(
        i,
        p.getX(i) * (0.056 + 0.006 * z),
        Math.max(y, -0.55) * (0.058 - 0.014 * z) + 0.0,
        z * 0.1 + 0.038,
      );
    }
    g.computeVertexNormals();
    return g;
  },
  head: () =>
    join([
      piece(at(ball(1, 32, 24), 0, 0, 0, 0, 0, 0, [HEAD, HEAD * 1.06, HEAD * 0.97]), {
        k: 'beech',
        dir: 'y',
        c: '#fff',
      }),
      piece(at(ball(0.027, 12, 10), 0, -0.012, HEAD * 0.985), { k: 'beech', c: '#f2c7a4' }),
      ...[-1, 1].map((s) =>
        piece(at(ball(0.034, 10, 8), s * HEAD * 0.985, -0.005, -0.01, 0, 0, 0, [0.55, 1, 0.9]), {
          k: 'beech',
        }),
      ),
    ]),
};
const top = (g, o) => piece(g, { k: 'paint', rough: 0.6, ...o });
const WEAR = {
  // all sit on the head, in head space
  beanie: () => {
    const g = [
      turn(
        [
          [0.172, 0.035],
          [0.182, 0.05],
          [0.18, 0.095],
          [0.17, 0.1],
          [0.165, 0.13],
          [0.13, 0.18],
          [0.07, 0.215],
          [0, 0.222],
        ],
        30,
      ),
    ];
    return join(g.map((x) => piece(x, { k: 'sack', rough: 0.95 })));
  },
  cap: () =>
    join([
      top(
        turn(
          [
            [0.171, 0.05],
            [0.176, 0.06],
            [0.172, 0.11],
            [0.14, 0.165],
            [0.07, 0.195],
            [0, 0.2],
          ],
          28,
        ),
      ),
      top(at(ball(1, 20, 8), 0, 0.055, 0.15, 0.12, 0, 0, [0.125, 0.012, 0.13])),
      top(at(ball(0.014, 8, 6), 0, 0.2, 0)),
    ]),
  hair: () =>
    top(
      at(
        new T.SphereGeometry(1, 28, 14, 0, TAU, 0, 1.45),
        0,
        0.012,
        -0.022,
        -0.38,
        0,
        0,
        [0.181, 0.186, 0.176],
      ),
      { k: 'beech', rough: 0.55 },
    ),
  bun: () =>
    join([
      top(
        at(
          new T.SphereGeometry(1, 28, 14, 0, TAU, 0, 1.4),
          0,
          0.012,
          -0.018,
          -0.42,
          0,
          0,
          [0.182, 0.19, 0.178],
        ),
        { k: 'beech', rough: 0.55 },
      ),
      top(at(ball(0.062, 14, 10), 0, 0.165, -0.12), { k: 'beech', rough: 0.55 }),
    ]),
  headset: () =>
    join([
      top(at(new T.TorusGeometry(0.187, 0.011, 8, 30, Math.PI), 0, 0.0, 0)),
      ...[-1, 1].map((s) => top(at(can(0.052, 0.052, 0.03, 18), s * 0.18, -0.005, 0, 0, 0, Math.PI / 2))),
      top(pipe([V(0.185, -0.02, 0.02), V(0.17, -0.075, 0.1), V(0.075, -0.085, 0.17)], 0.008, 6, 12)),
      top(at(ball(0.017, 8, 6), 0.07, -0.085, 0.172)),
    ]),
  tache: () =>
    top(
      join(
        [-1, 1].map((s) =>
          piece(
            at(ball(1, 14, 8), s * 0.034, -0.042, HEAD * 0.95, 0, s * 0.22, s * -0.32, [0.045, 0.017, 0.02]),
            {},
          ),
        ),
      ),
      { rough: 0.5 },
    ),
  specs: () =>
    join(
      [-1, 1]
        .map((s) =>
          top(
            at(
              new T.TorusGeometry(0.042, 0.006, 6, 22),
              s * 0.058,
              0.022,
              HEAD * 0.97 + 0.004,
              0,
              s * 0.3,
              0,
            ),
          ),
        )
        .concat(top(at(can(0.004, 0.004, 0.04, 6), 0, 0.028, HEAD + 0.005, 0, 0, Math.PI / 2))),
    ),
  beard: () =>
    top(
      at(new T.SphereGeometry(1, 28, 12, 0, TAU, 2.05, 1.09), 0, 0.0, 0.004, 0.3, 0, 0, [0.18, 0.196, 0.182]),
      { k: 'beech', rough: 0.6 },
    ),
  pencil: () =>
    join([
      piece(at(can(0.008, 0.008, 0.16, 6), 0.172, 0.045, 0.02, Math.PI / 2 - 0.25, 0, 0), {
        c: C.gold,
        k: 'paint',
      }),
    ]),
};
const FACE = `uniform float uDot;
// eyes, lids, brows and a mouth, painted on. vI: seed is y; the rest comes in vF and vE
varying vec4 vF,vE;
void face(vec3 p,inout vec3 c,inout float rough){if(p.z<0.)return;vec2 q=vec2(p.x,p.y)/${HEAD.toFixed(3)};float aa=fwidth(q.y)*.8+.004;if(vI.z>.01){float so=smoothstep(1.15-vI.z,1.5-vI.z,fb(p*16.+vI.y*9.)*1.5+.35*vI.z);c=mix(c,vec3(.012),so*.92*(1.-step(length((q-vec2(0.,.13))/vec2(.56,.24)),1.)*.0));rough=mix(rough,.95,so);}vec3 K=vec3(.012,.011,.013);
vec2 bl=vec2(abs(q.x)-.52,q.y+.2);c=mix(c,c*vec3(1.02,.74,.64),.55*smoothstep(.2,.03,length(bl)));
for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec2 e=q-vec2(s*.33+vF.z*.1,.13+vF.w*.1);float lid=clamp(vF.x,0.,1.),h=.155*mix(1.,.13,lid)*(1.+vE.z*.35),w=.1*(1.+.18*lid+vE.z*.25);e.y+=.03*lid;float d=(length(e/vec2(w,h))-1.)*min(w,h);float m=smoothstep(aa,-aa,d);c=mix(c,K,m);rough=mix(rough,.18,m);
vec2 g=e-vec2(.028,.05*(1.-lid));c=mix(c,vec3(1.),smoothstep(aa,-aa,length(g)-.03)*step(lid,.5));
vec2 b=q-vec2(s*.33,.375+.1*vE.y+.03*vE.z);float an=-vF.y*s*.62;b=mat2(cos(an),-sin(an),sin(an),cos(an))*b;b.y+=b.x*b.x*1.1;d=length(vec2(max(abs(b.x)-.1,0.),b.y))-.026;c=mix(c,vec3(.09,.045,.02),smoothstep(aa,-aa,d));}
vec2 m=q-vec2(0.,-.36);float op=clamp(vE.w,0.,1.);float curve=m.y-vE.x*(m.x*m.x*2.6-.05);float d=length(vec2(max(abs(m.x)-.13*(1.-.55*op),0.),curve))-.021;float o=(length(m/vec2(.085,.02+.13*op))-1.)*.07;d=mix(d,min(d,o),step(.08,op));c=mix(c,mix(K*4.,vec3(.16,.02,.015),op),smoothstep(aa,-aa,d));}`;

// ---- a pose: numbers the springs run after
const CH = {
    hx: 0,
    hy: 1,
    hz: 2,
    lf: 3,
    ls: 4,
    tw: 5,
    ny: 6,
    np: 7,
    nr: 8,
    lx: 9,
    ly: 10,
    lz: 11,
    rx: 12,
    ry: 13,
    rz: 14,
    brow: 15,
    lift: 16,
    mouth: 17,
    open: 18,
    wide: 19,
  },
  NC = 20,
  FREQ = [3, 3, 3, 2.6, 2.6, 3, 4.2, 4.2, 3.4, 4.4, 4.4, 4.4, 4.4, 4.4, 4.4, 5, 5, 5, 7, 7],
  ZETA = [
    0.62, 0.55, 0.62, 0.5, 0.5, 0.6, 0.62, 0.62, 0.6, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 1, 1, 1, 1, 1,
  ];
const REST = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0.215, 0.44, 0.05, -0.215, 0.44, 0.05, 0, 0, 0.25, 0, 0];
const a = V(),
  b = V(),
  c = V(),
  d = V(),
  e = V(),
  up = V(),
  rt = V(),
  fw = V(),
  M = new T.Matrix4(),
  M2 = new T.Matrix4(),
  RM = new T.Matrix4(),
  Q = new T.Quaternion(),
  Q2 = new T.Quaternion(),
  E = new T.Euler(),
  S = V(),
  ONE = V(1, 1, 1);
export class Hand {
  constructor(o = {}) {
    Object.assign(
      this,
      {
        size: 1,
        girth: 1,
        x: 0,
        y: 0,
        z: 0,
        yaw: 0,
        job: null,
        shown: true,
        top: C.black,
        legs: C.ink,
        bare: false,
        wear: {},
        skin: C.beech,
        gloves: null,
        shoes: '#2a1509',
        seed: Math.random(),
        ph: 0,
      },
      o,
    );
    this.p = new Float32Array(REST);
    this.v = new Float32Array(NC);
    this.t = new Float32Array(REST);
    this.fl = [0.075, 0, 0.01];
    this.fr = [-0.075, 0, 0.01];
    this.gl = null;
    this.gr = null;
    this.look = null;
    this.lid = 0;
    this.blink = 1 + this.seed * 4;
    this.gx = 0;
    this.gy = 0;
    this.L = V();
    this.R = V();
    this.H = new T.Matrix4();
    this.warm = false;
    this.walked = this.seed * 3;
    this.elbow = [0, 0];
  }
  set(o) {
    for (const k in o)
      if (k in CH) this.t[CH[k]] = o[k];
      else this[k] = o[k];
    return this;
  }
  // where a point beside the figure is, in the space of its flat
  spot(x, y, z, out = V()) {
    const s = Math.sin(this.yaw),
      k = Math.cos(this.yaw);
    return out.set(
      this.x + (x * k + z * s) * this.size,
      this.y + y * this.size,
      this.z + (-x * s + z * k) * this.size,
    );
  }
  mine(p, out) {
    const x = (p[0] ?? p.x) - this.x,
      y = (p[1] ?? p.y) - this.y,
      z = (p[2] ?? p.z) - this.z,
      s = Math.sin(this.yaw),
      k = Math.cos(this.yaw);
    return out.set((x * k - z * s) / this.size, y / this.size, (x * s + z * k) / this.size);
  }
  // legs that cover ground: s is the distance walked, v how fast (0 stands, 1 walks, 2 runs)
  walk(s, v) {
    const run = clamp(v - 1),
      stride = mix(0.34, 0.62, run),
      ph = (s / this.size / stride) * Math.PI,
      k = clamp(v * 2);
    for (const [f, o] of [
      [this.fl, 0],
      [this.fr, Math.PI],
    ]) {
      const q = ((((ph + o) / TAU) % 1) + 1) % 1,
        on = 0.56 - 0.16 * run;
      let z, y;
      if (q < on) {
        z = mix(0.5, -0.5, q / on) * stride;
        y = 0;
      } else {
        const w = (q - on) / (1 - on);
        z = mix(-0.5, 0.5, w * w * (3 - 2 * w)) * stride;
        y = Math.sin(w * Math.PI) * mix(0.07, 0.2, run);
      }
      f[2] = mix(0.01, z + run * 0.02, k);
      f[1] = y * k;
      f[0] = Math.sign(f[0]) * mix(0.075, 0.055, k);
    }
    this.bob = k * Math.abs(Math.sin(ph)) * mix(0.022, 0.07, run);
    this.step = Math.sin(ph) * k;
    return this;
  }
  tick(dt, t, S) {
    const T0 = this.t;
    T0.set(REST);
    this.gl = this.gr = this.look = null;
    this.lid = 0;
    this.bob = 0;
    this.fl[0] = 0.075;
    this.fl[1] = 0;
    this.fl[2] = 0.01;
    this.fr[0] = -0.075;
    this.fr[1] = 0;
    this.fr[2] = 0.01;
    this.elbow = [0, 0];
    this.sit = 0;
    this.roll = 0;
    this.gazeAt = null;
    this.job?.(this, t, S);
    S.over?.(this, t, S);
    this.breath = Math.sin(t * (1.5 + this.seed) + this.seed * 9);
    T0[CH.hy] += this.bob;
    if (this.gl) {
      this.mine(this.gl, a);
      T0[9] = a.x;
      T0[10] = a.y;
      T0[11] = a.z;
    }
    if (this.gr) {
      this.mine(this.gr, a);
      T0[12] = a.x;
      T0[13] = a.y;
      T0[14] = a.z;
    }
    let gx = Math.sin(t * 0.7 + this.seed * 20) * 0.25,
      gy = 0;
    if (this.look) {
      this.mine(this.look, a);
      a.y -= HIP + TOR + 0.17 + T0[1];
      const yw = Math.atan2(a.x, a.z),
        pi = Math.atan2(a.y, Math.hypot(a.x, a.z)),
        lim = 1.25;
      T0[6] = clamp(yw - this.p[5], -lim, lim);
      T0[7] = clamp(pi, -0.75, 0.8) + this.p[3] * 0.9;
      gx = clamp((yw - this.p[6] - this.p[5]) * 1.4, -1, 1);
      gy = clamp((pi - this.p[7]) * 1.2, -1, 1);
    }
    this.gx += (gx - this.gx) * Math.min(1, dt * 14);
    this.gy += (gy - this.gy) * Math.min(1, dt * 14);
    this.blink -= dt;
    if (this.blink < -0.13) this.blink = 1.2 + ((this.seed * 7919 + t) % 3.4);
    this.shut = Math.max(this.lid, this.blink < 0 ? Math.sin(clamp(-this.blink / 0.13) * Math.PI) * 1.2 : 0);
    const p = this.p,
      v = this.v;
    if (!this.warm) {
      p.set(T0);
      v.fill(0);
      this.warm = true;
      return;
    }
    const n = Math.max(1, Math.ceil(dt / 0.012)),
      h = dt / n,
      q = this.quick || 1;
    for (let k = 0; k < n; k++)
      for (let i = 0; i < NC; i++) {
        const w = FREQ[i] * TAU * q;
        v[i] += (w * w * (T0[i] - p[i]) - 2 * ZETA[i] * w * v[i]) * h;
        p[i] += v[i] * h;
      }
    if (this.gl) {
      p[9] = T0[9];
      p[10] = T0[10];
      p[11] = T0[11];
    }
    if (this.gr) {
      p[12] = T0[12];
      p[13] = T0[13];
      p[14] = T0[14];
    }
  }
}

// ---- drawing them all: every part is one mesh with many copies
const aim = (out, from, to, x, girth, len) => {
  up.subVectors(to, from);
  const L = up.length() || 1;
  up.multiplyScalar(1 / L);
  fw.crossVectors(x, up);
  if (fw.lengthSq() < 1e-6) fw.set(0, 0, 1).cross(up);
  fw.normalize();
  rt.crossVectors(up, fw);
  out.makeBasis(rt, up, fw);
  out.scale(S.set(girth, len ? L / len : 1, girth));
  out.setPosition(from);
  return out;
};
export class Crew {
  constructor(n, env) {
    this.n = n;
    this.hands = [];
    this.group = new T.Group();
    const mats = {
      body: stock({ inst: true, coat: 0.35, key: 'crew' }),
      head: stock({
        inst: true,
        coat: 0.3,
        key: 'head',
        vhead: 'attribute vec4 aF,aE;varying vec4 vF,vE;',
        vert: 'vF=aF;vE=aE;',
        head: FACE.replace('uniform float uDot;', ''),
        frag: 'if(vG.w<1.5)face(vO,c,rough);',
      }),
    };
    this.mats = mats;
    this.m = {};
    const make = (key, g, mat, many) => {
      if (!g.attributes.aG) piece(g, { k: 'beech', dir: 'y', rough: 0.5 });
      else for (let i = 0, A = g.attributes.aM.array; i < A.length; i += 3) A[i] = Math.min(A[i], 0.55);
      const m = new T.InstancedMesh(g, mat, many);
      m.frustumCulled = false;
      m.castShadow = m.receiveShadow = true;
      m.count = 0;
      m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(many * 3), 3);
      g.setAttribute('aI', new T.InstancedBufferAttribute(new Float32Array(many * 4), 4));
      if (key === 'head') {
        g.setAttribute('aF', new T.InstancedBufferAttribute(new Float32Array(many * 4), 4));
        g.setAttribute('aE', new T.InstancedBufferAttribute(new Float32Array(many * 4), 4));
      }
      this.group.add(m);
      return (this.m[key] = m);
    };
    for (const k in PART)
      make(
        k,
        PART[k](),
        k === 'head' ? mats.head : mats.body,
        n * (['head', 'neck', 'torso', 'pel'].includes(k) ? 1 : 2),
      );
    for (const k in WEAR) make(k, WEAR[k](), mats.body, Math.ceil(n * 0.7));
  }
  add(o) {
    const h = new Hand(o);
    this.hands.push(h);
    return h;
  }
  put(key, m, colour, kind, seed) {
    const x = this.m[key],
      i = x.count;
    if (i >= x.instanceMatrix.count) return -1;
    x.count = i + 1;
    M2.multiplyMatrices(RM, m);
    x.setMatrixAt(i, M2);
    const q = x.instanceColor.array,
      A = x.geometry.attributes.aI.array;
    colour = tone(colour);
    q[i * 3] = colour.r;
    q[i * 3 + 1] = colour.g;
    q[i * 3 + 2] = colour.b;
    A[i * 4] = kind;
    A[i * 4 + 1] = seed;
    A[i * 4 + 2] = this.soot;
    return i;
  }
  draw() {
    for (const k in this.m) this.m[k].count = 0;
    for (const f of this.hands) {
      if (f.gone || (f.home && !f.home.visible)) continue;
      const p = f.p,
        g = f.girth,
        sd = f.seed;
      this.soot = f.soot || 0;
      E.set(f.tip || 0, f.yaw, f.roll || 0, 'YXZ');
      RM.compose(a.set(f.x, f.y + (f.hop || 0), f.z), Q.setFromEuler(E), b.set(f.size, f.size, f.size));
      if (f.home) RM.premultiply(f.home.matrixWorld);
      const hip = c.set(p[0], HIP + p[1], p[2]).clone(),
        qb = new T.Quaternion().setFromEuler(E.set(p[3], p[5] * 0.4, p[4], 'YXZ')),
        qc = new T.Quaternion().setFromEuler(E.set(p[3], p[5], p[4], 'YXZ')),
        neck = V(0, TOR + 0.008 * f.breath, 0)
          .applyQuaternion(qc)
          .add(hip),
        right = V(1, 0, 0).applyQuaternion(qc),
        hr = V(1, 0, 0).applyQuaternion(qb);
      M.compose(hip, qc, S.set(g * (1 + 0.012 * f.breath), 1 + 0.012 * f.breath, g * (1 + 0.03 * f.breath)));
      this.put('torso', M, f.top, 0, sd);
      M.compose(hip, qb, S.set(g, 1, g));
      this.put('pel', M, f.legs, 0, sd + 0.5);
      M.compose(neck, qc, ONE);
      this.put('neck', M, f.skin, 1, sd);
      Q.setFromEuler(E.set(-p[7], p[6], p[8], 'YXZ'));
      Q2.copy(qc);
      Q2.multiply(Q);
      const hc = d.set(0, 0.165, 0.012).applyQuaternion(Q2).add(neck);
      (f.W ||= V()).copy(hc).applyMatrix4(RM);
      f.H.compose(hc, Q2, S.set(1 + (g - 1) * 0.3, 1, 1));
      const i = this.put('head', f.H, f.skin, -1, sd);
      if (i >= 0) {
        const m = this.m.head.geometry.attributes,
          F = m.aF.array,
          G = m.aE.array;
        F[i * 4] = f.shut;
        F[i * 4 + 1] = p[15];
        F[i * 4 + 2] = f.gx;
        F[i * 4 + 3] = f.gy;
        G[i * 4] = p[17];
        G[i * 4 + 1] = p[16];
        G[i * 4 + 2] = p[19];
        G[i * 4 + 3] = p[18];
      }
      for (const k in f.wear) this.put(k, f.H, f.wear[k], -1, sd);
      for (const s of [1, -1]) {
        const L = s > 0,
          sh = V(s * 0.15 * g, TOR - 0.075, 0)
            .applyQuaternion(qc)
            .add(hip),
          t = L ? e.set(p[9], p[10], p[11]) : e.set(p[12], p[13], p[14]),
          w = t.clone().sub(sh),
          l = w.length(),
          mx = UA + FA - 0.004;
        if (l > mx) w.multiplyScalar(mx / l);
        w.add(sh);
        const el = f.elbow[L ? 0 : 1],
          pole = V(s * (0.75 + el), -0.55 + el, -0.5).applyQuaternion(qc),
          k = bend(sh, w, UA, FA, pole, V());
        aim(M, sh, k, right, g, 0);
        this.put('ua', M, f.top, 0, sd + 0.1);
        aim(M, k, w, right, g, 0);
        this.put('fa', M, f.bare ? f.skin : f.top, f.bare ? 1 : 0, sd + 0.2);
        const hd = w.clone().sub(k).normalize().multiplyScalar(0.1).add(w);
        aim(M, w, hd, L ? right : right.clone().negate(), 1, 0);
        this.put('hand', M, f.gloves || f.skin, f.gloves ? 6 : 1, sd);
        (L ? f.L : f.R).copy(w).addScaledVector(hd.sub(w), 0.3).applyMatrix4(RM);
        const hj = V(s * 0.062 * g, -0.01, 0)
            .applyQuaternion(qb)
            .add(hip),
          ft = L ? f.fl : f.fr,
          an = e.set(ft[0], ft[1] + FOOT + 0.03, ft[2]),
          lw = an.clone().sub(hj),
          ll = lw.length(),
          ml = TH + SH - 0.003;
        if (ll > ml) lw.multiplyScalar(ml / ll);
        lw.add(hj);
        const kn = bend(hj, lw, TH, SH, V(s * 0.22, 0.15, 1), V());
        aim(M, hj, kn, hr, g, 0);
        this.put('th', M, f.legs, 0, sd + 0.3);
        aim(M, kn, lw, hr, g, 0);
        this.put('sh', M, f.legs, 0, sd + 0.4);
        const pitch = ft[3] ?? clamp(ft[1] * 2.6 * (ft[2] < 0 ? 1 : -0.25), -0.6, 1.1);
        M.compose(lw.setY(lw.y - 0.028), Q.setFromEuler(E.set(pitch, s * 0.16, 0, 'YXZ')), ONE);
        this.put('foot', M, f.shoes, 0, sd);
      }
    }
    for (const k in this.m) {
      const m = this.m[k];
      m.visible = m.count > 0;
      if (!m.count) continue;
      m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
      m.geometry.attributes.aI.needsUpdate = true;
      if (k === 'head') m.geometry.attributes.aF.needsUpdate = m.geometry.attributes.aE.needsUpdate = true;
    }
  }
}
const tones = new Map(),
  tone = (c) => (c.isColor ? c : tones.get(c) || (tones.set(c, new T.Color(c)), tones.get(c)));
