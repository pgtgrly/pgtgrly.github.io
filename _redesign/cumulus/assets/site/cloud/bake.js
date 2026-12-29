/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Away from the page: turns words and clouds into blocks of numbers.
import { wordPuffs, roomOf } from './puffs.js';
import { distances, carve, lee } from './grid.js';
import { billow } from './billow.js';
import { KINDS } from './heaps.js';
import { skies } from '../sky.js';

const FINE = 50; // numbers for each unit
const PAD = { side: 0.8, above: 0.6, deep: 0.56 };

/** The words of the name, each { word, tall, bank, thick, seed }, behind each other in one block: how far from the edge, and which side of the wind. */
function name({ list, lean }) {
  const fine = lean ? 34 : FINE;
  const made = list.map((w) => wordPuffs(w.word, w));
  const under = Math.max(...list.map((w) => w.bank)) + 0.6;
  const tall = Math.max(...list.map((w) => w.tall));
  const size = [Math.max(...made.map((m) => m.wide)) + PAD.side * 2, tall + PAD.above + under, PAD.deep * 2];
  const n = size.map((v) => Math.round((v * fine) / 4) * 4);
  const box = { min: [-size[0] / 2, -under, -PAD.deep], size };
  const layer = n[0] * n[1] * n[2];
  const out = new Float32Array(layer * made.length * 2);
  made.forEach((m, i) => {
    const d = distances(m.puffs, box, n, { near: 2.2 });
    carve(d, box, n, roomOf(list[i].word, list[i].tall, list[i].thick, list[i].gap));
    const side = lee(d, n, Math.round(fine / 10), size[0] / n[0]);
    for (let k = 0, at = layer * i * 2; k < layer; k++, at += 2) {
      out[at] = d[k];
      out[at + 1] = side[k];
    }
  });
  return { d: out, n: [n[0], n[1], n[2] * made.length], size, min: box.min, wide: made.map((m) => m.wide) };
}

const SLICE = 0.5; // units
/** The room a cloud takes, slice by slice from front to back: [[z, lowest, highest, furthest left, furthest right], …]. */
function hull(puffs) {
  const slices = {};
  for (let p = 0; p < puffs.length; p += 4) {
    const [x, y, z, r] = [puffs[p], puffs[p + 1], puffs[p + 2], puffs[p + 3]];
    const n = Math.round(z / SLICE);
    const s = (slices[n] ??= [n * SLICE, y, y, x, x]);
    [y - r, y + r, x - r, x + r].forEach(
      (v, i) => (s[i + 1] = i % 2 ? Math.max(s[i + 1], v) : Math.min(s[i + 1], v)),
    );
  }
  return Object.values(slices);
}

/** One of the clouds that become sheets. */
function cloud({ kind, i = 0, lean }) {
  const { puffs, box, n: full, wrap = false, ground } = KINDS[kind](i);
  const n = lean ? full.map((v) => Math.max(12, Math.round((v * 0.72) / 4) * 4)) : full;
  return {
    d: distances(puffs, box, n, { wrap, blend: 0.07, reach: 0.5 }),
    n,
    min: box.min,
    size: box.size,
    wrap,
    ground,
    hull: hull(puffs),
  };
}

const JOBS = {
  name,
  cloud,
  billow: ({ side }) => ({ d: billow(side) }),
  skies: ({ hours, high, turn }) => ({ made: skies(hours, high, turn) }),
};
self.onmessage = ({ data: { what, ...rest } }) => {
  const made = JOBS[what](rest);
  const transfer = made.d ? [made.d.buffer] : Object.values(made.made).map((s) => s.data.buffer);
  self.postMessage(made, transfer);
};
