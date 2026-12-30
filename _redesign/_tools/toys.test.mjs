/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Do the four toys keep their promises? No browser: node --test _redesign/_tools/toys.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toyFor } from '../_base/assets/site/toys/toy.js';
import { after } from '../_base/assets/site/toys/crowd.js';
import { WALL } from '../_base/assets/site/toys/grains.js';
import { STEP } from '../_base/assets/site/toys/play.js';

const MOTIONS = ['pop', 'attract', 'orbit', 'pour'];
const ROOMS = [
  [360, 480],
  [900, 420],
  [320, 640],
];
const make = (motion, options = {}) =>
  toyFor(
    { motion, guest: motion === 'pop' ? 'fizz' : '' },
    { pair: ['CAT', 'CATER'], room: [360, 480], seed: 3, ...options },
  );
// Scroll through the whole stop in `seconds`, `each` seconds from picture to picture.
function scroll(toy, seconds, each, see = () => {}) {
  for (let t = 0; t < seconds; t += each) {
    toy.go(Math.min(1, (t + each) / seconds), 1.6 / seconds);
    toy.step(each);
    see(toy, t);
  }
}

test('every toy: the same seed plays the same game, at any number of pictures a second', () => {
  for (const motion of MOTIONS) {
    const [a, b] = [make(motion), make(motion)];
    for (let i = 0; i < 240; i++) a.step(1 / 60);
    for (let i = 0; i < 120; i++) b.step(1 / 30);
    a.step(1e-9);
    assert.deepEqual([...a.now].slice(0, 400), [...b.now].slice(0, 400), motion);
  }
});

test('every toy: at most 240 bodies, all of them real numbers, and something moves within a second', () => {
  for (const motion of MOTIONS)
    for (const room of ROOMS)
      for (const level of ['full', 'light']) {
        const toy = make(motion, { room, level });
        toy.step(STEP);
        const before = [...toy.bodies];
        let most = 0;
        scroll(toy, 6, 1 / 60, () => {
          most = Math.max(most, toy.bodies.length / 8);
          assert(toy.bodies.every(Number.isFinite), motion);
          assert.equal(toy.who.length * 8, toy.bodies.length);
        });
        assert(most > 0 && most <= 240, `${motion} ${most}`);
        const second = make(motion, { room, level });
        for (let i = 0; i < 60; i++) second.step(1 / 60);
        assert.notDeepEqual([...second.bodies].slice(0, before.length), before, motion);
      }
});

test('every toy: a tap answers within a tenth of a second, wherever and whenever it comes', () => {
  for (const motion of MOTIONS)
    for (let seed = 1; seed < 30; seed++) {
      const [tapped, left] = [make(motion, { seed }), make(motion, { seed })];
      for (const toy of [tapped, left]) for (let i = 0; i < seed * 7; i++) toy.step(1 / 30);
      tapped.tap(0.3 + (seed % 5) / 10, 0.25 + (seed % 7) / 10);
      const heard = [];
      for (const toy of [tapped, left])
        for (let i = 0; i < 3; i++) {
          toy.step(1 / 30);
          if (toy === tapped) heard.push(...toy.events.map((e) => e.what));
        }
      const same =
        tapped.bodies.length === left.bodies.length && tapped.bodies.every((v, i) => v === left.bodies[i]);
      assert(!same || (tapped.force && heard.includes('pop')), `${motion}, seed ${seed}`);
    }
});

test('every toy: what the last one left is gone after 0.6 seconds', () => {
  for (const old of MOTIONS)
    for (const motion of MOTIONS) {
      const before = make(old);
      before.settle();
      const toy = make(motion, { after: before });
      assert(toy.left.length > 0, `${old} leaves nothing for ${motion}`);
      assert.equal(toy.leftKind, before.name);
      for (let i = 0; i < 19; i++) toy.step(STEP);
      assert.equal(toy.left.length, 0);
    }
});

