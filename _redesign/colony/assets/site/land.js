/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The meadow at ant height. One unit is one worker, about eight millimetres.
import * as T from './kit/three.min.js';
import { levels, thrifty } from './lighter.js';
import { clamp, mix, smooth, rng, noise, surveyLine, fbm, TAU } from './shape.js';
import { earth, leafy, dirt } from './look.js';

export const PLACE = {
  hole: [0, 0],
  name: [0, 33],
  war: [74, 0],
  trap: [122, 6],
  forage: [120, 62],
  stem: [66, 70],
  dig: [30, 96],
};
const HOLES = [
  [0, 0, 1.75, 1.5, 5.2],
  [120, 62, 0.7, 0.5, 2.2],
  [52, 22, 1.2, 0.9, 3.6],
]; // x, z, radius, mound height, mound radius
const tone = (c, k) => c.map((v) => v * k);
const CLEAR = [
  [0, 60, 26, 1.7],
  [0, 88, 22, 1.3],
  [30, 16, 9, 2.4],
  [74, 17, 15, 1.35],
  [122, 17, 11, 1.2],
  [120, 92, 20, 1.5],
  [68, 84, 12, 1.2],
  [30, 108, 10, 1.1],
  [57, 10, 8, 1],
  [0, 33, 27, 1.55],
  [0, 8, 13, 1],
  [74, 0, 17, 1.25],
  [122, 6, 10, 1.2],
  [120, 62, 19, 1.15],
  [66, 70, 5, 1],
  [30, 96, 8, 1],
]; // no grass here: x, z, radius, how wide
const LANE = [
  [0, 22, 74, 0],
  [74, 0, 122, 6],
  [122, 6, 120, 62],
  [120, 62, 66, 70],
];
const seg = (x, z, [ax, az, bx, bz]) => {
  const dx = bx - ax,
    dz = bz - az,
    t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
  return Math.hypot(x - ax - dx * t, z - az - dz * t);
};
const inWord = (x, z) =>
  Math.abs(x - PLACE.forage[0] - 3.4) < 14 && z < PLACE.forage[1] - 3.8 && z > PLACE.forage[1] - 17.5; // where the sugar is spelled out
export const open = (x, z) => {
  let d = 1e9;
  for (const [cx, cz, r, w] of CLEAR) d = Math.min(d, Math.hypot((x - cx) / w, z - cz) - r);
  for (const l of LANE) d = Math.min(d, seg(x, z, l) - 4);
  return d;
}; // below zero: kept open

const X0 = -80,
  Z0 = -70,
  X1 = 190,
  Z1 = 170,
  STEP = 0.5,
  NX = (X1 - X0) / STEP + 1,
  NZ = (Z1 - Z0) / STEP + 1;
