/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How far one has scrolled, turned into where one is. A stop lasts a while (longer when there is a list to go along), then comes the way to the next.
import { clamp } from './page.js';

const STAY = 0.9; // screens of scrolling at each table
const GO = 1.3; // the way that the wax falls to the next one
const HOME = 2; // the last way is the longest: all the way back up
const LEFT = 0.25; // so much of a way, and one has left the table
const ALONG = 0.13; // screens for every unit that the eye goes along a list
const SHARE = 0.25; // the share of a whole number of `u` that is spent at the stop

export class Timeline {
  constructor(places) {
    this.parts = [];
    let y = 0;
    places.forEach((p, i) => {
      const last = i === places.length - 1;
      const stay = (last ? 0.15 : STAY) + Math.hypot(...p.fall) * ALONG + (p.extra ?? 0) / p.world.h;
      const go = last ? 0 : i === places.length - 2 ? HOME : GO;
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
  // Let the camera finish a flight if the reader stops on the way: onward, unless
  // they have only just left (back: they were scrolling up). Leave the scroll
  // position alone: the next small nudge can go back the way it came.
  rest(y, back = false) {
    const { i, t } = this.at(y);
    if (!t) return y;
    const p = this.parts[i];
    return t < (back ? 1 - LEFT : LEFT) ? p.from + p.stay : this.parts[i + 1].from;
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
