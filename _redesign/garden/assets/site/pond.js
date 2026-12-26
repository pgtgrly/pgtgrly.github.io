/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pond at the second stop. A heron spends its day there looking for one gold fish. Touch the water and a ring runs out: every fish it reaches turns to see who called.
import * as T from './kit/three.min.js';
import { TAU, clamp, mix, smooth, rng, noise, smin } from './kit/shape.js';
import {
  V,
  geo,
  sheet,
  paint,
  painted,
  join,
  at,
  can,
  ball,
  box,
  ring,
  pipe,
  rock,
  Many,
  mesh,
} from './kit/geo.js';
import { stuff, GLSL } from './kit/look.js';
import { thinStuff, blade, Sparks } from './kit/nature.js';
import { boulderish, slab, flower } from './things.js';

const LEVEL = -0.07,
  SPEED = 1.25,
  r = rng(23),
  D2 = Math.PI / 180;
const deep = (d) =>
  d > 0.05
    ? -0.014
    : d > -0.1
      ? mix(-0.21, -0.014, smooth(-0.1, 0.05, d))
      : -0.21 - 0.6 * (1 - Math.exp((d + 0.1) * 1.35)); // how low the bed lies, by the way to the shore
const egg2 = (x, z, a, b) => {
  const k0 = Math.hypot(x / a, z / b),
    k1 = Math.hypot(x / (a * a), z / (b * b));
  return k1 < 1e-6 ? -Math.min(a, b) : (k0 * (k0 - 1)) / k1;
};

/* Rings on the water, in one place for everything that feels them: the surface, the bed seen through it, the fish and the leaves */
const WAVE = `uniform vec4 uDrop[8];uniform float uT,uIce;
vec3 wave(vec2 p){vec3 o=vec3(0.);for(int i=0;i<8;i++){vec4 d=uDrop[i];float t=uT-d.z;if(d.w<=0.||t<=0.||t>6.5)continue;vec2 e=p-d.xy;float R=length(e)+1e-3,x=${SPEED.toFixed(2)}*t-R;if(x<0.)continue;float a=d.w*exp(-t*.55-x*1.9)*smoothstep(0.,.14,x)*smoothstep(6.5,5.,t);o.x+=a*sin(x*15.);o.yz-=e/R*a*cos(x*15.)*15.;}
o.yz+=vec2(cos(p.x*2.3+p.y*1.1+uT*1.1)*.012+cos(p.x*5.1-p.y*3.+uT*1.9)*.010,cos(p.y*2.7-p.x*.8+uT*.9)*.012+cos(p.y*5.7+p.x*2.+uT*1.7)*.010);return o*(1.-uIce);}`;
// the light that waves gather into a net on the bed, and what the water takes away on the way down
const UNDER = `uniform vec3 uSunH;float net(vec2 p,float t){mat3 m=mat3(-2.,-1.,2.,3.,-2.,1.,1.,2.,2.);vec3 a=vec3(p,t)*m*.5,b=a*m*.4,c=b*m*.3;return pow(min(min(length(.5-fract(a)),length(.5-fract(b))),length(.5-fract(c))),6.)*18.;}
vec3 sunk(vec3 c,vec3 p){float d=max(0.,${LEVEL.toFixed(2)}-p.y);if(d<=0.)return c;float n=net(p.xz*.62+uSunH.xz*d,uT*.16);c*=.80+(1.-uIce)*1.5*n*smoothstep(.0,.18,d);return c*exp(-d*vec3(1.35,.50,.74))+vec3(.0015,.006,.0052)*smoothstep(0.,.6,d);}`;
const bent = (p, k = '1.') =>
  `{vec3 q=${p};float dd=max(0.,${LEVEL.toFixed(2)}-q.y);if(dd>0.){vec2 g=wave(q.xz).yz;OFF=vec3(g.x,0.,g.y)*dd*${k};}}`;
const tag = (g, f) => {
  const u = g.attributes.uv;
  for (let i = 0; i < u.count; i++) {
    const [a, b] = f(u.getX(i), u.getY(i));
    u.setXY(i, a, b);
  }
  return g;
};

/* ------- what grows there ------- */
// a water iris: three broad falls, three small petals that stand, one stem
function iris() {
  const L = [];
  for (let k = 0; k < 3; k++) {
    L.push(
      at(
        sheet(5, 6, (a, b) => {
          const w = 0.018 + 0.165 * Math.sin(Math.PI * Math.pow(b, 0.66)) * (1 - 0.18 * b),
            x = (a - 0.5) * 2;
          return [
            x * w,
            0.075 * Math.sin(b * 2.4) - 0.17 * b * b + 0.02 * Math.sin(a * 11 + b * 8 + k) * b - 0.03 * x * x,
            0.31 * b,
          ];
        }),
        0,
        0,
        0,
        0,
        (k * TAU) / 3 + 0.3,
        0,
      ),
    );
    L.push(
      tag(
        at(
          sheet(3, 3, (a, b) => {
            const w = 0.012 + 0.055 * Math.sin(Math.PI * Math.pow(b, 0.7)),
              x = (a - 0.5) * 2;
            return [x * w, 0.02 + 0.12 * b, 0.11 * b + 0.02 * x * x];
          }),
          0,
          0,
          0,
          0,
          ((k + 0.5) * TAU) / 3 + 0.3,
          0,
        ),
        (a, b) => [a, b + 2],
      ),
    );
  }
  L.push(tag(at(can(0.011, 0.016, 0.95, 6, true), 0, -0.475, 0), () => [0, -1]));
  return join(L);
}
// a water lily, three rounds of petals and a yellow heart
function lily() {
  const L = [];
  [
    [9, 0.25, 0.1, 0.07],
    [8, 0.19, 0.16, 0.06],
    [6, 0.12, 0.17, 0.045],
  ].forEach(([n, l, up, w], q) => {
    for (let i = 0; i < n; i++)
      L.push(
        at(
          sheet(2, 3, (a, b) => {
            const x = (a - 0.5) * 2,
              k = w * Math.sin(Math.PI * Math.pow(b, 0.62));
            return [x * k, 0.02 + up * b * (0.4 + 0.6 * b) + 0.35 * k * x * x, l * b];
          }),
          0,
          0,
          0,
          0,
          (i / n) * TAU + q * 0.37,
          0,
        ),
      );
  });
  L.push(tag(at(can(0.055, 0.035, 0.07, 9), 0, 0.06, 0), () => [0, 3]));
  return join(L);
}
// a round leaf with a cut in it
function pad() {
  const n = 26,
    P = [0, 0, 0],
    U = [0, 0],
    I = [];
  for (let j = 1; j <= 3; j++)
    for (let i = 0; i <= n; i++) {
      const a = 0.13 + (i / n) * (TAU - 0.26),
        f = [0, 0.5, 0.9, 1][j],
        e = 1 + 0.025 * Math.sin(a * 7);
      P.push(
        Math.sin(a) * f * e,
        [0, 0.012, 0.01, 0.05][j] + (j > 1 ? 0.012 * Math.sin(a * 5) : 0),
        Math.cos(a) * f * e,
      );
      U.push(a / TAU, f);
    }
  for (let i = 0; i < n; i++) I.push(0, 1 + i, 2 + i);
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < n; i++) {
      const a = 1 + j * (n + 1) + i,
        b = a + n + 1;
      I.push(a, b, a + 1, a + 1, b, b + 1);
    }
  return geo(P, null, I, U);
}
// one frond of fern, bent over by its own weight
function frond() {
  const P = [],
    U = [],
    I = [],
    n = 15,
    y = (t) => 0.42 * Math.sin(t * 2.1),
    z = (t) => 0.92 * t;
  const put = (...v) => {
    P.push(v[0], v[1], v[2]);
    U.push(v[3], v[4]);
    return P.length / 3 - 1;
  };
  for (let i = 0; i < n; i++) {
    const t = 0.1 + (0.9 * i) / n,
      l = 0.24 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 0.8) + 0.015,
      w = 0.03;
    for (const s of [-1, 1]) {
      const a = put(s * 0.006, y(t), z(t), 0.5, t),
        b = put(s * l * 0.5, y(t) + 0.012, z(t) + w + l * 0.1, 0.2, t),
        c = put(s * l, y(t) - 0.1 * l * 1.6, z(t) + l * 0.3, 0, t),
        d = put(s * l * 0.5, y(t) - 0.01, z(t) - w + l * 0.14, 0.2, t);
      I.push(a, b, c, a, c, d);
    }
  }
  for (let i = 0; i < 8; i++) {
    const t = i / 8,
      e = (i + 1) / 8,
      a = put(-0.01, y(t), z(t), 0.9, t),
      b = put(0.01, y(t), z(t), 0.9, t),
      c = put(-0.007, y(e), z(e), 0.9, e),
      d = put(0.007, y(e), z(e), 0.9, e);
    I.push(a, b, c, b, d, c);
  }
  return geo(P, null, I, U);
}
// a koi, nose forward along z. Its colours come from its number, its swimming from the card
function koi() {
  const prof = [
      [0, 0.01],
      [0.03, 0.038],
      [0.08, 0.062],
      [0.16, 0.084],
      [0.28, 0.1],
      [0.4, 0.1],
      [0.52, 0.086],
      [0.64, 0.062],
      [0.74, 0.042],
      [0.82, 0.03],
      [0.86, 0.024],
    ],
    L = [],
    n = 12,
    P = [],
    U = [],
    I = [],
    w = (t) => {
      let i = 0;
      while (i < prof.length - 2 && t > prof[i + 1][0]) i++;
      const [a, b] = prof[i],
        [c, d] = prof[i + 1];
      return mix(b, d, (t - a) / (c - a));
    };
  for (let j = 0; j <= 18; j++) {
    const t = 0.86 * Math.pow(j / 18, 1.15),
      R = w(t);
    for (let i = 0; i <= n; i++) {
      const q = (i / n) * TAU;
      P.push(Math.sin(q) * R, Math.cos(q) * R * (1.05 + 0.25 * t), 0.5 - t);
      U.push(t, i / n);
    }
  }
  for (let j = 0; j < 18; j++)
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i,
        b = a + n + 1;
      I.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const body = geo(P, null, I, U);
  paint(body, '#000000', 0.34);
  const fin = (f, k = 0.5) => paint(sheet(4, 4, f), new T.Color(1, 1, 1), k);
  for (const s of [-1, 1]) {
    L.push(
      fin((a, b) => {
        const an = mix(0.55, 1.75, a),
          l = b * (0.17 + 0.035 * Math.sin(a * 3.1));
        return [s * (0.07 + Math.sin(an) * l), -0.03 - 0.06 * b * b, 0.235 + Math.cos(an) * l - 0.05];
      }),
    );
    L.push(
      fin((a, b) => {
        const an = mix(0.9, 2.3, a),
          l = b * 0.095;
        return [s * (0.06 + Math.sin(an) * l), -0.045 - 0.02 * b, -0.055 + Math.cos(an) * l];
      }),
    );
    L.push(
      fin((a, b) => {
        const an = (a - 0.3) * 1.5,
          l = b * (0.2 - 0.035 * Math.sin(a * Math.PI));
        return [s * (0.006 + b * b * 0.055), Math.sin(an) * l * 0.75 + 0.01, -0.35 - Math.cos(an) * l];
      }),
    );
  }
  L.push(
    fin((a, b) => [
      b * b * 0.03 * Math.sin(a * 5),
      0.095 - 0.045 * a + b * 0.085 * (1 - 0.55 * a),
      0.12 - a * 0.26 - b * 0.05,
    ]),
  );
  for (const s of [-1, 1])
    L.push(paint(at(ball(0.0105, 8, 6), s * 0.05, 0.03, 0.432), new T.Color(0.5, 0.5, 0.5), 0.12));
  return join([body, ...L]);
}
const SWIM = {
  head: 'attribute vec4 aF;varying vec4 vF;varying float vFin;' + WAVE,
  vert: `
vF=aF;vFin=color.r;{float s=.5-position.z,fl=step(.9,color.r);transformed.x+=sin(aF.x-s*4.2)*pow(s,1.5)*aF.y+aF.z*(s-.32)*(s-.32)*sign(s-.32);transformed.y+=fl*abs(position.x)*sin(aF.x*.8+position.z*9.)*.10;vec3 OFF=vec3(0.);
#ifdef USE_INSTANCING
${bent('(instanceMatrix*vec4(transformed,1.)).xyz')}
transformed+=transpose(mat3(instanceMatrix))*OFF/dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz);
#endif
}`,
};

