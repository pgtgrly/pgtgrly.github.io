/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The near bank: steps full of people, all looking up.
import { LAND, HERE } from './land.js';
import { RIVER, bend, S, PLACE } from './city.js';

export function quay({ r, crowd, put, lamp, BULB, COLD, bar, onBridge }) {
  const TIER = (PLACE.tier = [0.36, 0.8, 9]);
  for (let k = 0; k < TIER[2]; k++) {
    const last = k === TIER[2] - 1 ? 7 : 0;
    put(
      'box',
      0,
      LAND - 0.6,
      -0.75 - k * TIER[1] - TIER[1] / 2 - last / 2,
      118,
      0.6 + k * TIER[0],
      TIER[1] + last,
      S.stone,
      { tone: 0.1 },
    );
  }
  for (let x = -59; x <= 59; x += 2) bar([x, LAND, -0.5], [x, LAND + 1.0, -0.5], 0.05, 0.05, S.steel);
  bar([-59, LAND + 1.02, -0.5], [59, LAND + 1.02, -0.5], 0.05, 0.05, S.steel, { tone: 0.3 });
  for (let x = -54; x < 54; x += 13.5) {
    bar([x, LAND, -17], [x, LAND + 8.4, -17], 0.12, 0.12, S.steel, { tone: 0.2 });
    for (let i = 0; i < 14; i++) {
      const t = i / 14;
      lamp(x + t * 13.5, LAND + 8.3 - 4 * t * (1 - t) * 1.7, -17, 0.11, BULB, -1);
    }
  }
  const kinds = [
    'rest',
    'film',
    'awe',
    'near',
    'point',
    'high',
    'film',
    'carry',
    'rest',
    'cheer',
    'awe',
    'film',
  ];
  for (let k = 0; k < TIER[2]; k++)
    for (
      let x = -19 - (k % 2) * 0.3, n = k * 5;
      x < 19;
      x += 0.54 + 0.2 * r() + (r() < 0.05 ? 0.4 : 0), n += 1 + (r() < 0.4)
    ) {
      const p = kinds[n % kinds.length],
        s = 0.92 + 0.13 * r(),
        y = LAND + k * TIER[0],
        z = -0.95 - k * TIER[1] - 0.14 - r() * 0.3,
        yaw = (r() - 0.5) * 0.7,
        id = r(),
        c = Math.cos(yaw),
        q = Math.sin(yaw),
        at = (a, b, d) => [x + (c * a + q * d) * s, y + b * s, z + (c * d - q * a) * s];
      if (k === TIER[2] - 1 && Math.abs(x) < 2.2) continue;
      put(p, x, y, z, s, s, s, S.person, { yaw, id, tone: r() });
      put('drum', x, y - 0.02, z, 0.3 * s, 0.8 * s, 0.24 * s, S.person, { yaw, id });
      if (p === 'carry')
        put('kid', ...at(0, 1.52, -0.09), 0.92, 0.92, 0.92, S.person, {
          yaw: yaw + (r() - 0.5) * 0.3,
          id: r(),
          tone: 2 + r() * 0.9,
        });
      if (p === 'film' || p === 'high') {
        const flat = r() < 0.4,
          [py, pz] = p === 'film' ? [1.62, 0.405] : [1.98, 0.265];
        put(
          'box',
          ...at(0, py - (flat ? 0.04 : 0.078), pz),
          (flat ? 0.158 : 0.078) * s,
          (flat ? 0.078 : 0.158) * s,
          0.01,
          S.screen,
          { yaw, glow: 1 },
        );
        crowd.push(at(0, py, pz));
        if (r() < 0.5) lamp(...at(0.02, py + 0.05, pz + 0.03), 0.035, COLD, 2 + r());
      }
    }
  // to the sides of the steps the quay is just as full, only further off
  for (let k = 0; k < 420; k++) {
    const e = k % 2 ? 1 : -1,
      x = e * (19.5 + 38 * (k / 420) + r() * 0.8),
      t = (r() * TIER[2]) | 0,
      s = 0.9 + 0.2 * r(),
      y = LAND + t * TIER[0],
      z = -1.1 - t * TIER[1] - r() * 0.4;
    put('drum', x, y, z, 0.44, 1.42 * s, 0.3, S.person);
    put('ball', x, y + 1.42 * s, z, 0.2, 0.27, 0.22, S.person, { id: 0.5 });
    if (r() < 0.3) lamp(x, y + 1.6 * s, z + 0.3, 0.07, COLD, 2 + r());
  }
  for (let k = 0; k < 900; k++) {
    const far = k % 2,
      x = (r() * 2 - 1) * (far ? 640 : 460),
      z = far ? bend(x) + RIVER + 1.2 + r() * 5 : bend(x) - 1.2 - r() * 6;
    if ((!far && (Math.abs(x) < 60 || Math.abs(x - HERE.x) < 24)) || onBridge(x, z, 14)) continue;
    const s = 0.9 + 0.2 * r();
    put('drum', x, LAND, z, 0.44, 1.42 * s, 0.3, S.person);
    put('ball', x, LAND + 1.42 * s, z, 0.2, 0.27, 0.22, S.person, { id: 0.5 });
    if (r() < 0.34) lamp(x, LAND + 1.55 * s, z + (far ? -0.3 : 0.3), 0.13, COLD, 2 + r());
  }
}
