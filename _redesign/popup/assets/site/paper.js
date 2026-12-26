/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Card, scissors and folds. Every pop-up here is a set of flat, stiff pieces joined at creases, and every position is worked
// out from one number: the angle between the two pages. Nothing stretches, so when the book shuts it all lies flat.
import * as T from './kit/three.min.js';
import { TAU, clamp } from './kit/shape.js';
import { V, join } from './kit/geo.js';
import { solid } from './kit/letters.js';

const PI = Math.PI;
export const EDGE = '#fbf6ea';

/* shapes, as lists of points */
export const circle = (x, y, r, n = 44, ry = r) =>
  Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * TAU), y + ry * Math.sin((i / n) * TAU)]);
export const arc = (x, y, r, a, b, n = 24, ry = r) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = ((a + ((b - a) * i) / n) * PI) / 180;
    return [x + r * Math.cos(t), y + ry * Math.sin(t)];
  });
export const rect = (x, y, w, h) => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];
export const round = (x, y, w, h, r, n = 6) => [
  ...arc(x + w - r, y + r, r, -90, 0, n),
  ...arc(x + w - r, y + h - r, r, 0, 90, n),
  ...arc(x + r, y + h - r, r, 90, 180, n),
  ...arc(x + r, y + r, r, 180, 270, n),
];
export const star = (x, y, R, r, n, turn = PI / 2) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const q = i % 2 ? r : R,
      a = turn + (i * PI) / n;
    return [x + q * Math.cos(a), y + q * Math.sin(a)];
  });
export const move = (p, x, y, a = 0, s = 1) => {
  const c = Math.cos(a) * s,
    k = Math.sin(a) * s;
  return p.map(([u, v]) => [x + u * c - v * k, y + u * k + v * c]);
};
export const smoothed = (p, n = 6) => {
  const c = new T.CatmullRomCurve3(
    p.map((q) => V(q[0], q[1])),
    true,
    'centripetal',
  );
  return c
    .getPoints(p.length * n)
    .slice(0, -1)
    .map((q) => [q.x, q.y]);
};
export const strip = (pts, w) => {
  const a = [],
    b = [];
  pts.forEach((p, i) => {
    const q = pts[Math.max(0, i - 1)],
      r = pts[Math.min(pts.length - 1, i + 1)],
      l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1,
      k = typeof w === 'function' ? w(i / (pts.length - 1)) : w,
      nx = ((-(r[1] - q[1]) / l) * k) / 2,
      ny = (((r[0] - q[0]) / l) * k) / 2;
    a.push([p[0] + nx, p[1] + ny]);
    b.unshift([p[0] - nx, p[1] - ny]);
  });
  return a.concat(b);
};
// cut along the crease, keeping one side of it
export function half(p, side) {
  const out = [],
    ins = (q) => q[0] * side >= -1e-6;
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length],
      A = ins(a),
      B = ins(b);
    if (A) out.push(a);
    if (A !== B) {
      const t = a[0] / (a[0] - b[0]);
      out.push([0, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out.filter((q, i) => {
    const n = out[(i + 1) % out.length];
    return Math.hypot(q[0] - n[0], q[1] - n[1]) > 1e-5;
  });
}

/* pieces of card: coloured on the faces, white where the knife went */
export function colour(g, c, back = c, edge = EDGE) {
  const n = g.attributes.normal,
    a = new Float32Array(n.count * 3),
    F = new T.Color(c),
    B = new T.Color(back),
    E = new T.Color(edge);
  for (let i = 0; i < n.count; i++) {
    const z = n.getZ(i),
      k = z > 0.6 ? F : z < -0.6 ? B : E;
    a[i * 3] = k.r;
    a[i * 3 + 1] = k.g;
    a[i * 3 + 2] = k.b;
  }
  g.setAttribute('color', new T.BufferAttribute(a, 3));
  return g;
}
export function card(p, c, { z = 0, t = 0.055, holes = [], back, edge } = {}) {
  if (p.length < 3) return null;
  const s = new T.Shape(p.map((q) => new T.Vector2(q[0], q[1])));
  for (const h of holes) if (h.length > 2) s.holes.push(new T.Path(h.map((q) => new T.Vector2(q[0], q[1]))));
  const g = new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 1 });
  g.translate(0, 0, z);
  return colour(g, c, back, edge);
}
// one drawing that crosses the crease becomes two pieces: [left, right]. Each layer is [points, colour, options]
export function both(list) {
  return [-1, 1].map((s) => {
    const L = list
      .map(([p, c, o = {}]) => {
        const q = half(p, s);
        return q.length > 2
          ? card(q, c, { ...o, holes: (o.holes || []).map((h) => half(h, s)).filter((h) => h.length > 2) })
          : null;
      })
      .filter(Boolean);
    return L.length ? join(L) : null;
  });
}
export function word(
  text,
  {
    height,
    weight = 0.13,
    t = 0.055,
    z = 0,
    c = '#fff',
    gap = 0.3,
    x = 0,
    y = 0,
    crease = null,
    square = true,
    back,
  },
) {
  // cut letters. "crease" is how many of them stand left of the fold
  const s = solid(text, { height, weight, depth: t / height, bevel: 0, square, gap }),
    L = s.letters;
  let dx = x;
  if (crease != null) {
    const e = (l) => {
      l.g.computeBoundingBox();
      return l.g.boundingBox;
    };
    dx = -(e(L[crease - 1]).max.x + e(L[crease]).min.x) / 2;
  }
  const made = L.map((l) => {
    l.g.translate(dx, y, z + t / 2);
    return colour(l.g, c, back);
  });
  return crease == null ? join(made) : [join(made.slice(0, crease)), join(made.slice(crease))];
}

