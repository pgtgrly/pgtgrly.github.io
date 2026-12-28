/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Stones: slabs to write on, boulders in their own patch of moss, and the moss itself.
import { TAU, mix, noise, rng } from '../kit/shape.js';
import { Many, at, geo, rock } from '../kit/geo.js';
import { blade, thinStuff } from '../kit/nature.js';

const r = rng(41);
/* [across, down, half width, height, half depth, how deep it stands, seed], in their own patch of moss or straight in the sand */
export const GROUPS = {
  three: {
    size: [4.6, 3.2],
    moss: [[-0.25, 0.0, 1.62, 0.98]],
    stones: [
      [-0.62, -0.18, 0.6, 1.02, 0.5, 0.42, 3],
      [0.42, 0.1, 0.74, 0.46, 0.54, 0.16, 8],
      [-1.42, 0.42, 0.3, 0.24, 0.26, 0.16, 5],
      [1.92, 0.62, 0.36, 0.25, 0.3, 0.06, 12],
    ],
  },
  moss: {
    size: [4.4, 3.2],
    moss: [[0.1, 0, 1.75, 1.05]],
    stones: [
      [0.35, -0.15, 0.62, 0.5, 0.48, 0.26, 14],
      [-0.62, 0.28, 0.34, 0.26, 0.3, 0.2, 4],
    ],
  },
  last: {
    size: [4.2, 3.2],
    moss: [[-0.1, 0.1, 1.7, 1.02]],
    stones: [
      [-0.45, -0.1, 0.78, 0.92, 0.56, 0.36, 25],
      [0.62, 0.28, 0.42, 0.42, 0.38, 0.2, 11],
    ],
  },
};
// a flat stone with a worn edge; its outline is a soft box that was never quite straight
export function slab(w, d, h, seed) {
  const n = 72,
    P = [],
    I = [],
    prof = [
      [0, 1.02],
      [0.5, 1.0],
      [0.78, 0.985],
      [0.9, 0.94],
      [0.965, 0.83],
      [1.0, 0.62],
      [1.015, 0.3],
      [1.02, -0.2],
    ],
    rim = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * TAU,
        c = Math.cos(a),
        s = Math.sin(a),
        e = 3.6 + 1.6 * Math.abs(Math.sin(seed * 2.1)),
        k = Math.pow(Math.pow(Math.abs(c), e) + Math.pow(Math.abs(s), e), -1 / e),
        X = (c * k * w) / 2,
        Z = (s * k * d) / 2,
        q = 1.02 + 0.055 * noise(X * 0.9 + seed * 9, Z * 0.9, seed) + 0.02 * noise(X * 3 + seed, Z * 3, 3),
        qz = q + 0.05 * noise(X * 1.3 + seed * 4, 2, seed);
      return [X * (1 + (q - 1) * Math.min(1, (d / w) * 1.4)), Z * qz];
    });
  prof.forEach(([f, y], j) => {
    for (let i = 0; i < n; i++) {
      const [x, z] = rim[i],
        m = Math.min(w, d) / 2,
        L = Math.hypot(x, z),
        g = f > 0.5 ? (L - (1 - f) * m * 1.0) / L : f,
        px = x * g,
        pz = z * g;
      P.push(
        px,
        h * y +
          (f < 0.95
            ? 0.012 * noise(px * 1.3 + seed * 5, pz * 1.3, 1)
            : 0.03 * h * noise(px * 5, y * 9, pz * 5)),
        pz,
      );
    }
  });
  for (let j = 0; j < prof.length - 1; j++)
    for (let i = 0; i < n; i++) {
      const a = j * n + i,
        b = j * n + ((i + 1) % n),
        c = a + n,
        e = b + n;
      I.push(a, b, c, b, e, c);
    }
  return geo(P, null, I);
}
export const boulderish = (seed, w, h, d, y = 0, fine = 5) => {
  const g = rock(seed, fine, 0.42, 1);
  at(g, 0, 0, 0, 0, seed * 1.7, 0, [w, h, d]);
  g.translate(0, y, 0);
  return g;
};

/* Moss is painted on the ground as cushions; these are the shoots that stand up from it */
export function tufts(w, isles, size) {
  const n = Math.min(
      w.spare ? 3300 : w.phone ? 5000 : 15000,
      isles.reduce((a, s) => a + s[2] * s[3] * 1500, 0) | 0,
    ),
    g = blade(0.01, 0.5, 2),
    m = new Many(
      g,
      thinStuff(w.wind, {
        color: '#8da23a',
        rough: 0.8,
        sway: 0,
        vary: 0.5,
        back: 1.3,
        vhead: 'uniform float uSnow;',
        uniforms: { uSnow: w.sand.u.uSnow },
        vert: 'transformed*=1.-smoothstep(.45,.8,uSnow);',
        key: 'tuft',
        cut: 'diffuseColor.rgb*=.4+.8*vL.y;',
      }),
      n,
      { shadow: false },
    );
  const area = isles.reduce((a, s) => a + s[2] * s[3], 0);
  for (const [x, z, a, b] of isles) {
    const k = ((n * a * b) / area) | 0;
    for (let i = 0; i < k; i++) {
      const q = r() * TAU,
        f = Math.sqrt(r()) * 0.97,
        px = x + Math.cos(q) * f * a,
        pz = z + Math.sin(q) * f * b;
      if (w.pond?.F && w.pond.d(px, pz) < 0.06) continue;
      const up = 1 - Math.exp((f - 1) * Math.min(a, b) * 2.2),
        h = mix(0.05, 0.1, r());
      m.put(px, 0.03 + 0.3 * up + 0.03, pz, (r() - 0.5) * 1.2, r() * TAU, (r() - 0.5) * 1.2, h * 0.9, h, h);
    }
  }
  return m.done().mesh;
}
