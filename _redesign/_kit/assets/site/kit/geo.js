/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Making things: small shape tools that every world shares.
import * as T from './three.min.js';
import { clamp, mix, noise, fbm, rng, nets, TAU } from './shape.js';

export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  col = (c) => new T.Color(c);
// paint a whole piece one colour, so many pieces can be joined and drawn in one go. rough and metal travel along in "aM"
export function paint(g, c, rough = 0.7, metal = 0, glow = 0) {
  const n = g.attributes.position.count,
    k = c.isColor ? c : new T.Color(c),
    a = new Float32Array(n * 3),
    b = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    a[i * 3] = k.r;
    a[i * 3 + 1] = k.g;
    a[i * 3 + 2] = k.b;
    b[i * 3] = rough;
    b[i * 3 + 1] = metal;
    b[i * 3 + 2] = glow;
  }
  g.setAttribute('color', new T.BufferAttribute(a, 3));
  g.setAttribute('aM', new T.BufferAttribute(b, 3));
  return g;
}
export function at(g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) {
  if (Array.isArray(s)) g.scale(...s);
  else if (s !== 1) g.scale(s, s, s);
  if (rx) g.rotateX(rx);
  if (ry) g.rotateY(ry);
  if (rz) g.rotateZ(rz);
  if (x || y || z) g.translate(x, y, z);
  return g;
}
export function join(list) {
  // one mesh out of many, whatever they carry
  list = list
    .flat(9)
    .filter(Boolean)
    .map((g) =>
      g.index
        ? g
        : (() => {
            const n = g.attributes.position.count,
              i = new Uint32Array(n);
            for (let k = 0; k < n; k++) i[k] = k;
            g.setIndex(new T.BufferAttribute(i, 1));
            return g;
          })(),
    );
  const keep = ['position', 'normal', 'uv', 'color', 'aM'];
  let nv = 0,
    ni = 0;
  for (const g of list) {
    nv += g.attributes.position.count;
    ni += g.index.count;
  }
  const has = keep.filter((k) => list.some((g) => g.attributes[k])),
    out = new T.BufferGeometry(),
    A = {};
  for (const k of has) A[k] = new Float32Array(nv * (k === 'uv' ? 2 : 3));
  const I = new Uint32Array(ni);
  let v = 0,
    o = 0;
  for (const g of list) {
    const c = g.attributes.position.count;
    for (const k of has) {
      const s = k === 'uv' ? 2 : 3;
      if (g.attributes[k]) A[k].set(g.attributes[k].array, v * s);
      else if (k === 'color') A[k].fill(1, v * 3, (v + c) * 3);
      else if (k === 'aM') for (let i = v; i < v + c; i++) A[k][i * 3] = 0.7;
    }
    const x = g.index.array;
    for (let i = 0; i < x.length; i++) I[o + i] = x[i] + v;
    o += x.length;
    v += c;
    g.dispose();
  }
  for (const k of has) out.setAttribute(k, new T.BufferAttribute(A[k], k === 'uv' ? 2 : 3));
  out.setIndex(new T.BufferAttribute(I, 1));
  return out;
}
// the material that reads those painted colours
export function painted({
  vary = 0,
  vert = '',
  vhead = '',
  frag = '',
  head = '',
  uniforms = {},
  side = T.FrontSide,
  coat = 0,
  key = '',
  glow = 1,
  flat = false,
} = {}) {
  const m = new T.MeshPhysicalMaterial({
    vertexColors: true,
    side,
    clearcoat: coat,
    clearcoatRoughness: 0.15,
    roughness: 1,
    metalness: 1,
    flatShading: flat,
  });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec3 aM;varying vec3 vM,vO,vWp;varying float vK;' + vhead,
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvM=aM;vO=position;vK=0.;\n#ifdef USE_INSTANCING\nvK=fract(sin(dot(instanceMatrix[3].xyz,vec3(12.98,78.23,37.72)))*43758.5);\n#endif\n' +
          vert,
      )
      .replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvWp=(modelMatrix*q).xyz;}',
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vM,vO,vWp;varying float vK;vec3 glowC=vec3(0.);' + head,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>\nfloat pr=vM.x,pm=vM.y;glowC=diffuseColor.rgb*vM.z*${Number(glow).toFixed(3)};${vary ? `diffuseColor.rgb*=1.+${vary.toFixed(3)}*(vK*2.-1.);` : ''}${frag}`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(pr,.03,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=pm;')
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glowC;',
      );
  };
  m.customProgramCacheKey = () => ['painted', vary, vert, vhead.length, frag, head.length, glow, key].join();
  return m;
}
export const box = (w, h, d, r = 0, seg = 2) => {
  // a block with worn edges
  if (!r) return new T.BoxGeometry(w, h, d);
  const g = new T.BoxGeometry(1, 1, 1, seg * 2 + 1, seg * 2 + 1, seg * 2 + 1),
    p = g.attributes.position,
    n = g.attributes.normal,
    h2 = [w / 2, h / 2, d / 2],
    k = seg * 2 + 1;
  r = Math.min(r, ...h2);
  const c = V(),
    e = V();
  const f = (t, half) => {
    const i = Math.round((t + 0.5) * k);
    if (i <= seg) return [-half + r, -(1 - i / seg)];
    if (i >= k - seg) return [half - r, 1 - (k - i) / seg];
    return [0, 0];
  };
  for (let i = 0; i < p.count; i++) {
    const a = [p.getX(i), p.getY(i), p.getZ(i)].map((t, j) => f(t, h2[j]));
    c.set(a[0][0], a[1][0], a[2][0]);
    e.set(...a.map((q) => Math.tan((q[1] * Math.PI) / 4))).normalize();
    p.setXYZ(i, c.x + e.x * r, c.y + e.y * r, c.z + e.z * r);
    n.setXYZ(i, e.x, e.y, e.z);
  }
  return g;
};
export const ball = (r = 1, a = 24, b = 16) => new T.SphereGeometry(r, a, b),
  can = (r1, r2, h, n = 20, open = false) => new T.CylinderGeometry(r1, r2, h, n, 1, open),
  ring = (R, r, a = 32, b = 12) => new T.TorusGeometry(R, r, b, a),
  turn = (pts, n = 32) =>
    new T.LatheGeometry(
      pts.map((p) => new T.Vector2(Math.max(p[0], 1e-4), p[1])),
      n,
    );
