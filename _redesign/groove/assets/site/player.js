/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The record player itself, in the browser's sound thread: keeps the pressed tracks, and plays each of them from wherever the needle is, as fast as the record is being turned, forwards or backwards. It crackles when it moves.
const { AudioWorkletProcessor, registerProcessor, sampleRate } = globalThis;
const PRESSED = 22050; // points of sound in a second of a track
const { abs, exp, floor, min, random } = Math;

class Player extends AudioWorkletProcessor {
  constructor() {
    super();
    this.tracks = new Map(); // number: [left, right]
    this.voices = new Map(); // number: where it is, how fast, how loud, and where all of that is going
    this.dust = 0;
    this.pops = [0, 0];
    this.soft = [0, 0];
    this.port.onmessage = ({ data }) => {
      if ('load' in data) return this.tracks.set(data.load, data.sides);
      this.dust = data.dust;
      const now = new Set();
      for (const t of data.turn) {
        now.add(t.track);
        const v = this.voices.get(t.track);
        if (v) Object.assign(v, { to: t.at, pace: t.speed, loud: t.gain, age: 0 });
        else if (t.gain > 0.001)
          this.voices.set(t.track, {
            at: t.at,
            speed: 0,
            gain: 0,
            to: t.at,
            pace: t.speed,
            loud: t.gain,
            age: 0,
          });
      }
      for (const [track, v] of this.voices) if (!now.has(track)) v.loud = 0;
    };
  }
  process(_, [out]) {
    const [l, r] = [out[0], out[1] ?? out[0]],
      n = l.length,
      quick = 1 - exp(-1 / (0.02 * sampleRate)),
      slow = 1 - exp(-1 / (0.05 * sampleRate));
    let fast = 0;
    for (const [track, v] of this.voices) {
      const sides = this.tracks.get(track);
      if (!sides) continue;
      const long = sides[0].length,
        span = long / PRESSED;
      // the picture says sixty times a second where the needle is. Between two of those the record just goes on; what is left over is made up slowly
      v.to += (v.pace * n) / sampleRate;
      v.age += n / sampleRate;
      if (v.age > 0.25) v.pace = 0; // nobody has said anything for a while: the hand has let go
      let off = v.to - v.at;
      off -= Math.round(off / span) * span;
      if (abs(off) > 1.2) v.at = v.to;
      else v.at += off * 0.012;
      for (let i = 0; i < n; i++) {
        v.speed += (v.pace - v.speed) * quick;
        v.gain += (v.loud - v.gain) * slow;
        v.at += v.speed / sampleRate;
        const x = (((v.at * PRESSED) % long) + long) % long,
          a = floor(x),
          f = x - a,
          b = a + 1 < long ? a + 1 : 0,
          c = b + 1 < long ? b + 1 : 0,
          z = a ? a - 1 : long - 1,
          g = v.gain * min(1, abs(v.speed) * 3); // a record that stands still says nothing
        for (const [side, to] of [
          [sides[0], l],
          [sides[1], r],
        ]) {
          const [p, q, s, t] = [side[z], side[a], side[b], side[c]];
          to[i] += g * (q + 0.5 * f * (s - p + f * (2 * p - 5 * q + 4 * s - t + f * (3 * (q - s) + t - p))));
        }
      }
      if (v.gain > 0.05) fast = Math.max(fast, abs(v.speed));
      if (v.loud === 0 && v.gain < 0.0004) this.voices.delete(track);
    }
    const chance = (this.dust * 9 * min(4, fast)) / sampleRate;
    for (let i = 0; i < n; i++) {
      if (random() < chance) {
        const loud = (random() - 0.5) * (random() < 0.1 ? 0.5 : 0.16);
        this.pops[0] = loud;
        this.pops[1] = loud * (0.4 + random());
      }
      for (const [k, to] of [
        [0, l],
        [1, r],
      ]) {
        this.soft[k] += (this.pops[k] - this.soft[k]) * 0.5;
        this.pops[k] *= -0.72;
        to[i] += this.soft[k] + (random() - 0.5) * 0.0032 * min(1, fast) * this.dust;
      }
    }
    return true;
  }
}
registerProcessor('record', Player);
