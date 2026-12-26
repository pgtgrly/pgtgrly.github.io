/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One tree, in leaf and in flower: the season decides what it wears. Most of them stand outside the picture and only throw their shade into it.
import * as T from '../kit/three.min.js';
import { TAU } from '../kit/shape.js';
import { geo, mesh } from '../kit/geo.js';
import { leaves, thinStuff, tree } from '../kit/nature.js';

export const maple = () => {
  const P = [[0, 0, 0]],
    I = [];
  const tips = [
      [-2.5, 0.42],
      [-1.75, 0.72],
      [-0.88, 0.95],
      [0, 1.08],
      [0.88, 0.95],
      [1.75, 0.72],
      [2.5, 0.42],
    ],
    pts = [];
  tips.forEach(([a, l], i) => {
    pts.push([a, l]);
    if (i < 6) pts.push([(a + tips[i + 1][0]) / 2, 0.34]);
  });
  pts.unshift([-3.0, 0.12]);
  pts.push([3.0, 0.12]);
  for (const [a, l] of pts)
    P.push([Math.sin(a) * l * 0.5, l > 0.4 ? -0.05 * l : 0.03, Math.cos(a) * l * 0.5]);
  for (let i = 1; i < P.length - 1; i++) I.push(0, i, i + 1);
  return geo(
    P.flat(),
    null,
    I,
    P.flatMap((p) => [p[0] + 0.5, Math.hypot(p[0], p[2]) * 1.8]),
  );
};
export const flower = () => {
  const P = [],
    I = [],
    U = [];
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * TAU,
      o = P.length / 3;
    for (const [x, z, y] of [
      [0, 0, 0],
      [-0.2, 0.26, 0.05],
      [-0.15, 0.46, 0.11],
      [0, 0.42, 0.1],
      [0.15, 0.46, 0.11],
      [0.2, 0.26, 0.05],
    ]) {
      P.push(x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a));
      U.push(x + 0.5, z * 2);
    }
    for (let i = 1; i < 5; i++) I.push(o, o + i, o + i + 1);
  }
  return geo(P, null, I, U);
};
export const petal = () => {
  const o = [
      [0, 0],
      [-0.055, 0.045],
      [-0.105, 0.11],
      [-0.122, 0.18],
      [-0.095, 0.245],
      [-0.04, 0.272],
      [0, 0.238],
    ],
    P = [0, 0.01, 0.14],
    U = [0.5, 0.5],
    I = [],
    all = [
      ...o,
      ...o
        .slice(1, -1)
        .reverse()
        .map(([x, z]) => [-x, z]),
    ];
  for (const [x, z] of all) {
    P.push(x, 0.012 + 2.6 * x * x + 1.1 * (z - 0.13) * (z - 0.13), z);
    U.push(x * 4 + 0.5, z / 0.272);
  }
  for (let i = 0; i < all.length; i++) I.push(0, 1 + i, 1 + ((i + 1) % all.length));
  return geo(P, null, I, U);
};
export function wear(w) {
  const u = w.sand.u;
  return {
    // materials that appear and leave with the year
    leaf: (k) =>
      thinStuff(w.wind, {
        rough: 0.55,
        sway: 0.0,
        vary: 0.15,
        back: 1.5,
        uniforms: { uSeas: u.uSeas, uLeaf: w.uLeaf },
        vhead: 'uniform float uLeaf;',
        vert: `transformed*=smoothstep(vK-.02,vK+.10,uLeaf*1.12);`,
        head: 'uniform float uSeas;',
        cut: `{float a=smoothstep(1.75,2.35,uSeas+(vK-.5)*.35),q=fract(vK*7.3);vec3 g=mix(vec3(.12,.26,.035),vec3(.26,.38,.06),q),m=mix(vec3(.72,.085,.018),vec3(.95,.34,.035),q*q);diffuseColor.rgb=mix(g,m,a)*(.75+.4*vL.y);}`,
        key: 'leaf' + k,
      }),
    blossom: (k) =>
      thinStuff(w.wind, {
        rough: 0.6,
        vary: 0.06,
        back: 1.4,
        uniforms: { uBloom: w.uBloom },
        vhead: 'uniform float uBloom;',
        vert: 'transformed*=smoothstep(vK-.02,vK+.10,uBloom*1.12);',
        cut: 'diffuseColor.rgb=mix(vec3(.95,.38,.52),vec3(1.,.76,.83),smoothstep(.0,.8,vL.y));',
        key: 'bloom' + k,
      }),
  };
}
// a tree that stands outside the picture and only throws its shade into it
const ghostly = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
export function trees(w, S, places) {
  const W = wear(w),
    t = tree({
      seed: 5,
      height: 9,
      girth: 0.26,
      levels: w.phone ? 5 : 6,
      split: [2, 3],
      spread: 0.62,
      lean: 0.5,
      up: 0.02,
      twist: 0.85,
      taper: 0.7,
      bare: 0.27,
    }),
    lg = maple(),
    fg = flower(),
    g = new T.Group();
  const lm = W.leaf('t'),
    fm = W.blossom('t'),
    A = leaves(t.tips, lg, lm, {
      each: w.phone ? 3 : 5,
      size: [0.3, 0.52],
      loose: 0.7,
      seed: 3,
      max: w.phone ? 3500 : 9000,
    }),
    B = leaves(t.tips, fg, fm, {
      each: w.phone ? 5 : 8,
      size: [0.26, 0.4],
      loose: 0.42,
      seed: 8,
      max: w.phone ? 5000 : 14000,
    });
  const lone = geo([0, 0, -0.42, 0.34, 0.05, 0, 0, 0, 0.42, -0.34, 0.05, 0], null, [0, 2, 1, 0, 3, 2]),
    of = (m, g, mat) => {
      const o = new T.InstancedMesh(g, mat, m.count);
      o.instanceMatrix = m.instanceMatrix;
      o.count = m.count;
      o.frustumCulled = false;
      return o;
    };
  g.userData.all = places.map(([x, y, z, ry, s, ghost]) => {
    const one = new T.Group(),
      wd = mesh(t.wood, ghost ? ghostly : S.bark),
      a = of(A, ghost ? lone : lg, ghost ? ghostly : lm),
      b = of(B, ghost ? lone : fg, ghost ? ghostly : fm);
    if (ghost) one.userData.n = [(A.count * ghost) | 0, (B.count * ghost) | 0];
    for (const o of [wd, a, b]) {
      o.castShadow = !!ghost;
      o.receiveShadow = false;
      o.frustumCulled = false;
    }
    one.add(wd, a, b);
    one.position.set(x, y, z);
    one.rotation.set(0, ry, 0);
    one.scale.setScalar(s);
    g.add(one);
    return one;
  });
  // what they wear today, and a little wind
  g.userData.step = (seen) =>
    g.userData.all.forEach((one, i) => {
      one.visible = seen(one, i);
      if (!one.visible) return;
      const [, a, b] = one.children,
        n = one.userData.n;
      a.visible = w.uLeaf.value > 0.01;
      b.visible = w.uBloom.value > 0.01;
      if (n) {
        a.count = (2.2 * n[0] * w.uLeaf.value) | 0;
        b.count = (n[1] * w.uBloom.value) | 0;
      }
      one.rotation.z = w.still ? 0 : 0.006 * Math.sin(w.t * 0.9 + one.position.x);
    });
  return g;
}