// a pipe through points; r can be a number or a function of 0..1 along it
export function pipe(pts, r = 0.1, sides = 8, steps = pts.length * 4, closed = false) {
  const c = new T.CatmullRomCurve3(
      pts.map((p) => (p.isVector3 ? p : V(...p))),
      closed,
      'centripetal',
    ),
    n = steps,
    f = c.computeFrenetFrames(n, closed),
    P = [],
    N = [],
    U = [],
    I = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      p = c.getPointAt(t),
      R = typeof r === 'function' ? r(t) : r,
      a = f.normals[i],
      b = f.binormals[i];
    for (let j = 0; j <= sides; j++) {
      const q = (j / sides) * TAU,
        x = Math.cos(q),
        y = Math.sin(q),
        nx = a.x * x + b.x * y,
        ny = a.y * x + b.y * y,
        nz = a.z * x + b.z * y;
      P.push(p.x + nx * R, p.y + ny * R, p.z + nz * R);
      N.push(nx, ny, nz);
      U.push(j / sides, t);
    }
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < sides; j++) {
      const a = i * (sides + 1) + j,
        b = a + sides + 1;
      I.push(a, a + 1, b, a + 1, b + 1, b);
    }
  return geo(P, N, I, U);
}
export function geo(P, N, I, U) {
  const g = new T.BufferGeometry(),
    f = (a) => (a instanceof Float32Array ? a : new Float32Array(a));
  g.setAttribute('position', new T.BufferAttribute(f(P), 3));
  if (I) g.setIndex(new T.BufferAttribute(I instanceof Uint32Array ? I : new Uint32Array(I), 1));
  if (U) g.setAttribute('uv', new T.BufferAttribute(f(U), 2));
  else g.setAttribute('uv', new T.BufferAttribute(new Float32Array((P.length / 3) * 2), 2));
  if (N) g.setAttribute('normal', new T.BufferAttribute(f(N), 3));
  else g.computeVertexNormals();
  return g;
}
export const blob = (f, min, max, cell) => {
  const m = nets(f, min, max, cell);
  return geo(m.pos, m.nor, m.idx);
}; // a solid from a distance function
export function sheet(nx, ny, f) {
  const P = [],
    U = [],
    I = [];
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      const p = f(i / nx, j / ny);
      P.push(p[0], p[1], p[2]);
      U.push(i / nx, j / ny);
    }
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i,
        b = a + nx + 1;
      I.push(a, a + 1, b, a + 1, b + 1, b);
    }
  return geo(P, null, I, U);
}
export function rock(seed = 1, detail = 3, rough = 0.35, flat = 0.8) {
  const g = T.mergeVertices(
      (() => {
        const s = new T.IcosahedronGeometry(1, detail);
        s.deleteAttribute('uv');
        s.deleteAttribute('normal');
        return s;
      })(),
      1e-4,
    ),
    p = g.attributes.position,
    r = rng(seed * 977),
    cuts = Array.from({ length: 9 }, () => {
      const a = r() * TAU,
        z = r() * 2 - 1,
        k = Math.sqrt(1 - z * z);
      return [Math.cos(a) * k, z, Math.sin(a) * k, 0.62 + r() * 0.3];
    });
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      k = 1 + rough * fbm(x * 1.5 + seed * 7, y * 1.5, z * 1.5, 4);
    for (const c of cuts) {
      const d = x * c[0] + y * c[1] + z * c[2];
      if (d * k > c[3]) k = mix(k, c[3] / d, 0.8);
    }
    p.setXYZ(i, x * k, y * k * flat, z * k);
  }
  g.computeVertexNormals();
  g.setAttribute('uv', new T.BufferAttribute(new Float32Array(p.count * 2), 2));
  return g;
}