function raw(x, z, hills, bumps, grains) {
  const flat = smooth(6, 30, Math.hypot(x / 1.6, z - 33)) * 0.85 + 0.15;
  let h = hills * 4.2 * flat + bumps * 1.15 * (0.35 + 0.65 * flat) + grains * 0.13;
  for (const [hx, hz, R, up, wide] of HOLES) {
    // Even the largest inward ripple cannot reach a mound this far away.
    if (Math.abs(x - hx) > (3 * wide) / 0.88 || Math.abs(z - hz) > (3 * wide) / 0.88) continue;
    const r = Math.hypot(x - hx, z - hz) * (1 + 0.12 * noise(x * 0.5, 9, z * 0.5));
    if (r < wide * 3)
      h +=
        up *
        (Math.exp(-(((r - wide * 0.72) / (wide * 0.5)) ** 2)) +
          0.25 * noise(x * 1.5, 4, z * 1.5) * Math.exp(-r / wide));
    if (r < R * 1.35) h -= 8 * smooth(R * 1.3, R * 0.45, r);
  }
  return h;
}
export class Land {
  constructor(look) {
    this.lod = [];
    this.look = look;
    this.group = new T.Group();
    this.g = null;
    this.trail = { value: null };
    this.trailOn = { value: 0 };
  }
  *survey() {
    const g = (this.g = new Float32Array(NX * NZ));
    const xs = Float64Array.from({ length: NX }, (_, i) => X0 + i * STEP);
    const hills = surveyLine(
      xs.map((x) => x * 0.035),
      3.1,
      3,
    );
    const bumps = surveyLine(
      xs.map((x) => x * 0.16),
      7.7,
      3,
    );
    const grains = surveyLine(
      xs.map((x) => x * 0.8),
      1.3,
    );
    for (let k = 0, n = 0; k < NZ; k++) {
      const z = Z0 + k * STEP,
        a = hills(z * 0.035),
        b = bumps(z * 0.16),
        c = grains(z * 0.8);
      for (let i = 0; i < NX; i++) g[n++] = raw(xs[i], z, a[i], b[i], c[i]);
      if (k % 24 === 23) yield;
    }
  }
  y(x, z) {
    x = clamp((x - X0) / STEP, 0, NX - 1.001);
    z = clamp((z - Z0) / STEP, 0, NZ - 1.001);
    const i = x | 0,
      k = z | 0,
      u = x - i,
      v = z - k,
      n = i + k * NX,
      g = this.g;
    return (g[n] * (1 - u) + g[n + 1] * u) * (1 - v) + (g[n + NX] * (1 - u) + g[n + NX + 1] * u) * v;
  }
  snap(p, n) {
    const x = p.x,
      z = p.z,
      h = this.y(x, z),
      a = this.y(x + 0.3, z) - this.y(x - 0.3, z),
      b = this.y(x, z + 0.3) - this.y(x, z - 0.3),
      l = Math.hypot(a, 0.6, b);
    p.y = h;
    n.x = -a / l;
    n.y = 0.6 / l;
    n.z = -b / l;
  }
  *tiles() {
    const S = 18,
      near = [
        [0, 33, 34],
        [0, 6, 16],
        [74, 0, 22],
        [122, 6, 18],
        [120, 62, 24],
        [66, 70, 10],
        [30, 96, 12],
        [52, 22, 8],
      ];
    const mat = (this.mat = earth(this.look, {
      kind: 'flat',
      wet: 0.25,
      key: 'land',
      uniforms: { uTrail: this.trail, uTrailOn: this.trailOn },
      head: 'uniform sampler2D uTrail;uniform float uTrailOn;',
      extra: `float deep=smoothstep(-6.,-1.2,vW.y);extraO*=mix(.0,1.,deep);diffuseColor.rgb*=mix(.04,1.,deep);diffuseColor.rgb*=1.55;
if(uTrailOn>.001){vec2 t=(vW.xz-vec2(${PLACE.forage[0]}.,${PLACE.forage[1]}.))/52.+.5;if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){vec2 s=texture2D(uTrail,t).rg;float a=1.-exp(-s.x*2.4),b=1.-exp(-s.y*1.6);glow+=(vec3(.10,.62,.70)*a*a*.55+vec3(.05,.16,.32)*b*.16)*uTrailOn*(.55+.6*soilH);diffuseColor.rgb*=1.-.35*a*uTrailOn;}}`,
    }));
    let c = 0;
    for (let z = Z0; z < Z1; z += S)
      for (let x = X0; x < X1; x += S) {
        const cx = x + S / 2,
          cz = z + S / 2,
          d = Math.min(...near.map(([a, b, r]) => Math.hypot(cx - a, cz - b) - r)),
          n = d < 8 ? 44 : d < 26 ? 16 : 7;
        const m = new T.Mesh(this.tile(x, z, S, n), mat);
        m.receiveShadow = true;
        m.castShadow = false;
        this.group.add(m);
        if (++c % 3 === 0 || n > 20) yield;
      }
  }
  tile(x0, z0, S, n) {
    const W = n + 3,
      P = new Float32Array(W * W * 3),
      N = new Float32Array(W * W * 3),
      I = [],
      s = S / n;
    for (let k = 0, q = 0; k < W; k++)
      for (let i = 0; i < W; i++, q += 3) {
        const edge = i === 0 || k === 0 || i === W - 1 || k === W - 1,
          x = x0 + clamp(i - 1, 0, n) * s,
          z = z0 + clamp(k - 1, 0, n) * s,
          e = Math.max(0.3, s * 0.5);
        P[q] = x;
        P[q + 1] = this.y(x, z) - (edge ? 1.2 : 0);
        P[q + 2] = z;
        const a = (this.y(x + e, z) - this.y(x - e, z)) / (2 * e),
          b = (this.y(x, z + e) - this.y(x, z - e)) / (2 * e),
          l = Math.hypot(a, 1, b);
        N[q] = -a / l;
        N[q + 1] = 1 / l;
        N[q + 2] = -b / l;
      }
    for (let k = 0; k < W - 1; k++)
      for (let i = 0; i < W - 1; i++) {
        const a = k * W + i;
        I.push(a, a + W, a + 1, a + 1, a + W, a + W + 1);
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(P, 3));
    g.setAttribute('normal', new T.BufferAttribute(N, 3));
    g.setIndex(I);
    g.computeBoundingSphere();
    return g;
  }

