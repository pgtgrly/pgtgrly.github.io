/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The talks: one bowl for each of the newest three. The chopsticks lift the noodles of the one that is being read about.
import * as T from '../kit/three.min.js';
import { mix, rng, smooth } from '../kit/shape.js';
import { Bits } from '../wok/bits.js';
import { Bowl } from '../wok/bowl.js';
import { halfEgg } from '../wok/halfegg.js';
import { chopsticks } from '../wok/sticks.js';
import { Bundle } from '../wok/strands.js';
import { steam } from '../wok/air.js';
import { counter } from '../wok/ware.js';

const R = 7.6, // of a bowl
  HIGH = 5.6,
  FULL = 0.76,
  UP = 9.5; // how high the noodles are lifted above the bowl
const GLAZES = [
  { tone: '#5a1d10', lip: '#c2803a', broth: '#7a3a10' },
  { tone: '#2d5a50', lip: '#8a5a2c', broth: '#93540f' },
  { tone: '#1b2a4a', lip: '#8f5b30', broth: '#5e1e0a' },
];

export class Talks {
  constructor(stall) {
    this.stall = stall;
    this.group = new T.Group();
    this.clock = 0;
    this.up = 0; // how far the noodles are lifted
    this.who = 0;
    this.pins = [...document.querySelectorAll('[data-pin^="bowl"]')];
    this.n = Math.max(1, Math.min(GLAZES.length, this.pins.length));
    this.focus = this.pins.findIndex((pin) => pin.contains(document.activeElement));
    this.picked = -1;
    this.until = 0;
    this.pins.forEach((el, i) => {
      el.addEventListener('focusin', () => {
        this.focus = i;
        stall.redraw?.();
      });
      el.addEventListener('focusout', () => {
        this.focus = -1;
      });
    });
    this.bowls = GLAZES.slice(0, this.n).map(
      (g) => new Bowl(stall.eye, { r: R, high: HIGH, fill: FULL, ...g }),
    );
    this.sticks = chopsticks(stall.eye);
    this.group.add(...this.bowls.map((b) => b.group), this.sticks);
  }
  build(phone) {
    if (this.phone === phone) return;
    this.phone = phone;
    const { eye, links, lite } = this.stall,
      { n } = this,
      r = rng(31),
      b = new Bundle(links, 0.36);
    this.at = Array.from({ length: n }, (_, i) =>
      phone ? [-6.4, (i - (n - 1) / 2) * 18] : [(i - (n - 1) / 2) * 20.5, i % 2 ? -3 : 0],
    );
    // These props and their shadow passes belong to this layout alone.
    this.extras?.traverse((m) => {
      m.geometry?.dispose();
      m.material?.dispose();
      m.userData.shadow?.dispose();
    });
    this.extras?.removeFromParent();
    this.extras = new T.Group();
    this.group.add(this.extras);
    this.extras.add(counter(eye, { y: -0.62, spots: this.at.map(([x, z]) => [x, z, 5]) }));
    this.hung = [];
    this.at.forEach(([x, z], who) => {
      this.bowls[who].group.position.set(x, 0, z);
      const level = HIGH * FULL,
        put = (d, a, y) => [x + Math.cos(a) * d, level + y, z + Math.sin(a) * d];
      for (let k = 0; k < (lite ? 34 : 54); k++) {
        // folded over and over, as a cook lays them in
        const a0 = r() * 6.28,
          w = 0.9 + r() * 3.6,
          turns = (9 + r() * 6) / w,
          cx = (r() - 0.5) * 2.6,
          cz = (r() - 0.5) * 2.6,
          mound = (1 - w / 5) * 1.6 * r() + 0.15;
        b.add(
          Array.from({ length: links }, (_, i) => {
            const f = i / (links - 1),
              a = a0 + f * turns;
            return [
              x + cx + Math.cos(a) * w,
              level + mound + Math.sin(f * 11 + a0) * 0.25,
              z + cz + Math.sin(a) * w * 0.9,
              0.08,
            ];
          }),
        );
      }
      for (let k = 0; k < (lite ? 9 : 14); k++) {
        const side = (k / (lite ? 8 : 13) - 0.5) * 2,
          a = r() * 6.28,
          far = 1 + r() * 2.4,
          rest = Array.from({ length: links }, (_, i) => {
            const f = i / (links - 1),
              c = a + f * 5;
            return [
              x + 0.6 + Math.cos(c) * far * (0.6 + 0.4 * f),
              level + 1.0 + r() * 0.5,
              z + 0.8 + Math.sin(c) * far * (0.6 + 0.4 * f),
            ];
          });
        this.hung.push({ who, side, sway: r() * 6.28, slack: r(), rest, s: b.add(rest) });
      }
      const bits = new Bits(eye);
      bits
        .add(
          'onion',
          26,
          (q) => ({ from: put(1 + q() * 4.6, q() * 6.28, 0.35 + q() * 1.5), spin: 0, size: 0.8 }),
          3 + who,
        )
        .add(
          ['chilli', 'pepper', 'chilli'][who],
          5,
          (q) => ({ from: put(1.5 + q() * 2.6, 3.4 + q() * 1.2, 1.3 + q() * 0.6), spin: 0 }),
          5 + who,
        )
        .add('sesame', 40, (q) => ({ from: put(q() * 4.8, q() * 6.28, 0.5 + q() * 1.4), spin: 0 }), 7 + who);
      bits.set({});
      const egg = halfEgg(eye, 2.05);
      egg.position.set(x - 2.9, level + 0.85, z + 2.7);
      egg.rotation.set(0.42, 0.7 + who, 0.12);
      this.extras.add(bits.group, egg);
      this.extras.add(
        steam({
          x,
          y: 12,
          z: z - 6,
          w: 19,
          h: 22,
          thick: 1.5,
          seed: 11 + who * 3,
          lean: 0.3,
          scale: 0.32,
          glow: 3.4,
        }),
      );
    });
    this.set = b.set();
    for (const h of this.hung) this.set.rest[h.s] = (UP * 2 + 5) / (links - 1);
  }
  frame(cam, phone, t) {
    if (phone) {
      cam.fov = 33;
      cam.position.set(1.4, 70, 66);
      cam.lookAt(1.4, 2.5, 0.5);
      return { focus: 94, open: 0.22, expose: 0.68 };
    }
    cam.fov = 29;
    cam.position.set(t * 5, 27, 72 * Math.max(1, 1.62 / cam.aspect));
    cam.lookAt(t * 2, 5.8, 0);
    return { focus: 74 * Math.max(1, 1.62 / cam.aspect), open: 0.62, expose: 0.68 };
  }
  light() {
    return { at: [0, 6, 0], wide: this.phone ? 36 : 34, soft: 0.42 };
  }
  // where the titles go: on the counter in front of each bowl, or beside it on a phone
  spots(phone) {
    return Object.fromEntries(
      this.at.map(([x, z], i) => ['bowl' + i, phone ? [x + 14.4, 4, z, 0, 1] : [x, -0.6, z + 11.5, 0, 1]]),
    );
  }
  leave() {
    this.picked = -1;
  }
  // A tap on the broth picks a bowl for one lift, then the scroll takes over.
  tap({ ray }) {
    const { origin, direction } = ray.ray;
    if (direction.y >= -1e-5) return;
    const s = (HIGH * FULL - origin.y) / direction.y;
    if (s < 0) return;
    const x = origin.x + s * direction.x,
      z = origin.z + s * direction.z;
    const i = this.at.findIndex(([u, v]) => Math.hypot(x - u, z - v) < R * 1.12);
    if (i < 0) return;
    this.picked = i;
    this.until = this.clock + 3.8;
  }
  update(t, dt, { strands }) {
    this.clock += dt;
    const { n, stall } = this,
      want =
        this.focus >= 0 && this.focus < n
          ? this.focus
          : this.picked >= 0 && this.clock < this.until
            ? this.picked
            : Math.min(n - 1, Math.max(0, Math.floor((t + 0.5) * n * 0.999)));
    // put these down before going to the next bowl
    if (want !== this.who) {
      this.up -= dt * 1.7;
      if (this.up <= 0) {
        this.up = 0;
        this.who = want;
        stall.sound?.play('slurp', { gain: 0.4 });
      }
    } else this.up = Math.min(1, this.up + dt * 0.7);
    if (stall.calm) [this.who, this.up] = [want, 1];
    const lift = smooth(0, 1, this.up),
      [x, z] = this.at[this.who],
      level = HIGH * FULL,
      tip = [
        x + 0.8 + Math.sin(this.clock * 0.8) * 0.25,
        level + 1.2 + lift * UP + Math.sin(this.clock * 0.6) * 0.3,
        z + 0.6,
      ],
      { goal, links } = strands;
    const follow = stall.calm ? 1 : Math.min(1, dt * 9);
    this.x = mix(this.x ?? tip[0], tip[0], follow);
    this.z = mix(this.z ?? tip[2], tip[2], follow);
    this.sticks.position.set(this.x - 0.6, tip[1] - 0.5 + (1 - smooth(0, 0.12, this.up)) * 3, this.z);
    for (const h of this.hung) {
      const on = h.who === this.who ? lift : 0;
      for (let i = 0; i < links; i++) {
        const f = i / (links - 1),
          u = Math.abs(f * 2 - 1),
          o = (h.s * links + i) * 4,
          side = f < 0.5 ? -1 : 1,
          // hanging from its middle: close together at the top, wider and swaying lower down
          y = mix(tip[1], level + 0.6, Math.min(1, u * (1.02 + h.slack * 0.35)));
        goal[o] = mix(
          h.rest[i][0],
          tip[0] +
            h.side * (0.9 + u * 0.7) +
            side * u * 0.5 +
            Math.sin(this.clock * 1.1 + h.sway + u * 3) * 0.35 * u,
          on,
        );
        goal[o + 1] = mix(h.rest[i][1], y, on);
        goal[o + 2] = mix(
          h.rest[i][2],
          tip[2] + side * (0.3 + u * 0.9) + Math.cos(this.clock * 0.9 + h.sway + u * 4) * 0.3 * u,
          on,
        );
        goal[o + 3] = mix(0.06, u < 0.12 ? 0.5 : 0.09, on);
      }
    }
    return null;
  }
}
