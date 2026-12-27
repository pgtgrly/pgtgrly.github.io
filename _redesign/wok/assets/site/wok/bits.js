/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The small things that fly with the food: spring onion, chilli, sesame, sprouts, tofu, pepper, drops of oil and sauce.
// Where each one is comes straight from a clock (`when`), so everything thrown can be un-thrown by running the clock back.
import * as T from '../kit/three.min.js';
import { at, box, join, paint, pipe } from '../kit/geo.js';
import { rng } from '../kit/shape.js';
import { lit } from './light.js';

const PLACE = /* glsl */ `
attribute vec3 color, aFrom, aGo; attribute vec4 aTurn, aSize; attribute vec2 aLife; // aLife: where it comes to rest, and when it sets off
uniform float uWhen, uG, uLoop, uDrop; varying vec3 vP, vN, vC; varying float vI;
mat3 spin(vec3 a, float t){ a = normalize(a); float c = cos(t), s = sin(t), d = 1. - c; return mat3(c + a.x * a.x * d, a.x * a.y * d + a.z * s, a.x * a.z * d - a.y * s, a.x * a.y * d - a.z * s, c + a.y * a.y * d, a.y * a.z * d + a.x * s, a.x * a.z * d + a.y * s, a.y * a.z * d - a.x * s, c + a.z * a.z * d); }
void main(){
  float t = max(uLoop > 0. ? fract(uWhen / uLoop + aLife.y) * uLoop : uWhen - aLife.y, 0.);
  // it stops where it lands
  float fall = aGo.y * aGo.y + 2. * uG * (aFrom.y - aLife.x), done = uG > 0. && fall > 0. ? (aGo.y + sqrt(fall)) / uG : 1e6; t = min(t, done);
  float g = uLoop > 0. ? smoothstep(0., .04, t) * smoothstep(uLoop, uLoop * .8, t) * step(t, done - .001) : 1.;
  mat3 m = spin(aTurn.xyz, aTurn.w + aSize.w * t); vec3 at = aFrom + aGo * t; at.y = max(at.y - .5 * uG * t * t - uDrop, uDrop > 0. ? aLife.x : -1e6);
  vP = at + m * (position * aSize.xyz * g); vN = normalize(m * (normal / aSize.xyz)); vC = color; vI = float(gl_InstanceID); vec4 world = modelMatrix * vec4(vP, 1.); vP = world.xyz; vN = mat3(modelMatrix) * vN; gl_Position = projectionMatrix * viewMatrix * world;
}`;
export const VEG = /* glsl */ `
uniform vec3 uEye; varying vec3 vP, vN, vC; varying float vI;
void main(){
  vec3 v = normalize(uEye - vP), n = normalize(vN); if (dot(n, v) < 0.) n = -n; n = normalize(n + (vec3(vn(vP * 13.), vn(vP * 13. + 30.), vn(vP * 13. + 60.)) - .5) * .22);
  vec3 c = vC * (.82 + .36 * h1(vec2(vI, 3.))) * (.80 + .4 * vn(vP * vec3(9., 3., 9.)));
  gl_FragColor = vec4(cook(Food(c, c * vec3(1.5, 1.35, .7), .8, .24, .9), vP, n, v, 1.), 1.);
}`;
const DROP = /* glsl */ `
uniform vec3 uEye; varying vec3 vP, vN, vC; varying float vI;
void main(){
  vec3 v = normalize(uEye - vP), n = normalize(vN); float nv = max(dot(n, v), 0.), fr = .03 + .97 * pow(1. - nv, 5.); vec3 bent = refract(-v, n, .69); // the picture inside a drop is upside down
  bent = normalize(bent - n * .75 * nv); vec3 inside_ = room(bent, .05) * mix(vec3(1.), vC, .8); vec3 h = normalize(uKey + v);
  gl_FragColor = vec4(mix(inside_, room(reflect(-v, n), .02), fr) + uKeyCol * pow(max(dot(n, h), 0.), 900.) * 8. + uKeyCol * vC * pow(max(dot(-v, uKey), 0.), 2.) * .25, 1.);
}`;

const ring = (outer, inner, high, skin, flesh, around = 26) => {
  const v = (r, y) => new T.Vector2(r, y),
    b = 0.05,
    h = high / 2,
    wall = [v(outer, -h + b), v(outer * 1.03, 0), v(outer, h - b), v(outer - b, h)],
    cut = [
      v(outer - b, h),
      v((outer + inner) / 2, h + 0.015),
      v(inner + b, h),
      v(inner, h - b),
      v(inner, -h + b),
      v(inner + b, -h),
      v(outer - b, -h),
      v(outer, -h + b),
    ];
  return join([
    paint(new T.LatheGeometry(wall, around), skin),
    paint(new T.LatheGeometry(cut, around), flesh),
  ]);
};
// a drop that is just about to let go
const tear = () =>
  new T.LatheGeometry(
    Array.from({ length: 15 }, (_, i) => {
      const a = (i / 14) * Math.PI,
        c = Math.cos(a);
      return new T.Vector2(
        Math.max(0.001, Math.sin(a) * (1 - 0.175 * (1 - c) * (1 - c))),
        -c * (c < 0 ? 1.9 : 1),
      );
    }),
    20,
  );
