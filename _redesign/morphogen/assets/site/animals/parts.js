/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Things every animal here has a use for: lids, breath, fins, a blink.
import * as T from '../kit/three.min.js';
import { smooth } from '../kit/shape.js';
import { V3 } from '../coat.js';

// a number as GLSL likes it, a uniform, a matrix
export const f4 = (v) => v.toFixed(4),
  num = (v) => ({ value: v }),
  Mx = () => new T.Matrix4();
const A = V3();
export const thread = (pts, r, n = 14, m = 5) => {
  const c = new T.CatmullRomCurve3(pts);
  const g = new T.TubeGeometry(c, n, 1, m),
    p = g.attributes.position;
  for (let i = 0; i <= n; i++) {
    const o = c.getPointAt(i / n),
      k = r * (1 - (i / n) * 0.9);
    for (let j = 0; j <= m; j++) {
      const q = i * (m + 1) + j;
      A.fromBufferAttribute(p, q).sub(o).multiplyScalar(k).add(o);
      p.setXYZ(q, A.x, A.y, A.z);
    }
  }
  return g;
};
export class Blinker {
  constructor(gap = 4) {
    this.t = 1.5;
    this.gap = gap;
    this.v = 0;
    this.hold = 0;
  }
  step(dt) {
    this.t -= dt;
    if (this.t < 0) this.t = this.gap * (0.5 + Math.random());
    const b = this.t < 0.22 ? Math.sin((this.t / 0.22) * Math.PI) : 0;
    this.hold += ((this.want || 0) - this.hold) * Math.min(1, dt * 5);
    return (this.v = Math.max(b, this.hold));
  }
}

// the opening between two lids, for the page's own shaders: below zero there is no skin. Same sums as `eye` in leopard.js
export const LIDS = (E, at, k) =>
  `uniform vec3 uOpen;uniform float uShut,uWry;float lidAt(vec3 R,out float l){vec3 q=(R-${at})/${f4(k)};vec3 d=vec3(abs(q.x),q.yz)-vec3(${E.at.map(f4)});float a=d.x*${f4(Math.cos(E.yaw))}-d.z*${f4(Math.sin(E.yaw))},g=d.x*${f4(Math.sin(E.yaw))}+d.z*${f4(Math.cos(E.yaw))},p=a*${f4(Math.cos(E.tilt))}+d.y*${f4(Math.sin(E.tilt))},s=-a*${f4(Math.sin(E.tilt))}+d.y*${f4(Math.cos(E.tilt))};l=length(d)/${f4(E.r)};if(g<0.||l>1.7)return 9.;p/=length(d);s/=length(d);float h=1.-p*p/(uOpen.x*uOpen.x);return max(s-mix(uOpen.y,-uOpen.z*.86,min(1.,uShut+(q.x>0.?uWry:0.)))*h,-uOpen.z*h-s);}`;

// in, a little rest, slowly out, a longer rest
export const breath = (t, T) => {
  const p = (((t / T) % 1) + 1) % 1;
  return p < 0.3 ? smooth(0, 0.3, p) : p < 0.38 ? 1 : 1 - smooth(0.38, 0.84, p);
};
export const ear = (t) => {
  const p = t % 6.3;
  return p < 0.5 ? Math.sin((p / 0.5) * Math.PI * 3) * 0.45 * (1 - p / 0.5) : Math.sin(t * 0.4) * 0.06;
};

/* a thin skin between rays, see-through at the rim, laid over a strip whose points are given by `at`: u along it, v out from the body */
function web(at, color, wavy, n, rays) {
  const g = new T.PlaneGeometry(1, 1, n, 6),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...at(p.getX(i) + 0.5, p.getY(i) + 0.5));
  g.computeVertexNormals();
  const U = { uT: num(0), uW: num(wavy) },
    M = new T.MeshPhysicalMaterial({
      color,
      roughness: 0.35,
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      clearcoat: 0.6,
    });
  M.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uT,uW;varying vec2 vF;')
      .replace(
        '#include <begin_vertex>',
        `vec3 transformed=position;vF=uv;transformed.z+=sin(uT*7.+uv.x*${f4(rays * 0.7)}-uv.y*2.5)*uW*uv.y;`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vF;')
      .replace(
        '#include <color_fragment>',
        `float ry=pow(abs(cos(vF.x*${f4(rays * Math.PI)})),6.);diffuseColor.rgb*=mix(.75,1.15,ry);diffuseColor.a=mix(.62,.96,ry)*mix(1.,.55,vF.y);`,
      );
  };
  M.customProgramCacheKey = () => 'web' + rays;
  const o = new T.Mesh(g, M);
  o.U = U;
  o.castShadow = true;
  return o;
}
/* a fan of a fin, from angle a0 to a1 */
export const fin = (a0, a1, r0, r1, color, wavy = 0.06) =>
  web(
    (u, v) => {
      const a = a0 + (a1 - a0) * u,
        r = r0 + (r1 - r0) * v * (0.86 + 0.14 * Math.cos((u - 0.5) * 3));
      return [Math.cos(a) * r, Math.sin(a) * r, Math.cos(u * 60) * 0.012 * v];
    },
    color,
    wavy,
    26,
    10,
  );
