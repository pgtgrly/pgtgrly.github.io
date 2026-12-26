/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio: evening in the garage, and the two of them far too close to a lamp that used to be a bomb. The visitor can work
// its pump. Near the end the camera backs off, and it was a table with lamps round it all along.
import * as T from '../kit/three.min.js';
import { clamp, mix, smooth } from '../kit/shape.js';
import { ease, lay } from './puppets.js';

const BOTCH = {
    at: [-1.0, 0, -0.16],
    up: 0.6,
    sway: [-0.07, 0],
    body: [0.1, 0.62, -0.13],
    head: [0.1, 0.06, -0.1],
    look: [0, 0],
    eyes: 'open',
    mouth: 'smile',
    brows: [0, 0],
    L: {
      at: [-0.34, 1.05, -0.16],
      to: [0.95, -0.12, 0.2],
      back: [-0.35, 1, -0.1],
      grip: true,
      set: true,
      out: [0.1, 1, -0.4],
    },
    R: {
      at: [-0.4, 0.68, 0.33],
      to: [0.93, -0.12, 0.36],
      back: [-0.55, 0.1, 1],
      grip: true,
      set: true,
      out: [-0.5, -0.6, 0.6],
    },
    l: [0.28, 0.1, 0.58, 0.75],
    r: [-0.42, 0.1, 0.68, 0.1],
  },
  FETCH = {
    at: [1.02, 0, -0.12],
    turn: -0.72,
    sit: 1,
    head: [0.06, -0.08, 0.16],
    neck: [0, 0, 0],
    look: [0, 0],
    ears: [0, 0],
    eyes: 'open',
    mouth: 'shut',
    frontR: [0.98, 0.05, 0.36, 0.22],
    frontL: [0.4, 0.93, 0.23, -0.28, 0.5, 0.25],
    set: ['frontR', 'frontL'],
    tail: [0.3, 0.2],
  };
// what they do when nobody pumps: a line each now and then, a few poses long
const BITS = [
  [{ eyes: 'shut' }, {}],
  [
    { head: [0.02, 0.3, -0.16], look: [0.7, 0.2], brows: [0.8, 0], mouth: 'grin' },
    { head: [-0.1, 0.3, 0.05], look: [-0.7, 0.4] },
  ],
  [{ look: [0.4, -0.2] }, { eyes: 'shut', head: [0.1, 0, 0.24] }],
  [
    { head: [0.16, 0.12, -0.2], mouth: 'whistle', brows: [0.6, 0.2] },
    { ears: [0.5, -0.4], head: [-0.05, 0.1, 0.05] },
  ],
];
const FULL = 6; // strokes of the pump it takes before it goes off

