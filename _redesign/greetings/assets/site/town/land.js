/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The valley: a lake with a town round it, hills, woods, and the sky somebody airbrushed over all of it.
// North is -z. The lookout is on its hill in the south, the town on the west shore, the beach in the east.
import * as T from '../kit/three.min.js';
import { mix, smooth, fbm, noise, rng, TAU } from '../kit/shape.js';
import { ball, can, join, paint, geo, V } from '../kit/geo.js';
import { INK, air, gouache, LIGHT } from '../paint.js';
import { sharp } from '../kit/detail.js';
import { compact } from './compact.js';
import { tiles } from './tiles.js';

export const LAKE = [128, 90];
// below 0 in the water, 0 on the shore, 1 as far out again
export const shore = (x, z) => {
  const u = x / LAKE[0],
    v = z / LAKE[1],
    a = Math.atan2(v, u);
  return (
    Math.hypot(u, v) -
    (1 +
      0.1 * Math.sin(2 * a + 0.6) +
      0.07 * Math.sin(3 * a - 1.1) +
      0.035 * Math.sin(5 * a + 2) +
      0.02 * noise(x / 14, z / 14, 3))
  );
};
// flat places that somebody built on: x, z, how wide, how high
export const PADS = {
  lookout: [6, 150, 11, 30],
  bandstand: [-122, 76, 22, 3.2],
  drivein: [176, -34, 42, 5],
  motel: [-214, -92, 26, 7],
  church: [-178, -46, 16, 7],
};
const pads = Object.values(PADS);
export function height(x, z) {
  const s = shore(x, z);
  if (s < 0) return -5 * smooth(0, 0.22, -s) - 0.15 * smooth(0, 0.01, -s);
  let y = 1.2 * smooth(0, 0.05, s) + 1.6 * smooth(0.05, 0.3, s);
  const west = smooth(-60, -130, x) * smooth(-120, -40, z) * smooth(150, 100, z),
    from = mix(0.16, 1.05, Math.max(west, smooth(120, 170, x) * 0.6)),
    d = Math.hypot(x, z),
    hills =
      15 + 13 * fbm(x / 95 + 7, z / 95, 1, 4) + smooth(200, 480, d) * (44 + 30 * fbm(x / 150, z / 150, 5, 3));
  y += Math.max(0, hills) * smooth(from, from + 1.1, s);
  y += 27 * Math.exp(-(((x - 6) / 66) ** 2) - ((z - 164) / 34) ** 2);
  for (const [px, pz, r, h] of pads) {
    const e = Math.hypot(x - px, z - pz);
    if (e < r * 2.1) y = mix(h, y, smooth(r, r * 2.1, e));
  }
  return y;
}

const hue = (c) => new T.Color(c);
const CUT = 10; // squares along each side of the ground, and of the lake
function ground() {
  const n = 230,
    P = [],
    squares = Array.from({ length: CUT * CUT }, () => []),
    rough = [], // the same with half the points each way: all that a shadow needs
    I = [],
    C = [],
    M = [],
    A = hue(INK.grass),
    B = hue(INK.leaf),
    S = hue(INK.sand),
    L = hue(INK.lime),
    c = new T.Color(),
    reach = (t) => Math.sign(t) * (Math.abs(t) * 250 + Math.abs(t) ** 3 * 330);
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      const x = reach((i / n) * 2 - 1),
        z = reach((j / n) * 2 - 1),
        s = shore(x, z),
        y = height(x, z);
      P.push(x, y, z);
      c.copy(A).lerp(B, smooth(-0.1, 0.4, fbm(x / 60, z / 60, 9, 3)));
      c.lerp(L, smooth(0.1, 0.5, fbm(x / 38, z / 38, 4, 3)) * 0.7);
      c.lerp(S, 1 - smooth(0.035, 0.06, s + 0.02 * noise(x / 6, z / 6, 1)));
      C.push(c.r, c.g, c.b);
      M.push(0.5, 0, s > 0.06 ? 4 : 0);
    }
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i,
        b = a + n + 1;
      I.push(a, b, a + 1, a + 1, b, b + 1);
      squares[Math.floor((j * CUT) / n) * CUT + Math.floor((i * CUT) / n)].push(a, b, a + 1, a + 1, b, b + 1);
      if (!(i % 2) && !(j % 2)) rough.push(a, b + n + 1, a + 2, a + 2, b + n + 1, b + n + 3);
    }
  const g = geo(P, null, I);
  g.setAttribute('color', new T.BufferAttribute(new Float32Array(C), 3));
  g.setAttribute('aM', new T.BufferAttribute(new Float32Array(M), 3));
  const paint = gouache(),
    all = new T.Group();
  compact(g);
  all.add(tiles(g, squares, paint), tiles(g, [rough], paint));
  // coarse: for the wide shadow. flip: seen from below, for the lake, which has no use for its own floor
  all.see = (coarse, flip) => {
    const [fine, plain] = all.children;
    plain.visible = coarse;
    fine.visible = !coarse;
    for (const m of fine.children) m.visible = !flip || m.geometry.boundingBox.max.y > 0;
  };
  return all;
}

