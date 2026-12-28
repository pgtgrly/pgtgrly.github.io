/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { board } from './life-board.mjs';

function seed(value) {
  return () => ((value = Math.imul(value, 1664525) + 1013904223) >>> 0) / 4294967296;
}

// Reconstruct all layers by reading the same circular ranges as the GPU.
// This also catches duplicate uploads, stale history, and shifted generations.
function unpack(stack, n, depth) {
  const screens = Array.from({ length: depth }, () => new Uint8Array(n * n));
  let age = 0,
    top = 0;
  assert(stack.count <= stack.capacity);
  for (let i = 0; i < stack.count; i++) {
    const at = 3 * ((stack.head + i) % stack.capacity);
    const x = stack.data[at],
      y = stack.data[at + 1];
    const d = (stack.layer - stack.data[at + 2] + depth) % depth;
    assert(x < n && y < n && d >= age);
    assert.equal(screens[d][y * n + x], 0);
    screens[d][y * n + x] = 1;
    age = d;
    if (d === 0) top++;
  }
  assert.equal(stack.newest, top);
  return screens;
}

function reference(grid, n) {
  const next = new Uint8Array(n * n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      let count = 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          if (dx || dy) count += grid[((y + dy + n) % n) * n + ((x + dx + n) % n)];
        }
      const i = y * n + x;
      next[i] = Number(count === 3 || (grid[i] && count === 2));
    }
  return next;
}

for (const [n, depth] of [
  [40, 12],
  [60, 20],
]) {
  test(n + ' × ' + n + ' cells stay in order across buffer and generation wraparound', () => {
    const random = seed(132);
    let state = Uint8Array.from({ length: n * n }, () => Number(random() < 0.24));
    const stack = board(n, depth, seed(132));
    const history = [];
    let wraps = 0;
    for (let i = 1; i <= 280; i++) {
      state = reference(state, n);
      // The existing page scatters three seeds when the grid thins out.
      if (state.reduce((a, b) => a + b, 0) < n * n * 0.05) {
        for (let p = 0; p < 3; p++) {
          const x = Math.floor(random() * n),
            y = Math.floor(random() * n);
          const samples = [
            [
              [1, 0],
              [2, 1],
              [0, 2],
              [1, 2],
              [2, 2],
            ],
            [
              [1, 0],
              [2, 0],
              [0, 1],
              [1, 1],
              [1, 2],
            ],
            [
              [0, 1],
              [1, 1],
              [2, 1],
              [1, 0],
              [3, 0],
              [0, 2],
            ],
            [
              [0, 0],
              [1, 0],
              [2, 0],
              [2, 1],
              [1, 2],
            ],
          ];
          const points = samples[Math.floor(random() * 4)];
          const sign = random() < 0.5 ? -1 : 1;
          for (const [dx, dy] of points) state[((y + dy) % n) * n + ((x + sign * dx + n) % n)] = 1;
        }
      }
      history.unshift(state);
      if (i < depth) continue;
      if (i > depth) {
        history.pop();
        const oldHead = stack.head;
        stack.advance();
        if (stack.head > oldHead) wraps++;
      }
      assert.deepEqual(unpack(stack, n, depth), history);
    }
    assert(wraps > 0);
  });
  test(n + ' × ' + n + ' taps change only the newest generation', () => {
    const stack = board(n, depth, seed(113));
    const first = unpack(stack, n, depth);
    const top = first[0].slice();
    for (let x = -2; x < n + 2; x += 2) {
      stack.plant(x, n - 1);
      stack.plant(x, -1);
      stack.refresh();
      const result = unpack(stack, n, depth);
      assert.deepEqual(result.slice(1), first.slice(1));
      for (let i = 0; i < top.length; i++) assert(result[0][i] >= top[i]);
      top.set(result[0]);
    }
    assert.notDeepEqual(top, first[0]);
    stack.advance();
    const result = unpack(stack, n, depth);
    assert.deepEqual(result[1], top);
    assert.deepEqual(result[0], reference(top, n));
  });
}

test('an empty start is reseeded', () => {
  const stack = board(40, 12, () => 0.95);
  assert(stack.newest >= 5);
  unpack(stack, 40, 12);
});
