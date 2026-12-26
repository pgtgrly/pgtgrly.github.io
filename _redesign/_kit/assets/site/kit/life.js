/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Living things. Bodies are tapered limbs that bend at the joints; birds and fish move their own skins.
import * as T from './three.min.js';
import { clamp, mix, smooth, rng, TAU } from './shape.js';
import { V, geo, bend, join, paint } from './geo.js';

const HEAD = 'attribute vec4 iA,iB,iC;attribute float iT;varying vec3 vLc,vLp;varying float vLs;',
  BODY =
    'vec3 ax=iB.xyz-iA.xyz;float len=length(ax);ax=len>1e-5?ax/len:vec3(0.,0.,1.);vec3 sx=abs(ax.y)<.95?normalize(cross(vec3(0.,1.,0.),ax)):vec3(1.,0.,0.),sy=cross(ax,sx);vec3 sn=sx*normal.x+sy*normal.y+ax*normal.z;';
// Any number of limbs in one draw. add(from, to, radius at each end, colour, shine)
export class Limbs {
  constructor(
    w,
    n = 1500,
    { rough = 0.75, frag = '', head = '', uniforms = {}, sheen = 0.3, fur = 0, a = 10, b = 5 } = {},
  ) {
    const P = [],
      N = [],
      E = [],
      I = [];
    for (let j = 0; j <= b * 2 + 1; j++) {
      const top = j > b,
        k = top ? j - b - 1 : j,
        f = top ? ((k / b) * Math.PI) / 2 : ((k / b - 1) * Math.PI) / 2;
      for (let i = 0; i <= a; i++) {
        const q = (i / a) * TAU,
          c = Math.cos(f);
        N.push(Math.cos(q) * c, Math.sin(q) * c, Math.sin(f));
        P.push(0, 0, 0);
        E.push(top ? 1 : 0);
      }
    }
    for (let j = 0; j < b * 2 + 1; j++)
      for (let i = 0; i < a; i++) {
        const p = j * (a + 1) + i,
          q = p + a + 1;
        I.push(p, p + 1, q, p + 1, q + 1, q);
      }
    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
    g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3));
    g.setAttribute('uv', new T.BufferAttribute(new Float32Array((P.length / 3) * 2), 2));
    g.setAttribute('iT', new T.BufferAttribute(new Float32Array(E), 1));
    g.setIndex(I);
    this.at = ['iA', 'iB', 'iC'].map((k) => {
      const t = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4);
      t.setUsage(T.DynamicDrawUsage);
      g.setAttribute(k, t);
      return t;
    });
    g.instanceCount = 0;
    const m = new T.MeshPhysicalMaterial({
        roughness: rough,
        sheen,
        sheenRoughness: 0.6,
        sheenColor: new T.Color(0.5, 0.45, 0.4),
      }),
      fix = (sh, depth) => {
        sh.vertexShader = sh.vertexShader
          .replace('#include <common>', '#include <common>\n' + HEAD)
          .replace(
            '#include <beginnormal_vertex>',
            depth === true
              ? '#include <beginnormal_vertex>'
              : BODY + 'vec3 objectNormal=normalize(sn-ax*(iB.w-iA.w)/max(len,.0001)*(1.-abs(normal.z)));',
          )
          .replace(
            '#include <begin_vertex>',
            (depth === true ? BODY : '') +
              'vec3 transformed=mix(iA.xyz,iB.xyz,iT)+sn*mix(iA.w,iB.w,iT);vLc=iC.rgb;vLs=iC.w;vLp=vec3(normal.xy,iT*len/max(iA.w+iB.w,.001)+normal.z*.5);',
          );
      };
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, uniforms);
      fix(sh);
      sh.fragmentShader = sh.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying vec3 vLc,vLp;varying float vLs;float lh(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float ln(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(lh(i),lh(i+vec2(1,0)),f.x),mix(lh(i+vec2(0,1)),lh(i+vec2(1)),f.x),f.y);}' +
            head,
        )
        .replace(
          '#include <color_fragment>',
          '#include <color_fragment>\ndiffuseColor.rgb=vLc;' +
            (fur
              ? `if(vLs<.05){float fa=atan(vLp.y,vLp.x),fz=vLp.z;float fr=ln(vec2(fa*13.,fz*3.+fa))*.6+ln(vec2(fa*29.,fz*7.))*.4;diffuseColor.rgb*=mix(1.,.45+1.1*fr,${fur.toFixed(2)});}`
              : '') +
            frag,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          'float roughnessFactor=mix(roughness,.12,clamp(vLs,0.,1.));',
        )
        .replace(
          '#include <normal_fragment_maps>',
          fur
            ? `#include <normal_fragment_maps>\nif(vLs<.05){float fa=atan(vLp.y,vLp.x);vec3 q=vec3(ln(vec2(fa*17.,vLp.z*4.)),ln(vec2(fa*17.+9.,vLp.z*4.+3.)),ln(vec2(fa*11.+4.,vLp.z*6.)))-.5;normal=normalize(normal+q*${(fur * 0.9).toFixed(2)});}`
            : '#include <normal_fragment_maps>',
        )
        .replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vLc*max(vLs-1.,0.);',
        );
    };
    m.customProgramCacheKey = () => 'limbs' + frag.length + head.length + fur;
    const d = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
    d.onBeforeCompile = (sh) => fix(sh, true);
    d.customProgramCacheKey = () => 'limbsd';
    const o = (this.mesh = new T.Mesh(g, m));
    o.customDepthMaterial = d;
    o.castShadow = o.receiveShadow = true;
    o.frustumCulled = false;
    this.g = g;
    this.n = n;
    this.i = 0;
  }
  begin() {
    this.i = 0;
  }
  add(a, b, ra, rb, c, s = 0) {
    const i = this.i;
    if (i >= this.n) return;
    this.i++;
    const [A, B, C] = this.at,
      k = i * 4;
    A.array[k] = a.x;
    A.array[k + 1] = a.y;
    A.array[k + 2] = a.z;
    A.array[k + 3] = ra;
    B.array[k] = b.x;
    B.array[k + 1] = b.y;
    B.array[k + 2] = b.z;
    B.array[k + 3] = rb;
    C.array[k] = c.r;
    C.array[k + 1] = c.g;
    C.array[k + 2] = c.b;
    C.array[k + 3] = s;
  }
  end() {
    this.g.instanceCount = this.i;
    for (const t of this.at) {
      t.clearUpdateRanges();
      t.addUpdateRange(0, this.i * 4);
      t.needsUpdate = true;
    }
  }
}
const pool = Array.from({ length: 64 }, () => V());
let pi = 0;
const v = (x, y, z) => pool[(pi = (pi + 1) % 64)].set(x, y, z),
  POLE = V();