// a road laid over the ground, with a line down the middle where cars go
export function road(points, wide = 6, { line = false, ink = INK.road, lift = 0.08 } = {}) {
  const c = new T.CatmullRomCurve3(
      points.map(([x, z]) => V(x, 0, z)),
      false,
      'centripetal',
    ),
    n = Math.ceil(c.getLength() / 2.2),
    strip = (a, b, up, skip) => {
      const P = [],
        I = [];
      for (let i = 0; i <= n; i++) {
        const p = c.getPointAt(i / n),
          t = c.getTangentAt(i / n);
        for (const k of [a, mix(a, b, 0.33), mix(a, b, 0.67), b]) {
          const x = p.x - t.z * k,
            z = p.z + t.x * k;
          P.push(x, height(x, z) + up, z);
        }
        if (i < n && !(skip && i % 3 === 2))
          for (let k = 0; k < 3; k++) {
            const o = i * 4 + k;
            I.push(o, o + 1, o + 4, o + 1, o + 5, o + 4);
          }
      }
      return geo(P, null, I);
    },
    list = [paint(strip(-wide / 2, wide / 2, lift), ink, 0.1, 0, 0)];
  if (line) list.push(paint(strip(-0.12, 0.12, lift + 0.03, true), INK.cream, 0, 0, 0));
  const g = join(list);
  // whichever way the strip was wound, its face is up
  const N = g.attributes.normal;
  for (let i = 0; i < N.count; i++) if (N.getY(i) < 0) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i));
  return g;
}

