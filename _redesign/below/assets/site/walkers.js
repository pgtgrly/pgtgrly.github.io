/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch: where they are on their way, and which of their drawings shows. They are drawn on twos, twelve pictures a second, like any hand-made film.
import { thing } from './place.js';
import { APART } from './way.js';

const STEPS = 6; // drawings of one walk
const STRIDE = { botch: 0.62, fetch: 0.7 }; // units one walk takes
export const SIZE = { botch: 0.98, fetch: 0.94 };
const PACE = 2.3; // units a second when they are sent somewhere
const TWOS = 1 / 12;
const LAMP = [0.62, 0.95]; // from Botch's feet to his lamp
const { PI } = Math;

const walk = (who) =>
  Array.from({ length: STEPS }, (_, i) => [who, { step: +((i / STEPS) * 2 * PI).toFixed(3) }]);
const DRAWN = {
  botch: {
    walk: walk('botch'),
    stand: ['botch', {}],
    blink: ['botch', { blink: 1 }],
    up: ['botch', { look: -1, lift: 0.22 }],
    lift: ['botch', { lift: 0.34, look: -0.6 }],
    pull: ['botch', { reach: 1, look: -0.8 }],
    tug: ['botch', { reach: 0.55 }],
    duck: ['botch', { duck: 1, blink: 1 }],
    jump: ['botch', { step: 1.2, lift: 0.12 }],
  },
  fetch: {
    walk: walk('fetch'),
    stand: ['fetch', {}],
    blink: ['fetch', { blink: 1 }],
    wag: ['fetch', { tail: 2.4 }],
    up: ['fetch', { look: 1.6 }],
    sit: ['fetch', { sit: 1 }],
    sitWag: ['fetch', { sit: 1, tail: 2.2, blink: 1 }],
    dig: ['fetch', { dig: 1 }],
    dug: ['fetch', { dig: -1 }],
    duck: ['fetch', { duck: 1, blink: 1 }],
    jump: ['fetch', { step: 1.3 }],
  },
};
// every drawing there is, for the painter
export const drawings = () => {
  const all = Object.values(DRAWN).flatMap((one) =>
    Object.values(one)
      .flatMap((d) => (Array.isArray(d[0]) ? d : [d]))
      .map(thing),
  );
  return { all, still: ['botch', 'fetch'].flatMap((name) => new Actor(name).still()).map(thing) };
};

