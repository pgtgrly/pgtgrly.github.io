/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch at work: he lets the bomb down on a line, looks at his own clock while the other one all but stops, and minds his coffee.
import { clamp, smooth } from '../kit/shape.js';
import { add, by } from '../space/vec.js';
import { blink, ease, reach, turned } from './pose.js';
import { allGone, TAKEN } from '../show/tiles.js';

const SHOULDER = [0.21, -0.12, 0];
const HIP = [0.1, -0.38, 0];
export const LETS_GO = TAKEN + 3.4; // the line pulls tight, and he has to let go of it
const HELLO = 2.2; // how long he waves
const rest = {
  yaw: 0.28,
  pitch: 0.05,
  roll: -0.06,
  look: [0.5, -0.1], // where the head turns: right, up
  eyes: [0.6, -0.2],
  open: 1,
  glad: 0,
  left: [-0.3, -0.26, 0.16], // the hand with the mug
  right: [0.36, -0.2, 0.16],
  footL: [-0.14, -0.66, 0.05],
  footR: [0.13, -0.64, 0.0],
  coffee: [0, 0.075, 0],
};

export class Botch {
  pose = ease({}, rest, 1);
  t = 0;
  #hello = -9;
  #spin = 0;
  greet() {
    this.#hello = this.t;
  }
  get greeting() {
    return this.t - this.#hello < HELLO;
  }
  /* since: seconds since he let the bomb go, or null when there is no bomb about */
  holds(since) {
    return since !== null && since > 0.2 && since < LETS_GO;
  }
  tight(since) {
    return smooth(TAKEN + 0.5, LETS_GO - 0.3, since ?? 0);
  }
  #want(since) {
    const { t } = this;
    const w = { ...rest };
    const hum = Math.sin(t * 1.1);
    w.roll += hum * 0.05;
    w.footL = add(rest.footL, [0.02 * hum, 0.03 * Math.sin(t * 0.9), 0.05 * Math.sin(t * 0.7)]);
    w.footR = add(rest.footR, [0.02 * hum, 0.03 * Math.sin(t * 0.9 + 2), 0.05 * Math.sin(t * 0.7 + 2)]);
    if (since !== null) this.#work(w, since);
    if (this.greeting) this.#wave(w);
    return w;
  }
  #work(w, s) {
    if (s < 0.9) {
      w.right = [0.42, 0.02 - s * 0.1, 0.2]; // off you go
      w.glad = 1;
    } else if (s < 7) w.right = [0.38, -0.16 + 0.03 * Math.sin(s * 5), 0.18]; // hand over hand
    // he looks from one clock to the other
    const mine = (s > 4.6 && s < 6.4) || (s > 9 && s < 11.6) || (s > 15 && s < 17);
    if (mine) {
      w.look = [0.02, -0.62];
      w.eyes = [0, -0.9];
      w.pitch = 0.16;
    }
    if (s > 9.6 && s < 11.4) w.left = [-0.12, -0.24 + 0.015 * Math.sin(s * 11), 0.3]; // taps the glass of it
    if (s > 12.2 && s < 14.6) {
      // the coffee goes to him: there is no other way to drink it up here
      const k = smooth(12.2, 13, s) * smooth(14.6, 14, s);
      w.left = [-0.22, -0.06 + 0.06 * k, 0.32];
      w.coffee = [0.1 * k, 0.075 + 0.17 * k, 0.05 * k];
      w.look = [-0.25, -0.2];
      w.glad = smooth(13, 13.4, s);
    }
    const pull = this.tight(s) * (s < LETS_GO ? 1 : 0);
    if (pull > 0) {
      w.roll -= 0.55 * pull;
      w.right = [0.46, -0.1, 0.12];
      w.left = [0.2 * pull - 0.3 * (1 - pull), -0.16, 0.24];
      w.eyes = [0.9, 0.2];
      w.coffee = [-0.05 * pull, 0.075 + 0.1 * pull, 0];
    }
    if (s > LETS_GO && s < LETS_GO + 3) {
      const k = smooth(LETS_GO + 3, LETS_GO, s);
      w.right = [0.3, 0.12 * k - 0.2, 0.2];
      w.left = [-0.42, 0.05 * k - 0.2, 0.16];
      w.coffee = [-0.16 * k, 0.075 + 0.22 * k, 0.1 * k];
      w.look = [0, 0];
    }
    if (s > LETS_GO + 3 && s < allGone + 6) w.look = [0.1, -0.35];
  }
  #wave(w) {
    const s = this.t - this.#hello;
    w.right = [0.4 + 0.07 * Math.sin(s * 9), 0.2, 0.16];
    w.look = [0.06, 0.05];
    w.eyes = [0, 0];
    w.glad = 1;
    const k = smooth(0.1, 0.7, s) * smooth(HELLO, 1.5, s);
    w.coffee = [-0.1 * k, 0.075 + 0.26 * k + 0.02 * Math.sin(s * 6) * k, 0.06 * k];
  }
  move(dt, since) {
    this.t += dt;
    const before = this.#since ?? 0;
    this.#since = since;
    if (since !== null && before < LETS_GO && since >= LETS_GO && since < LETS_GO + 1) this.#spin = 1;
    this.#spin = Math.max(0, this.#spin - dt / 2.4);
    ease(this.pose, this.#want(since), dt, 6);
  }
  #since = null;
  /* everything the figure shader wants. turns: how often the hand on his clock has been round */
  figure(turns, key) {
    const { pose: p, t } = this;
    const whirl = this.#spin > 0 ? (1 - (1 - this.#spin) ** 2) * Math.PI * 2 : 0;
    const body = turned(p.yaw, p.pitch, p.roll + whirl);
    const head = turned(p.look[0] * 0.9, -p.look[1] * 0.55, -p.roll * 0.5);
    const arm = (side, hand) =>
      reach([side * SHOULDER[0], SHOULDER[1], 0], hand, 0.165, [side * 0.8, -0.7, -0.3]);
    const leg = (side, foot) => reach([side * HIP[0], HIP[1], 0], foot, 0.15, [side * 0.35, 0.1, 1]);
    const mug = add(p.left, [-0.01, 0.075, 0.06]);
    return {
      uDog: 0,
      uTurns: turns,
      uRun: 0,
      uBody: body.flat(),
      uHead: head.flat(),
      uKey: key,
      uEyes: [clamp(p.eyes[0], -1, 1), clamp(p.eyes[1], -1, 1), p.open * blink(t, 1.3), p.glad],
      uLimb: [
        ...arm(-1, p.left),
        ...arm(1, p.right),
        ...leg(-1, p.footL),
        ...leg(1, p.footR),
        mug,
        add(mug, p.coffee),
        [0.25 + 0.02 * Math.sin(t * 2.1), 0.5 + 0.012 * Math.sin(t * 1.7), 0],
        [0, 0, 0],
      ].flat(),
    };
  }
  /* the glove that holds the line, seen from the middle of the figure, in its own size */
  get glove() {
    const { pose: p } = this;
    return by(turned(p.yaw, p.pitch, p.roll), p.right);
  }
}
