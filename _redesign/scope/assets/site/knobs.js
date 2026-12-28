/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a hand can turn or throw: knobs, a switch with a lamp beside it, and two sockets.
import * as T from './kit/three.min.js';
import { at, box, join } from './kit/geo.js';
import { turn } from './turned.js';
import { TAU } from './kit/shape.js';

// a cap with grooves for the fingers
const flute = (r1, r0, h, n) => {
  const g = new T.CylinderGeometry(r1, r0, h, n * 4, 1),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      a = Math.atan2(z, x),
      l = Math.hypot(x, z);
    if (l > r1 * 0.5) {
      const k = 1 - 0.05 * (0.5 + 0.5 * Math.cos(a * n));
      p.setX(i, x * k);
      p.setZ(i, z * k);
    }
  }
  const f = g.toNonIndexed();
  f.computeVertexNormals();
  return f;
};

// a fluted cap on a skirt, with a white line to read it by
function knob(tube, { r: R }, put) {
  const sk = turn(
    [
      [0, 0.3],
      [R * 0.82, 0.3],
      [R * 0.98, 0.14],
      [R, 0.02],
      [R, -0.02],
    ],
    48,
  );
  sk.rotateX(Math.PI / 2);
  put(sk, tube.mBlack);
  const cap = flute(R * 0.66, R * 0.72, 0.75, 18);
  cap.rotateX(Math.PI / 2);
  cap.translate(0, 0, 0.62);
  put(cap, tube.mBlack);
  const lid = turn(
    [
      [0, 0.07],
      [R * 0.5, 0.07],
      [R * 0.56, 0.04],
      [R * 0.58, 0],
    ],
    40,
  );
  lid.rotateX(Math.PI / 2);
  lid.translate(0, 0, 0.985);
  put(lid, tube.mSteel);
  const ln = join([
    at(box(0.06, R * 0.28, 0.03), 0, R * 0.83, 0.24, -0.45),
    at(box(0.065, R * 0.44, 0.03), 0, R * 0.4, 1.045),
    at(box(0.06, 0.03, 0.42), 0, R * 0.672, 0.8),
  ]);
  put(ln, tube.mWhite);
}
// a lamp that is on while the sound is
function lamp(tube, o) {
  const jewel = new T.Mesh(
    new T.SphereGeometry(0.18, 24, 14, 0, TAU, 0, Math.PI / 2),
    (tube.lampGlass ??= new T.ShaderMaterial({
      uniforms: tube.u,
      vertexShader:
        'varying vec3 n,W;void main(){n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader:
        'uniform vec3 uHue;uniform float uLamp;varying vec3 n,W;void main(){vec3 I=normalize(W-cameraPosition);float f=max(dot(-I,n),0.),k=.5+.5*sin(atan(n.y,n.x)*10.)*sin(f*9.);gl_FragColor=vec4(uHue*(.02+uLamp*(1.2+5.*pow(f,4.))*(.6+.7*k))+pow(max(dot(reflect(I,n),normalize(vec3(-.4,.7,.6))),0.),60.)*.3,1.);}',
    })),
  );
  jewel.rotation.x = Math.PI / 2;
  jewel.position.set(0.85, 0, 0.06);
  o.add(jewel);
}
function lever(tube, put) {
  const nut = turn(
    [
      [0.0, 0.13],
      [0.24, 0.13],
      [0.3, 0.1],
      [0.34, 0],
    ],
    6,
  );
  nut.rotateX(Math.PI / 2);
  put(nut, tube.mSteel);
  const bat = turn(
    [
      [0, 1.0],
      [0.11, 0.97],
      [0.15, 0.88],
      [0.12, 0.5],
      [0.07, 0.0],
    ],
    24,
  );
  bat.rotateX(Math.PI / 2);
  const b = put(bat, tube.mSteel);
  b.name = 'bat';
  b.position.z = 0.08;
  const holder = turn(
    [
      [0.17, 0.02],
      [0.21, 0.14],
      [0.27, 0.12],
      [0.3, 0],
    ],
    32,
  );
  holder.rotateX(Math.PI / 2);
  holder.translate(0.85, 0, 0);
  put(holder, tube.mSteel);
}
function socket(tube, put) {
  const g = turn(
    [
      [0.1, 0.12],
      [0.1, 0.62],
      [0.21, 0.62],
      [0.21, 0.5],
      [0.235, 0.5],
      [0.235, 0.12],
      [0.34, 0.12],
      [0.34, 0],
    ],
    28,
  );
  g.rotateX(Math.PI / 2);
  put(g, tube.mSteel);
}
export function controls(tube, { knobs }) {
  for (const q of knobs) {
    const o = new T.Group();
    o.position.set(q.x, q.y, 0);
    tube.box.add(o);
    const put = (g, m) => {
      const e = new T.Mesh(g, m);
      e.castShadow = e.receiveShadow = true;
      o.add(e);
      return e;
    };

    if (q.kind === 'knob') knob(tube, q, put);
    if (q.kind === 'jack') socket(tube, put);
    if (q.kind === 'switch') {
      lever(tube, put);
      lamp(tube, o);
    }
    tube.knob[q.id] = { ...q, o };
  }
}
