/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Last shot: the finished bowl from above. Scroll and it is eaten: strand after strand goes up out of the picture, the broth sinks,
// and what is painted at the bottom of the bowl is how to find him. Stir it and the rings of oil run together.
import * as T from '../kit/three.min.js';
import { clamp, mix, rng, smooth } from '../kit/shape.js';
import { Bits } from '../wok/bits.js';
import { Bowl } from '../wok/bowl.js';
import { makeBotch, makeFetch } from '../wok/crew.js';
import { halfEgg } from '../wok/halfegg.js';
import { Bundle } from '../wok/strands.js';
import { counter } from '../wok/ware.js';
import { steam } from '../wok/air.js';

const R = 13.4,
  HIGH = 8.4,
  FULL = 0.76;
// thin gold rings, painted by hand, on the way down to the bottom
const PAINTED = `float d_ = length(vL.xz), a_ = atan(vL.z, vL.x), hair = vn(vec3(a_ * 1.5, d_ * 26., 4.)), wob = .08 * sin(a_ * 2. + 1.), load = .22 + .07 * cos(a_ + .8); float in_ = step(.2, n.y); float line_ = in_ * (smoothstep(load, load - .05, abs(d_ - 10. + wob)) * smoothstep(.22, .40, hair + load) + .8 * smoothstep(.06, .03, abs(d_ - 10.7 + wob)));
  occ = mix(1., .02, in_ * smoothstep(13., 6.5, d_)); n = normalize(mix(n, dot(vN, v) < 0. ? -normalize(vN) : normalize(vN), .85)); rough = mix(rough, .62, in_ * smoothstep(15.5, 12.5, d_)); c = mix(c, vec3(.86, .46, .10), line_); metal = mix(metal, .15, line_); occ = mix(occ, 1., line_); rough = mix(rough, .32, line_);`;

