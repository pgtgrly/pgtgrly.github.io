/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything that hangs and stands in the hall, as lists the graphics card can draw at once: the things, the reels under the roof, the threads.
import * as T from './kit/three.min.js';
import { THINGS, build, stock } from './things.js';
import { LIGHT } from './light.js';
import { props, beams, pulley } from './props.js';

const THIN = { kite: 0.8, umbrella: 0.75, book: 0.1 }; // light comes through these

// a list of four numbers for each copy of a shape
const four = (g, n, name, v) => {
  const a = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4);
  for (let i = 0; i < n; i++) a.array.set(v, i * 4);
  g.setAttribute(name, a);
  return a;
};
const copies = (shape, n) => {
  const g = new T.InstancedBufferGeometry();
  g.index = shape.index;
  for (const a of ['position', 'normal', 'color', 'aM']) g.setAttribute(a, shape.attributes[a]);
  g.instanceCount = n;
  four(g, n, 'iC', [1, 1, 1, 0]);
  return g;
};
const show = (scene, g, m) => {
  const mesh = new T.Mesh(g, m);
  mesh.frustumCulled = false;
  scene.add(mesh);
  return mesh;
};

/* hundreds of things of fifty kinds. Each kind is one shape, drawn as often as it hangs there */
export function things(hall, mats, small) {
  const items = (hall.items = stock()),
    types = Object.keys(THINGS),
    N = items.length;
  hall.n = N;
  hall.P = new Float32Array(N * 3);
  hall.Q = new Float32Array(N * 4).fill(0);
  hall.K = new Float32Array(N).fill(1);
  hall.T = new Float32Array(N * 8);
  hall.R = new Float32Array(N);
  hall.half = new Float32Array(N * 3);
  hall.kinds = [];
  hall.fine = [];
  const col = new T.Color();
  types.forEach((type) => {
    const ids = [];
    items.forEach((o, i) => {
      if (o.type === type) ids.push(i);
    });
    if (!ids.length) return;
    const g0 = build(type, small ? 0.6 : 0.85),
      [g, lo] = [g0, build(type, 0.4)].map((q) => {
        const g = new T.InstancedBufferGeometry();
        g.index = q.index;
        for (const a of ['position', 'normal', 'color', 'aM']) g.setAttribute(a, q.attributes[a]);
        g.instanceCount = ids.length;
        return g;
      }),
      mk = (name, s) => {
        const a = new T.InstancedBufferAttribute(new Float32Array(ids.length * s), s);
        a.setUsage?.(35048);
        g.setAttribute(name, a);
        lo.setAttribute(name, a);
        return a;
      },
      iP = mk('iP', 4),
      iQ = mk('iQ', 4),
      iC = mk('iC', 4),
      iD = mk('iD', 3),
      iT = mk('iT', 4),
      iTq = mk('iTq', 4);
    ids.forEach((i, j) => {
      col.set(items[i].dip[0]);
      iC.array.set([col.r, col.g, col.b, THIN[type] || 0], j * 4);
      col.set(items[i].dip[1]);
      iD.array.set([col.r, col.g, col.b], j * 3);
      hall.R[i] = g0.boundingSphere.radius;
      const b = g0.boundingBox.max;
      hall.half.set([b.x, b.y, b.z], i * 3);
    });
    for (const [s, m, h] of [
      [hall.scene, mats.main, g],
      [hall.sunScene, mats.sun, lo],
      [hall.mirScene, mats.mirror, lo],
    ]) {
      const q = show(s, h, m);
      if (h === g) hall.fine.push([q, lo]);
    }
    hall.kinds.push({ ids, iP, iQ, iT, iTq });
  });
}

/* what stands about, and the reels under the roof */
export function about(hall, mats) {
  for (const [g, roof] of [
    [props(), 0],
    [beams(), 1],
  ]) {
    const pg = copies(g, 1);
    four(pg, 1, 'iP', [0, 0, 0, 1]);
    four(pg, 1, 'iQ', [0, 0, 0, 1]);
    for (const [s, m] of [
      [hall.scene, mats.plain],
      [hall.sunScene, mats.sun],
      [hall.mirScene, mats.plainMirror],
    ]) {
      if (roof && s !== hall.scene) continue;
      const q = show(s, pg, m);
      if (roof) hall.roof = q;
    }
  }
  const rg = copies(pulley(), hall.n);
  hall.rP = four(rg, hall.n, 'iP', [0, 0, 0, 1]);
  hall.rQ = four(rg, hall.n, 'iQ', [0, 0, 0, 1]);
  hall.wind = Float32Array.from({ length: hall.n }, (_, i) => i * 2.4);
  {
    show(hall.scene, rg, mats.plain);
  }
}

/* one thread for each thing, and some to spare */
export function threads(hall, sh, spare) {
  const N = hall.n + spare;
  const tg = new T.InstancedBufferGeometry();
  tg.setAttribute(
    'position',
    new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3),
  );
  tg.setIndex([0, 1, 2, 0, 2, 3]);
  hall.tA = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4);
  hall.tB = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4);
  tg.setAttribute('iA', hall.tA);
  tg.setAttribute('iB', hall.tB);
  tg.instanceCount = N;
  const tm = new T.Mesh(
    tg,
    sh(
      `attribute vec4 iA,iB;varying float vA;varying vec3 vW;uniform vec2 uScr;uniform float uPx;void main(){vec3 w=mix(iA.xyz,iB.xyz,position.y);vW=w;vec4 a=projectionMatrix*viewMatrix*vec4(w,1.);float px=uPx*.0034/max(a.w,.1),k=max(px,1.1);vA=px/k*iB.w*smoothstep(.5,1.6,a.w);a.x+=position.x*k*uScr.x*a.w;gl_Position=a;}`,
      LIGHT +
        'varying float vA;varying vec3 vW;uniform float uLine;void main(){vec3 c=vec3(.3,.28,.25)*soft(vW,vec3(.6,0.,.8))+vec3(.3,.27,.22)*uSunC*sunWin(vW);gl_FragColor=vec4(c,vA*.8*uLine);}',
      { transparent: true, depthWrite: false },
    ),
  );
  tm.frustumCulled = false;
  tm.renderOrder = 5;
  hall.scene.add(tm);
}

/* one more thing with colours of its own, that is moved by hand. The way to put it somewhere comes back. light: it shines, so it throws no shadow */
export function loner(hall, mats, shape, light) {
  const g = copies(shape, 1),
    P = four(g, 1, 'iP', [0, -50, 0, 0]),
    Q = four(g, 1, 'iQ', [0, 0, 0, 1]);
  const all = [show(hall.scene, g, mats.plain), show(hall.mirScene, g, mats.plainMirror)];
  if (!light) all.push(show(hall.sunScene, g, mats.sun));
  return (p, q, size) => {
    for (const m of all) m.visible = size > 0;
    if (!size) return;
    P.array.set([p.x, p.y, p.z, size]);
    Q.array.set([q.x, q.y, q.z, q.w]);
    P.needsUpdate = Q.needsUpdate = true;
  };
}