// a place in the animal's own space: r right, u up, f forward
const frame = (p, dx, dz, s) => {
  const l = Math.hypot(dx, dz) || 1,
    fx = dx / l,
    fz = dz / l;
  return (r, u, f) => v(p.x + (-fz * r + fx * f) * s, p.y + u * s, p.z + (fx * r + fz * f) * s);
};

/* Four legs. "kind" is a build: lengths are in body lengths. go is 0 standing to 1 full stride; ph counts strides. */
export const BUILD = {
  cow: {
    body: [0.0, 0.29, 1.15, 0.25],
    h: 0.82,
    leg: [0.085, 0.05],
    neck: [0.42, 0.25, 0.17],
    head: [0.36, 0.13, 0.085],
    tail: [0.7, -0.95, 0.02],
    horns: [0.26, 0.5],
    hump: 0.13,
    ears: 0.16,
    stride: 0.34,
    lift: 0.09,
  },
  dog: {
    body: [0, 0.15, 0.62, 0.12],
    h: 0.5,
    leg: [0.045, 0.028],
    neck: [0.2, 0.22, 0.09],
    head: [0.2, 0.085, 0.045],
    tail: [0.36, 0.5, 0.02],
    ears: 0.09,
    stride: 0.3,
    lift: 0.1,
  },
  horse: {
    body: [0, 0.25, 1.1, 0.25],
    h: 1.02,
    leg: [0.08, 0.04],
    neck: [0.46, 0.62, 0.14],
    head: [0.42, 0.11, 0.065],
    tail: [0.7, -0.8, 0.05],
    ears: 0.1,
    mane: 1,
    stride: 0.42,
    lift: 0.16,
  },
  cat: {
    body: [0, 0.1, 0.42, 0.1],
    h: 0.27,
    leg: [0.035, 0.024],
    neck: [0.08, 0.1, 0.07],
    head: [0.06, 0.075, 0.05],
    tail: [0.42, 0.7, 0.018],
    ears: 0.07,
    stride: 0.16,
    lift: 0.05,
  },
  monkey: {
    body: [0, 0.12, 0.5, 0.1],
    h: 0.42,
    leg: [0.045, 0.028],
    neck: [0.07, 0.12, 0.07],
    head: [0.08, 0.095, 0.06],
    tail: [0.85, 1.05, 0.022],
    ears: 0.04,
    stride: 0.26,
    lift: 0.1,
    hands: 1,
  },
  goat: {
    body: [0, 0.17, 0.62, 0.15],
    h: 0.5,
    leg: [0.04, 0.022],
    neck: [0.22, 0.3, 0.08],
    head: [0.2, 0.075, 0.04],
    tail: [0.14, 0.3, 0.025],
    horns: [0.16, 1.1],
    ears: 0.12,
    stride: 0.22,
    lift: 0.08,
  },
  deer: {
    body: [0, 0.18, 0.75, 0.15],
    h: 0.8,
    leg: [0.045, 0.02],
    neck: [0.34, 0.52, 0.07],
    head: [0.24, 0.075, 0.04],
    tail: [0.12, 0.2, 0.03],
    ears: 0.14,
    stride: 0.36,
    lift: 0.15,
  },
  bear: {
    body: [0, 0.32, 1.05, 0.3],
    h: 0.62,
    leg: [0.12, 0.09],
    neck: [0.2, 0.06, 0.2],
    head: [0.3, 0.16, 0.08],
    tail: [0.08, 0, 0.04],
    ears: 0.07,
    stride: 0.3,
    lift: 0.1,
  },
};
export function beast(
  L,
  kind,
  p,
  dx,
  dz,
  {
    size = 1,
    ph = 0,
    go = 0,
    coat,
    dark = coat,
    face = coat,
    nod = 0,
    look = 0,
    wag = 0,
    bound = 0,
    sit = 0,
    ground = null,
  } = {},
) {
  const b = typeof kind === 'string' ? BUILD[kind] : kind,
    f = frame(p, dx, dz, size),
    [, r1, len, r2] = b.body,
    c = ph * TAU,
    hop = bound * go * Math.abs(Math.sin(c * 0.5)) * b.h * 0.6,
    pitch = bound * go * Math.sin(c) * 0.22,
    H = b.h * (1 - 0.0 * sit) + hop + 0.02 * go * Math.sin(c * 2),
    hf = H + pitch * len * 0.5,
    hb = H * (1 - sit * 0.62) - pitch * len * 0.5,
    F = len * 0.5,
    B = -len * 0.5 + sit * len * 0.25;
  const chest = f(0, hf, F - r1 * 0.3),
    hips = f(0, hb, B + r2 * 0.3),
    mid = f(0, (hf + hb) / 2 - r1 * 0.12, 0);
  L.add(chest, mid, r1, r1 * 0.98, coat);
  L.add(mid, hips, r1 * 0.98, r2, coat);
  if (b.hump) L.add(f(0, hf + r1 * 0.72, F * 0.72), f(0, hf + r1 * 0.3, F * 0.3), b.hump, b.hump * 0.7, coat);
  const [nl, na, nr] = b.neck,
    ny = hf + r1 * 0.35,
    dip = na - nod,
    neck = f(Math.sin(look) * nl * 0.5, ny + nl * dip, F + nl * 0.8),
    headAt = f(
      Math.sin(look) * (nl * 0.5 + b.head[0]),
      ny + nl * dip - b.head[0] * (0.42 + nod * 0.5),
      F + nl * 0.8 + b.head[0] * Math.cos(look) * 0.85,
    );
  L.add(f(0, hf + r1 * 0.1, F - r1 * 0.2), neck, r1 * 0.74, nr, coat);
  L.add(neck, headAt, b.head[1], b.head[2], face);
  for (const s of [-1, 1]) {
    const e = f(
      Math.sin(look) * nl * 0.5 + s * b.head[1] * 0.85,
      ny + nl * dip + b.head[1] * 0.6,
      F + nl * 0.8 - 0.02,
    );
    if (b.ears)
      L.add(
        e,
        f(
          Math.sin(look) * nl * 0.5 + s * (b.head[1] + b.ears * 0.9),
          ny + nl * dip + b.head[1] * 0.7 + (b.horns ? -0.02 : b.ears * 0.7),
          F + nl * 0.74,
        ),
        b.ears * 0.3,
        b.ears * 0.12,
        dark,
      );
    const eye = f(
      Math.sin(look) * (nl * 0.5 + b.head[0] * 0.3) + s * b.head[1] * 0.8,
      ny + nl * dip - b.head[0] * 0.06,
      F + nl * 0.8 + b.head[0] * 0.28,
    );
    L.add(eye, eye, b.head[1] * 0.17, b.head[1] * 0.17, BLACK, 1);
    if (b.horns) {
      const q = f(s * b.head[1] * 0.6, ny + nl * dip + b.head[1] * 0.7, F + nl * 0.76),
        m = f(
          s * (b.head[1] * 0.7 + b.horns[0] * 0.7),
          ny + nl * dip + b.head[1] + b.horns[0] * b.horns[1] * 0.5,
          F + nl * 0.78,
        );
      L.add(q, m, b.horns[0] * 0.13, b.horns[0] * 0.1, HORN, 0.5);
      L.add(
        m,
        f(
          s * (b.head[1] * 0.7 + b.horns[0] * 0.65),
          ny + nl * dip + b.head[1] + b.horns[0] * (b.horns[1] + 0.55),
          F + nl * 0.84,
        ),
        b.horns[0] * 0.1,
        b.horns[0] * 0.025,
        HORN,
        0.5,
      );
    }
  }
  if (b.mane)
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      L.add(
        f(0, ny + nl * dip * t + nr * 0.9, F + nl * 0.8 * t - 0.05),
        f(0.05 * Math.sin(c + i), ny + nl * dip * t - 0.02, F + nl * 0.8 * t - 0.14),
        0.05,
        0.02,
        dark,
      );
    }
  {
    const [tl, ta, tr] = b.tail;
    let q = f(0, hb + r2 * 0.5, B - r2 * 0.5),
      a = ta;
    const n = 4;
    for (let i = 1; i <= n; i++) {
      a = mix(a, ta > 0.4 ? ta * 0.3 : -1.4, 0.3);
      const s = Math.sin(c * 0.5 + wag * 6 + i * 0.7) * 0.05 * i * (0.4 + wag),
        k = i / n,
        e = f(s * 2, hb + r2 * 0.5 + tl * k * Math.sin(a) * 1, B - r2 * 0.5 - tl * k * Math.cos(a) * 0.9);
      L.add(
        q,
        e,
        tr * (1 - k * 0.3),
        tr * (i === n && kind === 'cow' ? 2 : 1 - k * 0.4),
        i === n ? dark : coat,
      );
      q = e;
    }
  }
  const legs = [
    [-1, 1, 0],
    [1, 1, 0.5],
    [-1, -1, bound ? 0.45 : 0.75],
    [1, -1, bound ? 0.55 : 0.25],
  ];
  for (const [s, e, o] of legs) {
    const front = e > 0,
      hx = s * (front ? r1 : r2) * 0.6,
      hy = front ? hf - r1 * 0.25 : hb - r2 * 0.2,
      hz = front ? F - r1 * 0.5 : B + r2 * 0.4,
      a = (((ph + (bound && front ? o * 0.16 : o)) % 1) + 1) % 1,
      swing = a < 0.4,
      t = swing ? a / 0.4 : (a - 0.4) / 0.6,
      x = go * b.stride * (swing ? mix(-1, 1, smooth(0, 1, t)) : mix(1, -1, t)),
      y = swing ? Math.sin(t * Math.PI) * b.lift * go : 0,
      hip = f(hx, hy, hz),
      foot = f(hx * 1.02, y + hop * (swing ? 1 : 0.5) + b.leg[1], hz + x + (sit && !front ? b.h * 0.5 : 0));
    if (ground) foot.y += ground(foot.x, foot.z) - p.y;
    const l = hy - b.leg[1],
      k = V();
    POLE.set(dx * (front ? 1 : -1), 0.2, dz * (front ? 1 : -1));
    bend(hip, foot, l * size * 0.56, l * size * 0.56, POLE, k);
    L.add(hip, k, b.leg[0] * 1.5, b.leg[0], coat);
    L.add(k, foot, b.leg[0] * 0.85, b.leg[1], dark);
    L.add(
      foot,
      v(
        foot.x + dx * b.leg[1] * size * 1.4,
        foot.y - b.leg[1] * size * 0.3,
        foot.z + dz * b.leg[1] * size * 1.4,
      ),
      b.leg[1] * 1.15,
      b.leg[1] * 0.9,
      dark,
    );
  }
}
const BLACK = new T.Color(0.012, 0.01, 0.01),
  HORN = new T.Color(0.42, 0.36, 0.28);
