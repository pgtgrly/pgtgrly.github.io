/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Flowers from the bowl surface in a floating garland. Scatter them with a tap.
// Size, instancing and colours stay put between taps. Only the stems move.
import * as T from './kit/three.min.js';
import { Many } from './kit/geo.js';
import { dots } from './marks.js';
import { marigold } from './crew.js';
import { dye } from './kite.js';
import { U } from './well.js';

export function garland(w, water) {
  const count = w.phone ? 252 : 360;
  const heads = new Many(
    marigold(),
    new T.MeshStandardMaterial({ roughness: 0.9, emissive: '#310801' }),
    count,
    { colours: true },
  );
  const heart = new Many(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshStandardMaterial({ color: '#ffba2e', emissive: '#f75a0a', emissiveIntensity: 0.38 }),
    count,
  );
  const bunch = new T.Group();
  bunch.add(heads.mesh, heart.mesh);
  let seeds,
    owner,
    time = 0,
    kick = 0;
  function set(app) {
    const [a, b, g] = dye(app).map((c) => new T.Color(c));
    seeds = dots(app, count);
    owner = app;
    time = 0;
    kick = 0;
    for (let i = 0; i < seeds.length; i++) {
      const [x, y] = seeds[i];
      const petal =
        app.motion === 'attract'
          ? y > 0.17
            ? g
            : x < 0
              ? a
              : b
          : app.motion === 'pour'
            ? y < -0.17
              ? g
              : y > 0.1
                ? a
                : b
            : Math.hypot(x, y) < 0.18
              ? g
              : y > 0
                ? a
                : b;
      heads.tint(i, petal.clone().multiplyScalar(0.91 + (i % 5) * 0.09));
    }
  }
  return {
    bunch,
    scatter() {
      kick = w.still && kick ? 0 : 1;
      for (let j = 0; j < 6; j++) water.drop(-1 + j * 0.4, -8 + 0.1 * j, 1, 0.045);
    },
    tick(app, dt) {
      if (!app) return;
      if (app !== owner) set(app);
      if (!w.still) time += dt;
      if (!w.still) kick = Math.max(0, kick - dt * 0.6);
      const s = w.phone ? 5.44 : 5.75;
      const y0 = U.uLevel.value + 2.23 + 0.105 * Math.sin(time * 2.3);
      heads.clear();
      heart.clear();
      for (let i = 0; i < seeds.length; i++) {
        const [x, y] = seeds[i],
          a = i * 2.4,
          t = time * 1.85 + a;
        const spread = kick * (1.3 + Math.cos(i * 0.17));
        const l = Math.sin(t) * 0.042;
        const drift =
          app.motion === 'attract'
            ? Math.sin(time * 2.4) * x * 0.26
            : app.motion === 'orbit'
              ? Math.sin(t * 0.82) * 0.075
              : 0;
        const rise = app.motion === 'pour' ? 0.084 * Math.sin(t - 4 * y) : l;
        const px = x * s + drift + Math.cos(a) * spread;
        const py = y0 + y * s + rise + Math.sin(a) * spread;
        const pz = -8.35 - y * 0.24 + l;
        const d = s * (0.021 + 0.003 * Math.sin(i * 29)) * (w.phone ? 1.15 : 1);
        heads.put(px, py, pz, 1.45, 0.31, t, d);
        heart.put(px, py, pz + 0.64 * d, 0, t, 0, 0.42 * d);
      }
      heads.done();
      heart.done();
      if (!w.still && Math.floor(time * 3) > Math.floor((time - dt) * 3))
        water.drop(Math.cos(time) * 1.9, -8, 0.6, 0.019);
    },
  };
}
