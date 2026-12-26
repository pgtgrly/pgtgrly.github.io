/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Plays the game by looking at it. Every level brings a list of goals; each says which keys to press until it is reached.
const PATIENCE = 14; // seconds for one goal; more than that and something is wrong

export class Bot {
  /** goals: [{ say, lead, want: (world, seconds) => keys, second, until: (world, seconds) => reached, mark }]. `lead` is who should be led; `second` gives keys for the other one. */
  constructor(world, goals) {
    this.world = world;
    this.goals = goals;
    this.i = 0;
    this.t = 0;
    this.time = 0;
    this.held = this.held2 = false; // the jump key was down a moment ago
    this.second = null;
    this.marks = {};
    this.stuck = null;
  }

  next(dt) {
    const g = this.goals[this.i];
    if (!g || this.stuck) return null;
    if (this.t > 0 && g.until(this.world, this.t)) {
      if (g.mark) this.marks[g.mark] = this.time;
      this.i++;
      this.t = 0;
      return this.next(dt);
    }
    const swap = this.t === 0 && g.lead && g.lead !== this.world.pair.steers;
    this.t += dt;
    this.time += dt;
    if (this.t > PATIENCE) this.stuck = g.say;
    const k = g.want?.(this.world, this.t) ?? {};
    const want = this.#keys(k, 'held');
    want.swap = swap;
    this.second = g.second ? this.#keys(g.second(this.world, this.t), 'held2') : null;
    return want;
  }

  /** Back to the beginning of goal `i`, which was at `time`. */
  back(i, time) {
    Object.assign(this, { i, time, t: 0, held: false, held2: false, stuck: null });
    Object.assign(this.world, { run: 0, over: 0, home: 0 }); // what goals remember by themselves
    for (const [name, at] of Object.entries(this.marks)) if (at > time) delete this.marks[name];
  }

  #keys(k, held) {
    const want = { move: 0, jump: false, pull: false, down: false, ...k, press: !!k.jump && !this[held] };
    this[held] = !!k.jump;
    return want;
  }
}