// the radii above are in the animal's own size, so scale them once here
const plainAdd = Limbs.prototype.add;
export function sized(L, s) {
  L.add =
    s === 1
      ? plainAdd
      : function (a, b, ra, rb, c, q) {
          plainAdd.call(this, a, b, ra * s, rb * s, c, q);
        };
  return L;
}

/* A person, 1.7 tall at size 1. dress: 'trousers' | 'sari' | 'dhoti' | 'coat'. hands: optional places the hands reach for */
export function person(
  L,
  p,
  dx,
  dz,
  {
    size = 1,
    ph = 0,
    go = 0,
    skin,
    top,
    legs,
    hair = BLACK,
    dress = 'trousers',
    arms = null,
    lean = 0,
    look = 0,
    tilt = 0,
    sit = 0,
    hat = null,
    pot = null,
    turban = null,
    swing = 1,
  } = {},
) {
  sized(L, size);
  const l = Math.hypot(dx, dz) || 1;
  dx /= l;
  dz /= l;
  const f = frame(p, dx, dz, size),
    c = ph * TAU,
    H = 0.92 - sit * 0.46 + 0.018 * go * Math.cos(c * 2),
    sx = Math.sin(c) * 0.03 * go,
    hip = f(sx, H, 0),
    waist = f(sx * 0.5, H + 0.16, lean * 0.1),
    chest = f(0, H + 0.42, lean * 0.3),
    neck = f(0, H + 0.56, lean * 0.42),
    hx = Math.sin(look) * 0.03,
    head = f(hx, H + 0.7, lean * 0.5 + 0.02 + tilt * 0.05),
    crown = f(hx, H + 0.77, lean * 0.5);
  L.add(hip, waist, 0.145, 0.125, dress === 'trousers' ? legs : top);
  L.add(waist, chest, 0.125, 0.155, top);
  L.add(f(-0.13, H + 0.47, lean * 0.33), f(0.13, H + 0.47, lean * 0.33), 0.075, 0.075, top);
  L.add(neck, head, 0.052, 0.06, skin);
  L.add(head, crown, 0.092, 0.1, skin);
  L.add(f(hx, H + 0.76, lean * 0.5 - 0.03), f(hx, H + 0.8, lean * 0.5 - 0.02), 0.1, 0.098, turban || hair);
  if (turban) {
    L.add(f(hx - 0.05, H + 0.84, lean * 0.5), f(hx + 0.05, H + 0.84, lean * 0.5), 0.095, 0.095, turban);
    L.add(
      f(hx - 0.08, H + 0.81, lean * 0.5 + 0.03),
      f(hx + 0.08, H + 0.83, lean * 0.5 + 0.02),
      0.07,
      0.07,
      turban,
    );
  }
  if (hat) {
    L.add(f(hx, H + 0.85, lean * 0.5), f(hx, H + 0.87, lean * 0.5), 0.1, 0.09, hat);
    L.add(
      f(hx - 0.06, H + 0.82, lean * 0.5 + 0.05),
      f(hx + 0.06, H + 0.82, lean * 0.5 + 0.05),
      0.09,
      0.09,
      hat,
    );
  }
  L.add(
    f(hx, H + 0.7, lean * 0.5 + 0.1 + tilt * 0.05),
    f(hx, H + 0.69, lean * 0.5 + 0.11),
    0.016,
    0.018,
    skin,
  );
  if (dress === 'sari') {
    L.add(f(-0.02, H + 0.5, 0.05), f(0.1, H + 0.02, 0.02), 0.1, 0.12, legs);
    L.add(f(-0.08, H + 0.55, -0.06), f(-0.13, H - 0.1, -0.14 - 0.03 * Math.sin(c)), 0.06, 0.09, legs);
    L.add(crown, f(hx, H + 0.62, -0.06), 0.118, 0.1, legs);
  }
  if (pot) {
    L.add(f(hx, H + 0.93, lean * 0.5), f(hx, H + 1.02, lean * 0.5), 0.1, 0.15, pot, 0.6);
    L.add(f(hx, H + 1.1, lean * 0.5), f(hx, H + 1.17, lean * 0.5), 0.12, 0.07, pot, 0.6);
    L.add(f(hx, H + 1.2, lean * 0.5), f(hx, H + 1.21, lean * 0.5), 0.1, 0.1, pot, 0.6);
  }
  const skirt = dress === 'sari' || dress === 'coat';
  if (skirt)
    L.add(
      f(sx, H - 0.02, 0),
      f(sx * 0.3, dress === 'coat' ? H - 0.42 : 0.2, 0.0),
      0.16,
      dress === 'coat' ? 0.2 : 0.19,
      dress === 'coat' ? top : legs,
    );
  for (const s of [-1, 1]) {
    const a = (((ph + (s > 0 ? 0.5 : 0)) % 1) + 1) % 1,
      sw = a < 0.42,
      t = sw ? a / 0.42 : (a - 0.42) / 0.58,
      x = go * 0.3 * (sw ? mix(-1, 1, smooth(0, 1, t)) : mix(1, -1, t)) + sit * 0.42,
      y = sw ? Math.sin(t * Math.PI) * 0.1 * go : 0,
      h = f(s * 0.085 + sx, H - 0.02, 0),
      ft = f(s * 0.09, 0.055 + y, x),
      k = V();
    POLE.set(dx, 0.25, dz);
    bend(h, ft, 0.46 * size, 0.46 * size, POLE, k);
    const lc = skirt ? skin : legs;
    L.add(
      h,
      k,
      dress === 'dhoti' ? 0.12 : 0.085,
      dress === 'dhoti' ? 0.1 : 0.062,
      dress === 'sari' ? legs : lc,
    );
    L.add(k, ft, dress === 'dhoti' ? 0.085 : 0.056, 0.038, dress === 'dhoti' || skirt ? skin : lc);
    L.add(
      ft,
      f(s * 0.1, 0.035 + y, x + 0.13),
      0.04,
      0.032,
      dress === 'sari' || dress === 'dhoti' ? skin : BLACK,
    );
    const sh = f(s * 0.19, H + 0.48, lean * 0.33),
      g = arms?.[s < 0 ? 0 : 1],
      hand = g
        ? v(g.x, g.y, g.z)
        : pot && s > 0
          ? f(0.12, H + 0.96, 0.05)
          : f(
              s * 0.25,
              H - 0.02 + 0.05 * go,
              Math.sin(c + (s > 0 ? Math.PI : 0)) * -0.26 * go * swing + 0.04 + sit * 0.2,
            ),
      e = V();
    POLE.set(-dx * 0.7 + -dz * s * 0.5, -0.7, -dz * 0.7 + dx * s * 0.5);
    bend(sh, hand, 0.29 * size, 0.29 * size, POLE, e);
    L.add(sh, e, 0.056, 0.044, dress === 'dhoti' ? skin : top);
    L.add(e, hand, 0.041, 0.03, dress === 'coat' || dress === 'trousers' ? top : skin);
    L.add(hand, hand, 0.038, 0.038, skin);
  }
  sized(L, 1);
}

