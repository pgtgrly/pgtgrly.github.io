/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Tricks of Fetch's that more than one stop needs: jumping, and shaking himself.
import { TAU, mix } from '../kit/shape.js';

const AIR = 0.62; // seconds off the ground

// through the air to a place. low: where he comes down. high: how far up on the way
export function* leap(fetch, x, z, low, high) {
  const from = [fetch.x, fetch.y, fetch.z];
  for (let t = 0; t < AIR;) {
    t += yield;
    const k = Math.min(1, t / AIR);
    fetch.x = mix(from[0], x, k);
    fetch.z = mix(from[2], z, k);
    fetch.y = fetch.up = mix(from[1], low, k) + high * 4 * k * (1 - k);
    fetch.pose('leap');
  }
}
/* all of it out of his fur. fling: (x, y, z, vx, vy, vz) one drop, or one flake */
export function* shake(fetch, w, fling) {
  const { random: r } = w;
  w.sound.play('shake', { pan: fetch.x / w.span });
  for (let t = 0; t < 1.3;) {
    t += yield;
    fetch.pose('shake');
    for (let i = 0; i < 4 && t < 1; i++) {
      const a = r() * TAU,
        s = 1 + r() * 2.4,
        dx = Math.sin(a),
        dz = Math.cos(a);
      fling(fetch.x + dx * 0.4, 0.7 + r() * 0.5, fetch.z + dz * 0.4, dx * s, 0.6 + r() * 1.6, dz * s);
    }
  }
}