/* a long fringe along an edge: edge(u) gives a point of the body, out(u) how far the fringe stands out there and which way */
export const fringe = (edge, out, color, wavy = 0.05) =>
  web(
    (u, v) => {
      const [x, y] = edge(u),
        [dx, dy] = out(u);
      return [x + dx * v, y + dy * v, 0.02 - v * 0.04];
    },
    color,
    wavy,
    70,
    34,
  );
// The antennae and tail move in every frame. The curve bends, but its
// cross sections, index and two GPU buffers can live as long as the animal.
const SPANS = 22,
  SIDES = 7;
const ring = Array.from({ length: SIDES }, (_, i) => {
  const a = (i * Math.PI * 2) / SIDES;
  return [-Math.cos(a), Math.sin(a)];
});
function filament(r, joints) {
  const points = Array.from({ length: joints }, () => V3());
  const curve = new T.CatmullRomCurve3(points);
  const geometry = new T.BufferGeometry();
  const data = () =>
    new T.BufferAttribute(new Float32Array((SPANS + 1) * SIDES * 3), 3).setUsage(T.DynamicDrawUsage);
  const position = data(),
    normal = data(),
    index = [];
  for (let i = 0; i < SPANS; i++) {
    for (let j = 0; j < SIDES; j++) {
      const a = i * SIDES + j,
        b = i * SIDES + ((j + 1) % SIDES);
      index.push(a, a + SIDES, b, a + SIDES, b + SIDES, b);
    }
  }
  geometry.setIndex(index);
  geometry.setAttribute('position', position);
  geometry.setAttribute('normal', normal);
  const sphere = (geometry.boundingSphere = new T.Sphere());
  const path = Array.from({ length: SPANS + 1 }, () => V3());
  const T0 = V3(),
    N = V3(),
    B = V3(),
    O = V3();
  function bend(lamp) {
    let reach = 0;
    sphere.center.copy(points[0]);
    for (let i = 0; i <= SPANS; i++) {
      curve.getPoint(i / SPANS, path[i]);
      reach = Math.max(reach, path[i].distanceToSquared(sphere.center));
    }
    sphere.radius = Math.sqrt(reach) + r;
    // Carry each section's normal along the new tangent. This also
    // works on an almost straight antenna, where curvature vanishes.
    N.set(0, 0, 1);
    for (let i = 0; i <= SPANS; i++) {
      const at = path[i];
      T0.subVectors(path[i + 1] ?? at, path[i - 1] ?? at);
      if (T0.lengthSq() < 1e-10) T0.copy(UP);
      T0.normalize();
      if (Math.abs(N.dot(T0)) > 0.9999) N.set(Math.abs(T0.x) < 0.9 ? 1 : 0, 0, Math.abs(T0.x) < 0.9 ? 0 : 1);
      B.crossVectors(T0, N).normalize();
      N.crossVectors(B, T0);
      for (let j = 0; j < SIDES; j++) {
        const k = i * SIDES + j;
        O.copy(N).multiplyScalar(ring[j][0]).addScaledVector(B, ring[j][1]);
        normal.setXYZ(k, O.x, O.y, O.z);
        position.setXYZ(k, at.x + O.x * r, at.y + O.y * r, at.z + O.z * r);
      }
    }
    position.needsUpdate = normal.needsUpdate = true;
    lamp.position.copy(path[SPANS]);
    lamp.quaternion.setFromUnitVectors(UP, T0);
  }
  return { geometry, points, bend };
}
/* a feeler with a square light on the end, and how to lay it along some points */
export function feeler(r, tip, joints = 4, color = '#ff8a2b') {
  const G = new T.Group(),
    line = filament(r, joints),
    wire = new T.Mesh(
      line.geometry,
      new T.MeshPhysicalMaterial({ color: '#7d8f86', roughness: 0.35, clearcoat: 0.5 }),
    ),
    lamp = new T.Mesh(
      new T.BoxGeometry(tip, tip, tip, 1, 1, 1),
      new T.MeshPhysicalMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.6,
        roughness: 0.4,
        clearcoat: 1,
      }),
    );
  wire.castShadow = lamp.castShadow = true;
  G.add(wire, lamp);
  return {
    group: G,
    lamp,
    points: line.points,
    lay: () => line.bend(lamp),
  };
}
const UP = V3(0, 1, 0);