/* many copies of one thing */
const M = new T.Matrix4(),
  Q = new T.Quaternion(),
  E = new T.Euler(),
  PP = V(),
  SS = V(),
  C = new T.Color();
export class Many {
  constructor(g, mat, n, { shadow = true, receive = true, colours = false } = {}) {
    const m = (this.mesh = new T.InstancedMesh(g, mat, n));
    this.n = n;
    m.count = 0;
    m.castShadow = shadow;
    m.receiveShadow = receive;
    m.frustumCulled = false;
    if (colours) {
      m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3);
    }
  }
  put(x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, i = this.mesh.count) {
    if (i >= this.n) return -1;
    M.compose(PP.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), SS.set(sx, sy, sz));
    this.mesh.setMatrixAt(i, M);
    if (i >= this.mesh.count) this.mesh.count = i + 1;
    return i;
  }
  aim(x, y, z, dx, dy, dz, s = 1, ux = 0, uy = 1, uz = 0, i = this.mesh.count) {
    if (i >= this.n) return -1;
    face(Q, dx, dy, dz, ux, uy, uz);
    Array.isArray(s) ? SS.set(...s) : SS.set(s, s, s);
    M.compose(PP.set(x, y, z), Q, SS);
    this.mesh.setMatrixAt(i, M);
    if (i >= this.mesh.count) this.mesh.count = i + 1;
    return i;
  } // +z points along d
  set(i, m) {
    this.mesh.setMatrixAt(i, m);
    if (i >= this.mesh.count) this.mesh.count = i + 1;
  }
  tint(i, c) {
    this.mesh.setColorAt(i, c.isColor ? c : C.set(c));
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
  clear() {
    this.mesh.count = 0;
    return this;
  }
  done() {
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    return this;
  }
}
const X = V(),
  Y = V(),
  Z = V(),
  B = new T.Matrix4();
export function face(q, dx, dy, dz, ux = 0, uy = 1, uz = 0) {
  Z.set(dx, dy, dz).normalize();
  X.set(ux, uy, uz).cross(Z);
  if (X.lengthSq() < 1e-6) X.set(1, 0, 0).cross(Z);
  if (X.lengthSq() < 1e-6) X.set(0, 0, 1).cross(Z);
  X.normalize();
  Y.copy(Z).cross(X);
  return q.setFromRotationMatrix(B.makeBasis(X, Y, Z));
}
export const mesh = (g, m, { cast = true, receive = true } = {}) => {
  const o = new T.Mesh(g, m);
  o.castShadow = cast;
  o.receiveShadow = receive;
  return o;
};
// a path you can read by distance: p(s) is the place, d(s) the way it goes
export class Path {
  constructor(pts, closed = false) {
    this.c = new T.CatmullRomCurve3(
      pts.map((p) => (p.isVector3 ? p : V(...p))),
      closed,
      'centripetal',
    );
    this.c.arcLengthDivisions = Math.max(200, pts.length * 30);
    this.len = this.c.getLength();
    this.closed = closed;
  }
  p(s, o) {
    return this.c.getPointAt(this.closed ? (((s / this.len) % 1) + 1) % 1 : clamp(s / this.len), o);
  }
  d(s, o) {
    return this.c.getTangentAt(this.closed ? (((s / this.len) % 1) + 1) % 1 : clamp(s / this.len), o);
  }
}
// limbs: where a two-part limb bends so its end reaches a point
export function bend(a, c, l1, l2, pole, out = V()) {
  const d = X.copy(c).sub(a),
    L = clamp(d.length(), Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3);
  d.normalize();
  const k = (l1 * l1 - l2 * l2 + L * L) / (2 * L),
    h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
  Y.copy(pole).addScaledVector(d, -pole.dot(d));
  if (Y.lengthSq() < 1e-8) Y.set(0, 1, 0);
  Y.normalize();
  return out.copy(a).addScaledVector(d, k).addScaledVector(Y, h);
}
// a picture painted by code, for signs, screens and pages
export function drawn(w, h, f, { mips = true, data = false } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  f(x, w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = data ? T.NoColorSpace : T.SRGBColorSpace;
  t.anisotropy = 8;
  t.generateMipmaps = mips;
  t.minFilter = mips ? T.LinearMipmapLinearFilter : T.LinearFilter;
  t.ctx = x;
  t.repaint = (g) => {
    (g || f)(x, w, h);
    t.needsUpdate = true;
  };
  return t;
}