/* folds. A fold is a crease: where it starts (o), which way it runs (a), one side of it (r), and the angle to the other side (th) */
export const page = (th) => ({ o: V(), a: V(0, 0, 1), r: V(1, 0, 0), th });
const M4 = (X, Y, o) => new T.Matrix4().makeBasis(X, Y, V().crossVectors(X, Y)).setPosition(o);
// A V-fold: a sheet with one crease, glued down along two lines that leave the parent's crease at angle al. be is the angle in the sheet between glue line and crease.
export function vee(f, at, al, be = PI / 2, sgn = al < PI / 2 - 1e-4 ? 1 : -1) {
  const p = V().crossVectors(f.a, f.r),
    h = f.th / 2,
    l = f.r.clone().multiplyScalar(Math.cos(f.th)).addScaledVector(p, Math.sin(f.th)),
    m = f.r.clone().multiplyScalar(Math.cos(h)).addScaledVector(p, Math.sin(h)),
    A = Math.cos(al),
    B = Math.sin(al) * Math.cos(h),
    n = Math.hypot(A, B) || 1e-9,
    s = Math.atan2(B, A) + sgn * Math.acos(clamp(Math.cos(be) / n, -1, 1));
  const c = f.a.clone().multiplyScalar(Math.cos(s)).addScaledVector(m, Math.sin(s)),
    er = f.a.clone().multiplyScalar(A).addScaledVector(f.r, Math.sin(al)),
    el = f.a.clone().multiplyScalar(A).addScaledVector(l, Math.sin(al)),
    xr = er.clone().addScaledVector(c, -er.dot(c)).normalize(),
    xl = el.clone().addScaledVector(c, -el.dot(c)).normalize().negate(),
    o = f.o.clone().addScaledVector(f.a, at);
  const pb = V().crossVectors(c, xr),
    ll = xl.clone().negate();
  let th = Math.atan2(ll.dot(pb), ll.dot(xr));
  if (th < 0) th += TAU;
  return {
    o,
    c,
    xr,
    xl,
    er,
    el,
    R: M4(xr, c, o),
    L: M4(xl, c, o),
    behind: { o, a: c, r: xr, th },
    front: { o, a: c.clone().negate(), r: xr, th: TAU - th },
  };
}
// a lid: a second sheet that leaves the top edge of a V-fold and lies level when the book is open
export const lid = (v, h, rest) => vee(v.behind, h, PI / 2, Math.acos(Math.cos(rest / 2)), -1);
// a pleated fan between the two pages: n stiff wedges, each a little wider than the gap it has to fill
export function fan(f, at, n, wedge, out) {
  const p = V().crossVectors(f.a, f.r),
    d = f.th / n,
    k = Math.min(wedge, PI),
    s = Math.asin(Math.sqrt(clamp((Math.cos(d) - Math.cos(k)) / (1 + Math.cos(d))))),
    rib = (i) =>
      f.r
        .clone()
        .multiplyScalar(Math.cos(d * i) * Math.cos(s))
        .addScaledVector(p, Math.sin(d * i) * Math.cos(s))
        .addScaledVector(f.a, (i % 2 ? 1 : -1) * Math.sin(s));
  let a = rib(0);
  const o = f.o.clone().addScaledVector(f.a, at);
  for (let i = 0; i < n; i++) {
    const b = rib(i + 1),
      N = V().crossVectors(a, b).normalize();
    out(i, new T.Matrix4().makeBasis(a, V().crossVectors(N, a), N).setPosition(o));
    a = b;
  }
}

