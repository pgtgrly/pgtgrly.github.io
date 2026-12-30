/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything that moved in when the people left.
import * as T from './kit/three.min.js';
import { clamp, mix, rng, noise, fbm, TAU } from './kit/shape.js';
import { V, geo, pipe, join, mesh, Many } from './kit/geo.js';
import { thinStuff, blade, tree } from './kit/nature.js';
import { thin, weave } from './lean.js';
import { crowd, spread, versions, ways } from './sight.js';

// a small leaf with a point and two shoulders, hanging from its stalk: grows along +y, faces +z
const ivyLeaf = (() => {
  const p = [
      [0, 0],
      [0.42, 0.12],
      [0.5, 0.48],
      [0.22, 0.6],
      [0, 1.02],
      [-0.22, 0.6],
      [-0.5, 0.48],
      [-0.42, 0.12],
    ],
    P = [0, 0.42, 0.07],
    Uv = [0.5, 0.42],
    I = [];
  for (const [x, y] of p) {
    P.push(x, y, -0.12 * Math.abs(x) - 0.1 * y * y);
    Uv.push(x + 0.5, y);
  }
  for (let i = 0; i < 8; i++) I.push(0, 1 + i, 1 + ((i + 1) % 8));
  return geo(P, null, I, Uv);
})();
// the same leaf in four triangles, for further off, and in two, half as big again, for shadows and the water
const small = (() => {
    const p = [0, 0.42, 0.07, 0, 0, 0, 0.5, 0.36, -0.07, 0, 1.02, -0.1, -0.5, 0.36, -0.07];
    return geo(p, null, [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1], [0.5, 0.42, 0.5, 0, 1, 0.36, 0.5, 1, 0, 0.36]);
  })(),
  flat = (() => {
    const p = [0, 0, 0, 0.5, 0.42, -0.07, 0, 1.02, -0.1, -0.5, 0.42, -0.07];
    return geo(
      p.map((v) => v * 1.45),
      null,
      [0, 1, 2, 0, 2, 3],
      [0.5, 0, 1, 0.42, 0.5, 1, 0, 0.42],
    );
  })(),
  [LEAF3, close, away, plain] = versions(ivyLeaf, small, flat),
  leafy = (many, reach) => crowd(many.done().mesh, { close, away, plain, some: 0.5, reach });
// wood in two versions: as it grew, and with fewer edges
export function wood(g, M, reach = 60, sides = 3, every = 4) {
  const [all, close, plain] = versions(g, thin(g, sides, every));
  return ways(mesh(all, M.bark), { close, plain, reach });
}
// things that stand along the street, in lots, so that only those in sight are drawn
const LOT = 40,
  lot = (z) => Math.floor(z / LOT);
const LEAF =
  'diffuseColor.rgb*=.62+.5*vL.y;float vein=smoothstep(.03,.0,abs(vL.x-.5));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.5,vein*.4);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(2.1,1.05,.5),step(.93,h21(vec2(vK,7.)))*.8);';