  /* loose things on the ground, sorted into square cells so that whole cells can be skipped */
  scatter(geo, mat, list, { shadow = true, cell = 40, from = null } = {}) {
    const bins = new Map();
    for (const o of list) {
      const k = Math.floor(o.x / cell) + '_' + Math.floor(o.z / cell);
      (bins.get(k) || bins.set(k, []).get(k)).push(o);
    }
    const M = new T.Matrix4(),
      q = new T.Quaternion(),
      p = new T.Vector3(),
      s = new T.Vector3(),
      C = new T.Color(),
      out = [];
    for (const b of bins.values()) {
      const m = new T.InstancedMesh(geo, mat, b.length);
      b.forEach((o, i) => {
        M.compose(p.set(o.x, o.y, o.z), o.q || q.identity(), s.set(o.sx || o.s, o.sy || o.s, o.sz || o.s));
        m.setMatrixAt(i, M);
        m.setColorAt(i, C.setRGB(...(o.c || [1, 1, 1])));
      });
      m.castShadow = shadow;
      m.receiveShadow = true;
      m.computeBoundingSphere();
      this.group.add(m);
      out.push(m);
      if (from)
        this.lod.push({
          m: thrifty(m),
          from,
          c: m.boundingSphere.center.clone(),
          r: m.boundingSphere.radius,
        });
    }
    return out;
  }
  // patches far from the camera use simpler stones, clods and grass; k is how many pixels one ant's length covers at a distance of 1
  detail(cam, k) {
    for (const { m, from, c, r } of this.lod) {
      const px = k / Math.max(1, c.distanceTo(cam) - r),
        n = from.findIndex((v) => px > v);
      m.level = n < 0 ? from.length : n;
      m.shade = Math.min(m.level + 1, from.length);
    }
  }
  *dress(quality = 1) {
    const R = rng(11),
      pick = (a) => a[(R() * a.length) | 0],
      spot = () => [mix(X0 + 6, X1 - 6, R()), mix(Z0 + 6, Z1 - 6, R())],
      E = new T.Euler(),
      hug = (yaw, tilt = 0.3) =>
        new T.Quaternion().setFromEuler(E.set((R() - 0.5) * tilt, yaw, (R() - 0.5) * tilt));
    const focus = [
        [0, 33, 34, 30],
        [0, 8, 14, 14],
        [74, 0, 22, 18],
        [122, 6, 14, 14],
        [120, 62, 24, 24],
        [66, 70, 9, 9],
        [30, 96, 9, 9],
      ],
      close = () => {
        const f = pick(focus);
        return [f[0] + (R() - 0.5) * 2 * f[2] * 1.25, f[1] + (R() - 0.5) * 2 * f[3]];
      };
    // stones
    const stone = [1, 2, 3].map((s) => levels([3, 2, 1].map((n) => rock(s, n)))),
      clod = [4, 5].map((s) => levels([2, 1, 0].map((n) => rock(s, n, 0.32)))),
      crumb = levels([1, 0].map((n) => rock(5, n, 0.32))),
      crumbs = [],
      stoneMat = pebbleMaterial(),
      clodMat = earth(this.look, {
        kind: 'tri',
        scale: 0.23,
        local: true,
        key: 'clod',
        extra: 'diffuseColor.rgb*=1.5;',
      });
    const inName = (x, z) => Math.abs(x) < 29 && Math.abs(z - 33) < 13,
      holeNear = (x, z) => HOLES.some(([a, b, r]) => Math.hypot(x - a, z - b) < r * 1.9),
      onTrail = (x, z) => ROAD.off(x, z) < 1.7;
    for (const g of stone) {
      const l = [];
      for (let i = 0; i < 330 * quality; i++) {
        const [x, z] = i % 3 ? close() : spot(),
          s = 0.16 + 1.35 * R() ** 5 + (open(x, z) > 1 ? R() * 1.1 : 0);
        if (holeNear(x, z) || onTrail(x, z) || (inName(x, z) && s > 0.22) || inWord(x, z)) continue;
        const t = R(),
          c =
            t < 0.4
              ? [0.52, 0.43, 0.33]
              : t < 0.7
                ? [0.36, 0.33, 0.31]
                : t < 0.9
                  ? [0.62, 0.55, 0.46]
                  : [0.42, 0.22, 0.14];
        l.push({
          x,
          z,
          y: this.y(x, z) + s * 0.12,
          sx: s,
          sy: s * (0.6 + R() * 0.3),
          sz: s * (0.75 + R() * 0.4),
          q: hug(R() * 9),
          c: tone(c, 0.7 + R() * 0.5),
        });
      }
      this.scatter(g, stoneMat, l, { from: [40, 14] });
      yield;
    }
    for (const g of clod) {
      const l = [];
      for (let i = 0; i < 1500 * quality; i++) {
        const [x, z] = close(),
          s = 0.07 + 0.34 * R() ** 4;
        if (holeNear(x, z) || (onTrail(x, z) && s > 0.1) || (inName(x, z) && s > 0.14)) continue;
        l.push({
          x,
          z,
          y: this.y(x, z) + s * 0.3,
          s,
          q: hug(R() * 9, 6),
          c: tone([1, 1, 1], 0.8 + R() * 0.4),
        });
      }
      // the crater: pellets the workers carried up, one at a time
      for (const [hx, hz, r, , wide] of HOLES)
        for (let i = 0; i < (wide > 5 ? 1500 : 320) * quality; i++) {
          const a = R() * TAU,
            d = r * 1.35 + wide * 1.25 * Math.abs(R() + R() - 0.75),
            x = hx + Math.cos(a) * d,
            z = hz + Math.sin(a) * d,
            s = 0.09 + 0.15 * R();
          if (onTrail(x, z) && R() < 0.8) continue;
          l.push({
            x,
            z,
            y: this.y(x, z) + s * 0.5 * R(),
            s,
            q: hug(R() * 9, 6),
            c: tone([1.25, 0.98, 0.74], 0.8 + R() * 0.45),
          });
        }
      crumbs.push(...l.filter((o) => o.s < 0.2));
      this.scatter(
        g,
        clodMat,
        l.filter((o) => o.s >= 0.2),
        { cell: 24, from: [90, 34] },
      );
      yield;
    }
    this.scatter(crumb, clodMat, crumbs, { cell: 24, from: [100] });
    // sand
    {
      const g = rock(9, 0, 0.2),
        l = [];
      for (let i = 0; i < 8000 * quality; i++) {
        const [x, z] = close(),
          s = 0.025 + 0.045 * R();
        if (holeNear(x, z)) continue;
        const t = R();
        l.push({
          x,
          z,
          y: this.y(x, z) + s * 0.5,
          s,
          q: hug(R() * 9, 6),
          c: (t < 0.5 ? [0.5, 0.36, 0.22] : t < 0.8 ? [0.75, 0.66, 0.52] : [0.3, 0.2, 0.13]).map(
            (v, _, a) => v * (0.7 + ((((x * 7.3) % 1) + 1) % 1) * 0.6),
          ),
        });
      }
      this.scatter(g, stoneMat, l, { shadow: false });
      yield;
    }
    // grass
    const blades = [0.2, 0.5, 0.9].map((bend, i) => levels([12, 4 + i].map((n) => blade(i + 1, bend, n)))),
      grass = leafy({ color: '#ffffff', rough: 0.42, sway: 0.9, back: 1.35, key: 'grass' });
    for (const g of blades) {
      const l = [];
      for (let i = 0; i < 1700 * quality; i++) {
        let [x, z] = spot();
        const d = open(x, z);
        if (d < 1.5 + R() * 2) continue;
        if (d > 24 && R() < 0.45) continue;
        const h = (9 + 17 * R() + (d > 10 ? 8 * R() : 0)) * smooth(0, 7, d + 2),
          t = R(),
          dry = R() < 0.13;
        l.push({
          x,
          z,
          y: this.y(x, z) - 0.3,
          sx: 0.55 + R() * 0.75,
          sy: h,
          sz: h,
          q: hug(R() * TAU, 0.25),
          c: dry ? [0.62, 0.5, 0.24] : [mix(0.13, 0.27, t), mix(0.3, 0.42, t), mix(0.03, 0.07, t)],
        });
      }
      for (const m of this.scatter(g, grass, l, { cell: 45, from: [34] })) m.boundingSphere.radius += 3;
      yield;
    }
    // clover, dry leaves, twigs
    {
      const { leaf, stalk } = clover(),
        l = [],
        st = [],
        cm = leafy({
          color: '#ffffff',
          rough: 0.55,
          sway: 0.15,
          back: 1.2,
          key: 'clover',
          cut: 'float vv=abs(vL.x-.5)*2.;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.9+.04,smoothstep(.09,.0,abs(vL.y-.45-vv*.25))*smoothstep(1.,.5,vv)*.7);',
        });
      for (let i = 0; i < 420 * quality; i++) {
        const [x, z] = spot(),
          d = open(x, z);
        if (d < 1 || d > 22) continue;
        const h = 3 + 5 * R(),
          s = 1.5 + 1.7 * R(),
          q = hug(R() * TAU, 0.5),
          y = this.y(x, z),
          t = R(),
          c = [mix(0.08, 0.15, t), mix(0.23, 0.34, t), mix(0.03, 0.06, t)];
        l.push({ x, z, y: y + h, s, q, c });
        st.push({ x, z, y: y - 0.2, sx: 1, sy: h + 0.2, sz: 1, c: [0.2, 0.3, 0.08] });
      }
      this.scatter(leaf, cm, l, { cell: 50 });
      this.scatter(stalk, cm, st, { cell: 50 });
      yield;
    }
    {
      const dead = leafy({ color: '#ffffff', rough: 0.75, veins: 0.5, dry: 0.75, back: 0.7, key: 'dead' }),
        l = [];
      for (let i = 0; i < 110 * quality; i++) {
        const [x, z] = spot(),
          d = open(x, z);
        if (d < 2) continue;
        const s = 5 + 8 * R();
        l.push({
          x,
          z,
          y: this.y(x, z) + 0.5,
          s,
          q: new T.Quaternion().setFromEuler(new T.Euler((R() - 0.5) * 0.7, R() * TAU, (R() - 0.5) * 0.7)),
          c: [
            [0.42, 0.22, 0.08],
            [0.5, 0.31, 0.12],
            [0.3, 0.15, 0.07],
          ][(R() * 3) | 0],
        });
      }
      this.scatter(
        leafGeo({ len: 1, wide: 0.46, curl: 0.5, fold: 0.35, wave: 0.06, seed: 3, nx: 12, ny: 18 }),
        dead,
        l,
        { cell: 60 },
      );
      yield;
      const tw = twig(),
        l2 = [];
      for (let i = 0; i < 120 * quality; i++) {
        const [x, z] = spot();
        if (open(x, z) < 1) continue;
        const s = 5 + 12 * R();
        l2.push({
          x,
          z,
          y: this.y(x, z) + 0.25,
          sx: s,
          sy: s * (0.5 + R() * 0.5),
          sz: s * (0.5 + R() * 0.5),
          q: hug(R() * TAU, 0.15),
          c: tone([0.32, 0.22, 0.15], 0.6 + R() * 0.7),
        });
      }
      this.scatter(tw, barkMaterial(), l2, { cell: 60 });
      yield;
    }
  }
}
// A road the animals keep to: a curve you can ask "where am I after s units?"
export class Road {
  constructor(pts, step = 0.5) {
    const c = new T.CatmullRomCurve3(
        pts.map(([x, z]) => new T.Vector3(x, 0, z)),
        false,
        'centripetal',
      ),
      L = c.getLength();
    this.len = L;
    this.n = Math.ceil(L / step);
    this.step = L / this.n;
    this.p = c.getSpacedPoints(this.n);
  }
  at(s, o) {
    s = clamp(s / this.step, 0, this.n - 0.001);
    const i = s | 0,
      k = s - i,
      a = this.p[i],
      b = this.p[i + 1];
    o.x = mix(a.x, b.x, k);
    o.z = mix(a.z, b.z, k);
    o.dx = (b.x - a.x) / this.step;
    o.dz = (b.z - a.z) / this.step;
    return o;
  }
  near(x, z) {
    let m = 1e9,
      k = 0;
    for (let i = 0; i <= this.n; i++) {
      const p = this.p[i],
        q = (p.x - x) ** 2 + (p.z - z) ** 2;
      if (q < m) {
        m = q;
        k = i;
      }
    }
    return [k * this.step, Math.sqrt(m)];
  }
  off(x, z) {
    return this.near(x, z)[1];
  }
}
export const ROAD = new Road([
  [0, 0.6],
  [-1.4, 5],
  [1.6, 11],
  [10, 15],
  [22, 13.6],
  [36, 16.5],
  [52, 14.5],
  [70, 17],
]); // the leafcutters' way home