/* Birds: one body, two wings that beat in the vertex shader, any number in one draw. */
export class Birds {
  constructor(
    w,
    n,
    {
      span = 0.5,
      body = '#6d7480',
      wing = '#8b919c',
      tip = '#33363d',
      belly = null,
      beak = '#c98d3c',
      long = 0.2,
      neck = 0.1,
      chord = 0.13,
      legs = 0,
      tail = 0.12,
      rough = 0.6,
    } = {},
  ) {
    const P = [],
      N = [],
      C = [],
      K = [],
      I = [],
      c = [body, wing, tip, belly || body, beak].map((k) => new T.Color(k)),
      ring = 8,
      st = [
        [-0.5 - tail / long, 0.06, 0.3],
        [-0.5, 0.34, 0.5],
        [-0.2, 0.72, 0.95],
        [0.1, 0.86, 1],
        [0.35, 0.62, 0.8],
        [0.5, 0.4, 0.55],
        [0.5 + neck / long, 0.4, 0.5],
        [0.62 + neck / long, 0.34, 0.36],
        [0.7 + neck / long, 0.1, 0.1],
        [0.86 + neck / long, 0.02, 0.03],
      ],
      R = long * 0.26;
    st.forEach(([z, a, b], j) => {
      for (let i = 0; i <= ring; i++) {
        const q = (i / ring) * TAU,
          y = Math.sin(q),
          k = j > 7 ? 4 : y < -0.2 ? 3 : 0;
        P.push(Math.cos(q) * R * a, y * R * b + (j > 5 ? R * 0.5 : 0), z * long);
        N.push(Math.cos(q), y, 0);
        C.push(c[k].r, c[k].g, c[k].b);
        K.push(0);
      }
    });
    for (let j = 0; j < st.length - 1; j++)
      for (let i = 0; i < ring; i++) {
        const a = j * (ring + 1) + i,
          b = a + ring + 1;
        I.push(a, b, a + 1, a + 1, b, b + 1);
      }
    for (const s of [-1, 1]) {
      const o = P.length / 3,
        m = 6;
      for (let i = 0; i <= m; i++) {
        const t = i / m,
          x = R * 0.5 + t * span * 0.5,
          sweep = t < 0.45 ? t * 0.25 : 0.11 - (t - 0.45) * 0.7,
          w0 = chord * (t < 0.5 ? 1 : 1 - Math.pow((t - 0.5) * 2, 2) * 0.75);
        for (const e of [0.5, -0.5]) {
          P.push(s * x, R * 0.35, long * 0.08 + sweep * span * 0.35 + e * w0);
          N.push(0, 1, 0);
          const k = t > 0.68 || (e < 0 && t > 0.3) ? 2 : 1;
          C.push(c[k].r, c[k].g, c[k].b);
          K.push(s * t);
        }
      }
      for (let i = 0; i < m; i++) {
        const a = o + i * 2;
        s > 0 ? I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) : I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    if (tail) {
      const o = P.length / 3;
      for (const [x, z] of [
        [-0.3, -0.4],
        [0.3, -0.4],
        [-0.55, -0.55 - tail / long],
        [0.55, -0.55 - tail / long],
      ]) {
        P.push(x * R * 1.4, R * 0.1, z * long);
        N.push(0, 1, 0);
        C.push(c[2].r, c[2].g, c[2].b);
        K.push(0);
      }
      I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
    }
    const g = geo(P, N, I);
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(C), 3));
    g.setAttribute('aK', new T.BufferAttribute(new Float32Array(K), 1));
    this.f = new T.InstancedBufferAttribute(new Float32Array(n * 2), 2);
    this.f.setUsage(T.DynamicDrawUsage);
    g.setAttribute('aF', this.f);
    const fix = (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aK;attribute vec2 aF;')
        .replace(
          '#include <begin_vertex>',
          `vec3 transformed=position;{float k=abs(aK),a=aF.x*k,b=a+aF.x*.5*max(k-.4,0.)-aF.x*.35*k;float r=abs(position.x),fold=aF.y;transformed.y+=sin(b)*r;transformed.x=sign(position.x)*mix(r*cos(b),min(r,${(R * 1.05).toFixed(4)}+r*.12),fold*step(.001,k));transformed.z-=fold*k*${(long * 0.75).toFixed(4)};transformed.y+=fold*k*${(R * 0.15).toFixed(4)};}`,
        );
    };
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: rough, side: T.DoubleSide });
    m.onBeforeCompile = fix;
    m.customProgramCacheKey = () => 'bird' + long + R;
    const d = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide });
    d.onBeforeCompile = fix;
    d.customProgramCacheKey = () => 'birdd' + long + R;
    const o = (this.mesh = new T.InstancedMesh(g, m, n));
    o.customDepthMaterial = d;
    o.castShadow = o.receiveShadow = true;
    o.frustumCulled = false;
    o.count = 0;
    this.n = n;
  }
  begin() {
    this.mesh.count = 0;
  }
  add(p, dx, dy, dz, size, flap, fold = 0, bank = 0) {
    const i = this.mesh.count;
    if (i >= this.n) return;
    this.mesh.count++;
    Z.set(dx, dy, dz).normalize();
    X.set(Z.z, 0, -Z.x).normalize();
    Y.copy(Z).cross(X);
    if (bank) {
      const c = Math.cos(bank),
        s = Math.sin(bank);
      X2.copy(X).multiplyScalar(c).addScaledVector(Y, s);
      Y.multiplyScalar(c).addScaledVector(X, -s);
      X.copy(X2);
    }
    M.makeBasis(X.multiplyScalar(size), Y.multiplyScalar(size), Z.multiplyScalar(size)).setPosition(
      p.x,
      p.y,
      p.z,
    );
    this.mesh.setMatrixAt(i, M);
    this.f.setXY(i, flap, fold);
  }
  end() {
    this.mesh.instanceMatrix.needsUpdate = this.f.needsUpdate = true;
  }
}
const X = V(),
  Y = V(),
  Z = V(),
  X2 = V(),
  M = new T.Matrix4();