/* trees, the way an illustrator remembers them */
// plain: how one looks from so far away that its edge is smooth and its trunk is gone
function pine(sides, { plain = false, trunk = 5 } = {}) {
  const out = trunk
    ? [paint(can(0.16, 0.24, 1.6, trunk, true), INK.bark, 0.5, 0, 0).translate(0, 0.8, 0)]
    : [];
  for (let k = 0; k < 5; k++) {
    const r = 1.75 - k * 0.32,
      y = 1.1 + k * 1.22,
      h = 1.95 - k * 0.1,
      P = [],
      N = [],
      I = [];
    for (let i = 0, n = plain ? sides : sides * 2; i <= n; i++) {
      const a = (i / n) * TAU + k,
        q = plain ? 0.94 : i % 2 ? 0.78 : 1,
        drop = plain ? 0.02 : i % 2 ? 0.16 : -0.1;
      P.push(Math.cos(a) * r * q, y + drop, Math.sin(a) * r * q, 0, y + h, 0);
      N.push(Math.cos(a) * 0.86, 0.5, Math.sin(a) * 0.86, Math.cos(a) * 0.5, 0.86, Math.sin(a) * 0.5);
      if (i < n) I.push(i * 2, i * 2 + 1, i * 2 + 2);
    }
    out.push(paint(geo(P, N, I), new T.Color('#ffffff').multiplyScalar(0.8 + k * 0.055), 0.72, 0, 0));
  }
  return join(out);
}
// of a ball in a heap only what isn't inside another one
function outer(g, me, heap) {
  const P = g.attributes.position,
    inside = (i) =>
      heap.findIndex(
        (q) =>
          q[3] !== me[3] && Math.hypot(P.getX(i) - q[0], P.getY(i) - q[1], P.getZ(i) - q[2]) < q[3] * 0.72,
      ),
    list = [];
  for (let i = 0, I = g.index.array; i < I.length; i += 3) {
    const [a, b, c] = [I[i], I[i + 1], I[i + 2]],
      q = inside(a);
    if (q < 0 || inside(b) !== q || inside(c) !== q) list.push(a, b, c);
  }
  g.setIndex(list);
  return g;
}
// the heap under one cloth
function drape(heap, a, b) {
  const g = ball(1, a, b),
    P = g.attributes.position,
    d = V();
  for (let i = 0; i < P.count; i++) {
    d.fromBufferAttribute(P, i);
    // how far one has to go from the middle to leave the last ball
    const out = heap.map(([x, y, z, s]) => {
      const along = d.x * x + d.y * (y - 3.4) + d.z * z,
        off = x * x + (y - 3.4) ** 2 + z * z - along * along;
      return off < s * s ? along + Math.sqrt(s * s - off) : 0;
    });
    d.multiplyScalar(Math.max(...out));
    P.setXYZ(i, d.x, d.y + 3.4, d.z);
  }
  return g;
}
function round(a, b, plain = false) {
  const r = rng(5),
    out = [paint(can(0.16, 0.3, 2.4, plain ? 3 : 5, true), INK.bark, 0.5, 0, 0).translate(0, 1.2, 0)],
    puffs = [[0, 3.6, 0, 1.55]];
  for (let i = 0; i < 8; i++) {
    const t = (i / 8) * TAU + r();
    puffs.push([Math.cos(t) * 1.05, 3.1 + r() * 1.3, Math.sin(t) * 1.05, 0.75 + r() * 0.42]);
  }
  if (plain) return join([...out, paint(drape(puffs, a, b), '#ffffff', 0.85, 0, 0)]);
  for (const [x, y, z, s] of puffs) {
    const g = outer(ball(s, a, b).translate(x, y, z), [x, y, z, s], puffs),
      N = g.attributes.normal,
      P = g.attributes.position,
      v = V();
    // the whole crown is one round thing with lumps on it
    for (let i = 0; i < N.count; i++) {
      v.set(P.getX(i), P.getY(i) - 3.4, P.getZ(i))
        .normalize()
        .multiplyScalar(0.7);
      v.set(v.x + N.getX(i) * 0.6, v.y + N.getY(i) * 0.6, v.z + N.getZ(i) * 0.6).normalize();
      N.setXYZ(i, v.x, v.y, v.z);
    }
    out.push(paint(g, '#ffffff', 0.85, 0, 0));
  }
  return join(out);
}

// Trees stand in plots, so that a view draws only the plots it can see, and the far ones out of fewer strokes.
const PLOT = 60,
  STEPS = [14, 4]; // from this many dots to a metre down, the next plainer tree will do
