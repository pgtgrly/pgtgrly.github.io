/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tap sends the pair to the light. The beam lingers long enough to wake the moss.
import { FOCUS } from './place.js';

const QUIET = 2.5;
const HEAD = 3; // how fast the head follows
const REACH = { fetch: 0.8, botch: 0.8, bomb: 0.85, shop: 1.3 }; // how near a click has to be, in units
const clamp = (v, a = -1, b = 1) => Math.max(a, Math.min(b, v));

export class Hands {
  constructor(view, world) {
    Object.assign(this, { world, x: 0, y: 0, head: [0, 0], seen: -99 });
    view.addEventListener('click', (e) => {
      if (!e.target.closest('a, button, .sign')) this.tap(e.clientX, e.clientY);
    });
  }
  // where the head is, both ways from -1 to 1
  gaze(dt) {
    const { world } = this;
    const want =
      world.time - this.seen > QUIET
        ? [0, 0]
        : [clamp((this.x / world.wide) * 2 - 1), clamp(1 - (this.y / world.high) * 2)];
    this.head = this.head.map((v, i) => v + (want[i] - v) * (1 - Math.exp(-dt * HEAD)));
    return this.head;
  }
  // from the page to the depth in focus
  spot(px, py) {
    const { wide, high, unit, eye, lean } = this.world;
    return [(px - wide / 2) / unit - lean[0] + eye[0], (high / 2 - py) / unit - lean[1] + eye[1]];
  }
  // a tap is a light for the moss
  light() {
    const { world } = this;
    if (world.time - this.seen > QUIET || !world.eye) return [];
    const [x, y] = this.spot(this.x, this.y);
    return [{ x, y, far: 0.8 }];
  }
  tap(px, py) {
    const { world } = this;
    this.x = px;
    this.y = py;
    this.seen = world.time;
    const [x, y] = this.spot(px, py);
    const { walkers } = world.town;
    const { botch, fetch } = walkers;
    const near = (it, up, r) => Math.hypot(x - it.x, y - it.y - up) < r;
    // things that hang at another depth: compare them where they are seen
    const seen = (p) => {
      const k = FOCUS / (p.z - world.eye[2]);
      return Math.hypot(
        (p.x - world.eye[0]) * k + world.eye[0] - x,
        (p.y - world.eye[1]) * k + world.eye[1] - y,
      );
    };
    const { bomb } = world.bang.place;
    if (Math.abs(bomb.z - world.eye[2] - FOCUS) < 3 && seen(bomb) < REACH.bomb) return world.explode();
    if (near(fetch.it, 0.5, REACH.fetch)) {
      fetch.do('dig', world.time, 1.6);
      return world.sound('dig', x);
    }
    if (near(botch.it, 0.7, REACH.botch)) {
      botch.do('lift', world.time, 1.6);
      return world.sound('lamp', x);
    }
    if (world.shops && world.at === world.shops.n) {
      let at = -1,
        near = Infinity;
      world.shops.windows.forEach((pane, i) => {
        if (pane.z >= near || seen(pane) > (REACH.shop * pane.k * FOCUS) / (pane.z - world.eye[2])) return;
        near = pane.z;
        at = i;
      });
      if (at >= 0) return at === world.apps.at ? world.apps.next() : world.apps.go(at);
    }
    walkers.send(x);
    return null;
  }
}
