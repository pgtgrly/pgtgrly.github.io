/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Third shot: the omelette on rice. Sauce writes what the work is about; then a cut along the top, and it falls open.
import * as T from '../kit/three.min.js';
import { mix, smooth } from '../kit/shape.js';
import { at, paint, turn } from '../kit/geo.js';
import words from '../words.js';
import { Bits } from '../wok/bits.js';
import { Plated } from '../wok/plated.js';
import { counter, thing, ware } from '../wok/ware.js';
import { steam } from '../wok/air.js';
import { lit } from '../wok/light.js';

export class Plate {
  constructor(stall) {
    this.stall = stall;
    this.group = new T.Group();
    this.clock = 0;
    this.cutting = 0; // how far open it is: 0 to 1
    this.asked = null; // what the visitor's button asked for, until the page moves on
    this.said = document.querySelector('[data-do="cut"]');
    const { eye } = stall,
      dish = turn(
        [
          [0, -0.05],
          [9.2, 0],
          [11.6, 0.35],
          [14.2, 1.5],
          [14.9, 1.95],
          [15.1, 1.9],
          [14.6, 1.3],
          [11.4, -0.15],
          [7.6, -0.5],
          [7.5, -0.95],
          [7.1, -0.95],
          [7, -0.5],
          [0, -0.45],
        ],
        120,
      );
    paint(dish, '#16324a', 0.12, 0, 1);
    this.dish = thing(
      at(dish, 0, 0, 0, 0, 0, 0, [1.12, 1, 0.92]),
      ware(eye, 'glaze', {
        more: 'float lip = smoothstep(1.55, 1.95, vL.y); c = mix(c, vec3(.34, .15, .055), lip);',
      }),
    );
    this.omelette = new Plated(eye, words.project || '');
    this.bits = new Bits(eye);
    this.bits
      .add('rice', 150, (r) => {
        const a = r() * 6.28,
          d = 0.92 + r() * 0.24;
        return {
          from: [
            Math.cos(a) * 11 * d,
            0.32 + r() * 0.12,
            Math.sin(a) * 6 * d * (0.55 + 0.45 * Math.abs(Math.sin(a))),
          ],
          spin: 0,
          turn: [0, 1, 0.1, r() * 6.28],
        };
      })
      .add('onion', 14, (r) => {
        const a = r() * 6.28;
        return { from: [Math.cos(a) * (11.6 + r()), 0.6, Math.sin(a) * (7.4 + r())], spin: 0, size: 0.7 };
      });
    this.bits.set({});
    this.thread = thread(eye);
    this.group.add(
      this.dish,
      this.omelette.mesh,
      this.bits.group,
      this.thread,
      counter(eye, { y: -0.95, spots: [[0, 0, 11]] }),
      steam({ x: 3, y: 9, z: -4, w: 30, h: 19, thick: 1.1, seed: 4, lean: 0.4, scale: 0.42, glow: 2.6 }),
      steam({ x: -6, y: 8, z: 0, w: 22, h: 17, thick: 0.7, seed: 9, lean: -0.5, scale: 0.36, glow: 2 }),
    );
  }
  frame(cam, phone, t) {
    const near = smooth(0.05, 0.45, t);
    if (phone) {
      cam.fov = 36;
      cam.position.set(0, mix(35, 38, near), 52);
      cam.lookAt(0, 0.4, 0);
      return { focus: 58, open: 0.35, expose: 0.62 };
    }
    cam.fov = 27;
    cam.position.set(mix(-1.5, 3, near), mix(15.5, 13, near), mix(31, 28, near));
    cam.lookAt(0, 2.2, 0);
    return { focus: mix(30.5, 27.5, near), open: 0.36, expose: 0.62 };
  }
  light() {
    return { at: [0, 2, 0], wide: 19, soft: 0.8 };
  }
  cut() {
    this.asked = { open: !this.open, t: this.t };
    this.stall.sound?.play(this.asked.open ? 'cut' : 'slap');
  }
  update(t, dt, { gl }) {
    this.clock += dt;
    this.t = t;
    if (this.asked && Math.abs(this.asked.t - t) > 0.12) this.asked = null;
    const w = smooth(-0.46, -0.1, t),
      goal = this.asked ? +this.asked.open : smooth(0.12, 0.42, t);
    this.cutting += (goal - this.cutting) * (this.stall.calm ? 1 : Math.min(1, dt * (this.asked ? 1.8 : 9)));
    const cut = this.cutting;
    if (this.open !== goal > 0.5) {
      this.open = goal > 0.5;
      if (this.said) this.said.textContent = this.open ? 'Fold it shut' : 'Cut it open';
    }
    this.omelette.cook(gl, { cut, write: w, boil: this.clock });
    const [x, z] = this.omelette.tip(w);
    this.thread.visible = w > 0.001 && w < 0.999;
    this.thread.position.set(x, 4.6, z);
    return null;
  }
}

// the sauce on its way down, as thin as a pencil lead
function thread(eye) {
  const m = new T.Mesh(
    new T.CylinderGeometry(0.16, 0.12, 26, 12, 30, true).translate(0, 13, 0),
    lit(
      `uniform float uTime; varying vec3 vP, vN; void main(){ vec3 q = position; q.x += sin(q.y * .35 + uTime * 2.) * .010 * q.y; vec4 p = modelMatrix * vec4(q, 1.); vP = p.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * p; }`,
      `uniform vec3 uEye; varying vec3 vP, vN; void main(){ vec3 v = normalize(uEye - vP); gl_FragColor = vec4(cook(Food(vec3(.42, .022, .008), vec3(.9, .06, .02), 1.3, .06, .5), vP, normalize(vN), v, 1.), 1.); }`,
      { uEye: eye },
    ),
  );
  m.frustumCulled = false;
  return m;
}
