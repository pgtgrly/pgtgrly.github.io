/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Second shot: the omelette. Poured, puffing, drawn into curds by a pair of chopsticks that nobody is holding.
import * as T from '../kit/three.min.js';
import { clamp, mix, smooth } from '../kit/shape.js';
import { Bits } from '../wok/bits.js';
import { Omelette, POOL, edge } from '../wok/egg.js';
import { chopsticks } from '../wok/sticks.js';
import { steam } from '../wok/air.js';
import { lit } from '../wok/light.js';

export class Egg {
  constructor(stall) {
    this.stall = stall;
    this.group = new T.Group();
    this.egg = new Omelette(stall.eye);
    this.sticks = chopsticks(stall.eye);
    this.spit = new Bits(stall.eye);
    this.spit.add('oil', stall.lite ? 90 : 170, (r) => {
      const a = r() * 6.28,
        d = edge(a) + r() * 0.8,
        up = 6 + r() ** 2 * 26;
      return {
        from: [Math.cos(a) * d, POOL, Math.sin(a) * d],
        go: [Math.cos(a) * (r() * 5 - 1), up, Math.sin(a) * (r() * 5 - 1)],
        land: POOL,
        wait: r(),
        size: 0.03 + 0.09 * r() ** 2,
        spin: 0,
      };
    });
    this.stream = pouring(stall.eye);
    this.group.add(
      this.egg.group,
      this.sticks,
      this.spit.group,
      this.stream,
      steam({ x: -4, y: 1, z: -7, w: 26, h: 16, thick: 1.3, seed: 3, lean: 0.6, scale: 0.36, glow: 5 }),
      steam({ x: 6, y: 1, z: -4, w: 22, h: 15, thick: 1.2, seed: 6, lean: -0.4, scale: 0.3, glow: 4 }),
    );
    this.clock = 0;
    this.extra = 0; // egg added by the visitor, still soaking in
  }
  frame(cam, phone, t) {
    const near = smooth(-0.5, 0, t);
    if (phone) {
      cam.fov = 34;
      cam.position.set(-2, mix(16, 12.5, near), 32);
      cam.lookAt(0.2, -1.2, 0.5);
      return { focus: 31, open: 0.8, expose: 0.36 };
    }
    cam.fov = 28;
    cam.position.set(-3, mix(6.5, 3.2, near), 25);
    cam.lookAt(0.6, -4.1, 0.5);
    return { focus: 22.5, open: 0.7, expose: 0.36 };
  }
  light() {
    return { at: [0, -5, 0], wide: 15, soft: 0.42 };
  }
  pour() {
    this.extra = 1;
    this.stall.sound?.play('crack');
  }
  update(t, dt, { gl, fire }) {
    this.clock += dt;
    this.extra = Math.max(0, this.extra - dt / 5);
    const soft = this.extra > 0 ? Math.sin(Math.min(1, (1 - this.extra) * 1.6) * Math.PI) : 0,
      pour = smooth(-0.52, -0.2, t),
      done = smooth(-0.34, 0.1, t) * (1 - 0.55 * soft),
      drift = 0.03 * Math.sin(this.clock * 0.5),
      fold = clamp(smooth(-0.24, 0.3, t) + (t > -0.2 && t < 0.25 ? drift : 0));
    this.egg.cook(gl, { pour, done, fold, sown: smooth(-0.12, 0.12, t), boil: this.clock });
    this.spit.set({ when: this.clock * 0.35, g: 60, loop: 0.9 });
    this.spit.group.visible = pour > 0.3;
    this.stream.visible = pour < 0.98 || soft > 0.05;
    this.stream.material.uniforms.uThin.value = pour < 0.98 ? 1 - smooth(0.75, 0.98, pour) : soft * 0.6;
    // the sticks go where the fold is, and leave when it is done
    const x = mix(-1.25, 1.35, fold) * 11.6,
      lift = 9 * (1 - smooth(0.02, 0.14, fold)) + 9 * smooth(0.9, 1, fold);
    this.sticks.position.set(x * 0.9 + 1.6, -5.2 + lift, 2.4 - x * 0.12 + Math.sin(this.clock * 0.7) * 0.25);
    this.sticks.visible = fold > 0.02 && lift < 8.9;
    fire.feed = 1.2;
    this.stall.heat = 0.35 + 0.65 * pour * (1 - 0.5 * done) + soft * 0.4; // raw egg is mostly water
    return null;
  }
}

// beaten egg falling from above in a thick rope
function pouring(eye) {
  const m = new T.Mesh(
    new T.CylinderGeometry(1, 1, 1, 28, 90, true),
    lit(
      /* glsl */ `uniform float uTime, uThin; varying vec3 vP, vN;
      void main(){ float h = position.y + .5, y = ${POOL.toFixed(2)} + h * 30.; float r = (mix(.42, .95, h) + .5 * exp(-h * 34.)) * (1. + .16 * sin(y * .9 + uTime * 5.) + .08 * sin(y * 2.3 + uTime * 9.)) * uThin; vec2 off = vec2(sin(y * .30 + uTime * 1.4), cos(y * .22 + uTime)) * .5 * h; vP = vec3(position.x * r + off.x, y, position.z * r + off.y); vN = normalize(vec3(position.x, -.02, position.z)); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`,
      /* glsl */ `uniform vec3 uEye; varying vec3 vP, vN;
      void main(){ vec3 v = normalize(uEye - vP), n = normalize(vN); n = normalize(n + (vec3(vn(vP * vec3(2., .5, 2.) - vec3(0., uTime * -3., 0.)), .5, vn(vP * vec3(2., .5, 2.) + 9.)) - .5) * .5); float white = smoothstep(.55, .66, fbm(vec3(vP.xz * .8, vP.y * .12 + uTime * .5))); vec3 c = mix(vec3(.94, .47, .035), vec3(.96, .85, .58), white * .7); gl_FragColor = vec4(cook(Food(c, vec3(1., .52, .06), 1.1, .05, .9), vP, n, v, 1.), 1.); }`,
      { uEye: eye, uThin: { value: 1 } },
    ),
  );
  m.frustumCulled = false;
  return m;
}
