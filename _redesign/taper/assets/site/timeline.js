/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How far one has scrolled, turned into where one is. A stop lasts a while (longer when there is a list to go along), then comes the way to the next.
import { clamp } from './page.js';

const STAY = 0.45; // screens of scrolling at a stop
const GO = { wide: 1.8, tall: 1.4 }; // and from one to the next: on a phone the wax has further to fall, and a thumb should not have to work for it
const HOME = 2.6; // the last way is the longest: all the way back up
const ALONG = 0.13; // screens for every unit that the eye goes along a list
const SHARE = 0.25; // the share of a whole number of `u` that is spent at the stop

export class Timeline {
  constructor(places) {
    this.parts = [];
    let y = 0;
    places.forEach((p, i) => {
      const last = i === places.length - 1;
      const stay = (last ? 0.15 : STAY) + Math.hypot(...p.fall) * ALONG;
      const go = last ? 0 : i === places.length - 2 ? HOME : GO[p.kind];
      this.parts.push({ i, from: y, stay, go });
      y += stay + go;
    });
    this.long = y;
  }
  // { i: the stop, f: how much of it is over, t: how much of the way to the next }
  at(y) {
    const p = this.parts.findLast((q) => y >= q.from) ?? this.parts[0];
    const f = clamp((y - p.from) / p.stay);
    const t = p.go ? clamp((y - p.from - p.stay) / p.go) : 0;
    return { i: p.i, f, t, u: p.i + (p.go ? f * SHARE + t * (1 - SHARE) : 0) };
  }
  // from places counted with a fraction, as in the address ?u=2.5, to screens
  scroll(u) {
    const p = this.parts[clamp(Math.floor(u), 0, this.parts.length - 1)];
    const r = clamp(u - p.i);
    return r < SHARE ? p.from + (p.stay * r) / SHARE : p.from + p.stay + ((r - SHARE) / (1 - SHARE)) * p.go;
  }
  // where something can be read best that lies so far along a stop, 0 to 1
  stop(i, share = 0) {
    const p = this.parts[i];
    return p.from + p.stay * clamp(share, 0.06, 0.94);
  }
}