/* ---------- geometry ---------- */
export function rock(seed, detail, rough = 0.2) {
  const g = new T.IcosahedronGeometry(1, detail === 3 ? 4 : detail === 2 ? 2 : detail),
    P = g.attributes.position,
    R = rng(seed),
    cuts = Array.from({ length: detail > 2 ? 9 : 5 }, () => {
      const v = new T.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize();
      return [v.x, v.y, v.z, 0.62 + R() * 0.3];
    }),
    smoothN = new Map();
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i),
      y = P.getY(i),
      z = P.getZ(i),
      r = 1 + rough * fbm(x * 1.6 + seed * 9, y * 1.6, z * 1.6, 3);
    for (const [a, b, c, d] of cuts) {
      const k = x * a + y * b + z * c;
      if (k * r > d) r = mix(r, d / k, 0.8);
    }
    P.setXYZ(i, x * r, y * r, z * r);
  }
  g.computeVertexNormals();
  const N = g.attributes.normal,
    key = (i) => [P.getX(i), P.getY(i), P.getZ(i)].map((v) => Math.round(v * 1e3)).join();
  for (let i = 0; i < P.count; i++) {
    const k = key(i),
      s = smoothN.get(k) || smoothN.set(k, [0, 0, 0]).get(k);
    s[0] += N.getX(i);
    s[1] += N.getY(i);
    s[2] += N.getZ(i);
  }
  for (let i = 0; i < P.count; i++) {
    const s = smoothN.get(key(i)),
      l = Math.hypot(...s) || 1;
    N.setXYZ(i, s[0] / l, s[1] / l, s[2] / l);
  }
  return g;
}
export function pebbleMaterial() {
  const m = new T.MeshStandardMaterial({ roughness: 0.62 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vO;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvO=position;\n#ifdef USE_INSTANCING\nvO+=instanceMatrix[3].xyz*3.;\n#endif',
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vO;\n' +
          `float wn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define Q(o) fract(sin(dot(i+o,vec3(12.9898,78.233,37.719)))*43758.5453)
return mix(mix(mix(Q(vec3(0)),Q(vec3(1,0,0)),f.x),mix(Q(vec3(0,1,0)),Q(vec3(1,1,0)),f.x),f.y),mix(mix(Q(vec3(0,0,1)),Q(vec3(1,0,1)),f.x),mix(Q(vec3(0,1,1)),Q(vec3(1)),f.x),f.y),f.z);}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>\nfloat a=wn(vO*3.),b=wn(vO*14.),c=wn(vO*38.);diffuseColor.rgb*=.62+.5*a;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.07,.06),smoothstep(.62,.8,b)*.55);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.74,.66),smoothstep(.72,.85,c)*.5);`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=roughness+.25*(b-.5);');
  };
  return m;
}
function barkMaterial() {
  const m = new T.MeshStandardMaterial({ roughness: 0.85 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vL;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=uv;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec2 vL;' +
          dirt.NOISE +
          'float ln2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}',
      )
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\nfloat f=ln2(vec2(vL.x*26.,vL.y*9.));diffuseColor.rgb*=.5+.95*f;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.36,.24),smoothstep(.62,.8,ln2(vL*vec2(9.,14.)))*.5);',
      );
  };
  return m;
}
export function blade(seed, bend, n = 12) {
  const P = [],
    N = [],
    U = [],
    I = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      w = 0.5 * Math.pow(1 - t, 0.55) * (0.75 + 0.5 * t),
      a = bend * t * t * 1.25,
      y = t - 0.32 * bend * t * t * t,
      z = bend * 0.55 * t * t;
    for (const s of [-1, 0, 1]) {
      P.push(s * w + 0.06 * Math.sin(t * 5 + seed), y, z + (s ? 0.012 : 0));
      const l = Math.hypot(s * 0.45, 1);
      N.push((s * 0.45) / l, -Math.sin(a) / l, Math.cos(a) / l);
      U.push(s * 0.5 + 0.5, t);
    }
  }
  for (let i = 0; i < n; i++)
    for (let s = 0; s < 2; s++) {
      const a = i * 3 + s;
      I.push(a, a + 1, a + 3, a + 1, a + 4, a + 3);
    }
  return geom(P, N, U, I);
}
const geom = (P, N, U, I) => {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  if (N) g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  if (U) g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  if (!N) g.computeVertexNormals();
  return g;
};
// a leaf along +z, lying roughly flat
export function leafGeo({
  len = 10,
  wide = 4,
  curl = 0.3,
  fold = 0.25,
  wave = 0.02,
  teeth = 0,
  seed = 1,
  nx = 16,
  ny = 30,
  tip = 0.8,
  droop = 0,
} = {}) {
  const P = [],
    U = [],
    I = [];
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      const v = j / ny,
        u = (i / nx) * 2 - 1,
        saw = teeth ? 1 + 0.045 * (((v * teeth) % 1) - 0.5) * smooth(0.75, 1, Math.abs(u)) : 1,
        w = wide * Math.pow(Math.sin(Math.PI * Math.pow(clamp(v, 0.001, 0.999), tip)), 0.8) * saw,
        x = u * w,
        a = Math.abs(u);
      P.push(
        x * Math.cos(fold * a),
        Math.sin(fold) * a * w * 0.8 +
          curl * len * (v * (1 - v) * 1.1) -
          droop * len * v * v +
          wave * len * noise(u * 1.8 + seed, v * 5, seed) * a,
        v * len,
      );
      U.push(i / nx, v);
    }
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i;
      I.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2);
    }
  return geom(P, null, U, I);
}
function clover() {
  const P = [],
    U = [],
    I = [];
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * TAU,
      b = P.length / 3;
    for (let j = 0; j <= 9; j++)
      for (let i = 0; i <= 8; i++) {
        const v = j / 9,
          u = (i / 8) * 2 - 1,
          w = 0.52 * Math.pow(Math.sin(Math.PI * Math.min(1, v * 0.72 + 0.02)), 0.75),
          x = u * w,
          notch = v > 0.85 ? (1 - Math.abs(u)) * (v - 0.85) * 0.9 : 0,
          r = v - notch,
          y = 0.16 * r * r + 0.16 * Math.abs(u) * w;
        P.push(x * Math.cos(a) + r * Math.sin(a), y, -x * Math.sin(a) + r * Math.cos(a));
        U.push(i / 8, v);
      }
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 8; i++) {
        const q = b + j * 9 + i;
        I.push(q, q + 9, q + 1, q + 1, q + 9, q + 10);
      }
  }
  const s = new T.CylinderGeometry(0.07, 0.1, 1, 6, 4);
  s.translate(0, 0.5, 0);
  return { leaf: geom(P, null, U, I), stalk: s };
}
function twig() {
  const c = new T.CatmullRomCurve3(
    [
      [-0.5, 0, 0],
      [-0.2, 0.02, 0.03],
      [0.05, 0, 0.01],
      [0.3, 0.03, -0.03],
      [0.5, 0.01, 0],
    ].map((p) => new T.Vector3(...p)),
  );
  return new T.TubeGeometry(c, 24, 0.028, 8);
}
// a bite of leaf: straight where the last cut was, round where this one went
export function biteGeo(seed = 1, n = 14) {
  const R = rng(seed),
    P = [],
    U = [],
    I = [],
    ex = 1 + (R() - 0.5) * 0.3;
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      const v = j / n,
        u = (i / n) * 2 - 1,
        w = Math.sqrt(1 - Math.pow(v * 0.96, 2.2)) * 0.56 * ex,
        x = u * w * (1 + 0.05 * Math.sin(v * 21)),
        y = v * 0.92;
      P.push(x, y, 0.12 * Math.sin(u * 1.6 + seed) * v + 0.16 * u * u * v - 0.05 * v);
      U.push(0.5 + (u * 0.3 + seed * 0.13) * ex, 0.22 + v * 0.42);
    }
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i;
      I.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1);
    }
  return geom(P, null, U, I);
}
