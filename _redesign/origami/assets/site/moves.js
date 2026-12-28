/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What each model does once it is folded: the crane flaps, the fox listens, the boat rocks and sails, and the penguin waves.
// Every one gives back { amp: how far its loose parts are moved, off: how far it is from its place, turn, grow }.
import { clamp, ease, quiet, ss } from './page.js';
import { NONE, about, both, degrees } from './turn.js';

const FLAP = 2.6, // seconds
  SAIL = 5.2,
  RESTLESS = 9, // the crane flaps again after this long
  FRAME = 0.86; // the picture frame has eight corners, and needs more room for them

export class Moves {
  constructor({ sound, show, duo }) {
    Object.assign(this, { sound, show, duo, time: 0, began: {}, wave: 0 });
  }
  since(what) {
    return what in this.began ? this.time - this.began[what] : 1e9;
  }
  #begin(what) {
    this.began[what] = this.time;
  }
  flap() {
    this.#begin('flap');
    this.sound.play('flap');
  }
  ears() {
    this.#begin('ears');
    this.sound.play('crease', { gain: 0.6 });
  }
  blow() {
    if (this.since('blow') < SAIL) return;
    this.#begin('blow');
    this.sound.play('wind');
  }
  // model: the one that is there. settled: is the page standing still at a stop
  tick(d, model, settled) {
    this.time += d;
    const waves = model === 'penguin' && settled && !this.show.job ? 1 : 0;
    this.wave += (waves - this.wave) * ease(5, d);
    const f = this.since('flap');
    if (model === 'crane' && settled && !quiet && f > RESTLESS && f < 1e8) this.#begin('flap');
  }
  // on: 0 to 1, how much the page stands still there
  pose(model, on, aspect) {
    const none = { amp: {}, off: [0, 0, 0], turn: NONE, grow: 1 };
    return { ...none, ...this[`_${model}`]?.(on, aspect) };
  }
  _crane(on) {
    const w = Math.sin(this.time * 1.3),
      t = this.since('flap'),
      whole = t < FLAP ? Math.sin((Math.PI * t) / FLAP) : 0,
      beat = whole * Math.sin(t * 9.5);
    return {
      amp: { wing: 1 + 0.05 * w * on + beat * 0.42 },
      off: [0, beat * 0.02, (0.03 * w + whole * 0.45) * on],
    };
  }
  _fox(on) {
    const t = this.since('ears'),
      twitch = (at, from) => (at > 0 && at < 0.9 ? Math.sin(at * 22 + from) * Math.exp(-at * 3) : 0),
      idle = quiet ? 0 : Math.max(0, Math.sin(this.time * 0.73)) ** 40,
      shake = t < 1.4 ? Math.sin(t * 4.5) * 0.16 * Math.exp(-t) : 0;
    return {
      amp: {
        left: 1 + twitch(t, 0) * 0.6 + idle * Math.sin(this.time * 30) * 0.4,
        right: 1 + twitch(t - 0.12, 1) * 0.6,
      },
      turn: about(0, 0, 1, on * (0.035 * Math.sin(this.time * 0.8) + shake)),
    };
  }
  _boat(on, aspect) {
    const { time } = this,
      t = clamp(this.since('blow') / SAIL),
      away = t < 0.5 ? ss(0.05, 0.5, t) * aspect * 2.4 : -aspect * 2.2 * (1 - ss(0.5, 1, t)),
      wind = Math.sin(Math.PI * t);
    return {
      amp: { sail: 1 + 0.25 * Math.sin(time * 1.3) + 2.2 * wind },
      off: [t < 1 ? away : 0, 0.015 * Math.sin(time * 1.1 + 1) * on, 0],
      turn: both(
        about(0, 0, 1, on * (0.06 * Math.sin(time * 1.1) - 0.1 * wind)),
        about(1, 0, 0, 0.05 * Math.sin(time * 0.9) * on),
      ),
    };
  }
  _botch() {
    const { at, turn } = this.duo.nod;
    return { off: at, turn: degrees(...turn), parts: true };
  }
  _bomb() {
    const t = this.show.fuse,
      burning = t < 0 ? 0 : 1;
    return {
      amp: { round: 1 + 0.06 * Math.sin(this.time * 1.3) + burning * Math.sin(t * 60) * 0.5 },
      off: [burning * Math.sin(t * 74) * 0.016, burning * Math.cos(t * 61) * 0.012, 0],
      grow: 1 + burning * t * 0.22,
    };
  }
  _penguin(on) {
    const { time, wave } = this;
    return {
      amp: { right: 1 + wave * (6.4 + 1.6 * Math.sin(time * 9)), left: 1 + 0.5 * Math.sin(time * 1.3) * on },
      off: [0, 0, 0.02 * Math.abs(Math.sin(time * 1.7)) * on],
      turn: about(0, 0, 1, on * 0.05 * Math.sin(time * 1.7)),
    };
  }
  _frame(on) {
    const { time: t } = this;
    const motion = this.show.now.app?.motion,
      arc = motion === 'orbit',
      pull = motion === 'attract',
      drop = motion === 'pour';
    const k = quiet ? 0 : on;
    const pump = Math.sin(t * 2.1);
    return {
      amp: { petal: 1 + k * (pull ? 0.54 * pump : 0.35 * Math.sin(t * 1.4)) },
      off: [
        k * (arc ? 0.052 * Math.cos(t) : 0),
        k * (arc ? 0.046 * Math.sin(t) : drop ? 0.055 * pump : 0),
        0,
      ],
      turn: about(0, 0, 1, k * (arc ? 0.15 : 0.045) * Math.sin(t)),
      grow: FRAME * (1 + (pull ? 0.026 * pump * k : 0)),
    };
  }
}
