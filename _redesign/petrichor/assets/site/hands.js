/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a hand can do on the floor: pour (click or drag), keep the rain off (hold still), turn a stone, start a search, set off the bomb, greet the two.
const HOLD = 0.45; // seconds of holding still before a hand becomes a shelter
const SLOP = 8; // pixels a finger may move and still be holding still

export class Hands {
  // on: { ground(sx, sy), pick(x, y) -> 'dial0' | 'mark' | 'bomb' | 'robot' | 'dog' | null, middle(i), turn(i, by, held), splash(x, y), tap(what, x, y) }
  constructor(el, on) {
    this.on = on;
    this.x = 0;
    this.y = 0;
    this.sx = 0.5;
    this.sy = 0.5;
    this.mode = null;
    this.since = 0;
    el.addEventListener('pointerdown', (e) => this.down(e));
    addEventListener('pointermove', (e) => this.move(e), { passive: true });
    for (const k of ['pointerup', 'pointercancel'])
      addEventListener(k, (e) => this.up(e, k === 'pointercancel'));
  }
  place(e) {
    this.sx = e.clientX / innerWidth;
    this.sy = e.clientY / innerHeight;
    const p = this.on.ground(this.sx, this.sy);
    if (p) [this.x, this.y] = p;
  }
  down(e) {
    if (e.button > 0) return;
    this.place(e);
    this.id = e.pointerId;
    this.from = [e.clientX, e.clientY];
    this.since = 0;
    this.what = this.on.pick(this.x, this.y);
    this.mode = this.what?.startsWith('dial') ? 'turn' : 'press';
    if (this.mode === 'turn') this.on.turn(+this.what[4], 0, true);
  }
  move(e) {
    const was = [this.x, this.y];
    this.place(e);
    if (this.mode === null || e.pointerId !== this.id) return;
    const gone = Math.hypot(e.clientX - this.from[0], e.clientY - this.from[1]);
    if (this.mode === 'turn') {
      const c = this.on.middle(+this.what[4]),
        a = Math.atan2(this.y - c[1], this.x - c[0]) - Math.atan2(was[1] - c[1], was[0] - c[0]);
      this.on.turn(+this.what[4], Math.atan2(Math.sin(a), Math.cos(a)), true);
    } else if (this.mode === 'press' && gone > SLOP) this.mode = 'pour';
  }
  up(e, lost) {
    if (this.mode === null || e.pointerId !== this.id) return;
    const { mode, what } = this;
    this.mode = null;
    if (mode === 'turn') {
      this.on.turn(+what[4], 0, false);
      return;
    }
    if (mode === 'press' && !lost) {
      this.on.tap(what, this.x, this.y);
      if (what !== 'bomb') this.on.splash(this.x, this.y);
    }
  }
  // called every frame; returns what the hand is doing now: 'pour', 'keep' or null
  tick(dt) {
    if (this.mode === 'press' && (this.since += dt) > HOLD) this.mode = 'keep';
    return this.mode === 'pour' || this.mode === 'keep' ? this.mode : null;
  }
}
