/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ridges are the score. Each player's line, at its true pitch and time, is the top edge of a sheet of cloth.
// How it is played gives the ridge its shape: a flute goes over rounded hills, a plucked string jumps up a crag and sags away from it,
// drums are a line of trees.
import { music } from './tune.js';

export const ACROSS = 2048;
const OCTAVE = 1; // height of one octave, before a sheet scales it
const smoothed = (line, by) => {
  const out = new Float32Array(line.length);
  const n = line.length;
  // three boxes make a bell
  let from = line;
  for (let pass = 0; pass < 3; pass++) {
    let sum = 0;
    const r = Math.max(1, Math.round(by));
    for (let i = -r; i <= r; i++) sum += from[Math.max(0, Math.min(n - 1, i))];
    const to = pass === 2 ? out : new Float32Array(n);
    for (let i = 0; i < n; i++) {
      to[i] = sum / (2 * r + 1);
      sum += from[Math.min(n - 1, i + r + 1)] - from[Math.max(0, i - r)];
    }
    from = to;
  }
  return out;
};
// one player at one place: a height for each of ACROSS moments
function line(who, place, { sag = 0, fall = 1.4, soft = 0.3, floor = 55 }) {
  const part = music.parts.find((p) => p.who === who);
  const from = music.starts[place];
  const steps = (music.starts[place + 1] ?? music.long) - from;
  const long = 60 / music.bpm / 4;
  const out = new Float32Array(ACROSS);
  let [high, end, since, at] = [0, -1, 0, 0];
  for (let i = 0; i < ACROSS; i++) {
    const step = (i / ACROSS) * steps;
    if (Math.floor(step) !== at || !i) {
      at = Math.floor(step);
      const n = music.at(part, from + at);
      if (n) {
        const pitch = n.midi ?? n.midis?.at(-1);
        high = pitch ? (pitch - floor) / 12 : n.loud;
        end = at + n.len;
        since = step;
      }
    }
    const gone = Math.max(0, step - end) * long;
    out[i] = OCTAVE * (high - sag * (1 - Math.exp(-(step - since) * long * 1.6))) * Math.exp(-gone / fall);
  }
  return smoothed(out, (soft / (steps * long)) * ACROSS);
}

const PLAYED = {
  flute: { soft: 0.42, fall: 1.7, floor: 58 },
  lute: { sag: 0.42, soft: 0.1, fall: 1.1, floor: 55 },
  deep: { sag: 0.3, soft: 0.16, fall: 1.2, floor: 43 },
  horns: { soft: 1.1, fall: 2.4, floor: 43 },
  heel: { sag: 0.7, soft: 0.05, fall: 0.5 },
};
// All the lines somebody plays, one above the other, and which row each is in. Under every line lies the same line heard from far
// away, so that a phrase is one mountain and its notes are the shoulders of it.
export function score() {
  const rows = [];
  const row = {};
  for (const [who, how] of Object.entries(PLAYED))
    for (let place = 0; place < music.starts.length; place++) {
      const near = line(who, place, how);
      if (near.every((v) => Math.abs(v) < 0.01)) continue;
      const far = smoothed(near, ACROSS * 0.035);
      row[who + place] = rows.length;
      rows.push(near.map((v, i) => v * 0.42 + far[i] * 0.75));
    }
  // the end of a line runs back into its beginning, so that a sheet can be as wide as it likes
  for (const r of rows)
    for (let i = Math.floor(ACROSS * 0.9); i < ACROSS; i++) {
      const t = (i / ACROSS - 0.9) / 0.1;
      r[i] += (r[0] - r[i]) * t * t * (3 - 2 * t);
    }
  const data = new Float32Array(ACROSS * rows.length);
  rows.forEach((r, i) => data.set(r, i * ACROSS));
  return { data, rows: rows.length, row };
}
// how tall each letter of the name stands: the first notes of the tune, one to a letter
export function heights(words, talls, step) {
  const flute = music.parts.find((p) => p.who === 'flute');
  const notes = [];
  for (let i = music.starts[1]; notes.length < words.join('').length; i++) {
    const n = music.at(flute, i);
    if (n) notes.push(n.midi);
  }
  return words.map((w, n) => [...w].map(() => talls[n] * (1 + (notes.shift() - 62) * step)));
}
