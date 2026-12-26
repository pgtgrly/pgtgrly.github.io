/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A figure made of parts that hang on each other. A pose is a list of angles for some of them; the figure moves from one to the next by itself.
import { place, times } from '../gpu.js';
import { Thing } from '../things.js';

export class Puppet {
  constructor() {
    this.parts = [];
    this.by = {};
    this.root = place([0, 0, 0]);
    this.lift = 0;
    this.wink = 2;
  }
  // draw(pen) makes the part around its own joint; home: where that joint is on its parent
  add(name, parent, home, draw) {
    const part = {
      name,
      parent: parent ? this.by[parent] : null,
      home,
      thing: draw ? new Thing(draw) : null,
      turn: [0, 0, 0],
      shift: [0, 0, 0],
      shown: true,
      world: null,
    };
    this.parts.push(part);
    this.by[name] = part;
    return this;
  }
  put(x, y, z, turn, size = 1) {
    this.root = place([x, y, z], [0, turn, 0], size);
    this.at = [x, y, z];
    this.turned = turn;
  }
  /* want: { part: [x, y, z] in radians, lift, eyes }. quick: how fast it gets there */
  move(dt, want, quick = 9) {
    const k = dt === Infinity ? 1 : 1 - Math.exp(-dt * quick);
    for (const p of this.parts) {
      const to = want[p.name] ?? [0, 0, 0];
      for (let i = 0; i < 3; i++) p.turn[i] += ((to[i] ?? 0) - p.turn[i]) * k;
    }
    this.lift += ((want.lift ?? 0) - this.lift) * k;
    this.by.body.shift[1] = this.lift;
    // the eyes: one pair of several, with a blink now and then
    this.wink -= dt === Infinity ? 0 : dt;
    if (this.wink < -0.12) this.wink = 2 + ((this.wink * -991) % 3);
    const eyes = want.eyes ?? 'open';
    const show = eyes === 'open' && this.wink < 0 ? 'shut' : eyes;
    for (const e of ['open', 'happy', 'shut', 'wide']) {
      this.by[e].shown = e === show;
      this.by[e].shift = [...(want.gaze ?? [0, 0]), 0];
    }
    for (const name of ['tongue', 'stone']) if (this.by[name]) this.by[name].shown = !!want[name];
    for (const p of this.parts) {
      const m = place(
        p.home.map((v, i) => v + p.shift[i]),
        p.turn,
      );
      p.world = times(p.parent ? p.parent.world : this.root, m);
      if (p.thing) p.thing.model = p.world;
    }
  }
  get things() {
    return this.parts.filter((p) => p.shown && p.thing && (!p.parent || p.parent.shown)).map((p) => p.thing);
  }
}
