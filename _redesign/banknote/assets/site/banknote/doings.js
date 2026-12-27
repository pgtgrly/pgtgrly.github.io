/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the buttons do, and what the note remembers of it until the next visit.
import { any, note, still, stops } from './note.js';
import { FO, crease } from './folding.js';
import { live, plans } from './scenes.js';
import { keep } from './memory.js';
import { say } from './sound.js';

export const DO = {
  turn() {
    const n = (Math.round(note.uAim) + 1) % stops.length;
    scrollTo({ top: note.path[n].top, behavior: still ? 'instant' : 'smooth' });
  },
  fold() {
    if (note.act) return;
    const c = crease();
    note.act = { name: 'fold', t: 0, ...c };
    c.F.forEach((f, i) => FO.F.set(f, i * 4));
    if (still) {
      note.creases = c.lines;
      note.act = null;
      return note.again();
    }
    say.paper(0.7);
  },
  crumple() {
    if (note.act) return;
    if (still) {
      note.worn = 1;
      return note.again();
    }
    note.act = { name: 'crumple', t: 0 };
    say.paper(1);
  },
  spill(x, y) {
    const R = (note.tiny ? 74 : 118) * (0.8 + any() * 0.5),
      px = x ?? (any() - 0.5) * note.NW * 0.7,
      py = y ?? (any() - 0.5) * note.NH * 0.6;
    for (const [a, b, r] of [
      [0, 0, 1],
      [1.5 + any() * 0.4, any() - 0.5, 0.18 + any() * 0.1],
      [-0.6 - any(), 1.1, 0.1 + any() * 0.12],
    ])
      note.spills.push({ x: px + a * R, y: py + b * R, R: R * r, s: any(), t: still ? 9 : 0 });
    while (note.spills.length > 6) note.spills.shift();
    say.drip();
    note.again();
    keep();
  },
  print() {
    const l = live(5);
    l.run = 3.4;
    note.seed = note.seed + 7;
    say.print();
    if (still) {
      note.worn = 0;
      note.spills = [];
      note.creases = [];
      plans();
      return note.again();
    }
    if (note.sweep) return;
    note.sweep = { t: 0 };
    keep(true);
  },
  bomb() {
    const s = live(1);
    if (s.light(still)) note.again();
  },
};
