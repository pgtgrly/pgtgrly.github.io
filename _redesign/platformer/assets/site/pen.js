/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pencil. Everything drawn in this world is a list of short ribbons, so it can be drawn on, rubbed out, shaken and re-inked in another style at any moment.
import * as T from './kit/three.min.js';
import { TAU, clamp, mix, rng } from './kit/shape.js';
const { hypot } = Math;
import { GL, flat, reach } from './hand.js';

export const LINE = 0,
  HATCH = 1,
  TONE = 2,
  TEXT = 3,
  RUB = 4; // what a ribbon is for. RUB clears whatever is under it
export const GREY = 0,
  RED = 1,
  BLUE = 2,
  GOLD = 3,
  GREEN = 4,
  PALE = 5,
  ORANGE = 6,
  SKY = 7;
const S = 17;

/* the ways the whole world can be drawn. w: how wide lines, hatching, tone and text are; d: how heavy; q: one colour for shading, shake, how often it is redrawn, taper; a: grain, size of the tooth, light on dark, washed; b: squares, shine, wax, 0 */
const P = (...c) =>
  c.map((h) => {
    const k = new T.Color(h),
      v = [k.r, k.g, k.b].map((x) => -Math.log(Math.max(x, 0.004))),
      m = Math.max(...v);
    return v.map((x) => (x / m) * Math.min(1.25, 0.35 + m * 0.3));
  });
export const STYLES = [
  {
    name: 'pencil',
    w: [1, 1, 1, 1.12],
    d: [1.25, 0.74, 0.3, 2.1],
    q: [1, 0.016, 7, 0.5],
    a: [1, 1, 0, 0],
    b: [0, 0.5, 0, 0],
    paper: [1, 1, 1],
    pal: P('#26262c', '#c42a22', '#2756b8', '#d88a10', '#2f7d42', '#4a4a52', '#ee4d12', '#3f97c8'),
  },
  {
    name: 'crayon',
    w: [2.5, 2.1, 1.5, 1.15],
    d: [1.2, 0.5, 0.85, 1.5],
    q: [0, 0.03, 5, 0.1],
    a: [1.5, 0.42, 0, 0],
    b: [0, 0.2, 1, 0],
    paper: [1, 0.985, 0.94],
    pal: P('#3a2a78', '#e3241c', '#1f6fe0', '#f2a100', '#1f9a48', '#7a4fc0', '#ff5a1f', '#25a9e0'),
  },
  {
    name: 'biro',
    w: [0.8, 0.62, 0, 0.95],
    d: [2.4, 1.7, 0, 2.4],
    q: [1, 0.02, 9, 0.1],
    a: [0.12, 1.6, 0, 0],
    b: [0, 0.9, 0, 0],
    paper: [0.97, 0.985, 1],
    pal: P('#16309c', '#c01828', '#16309c', '#16309c', '#0c7a4a', '#16309c', '#c01828', '#16309c'),
  },
  {
    name: 'watercolour',
    w: [1.5, 0, 2.0, 1.05],
    d: [0.55, 0, 0.62, 1.5],
    q: [0, 0.03, 3, 0.3],
    a: [0.5, 0.8, 0, 1],
    b: [0, 0.1, 0, 0],
    paper: [1, 0.995, 0.975],
    pal: P('#28406e', '#d8402e', '#2a63c0', '#eba21a', '#3d8f4a', '#6a78a8', '#f0662a', '#58b2dc'),
  },
  {
    name: 'pixels',
    w: [2.2, 0.8, 1.5, 1.1],
    d: [2.2, 0.6, 1.4, 1.6],
    q: [0, 0.0, 4, 0.0],
    a: [0, 1, 0, 0],
    b: [1, 0.1, 0, 0],
    paper: [0.93, 0.97, 0.88],
    pal: P('#1d2b53', '#e0003c', '#2a5de8', '#ffa300', '#008751', '#5f574f', '#ff5a1f', '#29adff'),
  },
  {
    name: 'blueprint',
    w: [0.8, 0.7, 0, 0.95],
    d: [1.5, 0.6, 0, 1.7],
    q: [1, 0.004, 2, 0.0],
    a: [0.7, 0.9, 1, 0],
    b: [0, 0.1, 0, 0],
    paper: [0.022, 0.1, 0.36],
    pal: P('#26262c', '#26262c', '#26262c', '#26262c', '#26262c', '#4a4a52', '#26262c', '#26262c'),
  },
];
const NP = 8,
  V4 = () => new T.Vector4();
