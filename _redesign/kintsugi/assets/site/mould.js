/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Plaster moulds for the small pieces. The flat side of a rounded box
// takes a decal without distorting the letters at its corners.
import { clay } from './clay.js';
import { pose } from './pose.js';
import { wheel, orb } from './wheel.js';
import { max, min, hypot } from './paintbox.js';

export function cushion(radius = 0.38, steps = 12) {
  const result = clay();
  const inner = 1 - radius;
  const val = (t) => Math.sign(t) * Math.min(Math.abs(t), inner);
  for (let a = 0; a < 3; a++)
    for (const face of [-1, 1]) {
      const b = (a + 1) % 3,
        c = (a + 2) % 3;
      result.grid(steps, steps, (u, v) => {
        const q = [0, 0, 0];
        q[a] = face;
        q[b] = u * 2 - 1;
        q[c] = v * 2 - 1;
        const h = q.map(val);
        const r = q.map((v, i) => v - h[i]);
        const m = 1 / hypot(...r);
        const n = r.map((v) => v * m);
        const p = h.map((v, i) => v + n[i] * radius);
        return [p, n, [0.5 + p[0] * 0.5, 0.5 - p[1] * 0.5]];
      });
    }
  return result;
}

// Reuse the same three shapes for every figure, including the lengths
// of wire. The axis of a wire is its two endpoints.
export function mould(d) {
  const square = d.mesh(cushion(0.51, 10)),
    pearl = d.mesh(orb(20, 13));
  const pin = d.mesh(
    wheel(
      [
        [-1, 0.001],
        [-1, 0.79],
        [-0.975, 1],
        [0.975, 1],
        [1, 0.79],
        [1, 0.001],
      ],
      12,
    ),
  );
  function round(parent, ink, x, y, z, r, metal = 0, pitch = 0, yaw = 0, turn = 0) {
    d.piece(pearl, pose(parent, x, y, z, r, pitch, yaw, turn), ink, metal);
  }
  function soft(parent, ink, x, y, z, r, metal = 0, pitch = 0, yaw = 0, turn = 0) {
    d.piece(square, pose(parent, x, y, z, r, pitch, yaw, turn), ink, metal);
  }
  function pinTo(parent, ink, a, b, width, metal = 0) {
    const [x, y, z] = a,
      dx = b[0] - x,
      dy = b[1] - y,
      dz = b[2] - z;
    const len = hypot(dx, dy, dz);
    const tilt = Math.asin(max(-1, min(1, dz / len)));
    const turn = Math.atan2(-dx, dy);
    const stick = pose(
      parent,
      x + dx * 0.5,
      y + dy * 0.5,
      z + dz * 0.5,
      [width, len * 0.5, width],
      tilt,
      0,
      turn,
    );
    d.piece(pin, stick, ink, metal);
  }
  function wire(parent, ink, points, k, metal = 1) {
    for (let i = 1; i < points.length; i++) {
      pinTo(parent, ink, points[i - 1], points[i], k, metal);
      if (i < points.length - 1) round(parent, ink, ...points[i], k, metal);
    }
  }
  return { round, soft, pinTo, wire };
}
