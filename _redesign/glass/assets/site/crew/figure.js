/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A hinged figure cut from glass, flat as a leaf. Every piece hangs from another by a pin and only turns in the plane of the window.
const EYES = ['open', 'happy', 'shut'];
export const TALL = 0.5; // how high Botch stands, in metres
export const UNIT = TALL / 130;

export class Figure {
  constructor(parts, poses, seed) {
    Object.assign(this, {
      parts,
      poses,
      seed,
      t: seed,
      now: 'stand',
      x: 0,
      y: 0,
      size: 1,
      dir: 1,
      angle: {},
      lift: 0,
      spin: 0,
    });
    for (const p of parts) this.angle[p.name] = 0;
    this.loose = null; // after a bang: how far each piece is from where it hangs
    this.matrix = {};
  }
  pose(name) {
    if (this.poses[name]) this.now = name;
  }
  tick(dt) {
    this.t += dt;
    const want = this.poses[this.now](this.t),
      k = 1 - Math.exp(-dt * 12);
    for (const name of Object.keys(this.angle)) {
      if (name === 'rose') continue;
      this.angle[name] += ((typeof want[name] === 'number' ? want[name] : 0) - this.angle[name]) * k;
    }
    this.lift += ((want.lift ?? 0) - this.lift) * k;
    this.spin += ((want.spin ?? 0) - this.spin) * (1 - Math.exp(-dt * 3));
    if ('rose' in this.angle) this.angle.rose += this.spin * dt;
    const blink = (this.t + this.seed) % 4.1 > 3.98;
    this.eyes = want.eyes ?? (blink ? 'shut' : 'open');
    this.taper = want.taper === true;
    if (this.loose) this.tumble(dt);
  }
  shown(name) {
    if (EYES.includes(name)) return name === this.eyes;
    return name !== 'taper' || this.taper;
  }

  /* where each piece is: [a, b, c, d, x, y], turning its own measures into metres on the window */
  hang() {
    const M = this.matrix,
      s = UNIT * this.size;
    M.root = [s * this.dir, 0, 0, s, this.x, this.y + this.lift * s];
    const joint = (p) => {
      const m = M[p.on ?? 'root'] ?? joint(this.parts.find((q) => q.name === p.on)),
        a = this.angle[p.name],
        [c, d] = [Math.cos(a), Math.sin(a)],
        [x, y] = p.at;
      return (M[p.name] = [
        m[0] * c + m[2] * d,
        m[1] * c + m[3] * d,
        m[2] * c - m[0] * d,
        m[3] * c - m[1] * d,
        m[0] * x + m[2] * y + m[4],
        m[1] * x + m[3] * y + m[5],
      ]);
    };
    for (const p of this.parts) delete M[p.name];
    for (const p of this.parts) if (!M[p.name]) joint(p);
    if (this.loose) for (const p of this.parts) this.stray(p.name);
    return M;
  }

  /* a bang takes him to pieces. They fall, bounce on whatever he stood on, and go home again */
  burst(x, y, dice = Math.random) {
    this.hang();
    this.loose = {};
    for (const p of this.parts) {
      const m = this.matrix[p.name],
        a = Math.atan2(m[5] - y, m[4] - x) + (dice() - 0.5) * 0.9,
        v = 0.9 + dice() * 1.5;
      this.loose[p.name] = {
        x: 0,
        y: 0,
        r: 0,
        vx: Math.cos(a) * v * 0.6,
        vy: Math.sin(a) * v + 1.6,
        vr: (dice() - 0.5) * 16,
      };
    }
    this.fallen = 0;
  }
  tumble(dt) {
    this.fallen += dt;
    const home = this.fallen > 1.6;
    let left = 0;
    for (const [name, q] of Object.entries(this.loose)) {
      if (home) {
        const k = Math.exp(-dt * 6);
        q.x *= k;
        q.y *= k;
        q.r = Math.atan2(Math.sin(q.r), Math.cos(q.r)) * k;
        left = Math.max(left, Math.abs(q.x), Math.abs(q.y), Math.abs(q.r) * 0.1);
        continue;
      }
      left = 1;
      q.vy -= 7.5 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.r += q.vr * dt;
      const under = this.y + 0.02 - (this.matrix[name][5] - (q.was ?? 0));
      if (q.y < under) {
        q.y = under;
        q.vy *= -0.36;
        q.vx *= 0.6;
        q.vr *= 0.5;
      }
    }
    if (left < 0.004) this.loose = null;
  }
  stray(name) {
    const q = this.loose[name],
      m = this.matrix[name],
      [c, s] = [Math.cos(q.r), Math.sin(q.r)];
    this.matrix[name] = [
      c * m[0] - s * m[1],
      s * m[0] + c * m[1],
      c * m[2] - s * m[3],
      s * m[2] + c * m[3],
      m[4] + q.x,
      m[5] + q.y,
    ];
    q.was = q.y;
  }

  /* which piece is under a point of the window, and where on that piece */
  at(x, y) {
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i],
        m = this.matrix[p.name];
      if (!m || !this.shown(p.name)) continue;
      const det = m[0] * m[3] - m[1] * m[2],
        [u, v] = [x - m[4], y - m[5]],
        q = [(m[3] * u - m[2] * v) / det, (m[0] * v - m[1] * u) / det],
        [x0, y0, x1, y1] = p.box;
      if (q[0] > x0 && q[0] < x1 && q[1] > y0 && q[1] < y1) return { part: p, u: q[0], v: q[1] };
    }
    return null;
  }
}