export class Pond {
  constructor(w, S) {
    this.w = w;
    this.S = S;
    this.g = new T.Group();
    this.fish = [];
    this.drops = Array.from({ length: 8 }, () => new T.Vector4(0, 0, -99, 0));
    this.di = 0;
    const s = w.sand.u;
    this.u = {
      uDrop: { value: this.drops },
      uT: w.time,
      uIce: { value: 0 },
      uSunH: s.uSunH,
      uSnow: s.uSnow,
      uSeas: s.uSeas,
      uLeaf: w.uLeaf,
      uPT: s.uPT,
      uPB: s.uPB,
      uSunC: { value: w.sunC },
      uHor: { value: V() },
      uZen: { value: V() },
    };
    this.cycle = 5.2;
    this.call = null;
    this.near = null;
    this.t = 0;
    this.made = false;
  }
  /* where the water is. L: the box on the left (or the whole width on a phone); keep: boxes with words, [x, z, half width, half depth] */
  plan({ tall, L, keep, right }) {
    const [x0, z0, w0, d0] = L,
      B = [];
    this.tall = tall;
    this.keep = keep;
    let k;
    if (tall) {
      const kx = w0 / 5.7,
        kz = d0 / 8.6;
      k = this.k = Math.min(1.15, kx, kz * 1.15);
      for (const [x, z, a, b] of [
        [-0.1, -0.75, 2.3, 1.75],
        [0.75, -2.05, 1.45, 1.05],
        [1.6, 0.35, 2.2, 1.5],
        [-0.45, 1.45, 1.95, 1.25],
        [2.9, 1.0, 1.6, 1.0],
      ])
        B.push([x0 + x * kx, z0 + z * kz, a * kx, b * kz]);
      this.mid = [x0 - 0.1 * kx, z0 - 0.5 * kz];
      this.arm = null;
    } else {
      k = this.k = Math.min(w0 / 5.4, d0 / 5.6, 1.35);
      const top = Math.max(...keep.filter((q) => q[1] < z0).map((q) => q[1] + q[3]), z0 - 2.6 * k),
        low = Math.min(...keep.filter((q) => q[1] > z0).map((q) => q[1] - q[3]), z0 + 2.9 * k),
        half = clamp((low - top) / 2 - 1.18, 0.55, 1.12),
        zc = (low + top) / 2,
        xa = x0 + 2.9 * k,
        xb = right + 1.4;
      B.push(
        [x0 + 0.0 * k, z0 + 0.35 * k, 2.5 * k, 1.85 * k],
        [x0 - 0.15 * k, z0 - 1.25 * k, 1.55 * k, 1.1 * k],
      );
      for (let i = 0; i < 4; i++)
        B.push([
          mix(xa, xb, i / 3),
          zc + half * [0.1, 0.3, -0.22, 0.12][i],
          ((xb - xa) / 3) * 0.8,
          half * [1.12, 0.92, 1.1, 0.92][i],
        ]);
      this.mid = [x0, z0 + 0.3 * k];
      this.arm = [x0 + 2.2 * k, right, zc];
    }
    this.B = B;
    const e = 0.9,
      X0 = Math.max(Math.min(...B.map((b) => b[0] - b[2])) - e, -right - 1.6),
      X1 = Math.min(Math.max(...B.map((b) => b[0] + b[2])) + e, right + 1.6),
      Z0 = Math.min(...B.map((b) => b[1] - b[3])) - e,
      Z1 = Math.max(...B.map((b) => b[1] + b[3])) + e,
      c = 0.06,
      nx = Math.ceil((X1 - X0) / c) + 1,
      nz = Math.ceil((Z1 - Z0) / c) + 1,
      G = new Float32Array(nx * nz),
      px = new Uint8Array(nx * nz * 4);
    for (let j = 0, i = 0; j < nz; j++)
      for (let q = 0; q < nx; q++, i++) {
        const x = X0 + q * c,
          z = Z0 + j * c;
        let d = 9;
        for (const b of B) d = smin(d, egg2(x - b[0], z - b[1], b[2], b[3]), 0.8);
        d += 0.15 * noise(x * 0.8 + 3, z * 0.8, 5) + 0.055 * noise(x * 2.1, z * 2.1, 9);
        G[i] = d;
        px[i * 4] = clamp(d + 0.5) * 255;
        px[i * 4 + 1] = clamp(-d / 2) * 255;
        px[i * 4 + 3] = 255;
      }
    this.box = [X0, Z0, X1, Z1];
    this.F = { G, nx, nz, c };
    this.zc = (Z0 + Z1) / 2;
    this.half = (Z1 - Z0) / 2;
    const s = this.w.sand.u;
    s.uPT.value?.dispose?.();
    const t = new T.DataTexture(px, nx, nz);
    t.minFilter = t.magFilter = T.LinearFilter;
    t.needsUpdate = true;
    s.uPT.value = t;
    this.PB = [X0 - c / 2, Z0 - c / 2, 1 / (nx * c), 1 / (nz * c)];
    if (this.made) s.uPB.value.set(...this.PB);
    return B;
  }
  floor(x, z) {
    return deep(this.d(x, z));
  }
  // the way to the shore: less than nothing in the water
  d(x, z) {
    const F = this.F,
      [X0, Z0] = this.box,
      u = (x - X0) / F.c,
      v = (z - Z0) / F.c;
    if (u < 0 || v < 0 || u >= F.nx - 1 || v >= F.nz - 1) return 9;
    const i = u | 0,
      j = v | 0,
      a = u - i,
      b = v - j,
      n = j * F.nx + i,
      G = F.G;
    return mix(mix(G[n], G[n + 1], a), mix(G[n + F.nx], G[n + F.nx + 1], a), b);
  }
  slope(x, z) {
    const e = 0.09,
      a = this.d(x + e, z) - this.d(x - e, z),
      b = this.d(x, z + e) - this.d(x, z - e),
      l = Math.hypot(a, b) || 1;
    return Math.abs(a) > 5 || Math.abs(b) > 5 ? [0, 0] : [a / l, b / l];
  }
  // go out from a place in the water until the shore is this far away
  out(x, z, dx, dz, far) {
    for (let i = 0; i < 400 && this.d(x, z) < far; i++) {
      x += dx * 0.03;
      z += dz * 0.03;
    }
    return [x, z];
  }
  rim(a, far) {
    return this.out(this.mid[0], this.mid[1], Math.cos(a * D2), Math.sin(a * D2), far);
  }
  side(f, s, far) {
    const [a, b, z] = this.arm,
      x = mix(a, b, f);
    return this.out(x, z, 0, s, far);
  }
  free(x, z, e) {
    return !this.keep.some((q) => Math.abs(x - q[0]) < q[2] + e && Math.abs(z - q[1]) < q[3] + e);
  }
  lift(x, z) {
    const b = this.planks;
    if (b)
      for (const p of b) {
        const a = x - p[0],
          c = z - p[1],
          u = a * p[2] + c * p[3],
          v = a * p[3] - c * p[2];
        if (Math.abs(u) < p[4] / 2 + 0.05 && Math.abs(v) < 0.34) return 0.195;
      }
    const d = this.F ? this.d(x, z) : 9;
    return d < -0.02 ? -0.105 : null;
  }

