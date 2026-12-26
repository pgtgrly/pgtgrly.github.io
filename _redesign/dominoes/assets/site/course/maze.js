/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The search: paths of stones with many ways round. The wave tries all of them at once, and the way that gets there lies down in another colour.
import { PITCH } from '../topple.js';
import { rng } from '../kit/shape.js';
import { code } from './ink.js';

export const CELL = 0.18; // from one crossing to the next, in metres: six stones
const STEPS = Math.round(CELL / PITCH);

/* a net of crossings: every one is reached, and some ways are joined up again */
function net(cols, rows, seed) {
  const r = rng(seed);
  const next = Array.from({ length: cols * rows }, () => []);
  const join = (a, b) => (next[a].push(b), next[b].push(a));
  const beside = (i) => {
    const [x, y] = [i % cols, Math.floor(i / cols)];
    return [x > 0 && i - 1, x < cols - 1 && i + 1, y > 0 && i - cols, y < rows - 1 && i + cols].filter(
      (v) => v !== false,
    );
  };
  const been = new Uint8Array(cols * rows);
  const stack = [0];
  been[0] = 1;
  while (stack.length) {
    const here = stack.at(-1);
    const free = beside(here).filter((v) => !been[v]);
    if (!free.length) {
      // a dead end opens into a neighbour now and then
      if (next[here].length === 1 && r() < 0.45) {
        const other = beside(here).filter((v) => !next[here].includes(v));
        if (other.length) join(here, other[Math.floor(r() * other.length)]);
      }
      stack.pop();
      continue;
    }
    const to = free[Math.floor(r() * free.length)];
    join(here, to);
    been[to] = 1;
    stack.push(to);
  }
  return next;
}

/* cols by rows crossings with the first at x0, z0. In at the crossing `start`, out at `goal`; both are [column, row] */
export function maze(set, { x0, z0, cols, rows, start, goal, from, seed }) {
  const next = net(cols, rows, seed);
  const spot = (i) => [x0 + (i % cols) * CELL, z0 + Math.floor(i / cols) * CELL];
  const [s, g] = [start, goal].map(([x, y]) => y * cols + x);
  const time = new Float32Array(cols * rows).fill(1e9);
  const before = new Int32Array(cols * rows).fill(-1);
  const queue = [s];
  time[s] = 0;
  for (let q = 0; q < queue.length; q++)
    for (const n of next[queue[q]])
      if (time[n] > 1e8) {
        time[n] = time[queue[q]] + STEPS;
        before[n] = queue[q];
        queue.push(n);
      }
  const found = new Set();
  const way = [];
  for (let i = g; i >= 0; i = before[i]) {
    way.unshift(i);
    if (before[i] >= 0) found.add(`${before[i]},${i}`);
  }
  let end = 0;
  const put = (a, b, k, t, turn, right) => {
    const [p, q] = [spot(a), spot(b)];
    set.add(
      p[0] + ((q[0] - p[0]) * k) / STEPS,
      0,
      p[1] + ((q[1] - p[1]) * k) / STEPS,
      turn,
      from + t,
      99,
      -0.12,
      code('navy'),
      code(right ? 'red' : 'sky'),
    );
    end = Math.max(end, t);
  };
  for (let a = 0; a < next.length; a++)
    for (const b of next[a]) {
      if (b < a) continue;
      const right = found.has(`${a},${b}`) || found.has(`${b},${a}`);
      const [p, q] = [spot(a), spot(b)];
      const turn = Math.atan2(q[0] - p[0], q[1] - p[1]);
      for (let k = 1; k < STEPS; k++) {
        const [one, two] = [time[a] + k, time[b] + STEPS - k];
        if (one <= two) put(a, b, k, one, turn, right);
        else put(a, b, k, two, turn + Math.PI, right);
      }
    }
  // the crossings: each one stands across the way the wave comes in
  const on = new Set(way);
  for (let i = 0; i < next.length; i++) {
    const from_ = before[i] < 0 ? i : before[i];
    const [p, q] = [spot(from_), spot(i)];
    const turn = before[i] < 0 ? Math.PI / 2 : Math.atan2(q[0] - p[0], q[1] - p[1]);
    put(i, i, 0, time[i], turn, on.has(i));
  }
  return { found: from + time[g], end: from + end, way: way.map(spot) };
}