test('every toy: another shape of the room, and a very late picture, break nothing', () => {
  for (const motion of MOTIONS) {
    const toy = make(motion);
    for (let i = 0; i < 90; i++) toy.step(STEP);
    toy.fit([800, 300]);
    toy.step(9);
    for (let i = 0; i < 200; i++) toy.step(STEP);
    assert(toy.bodies.every(Number.isFinite));
  }
});

test('fall: the word reads in the right order, and without a tap the long one goes off before the stop ends', () => {
  const pairs = [
    ['CAT', 'CATER'],
    ['PI', 'PIANO'],
    ['HALL', 'HALLWAY'],
    ['SEA', 'SEASHELL'],
    ['MINT', 'MINTY'],
  ];
  for (const pair of pairs)
    for (const seconds of [0.2, 0.7, 1.5, 3, 6, 12])
      for (const seed of [1, 2, 3]) {
        const toy = make('pop', { pair, seed });
        const pops = [];
        let word = '';
        scroll(toy, seconds, 1 / 60, () => {
          for (const e of toy.events) if (e.what === 'pop') pops.push([e.power, word]);
          word = toy.word;
          assert(pair[1].startsWith(word), `${word} on the way to ${pair[1]}`);
        });
        assert(pops.length, `${pair[1]} in ${seconds} s`);
        assert(pops.every(([power]) => power === 4));
      }
});

test('fall: a tap takes the short word with a quarter of the power, and plain blocks stand in for no word', () => {
  const toy = make('pop');
  while (toy.word !== 'CAT') toy.step(STEP);
  toy.tap(0.5, 0.5);
  toy.step(STEP);
  assert.deepEqual(
    toy.events.map((e) => [e.what, e.power]),
    [['pop', 1]],
  );
  const plain = toyFor({ motion: 'pop' }, { room: [1, 1] });
  assert.equal(plain.letters.join(''), '');
  plain.settle(100);
  assert(plain.bodies.length >= 24);
});

test('crowd: as many run out of a gate as it says, and nobody runs through a post', () => {
  const sets = [
    [['+10', 'x3'], 3],
    [['x2', 'x3'], 2],
    [['+5'], 4],
    [['x3'], 3],
    [
      [
        ['+10', '-4'],
        ['x3', '+5'],
      ],
      3,
    ],
    [['+20', '-8'], 2],
  ];
  for (const [gates, start] of sets)
    for (let seed = 1; seed <= 12; seed++) {
      const toy = make('attract', { gates, start, seed });
      const chain = toy.rows.reduce((list, g) => [...list, after(g.text, list.at(-1))], [start]);
      let checked = 0;
      for (let i = 0; i < 900; i++) {
        toy.go(0.1, i % 200 < 100 ? 0 : 1.2);
        if (i % 211 === 140) toy.tap(0.4, 0.4); // the magnet in the middle of it
        const z = [...toy.z];
        const group = [...toy.group];
        toy.step(STEP);
        for (const g of toy.groups)
          if (!g.through && !g.gone && g.row)
            (assert.equal(g.n, chain[g.row], `${gates} seed ${seed}`), checked++);
        for (let k = 0; k < toy.people; k++)
          for (const gate of toy.rows) {
            const far = gate.far * 6 * 1.3;
            if (group[k] < 0 || toy.group[k] < 0 || !(z[k] >= far && toy.z[k] < far)) continue;
            const x = (toy.x[k] / toy.half) * gate.side;
            assert(x > 0.02 && x < 0.98, `at ${x} of the opening, seed ${seed}`);
          }
      }
      assert(checked > 200, `${gates}`);
    }
});

test('crowd: the magnet gathers everyone, and all land where they can run on', () => {
  const toy = make('attract');
  for (let i = 0; i < 200; i++) toy.step(STEP);
  toy.tap(0.5, 0.4);
  for (let i = 0; i < 26; i++) toy.step(STEP);
  for (let k = 0; k < toy.people; k++)
    if (toy.group[k] >= 0) assert(Math.hypot(toy.ax[k] - toy.wide * 0.5, toy.ay[k] - 0.4) < 0.32);
  toy.tap(0.5, 0.4);
  const seen = [];
  for (let i = 0; i < 40; i++) (toy.step(STEP), seen.push(...toy.events.map((e) => e.what)));
  assert(seen.includes('fling') && seen.includes('land'));
  assert.equal(toy.force, null);
});

