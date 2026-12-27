/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Sound for the page: the button, the noises of the deck, and the pressed record, which is only ever heard as fast as it is turned.
import { press } from './cut.js';
import { Sound } from './sound/sound.js';
import { effects, plan } from './tune.js';

const { min } = Math;
export class Tape {
  constructor() {
    this.pressed = new Map();
    this.node = null;
    this.sound = new Sound({
      ...plan,
      music: null,
      effects,
      places: { room: { what: 'room', gain: 0.05 } },
      level: 0.9,
      musicLevel: 0.8,
    });
  }
  get on() {
    return this.sound.on;
  }
  play(name, more) {
    this.sound.play(name, more);
  }
  add(track, sides) {
    if (this.node) {
      this.node.port.postMessage(
        { load: track, sides },
        sides.map((v) => v.buffer),
      );
      this.pressed.set(track, null);
      this.#tell();
    } else this.pressed.set(track, sides);
  }
  #tell() {
    if (!this.node || !this.current) return;
    const { list, dust, near } = this.current;
    this.node.port.postMessage({ turn: list.filter((t) => this.pressed.has(t.track)), dust });
    this.air.frequency.setTargetAtTime(5200 + 9000 * min(1, near), this.sound.desk.ctx.currentTime, 0.1);
  }
  // the player is only made once somebody wants to hear something
  async #open() {
    const { ctx, music } = this.sound.desk;
    this.opening = true;
    await ctx.audioWorklet.addModule('/assets/site/player.js');
    const node = new AudioWorkletNode(ctx, 'record', { outputChannelCount: [2] });
    this.air = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 9000 });
    node.connect(this.air).connect(music);
    this.node = node;
    for (const [track, sides] of this.pressed) this.add(track, sides);
    // The full cut is only for listening. Send ownership of the two
    // channels to the player and keep just the track number here.
    this.add(0, await press(0));
  }
  // list: [{ track, at (seconds into it), speed (1 is right), gain }]. dust: how much it crackles. near: 0 heard across the room, 1 down in the groove
  turn(list, { dust = 1, near = 0 } = {}) {
    if (!this.on || !this.sound.desk) return;
    this.current = { list, dust, near };
    if (!this.node) {
      if (!this.opening) this.#open().catch((e) => console.info('No sound here.', e));
      return;
    }
    this.#tell();
  }
}