// n leaves about the ends of the twigs, all in one shape, each a kite folded along its middle
function leafage(tips, n, size, r) {
  const P = [],
    N = [],
    U = [];
  for (let i = 0; i < n; i++) {
    const [p, d] = tips[Math.floor(r() * tips.length)],
      s = mix(size[0], size[1], r()),
      l = size[1] * 1.7,
      c = V(p.x + (r() - 0.5) * l, p.y + (r() - 0.5) * l * 0.8, p.z + (r() - 0.5) * l),
      a = r() * TAU,
      z = V(Math.cos(a) * 0.7, 0.5 + r() * 0.6, Math.sin(a) * 0.7).normalize(),
      y = V(d.x + Math.cos(a), d.y * 0.4 - r() * 0.5, d.z + Math.sin(a));
    y.addScaledVector(z, -y.dot(z)).normalize();
    const x = y.clone().cross(z),
      k = (X, Y, Z) =>
        c
          .clone()
          .addScaledVector(x, X * s)
          .addScaledVector(y, Y * s)
          .addScaledVector(z, Z * s),
      A = k(0, 0, 0),
      B = k(0.42, 0.5, -0.12),
      C = k(0, 1.05, -0.05),
      D = k(-0.42, 0.5, -0.12);
    for (const [q, u, v] of [
      [A, 0.5, 0],
      [B, 1, 0.5],
      [C, 0.5, 1],
      [A, 0.5, 0],
      [C, 0.5, 1],
      [D, 0, 0.5],
    ]) {
      P.push(q.x, q.y, q.z);
      N.push(z.x, z.y, z.z);
      U.push(u, v);
    }
  }
  return geo(P, N, null, U);
}
export class Green {
  constructor(w) {
    this.w = w;
    this.ivyM = thinStuff(w.wind, {
      color: '#3f5f1e',
      rough: 0.5,
      sway: 0.03,
      vary: 0.45,
      cut: LEAF,
      back: 1.3,
    });
    this.vineM = thinStuff(w.wind, {
      color: '#5b7a26',
      rough: 0.5,
      sway: 0.05,
      vary: 0.4,
      cut: LEAF,
      back: 1.6,
    });
    this.treeM = thinStuff(w.wind, {
      color: '#4d6a22',
      rough: 0.5,
      sway: 0.05,
      vary: 0.5,
      cut: LEAF,
      back: 1.7,
    });
    this.grassM = thinStuff(w.wind, {
      color: '#6d7c30',
      sway: 0.16,
      vary: 0.4,
      rough: 0.6,
      back: 1.4,
      cut: 'diffuseColor.rgb*=.3+.8*vL.y;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.7,1.25,.6),h21(vec2(vK,3.))*.7);',
    });
  }
  /* ivy over flat faces. a face is { o: corner, u: across, v: up, n: out, w, h, f(a, b): how much grows there } */
  *ivy(faces, n, { size = [0.18, 0.42], seed = 3 } = {}) {
    const r = rng(seed),
      beds = {},
      area = faces.map((f) => f.w * f.h),
      sum = area.reduce((a, b) => a + b, 0);
    for (const [k, f] of faces.entries()) {
      const want = Math.floor((n * area[k]) / sum);
      let put = 0;
      for (let t = 0; t < want * 7 && put < want; t++) {
        if (t % 1500 === 1499) yield;
        const a = r(),
          b = r(),
          x = a * f.w,
          y = b * f.h,
          px = f.o[0] + f.u[0] * x + f.v[0] * y,
          py = f.o[1] + f.u[1] * x + f.v[1] * y,
          pz = f.o[2] + f.u[2] * x + f.v[2] * y;
        const g =
            fbm(px * 0.16 + pz * 0.13 + k * 3, py * 0.11, pz * 0.16, 4) * 1.5 +
            fbm(px * 0.7, py * 0.5, pz * 0.7 + 5, 2) * 0.5,
          d = g + (f.f ? f.f(a, b, x, y) : 0);
        if (d < 0.16 + r() * 0.1) continue;
        const s = mix(size[0], size[1], r() * r()) * (1 + clamp(d) * 0.5),
          q = r() * TAU,
          l = 0.04 + r() * 0.22 * clamp(d * 2.5);
        // in beds of twenty metres, so that only those in sight are drawn
        (beds[[Math.round(px / 20), py > 16]] ||= []).push([
          px + f.n[0] * l,
          py + f.n[1] * l,
          pz + f.n[2] * l,
          f.n[0] + (r() - 0.5) * 1.1,
          f.n[1] + 0.25 + (r() - 0.5) * 0.9,
          f.n[2] + (r() - 0.5) * 1.1,
          s,
          -f.v[0] + f.u[0] * Math.cos(q) * 0.9,
          -f.v[1] + f.u[1] * Math.cos(q) * 0.9 + 0.15,
          -f.v[2] + f.u[2] * Math.cos(q) * 0.9,
        ]);
        put++;
      }
    }
    const out = [];
    for (const all of Object.values(beds)) {
      const m = new Many(LEAF3, this.ivyM, all.length);
      for (const q of all) m.aim(...q);
      out.push(leafy(m, 24));
      yield;
    }
    return out;
  }
  /* vines hanging from points: [x, y, z, length] */
  vines(tops, M, { gap = 0.16, size = [0.16, 0.34], seed = 5, sway = 0.5 } = {}) {
    const r = rng(seed),
      lots = {};
    for (const [, , z, L] of tops) {
      const q = (lots[lot(z)] ||= { n: 0, lines: [] });
      q.n += Math.ceil(L / gap) * 2;
    }
    for (const q of Object.values(lots)) q.m = new Many(LEAF3, this.vineM, q.n);
    for (const [x, y, z, L] of tops) {
      const { m, lines } = lots[lot(z)];
      const a = r() * TAU,
        b = r() * 9,
        pts = [];
      for (let i = 0; i <= 8; i++) {
        const k = i / 8;
        pts.push(
          V(
            x + Math.sin(b + k * 5) * sway * 0.3 * k + Math.cos(a) * 0.25 * Math.sin(k * 2.5),
            y - L * k,
            z + Math.cos(b * 2 + k * 4) * sway * 0.3 * k + Math.sin(a) * 0.25 * Math.sin(k * 2.5),
          ),
        );
      }
      lines.push(pipe(pts, 0.018, 3, 12));
      const c = new T.CatmullRomCurve3(pts),
        k = Math.ceil(L / gap);
      for (let i = 0; i < k; i++) {
        const p = c.getPoint(i / k);
        for (const _ of [0, 1]) {
          const q = r() * TAU,
            z2 = mix(size[0], size[1], r()) * mix(1, 0.55, i / k);
          m.aim(
            p.x,
            p.y,
            p.z,
            Math.cos(q),
            0.3 + r() * 0.5,
            Math.sin(q),
            z2,
            Math.cos(q) * 0.8,
            -0.8 - r() * 0.5,
            Math.sin(q) * 0.8,
          );
        }
      }
    }
    return Object.values(lots).flatMap(({ m, lines }) => [leafy(m, 12), wood(join(lines), M, 24)]);
  }
  // trees in one piece each, cheap enough for a whole street of them. From further off they have half as many leaves, each a little bigger
  grove(o, spots, M, { n = 1500, size = [0.5, 0.95] } = {}) {
    const t = tree({ height: 11, girth: 0.45, levels: 4, split: [2, 3], spread: 0.62, up: 0.1, ...o }),
      r = rng((o.seed || 1) * 31),
      fewer = (k) => {
        const bigger = size.map((v) => v / Math.sqrt(k));
        return leafage(t.tips, n * k, bigger, rng(9));
      },
      leaves = [leafage(t.tips, n, size, r), fewer(0.53), fewer(0.25)],
      stems = [t.wood, thin(t.wood, 4, 2), thin(t.wood, 3, 4)],
      lots = {};
    for (const [x, y, z, s = 1, q = 0] of spots)
      (lots[z > 125 ? 'gate end' : z > 90 ? 'street' : x < 0 ? 'left' : 'right'] ||= []).push(
        new T.Matrix4().compose(
          V(x, y, z),
          new T.Quaternion().setFromEuler(new T.Euler((r() - 0.5) * 0.16, q, (r() - 0.5) * 0.16)),
          V(s, s, s),
        ),
      );
    return [
      [stems, M.bark],
      [leaves, this.treeM],
    ].flatMap(([shapes, mat]) => {
      const [g, close, plain, glass] = versions(...shapes);
      return Object.values(lots).map((at) => {
        const m = new T.InstancedMesh(g, mat, at.length);
        at.forEach((q, i) => m.setMatrixAt(i, q));
        m.castShadow = m.receiveShadow = true;
        g.computeBoundingBox();
        m.computeBoundingBox();
        m.computeBoundingSphere();
        m.name = 'grove';
        return ways(m, { close, plain, glass, reach: 42, box: m.boundingBox });
      });
    });
  }
  tree(o, M, { each = 5, size = [0.35, 0.7], max = 26000 } = {}) {
    const t = tree({ height: 11, girth: 0.45, levels: 5, split: [2, 3], spread: 0.62, up: 0.1, ...o }),
      r = rng((o.seed || 1) * 31),
      n = Math.min(max, Math.round(t.tips.length * each)),
      m = new Many(LEAF3, this.treeM, n);
    for (let i = 0; i < n; i++) {
      const [p, d] = t.tips[Math.floor(r() * t.tips.length)],
        s = mix(size[0], size[1], r()),
        a = r() * TAU,
        l = size[1] * 1.5;
      m.aim(
        p.x + (r() - 0.5) * l,
        p.y + (r() - 0.5) * l * 0.8,
        p.z + (r() - 0.5) * l,
        Math.cos(a) * 0.7,
        0.6 + r() * 0.6,
        Math.sin(a) * 0.7,
        s,
        d.x + Math.cos(a),
        d.y * 0.4 - r() * 0.4,
        d.z + Math.sin(a),
      );
    }
    return [wood(t.wood, M, 100), leafy(m, 40)];
  }
  // blades wherever where(x, z) says so, standing on y(x, z)
  grass(n, mid, spread, where, y, { tall = [0.4, 1.2], seed = 4, width = 0.035 } = {}) {
    const r = rng(seed),
      [g, close, away, plain] = versions(...[4, 2, 1].map((k) => blade(width, 0.45, k))),
      lots = {};
    for (let i = 0, k = 0; i < n && k < n * 8; k++) {
      const x = mid[0] + (r() - 0.5) * 2 * spread[0],
        z = mid[1] + (r() - 0.5) * 2 * spread[1];
      if (r() > where(x, z)) continue;
      const h = mix(tall[0], tall[1], r() * r());
      (lots[lot(z)] ||= []).push([x, y(x, z) - 0.04, z, (r() - 0.5) * 0.5, r() * TAU, 0, h * 1.2, h, h]);
      i++;
    }
    return Object.values(lots).map((all) => {
      const m = new Many(g, this.grassM, all.length, { shadow: false });
      for (const q of all) m.put(...q);
      return crowd(m.done().mesh, { close, away, plain, some: 0.6, reach: 16 });
    });
  }
}
// roots that found a wall and went down it. Each starts at a point on the edge and feels its way to the foot
export function roots(from, foot, n, { seed = 1, r0 = 0.34, wide = 7, out = 0.22, split = 0.5 } = {}) {
  const r = rng(seed * 53),
    L = [];
  const run = (x, y, rad, dir, lv) => {
    const pts = [];
    let k = 0;
    while (y > foot && k < 40) {
      pts.push(V(x, y, from[2] + out * (0.6 + rad) + noise(x * 0.7, y * 0.7, seed) * 0.12));
      if (lv < 3 && k > 1 && r() < split * 0.16) run(x, y, rad * 0.62, -dir + (r() - 0.5), lv + 1);
      y -= 0.9 + r() * 0.8;
      dir = dir * 0.82 + (r() - 0.5) * 0.9;
      x += dir * 0.8;
      k++;
    }
    pts.push(V(x + dir, foot - 0.2, from[2] + out + 1.0 * rad * 3));
    if (pts.length > 2)
      L.push(
        pipe(pts, (t) => rad * mix(1, 0.45, t) * (1 + 0.18 * Math.sin(t * 30 + seed)), 7, pts.length * 3),
      );
  };
  for (let i = 0; i < n; i++)
    run(
      from[0] + (r() - 0.5) * 2.4,
      from[1] + r() * 0.8,
      r0 * mix(0.45, 1, r()),
      (i / (n - 1 || 1) - 0.5) * wide * 0.5,
      0,
    );
  return L;
}

