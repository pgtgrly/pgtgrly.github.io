/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch, who brings back what is late: once round the hole and home again. Straight behind it his light comes round on every side.
import { clamp, mix, smooth } from '../kit/shape.js';
import { orbit, polar } from '../space/sight.js';
import { blink, ease, reach, turned } from './pose.js';

export const TRIP = 7; // seconds for one round
const HIDE = [1.8, 3.7]; // while he is straight behind it
const BEHIND = 32; // how far out he goes there
const rest = {
  yaw: -0.55,
  pitch: 0.04,
  roll: 0.02,
  look: [0.62, 0.05],
  eyes: [0, 0],
  glad: 0,
  run: 0,
  hop: 0,
  ear: 0.35,
};
const paws = [
  [0.27, 0.1],
  [0.24, -0.1],
  [-0.25, 0.1],
  [-0.28, -0.1],
];

export class Fetch {
  pose = ease({}, rest, 1);
  t = 0;
  #start = -99;
  #bark = -9;
  #stride = 0;
  go() {
    if (!this.away) this.#start = this.t;
  }
  speak() {
    this.#bark = this.t;
  }
  home() {
    this.#start = -99;
  }
  /* seconds since he left */
  get gone() {
    return this.t - this.#start;
  }
  get away() {
    return this.gone < TRIP;
  }
  get ring() {
    return this.gone > HIDE[0] - 0.2 && this.gone < HIDE[1] + 0.2;
  }
  /* 0 to 1: how much he is behind it. He is drawn larger there, or his ring would be a thread */
  get behind() {
    return smooth(HIDE[0] - 0.9, HIDE[0], this.gone) * smooth(HIDE[1] + 0.9, HIDE[1], this.gone);
  }
  /* where he is s seconds after he left: from his seat, straight round the back, down past the front, and home. null: not yet gone.
     swing: how far his way home is turned out of the way he left by */
  way(C, seat, s, swing) {
    if (s < 0) return null;
    if (s > TRIP) return { X: seat, left: 0 };
    const at = polar(C, seat);
    const [a, b] = HIDE;
    const turn =
      s < a
        ? mix(at.turn, Math.PI - 0.12, smooth(0, a * 1.12, s) / smooth(0, a * 1.12, a))
        : s < b
          ? Math.PI - 0.12 + (0.24 * (s - a)) / (b - a)
          : mix(Math.PI + 0.12, Math.PI * 2 + at.turn, smooth(b - 0.4, TRIP, s));
    const r =
      s < b
        ? mix(at.r, BEHIND, smooth(a * 0.45, a, s))
        : mix(BEHIND, at.r - 2, smooth(b, b + 1.3, s)) + 2 * smooth(TRIP - 1.6, TRIP, s);
    const way = at.way + swing * smooth(a, b, s) * smooth(TRIP, b + 0.8, s);
    return { X: orbit(C, { r, turn, way }), left: 1 - s / TRIP };
  }
  move(dt, busy) {
    this.t += dt;
    const w = { ...rest };
    const { t } = this;
    const run = this.away || busy;
    const said = t - this.#bark < 0.7;
    w.pitch += 0.03 * Math.sin(t * 0.8);
    w.roll += 0.05 * Math.sin(t * 1.1);
    w.ear = 0.35 + 0.08 * Math.sin(t * 1.6);
    if (run) Object.assign(w, { run: 1, roll: 0.1, ear: 0.95, look: [0.85, 0.05] });
    else if (this.gone < TRIP + 2.5) Object.assign(w, { glad: 1, look: [0.4, 0.1] });
    if (said) Object.assign(w, { hop: 1, glad: 1, look: [0.2, 0.25] });
    ease(this.pose, w, dt, 6);
    this.#stride += dt * (2.5 + 9 * this.pose.run);
  }
  figure(key) {
    const { pose: p, t } = this;
    const run = p.run;
    const body = turned(p.yaw, p.pitch, p.roll + 0.12 * Math.sin(this.#stride) * run);
    const wag = Math.sin(t * (4 + 7 * p.glad)) * (0.04 + 0.07 * p.glad);
    const legs = paws.flatMap(([x, z], i) => {
      const beat = this.#stride + (i < 2 ? 0 : Math.PI) + (i & 1 ? 0.7 : 0);
      const idle = 0.05 * Math.sin(t * 0.9 + i * 1.7);
      const reachX = mix(0.05 + idle, 0.2 * Math.cos(beat), run);
      const lift = mix(0.02 * Math.sin(t * 1.2 + i), 0.09 * Math.max(0, Math.sin(beat)), run) + 0.05 * p.hop;
      const hip = [Math.sign(x) * 0.24, -0.05, Math.sign(z) * 0.115];
      return reach(hip, [x + reachX, -0.36 + lift, z * 1.05], 0.17, [i < 2 ? -1 : 0.9, 0, 0]);
    });
    return {
      uDog: 1,
      uTurns: 0,
      uRun: clamp(run - 0.1),
      uBody: body.flat(),
      uHead: turned(Math.PI / 2 - p.look[0] * 0.95, -p.look[1], 0).flat(),
      uKey: key,
      uEyes: [p.eyes[0], p.eyes[1], blink(t, 3.1), p.glad],
      uLimb: [
        ...legs,
        [-0.47, 0.17 + wag * 0.4, wag * 0.6],
        [-0.55 - wag * 0.3, 0.36, wag * 1.6],
        [p.ear, 0, 0],
        [0.075, 0.33 + 0.01 * Math.sin(t * 2), 0],
      ].flat(),
    };
  }
}
