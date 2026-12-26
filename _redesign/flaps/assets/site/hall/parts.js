/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Ironwork out of triangles: boxes, tubes and gears, each corner with its place, which way it faces, its stuff and what it turns about.
const TAU = Math.PI * 2;
const STILL = [0, 0, 0];

export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const norm = (a) => {
  const l = Math.hypot(...a) || 1;
  return a.map((v) => v / l);
};
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

// what the shader knows how to make: see hall/glsl/iron.js
export const STUFF = {
  enamel: 0,
  steel: 1,
  brick: 2,
  tiles: 3,
  brass: 4,
  paint: 5,
  bulb: 6,
  light: 7,
  plate: 8,
  windows: 11,
  clock: 12,
  shade: 9,
};

export class Parts {
  corners = [];

  tri(a, b, c, n, stuff, which = 0, turn = STILL) {
    for (const v of [a, b, c]) this.corners.push(...v, ...n, stuff, which, ...turn);
  }
  quad(a, b, c, d, n, stuff, which, turn) {
    this.tri(a, b, c, n, stuff, which, turn);
    this.tri(a, c, d, n, stuff, which, turn);
  }
  box(x0, y0, z0, x1, y1, z1, stuff, which) {
    const q = (a, b, c, d, n) => this.quad(a, b, c, d, n, stuff, which);
    q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]);
    q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]);
    q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]);
    q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
    q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]);
    q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]);
  }
  /* along a list of points. r: how thick, or a rule for it */
  tube(points, r, stuff, which = 0, sides = 6) {
    const last = points.length - 1;
    let before = null;
    points.forEach((q, i) => {
      const d = norm(sub(points[Math.min(last, i + 1)], points[Math.max(0, i - 1)]));
      const u = norm(cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
      const v = cross(d, u);
      const thick = typeof r === 'function' ? r(i / last) : r;
      const ring = Array.from({ length: sides }, (_, j) => {
        const a = (j / sides) * TAU;
        const n = [0, 1, 2].map((o) => u[o] * Math.cos(a) + v[o] * Math.sin(a));
        return [n.map((o, e) => q[e] + o * thick), n];
      });
      if (before)
        for (let j = 0; j < sides; j++) {
          const k = (j + 1) % sides;
          for (const [p, n] of [before[j], before[k], ring[k], before[j], ring[k], ring[j]])
            this.corners.push(...p, ...n, stuff, which, ...STILL);
        }
      before = ring;
    });
  }
  /* a wheel with n teeth that goes round with the works, `speed` times as fast */
  gear(cx, cy, z, r, n, thick, speed, phase = 0) {
    const turn = [cx, cy, speed];
    const brass = (a, b, c, d, face) => this.quad(a, b, c, d, face, STUFF.brass, 0, turn);
    const at = (p, back) => [cx + p[0], cy + p[1], z - back];
    const rim = [];
    for (let i = 0; i < n; i++)
      for (const [a, q] of [
        [-0.3, 0.9],
        [-0.18, 1.06],
        [0.18, 1.06],
        [0.3, 0.9],
      ]) {
        const b = ((i + a) / n) * TAU + phase;
        rim.push([Math.cos(b) * r * q, Math.sin(b) * r * q]);
      }
    const web = r * 0.66;
    const hub = r * 0.26;
    rim.forEach((p, i) => {
      const q = rim[(i + 1) % rim.length];
      const [ip, iq] = [p, q].map((v) => {
        const l = web / Math.hypot(...v);
        return [v[0] * l, v[1] * l];
      });
      brass(at(p, 0), at(q, 0), at(q, thick), at(p, thick), norm([q[1] - p[1], p[0] - q[0], 0]));
      brass(at(p, thick), at(q, thick), at(iq, thick), at(ip, thick), [0, 0, -1]);
      brass(at(ip, 0), at(iq, 0), at(iq, thick), at(ip, thick), [-ip[0] / web, -ip[1] / web, 0]);
    });
    this.#spokes(brass, at, { hub, web, thick, phase, r });
    for (let i = 0; i < 12; i++) {
      const [p, q] = [i, i + 1].map((k) => [Math.cos((k / 12) * TAU) * hub, Math.sin((k / 12) * TAU) * hub]);
      const out = thick * 1.25;
      this.tri(at([0, 0], out), at(p, out), at(q, out), [0, 0, -1], STUFF.brass, 0, turn);
      brass(at(p, 0), at(q, 0), at(q, out), at(p, out), [p[0] / hub, p[1] / hub, 0]);
    }
  }
  #spokes(brass, at, { hub, web, thick, phase, r }) {
    const w = r * 0.085;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + phase;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const f = (u, v, back) => at([c * u - s * v, s * u + c * v], back);
      const near = hub * 0.8;
      const [front, back] = [thick * 0.2, thick * 0.8];
      brass(
        f(near, -w, back),
        f(web * 1.03, -w * 0.8, back),
        f(web * 1.03, w * 0.8, back),
        f(near, w, back),
        [0, 0, -1],
      );
      for (const k of [1, -1])
        brass(
          f(near, w * k, front),
          f(web, w * 0.8 * k, front),
          f(web, w * 0.8 * k, back),
          f(near, w * k, back),
          [-s * k, c * k, 0],
        );
    }
  }
}
