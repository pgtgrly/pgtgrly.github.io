/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Punches the tune into the paper. An eighth note is so many pixels of paper, a pitch is a track, and that is all a piano roll is.
import { waltz } from './tune.js';
import { LOW, TRACKS } from './pictures.js';

// how loud each part is struck, and the tissue behind its holes
const PARTS = {
  tune: { v: 0.62, c: [0] },
  bass: { v: 0.46, c: [0] },
  chord: { v: 0.26, c: [0] },
  up: { v: 0.17, c: [2, 3] },
  down: { v: 0.14, c: [4, 2] },
};
const parts = waltz.parts.map((part) => ({ part, ...PARTS[part.what] }));

export class Punch {
  // eighth: how long one is, in px. top: where on the sheet the tune begins
  constructor(eighth, top) {
    this.eighth = eighth;
    this.top = top;
  }
  step(y) {
    return Math.max(0, Math.floor((y - this.top) / this.eighth));
  }
  // the note of the bar's own chord that is nearest to n: this is how a picture stays in tune with the waltz around it
  tuned(n, y) {
    const chord = waltz.chordAt(this.step(y)).map((m) => m % 12);
    for (let d = 0; d < 7; d++) {
      if (chord.includes((n - d) % 12)) return n - d;
      if (chord.includes((n + d) % 12)) return n + d;
    }
    return n;
  }
  // what the melody is singing there
  sung(y) {
    const [{ part }] = parts;
    for (let s = this.step(y), k = 0; k < 6 && s - k >= 0; k++) {
      const n = waltz.at(part, s - k);
      if (n) return n.len > k ? n.midi : null;
    }
    return null;
  }
  // a cut in a picture sounds too. Where it falls on the melody it is struck harder, so the tune goes on right through the picture
  voice(slot) {
    slot.n = this.tuned(Math.min(93, Math.max(34, LOW + slot.t)), slot.a);
    const sung = this.sung(slot.a);
    if (sung !== null && (slot.n - sung) % 12 === 0 && Math.abs(slot.n - sung) < 13) slot.v *= 2.2;
    return slot;
  }
  // every note between two places on the sheet. `busy` says where something is in the way
  holes(from, to, busy) {
    const out = [],
      full = new Float32Array(TRACKS);
    for (let s = this.step(from); ; s++) {
      const a = this.top + s * this.eighth;
      if (a > to) return out;
      if (a < from) continue;
      for (const { part, v, c } of parts) {
        const n = waltz.at(part, s);
        if (!n) continue;
        const b = a + Math.max(this.eighth * 0.62, (n.len - 0.34) * this.eighth);
        if (b > to) continue;
        const free = (m) => m >= LOW && m < LOW + TRACKS && full[m - LOW] < a - 2 && !busy(m - LOW, a, b);
        for (const midi of n.midis ?? [n.midi]) {
          // the melody moves up or down an octave rather than go missing
          const m =
            part.what === 'tune' ? [0, -12, 12, -24].map((o) => midi + o).find(free) : free(midi) && midi;
          if (!m) continue;
          full[m - LOW] = b;
          out.push({ t: m - LOW, a, b, c: c[s % c.length], n: m, v: v * n.loud });
        }
      }
    }
  }
}