export const U = {
  // shared by every ribbon and by every surface that can be drawn on
  uPal: { value: Array.from({ length: NP * 2 }, () => new T.Vector3()) },
  uW: { value: [V4(), V4()] },
  uD: { value: [V4(), V4()] },
  uQ: { value: [V4(), V4()] },
  uA: { value: [V4(), V4()] },
  uB: { value: [V4(), V4()] },
  uPap: { value: [new T.Vector3(1, 1, 1), new T.Vector3(1, 1, 1)] },
  uBlast: { value: new T.Vector4(0, 0, -1, 0) },
  uTime: { value: 0 },
  uCm: { value: 0.02 },
  uInk: { value: null },
  uRes: { value: new T.Vector2(1, 1) },
  uVP: { value: new T.Matrix4() },
};
export function setStyle(slot, i) {
  const s = STYLES[i];
  s.pal.forEach((c, k) => U.uPal.value[slot * NP + k].set(...c));
  U.uW.value[slot].set(...s.w);
  U.uD.value[slot].set(...s.d);
  U.uQ.value[slot].set(...s.q);
  U.uA.value[slot].set(...s.a);
  U.uB.value[slot].set(...s.b);
  U.uPap.value[slot].set(...s.paper);
}

const NOISE =
  'float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1)),f.x),f.y);}';
export const STYLE_AT = `uniform vec4 uBlast;${NOISE}int styleAt(vec2 p){return length(p-uBlast.xy)+(vn(p*1.4)-.5)*1.3<uBlast.z?1:0;}`;
const VERT = `attribute vec4 aA,aM,aS,aT;attribute float aI;uniform vec4 uW[2],uD[2],uQ[2];uniform vec3 uPal[${NP * 2}];uniform float uTime,uCm,uT,uPad,uLocal;${STYLE_AT}varying vec3 vC;varying vec4 vP;varying vec2 vX,vE;
void main(){vec2 a=aA.xy,b=aA.zw;float kind=aS.w,seed=aS.z,t=position.x;vec2 mid=(modelMatrix*vec4((a+b)*.5,0.,1.)).xy;int s=uLocal>0.?(uLocal>1.5?1:0):styleAt(mid);vec4 W=uW[s],D=uD[s],Q=uQ[s];
float open=clamp((uT-aT.x)/max(aT.y-aT.x,1e-4),0.,1.);t=min(t,open);vec2 p=mix(a,b,t),n=mix(aM.xy,aM.zw,t);float pr=mix(aT.z,aT.w,t);
int k=int(kind+.5);float w=k==0?W.x:k==1?W.y:k==2?W.z:k==3?W.w:1.,d=k==0?D.x:k==1?D.y:k==2?D.z:k==3?D.w:1.;
if(seed>0.){float f=floor(uTime*Q.z+seed*.37),am=Q.y*(k==1?.7:k==2?1.5:1.);vec2 q=p*1.7+seed*3.1;p+=(vec2(vn(q+f*7.3),vn(q.yx+f*3.7+40.))-.5)*2.*am;}
float hw=aS.y*.5*w*(k>1?1.:mix(1.,.55+.45*pr,.8));if(k==4)hw+=uPad;float lo=uCm*.55;float thin=min(1.,hw/lo);if(hw>0.)hw=max(hw,lo);d*=thin*mix(1.,pr,k==4?0.:1.);float ex=hw+uCm*.8;vE=vec2(position.y*ex,hw);
p+=n*position.y*ex;int ci=int(aI+.5);vC=k==4?vec3(0.):uPal[s*${NP}+((k==1||k==2)&&Q.x>.5?(ci==5?5:0):ci)]*d;vP=vec4(position.y,kind,seed,pr);vX=mix(a,b,t)+n*position.y*hw;
gl_Position=projectionMatrix*modelViewMatrix*vec4(p,aS.x,1.);if(open<=0.||d<=0.||hw<=0.)gl_Position=vec4(0.,0.,-2.,1.);}`;
const FRAG = `precision highp float;uniform float uCm;varying vec3 vC;varying vec4 vP;varying vec2 vX,vE;${NOISE}void main(){float y=abs(vE.x)/vE.y,px=vE.y/uCm,aa=clamp((vE.y-abs(vE.x))/uCm+.5,0.,1.);int k=int(vP.y+.5);if(k==4){gl_FragColor=vec4(0.,0.,0.,aa*min(1.,vP.w));return;}
float f=k==2?smoothstep(1.,.3,y)*(.55+.9*vn(vec2(vP.x*5.+vP.z,dot(vX,vec2(.6,.3))+vP.z*3.))):mix(1.,smoothstep(1.06,.40,y),clamp(px*.6-.6,0.,1.));gl_FragColor=vec4(vC*f*aa,0.);}`;
export function ribbonMaterial({ local = 0, cm } = {}) {
  const m = new T.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: {
      ...U,
      ...(cm ? { uCm: { value: cm } } : {}),
      uT: { value: 1e6 },
      uPad: { value: 0 },
      uLocal: { value: local },
    },
    depthTest: false,
    depthWrite: false,
    transparent: true,
    side: T.DoubleSide,
    blending: T.CustomBlending,
    blendEquation: T.AddEquation,
    blendSrc: T.OneFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
    blendSrcAlpha: T.OneFactor,
    blendDstAlpha: T.OneFactor,
  });
  return m;
}

