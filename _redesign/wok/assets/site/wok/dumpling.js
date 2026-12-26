/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's bomb, as a chef would make it: a black sesame dumpling with a cracked skin and a spring onion for a fuse.
import * as T from '../kit/three.min.js';
import { V, at, ball, join, paint, pipe } from '../kit/geo.js';
import { rng } from '../kit/shape.js';
import { bomb } from '../kit/studio.js';
import { NOISE, U } from './light.js';
import { Bits } from './bits.js';
import { thing, ware } from './ware.js';

const FUSE = 1.8; // seconds
const END = V(1.32, 1.72, 0.1);

export class Dumpling {
  constructor(eye, size = 1.9) {
    this.group = new T.Group();
    const seeds = [],
      r = rng(17);
    for (let i = 0; i < 90; i++) {
      const y = r() * 1.7 - 0.7,
        a = r() * 6.28,
        w = Math.sqrt(Math.max(0, 1 - y * y));
      seeds.push(
        paint(
          at(
            new T.SphereGeometry(0.05, 7, 5).scale(1.6, 0.5, 0.9),
            Math.cos(a) * w,
            y,
            Math.sin(a) * w,
            r() * 0.9 - 0.45,
            -a + 1.57,
            r() * 3.1,
          ),
          i % 4 ? '#e9d6ac' : '#17110d',
          0.35,
        ),
      );
    }
    this.body = thing(
      join([paint(ball(1, 48, 34), '#231b1a', 0.24), paint(bomb().crack, '#f1e6cc', 0.5), ...seeds]),
      ware(eye, 'plain', {
        more: 'c *= .8 + .5 * vn(vL * 5.); n = normalize(n + (vec3(vn(vL * 9.), vn(vL * 9. + 20.), vn(vL * 9. + 40.)) - .5) * .22);',
      }),
    );
    const curl = [V(0.42, 0.86, 0), V(0.72, 1.32, 0.04), V(1.02, 1.42, 0.08), END];
    this.fuse = thing(
      join([
        paint(
          pipe(curl, (t) => 0.17 - t * 0.05, 12, 30),
          '#4d9a22',
          0.2,
        ),
        paint(pipe(curl.slice(0, 2), 0.18, 12, 10), '#e8efc4', 0.2),
      ]),
      ware(eye, 'plain', { more: 'c *= .8 + .4 * vn(vL * vec3(14., 3., 14.));' }),
    );
    this.group.add(this.body, this.fuse);
    this.group.scale.setScalar(size);
    this.ember = new T.Mesh(
      new T.PlaneGeometry(1.6, 1.6),
      new T.ShaderMaterial({
        uniforms: { uTime: U.uTime, uHot: { value: 0 } },
        vertexShader:
          'varying vec2 vU; void main(){ vU = uv * 2. - 1.; vec4 p = modelViewMatrix * vec4(0., 0., 0., 1.); p.xy += position.xy * 1.9; gl_Position = projectionMatrix * p; }',
        // the studio's spark is the star out of a line of cron
        fragmentShader:
          'varying vec2 vU; uniform float uHot, uTime; void main(){ float d = length(vU), a = atan(vU.y, vU.x) + sin(uTime * 9.) * .25, ray = pow(abs(cos(a * 3.)), 26.) * smoothstep(.95, .05, d); float k = exp(-d * 9.) * 3. + ray * (1.1 + .5 * sin(uTime * 41.)); gl_FragColor = vec4(vec3(1., .58, .20) * k * 3.4 * uHot, 1.); }',
        blending: T.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    );
    this.ember.renderOrder = 6;
    this.group.add(this.ember);
    this.curl = new T.CatmullRomCurve3(curl);
    this.puff = puff();
    this.spice = new Bits(eye);
    const fling = (speed) => (rr) => {
      const a = rr() * 6.28,
        up = 0.15 + rr() * 0.95,
        s = speed * (0.35 + rr() ** 0.6);
      return {
        from: [0, size * 0.6, 0],
        go: [Math.cos(a) * s, up * speed * 1.2, Math.sin(a) * s * 0.7],
        land: 0.12,
        spin: (rr() - 0.5) * 22,
        size: 0.7 + rr() * 0.7,
      };
    };
    this.spice
      .add('spice', 260, fling(34))
      .add('black', 90, fling(28), 5)
      .add('sesame', 70, fling(30), 6)
      .add('chilli', 34, fling(30), 7)
      .add('onion', 20, fling(26), 8);
    this.spice.group.visible = false;
    this.lit = -1;
    this.since = -1; // seconds of food time after the bang
  }
  light() {
    if (this.lit < 0 && this.since < 0) this.lit = 0;
  }
  again() {
    this.lit = this.since = -1;
  }
  // gives true at the moment it goes off
  tick(dt, slow) {
    let bang = false;
    if (this.lit >= 0) {
      this.lit += dt / FUSE;
      if (this.lit >= 1) {
        this.lit = -1;
        this.since = 0;
        bang = true;
      }
    }
    if (this.since >= 0) this.since += dt * slow;
    const whole = this.since < 0;
    this.body.visible = this.fuse.visible = whole;
    this.ember.visible = this.lit >= 0;
    if (this.lit >= 0) {
      this.ember.position.copy(this.curl.getPoint(1 - Math.min(1, this.lit) * 0.95));
      this.ember.material.uniforms.uHot.value = 1;
      const k = 1 + 0.05 * Math.sin(this.lit * 40) * this.lit;
      this.body.scale.set(k, 2 - k, k);
    } else this.body.scale.setScalar(1);
    this.spice.group.visible = !whole;
    this.spice.set({ when: Math.max(0, this.since), g: 24 });
    this.puff.visible = this.since >= 0 && this.since < 3.4;
    this.puff.material.uniforms.uAge.value = Math.max(0, this.since) / 3.4;
    return bang;
  }
}
// red dust, hanging
function puff() {
  const m = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.ShaderMaterial({
      uniforms: { uAge: { value: 0 }, uKeyCol: U.uKeyCol },
      vertexShader:
        'uniform float uAge; varying vec2 vU; void main(){ vU = uv * 2. - 1.; vec4 p = modelViewMatrix * vec4(0., 2. + uAge * 5., 0., 1.); p.xy += position.xy * (6. + 34. * sqrt(uAge)); gl_Position = projectionMatrix * p; }',
      fragmentShader: `varying vec2 vU; uniform float uAge; uniform vec3 uKeyCol; ${NOISE} void main(){ float d = length(vU), n = fbm(vec3(vU * 2.4 / (1. + uAge), uAge * 2.)), k = smoothstep(1., .2, d + (n - .5) * .9) * smoothstep(.25, .6, n + (1. - uAge) * .3); gl_FragColor = vec4(mix(vec3(.50, .085, .022), vec3(.62, .30, .14), n) * uKeyCol * .26, k * (1. - uAge) * .8); }`,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    }),
  );
  m.renderOrder = 7;
  m.frustumCulled = false;
  return m;
}