  /* what the sand has to know before anything is built: moss, stones and steps */
  lay(isles, shapes, quiets) {
    const { k, tall, B } = this,
      at_ = (a, f) => this.rim(a, f),
      add = (p, a, b) => {
        for (const q of this.keep)
          if (Math.abs(p[0] - q[0]) < q[2] + a * k * 0.7)
            b = Math.min(b, (Math.abs(p[1] - q[1]) - q[3]) / k + 0.1);
        if (b < 0.22) return;
        isles.push([p[0], p[1], a * k, b * k]);
        shapes.push([p[0], p[1], a * k, b * k, 4, 0, 0, 0]);
      };
    for (const b of B) shapes.push([b[0], b[1], b[2] + 0.02, b[3] + 0.02, 3, 0, 0, 0]);
    this.where = tall
      ? {
          rocks: [
            [at_(218, 0.55), 0.62, 0.95, 0.5, 3],
            [at_(262, 0.34), 0.32, 0.3, 0.28, 8],
            [at_(197, 0.32), 0.3, 0.24, 0.26, 5],
            [at_(60, 0.5), 0.44, 0.34, 0.38, 7],
          ],
          spout: at_(234, 0.3),
          azalea: [
            [at_(52, 1.12), 0.62],
            [at_(72, 0.95), 0.48],
            [at_(128, 0.86), 0.56],
          ],
          lamp: at_(108, 0.55),
          fern: [at_(206, 0.75), at_(226, 1.0), at_(250, 0.55), at_(40, 0.62), at_(140, 0.42), at_(92, 0.52)],
          iris: [at_(160, -0.1), at_(312, -0.06), at_(118, -0.12), at_(66, -0.08), at_(20, -0.5)],
          pads: [
            [at_(135, -0.9), 0.75],
            [at_(318, -0.9), 0.7],
            [at_(75, -0.7), 0.6],
          ],
          heron: at_(186, -0.62),
        }
      : {
          rocks: [
            [at_(214, 0.62), 0.74, 1.1, 0.58, 3],
            [at_(268, 0.4), 0.4, 0.38, 0.34, 8],
            [at_(193, 0.3), 0.34, 0.28, 0.28, 5],
            [at_(140, 0.32), 0.34, 0.26, 0.3, 7],
            [this.side(0.6, -1, 0.36), 0.34, 0.3, 0.28, 2],
            [this.side(0.8, 1, 0.34), 0.4, 0.3, 0.32, 11],
          ],
          spout: at_(240, 0.28),
          azalea: [
            [at_(124, 0.92), 0.84],
            [at_(104, 0.8), 0.58],
            [at_(148, 1.0), 0.5],
            [this.side(0.9, -1, 0.62), 0.5],
            [this.side(0.97, 1, 0.7), 0.62],
          ],
          lamp: at_(66, 0.66),
          fern: [
            at_(203, 0.72),
            at_(225, 1.1),
            at_(256, 0.62),
            at_(157, 0.52),
            at_(84, 0.52),
            this.side(0.66, -1, 0.52),
            this.side(0.74, 1, 0.44),
          ],
          iris: [
            at_(86, -0.1),
            at_(300, -0.08),
            this.side(0.13, -1, -0.08),
            this.side(0.31, 1, -0.1),
            this.side(0.42, -1, -0.1),
            this.side(0.55, 1, -0.06),
            this.side(0.76, -1, -0.12),
          ],
          pads: [
            [at_(105, -0.75), 0.85],
            [at_(300, -0.8), 0.7],
            [this.side(0.06, 1, -0.65), 0.65],
            [this.side(0.52, -1, -0.55), 0.75],
            [this.side(0.72, 1, -0.6), 0.7],
            [this.side(0.93, -1, -0.6), 0.7],
          ],
          heron: at_(173, -1.2),
        };
    const q = this.where;
    if (tall) {
      add(at_(222, 0.42), 1.25, 1.0);
      add(at_(62, 0.72), 1.25, 0.85);
      add(at_(122, 0.6), 1.15, 0.75);
    } else {
      add(at_(220, 0.5), 1.65, 1.15);
      add(at_(126, 0.62), 1.75, 1.05);
      add(at_(72, 0.55), 1.0, 0.62);
      add(this.side(0.63, -1, 0.3), 1.0, 0.5);
      add(this.side(0.9, 1, 0.36), 1.6, 0.62);
      add(this.side(0.93, -1, 0.4), 1.3, 0.55);
    }
    q.rocks = q.rocks.filter(([p, a]) => this.free(p[0], p[1], a * k * 0.55));
    q.azalea = q.azalea.filter(([p, a]) => this.free(p[0], p[1], a * k * 0.8));
    for (const [p, a, h, b] of q.rocks) {
      quiets.push([p[0], p[1], a * k * 0.8, b * k * 0.8]);
      shapes.push([p[0], p[1], a * k * 0.97, b * k * 0.97, 3, 0, 0, 0]);
    }
    for (const [p, a] of q.azalea) {
      quiets.push([p[0], p[1], a * k * 0.8, a * k * 0.8]);
      shapes.push([p[0], p[1], a * k * 0.95, a * k * 0.9, 3, 0, 0, 0]);
    }
    shapes.push([q.lamp[0], q.lamp[1], 0.4 * k, 0.4 * k, 3, 0, 0, 0]);
    // the way over: boards laid in a zigzag, so that you look at the flowers and not at your feet
    const P = (this.planks = []),
      n = 4,
      lean = tall ? 0.3 : 0.26,
      foot = (s) => {
        let o = 0.3,
          p;
        do {
          p = this.side(0.225, s, o);
          o -= 0.06;
        } while (o > -0.06 && !this.free(p[0], p[1], 0.2));
        return p;
      };
    const a = tall ? [this.box[0] + 0.9, B[3][1] - 0.18 * k] : foot(-1),
      b = tall ? [-this.box[0] - 0.9, B[3][1] - 0.3 * k] : foot(1);
    if (tall) {
      a[0] = Math.max(a[0], -this.w.span * 0.5);
      b[0] = this.w.span * 0.5;
    }
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      len = Math.hypot(dx, dz),
      ux = dx / len,
      uz = dz / len,
      step = len / n;
    for (let i = 0; i < n; i++) {
      const s = (i % 2 ? 1 : -1) * lean * k,
        c = (i + 0.5) * step;
      P.push([a[0] + ux * c - uz * s, a[1] + uz * c + ux * s, ux, uz, step + 0.16]);
    }
    this.ends = [a, b, ux, uz];
    this.steps = tall
      ? []
      : [
          [a, -1, 0.5],
          [a, -1, 1.12],
          [b, 1, 0.52],
        ]
          .map(([p, s, e], i) => [
            p[0] + ux * s * e + [0.08, -0.1, -0.06][i] + (s < 0 ? -1 : 1) * uz * -0.0,
            p[1] + uz * s * e,
            0.27,
            0.23,
          ])
          .filter((p) => this.free(p[0], p[1], 0.1));
    for (const p of this.steps) {
      shapes.push([p[0], p[1], p[2], p[3], 3, 0, 0, 0]);
      quiets.push([p[0], p[1], p[2], p[3]]);
    }
  }

  /* everything above and below the water */
  build() {
    const { w, S, k, g } = this,
      q = this.where,
      few = w.phone ? 0.6 : 1,
      R = rng(31);
    this.made = true;
    w.sand.u.uPB.value.set(...this.PB);
    for (const c of [...g.children]) {
      g.remove(c);
      c.traverse((o) => {
        o.geometry?.dispose();
        o.dispose?.();
      });
    }
    this.fish.length = 0;
    const M = (this.mats ||= this.materials()),
      put = (m, o = {}) => {
        const e = mesh(m, o.mat, o);
        e.frustumCulled = false;
        g.add(e);
        return e;
      };
    // the bed
    {
      const { G, nx, nz, c } = this.F,
        [X0, Z0] = this.box,
        P = [],
        N = [],
        I = [],
        id = new Int32Array(nx * nz).fill(-1),
        s = 2,
        y = (x, z) => {
          const d = this.d(x, z),
            e = d > 8 ? 1 : d;
          return deep(e) + (e < -0.1 ? 0.05 * noise(x * 1.9, z * 1.9, 2) * smooth(-0.1, -0.5, e) : 0);
        };
      for (let j = 0; j < nz; j += s)
        for (let i = 0; i < nx; i += s) {
          if (G[j * nx + i] > 0.22) continue;
          const x = X0 + i * c,
            z = Z0 + j * c,
            e = 0.05,
            a = y(x + e, z) - y(x - e, z),
            b = y(x, z + e) - y(x, z - e),
            l = Math.hypot(a, 2 * e, b);
          id[j * nx + i] = P.length / 3;
          P.push(x, y(x, z), z);
          N.push(-a / l, (2 * e) / l, -b / l);
        }
      for (let j = 0; j + s < nz; j += s)
        for (let i = 0; i + s < nx; i += s) {
          const a = id[j * nx + i],
            b = id[j * nx + i + s],
            c_ = id[(j + s) * nx + i],
            d = id[(j + s) * nx + i + s];
          if (a < 0 || b < 0 || c_ < 0 || d < 0) continue;
          I.push(a, c_, b, b, c_, d);
        }
      put(geo(P, N, I), { mat: M.bed, cast: false });
    }
    {
      const [a, b, c, d] = this.box,
        m = put(at(new T.PlaneGeometry(c - a, d - b), (a + c) / 2, LEVEL, (b + d) / 2, 0), {
          mat: M.water,
          cast: false,
          receive: false,
        });
      m.geometry.dispose();
      m.geometry = geo(
        [a, LEVEL, b, c, LEVEL, b, a, LEVEL, d, c, LEVEL, d],
        [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
        [0, 2, 1, 1, 2, 3],
      );
      m.renderOrder = 3;
    }
    // stones: the big ones, and a broken line of small ones along the shore
    const st = [],
      stone = (x, z, a, h, b, y, seed, turn = seed) => {
        const m = at(
          rock(seed, a > 0.5 ? 5 : a > 0.3 ? 4 : a > 0.14 ? 2 : 1, a > 0.3 ? 0.42 : 0.34, 1),
          0,
          0,
          0,
          0,
          seed * 1.7,
          0,
          [a, h, b],
        );
        at(m, x, y, z, 0, turn, 0);
        st.push(m);
      };
    for (const [p, a, h, b, seed] of q.rocks) stone(p[0], p[1], a * k, h * k, b * k, h * k * 0.34, seed);
    const line = this.shore();
    let next = 0;
    for (let i = 0; i < line.length; i++) {
      const [x, z, s] = line[i];
      if (s < next) continue;
      const a = mix(0.1, 0.27, Math.pow(R(), 1.6)) * (0.75 + 0.25 * k);
      next = s + a * 1.7;
      const gap =
        noise(x * 0.7, z * 0.7, 40) > 0.46 ||
        Math.hypot(x - q.lamp[0], z - q.lamp[1]) < 0.45 ||
        this.lift(x, z) > 0.1;
      if (gap || Math.abs(x) > w.span * 0.5 + 0.4) continue;
      const [nx, nz] = this.slope(x, z),
        o = (R() - 0.35) * 0.1;
      stone(
        x + nx * o,
        z + nz * o,
        a,
        a * mix(0.55, 0.85, R()),
        a * mix(0.7, 0.95, R()),
        -0.05 + a * 0.1,
        40 + (i % 9),
        R() * 6,
      );
      if (R() < 0.3) {
        const e = a * 0.5;
        stone(x + nx * (a + 0.06), z + nz * (a + 0.06), e, e * 0.7, e * 0.8, 0.0, 50 + (i % 5), R() * 6);
      }
    }
    {
      const p = this.arm ? this.rim(-28, -1.0) : this.rim(-30, -1.2);
      this.isle = [p[0], p[1]];
      stone(p[0], p[1], 0.4 * k, 0.34 * k, 0.34 * k, deep(this.d(...p)) * 0.42, 14);
      stone(p[0] + 0.42 * k, p[1] + 0.22 * k, 0.2 * k, 0.22 * k, 0.18 * k, -0.16, 4);
      for (let i = 0; i < 26 * few; i++) {
        const a = R() * TAU,
          f = R() * 1.2,
          [x, z] = [this.mid[0] + Math.cos(a) * f * 2, this.mid[1] + Math.sin(a) * f * 1.4],
          d = this.d(x, z),
          e = mix(0.06, 0.16, R());
        if (d < -0.4) stone(x, z, e, e * 0.6, e * 0.8, deep(d) + e * 0.2, 60 + (i % 7), R() * 6);
      }
    }
    if (this.steps.length)
      put(join(this.steps.map((p) => at(slab(p[2] * 2, p[3] * 2, 0.1, p[0] * 7), p[0], 0, p[1]))), {
        mat: S.slate,
      });
    st.push(this.bowl(q.lamp[0], q.lamp[1], 0.95 * k));
    st.push(this.anvil(q.spout, k));
    put(join(st), { mat: S.granite });
    {
      const m = put(
        at(new T.CircleGeometry(0.318 * 0.95 * k, 40), q.lamp[0], 0.345 * 0.95 * k, q.lamp[1], -Math.PI / 2),
        { mat: M.still, cast: false },
      );
      m.renderOrder = 1;
    }
    // boards and their posts
    {
      const L = [];
      this.planks.forEach(([x, z, ux, uz, len], i) => {
        for (const s of [-1, 1]) {
          const l = len + (R() - 0.5) * 0.12,
            o = s * 0.152;
          L.push(
            at(
              box(0.285, 0.055, l, 0.012),
              x - uz * o,
              0.15 + (R() - 0.5) * 0.012,
              z + ux * o,
              0,
              Math.atan2(ux, uz) + (R() - 0.5) * 0.012,
              0,
            ),
          );
        }
        for (const e of [-1, 1]) {
          const X = x + ux * e * (len / 2 - 0.12),
            Z = z + uz * e * (len / 2 - 0.12);
          L.push(at(box(0.78, 0.06, 0.075, 0.01), X, 0.095, Z, 0, Math.atan2(ux, uz), 0));
          for (const s of [-1, 1])
            L.push(at(can(0.042, 0.046, 0.95, 9), X - uz * s * 0.33, -0.26, Z + ux * s * 0.33));
        }
      });
      put(join(L), { mat: M.boards });
    }
    this.plant(q, k, few, R, M, put);
    this.spout(q.spout, k, M, put);
    // the fish
    {
      const n = (this.n = w.phone ? 7 : 11),
        m = (this.shoal = new T.InstancedMesh((this.koi ||= koi()), M.koi, n)),
        a = (this.aF = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4));
      a.setUsage(T.DynamicDrawUsage);
      m.geometry = m.geometry.clone();
      m.geometry.setAttribute('aF', a);
      m.customDepthMaterial = M.koiShade;
      m.castShadow = true;
      m.receiveShadow = true;
      m.frustumCulled = false;
      m.renderOrder = 1;
      g.add(m);
      const [mx, mz] = this.mid,
        kinds = [2, 0, 1, 0, 4, 3, 5, 0, 1, 4, 2.0];
      for (let i = 0; i < n; i++) {
        let x,
          z,
          j = 0;
        do {
          const a = R() * TAU,
            f = Math.sqrt(R()) * 1.7 * k;
          x = mx + Math.cos(a) * f + (this.arm && i > 6 ? 3 + (i - 6) * 1.1 : 0);
          z = mz + Math.sin(a) * f * 0.8;
        } while (this.d(x, z) > -0.5 && j++ < 60);
        if (i === 0) [x, z] = [mx + 0.55 * k, mz + 0.15 * k];
        this.fish.push({
          i,
          x,
          z,
          y: -0.3 - 0.16 * R(),
          a: R() * TAU,
          v: 0.2,
          ph: R() * 9,
          w: 0,
          turn: 0,
          slow: mix(0.14, 0.3, R()),
          low: i === 0 ? -0.19 : mix(-0.22, -0.42, R()),
          s: (i === 0 ? 0.98 : mix(0.66, 1.02, R())) * mix(0.9, 1.05, clamp(k)),
          kind: (i === 10 ? 5 : kinds[i]) + 0.02 + 0.96 * R(),
          quick: i === 0 ? 1.5 : mix(0.75, 1.1, R()),
          fear: 0,
          fx: 0,
          fz: 0,
          heard: 0,
          kiss: false,
        });
      }
    }
    this.fly ||= this.flies();
    g.add(this.fly.g);
    this.fly.home = [...q.iris];
    g.position.y = 0;
    this.splash ||= new Sparks(w, 260, { glow: false, gravity: -9, drag: 0.5, soft: 0.4, shape: 'a*=.8;' });
    this.splash.mesh.frustumCulled = false;
    g.add(this.splash.mesh);
  }
  // walk once round the shore
  shore() {
    let [x, z] = this.rim(180, 0);
    const P = [],
      x0 = x,
      z0 = z;
    let s = 0;
    for (let i = 0; i < 2400; i++) {
      P.push([x, z, s]);
      let [a, b] = this.slope(x, z);
      if (!a && !b) break;
      x += -b * 0.05;
      z += a * 0.05;
      const d = this.d(x, z);
      if (d > 8) break;
      [a, b] = this.slope(x, z);
      x -= a * d;
      z -= b * d;
      s += 0.05;
      if (i > 40 && Math.hypot(x - x0, z - z0) < 0.06) break;
    }
    if (P.length < 2400 && Math.hypot(x - x0, z - z0) > 0.2) {
      let e = 0;
      [x, z] = [x0, z0];
      for (let i = 0; i < 1600; i++) {
        let [a, b] = this.slope(x, z);
        if (!a && !b) break;
        x += b * 0.05;
        z -= a * 0.05;
        const d = this.d(x, z);
        if (d > 8) break;
        [a, b] = this.slope(x, z);
        x -= a * d;
        z -= b * d;
        e += 0.05;
        P.push([x, z, s + 2 + e]);
      }
    }
    return P;
  }