export class End {
  constructor(stall) {
    const { eye, links, lite } = stall;
    this.stall = stall;
    this.group = new T.Group();
    this.clock = 0;
    this.bowl = new Bowl(eye, {
      r: R,
      high: HIGH,
      fill: FULL,
      tone: '#1d1512',
      lip: '#9a5b28',
      broth: '#7d3c10',
      more: PAINTED,
    });
    this.egg = halfEgg(eye, 3);
    this.bits = new Bits(eye);
    this.bits
      .add('onion', 46, (r) => ({ from: spot(r, 9.5), spin: 0, size: 0.85 }))
      .add('chilli', 9, (r) => ({ from: spot(r, 7), spin: 0 }), 6)
      .add('sesame', 70, (r) => ({ from: spot(r, 9), spin: 0 }), 7);
    this.botch = makeBotch(eye);
    this.fetch = makeFetch(eye);
    this.botch.group.scale.setScalar(4.4);
    this.fetch.group.scale.setScalar(4);
    this.floor = new T.Group();
    this.group.add(
      this.floor,
      this.bowl.group,
      this.egg,
      this.bits.group,
      this.botch.group,
      this.fetch.group,
    );
    this.group.add(
      (this.steam = steam({
        x: 0,
        y: 12,
        z: -9,
        w: 34,
        h: 24,
        thick: 1.2,
        seed: 17,
        lean: 0.4,
        scale: 0.4,
        glow: 2.4,
      })),
    );
    const r = rng(9),
      n = lite ? 80 : 130,
      b = new Bundle(links, 0.42);
    this.go = [];
    for (let k = 0; k < n; k++) {
      const a0 = r() * 6.28,
        w = 1.4 + r() * 6.4,
        turns = (13 + r() * 7) / w,
        cx = (r() - 0.5) * 4.4,
        cz = (r() - 0.5) * 4.4,
        up = (1 - w / 9.5) * 2.4 * r();
      b.add(
        Array.from({ length: links }, (_, i) => {
          const a = a0 + (i / (links - 1)) * turns;
          return [
            cx + Math.cos(a) * w,
            HIGH * FULL - 0.1 + up + Math.sin(i * 0.7 + a0) * 0.2,
            cz + Math.sin(a) * w,
            0.08,
          ];
        }),
      );
      this.go.push({ when: (k + r() * 9) / (n + 9), x: (r() - 0.5) * 6, sway: r() * 6.28 });
    }
    this.set = b.set();
    this.lie = this.set.goal.slice();
  }
  build(phone) {
    if (this.phone === phone) return;
    this.phone = phone;
    const [bx, bz, fx, fz] = phone ? [5.4, 18.5, -4.6, 19.5] : [20.5, 0.5, 17.5, 9];
    this.botch.group.position.set(bx, -0.6, bz);
    this.fetch.group.position.set(fx, -0.6, fz);
    this.botch.group.rotation.y = phone ? -0.3 : -0.5;
    this.fetch.group.rotation.y = phone ? 0.7 : -0.9;
    this.floor.clear();
    this.floor.add(
      counter(this.stall.eye, {
        y: -0.62,
        wet: 0,
        spots: [
          [0, 0, 9],
          [bx, bz, 3],
          [fx, fz, 3],
        ],
      }),
    );
  }
  frame(cam, phone) {
    if (phone) {
      cam.fov = 33;
      cam.position.set(0, 80, 47);
      cam.lookAt(0, 1, 4.5);
      return { focus: 88, open: 0.25, expose: 0.72 };
    }
    cam.fov = 32;
    cam.position.set(4, 49, 27);
    cam.lookAt(4, 0.6, 0.8);
    return { focus: 51, open: 0.32, expose: 0.72 };
  }
  light() {
    return { at: [2, 4, 3], wide: 27, soft: 0.5 };
  }
  spots() {
    return { bottom: [0, 1, 0.4, 0, this.empty] };
  }
  stroke(hand) {
    const by = clamp(hand.dx * 2.2, -0.2, 0.2);
    this.bowl.stir(by);
    this.turned = (this.turned ?? 0) + by * 0.35;
  }
  update(t, dt, { strands }) {
    this.clock += dt;
    // -0.5: full. 0: nothing left
    const q = clamp(t * 2 + 1),
      level = mix(FULL, 0.05, smooth(0.34, 0.8, q)),
      drop = HIGH * (FULL - level),
      { goal, at, links, thick } = strands;
    this.empty = smooth(0.74, 0.9, q);
    this.bowl.fill(level);
    this.steam.material.uniforms.uThick.value = 1.2 * (1 - this.empty * 0.8);
    this.go.forEach((g, s) => {
      const up = smooth(g.when * 0.66, g.when * 0.66 + 0.12, q);
      for (let i = 0; i < links; i++) {
        const o = (s * links + i) * 4,
          f = i / (links - 1),
          // the end goes first, and the rest is drawn after it
          k = smooth(0, 1, clamp(up * 2 - f)),
          far = k * 52;
        goal[o] = mix(this.lie[o], g.x + Math.sin(f * 6 + g.sway + this.clock) * 0.5, k);
        goal[o + 1] = this.lie[o + 1] - drop * (1 - k) + far;
        goal[o + 2] = mix(this.lie[o + 2], 8 + f * 2, k);
        goal[o + 3] = mix(0.08, 0.4, k);
        at[o + 3] = up >= 1 ? 0 : thick * 0.62;
      }
    });
    const bite = smooth(0.42, 0.52, q);
    this.egg.position.set(-4.6, HIGH * FULL + 1.2 - drop * 0.6 + bite * 46, 4 + bite * 6);
    this.egg.rotation.set(0.1 + bite, 0.7 + bite * 3, 0.08);
    this.egg.visible = bite < 1;
    this.bits.set({ drop });
    this.bits.group.visible = q < 0.72;
    this.bits.group.rotation.y = this.turned ?? 0;
    // supper is over, and so is the day
    const { botch, fetch } = this;
    botch.pose(this.empty > 0.6 ? 'sleep' : 'eat').tick(dt);
    fetch.pose(this.empty > 0.6 ? 'sleep' : 'watch').tick(dt);
    return null;
  }
}
const spot = (r, far) => {
  const a = r() * 6.28,
    d = Math.sqrt(r()) * far;
  return [Math.cos(a) * d, HIGH * FULL + 0.35 + 1.6 * (1 - d / 10), Math.sin(a) * d];
};
