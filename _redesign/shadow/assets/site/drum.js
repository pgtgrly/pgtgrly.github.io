/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The beat of the play, which Botch drums and the front row nods to. With the sound on it is the beat of the music itself; without it, the same strokes by a clock of its own.
import { BPM, STROKES } from './tune.js';

const LINE = STROKES.replace(/[| ]/g, ''),
  LONG = 60 / BPM / 2, // seconds from one stroke to the next
  RINGS = 5; // how fast a hand comes up again

export class Beat {
  constructor(sound) {
    this.sound = sound;
    this.at = 0; // strokes since the start
    this.hits = [0, 0]; // [deep hand, light hand]: 1 as it lands, then down to 0
  }
  step(dt) {
    const { sound, hits } = this,
      was = Math.floor(this.at),
      clock = sound.on && sound.band?.step && sound.desk.ctx;
    if (clock) this.at = sound.step - (sound.next - clock.currentTime) / sound.band.step;
    else this.at += dt / LONG;
    for (const i of [0, 1]) hits[i] = Math.max(0, hits[i] - dt * RINGS);
    const now = Math.floor(this.at),
      stroke = LINE[((now % LINE.length) + LINE.length) % LINE.length];
    if (now !== was && stroke !== '.') hits[stroke === 'X' ? 0 : 1] = 1;
    return hits;
  }
}