/* leaves lying on the water, some with a flower standing in them */
export function lilies(w, n, where) {
  const r = rng(77),
    P = [0, 0, 0],
    I = [],
    k = 14;
  for (let i = 0; i <= k; i++) {
    const a = 0.16 + (i / k) * (TAU - 0.32),
      q = 1 + 0.03 * Math.sin(a * 9);
    P.push(Math.cos(a) * q, 0.025 + 0.03 * Math.sin(a * 5), Math.sin(a) * q);
    if (i) I.push(0, i + 1, i);
  }
  const g = geo(
    P,
    null,
    I,
    Array.from({ length: (P.length / 3) * 2 }, (_, i) =>
      i % 2 ? P[(i >> 1) * 3 + 2] * 0.5 + 0.5 : P[(i >> 1) * 3] * 0.5 + 0.5,
    ),
  );
  const m = new T.MeshPhysicalMaterial({
    color: '#4c6b2c',
    roughness: 0.42,
    side: T.DoubleSide,
    clearcoat: 0.5,
    clearcoatRoughness: 0.3,
  });
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vQ;varying float vJ;')
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n{vec2 q=vQ-.5;float a=atan(q.y,q.x),r=length(q)*2.;float v=smoothstep(.10,.0,abs(fract(a*2.6)-.5)*r);diffuseColor.rgb*=.62+.5*r+.5*v*.5;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.055,.03),smoothstep(.86,1.,r)*.7+step(.86,vJ)*.5);diffuseColor.rgb*=.75+.5*fract(vJ*7.);}',
      );
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vQ;varying float vJ;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvQ=uv;vJ=fract(instanceMatrix[3].x*3.71+instanceMatrix[3].z*1.93);',
      );
  };
  const pads = {},
    heads = [];
  for (let i = 0, t = 0; i < n && t < n * 30; t++) {
    const [x, z] = where(r);
    if (noise(x * 0.22, z * 0.22, 5) < 0.06) continue;
    (pads[lot(z)] ||= []).push([x, 0.015 + r() * 0.012, z, 0, r() * TAU, 0, 0.28 + r() * r() * 0.75]);
    if (r() < 0.13)
      heads.push([
        x + (r() - 0.5) * 0.8,
        0.1 + r() * 0.22,
        z + (r() - 0.5) * 0.8,
        0.32 + r() * 0.22,
        r() * 9,
      ]);
    i++;
  }
  const meshes = Object.values(pads).map((all) => {
    const o = new Many(g, m, all.length, { shadow: false });
    for (const q of all) o.put(...q);
    spread(o.done().mesh);
    o.mesh.name = 'pads';
    o.mesh.userData.noMirror = true; // it lies on its own reflection
    return o.mesh;
  });
  // flowers: three rings of petals that open. open(k) sets them all
  const [pet, all, half, few] = (() => {
      const P = [],
        U2 = [];
      for (let j = 0; j <= 4; j++)
        for (const s of [-1, 0, 1]) {
          const t = j / 4,
            wd = 0.3 * Math.sin(Math.PI * Math.pow(t, 0.75) * 0.94 + 0.06);
          P.push(s * wd, t, s * s * 0.1 * (1 - t) - 0.16 * t * t + 0.04);
          U2.push(s * 0.5 + 0.5, t);
        }
      const [all, half, few] = [
        [
          [0, 1, 2],
          [0, 1, 2, 3, 4],
        ],
        [
          [0, 1, 2],
          [0, 2, 4],
        ],
        [
          [0, 2],
          [0, 2, 4],
        ],
      ].map((q) => weave(3, ...q));
      return [geo(P, null, [...all, ...half, ...few], U2), all.length, half.length, few.length];
    })(),
    pm = new T.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0.55,
      side: T.DoubleSide,
      sheen: 0.5,
      sheenColor: new T.Color('#ffc7d8'),
    });
  pm.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vT2;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvT2=uv.y;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vT2;')
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\ndiffuseColor.rgb=mix(vec3(.86,.62,.30),mix(vec3(.92,.72,.74),vec3(.80,.20,.36),smoothstep(.45,1.,vT2)),smoothstep(.0,.25,vT2));',
      );
  };
  const np = 19,
    beds = [...new Set(heads.map((h) => lot(h[2])))].map((l) => {
      const mine = heads.filter((h) => lot(h[2]) === l);
      return [mine, new Many(pet, pm, mine.length * np, { shadow: false })];
    }),
    E = new T.Euler(),
    Q = new T.Quaternion(),
    M1 = new T.Matrix4();
  let was = -1;
  const open = (k) => {
    if (Math.abs(k - was) < 0.004) return;
    was = k;
    for (const [mine, petals] of beds) {
      mine.forEach(([x, y, z, s, a], h) => {
        let i = h * np;
        const kk = clamp(k * 1.3 - (h % 5) * 0.06);
        for (const [n, lean, off] of [
          [8, 1.25, 0],
          [6, 0.85, 0.3],
          [5, 0.45, 0.1],
        ])
          for (let j = 0; j < n; j++) {
            const q = a + off + (j / n) * TAU;
            E.set(mix(0.1, lean, kk), q, 0, 'YXZ');
            Q.setFromEuler(E);
            M1.compose(V(x + Math.sin(q) * 0.06 * s, y, z + Math.cos(q) * 0.06 * s), Q, V(s * 0.8, s, s));
            petals.set(i++, M1);
          }
      });
      petals.done();
    }
  };
  open(0.12);
  for (const [, { mesh: o }] of beds) {
    o.name = 'petals';
    ways(o, {
      close: [0, all],
      away: [all, half],
      plain: [all + half, few],
      reach: 14,
      box: spread(o),
    });
  }
  return { meshes: [...meshes, ...beds.map((b) => b[1].mesh)], open };
}