class Plots {
  constructor(shapes, mat) {
    for (const g of shapes) compact(g);
    this.shapes = shapes;
    this.mat = mat;
    this.lots = new Map();
  }
  add(x, z, m, tint) {
    const k = `${Math.floor(x / PLOT)},${Math.floor(z / PLOT)}`;
    if (!this.lots.has(k)) this.lots.set(k, []);
    this.lots.get(k).push([m, tint]);
  }
  done(group) {
    this.plots = [...this.lots.values()].map((list) => {
      const m = new T.InstancedMesh(this.shapes[0], this.mat, list.length);
      list.forEach(([at, tint], i) => (m.setMatrixAt(i, at), m.setColorAt(i, tint)));
      m.computeBoundingSphere();
      m.castShadow = true;
      group.add(m);
      return m;
    });
  }
  // dots: how many to a metre at some distance. dark: only for a wide shadow. near: no fine trees further away than this from any of the places
  see(dots, eye, near, places, dark) {
    for (const m of this.plots) {
      const { center: c, radius } = m.boundingSphere,
        d = dots(c.distanceTo(eye) - radius),
        close = places.some((p) => p && Math.hypot(c.x - p.x, c.z - p.z) < near + radius);
      m.geometry = this.shapes[dark ? 3 : Math.max(close ? 0 : 1, STEPS.filter((s) => d < s).length)];
    }
  }
}
// clear: where nothing may grow, as [x, z, r], filled by the places that need a view
// extra: single pines that a picture needs, as [x, z, how wide, how high their tops are]
export function woods(clear, onRoad, extra = []) {
  const r = rng(11),
    group = new T.Group(),
    m = gouache(),
    pines = new Plots(
      [pine(11), pine(5), pine(6, { plain: true, trunk: 3 }), pine(6, { plain: true, trunk: 0 })],
      m,
    ),
    rounds = new Plots([round(9, 6), round(5, 4), round(9, 6, true), round(8, 5, true)], m),
    P = ['#2f7a6c', '#3c8c74', '#28695f', '#56a07c', '#2b7470'].map((c) => new T.Color(c)),
    R = ['#79b886', '#93c587', '#b9d07f', '#66a87f', '#f0a45c', '#d9d583'].map((c) => new T.Color(c)),
    free = (x, z) => clear.every(([a, b, q]) => Math.hypot(x - a, z - b) > q),
    q = new T.Quaternion(),
    up = V(0, 1, 0),
    put = (lot, x, z, s, h, inks) =>
      lot.add(
        x,
        z,
        new T.Matrix4().compose(V(x, height(x, z) - 0.2, z), q.setFromAxisAngle(up, r() * 6), V(s, h, s)),
        inks[(r() * inks.length) | 0],
      );
  let a = 0,
    b = 0;
  for (let i = 0; i < 9000 && a < 2600; i++) {
    const t = r() * TAU,
      d = 90 + 400 * r() ** 0.8,
      x = Math.cos(t) * d,
      z = Math.sin(t) * d * 0.85,
      s = shore(x, z);
    if (s < 0.07 || !free(x, z) || onRoad(x, z)) continue;
    const town = x < -90 && x > -252 && Math.abs(z) < 118;
    if (fbm(x / 46, z / 46, 2, 3) < (town ? 0.22 : s < 0.5 ? 0.02 : -0.16)) {
      if (b < 620 && r() < 0.3) {
        b++;
        put(rounds, x, z, 1.1 + r() * 0.9, 1.1 + r() * 0.9, R);
      }
      continue;
    }
    a++;
    const k = 1.05 + r() * 0.9 + smooth(150, 400, d) * 0.5;
    put(pines, x, z, k, k * (0.95 + r() * 0.35), P);
  }
  for (const [x, z, k, top] of extra) put(pines, x, z, k, (top - height(x, z)) / 7.6, P.slice(0, 1));
  pines.done(group);
  rounds.done(group);
  // cam: who looks. high: how high the picture is, in dots. places: where things are near. dark: see Plots
  const see = (cam, high, places, dark) => {
    const dots = sharp(cam, high);
    for (const p of [pines, rounds]) p.see(dots, cam.position, 70, places, dark);
  };
  return { group, see };
}

