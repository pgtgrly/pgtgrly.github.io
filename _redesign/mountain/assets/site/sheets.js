/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Which sheets hang where: how far off, whose line their crest is cut to, what they were dyed with, and how they move out of the way.
import { TEXELS } from './cloth.js';
import { clamp, smooth } from './gl.js';
import { ACROSS } from './ridges.js';

// what light is left after one layer of cloth, and how much of the weave is open air
export const DYE = {
  indigo: [0.07, 0.12, 0.36, 0.06],
  blue: [0.1, 0.2, 0.52, 0.05],
  night: [0.022, 0.034, 0.12, 0.02],
  dusk: [0.045, 0.016, 0.085, 0.02],
  sky: [0.2, 0.34, 0.62, 0.12],
  silk: [0.34, 0.55, 0.78, 0.08],
  lac: [0.42, 0.07, 0.19, 0.08],
  plum: [0.16, 0.06, 0.2, 0.05],
  slate: [0.13, 0.15, 0.27, 0.04],
  madder: [0.62, 0.15, 0.09, 0.09],
  marigold: [0.94, 0.5, 0.1, 0.1],
  turmeric: [0.95, 0.72, 0.2, 0.1],
  rose: [0.95, 0.6, 0.55, 0.1],
  ash: [0.55, 0.5, 0.52, 0.2],
  snow: [0.92, 0.93, 0.97, 0.05],
  plain: [0.88, 0.83, 0.82, 0.56],
  cool: [0.7, 0.75, 0.88, 0.56],
  // far off, where the air itself has a colour
  far: [0.78, 0.4, 0.36, 0.34],
  further: [0.88, 0.56, 0.45, 0.42],
  furthest: [0.9, 0.52, 0.42, 0.4],
};
// what a sheet can be
export const KIND = { ridge: 0, piece: 1, houses: 2, figures: 3, cord: 4, folding: 5 };
const CLEAR = 0.06; // how far under the eye a sheet goes by
const WAY = 5; // how far off it starts to make room

