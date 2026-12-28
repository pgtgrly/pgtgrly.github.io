/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bomb over the studio: a fuse that can be lit, and what happens to four hundred things on threads when it has burnt down.
import { BOMB } from './picture.js';
import { STUDIO, point, pose } from './places.js';
import { after, before } from './speller.js';

const REACH = 0.7, // seconds before the match gets there
  BURN = 1.5;
const both = after.length > before.length; // does the bang bring more letters

export class Fuse {
  constructor(w, swarm, boards, crew) {
    Object.assign(this, { w, swarm, boards, crew });
    this.shake = 0;
    this.said = document.querySelector('.after');
  }
  at([x, y], far) {
    return point(pose(this.w.layout, STUDIO, STUDIO, 0), x, y, far);
  }
  say(text) {
    if (!this.said) return;
    this.said.textContent = text;
    this.w.repaint();
  }
  told() {
    const { w } = this;
    return !both || w.other ? 'Bang.' : `Bang. ${w.five ? after : before}.`;
  }
  light() {
    const { w } = this;
    if (w.other) {
      w.reverse = !w.reverse;
      this.boards.show(this.boards.app);
      if (w.still) this.swarm.put(w.place());
      else {
        this.swarm.change(w.place(), w.reverse ? -1 : 1);
        this.crew.change();
        w.sound.play('winch', { pan: 0 });
      }
      w.dirty = true;
      return;
    }
    if (w.lit != null || this.swarm.busy) return;
    if (w.still) {
      if (!w.other) w.five = both && !w.five;
      this.swarm.put(w.place());
      this.say(this.told());
      w.dirty = true;
      return;
    }
    w.lit = -REACH;
    this.crew.reach();
    this.say('Lit.');
  }
  bang() {
    const { w, swarm } = this,
      { at, to } = BOMB[w.layout],
      c = this.at(to || at, 11);
    w.lit = null;
    if (!w.other) w.five = both && !w.five;
    this.shake = 1;
    w.hall.U.uBlast.value.set(...c, 90);
    w.sound.play('boom');
    swarm.blast(c);
    this.crew.blast();
    this.say(this.told());
  }
  step(dt) {
    const { w } = this,
      flash = w.hall.U.uBlast.value;
    this.shake *= Math.exp(-dt * 3.2);
    if (w.lit != null) {
      const was = w.lit;
      w.lit += dt;
      if (was <= 0 && w.lit > 0) w.sound.play('fuse', { long: BURN });
      const { fuse, at, to } = BOMB[w.layout],
        spot = to ? [to[0] + (fuse[0] - at[0]) * to[2], to[1] + (fuse[1] - at[1]) * to[2]] : fuse;
      if (w.lit > 0) flash.set(...this.at(spot, 8), (3 + Math.random() * 3.5) * (1 + w.lit));
      if (w.lit > BURN) this.bang();
    } else flash.w = flash.w > 0.01 ? flash.w * Math.exp(-dt * 5) : 0;
  }
}
