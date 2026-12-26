/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A guest from one of the studio's games, a penguin who cannot fly. He stands on the machine's roof while his own game is
// being shown, and drops out of sight behind it for the others.
import { M4, clamp, mix } from './gl.js';
import { penguin, flipper } from './bodies.js';
import { arc } from './rig.js';
import { say } from './sound.js';

export class Guest {
  constructor(side, machine, s) {
    Object.assign(this, {
      machine,
      s,
      x: machine.x - (machine.ends - machine.x) + 0.1 * s,
      hop: 0,
      fly: 9,
      up: 1,
      want: 1,
    });
    this.body = side.put({ mesh: side.mesh(penguin(s)), halo: 2.6 });
    const wing = side.mesh(flipper(s));
    this.wings = [-1, 1].map((q) => ({ q, form: side.put({ mesh: wing, halo: 0 }) }));
  }
  show(on, now) {
    this.want = on ? 1 : 0;
    if (now) this.up = this.want;
    else if (on) this.hop = 1.2;
  }
  near(x, y) {
    return (
      this.up > 0.9 &&
      Math.abs(x - this.x) < this.s * 0.6 &&
      y > this.machine.roof - 4 &&
      y < this.machine.roof + this.s * 1.5
    );
  }
  tap() {
    this.hop = 1.5;
    say.flap();
  }
  bang() {
    this.fly = 0;
    say.flap();
  }
  step(t, dt, hand, danger) {
    const { s, machine } = this;
    this.up = clamp(
      this.up + Math.sign(this.want - this.up) * Math.min(dt / 0.55, Math.abs(this.want - this.up)),
    );
    this.hop = Math.max(0, this.hop - dt);
    this.fly += dt;
    const gone = this.up < 0.02;
    for (const f of [this.body, ...this.wings.map((w) => w.form)]) f.off = gone;
    if (gone) return;
    const glee = Math.min(1, this.hop + machine.joy) * Math.abs(Math.sin(t * 9)) * 0.24;
    // thrown up by the bang, and a long flap down again
    const air = arc(clamp(this.fly / 1.9)) * 1.5;
    const flap = Math.max(glee * 4, air > 0 ? 1.2 : 0, danger ? 0.7 : 0);
    const duck = 1 - this.up;
    const y = machine.roof + (glee + air + arc(this.up) * 0.5) * s - duck * duck * 1.9 * s;
    const z = mix(0.25, -2.3, Math.min(1, duck * 2)) * machine.a;
    const m = M4.all(
      M4.move(this.x, y, z),
      M4.ry(0.3 + clamp(((hand.x ?? this.x + 200) - this.x) / 900, -0.5, 0.5)),
      M4.rz(Math.sin(t * 2.1) * 0.04 + (danger ? Math.sin(t * 40) * 0.03 : 0)),
    );
    this.body.m = m;
    for (const w of this.wings)
      w.form.m = M4.all(
        m,
        M4.move(w.q * s * 0.39, s * 0.74),
        M4.rz(w.q * (0.35 + 0.25 * Math.sin(t * 2.1) + flap * (1.1 + 0.6 * Math.sin(t * 30)))),
      );
  }
}
