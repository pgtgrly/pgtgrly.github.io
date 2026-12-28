/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Twigs are built in one batch. Each fork grows from a joint on its
// parent. A ring of bark follows the local direction of the branch.
import { clay } from './clay.js';
import { sin, cos, TAU, hypot, mix, random } from './paintbox.js';

function branch(mesh, knots, width, steps = 5) {
  const marks = [];
  for (let j = 0; j < knots.length - 1; j++) {
    const a = knots[j],
      b = knots[j + 1];
    const prev = knots[Math.max(0, j - 1)],
      next = knots[Math.min(j + 2, knots.length - 1)];
    for (let i = 0; i < steps; i++) {
      const t = i / steps,
        m = t * t * (3 - 2 * t);
      const p = a.map(
        (v, k) => mix(v, b[k], m) + t * (1 - t) * ((1 - t) * (b[k] - prev[k]) - t * (next[k] - v)) * 0.31,
      );
      marks.push(p);
    }
  }
  marks.push(knots.at(-1));
  mesh.grid(8, marks.length - 1, (u, v, k, j) => {
    const p = marks[j],
      b = marks[Math.min(j + 1, marks.length - 1)],
      a = marks[Math.max(j - 1, 0)];
    let x = b[0] - a[0],
      y = b[1] - a[1],
      z = b[2] - a[2];
    const norm = hypot(x, y, z) || 1;
    x /= norm;
    y /= norm;
    z /= norm;
    const h = hypot(x, y) || 1;
    const s = sin(u * TAU),
      c = cos(u * TAU);
    const n = [(-y * c - x * z * s) / h, (x * c - y * z * s) / h, h * s];
    const r = width * (1 - 0.842 * v) * (0.946 + 0.076 * cos(v * 28) + 0.079 * cos(u * 17));
    return [p.map((q, i) => q + n[i] * r), n, [u, v]];
  });
}
export function twigs(d) {
  const bark = clay(),
    flowers = [],
    leaves = [],
    buds = [];
  const r = random(4081);
  const a = [-0.023, -0.229, 0],
    b = [-0.037, 0.161, 0.014],
    c = [-0.227, 0.416, -0.012],
    e = [-0.264, 0.73, -0.029],
    f = [0.046, 1.06, -0.036],
    g = [0.396, 1.347, -0.079],
    h = [-0.634, 0.641, 0.04],
    i = [-0.813, 1.049, 0.079],
    j = [-0.847, 1.232, 0],
    k = [-0.967, 0.574, 0.061],
    l = [0.294, 0.511, 0.017],
    m = [0.55, 0.538, 0.016],
    o = [0.88, 0.681, 0.133],
    p = [1.167, 0.821, 0.205];
  function stem(w, points, count) {
    branch(bark, points, w);
    const end = points.at(-1);
    const spin = r() * TAU;
    const start = points.at(-2);
    for (let j = 0; j < count; j++) {
      const angle = spin + j * 2.44;
      const dist = 0.131 * (j ? 1 : 0.27);
      const x = end[0] + dist * cos(angle),
        y = end[1] + dist * sin(angle);
      flowers.push([
        x,
        y,
        end[2] + 0.025 + r() * 0.13,
        0.099 + r() * 0.083,
        (r() - 0.5) * 1.63,
        (r() - 0.5) * 1.91,
        angle,
      ]);
      branch(bark, [end, flowers.at(-1).slice(0, 3)], 0.012, 2);
    }
    for (let j = 0; j < 3; j++) {
      const s = 0.12 + r() * 0.616;
      const point = start.map((v, i) => mix(v, end[i], s));
      leaves.push([
        ...point,
        0.149 + r() * 0.138,
        r() - 0.5,
        r() - 0.5,
        Math.atan2(start[0] - end[0], end[1] - start[1]) + (j % 2 ? 0.66 : -0.7),
      ]);
    }
    buds.push([
      end[0] - 0.12 * cos(spin),
      end[1] - 0.12 * sin(spin),
      end[2],
      0.032 + r() * 0.018,
      0,
      0,
      spin + 1.571,
    ]);
    branch(bark, [end, buds.at(-1).slice(0, 3)], 0.014, 2);
  }
  stem(0.065, [a, b, c, e, [-0.123, 0.844, -0.067], f, g, [0.476, 1.504, -0.056]], 2);
  stem(0.035, [c, h, [-0.692, 0.894, 0.01], i, j, [-1.021, 1.423, 0]], 1);
  stem(0.03, [h, [-0.739, 0.612, 0.04], k, [-1.139, 0.738, 0.14], [-1.303, 0.758, 0.135]], 2);
  stem(0.016, [k, [-1.021, 0.377, 0.04], [-1.224, 0.33, 0.131]], 1);
  stem(0.018, [h, [-0.77, 0.484, 0.084], [-0.76, 0.289, 0.119]], 2);
  stem(0.018, [h, [-0.82, 0.812, 0.085], [-1.053, 0.908, 0.125]], 2);
  stem(0.016, [i, [-0.649, 1.145, 0.138], [-0.57, 1.318, 0.14]], 2);
  stem(0.023, [e, [-0.44, 1.049, -0.157], [-0.349, 1.337, -0.115], [-0.245, 1.449, -0.186]], 1);
  stem(0.022, [e, [-0.36, 0.681, 0.19], [-0.387, 0.49, 0.456]], 3);
  stem(0.016, [f, [0.073, 1.186, 0.044], [0.06, 1.391, 0.092]], 2);
  stem(0.018, [f, [0.209, 1.022, 0.022], [0.339, 1.116, 0.137]], 2);
  stem(0.061, [a, b, [0.116, 0.237, 0.024], l, m, o, p, [1.322, 1.045, 0.17]], 2);
  stem(0.021, [l, [0.245, 0.706, 0.097], [0.358, 0.876, 0.106]], 2);
  stem(0.022, [l, [0.087, 0.563, 0.291], [0.009, 0.599, 0.511]], 2);
  stem(0.013, [m, [0.755, 0.433, 0.073], [0.841, 0.285, 0.104]], 1);
  stem(0.023, [m, [0.626, 0.837, -0.014], [0.785, 1.084, -0.029], [0.768, 1.281, -0.072]], 3);
  stem(0.021, [p, [1.254, 0.645, 0.27], [1.364, 0.623, 0.324]], 1);
  stem(0.017, [o, [1.03, 0.702, 0.331], [1.032, 0.53, 0.38]], 2);
  stem(0.024, [o, [0.997, 0.854, 0.083], [0.97, 1.031, 0.115]], 2);
  stem(0.019, [b, [-0.026, 0.231, 0.144], [0.13, 0.278, 0.222]], 2);
  stem(0.013, [e, [-0.064, 0.698, 0.21], [0.161, 0.818, 0.324]], 1);
  stem(0.017, [j, [-1.06, 1.151, -0.11], [-1.223, 1.24, -0.1]], 2);
  stem(0.014, [l, [0.349, 0.332, 0.266], [0.496, 0.256, 0.291]], 1);
  stem(0.017, [k, [-1.117, 0.481, -0.06], [-1.396, 0.49, -0.037]], 1);
  return { wood: d.mesh(bark), flowers, leaves, buds };
}