/* a sheet of strokes. Build it once, or clear it and draw it again every frame */
export class Drawing {
  constructor({ max = 0, local = 0, seed = 1, cm } = {}) {
    this.d = new Float32Array((max || 4096) * S);
    this.n = 0;
    this.max = max;
    this.r = rng(seed * 131 + 7);
    this.clock = 0;
    this.speed = 0;
    this.z = 0;
    this.boil = 1;
    this.mat = ribbonMaterial({ local, cm });
  }
  push(ax, ay, bx, by, m0, m1, w, kind, ink, seed, t0, t1, p0, p1) {
    if ((this.n + 1) * S > this.d.length) {
      if (this.max) return;
      const e = new Float32Array(this.d.length * 2);
      e.set(this.d);
      this.d = e;
    }
    const d = this.d,
      o = this.n++ * S;
    d[o] = ax;
    d[o + 1] = ay;
    d[o + 2] = bx;
    d[o + 3] = by;
    d[o + 4] = m0[0];
    d[o + 5] = m0[1];
    d[o + 6] = m1[0];
    d[o + 7] = m1[1];
    d[o + 8] = this.z;
    d[o + 9] = w;
    d[o + 10] = seed;
    d[o + 11] = kind;
    d[o + 12] = t0;
    d[o + 13] = t1;
    d[o + 14] = p0;
    d[o + 15] = p1;
    d[o + 16] = ink;
  }
  // a stroke through points. press: number or function of 0..1 along it
  line(
    pts,
    {
      w = 0.055,
      kind = LINE,
      ink = GREY,
      press = 1,
      taper = 0.25,
      closed = false,
      seed,
      t0 = null,
      dt = null,
    } = {},
  ) {
    const n = pts.length;
    if (n < 2) return this;
    seed ??= this.boil ? 1 + this.r() * 60 : 0;
    const L = reach(pts),
      len = L[n - 1] || 1e-4,
      a0 = t0 ?? this.clock,
      D = dt ?? (this.speed ? len / this.speed : 0),
      M = [];
    for (let i = 0; i < n; i++) {
      const a = pts[i ? i - 1 : closed ? n - 2 : 0],
        b = pts[i < n - 1 ? i + 1 : closed ? 1 : n - 1],
        c = pts[i];
      let ux = c[0] - a[0],
        uy = c[1] - a[1],
        vx = b[0] - c[0],
        vy = b[1] - c[1],
        l = Math.hypot(ux, uy),
        m = Math.hypot(vx, vy);
      if (l < 1e-6) {
        ux = vx;
        uy = vy;
        l = m;
      }
      if (m < 1e-6) {
        vx = ux;
        vy = uy;
        m = l;
      }
      l ||= 1;
      m ||= 1;
      ux /= l;
      uy /= l;
      vx /= m;
      vy /= m;
      let nx = -(uy + vy),
        ny = ux + vx,
        k = Math.hypot(nx, ny);
      if (k < 0.3) {
        nx = -uy;
        ny = ux;
        k = 1;
      }
      nx /= k;
      ny /= k;
      const c0 = Math.max(0.55, nx * -uy + ny * ux);
      M.push([nx / c0, ny / c0]);
    }
    const pr = (t) =>
      (typeof press === 'function' ? press(t) : press) *
      (taper && !closed
        ? mix(1 - taper * 2.2 > 0 ? 1 - taper * 2.2 : 0.1, 1, Math.min(1, Math.min(t, 1 - t) * 7))
        : 1);
    for (let i = 0; i < n - 1; i++)
      this.push(
        pts[i][0],
        pts[i][1],
        pts[i + 1][0],
        pts[i + 1][1],
        M[i],
        M[i + 1],
        w,
        kind,
        ink,
        seed,
        a0 + (D * L[i]) / len,
        a0 + (D * L[i + 1]) / len,
        pr(L[i] / len),
        pr(L[i + 1] / len),
      );
    if (t0 == null) this.clock += D;
    return this;
  }
  // straight, but drawn by a hand
  rule(x0, y0, x1, y1, o = {}) {
    const L = Math.hypot(x1 - x0, y1 - y0),
      n = Math.max(2, Math.ceil(L / (o.step || 0.5))),
      a = (o.wob ?? 0.02) * (this.r() - 0.5) * 2 * Math.min(1, L),
      b = this.r() * TAU,
      over = o.over || 0,
      ux = (x1 - x0) / (L || 1),
      uy = (y1 - y0) / (L || 1),
      pts = [];
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * (L + over * 2) - over,
        q = i / n,
        s = a * Math.sin(q * 3.1 + 0.2) + (o.wob ?? 0.02) * 0.35 * Math.sin(q * 9 + b);
      pts.push([x0 + ux * t - uy * s, y0 + uy * t + ux * s]);
    }
    return this.line(pts, o);
  }
  poly(pts, o = {}) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i],
        b = pts[(i + 1) % pts.length];
      this.rule(...a, ...b, { over: 0.05, ...o });
      if (o.twice)
        this.rule(...a, ...b, { over: 0.12, wob: 0.05, ...o, press: 0.5, w: (o.w || 0.055) * 0.8 });
    }
    return this;
  }
  path(d, x, y, k, o = {}) {
    const c = Math.cos(o.turn || 0),
      s = Math.sin(o.turn || 0);
    for (const p of flat(d, (o.gap || 0.16) / k))
      this.line(
        p.map(([a, b]) => [x + (a * c + b * s) * k, y + (a * s - b * c) * k]),
        o,
      );
    return this;
  } // y goes down in the path, up on the page
  ring(x, y, r, o = {}) {
    const n = o.n || Math.max(10, Math.ceil(r * 26)),
      ry = o.ry || r,
      a0 = o.from ?? this.r() * TAU,
      a1 = o.to ?? a0 + TAU * 1.04,
      p = [];
    for (let i = 0; i <= n; i++) {
      const a = mix(a0, a1, i / n),
        k = 1 + (o.wob ?? 0.03) * Math.sin(a * 2 + x) * (1 - (0.5 * i) / n);
      p.push([x + Math.cos(a) * r * k, y + Math.sin(a) * ry * k]);
    }
    return this.line(p, o);
  }
  dot(x, y, r, o = {}) {
    return this.line(
      [
        [x - r * 0.5, y],
        [x + r * 0.5, y + r * 0.1],
      ],
      { w: r * 2, taper: 0, ...o },
    );
  }
  // shading: parallel strokes wherever tone(x, y) is dark enough. The stroke gets heavier where it is darker
  hatch(
    [x0, y0, x1, y1],
    tone,
    {
      angle = 0.9,
      gap = 0.085,
      w = 0.04,
      ink = GREY,
      min = 0.05,
      step = 0.09,
      kind = HATCH,
      jitter = 0.35,
      bow = 0.05,
    } = {},
  ) {
    const c = Math.cos(angle),
      s = Math.sin(angle),
      cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      R = Math.hypot(x1 - x0, y1 - y0) / 2,
      r = this.r;
    let flip = false;
    for (let v = -R; v <= R; v += gap * (1 + (r() - 0.5) * jitter)) {
      let run = null,
        sum = 0,
        k = 0;
      const tilt = (r() - 0.5) * 0.05,
        end = () => {
          if (run && k > 1) {
            const [a, b] = run,
              e0 = (r() - 0.3) * 0.05,
              e1 = (r() - 0.3) * 0.05,
              L = b - a,
              m = Math.max(2, Math.ceil(L / 0.45)),
              p = [],
              g = bow * (r() * 0.6 + 0.4) * Math.min(1, L);
            for (let i = 0; i <= m; i++) {
              const t = i / m,
                u = mix(a - e0, b + e1, t),
                q = v + tilt * u * 0.3 + g * Math.sin(t * 3.14);
              p.push([cx + c * u - s * q, cy + s * u + c * q]);
            }
            if (flip) p.reverse();
            flip = !flip;
            const e = clamp(sum / k, 0.15, 1.1);
            this.line(p, {
              w: w * (0.7 + 0.5 * e),
              kind,
              ink,
              press: (t) => e * (1.05 - 0.35 * t),
              taper: 0.3,
            });
          }
          run = null;
          sum = k = 0;
        };
      const from = -R + r() * step;
      for (let u = from; u <= R; u += step) {
        const x = cx + c * u - s * v,
          y = cy + s * u + c * v,
          e = x < x0 || x > x1 || y < y0 || y > y1 ? 0 : tone(x, y);
        if (e > min) {
          if (!run) run = [u, u];
          run[1] = u;
          sum += e;
          k++;
        } else end();
      }
      end();
    }
    return this;
  }
  // words, written by hand. size is the height of a capital. Returns the width
  text(
    str,
    x,
    y,
    size,
    { w = size * 0.115, ink = GREY, kind = TEXT, lean = 0.09, gap = 2.25, press = 1 } = {},
  ) {
    const k = size / 10;
    let X = x;
    const boil = this.boil;
    for (const ch of str) {
      const g = GL[ch] || GL[' '];
      if (g[1])
        for (const p of flat(g[1], 0.9)) {
          const s = this.r() * TAU,
            a = 0.12,
            dot = p.length < 4 && hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]) < 0.5;
          if (dot) {
            const u = p[0][0] + 1.1 + (10 - p[0][1]) * lean,
              v = (p[0][1] + p[p.length - 1][1]) / 2;
            this.line(
              [
                [X + u * k - w * 0.62, y + (10 - v) * k],
                [X + u * k + w * 0.62, y + (10 - v) * k + w * 0.1],
              ],
              { w: w * 1.35, ink, kind, press: press * 1.15, taper: 0, seed: boil ? 0.5 + this.r() * 40 : 0 },
            );
            continue;
          }
          this.line(
            p.map(([a0, b0], i) => {
              const u = a0 + a * Math.sin(i * 0.5 + s),
                v = b0 + a * Math.cos(i * 0.43 + s);
              return [X + (u + 1.1 + (10 - v) * lean) * k, y + (10 - v) * k];
            }),
            { w, ink, kind, press, taper: 0.1, seed: boil ? 0.5 + this.r() * 40 : 0 },
          );
        }
      X += (g[0] + gap) * k;
    }
    return X - x;
  }
  snapshot() {
    return this.d.slice(0, this.n * S);
  }
  reuse(strokes) {
    this.n = strokes.length / S;
    this.d.set(strokes);
    this.send();
  }
  clear() {
    this.n = 0;
    this.clock = 0;
    return this;
  }
  mesh() {
    const g = (this.g = new T.InstancedBufferGeometry());
    g.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3),
    );
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const b = (this.b = new T.InstancedInterleavedBuffer(
      this.max ? this.d : this.d.slice(0, Math.max(1, this.n) * S),
      S,
      1,
    ));
    if (this.max) b.setUsage(35048);
    for (const [k, s, o] of [
      ['aA', 4, 0],
      ['aM', 4, 4],
      ['aS', 4, 8],
      ['aT', 4, 12],
      ['aI', 1, 16],
    ])
      g.setAttribute(k, new T.InterleavedBufferAttribute(b, s, o));
    g.instanceCount = this.n;
    const m = (this.m = new T.Mesh(g, this.mat));
    m.frustumCulled = false;
    if (!this.max) this.d = new Float32Array(0);
    return m;
  }
  send() {
    this.b.clearUpdateRanges?.();
    this.b.addUpdateRange?.(0, this.n * S);
    this.b.needsUpdate = true;
    this.g.instanceCount = this.n;
    return this;
  }
  set t(v) {
    this.mat.uniforms.uT.value = v;
  }
}
export const width = (str, size, gap = 2.25) => {
  let L = 0;
  for (const c of str) L += (GL[c] || GL[' '])[0] + gap;
  return (L * size) / 10;
};

