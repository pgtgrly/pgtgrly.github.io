/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Scraps of paper: the spark on the fuse, and everything that flies about when it gets to the end.
import { $, TAU } from './page.js';
import { Mesh } from './paper.js';
import { degrees, turned } from './turn.js';

const FALL = 2.2, // how fast they come down
  DRAG = 0.9,
  PLAIN = 3, // the two kinds for the light: ivory, and red
  HOT = 5,
  WIDE = 0.21; // an arm of a star, next to how long it is
const BAR = [
  [-1, -WIDE],
  [1, -WIDE],
  [1, WIDE],
  [-1, -WIDE],
  [1, WIDE],
  [-1, WIDE],
];

export class Scraps {
  constructor(light) {
    this.light = light;
    this.mesh = new Mesh(1400);
    this.list = [];
  }
  // everything that was in the bomb
  burst([x, y, z], many) {
    for (let i = 0; i < many; i++) {
      const a = Math.random() * TAU,
        v = 0.6 + Math.random() * 2.1;
      this.list.push({
        p: [x, y, z + 0.1],
        v: [Math.cos(a) * v, Math.sin(a) * v, 0.5 + Math.random() * 1.8],
        a: Math.random() * 6,
        w: (Math.random() - 0.5) * 14,
        n: degrees(Math.random() * 50 - 25, Math.random() * 50 - 25, 0),
        s: 0.018 + Math.random() * 0.035,
        t: 0,
        life: 2.4 + Math.random() * 2.2,
        hot: Math.random() < 0.35,
      });
    }
    const words = $('.at-apps .say');
    if (!words) return;
    words.classList.remove('jolt');
    void words.offsetWidth; // so that it starts again
    words.classList.add('jolt');
  }
  tick(d) {
    for (const s of this.list) {
      s.t += d;
      s.v[2] -= d * FALL;
      for (let c = 0; c < 3; c++) {
        s.p[c] += s.v[c] * d;
        s.v[c] *= Math.exp(-d * DRAG);
      }
      if (s.p[2] < 0.015) {
        s.p[2] = 0.015;
        s.v = [0, 0, 0];
        s.w *= Math.exp(-d * 12);
      }
      s.a += s.w * d;
    }
    this.list = this.list.filter((s) => s.t < s.life);
  }
  // six-armed stars. more: those that something else put there for this picture
  draw(more) {
    const { mesh } = this;
    mesh.n = 0;
    for (const s of [...this.list, ...more]) this.#star(s);
    this.light.shape(this.light.bits, mesh.data, mesh.n);
  }
  #star(s) {
    const up = turned(s.n, [0, 0, 1]);
    for (let k = 0; k < 3; k++) {
      const a = s.a + (k * Math.PI) / 3,
        c = Math.cos(a) * s.s,
        d = Math.sin(a) * s.s;
      for (const [x, y] of BAR) {
        const p = turned(s.n, [x * c - y * d, x * d + y * c, k * 0.0012]);
        this.mesh.put(s.p[0] + p[0], s.p[1] + p[1], s.p[2] + p[2], ...up, 0, 0, s.hot ? HOT : PLAIN);
      }
    }
  }
}
