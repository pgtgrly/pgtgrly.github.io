/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Something alive on a plate: its skin on the card, its joints, and how it holds itself.
import { mesh, numbers } from './gl.js';
import { FLOATS } from './form.js';
import { clamp, dot, join, move, same, turn } from './sums.js';

export class Body {
  // from: { form, wide, pose(t, m, act) }. t runs on while it stirs; act goes to one and back when it is touched
  constructor(gl, { form, wide = 1, tall = 1, pose }) {
    Object.assign(this, { form, wide, tall, pose, mesh: mesh(gl, form) });
    const n = form.joints.length + 1;
    this.n = n;
    this.data = new Float32Array(n * 16);
    this.tex = numbers(gl, 3, { data: this.data, wide: n * 4, tall: 1, round: false });
    this.measure(form.spots.subarray(0, form.count * FLOATS));
    form.release();
    this.at(0, 0);
  }
  measure(spots) {
    const [lo, hi] = [
      [9, 9, 9],
      [-9, -9, -9],
    ];
    for (let i = 0; i < spots.length; i += FLOATS)
      for (let k = 0; k < 3; k++) {
        lo[k] = Math.min(lo[k], spots[i + k]);
        hi[k] = Math.max(hi[k], spots[i + k]);
      }
    this.ends = [lo, hi];
  }
  at(t, act = 0, more) {
    const set = {};
    // a joint is turned, and may be made bigger or smaller and moved
    this.pose?.(
      t,
      (name, x, y, z, big = 1, by) => (set[this.form.names[name]] = [x, y, z, big, by]),
      act,
      more,
    );
    const all = [];
    this.form.joints.forEach((j, k) => {
      const s = set[k];
      let m = same();
      if (s) {
        const own = turn(s[0], s[1], s[2]);
        const big = typeof s[3] === 'number' ? [s[3], s[3], s[3]] : s[3];
        for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) own[c * 4 + r] *= big[c];
        const to = s[4] ? j.at.map((v, i) => v + s[4][i]) : j.at;
        m = join(join(move(...to), own), move(...j.at.map((v) => -v)));
      }
      all[k] = j.from >= 0 ? join(all[j.from], m) : m;
      this.data.set(all[k], k * 16);
    });
    this.data.set(all[all.length - 1] ?? same(), (this.n - 1) * 16);
    this.tex.fill(this.data);
  }
}

// which way the burin goes over it, as numbers for the shader: the place on the way is 0 where it starts and 1 where it ends
export function way(m, [lo, hi], dir = [0.45, -0.9]) {
  let [a, b] = [1e9, -1e9];
  for (let i = 0; i < 8; i++) {
    const p = [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]];
    const on = [0, 1].map((r) => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]);
    const d = on[0] * dir[0] + on[1] * dir[1];
    [a, b] = [Math.min(a, d), Math.max(b, d)];
  }
  const k = 1 / Math.max(1e-6, b - a);
  return [dir[0] * k, dir[1] * k, -a * k];
}
export const near = (a, b, most) => clamp(1 - Math.hypot(a[0] - b[0], a[1] - b[1]) / most);
export { dot };