test('rim: the ball never leaves the ring and never sticks, in ten thousand steps from a hundred seeds', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const toy = make('orbit', { seed, room: ROOMS[seed % 3] });
    let since = 0;
    let caught = 0;
    for (let i = 0; i < 10000; i++) {
      toy.go(((i % 900) / 900) * 1, Math.sin(i / 70) * 2);
      if (i % 173 === 0) toy.tap(0.5, 0.5);
      toy.step(STEP);
      const { x, y } = toy.ball;
      assert(Math.hypot(x, y) <= toy.ring.r, `seed ${seed}, step ${i}`);
      since += STEP;
      for (const e of toy.events) if (e.what === 'bounce' && e.power === 1) ((since = 0), caught++);
      assert(since < 6, `seed ${seed}: not caught for six seconds at step ${i}`);
    }
    assert(caught > 300);
  }
});

test('rim: the crescent is under the ball each time it is caught', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const toy = make('orbit', { seed });
    const old = toy.caught;
    toy.caught = function () {
      const a = Math.atan2(this.ball.y, this.ball.x);
      const off = Math.atan2(Math.sin(a - this.paddle.angle), Math.cos(a - this.paddle.angle));
      assert(Math.abs(off) <= this.paddle.half, `off by ${off}`);
      old.call(this);
    };
    for (let i = 0; i < 2000; i++) {
      toy.go(0.2, Math.sin(i / 50) * 3);
      toy.step(STEP);
    }
  }
});

const lying = (toy) => toy.field.reduce((n, v) => n + (v > 0 && v !== WALL), 0);
test('grains: none is lost and none is made', () => {
  for (const level of ['full', 'light'])
    for (let seed = 1; seed <= 6; seed++) {
      const toy = make('pour', { seed, level });
      toy.wall(0.2, 0.6, 0.2, 0.04);
      for (let i = 0; i < 1500; i++) {
        toy.go((i % 500) / 500, Math.sin(i / 40) * 2);
        if (i % 90 === 50) toy.tap(((seed * 37 + i) % 100) / 100, ((i * 7) % 100) / 100);
        toy.step(STEP);
        if (i % 25) continue;
        assert.equal(lying(toy), toy.count);
        assert.equal(toy.count + toy.air.length, toy.poured - toy.drained);
      }
    }
});

test('grains: after the pouring stops nothing moves within three seconds, and the heap stands at about 34 degrees', () => {
  for (let seed = 1; seed <= 8; seed++) {
    const toy = make('pour', { seed, room: [500, 400] });
    for (let i = 0; i < 400; i++) toy.step(STEP);
    toy.closed = true;
    for (let i = 0; i < 90; i++) toy.step(STEP);
    assert.equal(toy.moving, 0, `seed ${seed}`);
    assert.equal(toy.air.length, 0);
    const high = Array.from({ length: toy.cols }, (_, x) => {
      let y = 0;
      while (y < toy.rows && !toy.field[y * toy.cols + x]) y++;
      return toy.rows - y;
    });
    for (let x = 0; x + 3 < toy.cols; x++) assert(Math.abs(high[x] - high[x + 3]) <= 3, `too steep at ${x}`);
  }
});

test('how long a step takes here (only a report: the promise is half a millisecond on an M2)', (t) => {
  for (const motion of MOTIONS) {
    const toy = make(motion);
    toy.settle(150);
    const from = performance.now();
    for (let i = 0; i < 600; i++) toy.step(STEP);
    t.diagnostic(`${motion}: ${((performance.now() - from) / 600).toFixed(3)} ms`);
  }
});
