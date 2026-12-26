/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is painted on each slab until you come close enough to read it: iron and glass powder, fired on.
import { mix, TAU } from '../kit/shape.js';

// a vine round the edge
function vine(car, [x, y, w, h]) {
  const cx = x + w / 2,
    stem = Array.from({ length: 65 }, (_, i) => {
      const a = (i / 64) * TAU,
        [c, s] = [Math.cos(a), Math.sin(a)],
        r = Math.pow(c ** 4 + s ** 4, -0.25) * (1 + 0.035 * Math.sin(a * 12));
      return [cx + c * r * w * 0.425, y + h / 2 + s * r * h * 0.43];
    });
  car.ink(car.poly(stem), 0.8, 0.008);
  for (let i = 0; i < 64; i += 2) {
    const [a, b] = stem[i],
      n = stem[i + 1],
      t = Math.atan2(n[1] - b, n[0] - a) + (i % 4 ? 1 : -1) * 0.95,
      l = 0.062,
      side = (d) => [a + Math.cos(t + d) * l * 0.8, b + Math.sin(t + d) * l * 0.8],
      leaf = new Path2D();
    leaf.moveTo(a, b);
    leaf.quadraticCurveTo(...side(0.55), a + Math.cos(t) * l, b + Math.sin(t) * l);
    leaf.quadraticCurveTo(...side(-0.55), a, b);
    car.ink(leaf, 0.75);
  }
}

/* each drawn round 0, 0, about 1.5 either way. `q.line(points, width, strong)`, `q.ring(x, y, r, width, strong, from, to)` */
const EMBLEMS = {
  about(q) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU,
        l = i % 2 ? 1.32 : 1.6,
        ray = [
          [Math.cos(a - 0.13) * 0.98, Math.sin(a - 0.13) * 0.98],
          [Math.cos(a) * l, Math.sin(a) * l],
          [Math.cos(a + 0.13) * 0.98, Math.sin(a + 0.13) * 0.98],
        ];
      q.line([...ray, ray[0]], 0.01);
      if (i % 2) q.fill(ray, 0.4);
    }
    q.ring(0, 0, 0.9, 0.014);
    q.ring(0, 0, 0.82, 0.005);
    for (const s of [-1, 1]) {
      q.dot(s * 0.32, 0.16, 0.1);
      q.ring(s * 0.32, 0.18, 0.22, 0.012, 0.95, 0.4, 2.7);
      q.ring(s * 0.52, -0.18, 0.13, 0.005, 0.6);
    }
    q.ring(0, -0.12, 0.42, 0.016, 0.95, 3.6, 5.85);
    q.line(
      [
        [0.02, 0.12],
        [-0.1, -0.16],
        [0.06, -0.18],
      ],
      0.01,
    );
  },
  // a glass held over lines of writing
  work(q) {
    const row = (from, to, y, wide, strong) =>
      q.line(
        [
          [from, y],
          [to, y],
        ],
        wide,
        strong,
      );
    for (let i = 0; i < 6; i++) row(-1.5, 1.5 - ((i * 37) % 5) * 0.22, 1.15 - i * 0.42, 0.008, 0.55);
    q.ring(-0.2, 0.25, 0.86, 0.022);
    q.ring(-0.2, 0.25, 0.74, 0.006);
    q.line(
      [
        [0.42, -0.38],
        [1.35, -1.32],
      ],
      0.05,
    );
    q.inside(-0.2, 0.25, 0.74, () => {
      for (let i = 0; i < 5; i++) row(-1.2, 0.8, 0.78 - i * 0.32, 0.022, 0.8);
    });
    q.ring(-0.2, 0.25, 0.62, 0.012, 0.95, 2.2, 3.1);
  },
  posts(q) {
    const quill = new Path2D(),
      { at } = q;
    quill.moveTo(...at(-0.95, -1.1));
    quill.quadraticCurveTo(...at(-0.3, 0.5), ...at(1.25, 1.5));
    quill.quadraticCurveTo(...at(1.2, 0.1), ...at(-0.55, -0.62));
    q.stroke(quill, 0.012);
    q.line(
      [
        [-1.05, -1.3],
        [-0.55, -0.45],
        [0.2, 0.42],
        [1.2, 1.46],
      ],
      0.01,
    );
    for (let i = 0; i < 9; i++) {
      const t = 0.12 + i * 0.09,
        [x, y] = [mix(-0.7, 1.1, t), mix(-0.62, 1.3, t)];
      q.line(
        [
          [x + 0.38, y - 0.06],
          [x, y],
          [x - 0.1, y + 0.22],
        ],
        0.006,
        0.8,
      );
    }
    const wrote = new Path2D();
    wrote.moveTo(...at(-1.05, -1.3));
    wrote.bezierCurveTo(...at(-0.4, -1.75), ...at(0.1, -0.9), ...at(0.6, -1.3));
    wrote.bezierCurveTo(...at(0.9, -1.5), ...at(1.1, -1.2), ...at(1.4, -1.3));
    q.stroke(wrote, 0.014);
  },
  // the asterisk a cron job is written with, on a clock
  studio(q) {
    const spoke = (a, from, to, wide) =>
      q.line(
        [
          [Math.cos(a) * from, Math.sin(a) * from],
          [Math.cos(a) * to, Math.sin(a) * to],
        ],
        wide,
      );
    q.ring(0, 0, 1.25, 0.02);
    q.ring(0, 0, 1.1, 0.006);
    for (let i = 0; i < 12; i++) spoke((i / 12) * TAU, i % 3 ? 0.98 : 0.88, 1.08, i % 3 ? 0.008 : 0.016);
    for (let i = 0; i < 3; i++) spoke((i / 3 + 0.5) * Math.PI, -0.6, 0.6, 0.042);
  },
  links(q) {
    for (let i = 0; i < 3; i++) q.link((i - 1) * 0.92, i % 2 ? 0.12 : -0.12, i % 2 ? 0.5 : -0.5);
  },
};

export function emblem(car, k, field) {
  const [x, y, w, h] = field,
    cx = x + w / 2,
    cy = y + h * 0.53,
    R = Math.min(w, h) * 0.27,
    at = (a, b) => [cx + a * R, cy + b * R],
    path = (pts, close) =>
      car.poly(
        pts.map((p) => at(...p)),
        close,
      ),
    round = (a, b, r, from, to) => car.circle(...at(a, b), r * R, from, to);
  vine(car, field);
  EMBLEMS[k]({
    at,
    stroke: (p, wide, strong = 0.95) => car.ink(p, strong, wide),
    line: (pts, wide, strong = 0.95) => car.ink(path(pts, false), strong, wide),
    fill: (pts, strong) => car.ink(path(pts), strong),
    dot: (a, b, r) => car.ink(round(a, b, r)),
    ring: (a, b, r, wide, strong = 0.95, from = 0, to = TAU) =>
      car.ink(round(a, b, r, from, to), strong, wide),
    inside: (a, b, r, f) => car.clip(round(a, b, r), f),
    link(a, b, lean) {
      const p = new Path2D();
      p.ellipse(...at(a, b), 0.66 * R, 0.4 * R, lean, 0, TAU);
      car.ink(p, 0.95, 0.036);
      car.A.strokeStyle = '#000'; // hollow
      car.A.lineWidth = 0.013;
      car.A.stroke(p);
    },
  });
}