/* the lake */
const water = () =>
  new T.ShaderMaterial({
    uniforms: { ...air, tBack: { value: null }, uBack: { value: 0 }, uSize: { value: new T.Vector2(1, 1) } },
    vertexShader: `attribute float aDeep; varying vec3 vP; varying float vD;
      void main() { vP = (modelMatrix * vec4(position, 1.)).xyz; vD = aDeep; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`,
    fragmentShader: `${LIGHT}
      uniform sampler2D tBack; uniform vec2 uSize; uniform float uBack;
      varying vec3 vP; varying float vD;
      float dashes(vec2 q, float t) { return texture2D(tBrush, vec2(q.x * .06 + t * .006, q.y * .55 - t * .004)).r * .62 + texture2D(tBrush, vec2(q.x * .11 - t * .01, q.y * .31 + .3)).b * .38; }
      void main() {
        vec3 v = uEye - vP; float d = length(v), up = clamp(v.y / d, 0., 1.);
        // the strokes are as big on the card far out as they are near by
        float k = log2(max(d, 8.) / 14.), f = fract(k); k = floor(k);
        vec2 q = vec2(vP.x * v.z - vP.z * v.x, 0.) / max(length(v.xz), 1.);
        q = vP.xz;
        float a = exp2(-k) , w = mix(dashes(q * a, uTime), dashes(q * a * .5, uTime), f);
        vec3 deep = mix(vec3(.26, .69, .69), vec3(.15, .54, .61), smoothstep(.0, .55, up));
        vec3 c = mix(vec3(.66, .90, .78), deep, smoothstep(.0, .16, vD + (w - .5) * .1));
        vec2 s = gl_FragCoord.xy / uSize; s.y = 1. - s.y + (w - .5) * .035; s.x += (w - .5) * .012;
        vec3 sky = mix(vec3(.98, .89, .66), vec3(.56, .82, .79), smoothstep(.02, .3, up));
        if (uBack > .5) sky = texture2D(tBack, s).rgb;
        c = mix(c, sky * vec3(.80, .95, .96), (1. - smoothstep(.0, .7, up)) * .72 * smoothstep(-.01, .05, vD));
        c = mix(c, vec3(.80, .94, .85), smoothstep(.60, .635, w) * .62);
        c = mix(c, c * vec3(.62, .74, .84), smoothstep(.40, .365, w) * .5);
        c = mix(c, vec3(1., .97, .88), smoothstep(.012, .0, abs(vD - .006 - .004 * sin(uTime * .7 + vP.x * .2))) * .8);
        c = mix(mix(shade(c) * 1.1, c, .25), c, sunlit(vP + vec3(0., .1, 0.), vec3(0., 1., 0.), vec4(w - .5) * 3.));
        gl_FragColor = vec4(far(c, vP), 1.);
      }`,
  });
function lake() {
  const n = 110,
    P = [],
    D = [],
    squares = Array.from({ length: CUT * CUT }, () => []);
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      const x = ((i / n) * 2 - 1) * 230,
        z = ((j / n) * 2 - 1) * 150;
      P.push(x, 0, z);
      D.push(-shore(x, z));
    }
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i,
        b = a + n + 1;
      if (Math.max(D[a], D[a + 1], D[b], D[b + 1]) > -0.02)
        squares[Math.floor((j * CUT) / n) * CUT + Math.floor((i * CUT) / n)].push(
          a,
          b,
          a + 1,
          a + 1,
          b,
          b + 1,
        );
    }
  const g = new T.BufferGeometry(),
    paint = water();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
  g.setAttribute('aDeep', new T.BufferAttribute(new Float32Array(D), 1));
  const pool = tiles(g, squares, paint);
  pool.traverse((m) => m.layers.set(1));
  pool.paint = paint;
  // whether any of it is in this picture
  const sight = new T.Frustum(),
    m = new T.Matrix4();
  pool.in = (cam) => {
    sight.setFromProjectionMatrix(m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    return pool.children.some((q) => sight.intersectsBox(q.geometry.boundingBox));
  };
  return pool;
}

