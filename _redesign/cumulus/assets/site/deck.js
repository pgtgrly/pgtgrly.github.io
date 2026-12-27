/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where every sheet of cloud stands along the flight: the deck, stretch behind stretch, and the towers on it.
import { STRETCHES, CELLS, STEP } from './cloud/heaps.js';
import { FLOOR, APART } from './flight.js';

export const SCALE = 1.5; // how large the heaps are baked
const DEEP = STEP * SCALE; // units from one stretch to the next
const NEAREST = 3; // units in front of us: closer than this a stretch has gone by
const THIN = 5.5; // and from here on we fly through it
/** From how far above the deck is photographed, in radians: three times, because it is seen from low down in the distance and from high up close by. */
export const LEANS = [0.1, 0.27, 0.6];
const FURTHEST = 118;
const BEFORE = 9; // units before the last stop: here its own deck begins
export const SUNS = { towers: 8, tufts: 8, layers: 3 };

const PASSED = 3.5; // units: a tower as near as this has gone by
const come = (far) => Math.min(1, (far - PASSED) / 2);

const hash = (n) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** The towers that somebody placed; the rest come by chance. x and z from the stop, h above the deck, s how large, k which. */
const PLACED = {
  name: [
    { x: -5.6, z: -9, s: 0.9, k: 4 },
    { x: 6.4, z: -10, s: 1.05, k: 1 },
    { x: -2.2, z: -21, s: 1.5, k: 6, h: -0.5 },
    { x: 3.4, z: -22.5, s: 1.6, k: 2, h: -0.4 },
    { x: 9.5, z: -26, s: 1.6, k: 5 },
    { x: -10.5, z: -27, s: 1.7, k: 3 },
  ],
};
/** On a phone the bank under the name goes down a long way: these stand in front of its foot. */
const FOOT = [
  { x: -1.9, z: -6.6, s: 0.8, k: 0, h: 0 },
  { x: -0.75, z: -6.4, s: 0.72, k: 4, h: -0.2 },
  { x: 0.35, z: -6.5, s: 0.7, k: 3, h: -0.1 },
  { x: 1.45, z: -6.3, s: 0.75, k: 6, h: -0.2 },
  { x: 2.3, z: -6.6, s: 0.8, k: 2, h: 0 },
];
/** What the far word stands behind. */
const WALL = { wide: { x: 0.2, h: -1.05, z: -3.6, s: 1.02 }, slim: { x: 0, h: -1.3, z: -3.6, s: 1.12 } };
const WARM = [0.42, 0.27, 0.17]; // it gets some of the light that is on the name
const BY_CHANCE = 9; // towers between one stop and the next
const CLEAR = 19; // units in front of a stop without any

export class Deck {
  constructor(flight, slim) {
    this.flight = flight;
    this.slim = slim;
    this.towers = [];
    flight.stops.forEach((stop, i) => {
      const z0 = flight.z(i);
      for (const t of PLACED[stop] ?? [])
        this.towers.push({ at: [t.x * (slim ? 0.6 : 1), FLOOR + (t.h ?? 0), z0 + t.z], grow: t.s, k: t.k });
      if (slim && stop === 'name')
        for (const t of FOOT)
          this.towers.push({ at: [t.x, FLOOR + t.h - 0.45, z0 + t.z], grow: t.s, k: t.k, key: WARM });
      for (let n = 0; n < BY_CHANCE; n++) {
        const h = (m) => hash(i * 40 + n * 7 + m);
        const side = n % 2 ? 1 : -1;
        const z = z0 - 30 - (APART * (n + h(2))) / BY_CHANCE;
        // nobody wants one in front of the window where we stop
        const next = flight.z(Math.ceil((flight.z(0) - z) / APART) - 1);
        if (next - z < CLEAR) continue;
        this.towers.push({
          at: [side * (6 + 16 * h(1)), FLOOR - 0.2, z],
          grow: 0.8 + 0.8 * h(3),
          k: Math.floor(h(4) * SUNS.towers),
        });
      }
    });
  }

  /** Which two photographs of a stretch to use, and how much of the second: from y, so far away. */
  angle(y, far) {
    const a = Math.atan2(y - FLOOR - 0.6, far);
    const i = a < LEANS[1] ? 0 : 1;
    return { i, turn: Math.max(0, Math.min(1, (a - LEANS[i]) / (LEANS[i + 1] - LEANS[i]))) };
  }

  /** Everything of the deck that can be seen from where the eye is, the furthest first: { z, kind, k, at, grow, slide }. */
  seen([, y, z]) {
    const list = [];
    const last = this.flight.z(this.flight.stops.length - 1) + BEFORE;
    const from = Math.ceil(-(z - NEAREST) / DEEP);
    for (let n = from; n < from + FURTHEST / DEEP; n++) {
      const at = -n * DEEP;
      const far = z - at;
      list.push({
        z: at,
        kind: at < last ? 'cells' : 'stretch',
        k: at < last ? ((n % CELLS) + CELLS) % CELLS : (((n * 5) % STRETCHES) + STRETCHES) % STRETCHES,
        at: [0, FLOOR, at],
        grow: 1,
        slide: hash(n) * 24,
        seen: Math.min(1, (far - NEAREST) / (THIN - NEAREST)),
        ...this.angle(y, far),
      });
    }
    for (const t of this.towers) {
      const far = z - t.at[2];
      if (far > PASSED && far < FURTHEST) list.push({ z: t.at[2], kind: 'tower', ...t, seen: come(far) });
    }
    const w = WALL[this.slim ? 'slim' : 'wide'];
    const at = this.flight.z(0) - 9 + w.z;
    if (z - at > PASSED)
      list.push({
        z: at,
        kind: 'wall',
        k: 0,
        at: [w.x, FLOOR + w.h, at],
        grow: w.s,
        // The lower row is in sunlight. Keep a violet bank behind its openings.
        lit: this.slim ? 0.15 : 0.55,
        key: this.slim ? [0.04, 0.025, 0.06] : WARM,
        seen: come(z - at),
      });
    // Keep the bank behind the letters in shadow. Bring the sun back as
    // we fly over them. The foreground stays bright under the first line.
    const shadow = Math.max(0, 1 - (this.flight.z(0) - z) / 8);
    if (shadow > 0) {
      for (const d of list) {
        // The front of the deck starts a little lower, so the foot
        // of the second word has air around it, even on a narrow phone.
        const back = this.flight.z(0) - d.z;
        d.at = [d.at[0], d.at[1] - shadow * (this.slim ? 0.51 : 0.64) * Math.min(1, 12 / back), d.at[2]];
        if (back > 8) d.lit = (d.lit ?? 1) * (1 - 0.83 * shadow);
      }
    }
    return list.sort((a, b) => a.z - b.z);
  }
}
