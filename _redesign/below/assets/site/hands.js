/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the visitor does with a pointer, a finger or the arrow keys: the head leans, moss wakes, Fetch digs, the two of them come along.
import { FOCUS } from './place.js';

const QUIET = 2.5; // seconds until a pointer that doesn't move stops being a light
const HEAD = 3; // how fast the head follows
const REACH = { fetch: 0.8, botch: 0.8, bomb: 0.85, shop: 1.3 }; // how near a click has to be, in units
const STRIDE = 1.1; // how far one press of a key sends them

const clamp = (v, a = -1, b = 1) => Math.max(a, Math.min(b, v));

export class Hands {
  constructor(view, world) {
    Object.assign(this, { world, x: 0, y: 0, head: [0, 0], tilt: null, seen: -99, keys: new Set() });
    addEventListener(
      'pointermove',
      (e) => {
        [this.x, this.y] = [e.clientX, e.clientY];
        this.seen = world.time;
        if (e.pointerType !== 'touch') this.tilt = null;
      },
      { passive: true },
    );
    view.addEventListener('click', (e) => {
      if (!e.target.closest('a, button, .sign')) this.tap(e.clientX, e.clientY);
    });
    addEventListener('deviceorientation', (e) => {
      if (e.gamma !== null) this.tilt = [clamp(e.gamma / 28), clamp((e.beta - 45) / 40)];
    });
    addEventListener('keydown', (e) => {
      const way = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!way || e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('.apps')) return;
      this.keys.add(way);
      e.preventDefault();
    });
    addEventListener('keyup', (e) => this.keys.delete({ ArrowLeft: -1, ArrowRight: 1 }[e.key]));
    addEventListener('blur', () => this.keys.clear());
  }
  // where the head is, both ways from -1 to 1
  gaze(dt) {
    const { world } = this;
    const want =
      this.tilt ??
      (this.seen < 0 ? [0, 0] : [clamp((this.x / world.wide) * 2 - 1), clamp(1 - (this.y / world.high) * 2)]);
    this.head = this.head.map((v, i) => v + (want[i] - v) * (1 - Math.exp(-dt * HEAD)));
    return this.head;
  }
  // from the page to the depth in focus
  spot(px, py) {
    const { wide, high, unit, eye, lean } = this.world;
    return [(px - wide / 2) / unit - lean[0] + eye[0], (high / 2 - py) / unit - lean[1] + eye[1]];
  }
  // a pointer is a light for the moss
  light() {
    const { world } = this;
    if (world.time - this.seen > QUIET || !world.eye) return [];
    const [x, y] = this.spot(this.x, this.y);
    return [{ x, y, far: 0.8 }];
  }
  walk(dt, walkers) {
    for (const way of this.keys) walkers.goal = walkers.roam + way * STRIDE;
  }
  tap(px, py) {
    const { world } = this;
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
    const shop =
      world.shops && world.at === world.shops.n
        ? world.shops.windows.findIndex((w) => seen(w) < (REACH.shop * w.k * FOCUS) / (w.z - world.eye[2]))
        : -1;
    if (shop >= 0) return world.apps.go(shop);
    walkers.send(x);
    return null;
  }
}
