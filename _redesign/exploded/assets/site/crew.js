/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, where they are and what they make of it. Botch has his seat on the part that is not a watch part, Fetch has the rim of the letter disc.
import { clamp, smooth as ease } from './kit/shape.js';
import { spread } from './place.js';
import { SHIFT } from './parts/letters.js';
import { Botch } from './crew/botch.js';
import { Fetch } from './crew/fetch.js';

const RIM = 5.18, // millimetres from the middle of the letter disc to the tips of its teeth
  SEAT = [-0.5, 1.4, 0.25], // on the bomb, from its middle
  LAP = 2.4, // seconds that Fetch needs for once round
  FULL = Math.PI * 2;

export class Crew {
  constructor(w) {
    this.w = w;
    this.botch = new Botch();
    this.fetch = new Fetch();
    this.all = [this.botch, this.fetch];
    this.botch.mesh.rotation.order = 'YXZ';
    w.group.add(this.botch.mesh, this.fetch.mesh);
    this.botch.poke = () => {
      this.botch.greet();
      w.say('hello');
    };
    this.fetch.poke = () => {
      this.fetch.greet();
      w.say('bark');
      this.lap();
    };
    this.lapped = LAP;
    this.was = 0;
    this.run = 0;
  }
  /** Fetch runs once round, and the disc goes round under him. */
  lap() {
    if (this.lapped >= LAP) this.lapped = 0;
  }
  /** Something nice happened. */
  cheer() {
    for (const one of this.all) one.glad = 2.6;
  }
  step(dt) {
    const { w } = this;
    this.lapped = Math.min(LAP, this.lapped + dt);
    w.lap = this.lapped < LAP ? ease(0, 1, this.lapped / LAP) * FULL : 0;
    // how fast the rim goes by under his feet
    const angle = w.word * SHIFT + w.lap;
    let turned = angle - this.was;
    if (turned < -Math.PI) turned += FULL; // the lap is over, and counts from nothing again
    this.was = angle;
    if (dt > 0) this.run += ((turned / dt) * RIM - this.run) * Math.min(1, dt * 14);
  }
  /** After the parts have been put in their places. P: the pose of this moment. */
  place(P, dt) {
    const { w, botch, fetch } = this,
      { bomb, burning } = w.fuse,
      seat = bomb.mesh,
      disc = w.turntable.pivot,
      alarm = burning < 0 ? 0 : clamp(0.25 + burning / 3),
      far = w.out * spread(P) * 0.75,
      look = [clamp(w.mouse[0] * 1.2 - 0.25, -1, 1), clamp(-w.mouse[1], -1, 1)],
      close = 1 - P.n;
    // inside the closed watch there is no room for them
    const out = Math.max(P.n, ease(0.35, 0.9, P.b)),
      up = Math.max(P.n, ease(0.35, 0.9, P.f)),
      big = seat.scale.x * (w.stage.tall ? 0.7 : 0.8) * out,
      small = (0.62 + 0.46 * P.n) * up;
    botch.mesh.visible = out > 0.02 && !w.pick;
    fetch.mesh.visible = up > 0.02 && !w.pick;
    if (botch.mesh.visible) {
      const k = seat.scale.x;
      botch.mesh.position.set(w.sit.x + SEAT[0] * k, w.sit.y + SEAT[1] * k, w.sit.z + SEAT[2] * k);
      botch.mesh.rotation.set(0, -0.16 - close * 0.3, 0.05);
      botch.mesh.scale.setScalar(Math.max(big, 1e-3));
      botch.live(dt, w.t, {
        seconds: w.clockwork.time % 60,
        look: alarm ? [0.7, 0.5] : look,
        alarm,
        far,
      });
    }
    if (fetch.mesh.visible) {
      fetch.mesh.position.set(disc.x, disc.y + RIM, disc.z - 0.05);
      fetch.mesh.scale.setScalar(Math.max(small, 1e-3));
      fetch.live(dt, w.t, { run: this.run, look, hop: w.turntable.hurry * 1.1, alarm, far });
    }
  }
}
