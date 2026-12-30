/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Does the name hold together? No browser: node --test _redesign/_tools/softname.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { softname } from '../_base/assets/site/stage/softname.js';

const run = (s, seconds, how, each = 1 / 30, see = () => {}) => {
  for (let t = 0; t < seconds; t += each) {
    s.step(each, how);
    see(s.told);
  }
};

test('ten soft letters fall, squash, get their shape back and lie still', () => {
  const s = softname({ most: 130 });
  const letters = Array.from({ length: 10 }, (_, i) => s.piece({ x: i * 60, y: 0, w: 40, h: 56 }));
  let lowest = 1,
    landed = 0;
  run(s, 6, { down: 1800, floor: 300, bounce: 0.2 }, 1 / 30, (told) => {
    landed += told.filter((e) => e.what === 'land').length;
    const p = letters[0],
      tall = s.y[p.at(1, 3)] - s.y[p.at(1, 0)];
    lowest = Math.min(lowest, tall / 56);
  });
  assert(landed > 0, 'the landing is told');
  assert(lowest < 0.93, `it squashes: ${lowest}`);
  for (const p of letters) {
    const tall = s.y[p.at(1, 3)] - s.y[p.at(1, 0)];
    assert(tall > 47 && tall < 57, `its height is back, but for its own weight: ${tall}`);
    assert(Math.abs(p.turn) < 0.05);
  }
  assert(s.resting);
});

test('a letter goes where it is wanted and stays there', () => {
  const s = softname();
  const p = s.piece({ x: 0, y: 0, w: 40, h: 56, turn: 1 });
  p.goal = { x: 200, y: -80, turn: 0 };
  run(s, 3);
  assert(Math.hypot(p.x - 200, p.y + 80) < 1 && Math.abs(p.turn) < 0.02, `${p.x} ${p.y} ${p.turn}`);
});

test('a rope hangs from both ends, no longer than it was, and a cord never pushes', () => {
  const s = softname();
  const r = s.rope([[0, 0], [200, 0], [300, 0]], { every: 10 }); // prettier-ignore
  s.heavy[r.points[0]] = s.heavy[r.points.at(-1)] = Infinity;
  s.x[r.points.at(-1)] = 200; // led nearer: it has to sag
  run(s, 5, { down: 900, drag: 2 });
  const middle = r.points[r.points.length >> 1];
  assert(s.y[middle] > 80 && s.y[middle] < 130, `it sags: ${s.y[middle]}`);
  for (const j of r.joints) assert(Math.hypot(s.x[j.a] - s.x[j.b], s.y[j.a] - s.y[j.b]) < j.long * 1.12);
});

test('a joint breaks when it is pulled too far, says so once, and mends when asked', () => {
  const s = softname();
  const [a, b] = [s.piece({ x: 0, y: 0, w: 40, h: 40 }), s.piece({ x: 50, y: 0, w: 40, h: 40 })];
  const j = s.join(a.at(2, 1), b.at(0, 1), { tears: 1.5 });
  const all = [];
  b.goal = { x: 300, y: 0 };
  a.goal = { x: 0, y: 0 };
  run(s, 1, {}, 1 / 30, (told) => all.push(...told));
  assert.equal(all.filter((e) => e.what === 'break').length, 1);
  assert(!j.whole);
  a.goal = b.goal = null;
  s.mend(j);
  run(s, 4, {}, 1 / 30, (told) => all.push(...told));
  assert(j.whole && all.at(-1).what === 'mend');
});

test('a cloth keeps its size in a storm, and the numbers are the same at 30 and at 60 pictures a second', () => {
  const make = (each) => {
    const s = softname();
    const c = s.cloth({ x: 0, y: 0, w: 220, h: 140, across: 12, down: 8 });
    for (let i = 0; i < 12; i++) s.heavy[c.at(i, 0)] = Infinity;
    for (let t = 0; t < 120; t++) {
      if (t % 20 === 0) s.push(0, 40, 160, 0, 0, 300);
      for (let k = 0; k < 1 / 30 / each; k++) s.step(each, { down: 600 });
    }
    return [s, c];
  };
  const [[s, c], [q]] = [make(1 / 30), make(1 / 60)];
  assert([...s.x, ...s.y, ...s.z].every(Number.isFinite));
  for (const j of c.joints.filter((j) => j.firm === 1))
    assert(Math.hypot(s.x[j.a] - s.x[j.b], s.y[j.a] - s.y[j.b], s.z[j.a] - s.z[j.b]) < j.long * 1.35);
  for (let i = 0; i < s.count(); i++) assert(Math.abs(s.x[i] - q.x[i]) < 0.5);
});