export class Garage {
  static set = 'garage';
  static cast = ['botch', 'fetch'];
  static tones = ['#1f5450', '#e25a1c', '#efdfb8'];
  static still = 0.45;
  constructor(film, root) {
    Object.assign(this, { film, root, n: 0, air: 0, stroke: 0, pop: 0 });
    for (const k of ['heart', 'lid', 'pump', 'top']) this[k] = root.getObjectByName(k);
    this.pumpAt = this.pump.position.clone();
    root.getObjectByName('lamp').traverse((o) => (o.userData.bomb = true));
    this.root.updateMatrixWorld(true);
    this.fire = this.heart.getWorldPosition(new T.Vector3()).toArray();
  }
  rig() {
    return {
      key: {
        at: [-4.6, 4.4, 3.4],
        to: [0, 1.1, -0.2],
        size: 0.62,
        wide: 44,
        power: 40,
        tone: [1, 0.8, 0.58],
      },
      rim: { at: [3.9, 3.6, -1.6], to: [0, 1.2, 0], size: 0.4, wide: 50, power: 30, tone: [0.62, 0.78, 1] },
      flame: { at: this.fire, soft: 0.03, power: 1.45, tone: [1, 0.55, 0.2] },
      day: 0.52,
      heart: [0, 1.2, -0.6],
      reach: 4.4,
    };
  }
  view(cam, t, phone) {
    const back = smooth(0.66, 0.97, t);
    if (phone) {
      cam.fov = 39.5;
      cam.position.set(0.1, mix(1.8, 5.4, back), mix(9.9, 17.5, back));
      cam.lookAt(-0.09, mix(0.35, 0.6, back), 0);
    } else {
      cam.fov = 26;
      cam.position.set(mix(-0.5, 0.4, back), mix(1.6, 4.3, back), mix(6.7, 15.2, back));
      cam.lookAt(mix(-0.62, -0.5, back), mix(1.22, 1.5, back), 0);
    }
    return {
      sharp: cam.position.distanceTo(new T.Vector3(-0.35, 1.4, 0.32)),
      open: mix(0.15, 0.3, back),
      band: [130, 480, 8],
    };
  }
  // one stroke of the pump
  work() {
    if (this.pop) return;
    this.stroke = 4;
    this.film.sound.play('pump', { pitch: 1 + this.air * 0.09 });
    if (++this.air >= FULL) {
      this.pop = 1;
      this.film.sound.play('glow');
    }
  }
  press(hand, hit) {
    if (!hit.object.userData.bomb) return false;
    this.work();
    return true;
  }
  act(t, sure) {
    this.n++;
    const beat = this.n % 60,
      idle = beat > 50 && !this.air,
      busy = this.stroke || this.pop || this.air;
    if (!sure && !busy && !idle && !this.last) return false;
    this.last = busy || idle;
    const p = this.pop,
      air = p ? (p < 8 ? 1.5 : Math.max(0, 1.4 - (p - 8) / 9)) : this.air / FULL;
    // pressure goes by itself, slowly
    if (!p && !this.stroke && this.n % 14 === 0 && this.air) this.air--;
    const down = [0, 0.4, 1, 0.6, 0][this.stroke];
    if (this.stroke) this.stroke--;
    if (p && ++this.pop > 26) {
      this.pop = 0;
      this.air = 0;
    }
    this.pump.position.copy(this.pumpAt).addScaledVector(new T.Vector3(-0.2, 0.7, 0.68), -0.07 * down);
    const wild = air * (0.8 + 0.07 * Math.sin(this.n * 2.3));
    this.heart.scale.set(1 + 0.1 * wild, 1 + 0.42 * wild, 1 + 0.1 * wild);
    this.heart.rotation.y = this.n * (air ? 0.9 : 0.25);
    this.lid.position.y =
      0.62 +
      (p && p < 10 ? 0.62 * Math.sin((p / 10) * Math.PI) : 0.03 * air * Math.abs(Math.sin(this.n * 1.7)));
    this.lid.rotation.z = 0.06 + (p && p < 10 ? p * 0.62 : 0);
    this.top.rotation.z = 0.02 * air * Math.sin(this.n * 2.9);
    if (!sure && this.film.lamps.rig?.flame) {
      this.film.lamps.rig.flame.power = 1.45 * (1 + 1.25 * wild);
      this.film.lamps.power();
    }
    const [b0, f0] = idle ? BITS[Math.floor(this.n / 60) % BITS.length] : [{}, {}],
      up = ease.slow(clamp(air));
    let b = lay(lay(BOTCH, b0), {
        body: [0.1 - 0.12 * up, 0.62, -0.13 - 0.08 * up],
        brows: [0.9 * up + (b0.brows?.[0] ?? 0), 0.5 * up],
      }),
      f = lay(lay(FETCH, f0), {
        ears: [0.6 * up + (f0.ears?.[0] ?? 0), -0.5 * up + (f0.ears?.[1] ?? 0)],
        neck: [0, 0.02 * up, -0.06 * up],
      });
    if (air > 0.3) {
      b = lay(b, {
        eyes: air > 0.75 ? 'wide' : 'open',
        mouth: air > 0.75 ? 'wobble' : 'grin',
        look: [0.5, 0],
      });
      f = lay(f, { eyes: air > 0.55 ? 'wide' : 'open', look: [-0.5, 0] });
    }
    if (p && p < 10) {
      b = lay(b, {
        eyes: 'shut',
        mouth: 'o',
        body: [-0.22, 0.5, 0.12],
        head: [-0.2, -0.3, 0.14],
        squash: 0.94,
      });
      f = lay(f, {
        eyes: 'shut',
        mouth: 'open',
        head: [-0.2, -0.75, 0.2],
        ears: [1, -0.9],
        frontL: [0.62, 0.66, 0.5, -0.28, 0.1, 0],
      });
    } else if (p) {
      b = lay(b, { eyes: 'glad', mouth: 'grin', brows: [1, 0], head: [0.05, 0.14, -0.16] });
      f = lay(f, { eyes: 'glad', mouth: 'open', head: [0, -0.02, 0.2], tail: [Math.sin(this.n * 1.7), 0] });
    } else if (idle) f.tail = [0.3 * Math.sin(this.n * 1.1), 0.2];
    this.film.botch.pose(b);
    this.film.fetch.pose(f);
    return true;
  }
}
