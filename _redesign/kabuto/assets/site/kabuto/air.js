/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What hangs in the air of the room: breath from the masks, smoke from the wick, and flakes of gold leaf after a bang.
import * as T from '../kit/three.min.js';
import { TAU } from '../kit/shape.js';
import { LIGHT } from './light.js';

const PUFFS = 90;
const FLAKES = 420;
const STAY = 2.6; // seconds a puff lasts
const quad = (n) => {
  const g = new T.InstancedBufferGeometry(),
    one = new T.PlaneGeometry(1, 1);
  g.index = one.index;
  g.setAttribute('position', one.attributes.position);
  g.instanceCount = n;
  return g;
};
const list = (g, name, n, size) => {
  const a = new T.InstancedBufferAttribute(new Float32Array(n * size), size);
  a.setUsage(T.DynamicDrawUsage);
  g.setAttribute(name, a);
  return a;
};
const ready = (mesh) => Object.assign(mesh, { frustumCulled: false });

// soft puffs that open, slow down and are gone. They are only seen where the flame reaches them
export class Breath {
  constructor(flame) {
    const g = quad(PUFFS);
    this.at = list(g, 'aAt', PUFFS, 4); // place, and age (0 to 1; 1 is gone)
    this.how = list(g, 'aHow', PUFFS, 3); // size, strength, a number of its own
    this.speed = Array.from({ length: PUFFS }, () => new T.Vector3());
    for (let i = 0; i < PUFFS; i++) this.at.setW(i, 1);
    this.next = 0;
    this.alive = 0;
    this.mesh = ready(
      new T.Mesh(
        g,
        new T.ShaderMaterial({
          uniforms: flame.uniforms,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
          vertexShader: /* glsl */ `
attribute vec4 aAt;
attribute vec3 aHow;
varying vec3 vP, vHow;
varying vec2 vU;
void main() {
  float open = aHow.x * (.35 + 1.4 * sqrt(aAt.w)), turn = aHow.z * 40. + aAt.w * (aHow.z - .5) * 2.;
  vU = position.xy;
  vHow = vec3(aHow.y * smoothstep(0., .12, aAt.w) * pow(max(0., 1. - aAt.w), 1.6), aHow.z, aAt.w);
  vec4 p = viewMatrix * vec4(aAt.xyz, 1.);
  p.xy += mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * position.xy * open;
  vP = aAt.xyz;
  gl_Position = aAt.w >= 1. ? vec4(2., 2., 2., 1.) : projectionMatrix * p;
}`,
          fragmentShader: /* glsl */ `
${LIGHT}
varying vec3 vP, vHow;
varying vec2 vU;
void main() {
  if (uShadowPass > .5) discard;
  float r = length(vU) * 2., wisp = fbm(vec3(vU * 3.4 + vHow.y * 50., vHow.z * 1.5 + vHow.y * 9.)) * 1.3;
  float a = vHow.x * smoothstep(1., .1, r) * smoothstep(.28, .82, wisp + (1. - r) * .32);
  gl_FragColor = vec4((arrives(vP) * .16 + vec3(.02, .028, .045) * min(uScreen, 2.4) + vec3(.3, .36, .5) * uDawn) * a, 1.);
}`,
        }),
      ),
    );
  }
  // some breath from a mouth at p, going along `way` (mm a second)
  puff(p, way, { size = 60, much = 1, spread = 14 } = {}) {
    const i = this.next++ % PUFFS,
      r = () => (Math.random() - 0.5) * spread;
    this.at.setXYZW(i, p.x + r() * 0.3, p.y + r() * 0.3, p.z, 0);
    this.how.setXYZ(i, size * (0.7 + 0.6 * Math.random()), much, Math.random());
    this.how.needsUpdate = true;
    this.speed[i].set(way.x + r(), way.y + r(), way.z + r());
  }
  tick(dt) {
    this.alive = 0;
    for (let i = 0; i < PUFFS; i++) {
      const age = this.at.getW(i);
      if (age >= 1) continue;
      const v = this.speed[i],
        slow = Math.exp(-dt * 1.5);
      this.at.setXYZW(
        i,
        this.at.getX(i) + v.x * dt,
        this.at.getY(i) + (v.y + 9) * dt,
        this.at.getZ(i) + v.z * dt,
        Math.min(1, age + dt / STAY),
      );
      v.multiplyScalar(slow);
      this.alive++;
    }
    this.at.needsUpdate = true;
    this.mesh.visible = this.alive > 0;
  }
}