// `at` and `rise` say where a crest is and how high its line goes as angles seen from `eye`, so a sheet keeps its place in the picture
// when it is moved nearer or further
export class Hanging {
  constructor(score) {
    this.score = score;
    this.row = score.row;
    this.rows = score.rows;
    this.high = Array.from({ length: score.rows }, (_, r) =>
      score.data.subarray(r * ACROSS, (r + 1) * ACROSS).reduce((a, b) => Math.max(a, b), 0),
    );
    this.list = [];
    this.home = 0;
  }
  // as: a sheet far away can be woven and folded as if it hung at another distance
  hang(eye, { z, at = 0, rise = 0.05, who = 'flute1', wide = 2, off = 0, dye = 'indigo', as = z, ...more }) {
    const row = this.row[who] ?? this.row[who.replace(/\d/, (n) => (n > 3 ? 5 : 3))] ?? 0; // not everybody plays everywhere
    const colour = Array.isArray(dye) ? dye : DYE[dye];
    const s = {
      home: this.home,
      kind: KIND.ridge,
      z: eye[2] + z,
      base: eye[1] + at * z,
      amp: rise * z,
      wide: wide * z,
      off: eye[0] + off * z,
      line: row,
      seed: ((this.list.length * 0.618) % 1) + 0.137,
      fold: 1,
      dye: [...colour.slice(0, 3), more.open ?? colour[3] ?? 0.04],
      muslin: 0,
      print: 0,
      gold: 0,
      thread: 0.0027 * z,
      word: null,
      seen: 1,
      rough: 0,
      tall: 0, // how far a strip of mist hangs down, or how much of a summit is left undyed
      lit: 0.25 + 0.75 * smooth(1.5, 10, as), // how much of the sky finds it, down in the valley
      peak: [0, 0, 1], // a summit: where, how high, how far down to its foot
      shelf: null, // from, to, how high, how soft: a level place, for words
      shape: [0, 0, 0, 0],
      more: [0, 0], // what a kind of sheet needs besides
      stains: 0, // white cloth that takes the colour thrown at it
      down: 0, // how far it has been let down
      touch: { x: 0, y: 0, by: 0, wide: 1, to: 0 },
      ...more,
    };
    s.lumps = Math.min(1.7, Math.max(0.24, 8.5 / as)); // far cloth has further between its folds
    s.tall *= more.muslin ? 1 : z;
    s.rough *= z;
    s.peak = [eye[0] + s.peak[0] * z, s.peak[1] * z, s.peak[2] * z];
    s.touch.wide = Math.max(0.35, 0.11 * z);
    this.list.push(s);
    return s;
  }
  // the crest of a sheet at x
  crest(s, x) {
    const u = ((((x - s.off) / s.wide) % 1) + 1) % 1;
    const i = u * ACROSS - 0.5;
    const at = (k) => this.score.data[s.line * ACROSS + ((k + ACROSS) % ACROSS)];
    const f = i - Math.floor(i);
    const l = s.amp * (at(Math.floor(i)) * (1 - f) + at(Math.floor(i) + 1) * f);
    const v = Math.abs(x - s.peak[0]) / Math.abs(s.peak[2]);
    let h = s.base - s.down + l;
    h += s.peak[2] < 0 ? s.peak[1] * Math.min(v * v, 1.6) : s.peak[1] * Math.max(0, 1 - v) ** 1.45;
    if (s.shelf) {
      const [from, to, high, soft] = s.shelf;
      const k = smooth(from - soft, from + soft, x) * (1 - smooth(to - soft, to + soft, x));
      h += (high - s.down + l * 0.35 - h) * k;
    }
    if (s.rough) {
      const t = (x - s.off) / s.wide;
      const n = this.score.swell;
      h +=
        (n(t * 0.9 + s.seed, s.seed * 3.7) - 0.5) * s.rough +
        (n(t * 4.1, s.seed * 1.7) - 0.5) * s.rough * 0.22;
    }
    return h;
  }
  // a sheet the eye is about to pass goes down until it slides by just underneath
  makeRoom(s, eye, much) {
    const far = s.z - eye[2];
    if (far <= 0 || far > WAY || !much) return 0;
    if (s.kind === KIND.piece || s.kind === KIND.folding)
      return Math.max(0, s.shape[1] + s.shape[3] - eye[1] + CLEAR) * smooth(WAY * 0.9, 1, far) * much;
    let high = this.crest(s, eye[0]);
    for (const by of [-0.35, 0.35]) high = Math.max(high, this.crest(s, eye[0] + by * Math.min(1, far)));
    if (s.word) high = Math.max(high, s.word[2] + s.stand * s.more[1]);
    if (s.kind === KIND.houses) high += s.shape[1] * 1.7;
    return (
      Math.max(0, high - (eye[1] - CLEAR)) *
      (s.close ? smooth(0.62, 0.2, far) : smooth(WAY, 0.75, far)) *
      much
    );
  }
  // everything as numbers for the picture, nearest sheet first: only what is in front of the eye and to be seen at all
  table(eye) {
    const seen = this.list.filter((s) => s.seen > 0.004 && s.z > eye[2] + 0.05).sort((a, b) => a.z - b.z);
    const out = (this.out ??= new Float32Array(this.list.length * TEXELS * 4));
    out.fill(0);
    seen.forEach((s, i) => {
      const down = s.down;
      const lift = s.touch;
      const loose = s.kind === KIND.piece || s.kind === KIND.folding;
      const figures = s.kind === KIND.figures;
      const shape =
        loose || figures
          ? [s.shape[0], s.shape[1] - down, s.shape[2], s.shape[3]]
          : s.word || s.kind === KIND.houses
            ? s.shape
            : s.shelf
              ? [s.shelf[0], s.shelf[1], s.shelf[2] - down, s.shelf[3]]
              : [0, 0, 0, 0];
      const top = loose
        ? s.shape[1] + s.shape[3] * 1.05 + (s.kind === KIND.folding ? 9 : 0)
        : figures
          ? s.shape[1] + s.shape[3]
          : Math.max(
              s.base +
                s.amp * (this.high[s.line] ?? 0) +
                (s.peak[2] < 0 ? s.peak[1] * 1.6 : Math.max(0, s.peak[1])) +
                s.rough * 0.7 +
                (s.kind === KIND.houses ? s.shape[1] * 1.9 : 0),
              s.shelf ? s.shelf[2] + s.amp * (this.high[s.line] ?? 0) * 0.4 + s.rough * 0.7 : -1e9,
              s.word ? s.word[2] + s.stand * 1.05 : -1e9,
            );
      out.set(
        [
          ...[s.z, s.base - down, s.amp, s.wide],
          ...[s.off, ((s.line ?? 0) + 0.5) / this.rows, s.seed, s.fold],
          ...s.dye,
          ...[s.muslin, s.print, s.gold, s.thread],
          ...(s.word ? [s.word[0], s.word[1], s.word[2] - down, s.word[3]] : [-1, 0, 0, 1]),
          ...[s.seen, s.rough, s.tall, s.lit],
          ...s.peak,
          s.lumps,
          ...shape,
          ...[
            s.kind,
            s.stains || s.more[0],
            s.more[1],
            top - down + clamp(lift.by) * lift.wide * 0.35 + 0.05,
          ],
          ...[lift.x, lift.y, lift.by, lift.wide],
        ],
        i * TEXELS * 4,
      );
    });
    this.shown = seen;
    return { data: out, count: seen.length };
  }
}