/* a honeycomb ball: tissue leaves glued to each other in alternate places, so they open into cells */
export function honeycomb(R, leaves, cells, c, lift = 0) {
  const P = [],
    K = [],
    I = [],
    NY = cells * 4,
    N = [];
  for (let k = 0; k <= leaves; k++)
    for (let j = 0; j <= NY; j++) {
      const y = -Math.cos((j / NY) * PI) * R,
        r = Math.sqrt(Math.max(0, R * R - y * y)),
        q = ((y / R) * 0.5 + 0.5) * cells,
        w = (Math.abs(((q + (k % 2) * 0.5) % 1) * 2 - 1) - 0.5) * 2 * (k && k < leaves ? 1 : 0);
      for (const t of [0.12, 1]) {
        P.push(r * t, y, 0);
        K.push(k / leaves, (w * 0.5) / leaves, t);
        N.push(0, 0, 1);
      }
    }
  const row = (NY + 1) * 2;
  for (let k = 0; k <= leaves; k++)
    for (let j = 0; j < NY; j++) {
      const a = k * row + j * 2;
      I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
  g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3));
  g.setAttribute('uv', new T.BufferAttribute(new Float32Array((P.length / 3) * 2), 2));
  g.setAttribute('aLeaf', new T.BufferAttribute(new Float32Array(K), 3));
  g.setIndex(I);
  const uOpen = { value: PI },
    head = 'attribute vec3 aLeaf;uniform float uOpen;varying float vEdge;',
    turnIt =
      'float an=uOpen*clamp(aLeaf.x+aLeaf.y,0.,1.);float ca=cos(an),sa=sin(an);transformed=vec3(position.x*ca,position.y,position.x*sa);vEdge=aLeaf.z;',
    m = new T.MeshStandardMaterial({ color: c, roughness: 0.62, side: T.DoubleSide }),
    d = new T.MeshDepthMaterial({ side: T.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.uOpen = uOpen;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\n' + head)
      .replace(
        '#include <beginnormal_vertex>',
        'float a0=uOpen*clamp(aLeaf.x+aLeaf.y,0.,1.);vec3 objectNormal=normalize(vec3(-sin(a0),0.,cos(a0))+vec3(cos(a0),position.y/' +
          R.toFixed(2) +
          ',sin(a0))*.5*aLeaf.z);',
      )
      .replace('#include <begin_vertex>', 'vec3 transformed;' + turnIt);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vEdge;')
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\ndiffuseColor.rgb*=mix(.35,1.,smoothstep(.6,1.,vEdge));diffuseColor.rgb+=vec3(.10,.10,.12)*smoothstep(.975,.995,vEdge);',
      );
  };
  d.onBeforeCompile = (s) => {
    s.uniforms.uOpen = uOpen;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\n' + head)
      .replace('#include <begin_vertex>', 'vec3 transformed;' + turnIt);
  };
  const o = new T.Mesh(g, m);
  o.customDepthMaterial = d;
  o.castShadow = o.receiveShadow = true;
  o.frustumCulled = false;
  o.open = uOpen;
  return o;
}
