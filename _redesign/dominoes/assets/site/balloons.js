/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Balloons on short strings beside the line. Each goes when the wave gets to the pin next to it, and when the wave goes back it is blown up again.
import { place } from './gpu.js';
import { Thing } from './things.js';

const INKS = ['#d42a20', '#f6bf26', '#1c5cb0', '#ef7a1c', '#1c8a55'];
const { sin, cos } = Math;

export class Balloons {
  constructor(list, bits, say) {
    Object.assign(this, { bits, say, t: 0 });
    this.list = list.map((b, i) => {
      const ink = INKS[i % INKS.length];
      const skin = new Thing((p) => {
        const c = 24;
        const at = (a, k) => {
          const f = (a / 16) * Math.PI;
          const wide = 0.125 * sin(f) * (1 + 0.16 * cos(f));
          return [cos((k / c) * 6.2832) * wide, 0.31 + 0.15 * cos(f), sin((k / c) * 6.2832) * wide];
        };
        const colour = [1, 3, 5].map((q) => (parseInt(ink.slice(q, q + 2), 16) / 255) ** 2.2);
        const out = (q) => {
          const v = [q[0] / 0.0156, (q[1] - 0.31) / 0.0225, q[2] / 0.0156];
          const l = Math.hypot(...v) || 1;
          return v.map((w) => w / l);
        };
        for (let a = 0; a < 16; a++)
          for (let k = 0; k < c; k++) {
            const [q, r, s, u] = [at(a, k), at(a, k + 1), at(a + 1, k + 1), at(a + 1, k)];
            p.tri(q, r, s, [out(q), out(r), out(s)], colour, 1.8);
            p.tri(q, s, u, [out(q), out(s), out(u)], colour, 1.8);
          }
        p.at([0, 0.15, 0], () => p.ball(0.012, 0.014, 0.012, ink, { sides: 10 }));
      });
      const string = new Thing((p) => {
        p.tube(
          [
            [0, 0.02, 0],
            [0.004, 0.08, 0.002],
            [0, 0.15, 0],
          ],
          0.0016,
          '#f1efe6',
          { sides: 5 },
        );
        p.box(0, 0, 0, 0.05, 0.02, 0.05, ink, { foot: false });
      });
      return { ...b, ink, skin, string, whole: true, size: 1 };
    });
  }
  tick(dt, wave, near) {
    this.t += dt;
    this.list.forEach((b, i) => {
      const whole = wave < b.when;
      if (b.whole && !whole && near) {
        this.say('pop', { x: b.x, pitch: 0.9 + 0.06 * i });
        this.bits.burst([b.x, 0.31, b.z], [b.ink], 16, 3.4, { size: 0.026, life: 1.6, up: 0.1 });
      }
      b.whole = whole;
      b.size += ((whole ? 1 : 0) - b.size) * (whole ? 1 - Math.exp(-dt * 7) : 1);
      const lean = 0.05 * sin(this.t * 1.1 + i * 2);
      b.skin.model = place([b.x, 0, b.z], [lean, 0, 0.05 * sin(this.t * 0.9 + i)], whole ? 1 : 0.001);
      if (whole && b.size < 0.98)
        b.skin.model = place([b.x, 0.15 * (1 - b.size), b.z], [lean, 0, 0], Math.max(0.05, b.size));
      b.string.model = place([b.x, 0, b.z], [0, 0, 0], [1, whole ? 1 : 0.14, 1]);
    });
  }
  get things() {
    return this.list.flatMap((b) => (b.whole ? [b.skin, b.string] : [b.string]));
  }
}