/* what a surface does with the drawing on it. Call inked() from a kit material's "extra" */
export const INK_HEAD = `uniform sampler2D uInk;uniform vec2 uRes;uniform mat4 uVP;uniform vec4 uA[2],uB[2];uniform vec3 uPap[2];uniform float uCm;${STYLE_AT}
float tooth(vec2 p){return vn(p*31.)*.5+vn(p*67.+9.)*.32+vn(p*13.+3.)*.18;}
void inked(inout vec3 c,inout float rough,inout vec3 glow,vec3 W,float cell,float dark,float raw){int s=styleAt(W.xy);vec4 A=uA[s],B=uB[s];vec3 k;float lite=max(dark,A.z*(1.-raw));vec2 uv=gl_FragCoord.xy/uRes;float l0=max(c.r,max(c.g,c.b));if(raw<.5)c*=A.z>.5?uPap[s]*mix(1.,.35,dark):uPap[s];
float G=tooth(W.xy*A.y),m;
if(B.x>.5){vec2 q=(floor(W.xy/cell)+.5)*cell;vec4 p=uVP*vec4(q,W.z,1.);k=textureLod(uInk,p.xy/p.w*.5+.5,max(0.,log2(cell/uCm)-1.1)).rgb;float a=max(k.r,max(k.g,k.b));m=a>.3?.96:a>.15?.5*step(.5,fract((floor(W.x/cell)+floor(W.y/cell))*.5)):0.;}
else if(A.w>.5){float lod=max(0.,log2(.10/uCm));vec3 b=textureLod(uInk,uv+(vn(W.xy*3.)-.5)*.004,lod).rgb;k=textureLod(uInk,uv,0.).rgb;float a=max(b.r,max(b.g,b.b)),e=max(k.r,max(k.g,k.b)),z=smoothstep(.05,.16,a+(vn(W.xy*2.1)-.5)*.06);m=z*(.34+.5*smoothstep(.1,.9,a))+z*(1.-smoothstep(.12,.34,a))*.34;m*=.78+.5*G;m=max(m,1.-exp(-e*1.5));k=mix(b/max(a,1e-3),k/max(e,1e-3),smoothstep(.15,.5,e));}
else{k=textureLod(uInk,uv,0.).rgb;float a=max(k.r,max(k.g,k.b));m=1.-exp(-a*1.75);float t=(G-.5)*A.x;m=clamp(m*smoothstep(-.12+t*.9,.42+t*1.5,m)*1.06+.0*t,0.,1.);if(B.z>.5)m*=.82+.18*vn(W.xy*9.);}
float top=max(k.r,max(k.g,k.b));vec3 u=k/max(top,1e-3);if(lite>.5){vec3 h=exp(-u*2.6);float L=dot(h,vec3(.3,.6,.1)),S=max(h.r,max(h.g,h.b))-min(h.r,min(h.g,h.b));vec3 pale=mix(vec3(.93,.92,.86),h*1.15+.05,smoothstep(.25,.6,S));c=mix(c,pale,m*.96);}else c*=exp(-u*m*2.75);rough=mix(rough,rough*mix(1.,.55,B.y),m);
float e=length(W.xy-uBlast.xy)+(vn(W.xy*1.4)-.5)*1.3-uBlast.z;if(uBlast.z>0.&&uBlast.w>0.){float r=exp(-e*e*22.)*uBlast.w;c=mix(c,vec3(1.,.35,.1),min(1.,r));glow+=vec3(1.,.28,.05)*r*.8;}}`;
export const inkU = () => ({
  uInk: U.uInk,
  uRes: U.uRes,
  uVP: U.uVP,
  uA: U.uA,
  uB: U.uB,
  uPap: U.uPap,
  uCm: U.uCm,
  uBlast: U.uBlast,
});