/* the sky: a wash from butter to teal, hills behind the hills, and nine clouds that never rain */
function sky() {
  const group = new T.Group(),
    dome = new T.Mesh(
      new T.SphereGeometry(1500, 24, 16),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        uniforms: air,
        vertexShader:
          'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.); }',
        fragmentShader: `uniform sampler2D tBrush; varying vec3 vD;
          void main() { vec3 d = normalize(vD); float h = d.y + (texture2D(tBrush, d.xz * .5).g - .5) * .05;
            vec3 c = mix(vec3(1., .91, .68), vec3(.84, .92, .78), smoothstep(-.01, .07, h));
            c = mix(c, vec3(.50, .81, .79), smoothstep(.04, .19, h));
            c = mix(c, vec3(.24, .65, .70), smoothstep(.15, .42, h));
            c = mix(c, vec3(.13, .47, .57), smoothstep(.4, .95, h));
            gl_FragColor = vec4(c, 1.); }`,
      }),
    );
  dome.renderOrder = -9;
  dome.frustumCulled = false;
  group.add(dome);
  // hills behind the hills, paler each time, with fog lying in the valleys
  const P = [],
    C = [],
    I = [];
  [
    [980, 112, 70, '#9ccfc0', '#f2e8bf', 3],
    [820, 78, 52, '#76b9ac', '#dfe6bd', 8],
    [690, 46, 40, '#559f93', '#bcdcb6', 21],
  ].forEach(([r, h, v, top, foot, seed]) => {
    const n = 260,
      o = P.length / 3,
      a = new T.Color(top),
      b = new T.Color(foot);
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * TAU,
        x = Math.cos(t),
        z = Math.sin(t),
        y = Math.max(8, h + v * 1.5 * fbm(x * 2.6 + seed, z * 2.6, seed, 5));
      P.push(x * r, -30, z * r, x * r, y, z * r);
      C.push(b.r, b.g, b.b, a.r, a.g, a.b);
      if (i < n) I.push(o + i * 2, o + i * 2 + 1, o + i * 2 + 2, o + i * 2 + 1, o + i * 2 + 3, o + i * 2 + 2);
    }
  });
  const g = geo(P, null, I);
  g.setAttribute('color', new T.BufferAttribute(new Float32Array(C), 3));
  const ridge = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
  ridge.frustumCulled = false;
  ridge.renderOrder = -7;
  group.add(ridge);
  group.add(clouds());
  group.traverse((o) => o.layers.set(1));
  return group;
}
function clouds() {
  const r = rng(29),
    P = [],
    U = [],
    S = [],
    I = [],
    put = (az, el, w, h, seed) => {
      const R = 1200,
        c = V(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).multiplyScalar(R),
        x = V(Math.cos(az), 0, Math.sin(az)),
        o = P.length / 3;
      for (const [i, j] of [
        [-1, 0],
        [1, 0],
        [1, 1],
        [-1, 1],
      ]) {
        P.push(c.x + x.x * i * w, c.y + j * h, c.z + x.z * i * w);
        U.push(i, j);
        S.push(seed, w / h);
      }
      I.push(o, o + 1, o + 2, o, o + 2, o + 3);
    };
  for (let i = 0; i < 17; i++) {
    const az = (i / 17) * TAU + (r() - 0.5) * 0.16,
      big = r(),
      w = 95 + big * 120;
    put(az, 0.12 + r() * 0.2, w, w * (0.5 + r() * 0.14), i * 3.7 + 1);
  }
  const g = geo(P, null, I, U);
  g.setAttribute('aS', new T.BufferAttribute(new Float32Array(S), 2));
  const m = new T.Mesh(
    g,
    new T.ShaderMaterial({
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      uniforms: air,
      vertexShader: `attribute vec2 aS; varying vec2 vU, vS; void main() { vU = uv; vS = aS; vec3 p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
      fragmentShader: `uniform sampler2D tBrush; varying vec2 vU, vS;
        float h(float n) { return fract(sin(n * 12.9898 + vS.x) * 43758.5453); }
        // a heap of circles on a flat floor; the light comes from the upper left
        float heap(vec2 p, float grow) { float d = 9.; for (int i = 0; i < 9; i++) { float f = float(i), t = (f + .5) / 9. * 2. - 1.;
            float s = sqrt(1. - t * t * .9); vec2 c = vec2(t * .8 + (h(f) - .5) * .12, .1 + s * (.2 + .3 * h(f + 20.))) * vec2(vS.y, 1.);
            d = min(d, length(p - c) - (.12 + .24 * s * (.6 + .6 * h(f + 40.))) * grow); } return d; }
        void main() { vec2 p = vec2(vU.x * vS.y, vU.y); vec4 b = texture2D(tBrush, p * .23 + vS.x) - .5; p += b.gr * .035;
          float floorY = .1 + b.g * .05, d = max(heap(p, 1.), floorY - p.y), e = fwidth(d) + .002;
          float lit = smoothstep(.03, -.03, heap(p - vec2(.07, -.10), .93) + b.r * .06), top = smoothstep(.1, .85, p.y);
          vec3 c = mix(vec3(.98, .77, .66), vec3(.80, .90, .82), smoothstep(.12, .5, p.y));
          c = mix(c, vec3(1., .975, .91), clamp(lit * .85 + top * .45, 0., 1.));
          c = mix(vec3(.93, .74, .68), c, smoothstep(.0, .16, p.y - floorY + b.g * .05));
          gl_FragColor = vec4(c, smoothstep(e, -e, d)); }`,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = -6;
  return m;
}

export function land() {
  const group = new T.Group(),
    pool = lake(),
    floor = ground();
  group.add(floor, pool, sky());
  return { group, pool, floor };
}
