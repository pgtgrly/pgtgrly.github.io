/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The album: which photographs of whom are needed, in what order, and which one to show right now.
   A photograph is ordered as plain words (who, which pose, which side), so the graphics card or a worker can take it. */
import { holding } from './folk.js';
import * as folk from './folk.js';
import * as crowd from './crowd.js';
import * as props from './props.js';
const { PI, round, floor } = Math,
  TAU = PI * 2;
export const build = (j) => {
  const c = (folk[j.fig] || crowd[j.fig] || props[j.fig])(j.pose);
  return j.hold ? holding(c) : c;
};
/* size: how tall in the world. walk: pictures in a step. sides: how many sides are photographed; the rest are mirrored */
export const KIND = {
  fork: {
    size: 0.74,
    walk: 4,
    sides: 5,
    shot: { w: 124, h: 116, oy: 106 },
    act: { gape: 1, reach: 1 },
    hurt: { hurt: 1, gape: 0.3 },
    hp: 2,
    r: 20,
    v: 74,
    tall: 74,
  },
  zombie: {
    size: 0.82,
    walk: 4,
    sides: 5,
    shot: { w: 112, h: 112, oy: 104 },
    act: { gape: 1, reach: 1 },
    hurt: { hurt: 1 },
    hp: 2,
    r: 18,
    v: 34,
    tall: 72,
  },
  watchdog: {
    size: 0.94,
    walk: 4,
    sides: 5,
    shot: { w: 168, h: 112, oy: 100 },
    act: { gape: 1, crouch: 0.7, hand: 1 },
    hurt: { hurt: 1, hand: 0.5 },
    hp: 4,
    r: 34,
    v: 96,
    tall: 76,
  },
  leak: {
    size: 0.8,
    walk: 3,
    sides: 1,
    shot: { w: 120, h: 96, oy: 84 },
    act: { gape: 1, big: 1.1 },
    hurt: { gape: 0.1, big: 0.8 },
    hp: 3,
    r: 26,
    v: 26,
    tall: 62,
  },
  racer0: {
    fig: 'racer',
    pose: { n: 0 },
    size: 0.82,
    walk: 4,
    sides: 5,
    shot: { w: 104, h: 104, oy: 96 },
    act: { trip: 1 },
    hurt: { trip: 1 },
    hp: 1,
    r: 16,
    v: 190,
    tall: 62,
  },
  racer1: {
    fig: 'racer',
    pose: { n: 1 },
    size: 0.82,
    walk: 4,
    sides: 5,
    shot: { w: 104, h: 104, oy: 96 },
    act: { trip: 1 },
    hurt: { trip: 1 },
    hp: 1,
    r: 16,
    v: 186,
    tall: 62,
  },
  orphan: {
    size: 0.72,
    walk: 2,
    sides: 5,
    shot: { w: 72, h: 72, oy: 64 },
    act: { sad: 0 },
    hurt: { sad: 1 },
    hp: 1,
    r: 12,
    v: 60,
    tall: 36,
    gentle: true,
  },
  boss: {
    size: 1.06,
    walk: 4,
    sides: 3,
    shot: { w: 200, h: 160, oy: 146 },
    act: { gape: 1, clap: 1 },
    hurt: { gape: 1, crack: 1, fuse: 0.5 },
    hp: 1e9,
    r: 60,
    v: 40,
    tall: 120,
  },
  fetch: {
    size: 0.8,
    walk: 4,
    sides: 8,
    shot: { w: 104, h: 88, oy: 78 },
    act: { sit: 1, happy: 1, wag: 1 },
    hurt: { sit: 1, wag: 0, look: 0.5 },
    r: 14,
    v: 260,
    tall: 40,
    friend: true,
  },
  // these stay put
  mic: { size: 0.8, walk: 1, sides: 1, shot: { w: 80, h: 104, oy: 98 }, prop: true },
  glass: { size: 1.15, walk: 1, sides: 1, shot: { w: 84, h: 206, oy: 200, up: 0 }, prop: true },
  table: { size: 0.95, walk: 1, sides: 1, shot: { w: 96, h: 76, oy: 66, up: 0.22 }, prop: true },
  resting: {
    size: 0.82,
    walk: 1,
    sides: 1,
    shot: { w: 96, h: 112, oy: 104 },
    act: { mood: 'glad' },
    hurt: { mood: 'blink' },
    prop: true,
  },
  init: {
    size: 1.1,
    walk: 1,
    sides: 1,
    shot: { w: 120, h: 128, oy: 118 },
    act: { blink: 1 },
    hurt: { look: 1 },
    prop: true,
  },
};
export class Cast {
  constructor(order) {
    this.got = new Map();
    this.order = order;
    this.asked = new Set();
    this.count = 0;
    this.slim = false;
  }
  want(name, fig, pose, shot, rank, hold = false) {
    if (this.asked.has(name)) return;
    this.asked.add(name);
    this.order({ name, fig, pose, shot, rank, hold });
  }
  // A resized heading needs a fresh set of portraits. Keep one size,
  // and discard any earlier batch still crossing from the press.
  title(tag) {
    if (this.heading === tag) return;
    if (this.heading) {
      for (const name of this.asked) {
        if (!name.startsWith(this.heading)) continue;
        this.asked.delete(name);
        if (this.got.delete(name)) this.count--;
      }
    }
    this.heading = tag;
  }
  put(name, img) {
    if (!this.asked.has(name)) return;
    if (!this.got.has(name)) this.count++;
    this.got.set(name, img);
  }
  one(name) {
    return this.got.get(name) || null;
  }
  /* everything a kind can do. first: the picture from the front, wanted before all others */
  kind(k, rank) {
    const K = KIND[k],
      fig = K.fig || k,
      base = K.pose || {},
      w = this.slim ? Math.min(2, K.walk) : K.walk;
    this.want(`${k}/0/0`, fig, { ...base, step: 0 }, { ...K.shot, yaw: 0 }, rank);
    for (let i = 0; i < w; i++)
      for (let s = 0; s < (K.sides === 8 ? 8 : K.sides); s++)
        if (!this.slim || s % 2 === 0)
          this.want(
            `${k}/${i}/${s}`,
            fig,
            { ...base, step: i / w },
            { ...K.shot, yaw: (s * PI) / 4 },
            rank + 20 + (s === 0 ? 0 : 10 + s) + i * 0.1,
          );
    if (K.act) this.want(`${k}/act`, fig, { ...base, ...K.act }, { ...K.shot, yaw: 0 }, rank + 24);
    if (K.hurt) this.want(`${k}/hurt`, fig, { ...base, ...K.hurt }, { ...K.shot, yaw: 0 }, rank + 26);
  }
  /* the best picture there is of someone turned `a` away from us, `phase` through a step */
  pick(k, phase, a, pose = '') {
    const K = KIND[k];
    if (pose) {
      const p = this.got.get(`${k}/${pose}`);
      if (p) return { img: p, flip: false };
    }
    const w = this.slim ? Math.min(2, K.walk) : K.walk;
    let s = ((round(a / (PI / 4)) % 8) + 8) % 8,
      flip = false;
    if (K.sides === 1) s = 0;
    else if (K.sides === 3) {
      if (s > 4) {
        s = 8 - s;
        flip = true;
      }
      s = Math.min(2, s);
    } else if (K.sides === 5 && s > 4) {
      s = 8 - s;
      flip = true;
      phase += 0.5;
    }
    if (this.slim && s % 2) s--;
    const i = floor((((phase % 1) + 1) % 1) * w),
      g = this.got;
    let q = g.get(`${k}/${i}/${s}`) || g.get(`${k}/0/${s}`);
    if (!q) {
      s = 0;
      q = g.get(`${k}/${i}/0`) || g.get(`${k}/0/0`);
    }
    return q ? { img: q, flip } : null;
  }
}
export { TAU };
