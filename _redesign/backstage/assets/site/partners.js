/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's robot and dog, in here: two painted wooden players who came in on a plank swing and have not been let down.
import * as T from './kit/three.min.js';
import { duo } from './kit/mascot.js';
import { clamp } from './kit/shape.js';
import { KIND } from './wood.js';
import { beam, iron } from './parts.js';
import { at, can } from './kit/geo.js';

const PAINT = {
  robot: {
    shell: '#e0701f',
    dark: '#8c3a14',
    light: '#ffb861',
    belly: '#f6d79a',
    sole: '#2a2320',
    steel: '#3b3a3c',
  },
  fetch: {
    shell: '#e9dcb6',
    light: '#fff5d8',
    body: '#1d5a57',
    ear: '#2d7f78',
    collar: '#c8331f',
    tail: '#2d7f78',
  },
};
// the kit's pieces come painted; the theatre's paint also wants to know where on the piece it is
function stage(g, stock) {
  const p = g.attributes.position,
    a = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) a.set([p.getX(i), p.getY(i), p.getZ(i), KIND.paint], i * 4);
  g.setAttribute('aG', new T.BufferAttribute(a, 4));
  if (!g.attributes.uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(p.count * 2), 2));
  const m = new T.Mesh(g, stock);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export class Partners {
  // x, y: where the plank hangs. top: where its ropes are tied
  constructor(act, { x, y, z, size }) {
    Object.assign(this, { x, y, z, size, act, a: 0.12, v: 0 });
    const g = (this.g = new T.Group()),
      two = (this.two = duo({
        dress: (part) => stage(part, act.mats.stock),
        dog: [0.72, -0.02, 0.06, -0.42, 0.88],
        skins: PAINT,
      }));
    two.bot.group.position.set(-0.5, 0, 0);
    two.bot.group.rotation.y = 0.16;
    two.group.scale.setScalar(size);
    this.half = 1.28 * size;
    act.add(
      [
        beam([-this.half, -0.045, 0], [this.half, -0.045, 0], 0.62 * size + 0.12, 0.07, { over: [0, 1, 0] }),
        ...[-1, 1].map((s) => iron(at(can(0.05, 0.05, 0.05, 12), s * (this.half - 0.07), 0.0, 0))),
      ],
      undefined,
      g,
    );
    g.add(two.group);
    act.g.add(g);
  }
  tick(dt, t, { lift, glad, top, push }) {
    const long = Math.max(0.6, top - this.y),
      h = Math.min(0.05, dt);
    this.v += (-(9 / long) * Math.sin(this.a) - this.v * 0.12 + push * 9 + 0.05 * Math.sin(t * 0.7)) * h;
    this.a = clamp(this.a + this.v * h, -0.5, 0.5);
    this.top = top + lift;
    this.g.position.set(this.x + Math.sin(this.a) * long, this.top - Math.cos(this.a) * long, this.z);
    this.g.rotation.z = this.a;
    this.two.tick(dt, glad);
  }
  rig(R) {
    const { a, half, g, x, top, z } = this;
    for (const s of [-1, 1]) {
      const d = s * (half - 0.07);
      R.put(
        [
          [x + d, top, z],
          [g.position.x + Math.cos(a) * d, g.position.y + Math.sin(a) * d, z],
        ],
        0,
        0.02,
      );
    }
  }
}