export class Actor {
  constructor(name) {
    Object.assign(this, {
      name,
      face: 1,
      far: 0,
      act: null,
      until: 0,
      idle: 0,
      z: 0,
      it: {
        kind: 7,
        s: SIZE[name],
        flip: false,
        turn: 0,
        sway: 0,
        dark: 0,
        foot: null,
        head: null,
        most: 1,
        shine: 1,
      },
    });
  }
  // `v`: units of the way a second
  move(place, v, dt, time) {
    const { it } = this;
    Object.assign(it, {
      x: place.x,
      y: place.y,
      z: place.z - 0.03,
      order: place.z - 0.03 - (place.over ?? 0),
    });
    this.at = place;
    const way = place.lead * Math.sign(v);
    if (Math.abs(v) > 0.12 && way) this.face = way;
    if (place.how === 'ride') this.face = Math.sign(place.part.to[0] - place.part.from[0]) || 1;
    this.far += v * dt;
    this.idle = Math.abs(v) > 0.12 ? 0 : this.idle + dt;
    it.flip = this.face < 0;
    it.turn = -place.slope * 0.55;
    const tick = Math.floor(time / TWOS) * TWOS;
    it.thing = thing(this.pose(v, tick));
  }
  pose(v, time) {
    const d = DRAWN[this.name];
    if (this.act && time < this.until) {
      const flip = Math.floor(time * 7) % 2;
      if (this.act === 'dig') return flip ? d.dig : d.dug;
      if (this.act === 'pull') return flip ? d.pull : d.tug;
      if (this.act === 'cheer')
        return this.name === 'fetch' ? (flip ? d.sitWag : d.sit) : flip ? d.lift : d.stand;
      return d[this.act];
    }
    this.act = null;
    if (this.at.air) return d.jump;
    if (Math.abs(v) > 0.12 && (this.at.how === 'walk' || this.at.how === 'climb' || this.at.how === 'hop'))
      return d.walk[((Math.floor((this.far / STRIDE[this.name]) * STEPS) % STEPS) + STEPS) % STEPS];
    // nothing to do: he looks round now and then, and Fetch sits down
    const own = time + (this.name === 'fetch' ? 1.7 : 0);
    if (own % 3.7 < 0.13) return d.blink;
    if (this.name === 'fetch')
      return this.idle > 5 && own % 23 > 9
        ? own % 3 < 0.5
          ? d.sitWag
          : d.sit
        : own % 2.6 < 0.9 && Math.floor(own * 6) % 2
          ? d.wag
          : d.stand;
    return own % 11 > 8.6 ? d.up : d.stand;
  }
  // for somebody who only stands about: at the head of the blog. `busy`: Fetch digs
  pause(at, time, calmly, busy) {
    const now = calmly ? 1 : Math.floor(time / TWOS) * TWOS;
    if (busy && this.name === 'fetch') this.do('dig', now, 1);
    this.idle = 9;
    this.at = { how: 'walk' };
    Object.assign(this.it, at, { z: at.z - 0.03 });
    this.it.thing = thing(this.pose(0, now));
  }
  // and the drawings it takes
  still() {
    const { walk: _, jump: _j, ...rest } = DRAWN[this.name];
    return Object.values(rest);
  }
  do(act, time, long = 1.4) {
    Object.assign(this, { act, until: time + long, idle: 0 });
  }
}

export class Walkers {
  constructor(way) {
    this.way = way;
    this.botch = new Actor('botch');
    this.fetch = new Actor('fetch');
    this.roam = 0; // how far the visitor has sent them from where they would stand
    this.goal = 0;
    this.s = null;
    this.on = null;
    this.wind = 0; // which way and how fast they stir the grass
  }
  // `spot`: from timeline.at
  update({ i, f, t }, dt, time, still) {
    const { way } = this;
    const stop = way.stops[i];
    let s = stop.top + (stop.foot - stop.top) * f;
    if (t) s = way.between(i, t);
    this.goal = Math.max(stop.least, Math.min(stop.most, this.goal)) * (t > 0.02 ? 0 : 1);
    const left = this.goal - this.roam;
    this.roam += Math.sign(left) * Math.min(Math.abs(left), Math.max(PACE, Math.abs(left) * 2) * dt);
    s += this.roam;
    const v = this.s === null || still || !dt ? 0 : (s - this.s) / dt;
    this.s = s;
    this.wind += (Math.max(-1, Math.min(1, v * 0.5)) - this.wind) * Math.min(1, dt * 5);
    const [a, b] = [way.spot(s, s, 0), way.spot(s + APART, s, 1)];
    this.botch.move(a, v, dt, still ? 1 : time);
    this.fetch.move(b, v, dt, still ? 1 : time);
    // the step he has just put his foot on
    const note = a.part.note !== undefined && s > (a.part.at + a.part.end) / 2 ? a.part.note : null;
    this.note = note !== this.on && note !== null ? note : null;
    this.on = note ?? this.on;
    if (a.part.note === undefined) this.on = null;
  }
  // send them to `x`, where the floor goes that far
  send(x) {
    this.goal = this.roam + (x - this.botch.it.x);
  }
  get lamp() {
    const { it, face, act } = this.botch;
    const up = it.thing === thing(DRAWN.botch.lift) ? 0.34 : act === 'duck' ? -0.35 : 0;
    return { x: it.x + LAMP[0] * face, y: it.y + LAMP[1] + up, z: it.z };
  }
}
