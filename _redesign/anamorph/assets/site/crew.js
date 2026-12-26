/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's robot and dog, as marionettes. Every piece hangs on a thread of its own and at its own distance, each just big enough to fit the others when you stand in the right place: step aside and they come apart.
import * as T from './kit/three.min.js';
import { CREW, HALL } from './picture.js';
import { STUDIO, point, pose, seen } from './places.js';
import { clamp, rng, smooth } from './kit/shape.js';
import { robot } from './crew/robot.js';
import { dog } from './crew/dog.js';

const FAR = 7; // metres from the eye
// how near each piece hangs. What is in front of something else in the picture has to be nearer too
const NEAR = {
  robot: {
    body: 1,
    head: 0.9,
    antenna: 0.94,
    armL: 0.96,
    armR: 1.1,
    foreL: 0.8,
    foreR: 0.86,
    legL: 1.12,
    legR: 1.18,
    mug: 0.78,
    match: 0.74,
  },
  dog: {
    body: 1.05,
    head: 0.88,
    earR: 0.8,
    earL: 0.95,
    antenna: 1.0,
    tail: 1.2,
    legFR: 0.97,
    legBR: 1.0,
    legFL: 1.14,
    legBL: 1.24,
  },
};
const ON = { open: 'head', happy: 'head', shut: 'head', flame: 'match', lamp: 'tail' }; // these go with what they sit on
const HOIST = 11; // how far up they wait while you are somewhere else

const POS = new T.Vector3(),
  BIG = new T.Vector3(),
  WAY = new T.Quaternion(),
  SPIN = new T.Quaternion(),
  UP = new T.Vector3(0, 1, 0);

export class Crew {
  constructor(w) {
    this.w = w;
    this.r = rng(77);
    this.robot = this.make(robot, NEAR.robot, 1);
    this.dog = this.make(dog, NEAR.dog, 1.04);
    this.pair = [this.robot, this.dog];
    this.wish = 0;
    this.rest();
  }
  make(build, near, size) {
    const { hall } = this.w,
      bits = [];
    const puppet = build((g, name, role) => {
      const o = new T.Object3D(),
        on = ON[name];
      g.computeBoundingBox();
      bits.push({
        name,
        o,
        near: near[on || name] - (on ? 0.004 : 0),
        put: hall.loner(g, role === 'glow'),
        thread: on ? null : hall.thread(),
        top: g.boundingBox.max.y,
        late: this.r(),
        off: [0, 0, 0],
        v: [0, 0, 0],
        turn: 0,
        tv: 0,
      });
      return o;
    });
    for (const b of bits) b.with = ON[b.name] && bits.find((q) => q.name === ON[b.name]);
    return { puppet, bits, size, until: 0, up: 1 };
  }
  /* the window has another shape */
  size() {
    const { layout } = this.w,
      c = CREW[layout],
      e = (this.eye = pose(layout, STUDIO, STUDIO, 0)),
      unit = (c.unit * FAR) / e.F;
    for (const [who, one] of [
      ['robot', this.robot],
      ['dog', this.dog],
    ]) {
      const g = one.puppet.group,
        [x, y, z] = point(e, ...c[who], FAR);
      one.spot = c[who];
      one.tall = c.unit * one.size;
      g.position.set(x, y, z);
      g.scale.setScalar(unit * one.size);
      // they lean towards you, so that you do not only see them from below
      g.rotation.set(
        Math.atan2(y - e.y, FAR) * (layout === 'wide' ? 0.4 : 0.7),
        Math.atan2(e.x - x, e.z - z) + (who === 'dog' ? -0.48 : -0.12),
        0,
        'YXZ',
      );
    }
  }

  /* ---------- what they do ---------- */
  act(one, pose, seconds) {
    one.puppet.pose(pose);
    one.until = seconds;
  }
  rest() {
    this.act(this.robot, 'mug', 0);
    this.act(this.dog, 'watch', 0);
  }
  reach() {
    this.act(this.robot, 'reach', 1.15);
    this.act(this.dog, 'watch', 1.15);
  }
  brace() {
    this.act(this.robot, 'brace', 1.6);
    this.act(this.dog, 'brace', 1.6);
  }
  /* to bits, and slowly together again */
  blast() {
    this.act(this.robot, 'cheer', 4.4);
    this.act(this.dog, 'hop', 4.4);
    for (const one of this.pair)
      for (const b of one.bits) {
        b.v = [(this.r() - 0.2) * 9, (this.r() - 0.35) * 7, (this.r() - 0.4) * 5];
        b.tv = (this.r() - 0.5) * 26;
      }
  }
  touch(who) {
    const { w } = this,
      one = this[who];
    if (who === 'robot') this.act(one, 'wave', 2);
    else this.act(one, 'hop', 1.4);
    for (const b of one.bits) b.tv += (this.r() - 0.5) * 5;
    w.sound.play(who === 'robot' ? 'hello' : 'bark', { pan: (one.spot[0] / this.eye.fw) * 2 - 1 });
  }
  /* a pointer went over one of them */
  brush(who, dx) {
    for (const b of this[who].bits) b.tv += clamp(dx * 0.02, -0.5, 0.5) * (0.4 + b.late);
    if (!this[who].until) this[who].puppet.feel('happy');
  }
  /* a thing was cut down: they both look, and she barks when it lands */
  notice(i) {
    this.falling = i;
  }
  landed(i) {
    if (i !== this.falling) return;
    this.falling = null;
    if (Math.round(this.w.u) !== STUDIO || this.dog.until) return;
    this.act(this.dog, 'bow', 1.6);
    this.w.sound.play('bark', { pan: 0.7 });
  }
  /* another app on the boards */
  change() {
    if (this.w.lit != null) return;
    this.act(this.robot, 'point', 1.8);
    this.act(this.dog, 'hop', 0.8);
  }

