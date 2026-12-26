/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is in the air: motes, rain, the dust behind wheels, and sparks from the fuse.
import { motes, Sparks } from '../kit/nature.js';
import { rng, TAU } from '../kit/shape.js';

export function air(w) {
  const dust = motes(w, {
    n: 260,
    box: [26, 7, 46],
    size: [0.02, 0.09],
    fall: [0.4, 0.1, 0.6],
    color: [0.9, 0.7, 0.45],
    alpha: 0.16,
    glow: false,
    near: 1.4,
    soft: 0.9,
  });
  const rain = motes(w, {
    n: w.low ? 700 : 1500,
    box: [26, 14, 26],
    size: [0.004, 0.007],
    fall: [0, -13, 9],
    color: [0.75, 0.82, 0.88],
    alpha: 0.34,
    glow: false,
    streak: 0.32,
    near: 0.9,
  });
  const sparks = new Sparks(w, 700, { gravity: -6, drag: 1.4 });
  const puffs = new Sparks(w, 260, { glow: false, gravity: 0.9, drag: 1.1, soft: 0.95 });
  w.scene.add(dust, rain, sparks.mesh, puffs.mesh);
  const r = rng(19);
  return {
    // behind the back wheels of the truck in front: dust, or spray in the wet
    wheels(dt, now, speed) {
      const wet = now.wet > 0.5;
      if (r() > (wet ? 1 : dt * 14) * 0.5) return;
      const [red, green, blue] = (wet ? [0.5, 0.55, 0.58] : now.fog).map((v) => v * 0.9);
      const p = w.cur.position;
      for (const s of [-1, 1])
        puffs.add(
          p.x + s * 1.1,
          p.y + 0.2,
          p.z - 1.3,
          (r() - 0.5) * 1.4 + s * 0.5,
          0.5 + r() * 0.7,
          -speed * 0.55 + r() * 2,
          0.7 + r() * 0.6,
          0.35 + r() * 0.5,
          red,
          green,
          blue,
        );
    },
    fuse(p, many) {
      for (let i = 0; i < many; i++) {
        const a = r() * TAU;
        const v = 0.6 + r() * (many > 3 ? 6 : 2.4);
        const [x, y] = [Math.cos(a) * v, Math.sin(a) * v + 0.8];
        sparks.add(
          p.x,
          p.y,
          p.z,
          x,
          y,
          -13.8 + r() * 3,
          0.15 + r() * 0.45,
          0.012 + r() * 0.03,
          3.2,
          1.3,
          0.2,
        );
      }
    },
    tick(now) {
      rain.visible = now.wet > 0.55;
      dust.visible = now.wet < 0.4;
    },
  };
}
