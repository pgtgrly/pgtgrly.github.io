/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way the two of them go, from the rim to the water, as one long line: walking, hopping from step to step, climbing, and riding whatever goes their way.
// A point on it is a number of steps; what it costs in steps to get across something says how long it takes.
import { DEEP, pushes } from './places/shaft.js';

const RIDES = ['ride', 'lift'];
export const APART = 1.02; // how far Fetch is ahead
const EDGE = 0.8; // so far from the end of a floor the visitor can send them, if it has no `edge` of its own
const LEAD = 1.9; // how far the two of them are in front of the depth in focus, half way between two stops
const EVEN = 0.2; // how much of their pace is steady; the rest keeps step with the eye
const FLOOR = 0.34; // whoever walks is in front of the floor, even if it is a little nearer than they are; in a leap, until half way
const FIRST = 1.9; // Fetch goes down the steps first, and still shows in front of the one Botch stands on
const GRID = 120; // moments between two stops that are worked out beforehand

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

export class Way {
  // `start`: where they stand at first, `legs`: for each stop { down: lift or null, nodes: the way to the next }
  constructor(start, legs) {
    this.parts = [];
    this.stops = [];
    let at = 0;
    let from = start;
    const add = (how, to, more = {}) => {
      const d = [0, 1, 2].map((k) => to[k] - from[k]);
      const cost = more.cost ?? Math.max(how === 'hop' ? 0.75 : 0.05, Math.hypot(d[0], d[1], d[2] * 0.45));
      this.parts.push({ how, from, to, at, end: at + cost, ...more, cost });
      at += cost;
      from = to;
    };
    legs.forEach(({ down, nodes }) => {
      const stop = { top: at, foot: at };
      if (down) {
        add('lift', [from[0], from[1] - down.fall, from[2]], { cost: 4 + down.fall, car: down });
        stop.foot = at - APART;
        from = [from[0] + APART, from[1], from[2]]; // where Fetch stands, and gets off first
      }
      this.stops.push(stop);
      for (const [how, to, more] of nodes) add(how, to, more);
    });
    // a little more floor at the end, for Fetch
    add('walk', [from[0] + 3, from[1], from[2]]);
    for (const s of this.stops) Object.assign(s, this.floor(s));
    this.legs = this.stops.slice(0, -1).map((_, i) => this.pace(i));
  }
  // how far one can walk to and fro at a stop without leaving its floor
  floor({ top, foot }) {
    if (top !== foot) return { least: 0, most: 0 };
    let [a, b, edge] = [top, foot, EDGE];
    for (const p of [...this.parts].reverse()) if (Math.abs(p.end - a) < 0.01 && p.how === 'walk') a = p.at;
    for (const p of this.parts)
      if (Math.abs(p.at - b) < 0.01 && p.how === 'walk') [b, edge] = [p.end, p.edge ?? EDGE];
    return { least: a - top, most: Math.max(0, b - foot - APART - edge) };
  }
  // where they are at each moment between stop `i` and the next: as far in as the eye, and a little further
  pace(i) {
    const [a, b] = [this.stops[i].foot, this.stops[i + 1].top];
    const z0 = this.spot(a, a, 0).z;
    const out = [];
    let [s, far] = [a, 0];
    const step = (b - a) / 900;
    for (let k = 0; k <= GRID; k++) {
      const t = k / GRID;
      const want = DEEP * pushes(t) + LEAD * Math.sin(t * Math.PI);
      while (s < b) {
        far = Math.max(far, (this.spot(s, s, 0).z - z0) * (1 - EVEN));
        if (far + (EVEN * DEEP * (s - a)) / (b - a) >= want) break;
        s += step;
      }
      out.push(Math.min(s, b));
    }
    out[GRID] = b;
    return out;
  }
  // `t` of the way from stop `i` to the next, as steps
  between(i, t) {
    const list = this.legs[i];
    const k = Math.min(GRID - 1, Math.floor(t * GRID));
    return mix(list[k], list[k + 1], t * GRID - k);
  }
  part(s) {
    return this.parts.find((p) => s < p.end) ?? this.parts.at(-1);
  }
  // how much nearer than they are something may be and still be behind them
  over(p, t, seat) {
    if (p.how === 'walk') return FLOOR;
    if (p.how !== 'hop') return 0;
    if (seat) return FIRST;
    return t < 0.5 ? (p.to[2] - p.from[2]) * t + FLOOR : 0;
  }
  // how far a car has got when Botch is at `s`: it waits for Fetch at one end and for Botch at the other
  ridden(p, s) {
    return clamp((s - p.at) / (p.cost - APART));
  }
  // where somebody at `s` is. `botch`: where Botch is, `seat`: which of the two
  spot(s, botch, seat) {
    const p = this.part(s);
    const t = clamp((s - p.at) / p.cost);
    const [a, b] = [p.from, p.to];
    if (RIDES.includes(p.how)) {
      const f = this.ridden(p, botch);
      if (p.how === 'lift')
        return {
          x: a[0] + (seat ? Math.min(APART, s - p.at) : Math.max(0, s - p.end + APART)),
          y: mix(a[1], b[1], f),
          z: a[2],
          how: 'lift',
          part: p,
          slope: 0,
          lead: 0,
        };
      const [x, y, z] = p.car.line(f);
      const side = p.car.seats[seat];
      // getting to one's seat, and up from it again
      const settled = smooth(clamp((s - p.at) / 0.6)) * smooth(clamp((p.end - s) / 0.6));
      const edge = t < 0.5 ? a : b;
      return {
        x: mix(edge[0], x + side, settled),
        y: mix(edge[1], y + (p.car.floor ?? 0), settled),
        z: mix(edge[2], z - (p.car.ahead ?? 0), settled),
        how: 'ride',
        part: p,
        slope: 0,
        lead: 0,
      };
    }
    const hop = p.how === 'hop' ? Math.sin(t * Math.PI) * 0.3 : 0;
    const slope =
      p.how === 'climb' ? Math.atan2(b[1] - a[1], Math.abs(b[0] - a[0])) * Math.sign(b[0] - a[0] || 1) : 0;
    return {
      x: mix(a[0], b[0], t),
      y: mix(a[1], b[1], t) + hop,
      z: mix(a[2], b[2], t),
      over: this.over(p, t, seat),
      how: p.how,
      part: p,
      slope,
      lead: Math.sign(b[0] - a[0]),
      air: hop > 0.06,
    };
  }
}