  /* ---------- where they are ---------- */
  at(x, y) {
    const { w } = this;
    if (Math.abs(w.u - STUDIO) > 0.2 || Math.abs(w.walk.x) > 0.3) return null;
    const { s, W, H } = w,
      { fw, fh } = this.eye,
      X = (x - W / 2) / s + fw / 2,
      Y = (y - H / 2) / s + fh / 2;
    for (const [who, wide, tall] of [
      ['robot', 0.72, 2.5],
      ['dog', 0.75, 1.75],
    ]) {
      const one = this[who],
        [a, b] = one.spot;
      if (Math.abs(X - a) < wide * one.tall && Y < b + 8 && Y > b - tall * one.tall) return who;
    }
    return null;
  }
  look(one) {
    const { w, hands } = this,
      { hall } = w,
      { fw, fh } = this.eye;
    let X, Y;
    if (this.falling != null)
      [X, Y] = seen(this.eye, ...hall.P.subarray(this.falling * 3, this.falling * 3 + 3));
    else if (w.lit != null) [X, Y] = [900, 250];
    else if (hands?.in) [X, Y] = [(hands.x - w.W / 2) / w.s + fw / 2, (hands.y - w.H / 2) / w.s + fh / 2];
    else {
      one.puppet.look(Math.sin(w.time * 0.37 + one.size * 9) * 0.35, 0);
      return;
    }
    const k = 2.4 * one.tall;
    one.puppet.look((X - one.spot[0]) / k, (one.spot[1] - 1.2 * one.tall - Y) / k);
  }
  step(dt, near) {
    const { w } = this,
      away = smooth(0.12, 0.75, Math.abs(w.u - STUDIO)),
      shown = near === STUDIO || away < 1;
    if (w.lit != null && w.lit > 0.45 && w.lit < 0.6) this.brace();
    for (const one of this.pair) {
      one.up = w.still ? (Math.round(w.u) === STUDIO ? 0 : 1) : away;
      if (!shown || one.up >= 1) {
        if (one.shown !== false) for (const b of one.bits) this.hide(b);
        one.shown = false;
        continue;
      }
      one.shown = true;
      if (one.until && (one.until -= dt) <= 0) {
        one.until = 0;
        one.puppet.pose(one === this.robot ? 'mug' : 'watch').feel();
      }
      this.look(one);
      one.puppet.tick(w.still ? 1 : dt, !w.still);
      one.puppet.group.updateMatrixWorld(true);
      for (const b of one.bits) this.place(one, b, dt);
    }
  }
  hide(b) {
    b.put(null, null, 0);
    if (b.thread) b.thread.on = 0;
  }
  swing(b, dt) {
    if (b.with || this.w.still) return;
    for (let k = 0; k < 3; k++) {
      b.v[k] += (-b.off[k] * 7 - b.v[k] * 2.1) * dt;
      b.off[k] += b.v[k] * dt;
    }
    b.tv += (-b.turn * 14 - b.tv * 1.6) * dt;
    b.turn += b.tv * dt;
  }
  place(one, b, dt) {
    const p = one.puppet,
      seen =
        p.joints[b.name].visible &&
        (b.name === 'match' || b.name === 'flame' ? p.now === 'reach' && this.w.lit != null : true);
    if (!seen) {
      this.hide(b);
      return;
    }
    this.swing(b, dt);
    const { eye } = this,
      from = b.with || b,
      { off, turn } = from,
      k = b.near,
      drop = HOIST * smooth(0, 1, one.up * (1 + from.late * 0.5));
    b.o.matrixWorld.decompose(POS, WAY, BIG);
    if (turn) WAY.premultiply(SPIN.setFromAxisAngle(UP, turn));
    // along the line from the eye, and bigger or smaller to match: from there it looks the same
    POS.set(eye.x + (POS.x - eye.x) * k, eye.y + (POS.y - eye.y) * k, eye.z + (POS.z - eye.z) * k);
    POS.x += off[0] * 0.4;
    POS.y += off[1] * 0.4 + drop;
    POS.z += off[2] * 0.4;
    b.put(POS, WAY, BIG.x * k);
    if (!b.thread) return;
    b.thread.x = POS.x;
    b.thread.z = POS.z;
    b.thread.y = Math.min(HALL.y, POS.y + b.top * BIG.x * k * 0.5);
    b.thread.on = 1;
  }
}
