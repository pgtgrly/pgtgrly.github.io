/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// From one of the studio's apps to the next. The disc is spun until it is a blur; when it slows down again something else is standing on it.
// Meanwhile the board above it turns over, and the words go round the table's edge the same way.
import { apps } from './apps.js';
import { calm } from './page.js';
import { round } from './edge.js';
import { AppSign } from './signs.js';
import { plaster } from './plaster.js';

const FAST = 3.4, // steps a flash while it blurs
  SWAP = 0.5, // seconds until nobody could say what is on it
  HASTE = 7, // how quickly it speeds up, and how quickly it settles
  SETTLE = 3;

export class Change {
  constructor(disc, edge, { fresh, sound }) {
    const { def } = disc;
    this.disc = disc;
    this.t = -1;
    this.made = new Set();
    this.sign = new AppSign(plaster, def.foot);
    disc.group.add(this.sign.group);
    this.#wear(apps.app);
    this.sign.show(apps.app);
    apps.words = round(edge, { calm });
    apps.on(({ app, d }) => {
      sound.play('spin', { gain: 0.6 });
      disc.hold = null;
      if (calm) {
        this.#wear(app);
        this.sign.turn(app, d, true);
      } else (Object.assign(this, { t: 0, d, app }), this.sign.turn(app, d));
      fresh();
    });
  }
  // the speed the disc is asked for while this goes on, or nothing
  get want() {
    return this.t >= 0 && this.t < SWAP ? this.d * FAST : null;
  }
  get blurred() {
    return this.t >= 0;
  }
  #wear(app) {
    const { disc } = this,
      show = disc.def.wears(app);
    if (show !== 'word' && !this.made.has(show)) {
      this.made.add(show);
      disc.def.coins(app, (f, m, name) => disc.hang(f, m, name));
      disc.grown = -1; // the new ones have to be stood up too
    }
    disc.wear(show);
    disc.say(app?.name ?? '');
  }
  tick(dt) {
    const moved = this.sign.tick(dt);
    if (this.t < 0) return moved;
    const before = this.t;
    this.t += dt;
    this.disc.haste = this.t < SWAP ? HASTE : SETTLE;
    if (before < SWAP && this.t >= SWAP) this.#wear(this.app);
    if (this.t > SWAP * 1.7) this.t = -1;
    return true;
  }
}