/* A flock that keeps together, keeps apart, and goes round something. Each bird only looks at a few others. */
export class Flock {
  constructor(
    n,
    { mid = [0, 10, 0], spread = 6, speed = 6, seed = 4, room = 1.2, turn = 2.2, ring = 9, high = 4 } = {},
  ) {
    const r = rng(seed);
    Object.assign(this, { speed, room, turn, ring, high, r });
    this.mid = V(...mid);
    this.all = Array.from({ length: n }, (_, i) => {
      const a = r() * TAU;
      return {
        p: V(
          mid[0] + (r() - 0.5) * spread,
          mid[1] + (r() - 0.5) * spread * 0.4,
          mid[2] + (r() - 0.5) * spread,
        ),
        v: V(Math.cos(a), 0, Math.sin(a)).multiplyScalar(speed),
        ph: r() * 9,
        sp: 0.85 + r() * 0.3,
        home: null,
        sat: 0,
        i,
      };
    });
  }
  scare(x, y, z, reach = 5) {
    for (const b of this.all)
      if (Math.hypot(b.p.x - x, b.p.y - y, b.p.z - z) < reach) {
        if (b.sat) {
          b.sat = 0;
          b.free = 5 + this.r() * 9;
          b.v
            .set(b.p.x - x, 2.5 + this.r() * 3, b.p.z - z)
            .normalize()
            .multiplyScalar(this.speed);
        }
      }
  }
  update(dt, t) {
    const A = this.all,
      n = A.length,
      m = this.mid;
    for (const b of A) {
      if (b.sat) continue;
      b.free = (b.free || 0) - dt;
      const p = b.p,
        v = b.v;
      let ax = 0,
        ay = 0,
        az = 0;
      for (let k = 0; k < 7; k++) {
        const o = A[(b.i + 1 + ((k * k * 13 + ((t * 3) | 0) * 7 + b.i) % (n - 1))) % n];
        if (o.sat) continue;
        const dx = o.p.x - p.x,
          dy = o.p.y - p.y,
          dz = o.p.z - p.z,
          d = Math.hypot(dx, dy, dz) + 0.01;
        const s = d < this.room ? -2.4 * (this.room - d) : 0.025 * Math.min(d, 6);
        ax += (dx / d) * s + (o.v.x - v.x) * 0.05;
        ay += (dy / d) * s + (o.v.y - v.y) * 0.05;
        az += (dz / d) * s + (o.v.z - v.z) * 0.05;
      }
      const h = b.home,
        land = h && b.free < 0;
      if (land) {
        const dx = h.x - p.x,
          dy = h.y - p.y,
          dz = h.z - p.z,
          d = Math.hypot(dx, dy, dz);
        if (d < 0.35) {
          p.copy(h);
          b.sat = 1;
          b.v.set(Math.sin(b.i * 5), 0, Math.cos(b.i * 5));
          continue;
        }
        ax += (dx / d) * 14;
        ay += (dy / d) * 14 + 1.2 * clamp(d / 8);
        az += (dz / d) * 14;
        const s = mix(1.4, this.speed, clamp(d / 6)) / (Math.hypot(v.x, v.y, v.z) || 1);
        v.multiplyScalar(mix(1, s, Math.min(1, dt * 5)));
      } else {
        const dx = m.x - p.x,
          dz = m.z - p.z,
          d = Math.hypot(dx, dz) + 0.01,
          e = clamp((d - this.ring) / this.ring, -1, 1);
        ax += ((dx / d) * e - (dz / d) * 0.8) * this.turn * 1.6;
        az += ((dz / d) * e + (dx / d) * 0.8) * this.turn * 1.6;
        ay += (m.y + Math.sin(t * 0.4 + b.i * 0.02) * this.high - p.y) * 0.35;
      }
      v.x += ax * dt * this.turn;
      v.y += ay * dt * this.turn;
      v.z += az * dt * this.turn;
      const l = Math.hypot(v.x, v.y, v.z) || 1,
        s = land ? l : mix(l, this.speed * b.sp, Math.min(1, dt * 3));
      v.multiplyScalar(s / l);
      if (Math.abs(v.y) > s * 0.6) v.y *= 0.96;
      p.addScaledVector(v, dt);
      b.bank = mix(
        b.bank || 0,
        clamp(((ax * v.z - az * v.x) / (s + 1)) * 0.22, -0.9, 0.9),
        Math.min(1, dt * 4),
      );
      b.ph += dt * (land ? 11 : 6.5 + v.y * 0.8) * b.sp;
    }
  }
  draw(B, size = 1, beat = 0.85) {
    for (const b of this.all)
      b.sat
        ? B.add(b.p, b.v.x, 0, b.v.z, size, 0.05, 1)
        : B.add(b.p, b.v.x, b.v.y * 0.6, b.v.z, size, Math.sin(b.ph * 2.4) * beat + 0.12, 0, b.bank || 0);
  }
}

