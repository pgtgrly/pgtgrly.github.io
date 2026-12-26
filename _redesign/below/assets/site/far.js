/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ten letters at the bottom. They have been there since the first moment, very small, and stop by stop they come nearer:
// on the way down each is put where it is seen from that place, and at the last stop where it really stands.
import { FOCUS } from './place.js';
import { SEEN } from './places/water.js';

const FRONT = 42; // so far from the eye they are drawn while they are not yet where they belong, so that no roof hides them
const DRIFT = 0.12; // how much they rise on the screen for every unit one sinks at a stop

const ease = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;

export class Far {
  // `kinds`: which of the seven places there are
  constructor(places, tall, kinds) {
    const { w } = places[0].v;
    this.places = places;
    this.letters = places.at(-1).name;
    const seen = SEEN[tall ? 'tall' : 'wide'];
    this.seen = kinds.map((k) => seen[k].map((v) => (typeof v === 'function' ? v(w) : v)));
  }
  // where a letter is on the screen at stop `i` once one has sunk `f` of it
  at(l, i, f) {
    const { places, seen } = this;
    if (i === places.length - 1) {
      const k = FOCUS / (l.it.z - places[i].o[2] + FOCUS);
      return { x: l.last.x * k, y: l.last.y * k, s: l.last.s * k, most: seen[i][4] };
    }
    const [x, first, second, high, most] = seen[i];
    return {
      x: x + (l.x * high) / 4,
      y: (l.row ? second : first) + places[i].fall * f * DRIFT,
      s: high / 4,
      most,
    };
  }
  move({ i, f, t }, eye) {
    const e = ease(t);
    for (const l of this.letters) {
      const a = this.at(l, i, f);
      const b = t ? this.at(l, i + 1, 0) : a;
      const k = (l.it.z - eye[2]) / FOCUS;
      l.it.x = eye[0] + mix(a.x, b.x, e) * k;
      l.it.y = eye[1] + mix(a.y, b.y, e) * k;
      l.it.s = a.s * (b.s / a.s) ** e * k;
      l.it.most = mix(a.most, b.most, e);
      l.it.order = Math.min(l.it.z, eye[2] + FRONT);
    }
  }
}
