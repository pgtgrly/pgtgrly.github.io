/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A long squirrel-hair brush, an open lacquer box of gold dust and the
// little clouds of leaf left on the table. The tip follows the repair.
import { pose } from './pose.js';
import { wheel, black, red, iron, brass, coil } from './wheel.js';
import { powder, spill } from './dust.js';
import { PI, cos, sin, ease, min, max } from './paintbox.js';
import { clay } from './clay.js';

function tuft() {
  const data = clay();
  const n = 18;
  data.grid(36, n, (u, v) => {
    const a = u * PI * 2;
    const y = 0.47 + v * 0.409;
    const q = 0.049 * (1 - v * v) * (0.79 + 0.31 * sin(v * 4.7));
    const p = [q * cos(a) + v ** 4 * 0.064, y, q * sin(a)];
    return [p, [cos(a), v * 0.16, sin(a)], [u, v]];
  });
  return data;
}
function brush(d) {
  const handle = d.mesh(
    wheel(
      [
        [-1.43, 0],
        [-1.429, 0.014],
        [-1.416, 0.032],
        [-1.381, 0.041],
        [-0.69, 0.051],
        [-0.574, 0.052],
        [0.19, 0.061],
        [0.37, 0.055],
        [0.401, 0.056],
      ],
      32,
    ),
  );
  const cap = d.mesh(
    wheel(
      [
        [0.16, 0.063],
        [0.168, 0.067],
        [0.207, 0.066],
        [0.218, 0.059],
        [0.461, 0.053],
        [0.478, 0.056],
        [0.504, 0.055],
        [0.514, 0.04],
      ],
      32,
    ),
  );
  const grip = d.mesh(
    wheel(
      [
        [-1.395, 0.015],
        [-1.395, 0.044],
        [-1.381, 0.045],
        [-1.11, 0.047],
        [-1.108, 0.042],
      ],
      24,
    ),
  );
  const hair = d.mesh(tuft());
  const goldRing = coil(d, 1, 0.102, 30);
  const point = d.mesh(
    wheel(
      [
        [-0.01, 0.016],
        [0, 0.017],
        [0.08, 0.01],
        [0.13, 0.002],
        [0.131, 0],
      ],
      20,
    ),
  );
  return (x, y, k, turn, z) => {
    d.shade(
      x + 0.047 + 0.25 * k * sin(turn),
      y - 0.087 - 0.25 * k * cos(turn),
      0.17 * k,
      1.39 * k,
      0.74,
      0.037,
      turn,
    );
    d.shade(
      x + 0.034 + 0.31 * k * sin(turn),
      y - 0.031 - 0.31 * k * cos(turn),
      0.098 * k,
      1.17 * k,
      0.76,
      0.29,
      turn,
    );
    const p = pose(null, x, y, z, k, 0.077, 0, turn);
    d.piece(handle, p, [0.49, 0.089, 0.04]);
    d.piece(grip, p, black);
    d.piece(cap, p, black);
    d.piece(hair, p, [0.71, 0.49, 0.31]);
    d.piece(point, pose(p, 0.024, 0.775, 0, 1, 0, 0, -0.343), brass, 1);
    for (const [at, r] of [
      [-1.38, 0.047],
      [-1.31, 0.048],
      [-1.117, 0.047],
      [-1.093, 0.045],
      [-0.235, 0.06],
      [0.13, 0.064],
      [0.156, 0.066],
      [0.219, 0.06],
      [0.255, 0.06],
      [0.468, 0.055],
      [0.493, 0.056],
    ]) {
      d.piece(goldRing, pose(p, 0, at, 0, r), brass, 1);
    }
  };
}
function bowl(d) {
  const pot = d.mesh(
    wheel([
      [-0.44, 0.008],
      [-0.44, 0.604],
      [-0.41, 0.704],
      [-0.31, 0.837],
      [-0.11, 0.948],
      [0.03, 0.978],
      [0.14, 0.951],
      [0.189, 0.93],
      [0.204, 0.89],
      [0.19, 0.849],
      [0.16, 0.825],
      [0.03, 0.799],
      [-0.18, 0.706],
      [-0.21, 0],
    ]),
  );
  const band = coil(d, 0.926, 0.037);
  const small = coil(d, 0.81, 0.026);
  const bed = d.mesh(
    wheel([
      [0.02, 0.001],
      [0.02, 0.794],
      [0.035, 0.79],
      [0.047, 0.749],
      [0.103, 0.548],
      [0.138, 0.387],
      [0.148, 0.001],
    ]),
  );
  const grit = powder(d),
    scatter = spill(d);
  return (x, y, r, tilt) => {
    d.shade(x + 0.05, y - 0.057, r * 1.41, r * 1.37, 0.8, 0.44);
    d.shade(x + 0.02, y - 0.039, r * 1.16, r * 1.13, 0.95, 0.6);
    d.piece(scatter, pose(null, x, y, -0.04, r * 1.63), brass, 1);
    const p = pose(null, x, y, -0.08, r, PI * 0.5 - tilt, 0.106, 0.1);
    d.piece(pot, p, iron);
    d.piece(band, pose(p, 0, 0.17, 0), brass, 0.98);
    d.piece(small, pose(p, 0, 0.118, 0), red);
    d.piece(bed, p, brass, 0.95);
    d.piece(grit, pose(p, 0, 0.17, 0, 1, -PI * 0.5), brass, 1);
  };
}
export function bench(d) {
  const tool = brush(d),
    pot = bowl(d);
  return function table(s, k, elapsed) {
    const height = (s.frame(0).h * 0.5) / k,
      width = (s.W * 0.5) / k;
    const narrow = width < 1.43;
    const action = s.calm ? 0 : ease((elapsed - 0.48) / 0.6) * (1 - ease((elapsed - 1.63) / 0.98));
    const lift = action * 0.28;
    const travel = max(0, min(0.39, (width - 1.29) * 0.6));
    if (narrow) {
      const fit = ease((height - 1.1) / 0.42);
      const v = 0.935 + 0.32 * fit;
      pot(-0.9 + 0.14 * fit, v - 0.043, 0.175 + 0.048 * fit, 0.22);
      tool(0.635 - 0.176 * fit, -v, 0.458 + 0.15 * fit, -1.206 + action * 0.19, lift);
    } else {
      pot(-1.242 - travel, 0.19, min(0.33, 0.63 * (width - 1.048)), 0.23);
      const wobble = action * 0.096 * sin(elapsed * 3.91);
      tool(1.1 + travel * 0.82 - action * 0.16, 0.127 + action * 0.052, 0.834, 0.267 + lift + wobble, lift);
    }
  };
}