export const onion = () => ring(0.44, 0.36, 0.34, '#3f8a1c', '#a9cf5c');
// a bean sprout: a pale crooked stalk with a yellow head
const sprout = () => {
  const p = (x, y, z) => new T.Vector3(x, y, z);
  return join([
    paint(
      pipe(
        [p(-2, 0.3, 0), p(-1, -0.1, 0.1), p(0.2, 0, 0), p(1.3, 0.35, -0.1), p(1.8, 0.9, 0)],
        (t) => 0.06 + 0.16 * Math.min(1, t * 1.6),
        9,
        22,
      ),
      '#f4ecd0',
    ),
    paint(at(new T.SphereGeometry(0.3, 14, 10), 1.92, 1.08, 0, 0, 0, 0.6, [0.8, 1.25, 0.7]), '#e3c64a'),
  ]);
};
const strip = () =>
  paint(
    pipe(
      [
        [-1.5, 0.25],
        [-0.6, -0.05],
        [0.5, -0.05],
        [1.5, 0.3],
      ].map(([x, y]) => new T.Vector3(x, y, 0)),
      0.21,
      8,
      14,
    ).scale(1, 1, 1.7),
    '#c81e0c',
  );

// what each kind is made of. `more` is how it is drawn
const KINDS = {
  onion: onion,
  white: () => ring(0.4, 0.24, 0.2, '#cfe09a', '#eef0c8'),
  chilli: () => ring(0.5, 0.38, 0.2, '#a80d06', '#e2471c'),
  sesame: () => paint(new T.SphereGeometry(0.13, 10, 8).scale(1, 0.5, 0.62), '#f3dfb0'),
  black: () => paint(new T.SphereGeometry(0.13, 10, 8).scale(1, 0.5, 0.62), '#171310'),
  sprout,
  pepper: strip,
  tofu: () => paint(box(1.7, 1.15, 1.7, 0.14, 3), '#eab765'),
  rice: () => paint(new T.SphereGeometry(0.2, 10, 8).scale(1.7, 0.8, 0.85), '#f4e6c8'),
  spice: () => paint(new T.IcosahedronGeometry(0.11, 0), '#b5210c'),
  oil: () => paint(new T.SphereGeometry(1, 20, 14), '#ffb648'),
  sauce: () => paint(tear(), '#8a2a06'),
};
const WET = { oil: true, sauce: true };

export class Bits {
  constructor(eye, repeat = false) {
    this.refills = repeat ? [] : null;
    this.group = new T.Group();
    this.eye = eye;
    this.u = { uWhen: { value: 0 }, uG: { value: 0 }, uLoop: { value: 0 }, uDrop: { value: 0 } };
  }
  // A second toss scatters the same pieces on new trajectories.
  scatter() {
    for (const fill of this.refills) fill();
  }
  // n of one kind. how(r, i) gives { from, go, land, wait, size, turn, spin }; whatever it leaves out has a sensible value
  add(kind, n, how, seed = 3) {
    const from = KINDS[kind](),
      g = new T.InstancedBufferGeometry(),
      a = { aFrom: 3, aGo: 3, aTurn: 4, aSize: 4, aLife: 2 },
      data = Object.fromEntries(Object.entries(a).map(([k, w]) => [k, new Float32Array(n * w)])),
      wet = WET[kind];
    g.index = from.index;
    for (const k of ['position', 'normal', 'color']) g.setAttribute(k, from.attributes[k]);
    const fill = () => {
      const r = rng(seed + n);
      for (let i = 0; i < n; i++) {
        const one = how(r, i),
          s = one.size ?? 1;
        data.aFrom.set(one.from, i * 3);
        data.aGo.set(one.go ?? [0, 0, 0], i * 3);
        data.aTurn.set(one.turn ?? [r() - 0.5, r() - 0.5, r() - 0.5, r() * 6.28], i * 4);
        data.aSize.set(
          [
            s,
            s * (wet ? 1 : 0.85 + r() * 0.35),
            s * (wet ? 1 : 0.72 + r() * 0.35),
            one.spin ?? (r() - 0.5) * 3,
          ],
          i * 4,
        );
        data.aLife.set([one.land ?? -1e4, one.wait ?? 0], i * 2);
      }
    };
    fill();
    if (this.refills) {
      const keys = Object.keys(a);
      this.refills.push(() => {
        fill();
        for (const k of keys) g.attributes[k].needsUpdate = true;
      });
    }
    for (const [k, w] of Object.entries(a)) g.setAttribute(k, new T.InstancedBufferAttribute(data[k], w));
    g.instanceCount = n;
    const m = new T.Mesh(
      g,
      lit(PLACE, wet ? DROP : VEG, { ...this.u, uEye: this.eye }, { side: T.DoubleSide }),
    );
    if (!wet)
      m.userData.shadow = new T.ShaderMaterial({
        uniforms: this.u,
        vertexShader: PLACE,
        fragmentShader: 'void main(){ gl_FragColor = vec4(1.); }',
        side: T.DoubleSide,
      });
    m.frustumCulled = false;
    this.group.add(m);
    return this;
  }
  set({ when = 0, g = 0, loop = 0, drop = 0 }) {
    this.u.uWhen.value = when;
    this.u.uG.value = g;
    this.u.uLoop.value = loop;
    this.u.uDrop.value = drop;
  }
}