// gold leaf: thinner than breath, so it comes down slowly, turning over, and is bright only when it faces the flame
export class Leaf {
  constructor(flame) {
    const g = quad(FLAKES);
    this.at = list(g, 'aAt', FLAKES, 4); // place, and how large
    this.turn = list(g, 'aTurn', FLAKES, 3);
    this.list = [];
    this.next = 0;
    this.mesh = ready(
      new T.Mesh(
        g,
        new T.ShaderMaterial({
          uniforms: flame.uniforms,
          side: T.DoubleSide,
          vertexShader: /* glsl */ `
attribute vec4 aAt;
attribute vec3 aTurn;
varying vec3 vP, vN;
varying vec2 vU;
void main() {
  vec3 c = cos(aTurn), s = sin(aTurn);
  mat3 m = mat3(c.y * c.z, c.y * s.z, -s.y, s.x * s.y * c.z - c.x * s.z, s.x * s.y * s.z + c.x * c.z, s.x * c.y, c.x * s.y * c.z + s.x * s.z, c.x * s.y * s.z - s.x * c.z, c.x * c.y);
  vec3 p = position;
  p.z = .18 * sin(position.x * 5. + aTurn.z);
  vN = m * vec3(-.5 * cos(position.x * 5. + aTurn.z), 0., 1.);
  vU = position.xy;
  vP = aAt.xyz + m * p * aAt.w;
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);
}`,
          fragmentShader: /* glsl */ `
${LIGHT}
varying vec3 vP, vN;
varying vec2 vU;
void main() {
  if (abs(vU.x) + abs(vU.y) * .9 > .42 + .1 * noise(vec3(vU * 9., vN.x))) discard;
  if (uShadowPass > .5) { gl_FragColor = vec4(1.); return; }
  vec3 n = normalize(vN) * (gl_FrontFacing ? 1. : -1.), v = normalize(cameraPosition - vP), e = arrives(vP);
  gl_FragColor = vec4(vec3(1., .66, .25) * (e * (.12 + glint(vP, n, v, .34) * .5) + room(vP, reflect(-v, n), .3) * 1.5), 1.);
}`,
        }),
      ),
    );
    this.mesh.visible = false;
  }
  burst(p, many = 260) {
    for (let k = 0; k < many; k++) {
      const a = Math.random() * TAU,
        up = Math.random() * 2 - 0.7,
        fast = 300 + Math.random() * 1100;
      this.list[this.next++ % FLAKES] = {
        p: p.clone(),
        v: new T.Vector3(Math.cos(a) * fast, up * fast * 0.8, Math.abs(Math.sin(a)) * fast * 0.7),
        r: new T.Vector3(Math.random() * 6, Math.random() * 6, Math.random() * 6),
        size: 3 + Math.random() ** 2 * 13,
        spin: 2 + Math.random() * 7,
        own: Math.random() * TAU,
      };
    }
  }
  tick(dt, ground) {
    let any = false;
    this.list.forEach((f, i) => {
      if (f.size > 0) {
        any = true;
        const slow = Math.exp(-dt * 2.6);
        f.v.multiplyScalar(slow);
        f.own += dt * f.spin * 0.4;
        f.p.addScaledVector(f.v, dt);
        // it slides from side to side on its way down
        if (f.p.y > ground)
          f.p.add(
            new T.Vector3(
              Math.sin(f.own * 1.7) * 60 * dt,
              -(38 + 30 * Math.sin(f.own * 1.7) ** 2) * dt,
              Math.cos(f.own) * 20 * dt,
            ),
          );
        else f.size -= dt * 1.1;
        if (f.p.y > ground) f.r.addScalar(dt * f.spin * 0.6);
        else f.r.set(Math.PI / 2, 0, f.r.z);
      }
      this.at.setXYZW(i, f.p.x, f.p.y, f.p.z, Math.max(0, f.size));
      this.turn.setXYZ(i, f.r.x, f.r.y, f.r.z);
    });
    this.at.needsUpdate = this.turn.needsUpdate = true;
    this.mesh.visible = any;
  }
}