/* Fish: a body that sways along its length. pattern can repaint c from vF (x side, y height, z along). */
export class Fish {
  constructor(
    w,
    n,
    {
      long = 1,
      tall = 0.32,
      thick = 0.16,
      top = '#3c5a63',
      belly = '#d8dccf',
      tail = 0.24,
      fin = 0.16,
      pattern = '',
      head = '',
      rough = 0.32,
      sway = 0.12,
      uniforms = {},
      eye = 0.1,
      metal = 0,
    } = {},
  ) {
    const P = [],
      N = [],
      K = [],
      I = [],
      a = 12,
      st = 14,
      prof = (t) => Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 0.8) * (1 - 0.28 * t) + 0.1 * t;
    for (let j = 0; j <= st; j++) {
      const t = j / st,
        r = Math.max(0.02, prof(t));
      for (let i = 0; i <= a; i++) {
        const q = (i / a) * TAU;
        P.push(
          Math.cos(q) * r * thick * 0.5 * long,
          Math.sin(q) * r * tall * 0.5 * long,
          (0.5 - t * 0.84) * long,
        );
        N.push(Math.cos(q) / thick, Math.sin(q) / tall, 0);
        K.push(0);
      }
    }
    for (let j = 0; j < st; j++)
      for (let i = 0; i < a; i++) {
        const p = j * (a + 1) + i,
          q = p + a + 1;
        I.push(p, p + 1, q, p + 1, q + 1, q);
      }
    const flat = (pts) => {
      const o = P.length / 3;
      for (const [y, z] of pts) {
        P.push(0, y * long, z * long);
        N.push(1, 0, 0);
        K.push(1);
      }
      for (let i = 1; i < pts.length - 1; i++) I.push(o, o + i, o + i + 1);
    };
    flat([
      [0, -0.3],
      [tail * 0.9, -0.34 - tail * 0.8],
      [tail * 0.8, -0.36 - tail],
      [0, -0.34 - tail * 0.55],
      [-tail * 0.8, -0.36 - tail],
      [-tail * 0.9, -0.34 - tail * 0.8],
    ]);
    flat([
      [tall * 0.42, 0.16],
      [tall * 0.5 + fin, -0.02],
      [tall * 0.42 + fin * 0.7, -0.18],
      [tall * 0.28, -0.22],
    ]);
    flat([
      [-tall * 0.4, -0.02],
      [-tall * 0.42 - fin * 0.7, -0.12],
      [-tall * 0.26, -0.22],
    ]);
    for (const s of [-1, 1]) {
      const o = P.length / 3;
      for (const [x, y, z] of [
        [thick * 0.42, -0.04, 0.18],
        [thick * 0.5 + fin * 0.9, -0.1, 0.06],
        [thick * 0.45, -0.09, 0.1],
      ]) {
        P.push(s * x * long, y * long, z * long);
        N.push(0, 1, 0);
        K.push(1);
      }
      I.push(o, o + 1, o + 2);
    }
    const g = geo(P, N, I);
    g.setAttribute('aK', new T.BufferAttribute(new Float32Array(K), 1));
    this.f = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    this.f.setUsage(T.DynamicDrawUsage);
    g.setAttribute('aF', this.f);
    const fix = (sh) => {
      Object.assign(sh.uniforms, uniforms);
      sh.vertexShader = sh.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nattribute float aK;attribute vec4 aF;varying vec3 vF;varying vec4 vI;',
        )
        .replace(
          '#include <begin_vertex>',
          `vec3 transformed=position;vF=vec3(position.x/${(thick * 0.5 * long).toFixed(4)},position.y/${(tall * 0.5 * long).toFixed(4)},position.z/${long.toFixed(4)});vI=vec4(aF.yzw,aK);{float k=clamp(.55-vF.z,0.,1.3);transformed.x+=sin(aF.x-k*4.2)*k*k*${(sway * long).toFixed(4)};}`,
        );
    };
    const c1 = new T.Color(top),
      c2 = new T.Color(belly),
      m = new T.MeshPhysicalMaterial({
        roughness: rough,
        metalness: metal,
        side: T.DoubleSide,
        clearcoat: 0.6,
        clearcoatRoughness: 0.25,
      });
    m.onBeforeCompile = (sh) => {
      fix(sh);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vF;varying vec4 vI;' + head)
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>\nvec3 c=mix(vec3(${c2.r.toFixed(4)},${c2.g.toFixed(4)},${c2.b.toFixed(4)}),vec3(${c1.r.toFixed(4)},${c1.g.toFixed(4)},${c1.b.toFixed(4)}),smoothstep(-.45,.35,vF.y));c*=mix(vec3(1.),vI.rgb,step(.001,vI.r+vI.g+vI.b));if(vI.w<.5){vec2 s=vec2(vF.z*46.,vF.y*13.);s.x+=.5*mod(floor(s.y),2.);c*=.86+.22*smoothstep(.55,.2,length(fract(s)-.5));}${pattern}float ed=length(vec2((vF.z-.38)*1.,(vF.y-.12)*${(tall * 0.5).toFixed(3)}));if(vI.w<.5){c=mix(c,vec3(.75,.7,.5),smoothstep(${(eye * 0.5).toFixed(4)},${(eye * 0.45).toFixed(4)},ed));c=mix(c,vec3(.01),smoothstep(${(eye * 0.32).toFixed(4)},${(eye * 0.28).toFixed(4)},ed));}diffuseColor.rgb=c;`,
        );
    };
    m.customProgramCacheKey = () => ['fish', long, tall, thick, top, belly, pattern.length, sway].join();
    const o = (this.mesh = new T.InstancedMesh(g, m, n));
    o.castShadow = o.receiveShadow = true;
    o.frustumCulled = false;
    o.count = 0;
    this.n = n;
  }
  begin() {
    this.mesh.count = 0;
  }
  add(p, dx, dy, dz, size, ph, r = 1, g = 1, b = 1) {
    const i = this.mesh.count;
    if (i >= this.n) return;
    this.mesh.count++;
    Z.set(dx, dy, dz).normalize();
    X.set(Z.z, 0, -Z.x).normalize();
    Y.copy(Z).cross(X);
    M.makeBasis(X.multiplyScalar(size), Y.multiplyScalar(size), Z.multiplyScalar(size)).setPosition(
      p.x,
      p.y,
      p.z,
    );
    this.mesh.setMatrixAt(i, M);
    this.f.setXYZW(i, ph, r, g, b);
  }
  end() {
    this.mesh.instanceMatrix.needsUpdate = this.f.needsUpdate = true;
  }
}
