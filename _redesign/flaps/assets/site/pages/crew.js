/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The robot and the dog in front of the wall: what they do by themselves, and what they do when somebody presses them.
import { Actor, STRIDE, reach } from './actor.js';

export class Robot {
  constructor(wall) {
    this.wall = wall;
    this.actor = new Actor(wall);
  }
  place(x, y) {
    this.x = x;
    this.y = y;
    this.actor.forget();
    this.pose = '';
    this.hold = 0;
    this.pressed = 0;
    this.t = Math.random() * 3;
  }
  /* seconds: how long he keeps it up before he goes back to his mug */
  show(pose, seconds = 0) {
    this.hold = seconds;
    if (pose === this.pose) return;
    this.pose = pose;
    const { cast } = this.wall;
    this.actor.show([{ figure: cast.botch, i: cast.poses[pose], x: this.x, y: this.y }]);
  }
  leave() {
    this.pose = '';
    this.actor.leave();
  }
  get here() {
    return this.pose !== '';
  }
  live(dt) {
    if (!this.here) return;
    this.t += dt;
    if (this.hold > 0) {
      this.hold -= dt;
      if (this.hold > 0) return;
    }
    const s = this.t % 11;
    if (s > 7 && s < 8.6) this.show('sip');
    else if (s % 3.6 < 0.24) this.show('blink');
    else this.show(s > 4 && s < 6 ? 'look' : 'stand');
  }
  press() {
    this.show(['heart', 'glad', 'wave'][this.pressed++ % 3], 1.7);
    this.wall.sound.play('hello', { gain: 0.7 });
  }
}

export class Dog {
  carried = []; // what he pushes along: [{ figure, i, x, y }], x counted from his nose
  constructor(wall) {
    this.wall = wall;
    this.actor = new Actor(wall);
  }
  /* y: of the ground under his feet */
  place(x, y) {
    this.x = x;
    this.y = y - this.wall.cast.dog[1];
    this.actor.forget();
    this.doing = 'sit';
    this.pose = '';
    this.hold = 0;
    this.stride = 0;
    this.wait = 0;
    this.t = 0;
    this.done = null;
  }
  get here() {
    return this.doing !== 'off';
  }
  off() {
    this.doing = 'off';
    this.actor.leave();
    this.carried = [];
  }
  /* goes there, and sits down or goes out of sight. push: with his nose against what he carries */
  go(to, { from = this.x, ground, push = false, then = 'sit', done } = {}) {
    if (ground) this.y = ground - this.wall.cast.dog[1];
    this.x = from;
    this.to = to;
    this.left = to < from;
    this.then = then;
    this.done = done;
    this.doing = push ? 'push' : 'run';
    this.wait = 0;
  }
  sit(pose, seconds = 0) {
    this.doing = 'sit';
    this.hold = seconds;
    if (pose === this.pose) return;
    this.pose = pose;
    const { cast } = this.wall;
    this.actor.show([{ figure: cast.sitting, i: cast.sits[pose], x: this.x, y: this.y, turned: true }]);
  }
  live(dt) {
    if (this.doing === 'off') return;
    this.t += dt;
    if (this.doing !== 'sit') {
      if ((this.wait -= dt) <= 0) this.#step();
      return;
    }
    if (this.hold > 0) {
      this.hold -= dt;
      if (this.hold > 0) return;
    }
    if (this.pose === 'bark') return this.sit('barked', 0.25);
    const s = this.t % 7;
    if (s > 4 && s < 5.4) this.sit(Math.floor(s * 5) % 2 ? 'wag' : 'sit');
    else this.sit(s % 2.9 < 0.22 ? 'blink' : 'sit');
  }
  #step() {
    const { sound, grid } = this.wall;
    const pushing = this.doing === 'push';
    const by = pushing ? 1 : reach(grid);
    this.wait += STRIDE;
    this.pose = '';
    if (Math.abs(this.to - this.x) <= by) {
      this.x = this.to;
      this.#draw(pushing);
      const { done } = this;
      if (this.then === 'off') this.off();
      else this.sit('sit');
      done?.();
      return;
    }
    this.x += this.left ? -by : by;
    this.#draw(pushing);
    sound.play('paws', { gain: pushing ? 0.2 : 0.3, pan: (this.x / grid.W) * 1.4 - 0.7 });
    this.stride++;
  }
  #draw(pushing) {
    const { cast } = this.wall;
    const moves = pushing ? cast.moves.push : cast.moves.run;
    const him = { figure: cast.going, i: moves[this.stride % 4], x: this.x, y: this.y, turned: this.left };
    this.actor.show([him, ...this.carried.map((c) => ({ ...c, x: this.x + 1 + c.x }))]);
  }
  bark() {
    if (this.doing !== 'sit') return;
    this.pose = '';
    this.sit('bark', 0.3);
    this.wall.sound.play('bark', { gain: 0.8, pan: (this.x / this.wall.grid.W) * 1.4 - 0.7 });
  }
}