  materials() {
    const { w, u } = this,
      bedTile = w.look.tile({
        size: w.phone ? 512 : 1024,
        bump: 1.2,
        dark: 1.1,
        height:
          'h=.002*tf(p,5.);grains(p,11.,.62,.62,.42,h,id);grains(p+.31,19.,.75,.62,.4,h,id);grains(p+.63,38.,.9,.6,.4,h,id);',
        colour:
          'vec3 g1=mix(vec3(.30,.27,.22),vec3(.55,.50,.42),id.x);g1=mix(g1,vec3(.20,.22,.24),step(.72,id.y));g1=mix(g1,vec3(.50,.33,.22),step(.90,id.z));c=mix(vec3(.26,.22,.15),g1,step(.0035,h));c*=.85+.3*tn(p*160.,160.);rough=.6;',
      });
    const season = 'uniform float uSeas,uLeaf;',
      on = { ...u },
      grow = 'transformed*=smoothstep(vK-.02,vK+.10,uLeaf*1.12);',
      autumn = (a, b) =>
        `diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(${a}),vec3(${b}),fract(vK*7.3))*(.6+.5*vL.y),smoothstep(1.75,2.4,uSeas+(vK-.5)*.4));`;
    const water = new T.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader:
        'varying vec3 vW;void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `${GLSL.NOISE}varying vec3 vW;uniform sampler2D uPT;uniform vec4 uPB;uniform vec3 uSunH,uSunC,uHor,uZen;uniform float uSnow,uLeaf,uSeas;${WAVE}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
float cr(vec2 p){vec2 i=floor(p),f=fract(p);float a=8.,b=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),q=g+h23(i+g).xy-f;float d=dot(q,q);if(d<a){b=a;a=d;}else b=min(b,d);}return sqrt(b)-sqrt(a);}
void main(){vec2 p=vW.xz,q=(p-uPB.xy)*uPB.zw;vec4 t=texture2D(uPT,q);float d=t.r-.5,dp=t.g*2.;if(d>.012)discard;vec3 wv=wave(p);vec2 e=vec2(.035,0.),m=p*2.1+vec2(uT*.22,uT*.13),m2=p*4.7-vec2(uT*.2,-uT*.27);float n0=vn(m)+.4*vn(m2);vec2 g=wv.yz+(1.-uIce)*vec2(vn(m+e)+.4*vn(m2+e*2.)-n0,vn(m+e.yx)+.4*vn(m2+e.yx*2.)-n0)/e.x*.020;
vec3 n=normalize(vec3(-g.x,1.,-g.y)),v=normalize(cameraPosition-vW),R=reflect(-v,n);R.y=abs(R.y);float f=.035+.965*pow(1.-max(dot(n,v),0.),5.);
// the sky in it, and the tree that stands over it
vec3 sky=mix(uHor,uZen,pow(clamp(R.y,0.,1.),.6));vec2 o=p*.75+R.xz/max(R.y,.25)*3.2;float lv=smoothstep(.42,.60,vn(o*1.1)*.55+vn(o*3.7+uT*.05)*.30+vn(o*9.)*.15)*mix(.25,1.,uLeaf);sky=mix(sky*1.25,vec3(.05,.085,.03)*(.6+uSunC*.12),lv*.85);
float sp=pow(max(dot(R,uSunH),0.),420.)*7.+pow(max(dot(R,uSunH),0.),40.)*.16;vec3 c=sky*(f+.035+length(wv.yz)*.12)+uSunC*sp*(1.-lv*.7);
float a=.10+.34*smoothstep(.0,1.3,dp);vec3 body=mix(vec3(.030,.052,.036),vec3(.012,.040,.036),smoothstep(0.,1.2,dp));c+=body*a;a+=f;
// a bright line where it climbs the shore
c+=sky*.16*smoothstep(.03,.0,abs(d+.012));
// ice, with snow blown over it
if(uIce>.001){float k=smoothstep(.02,.10,min(cr(p*1.3+vn(p*3.)*.3),cr(p*3.1+4.)+.05)),s=0.,am=.5;vec2 sp_=p*.9+vn(p*2.3)*.5;for(int i=0;i<5;i++){s+=am*vn(sp_);sp_=mat2(1.6,1.2,-1.2,1.6)*sp_+3.7;am*=.5;}s=smoothstep(.50,.60,s+uSnow*.40-.16+smoothstep(-.45,.0,d)*.12);vec3 ic=mix(vec3(.62,.74,.80),vec3(.20,.31,.36),.55*smoothstep(0.,1.2,dp))*(.75+.5*(1.-k))*(uSunC*.10+uHor*.35);ic=mix(ic,vec3(.80,.86,.94)*(uSunC*.17+uHor*.30),s);float ia=mix(.62,.985,s);c=mix(c,ic*ia+uSunC*pow(max(dot(reflect(-v,vec3(0.,1.,0.)),uSunH),0.),30.)*.2,uIce);a=mix(a,ia,uIce);}
gl_FragColor=vec4(c,clamp(a,0.,1.));}`,
    });
    const noiseF =
      'float fh(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.5);}float fn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(fh(i),fh(i+vec3(1,0,0)),f.x),mix(fh(i+vec3(0,1,0)),fh(i+vec3(1,1,0)),f.x),f.y),mix(mix(fh(i+vec3(0,0,1)),fh(i+vec3(1,0,1)),f.x),mix(fh(i+vec3(0,1,1)),fh(i+vec3(1)),f.x),f.y),f.z);}';
    const fish = painted({
      key: 'koi',
      uniforms: u,
      vhead: SWIM.head,
      vert: SWIM.vert,
      head: `varying vec4 vF;varying float vFin;uniform float uT,uIce;${UNDER}${noiseF}`,
      frag: `{vec3 o=vO;float kd=floor(vF.w),sd=fract(vF.w)*40.,a1=fn(vec3(o.x*9.,o.z*6.5,sd))*.7+fn(vec3(o.x*24.,o.z*18.,sd+4.))*.3,a2=fn(vec3(o.x*11.+7.,o.z*9.,sd+9.))*.72+fn(vec3(o.x*30.,o.z*26.,sd))*.28,up=smoothstep(-.035,.02,o.y);
vec3 wh=vec3(.93,.89,.82),red=vec3(.90,.115,.014),bk=vec3(.018,.02,.028),gold=vec3(1.,.50,.035),c=wh;float A=smoothstep(.47,.52,a1)*up*smoothstep(-.36,-.30,o.z),K=smoothstep(.55,.59,a2)*up;
if(kd<.5)c=mix(wh,red,max(A,smoothstep(.05,.03,length(vec2(o.x,o.z-.40)))*step(.5,fract(sd))));else if(kd<1.5){c=mix(bk,red,A);c=mix(c,wh,smoothstep(.56,.60,a2)*up);}else if(kd<2.5)c=mix(gold,vec3(1.,.70,.16),smoothstep(.3,.8,a1)*.7);else if(kd<3.5){c=mix(vec3(.20,.30,.42),vec3(.42,.52,.62),smoothstep(.25,.75,a1));c=mix(vec3(.88,.30,.05),c,smoothstep(-.01,.045,o.y));}else if(kd<4.5){c=mix(wh,red,A);c=mix(c,bk,smoothstep(.62,.65,a2)*up);}else c=vec3(.95,.93,.88);
float body=1.-step(.25,vFin);vec2 sc=vec2(o.x*62.,o.z*46.);sc.x+=.5*mod(floor(sc.y),2.);float net_=smoothstep(.30,.52,length(fract(sc)-vec2(.5,.35)));c*=1.-.15*net_*body*smoothstep(.36,.28,o.z)*smoothstep(-.34,-.26,o.z)*(kd>2.5&&kd<3.5?1.8:1.);
if(vFin>.9){vec3 f=mix(c,wh,.45);if(kd>1.5&&kd<2.5)f=mix(gold,wh,.25);float ray=.75+.25*sin((o.x*sign(o.x)*2.+o.z*3.)*70.);c=f*ray;diffuseColor.a=.62;}else if(vFin>.4)c=vec3(.01);if(kd>1.5&&kd<2.5&&body>.5)glowC+=gold*.10;diffuseColor.rgb=sunk(c,vWp);}`,
    });
    fish.transparent = true;
    fish.side = T.DoubleSide;
    const shade = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
    shade.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec3 color;' + SWIM.head)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + SWIM.vert);
    };
    shade.customProgramCacheKey = () => 'koishade';
    return {
      water,
      koi: fish,
      koiShade: shade,
      boards: stuff(
        w.look.tile({
          size: 512,
          bump: 1,
          height:
            'float g=tf(vec2(p.x,p.y*.0)+vec2(tf(p,2.)*.05,0.),40.);h=.0022*g+.0012*tf(vec2(p.x,p.y*.03),128.);id=vec3(g,tf(vec2(p.x,p.y*.02),90.),tf(p,3.));',
          colour:
            'c=mix(vec3(.27,.25,.225),vec3(.55,.52,.47),smoothstep(.25,.75,id.x));c*=.75+.45*id.y;rough=.8;',
        }),
        {
          map: 'tri',
          scale: 0.5,
          vary: 0.35,
          head: 'uniform float uSnow;',
          uniforms: { uSnow: u.uSnow },
          extra:
            'c*=mix(.45,1.,smoothstep(-.12,.02,W.y));c=mix(c,vec3(.10,.14,.03),.35*smoothstep(.55,.75,wn(W*2.1))*(1.-smoothstep(.9,.99,G.y)));{float s=smoothstep(.10,.40,uSnow*1.1+(wn(W*5.)-.5)*.25)*smoothstep(.4,.8,G.y);c=mix(c,vec3(.80,.86,.94),s);}',
          key: 'boards',
        },
      ),
      bed: stuff(bedTile, {
        map: 'flat',
        scale: 0.34,
        vary: 0.25,
        uniforms: u,
        vhead: WAVE,
        vert: `{vec3 OFF=vec3(0.);${bent('transformed', '1.5')}transformed+=OFF;}`,
        head: `uniform float uT,uIce;${UNDER}`,
        extra: `c=mix(c,vec3(.12,.13,.055)*(.6+.8*wn(W*9.)),.55*smoothstep(.45,.70,wn(W*1.3+4.)*.7+wn(W*4.)*.3));c*=mix(.40,1.,smoothstep(.30,.75,G.y));c=sunk(c*1.25,W);rough=.75;`,
        key: 'bed',
      }),
      blade: thinStuff(w.wind, {
        rough: 0.5,
        sway: 0.13,
        vary: 0.22,
        back: 1.3,
        uniforms: on,
        vhead: 'uniform float uLeaf;',
        vert: grow,
        head: season,
        cut: `diffuseColor.rgb=mix(vec3(.045,.13,.05),vec3(.20,.37,.09),vL.y)*(.75+.5*abs(vL.x-.5)*2.);${autumn('.62,.42,.10', '.44,.25,.09')}`,
        key: 'irisleaf',
      }),
      iris: thinStuff(w.wind, {
        rough: 0.55,
        sway: 0,
        vary: 0.1,
        back: 1.2,
        uniforms: on,
        vhead: 'uniform float uSeas;',
        vert: 'transformed.x+=.03*sin(uWind*1.1+o.x*.31+o.z*.17)*(1.+position.y);transformed*=smoothstep(.40+vK*.1,.60+vK*.1,uSeas)*(1.-smoothstep(1.15+vK*.2,1.45+vK*.2,uSeas));',
        cut: `if(vL.y<-.5)diffuseColor.rgb=vec3(.13,.26,.06);else{float up=step(1.5,vL.y),b=vL.y-2.*up,x=abs(vL.x-.5)*2.,k=fract(vK*5.7),pale=step(.84,fract(vK*9.1));vec3 v=mix(vec3(.17,.055,.60),vec3(.42,.09,.66),k);v=mix(v,vec3(.90,.88,.97),pale);v*=1.-(.42-.3*pale)*smoothstep(.55,.95,abs(sin((vL.x-.5)*(26.-b*8.))))*(1.-b*.6);v=mix(v,v*1.5+.05,smoothstep(.75,1.,x)*.5+up*.15);v=mix(v,vec3(1.,.96,.80),(1.-up)*smoothstep(.55,.25,x)*smoothstep(.55,.20,b)*.8);v=mix(v,vec3(1.,.66,.03),(1.-up)*smoothstep(.36,.12,x)*smoothstep(.46,.10,b));diffuseColor.rgb=v;}`,
        key: 'iris',
      }),
      pad: thinStuff(w.wind, {
        rough: 0.36,
        sway: 0,
        vary: 0.18,
        back: 0.5,
        coat: 0.35,
        uniforms: on,
        vhead: 'uniform float uLeaf;' + WAVE,
        vert: `${grow}\n#ifdef USE_INSTANCING\n{vec3 h=wave(o.xz);vec3 l=mat3(instanceMatrix)*transformed;transformed.y+=(h.x*1.6+dot(l.xz,h.yz)*.8)/length(instanceMatrix[1].xyz);}\n#endif\n`,
        head: season,
        cut: `{float a=vL.x*6.2832,ve=smoothstep(.55,.0,abs(fract(vL.x*13.)-.5)*2.*(.35+vL.y))*step(.05,vL.y);vec3 g=mix(vec3(.050,.155,.040),vec3(.155,.30,.050),fract(vK*3.3));g=mix(g,g*1.6,ve*.35);g=mix(g,vec3(.34,.12,.035),smoothstep(.90,1.,vL.y)*.7);g=mix(g,vec3(.42,.30,.05),step(.86,fract(vK*5.1))*.7*smoothstep(.2,.9,ln2(vL*vec2(9.,3.)+vK*9.)));diffuseColor.rgb=g;}${autumn('.55,.30,.05', '.33,.14,.05')}`,
        key: 'pad',
      }),
      lily: thinStuff(w.wind, {
        rough: 0.5,
        sway: 0,
        vary: 0.04,
        back: 1.2,
        uniforms: on,
        vhead: 'uniform float uSeas;' + WAVE,
        vert: 'transformed*=smoothstep(.45+vK*.15,.70+vK*.15,uSeas)*(1.-smoothstep(1.7,2.,uSeas+vK*.2));\n#ifdef USE_INSTANCING\ntransformed.y+=wave(o.xz).x*1.6/length(instanceMatrix[1].xyz);\n#endif\n',
        cut: 'if(vL.y>2.5)diffuseColor.rgb=vec3(1.,.58,.03);else{vec3 p=mix(vec3(.97,.36,.52),vec3(.98,.78,.84),step(.45,fract(vK*4.1)));diffuseColor.rgb=mix(p,vec3(.99,.95,.93),smoothstep(.95,.15,vL.y));}',
        key: 'lily',
      }),
      fern: thinStuff(w.wind, {
        rough: 0.7,
        sway: 0.05,
        vary: 0.25,
        back: 1.3,
        uniforms: on,
        vhead: 'uniform float uLeaf;',
        vert: 'transformed*=mix(.55,1.,uLeaf);',
        head: season,
        cut: `diffuseColor.rgb=mix(vec3(.075,.17,.028),vec3(.24,.38,.065),vL.y)*(.55+1.0*(.6-vL.x*.5));${autumn('.55,.33,.08', '.36,.20,.06')}`,
        key: 'fern',
      }),
      sprig: thinStuff(w.wind, {
        rough: 0.6,
        sway: 0,
        vary: 0.4,
        back: 0.9,
        uniforms: on,
        head: season,
        cut: `diffuseColor.rgb=mix(vec3(.055,.145,.030),vec3(.19,.32,.055),vL.y*.6+.4*fract(vK*7.));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.40,.05,.02),vec3(.60,.17,.03),fract(vK*7.3)),.8*smoothstep(1.9,2.5,uSeas+(vK-.5)*.5)*smoothstep(3.7,3.2,uSeas));`,
        key: 'sprig',
      }),
      azalea: thinStuff(w.wind, {
        rough: 0.6,
        sway: 0,
        vary: 0.08,
        back: 1.1,
        uniforms: on,
        vhead: 'uniform float uSeas;',
        vert: 'transformed*=smoothstep(.30+vK*.2,.50+vK*.2,uSeas)*(1.-smoothstep(1.0+vK*.3,1.25+vK*.3,uSeas));',
        cut: 'diffuseColor.rgb=mix(vec3(.62,.012,.13),mix(vec3(.95,.10,.32),vec3(.99,.42,.58),step(.6,fract(vK*3.7))),smoothstep(.05,.7,vL.y));',
        key: 'azalea',
      }),
      still: new T.MeshPhysicalMaterial({
        color: '#0b1512',
        roughness: 0.04,
        clearcoat: 1,
        clearcoatRoughness: 0.03,
      }),
      stream: new T.MeshPhysicalMaterial({
        color: '#dff0f2',
        roughness: 0.06,
        transparent: true,
        opacity: 0.55,
        clearcoat: 1,
      }),
      wing: new T.MeshPhysicalMaterial({
        color: '#e8f2f0',
        roughness: 0.15,
        transparent: true,
        opacity: 0.38,
        side: T.DoubleSide,
        depthWrite: false,
        iridescence: 1,
      }),
    };
  }

  plant(q, k, few, R, M, put) {
    const { w, g } = this,
      many = (geom, mat, list, o) => {
        if (!list.length) return;
        const m = new Many(geom, mat, list.length, o);
        for (const a of list) m.put(...a);
        m.done();
        g.add(m.mesh);
      },
      blades = [],
      irises = [],
      pads = [],
      lilies = [],
      ferns = [],
      sprigs = [],
      blooms = [];
    for (const [i, p] of q.iris.entries()) {
      const [nx, nz] = this.slope(...p),
        n = Math.round((w.phone ? 34 : 64) * (0.8 + 0.4 * R()));
      for (let j = 0; j < n; j++) {
        const a = (R() + R() - 1) * 0.5 * k,
          b = (R() + R() - 1) * 0.22 * k,
          x = p[0] - nz * a + nx * b,
          z = p[1] + nx * a + nz * b,
          h = mix(0.55, 1.12, R()) * mix(0.8, 1, k),
          t = R() * TAU;
        if (!this.free(x, z, 0.25) || this.lift(x, z) > 0.1) continue;
        blades.push([x, Math.min(0, deep(this.d(x, z))), z, (R() - 0.25) * 0.85, t, 0, h * 0.62, h, h]);
      }
      const f = Math.max(2, Math.round((w.phone ? 5 : 8) * (0.7 + 0.6 * R())));
      for (let j = 0; j < f; j++) {
        const a = (R() + R() - 1) * 0.42 * k + (j - f / 2) * 0.07,
          b = (R() - 0.5) * 0.24 * k,
          x = p[0] - nz * a + nx * b,
          z = p[1] + nx * a + nz * b;
        if (!this.free(x, z, 0.35) || this.lift(x, z) > 0.1) continue;
        irises.push([
          x,
          mix(0.5, 0.92, R()),
          z,
          0.26 + (R() - 0.5) * 0.4,
          R() * TAU,
          (R() - 0.5) * 0.3,
          mix(0.5, 0.76, R()) * mix(0.9, 1, k),
        ]);
      }
    }
    const clear = (x, z, e) => pads.every((b) => Math.hypot(b[0] - x, b[2] - z) > (b[6] + e) * 0.93);
    for (const [p, rad] of q.pads)
      for (let i = 0; i < (w.phone ? 20 : 60); i++) {
        const a = R() * TAU,
          f = Math.sqrt(R()) * rad * k,
          x = p[0] + Math.cos(a) * f * 1.25,
          z = p[1] + Math.sin(a) * f,
          e = mix(0.11, 0.27, Math.pow(R(), 0.8)) * mix(0.85, 1, k);
        if (
          this.d(x, z) > -e - 0.1 ||
          !clear(x, z, e) ||
          this.lift(x, z) > 0.1 ||
          Math.hypot(x - q.heron[0], z - q.heron[1]) < 0.55 + e ||
          Math.hypot(x - this.isle[0], z - this.isle[1]) < 0.5 * k + e
        )
          continue;
        pads.push([
          x,
          LEVEL + 0.012 + R() * 0.012,
          z,
          (R() - 0.5) * 0.05,
          R() * TAU,
          (R() - 0.5) * 0.05,
          e,
          e,
          e,
        ]);
        if (e > 0.19 && R() < 0.36 && lilies.length < 8)
          lilies.push([
            x + e * 0.8,
            LEVEL + 0.02,
            z + e * 0.4,
            (R() - 0.5) * 0.3,
            R() * TAU,
            (R() - 0.5) * 0.3,
            mix(0.8, 1.15, R()),
          ]);
      }
    this.pads = pads;
    for (const p of q.fern) {
      if (!this.free(p[0], p[1], 0.45)) continue;
      const n = Math.round((w.phone ? 9 : 13) + R() * 4),
        s = mix(0.55, 0.85, R()) * k;
      for (let i = 0; i < n; i++)
        ferns.push([
          p[0],
          0.02 + this.w.moss(p[0], p[1]) * 0.6,
          p[1],
          -mix(-0.1, 0.75, R()),
          (i / n) * TAU + (R() - 0.5) * 0.5,
          0,
          s * mix(0.7, 1.1, R()),
        ]);
    }
    const domes = [];
    for (const [p, rad] of q.azalea) {
      const e = rad * k;
      if (!this.free(p[0], p[1], e * 0.8)) continue;
      const sd = p[0] * 3.1,
        sh = (x, y, z) =>
          1 + 0.13 * noise(x * 1.7 + sd, y * 1.7, z * 1.7) + 0.05 * noise(x * 5 + sd, y * 5, z * 5),
        b = ball(1, 36, 20),
        P = b.attributes.position;
      for (let i = 0; i < P.count; i++) {
        const x = P.getX(i),
          y = P.getY(i),
          z = P.getZ(i),
          f = sh(x, y, z) * e * 0.97;
        P.setXYZ(i, p[0] + x * f, Math.max(-0.02, y * f * 0.8 + e * 0.1), p[1] + z * f * 0.94);
      }
      b.computeVertexNormals();
      domes.push(b);
      const N = Math.round(1500 * e * e * 4 * few * 0.55),
        B = Math.round(N * 0.3);
      for (let i = 0; i < N + B; i++) {
        const c = mix(-0.05, 1, R()),
          a = R() * TAU,
          h = Math.sqrt(Math.max(0, 1 - c * c)),
          x = Math.cos(a) * h,
          z = Math.sin(a) * h,
          f = sh(x, c, z) * e * (0.985 + 0.05 * R()),
          at3 = [p[0] + x * f, c * f * 0.8 + e * 0.1, p[1] + z * f * 0.94];
        if (i < N)
          sprigs.push([
            ...at3,
            (Math.acos(clamp(c, -1, 1)) * z) / (h || 1) + (R() - 0.5) * 1.1,
            R() * TAU,
            (-Math.acos(clamp(c, -1, 1)) * x) / (h || 1) + (R() - 0.5) * 1.1,
            mix(0.1, 0.16, R()),
          ]);
        else if (noise(x * 2.3 + sd, c * 2.3, z * 2.3) > -0.15)
          blooms.push([
            at3[0] + x * 0.03,
            at3[1] + 0.03,
            at3[2] + z * 0.03,
            (Math.acos(clamp(c, -1, 1)) * z) / (h || 1),
            R() * TAU,
            (-Math.acos(clamp(c, -1, 1)) * x) / (h || 1),
            mix(0.095, 0.15, R()),
          ]);
      }
    }
    if (domes.length) put(join(domes), { mat: this.S.bush });
    this.leaf1 ||= geo(
      [0, 0, 0, -0.42, 0.12, 0.5, 0, 0.02, 1, 0.42, 0.12, 0.5],
      null,
      [0, 1, 2, 0, 2, 3],
      [0.5, 0, 0, 0.5, 0.5, 1, 1, 0.5],
    );
    many(blade(0.055, 0.42, 4), M.blade, blades);
    many(iris(), M.iris, irises);
    many(pad(), M.pad, pads);
    many(lily(), M.lily, lilies);
    many(frond(), M.fern, ferns);
    many(this.leaf1.clone(), M.sprig, sprigs, { shadow: false });
    many(flower(), M.azalea, blooms, { shadow: false });
    this.tips = irises.map((a) => [a[0], a[1] + 0.1, a[2]]);
  }

  // a bowl cut in a boulder, for washing your hands, and the ladle left lying across it
  bowl(x, z, s) {
    const g = new T.LatheGeometry(
        [
          [0, -0.06],
          [0.44, -0.06],
          [0.53, 0.06],
          [0.545, 0.18],
          [0.51, 0.31],
          [0.445, 0.385],
          [0.375, 0.405],
          [0.335, 0.39],
          [0.315, 0.345],
          [0.3, 0.24],
          [0.22, 0.2],
          [0, 0.19],
        ].map((p) => new T.Vector2(Math.max(p[0], 1e-4), p[1])),
        56,
      ),
      P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const a = P.getX(i),
        y = P.getY(i),
        b = P.getZ(i),
        l = Math.hypot(a, b),
        k = l > 0.4 ? 1 + 0.16 * noise(a * 1.9, y * 2.2, b * 1.9) + 0.03 * noise(a * 9, y * 9, b * 9) : 1;
      P.setXYZ(i, a * k, y + (l > 0.3 ? 0.02 * noise(a * 4, 1, b * 4) : 0), b * k);
    }
    g.computeVertexNormals();
    return at(g, x, 0, z, 0, 0, 0, s);
  }
  ladle(x, z, s) {
    const c = '#c9b679',
      L = [
        paint(at(can(0.011, 0.013, 1.12, 9), 0, 0, 0, 0, 0, Math.PI / 2 - 0.02), c, 0.5),
        paint(at(can(0.088, 0.08, 0.13, 18, true), 0.6, 0.015, 0), '#b8a15e', 0.5),
        paint(at(can(0.082, 0.074, 0.13, 18, true), 0.6, 0.015, 0, Math.PI), '#8f7a40', 0.6),
        paint(at(can(0.078, 0.078, 0.01, 18), 0.6, -0.035, 0), '#7d6a36', 0.6),
        paint(at(ring(0.086, 0.008, 20, 6), 0.6, 0.078, 0, Math.PI / 2), '#d8c88c', 0.5),
      ];
    return at(join(L), x - 0.16 * s, 0.455 * s, z + 0.02 * s, 0, 0.5, 0, s);
  }

  /* bamboo that fills, tips and knocks on its stone, all day long */
  spout(p, k, M, put) {
    const [nx, nz] = [-0.9, -0.436],
      G = (this.sp = new T.Group()),
      S = this.S;
    G.position.set(p[0], 0, p[1]);
    G.rotation.y = Math.atan2(-nx, -nz);
    G.scale.setScalar(k);
    this.g.add(G);
    G.updateMatrix();
    this.dir = [-nx, -nz];
    const cane = (l, a, c, knots) => {
      const L = [paint(at(can(a, a, l, 16, true), 0, 0, 0, Math.PI / 2), c, 0.42)];
      for (const y of knots) {
        L.push(paint(at(ring(a * 1.01, a * 0.1, 18, 6), 0, 0, y), '#5d6428', 0.5));
        L.push(
          paint(at(can(a * 1.012, a * 1.012, 0.03, 16, true), 0, 0, y - 0.028, Math.PI / 2), '#c9c88a', 0.6),
        );
      }
      return L;
    };
    const add = (g, m) => {
        const o = mesh(g, m);
        o.frustumCulled = false;
        G.add(o);
        return o;
      },
      tilt = (L, y, z, rx) => L.map((g) => at(g, 0, y, z, rx)),
      post = (x, z, h) => [
        paint(at(can(0.036, 0.04, h + 0.1, 12), x, h / 2 - 0.05, z), '#8b8a3c', 0.5),
        paint(at(ring(0.038, 0.006, 14, 5), x, h * 0.55, z, Math.PI / 2), '#5d6428', 0.5),
        paint(at(can(0.037, 0.037, 0.012, 12), x, h + 0.004, z), '#d8cf9a', 0.7),
      ];
    {
      const fix = join([
        ...post(-0.13, 0, 0.66),
        ...post(0.13, 0, 0.66),
        paint(at(can(0.014, 0.014, 0.36, 8), 0, 0.56, 0, 0, 0, Math.PI / 2), '#6b5a2c', 0.7),
        ...post(0, -0.82, 1.02),
        ...tilt(cane(1.55, 0.042, '#93963f', [-0.45, 0.05, 0.5]), 1.02, -0.2, 0.1),
        ...[0.44, 0.56].map((y) =>
          paint(at(ring(0.052, 0.01, 12, 5), -0.13, y + 0.06, 0, Math.PI / 2), '#33261a', 0.9),
        ),
      ]).applyMatrix4(G.matrix);
      put(join([fix, this.ladle(...this.where.lamp, 0.95 * k)]), { mat: S.plain });
    }
    const tube = (this.tube = new T.Group());
    tube.position.set(0, 0.56, 0);
    G.add(tube);
    const inner = paint(at(can(0.06, 0.06, 0.3, 14, true), 0, 0, 0.46, Math.PI / 2), '#e6dcae', 0.7);
    {
      const i = inner.index?.array;
      if (i)
        for (let j = 0; j < i.length; j += 3) {
          const t = i[j];
          i[j] = i[j + 1];
          i[j + 1] = t;
        }
    }
    tube.add(
      mesh(
        join([
          ...cane(1.22, 0.07, '#a3a048', [-0.42, -0.02, 0.3]),
          inner,
          paint(at(can(0.068, 0.068, 0.01, 14), 0, 0, -0.605, Math.PI / 2), '#d9cf9c', 0.7),
        ]),
        S.plain,
      ),
    );
    this.stream = add(can(0.014, 0.01, 1, 8, true), M.stream);
    this.stream.castShadow = false;
    this.stream.renderOrder = 4;
    this.pose(0.42, 0);
  }
  anvil(p, k) {
    return at(
      boulderish(9, 0.2 * k, 0.17 * k, 0.17 * k, 0.06 * k),
      p[0] - 0.52 * 0.9 * k,
      0,
      p[1] - 0.52 * 0.436 * k,
    );
  }
  pose(a, t) {
    const s = this.tube;
    s.rotation.x = -a;
    const top = 0.935,
      z = 0.575,
      low = a > 0.05 ? 0.56 + Math.sin(a) * 0.5 : LEVEL / this.k,
      y = (top + low) / 2;
    this.stream.position.set(0, y, z);
    this.stream.scale.set(1 + 0.25 * Math.sin(t * 31), top - low, 1 + 0.25 * Math.sin(t * 27));
  }
  tip(dt) {
    const { w } = this,
      was = this.cycle,
      k = this.k;
    this.cycle += dt;
    const c = this.cycle,
      T0 = 7.6,
      a =
        c < T0
          ? 0.42 - 0.1 * smooth(T0 - 1.6, T0, c)
          : c < T0 + 0.55
            ? mix(0.32, -0.58, Math.pow((c - T0) / 0.55, 2))
            : c < T0 + 1.35
              ? -0.58 + 0.03 * Math.sin((c - T0 - 0.55) * 24) * Math.exp(-(c - T0 - 0.55) * 5)
              : c < T0 + 1.85
                ? mix(-0.58, 0.42, Math.pow((c - T0 - 1.35) / 0.5, 2))
                : 0.42 + 0.05 * Math.abs(Math.sin((c - T0 - 1.85) * 14)) * Math.exp(-(c - T0 - 1.85) * 6);
    this.pose(a, w.t);
    const [dx, dz] = this.dir,
      P = this.sp.position,
      at2 = (f) => [P.x + dx * f * k, P.z + dz * f * k];
    if (c > T0 + 0.4 && c < T0 + 1.25 && !w.still) {
      const [x, z] = at2(0.52 + 0.1 * Math.sin(c * 40));
      for (let i = 0; i < 4; i++)
        this.splash.add(
          x + (r() - 0.5) * 0.1,
          (0.3 - r() * 0.06) * k,
          z + (r() - 0.5) * 0.1,
          dx * (0.5 + r() * 0.4),
          -0.6 - r(),
          dz * (0.5 + r() * 0.4),
          0.26,
          0.012 + r() * 0.016,
          0.62,
          0.72,
          0.76,
        );
    }
    const hit = (t) => was < t && c >= t;
    if (hit(T0 + 0.62)) {
      const [x, z] = at2(0.8);
      this.drop(x, z, 0.03);
      w.sound?.pour?.();
    }
    if (hit(T0 + 1.0)) {
      const [x, z] = at2(0.86);
      this.drop(x, z, 0.018);
    }
    if (hit(T0 + 1.85)) {
      if (Math.abs(this.zc - w.zc) < 5) w.sound?.tok?.();
      this.cycle = 0;
    }
    if (a < 0.05 && r() < dt * 5) {
      const [x, z] = at2(0.575);
      this.drop(x, z, 0.006);
    }
  }

  /* two dragonflies: they hang in the air, dart, and like to look at your pointer */
  flies() {
    const g = new T.Group(),
      L = [
        paint(at(ball(0.034, 12, 9), 0, 0, 0.1), '#8a8a8a', 0.3),
        paint(at(ball(1, 12, 9), 0, 0.004, 0.035, 0, 0, 0, [0.032, 0.034, 0.052]), '#ffffff', 0.35),
        paint(
          pipe(
            [
              [0, 0, 0],
              [0, 0.012, -0.12],
              [0, 0.002, -0.3],
            ],
            (t) => 0.0165 - 0.004 * t + (t > 0.85 ? 0.004 : 0),
            7,
            10,
          ),
          '#ffffff',
          0.3,
        ),
      ];
    for (const s of [-1, 1]) L.push(paint(at(ball(0.021, 10, 8), s * 0.022, 0.01, 0.118), '#cccccc', 0.12));
    const body = new Many(join(L), this.S.plain, 2, { colours: true }),
      wing = new Many(
        sheet(3, 6, (a, b) => [
          b * 0.235,
          0,
          (a - 0.5) * 2 * (0.03 * Math.sin(Math.PI * Math.pow(b * 0.93 + 0.06, 0.7)) + 0.004) + 0.012 * b,
        ]),
        this.mats.wing,
        8,
        { receive: false },
      );
    wing.mesh.renderOrder = 5;
    body.tint(0, '#1f7fc4');
    body.tint(1, '#d13a1c');
    g.add(body.mesh, wing.mesh);
    return {
      g,
      body,
      wing,
      all: [0, 1].map((i) => ({
        x: 0,
        y: 0.9,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        wait: i * 1.3,
        tx: 0,
        ty: 1,
        tz: 0,
        a: 1,
        on: false,
        i,
      })),
    };
  }
  hover(dt) {
    const { w, tips } = this,
      on = this.u.uSeas.value > 0.4 && this.u.uSeas.value < 2.3;
    this.fly.g.visible = on && tips.length > 0;
    if (!this.fly.g.visible) return;
    for (const f of this.fly.all) {
      if (!f.on) {
        const p = tips[(f.i * 7 + 3) % tips.length];
        [f.x, f.y, f.z] = [p[0] + 0.1, p[1] + 0.22, p[2] - 0.1];
        f.tx = f.x;
        f.ty = f.y;
        f.tz = f.z;
        f.on = true;
        f.wait = 2 + f.i * 2;
      }
      f.wait -= dt;
      if (f.wait < 0) {
        const n = this.near;
        if (n && f.i === 0 && w.t - n.t < 2.5) {
          f.tx = n.x + (r() - 0.5) * 0.5;
          f.tz = n.z - 0.15 + (r() - 0.5) * 0.4;
          f.ty = 0.55 + r() * 0.3;
          f.wait = 0.7 + r() * 0.8;
        } else {
          const p = tips[(r() * tips.length) | 0];
          f.perch = r() < 0.5;
          f.tx = p[0] + (f.perch ? 0 : (r() - 0.5) * 1.2);
          f.tz = p[2] + (f.perch ? 0.02 : (r() - 0.5) * 0.8);
          f.ty = f.perch ? p[1] + 0.035 : p[1] + 0.25 + r() * 0.4;
          f.wait = 1.4 + r() * 3.4;
          if (r() < 0.22) {
            const [x, z] = [mix(p[0], this.mid[0], 0.4), mix(p[2], this.mid[1], 0.3)];
            if (this.d(x, z) < -0.3) this.drop(x, z, 0.008, 0.5);
          }
        }
      }
      const dx = f.tx - f.x,
        dy = f.ty - f.y,
        dz = f.tz - f.z,
        l = Math.hypot(dx, dy, dz),
        k = Math.min(1, dt * 7),
        s = Math.min(4.2, l * 5);
      f.vx += ((dx / (l || 1)) * s - f.vx) * k;
      f.vy += ((dy / (l || 1)) * s - f.vy) * k;
      f.vz += ((dz / (l || 1)) * s - f.vz) * k;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.z += f.vz * dt;
      if (Math.hypot(f.vx, f.vz) > 0.5) {
        const a = Math.atan2(f.vx, f.vz),
          e = Math.atan2(Math.sin(a - f.a), Math.cos(a - f.a));
        f.a += e * Math.min(1, dt * 9);
      }
      const sat = f.perch && l < 0.06;
      const y = f.y + (sat ? 0 : 0.015 * Math.sin(w.t * 3 + f.i)),
        S = 1.1,
        cs = Math.cos(f.a),
        sn = Math.sin(f.a);
      this.fly.body.put(f.x, y, f.z, sat ? -0.15 : 0.1, f.a, 0, S, S, S, f.i);
      for (let j = 0; j < 4; j++) {
        const s = j & 1 ? 1 : -1,
          h = j >> 1,
          e = sat || w.still ? 0.12 - 0.05 * h : Math.sin(w.t * 61 + h * 2.2 + f.i) * 0.62,
          o = (h ? -0.005 : 0.045) * S;
        this.fly.wing.put(
          f.x + sn * o,
          y + 0.028 * S,
          f.z + cs * o,
          0,
          f.a + (s < 0 ? Math.PI : 0) + s * (h ? 0.16 : -0.1),
          e,
          S,
          S,
          S * (h ? 1.25 : 1),
          f.i * 4 + j,
        );
      }
    }
    this.fly.body.done();
    this.fly.wing.done();
  }

  /* touching it */
  inside(x, z) {
    return !!this.F && this.d(x, z) < -0.03 && !(this.lift(x, z) > 0.1);
  }
  drop(x, z, power, delay = 0) {
    const v = this.drops[this.di++ % 8];
    v.set(x, z, this.w.t + delay, power);
  }
  tap(x, z, power = 0.058) {
    const { w } = this;
    if (this.u.uIce.value > 0.5) {
      w.sound?.tok?.();
      return;
    }
    this.drop(x, z, power);
    this.call = { x, z, t: w.t };
    w.sound?.plop();
    for (const f of this.fish) {
      f.heard = 0;
      f.kiss = false;
      f.fear = 0;
    }
    if (!w.still)
      for (let i = 0; i < 9; i++) {
        const a = r() * TAU;
        this.splash.add(
          x,
          0,
          z,
          Math.cos(a) * 0.5,
          1 + r() * 0.9,
          Math.sin(a) * 0.5,
          0.34,
          0.012 + r() * 0.014,
          0.75,
          0.85,
          0.88,
        );
      }
  }
  trail(x, z) {
    const l = this.last;
    if (l && Math.hypot(l[0] - x, l[1] - z) < 0.3) return;
    this.last = [x, z];
    this.drop(x, z, 0.014);
    if (this.call) {
      this.call.x = x;
      this.call.z = z;
      this.call.t = Math.max(this.call.t, this.w.t - 1.5);
    }
  }
  // somewhere clear in the open water, for people who press the button
  open() {
    const [mx, mz] = this.mid,
      k = this.k;
    let b = [mx, mz],
      m = -9;
    for (let x = -1.6; x <= 1.9; x += 0.1)
      for (let z = -1.6; z <= 1.6; z += 0.1) {
        const X = mx + x * k,
          Z = mz + z * k;
        let c = Math.min(
          -this.d(X, Z) - 0.1,
          Math.hypot(X - this.w.hx, Z - this.w.hz) - 0.7,
          Math.hypot(X - this.isle[0], Z - this.isle[1]) - 0.45 * k,
        );
        if (this.lift(X, Z) > 0.1 || this.lift(X, Z - 0.25) > 0.1) c = -1;
        for (const p of this.pads) c = Math.min(c, Math.hypot(X - p[0], Z - p[2]) - p[6]);
        c = Math.min(c, 0.5) - 0.06 * Math.hypot(x, z);
        if (c > m) {
          m = c;
          b = [X, Z];
        }
      }
    return b;
  }
  spray(x, z, n) {
    if (this.w.still) return;
    for (let i = 0; i < n; i++) {
      const a = r() * TAU,
        s = 0.4 + r() * 1.1;
      this.splash.add(
        x,
        0,
        z,
        Math.cos(a) * s,
        1.2 + r() * 1.6,
        Math.sin(a) * s,
        0.3 + r() * 0.25,
        0.012 + r() * 0.018,
        0.72,
        0.82,
        0.86,
      );
    }
  }
  // where a frog likes to sit
  seats() {
    const p = [this.isle, this.rim(this.tall ? 60 : 118, 0.3), this.rim(this.tall ? 214 : 152, 0.3)],
      m = (q) => [q[0], this.w.moss(...q) + 0.02, q[1]];
    return [[p[0][0], 0.26 * this.k, p[0][1]], m(p[1]), m(p[2])];
  }
  scare(x, z, R = 1.3) {
    this.call = null;
    for (const f of this.fish) {
      const a = f.x - x,
        b = f.z - z,
        l = Math.hypot(a, b);
      if (l < R) {
        f.fear = 1;
        f.fx = a / (l || 1);
        f.fz = b / (l || 1);
      }
    }
  }
  prey(p) {
    let b = null,
      m = 9;
    const g = this.fish[0];
    if (g && Math.hypot(g.x - p.x, g.z - p.z) < 3.2) return g;
    for (const f of this.fish) {
      const d = Math.hypot(f.x - p.x, f.z - p.z);
      if (d < m) {
        m = d;
        b = f;
      }
    }
    return b;
  }

  swim(dt) {
    const { w, aF, shoal } = this,
      ice = this.u.uIce.value,
      C = this.call,
      n = this.near && w.t - this.near.t < 3 ? this.near : null;
    if (C && w.t - C.t > 9) this.call = null;
    const M = (this.M ||= new T.Matrix4()),
      Q = (this.Q ||= new T.Quaternion()),
      P = (this.P ||= V()),
      Sc = (this.Sc ||= V()),
      Y = V(0, 1, 0);
    let rank = null;
    if (n && !C)
      rank = [...this.fish]
        .sort((a, b) => Math.hypot(a.x - n.x, a.z - n.z) - Math.hypot(b.x - n.x, b.z - n.z))
        .slice(0, 4);
    for (const f of this.fish) {
      const s = Math.sin(f.a),
        c = Math.cos(f.a);
      f.w += (r() - 0.5) * dt * 5;
      f.w *= Math.exp(-dt * 0.5);
      let wx = s + c * f.w * 0.8,
        wz = c - s * f.w * 0.8,
        want = f.slow * (1 - 0.75 * ice),
        turn = 1.5,
        y = f.low;
      const d = this.d(f.x + s * 0.45, f.z + c * 0.45),
        [gx, gz] = this.slope(f.x, f.z);
      for (const o of this.fish)
        if (o !== f) {
          const a = f.x - o.x,
            b = f.z - o.z,
            l = Math.hypot(a, b);
          if (l < 0.55 && l > 0.001) {
            const q = (1 - l / 0.55) * 1.1;
            wx += (a / l) * q;
            wz += (b / l) * q;
          }
        }
      if (C) {
        const a = C.x - f.x,
          b = C.z - f.z,
          l = Math.hypot(a, b),
          age = w.t - C.t;
        if (!f.heard && age > l / SPEED + 0.05) f.heard = w.t;
        if (f.heard && l < (this.arm ? 5.5 : 6)) {
          const R = f.i ? 0.3 + 0.05 * (f.i % 4) : 0.0;
          if (l > R + 0.22) {
            wx = (a / l) * 2.4 + wx * 0.3;
            wz = (b / l) * 2.4 + wz * 0.3;
            want = Math.min(1.9 * f.quick, 0.35 + (l - R) * 1.5);
            turn = 4.2;
          } else {
            if (f.i) {
              wx += (-b / l) * 1.8;
              wz += (a / l) * 1.8;
            }
            want = f.i ? 0.3 : 0.05;
            turn = 2.6;
            if (!f.kiss && f.i < 3) {
              f.kiss = true;
              this.drop(f.x + s * 0.3, f.z + c * 0.3, f.i ? 0.006 : 0.013, f.i * 0.3);
              if (!f.i) w.sound?.plop();
            }
          }
          y = -0.13 - 0.05 * (f.i % 3);
        }
      } else if (rank?.includes(f)) {
        const a = n.x - f.x,
          b = n.z - f.z,
          l = Math.hypot(a, b);
        if (l < 3.4) {
          if (l > 0.5) {
            wx += (a / l) * 1.3;
            wz += (b / l) * 1.3;
            want = 0.55;
            turn = 2.2;
          } else {
            wx += -b * 1.2;
            wz += a * 1.2;
          }
          y = -0.19;
        }
      }
      if (f.fear > 0.02) {
        wx = f.fx * 3 + wx * 0.3;
        wz = f.fz * 3 + wz * 0.3;
        want = 0.3 + 2.8 * f.fear;
        turn = 7;
        y = -0.5;
        f.fear *= Math.exp(-dt * 1.5);
      }
      if (d > -0.55) {
        const q = 3.4 * smooth(-0.55, -0.12, d);
        wx -= gx * q;
        wz -= gz * q;
        turn = Math.max(turn, 2.6);
      }
      const h = f.x - w.hx,
        e = f.z - w.hz,
        l = Math.hypot(h, e);
      if (l < 0.45) {
        wx += (h / l) * 1.5;
        wz += (e / l) * 1.5;
      }
      const aim = Math.atan2(wx, wz),
        da = Math.atan2(Math.sin(aim - f.a), Math.cos(aim - f.a)),
        go = clamp(da * 3, -turn, turn);
      f.turn += (go - f.turn) * Math.min(1, dt * 5);
      f.a += f.turn * dt;
      f.v += (want * (1 - 0.35 * clamp(Math.abs(da))) - f.v) * Math.min(1, dt * (want > f.v ? 2.6 : 1.4));
      f.x += Math.sin(f.a) * f.v * dt;
      f.z += Math.cos(f.a) * f.v * dt;
      const now = this.d(f.x, f.z);
      if (now > -0.26 && now < 8) {
        f.x -= gx * (now + 0.26);
        f.z -= gz * (now + 0.26);
      } else if (now > 8) {
        f.x -= Math.sign(f.x) * 0.1;
      }
      y = Math.max(y, deep(Math.min(0, now)) + 0.1);
      f.y += (y - f.y) * Math.min(1, dt * 1.8);
      f.ph += dt * (1.7 + f.v * 7.5);
      aF.setXYZW(f.i, f.ph, 0.045 + Math.min(0.075, f.v * 0.055), clamp(-f.turn * 0.16, -0.5, 0.5), f.kind);
      M.compose(P.set(f.x, f.y, f.z), Q.setFromAxisAngle(Y, f.a), Sc.setScalar(f.s));
      shoal.setMatrixAt(f.i, M);
    }
    aF.needsUpdate = true;
    shoal.instanceMatrix.needsUpdate = true;
  }

  /* one moment */
  step(dt) {
    const { w, g } = this;
    if (!this.made) return;
    const vis = (g.visible = Math.abs(this.zc - w.zc) < this.half + w.deep * 0.5 + 0.8);
    if (!vis) return;
    const u = this.u,
      L = w.lightNow;
    u.uIce.value = smooth(0.1, 0.34, u.uSnow.value);
    if (L) {
      u.uHor.value.set(...L[5]).multiplyScalar(L[6] * 1.25);
      u.uZen.value.set(...L[4]).multiplyScalar(L[6] * 1.25);
      w.sunC.set(L[2][0] * L[3], L[2][1] * L[3], L[2][2] * L[3]);
    }
    this.tip(dt);
    this.swim(dt);
    this.hover(dt);
    this.t += dt;
  }
  // how the cat gets to the other side without wet feet
  way(back) {
    const [a, b, ux] = this.ends,
      P = this.planks,
      e = this.w.span / 2 + 1.2;
    let L;
    if (this.tall)
      L = [
        [b[0] + 1.4, b[1]],
        ...[...P].reverse().map((p, i) => [p[0], p[1], i === 1 ? 2.6 : 0]),
        [a[0] - 1.6, a[1]],
      ];
    else
      L = [
        [e, b[1] + 0.55],
        [b[0] + 1.1, b[1] + 0.62],
        [b[0] + ux * 0.3, b[1] + 0.3],
        ...[...P].reverse().map((p, i) => [p[0], p[1], i === 1 ? 2.8 : 0]),
        [a[0], a[1] - 0.3],
        [a[0] - 1.3, a[1] - 0.62, 1.2],
        [a[0] - 2.4, a[1] - 1.3],
        [-e, a[1] - 2.2],
      ];
    if (back) L = L.reverse();
    return L;
  }
}
