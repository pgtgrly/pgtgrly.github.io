/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Only the top generation needs a full grid. Older cells occupy one
// circular buffer, three bytes per live cell (column, row, generation).
const patterns = [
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

export function board(side, layers, random = Math.random) {
  const area = side * side,
    capacity = area * layers;
  let cells = new Uint8Array(area),
    next = new Uint8Array(area);
  const before = new Uint8Array(side),
    after = new Uint8Array(side);
  for (let i = 0; i < side; i++) {
    before[i] = i === 0 ? side - 1 : i - 1;
    after[i] = i + 1 === side ? 0 : i + 1;
  }
  for (let i = 0; i < area; i++) cells[i] = random() < 0.24 ? 1 : 0;

  // Precompute three-row sums so neighbours are read in order. The
  // boundary indices wrap both edges, as in a toroidal Life universe.
  const columns = new Uint8Array(side);
  let alive = 0;
  function step() {
    alive = 0;
    for (let y = 0; y < side; y++) {
      const a = before[y] * side,
        b = y * side,
        c = after[y] * side;
      for (let x = 0; x < side; x++) columns[x] = cells[a + x] + cells[b + x] + cells[c + x];
      for (let x = 0; x < side; x++) {
        const i = b + x;
        const total = columns[before[x]] + columns[x] + columns[after[x]];
        // Three including the centre always lives. Four needs a live centre.
        const value = total === 3 ? 1 : total === 4 ? cells[i] : 0;
        next[i] = value;
        alive += value;
      }
    }
    const old = cells;
    cells = next;
    next = old;
  }
  function plant(x, y) {
    const pattern = patterns[Math.floor(random() * patterns.length)];
    const sign = random() < 0.5 ? -1 : 1;
    for (const [dx, dy] of pattern) {
      const i = ((y + dy + side) % side) * side + ((x + dx * sign + side) % side);
      if (!cells[i]) {
        cells[i] = 1;
        alive++;
      }
    }
  }

  const data = new Uint8Array(capacity * 3);
  const sizes = new Uint16Array(layers);
  const stack = { data, capacity, head: 0, count: 0, layer: 0, newest: 0, advance, plant, refresh };
  function record() {
    // Prepend the newest layer. Nothing else needs moving or recolouring.
    stack.head = (stack.head + capacity - alive) % capacity;
    stack.count += alive;
    sizes[stack.layer] = stack.newest = alive;
    let at = stack.head * 3;
    for (let y = 0, i = 0; y < side; y++) {
      for (let x = 0; x < side; x++, i++) {
        if (cells[i]) {
          data[at++] = x;
          data[at++] = y;
          data[at++] = stack.layer;
          if (at === data.length) at = 0;
        }
      }
    }
  }
  function advance() {
    step();
    if (alive < area * 0.05) {
      for (let i = 0; i < 3; i++) plant(Math.floor(random() * side), Math.floor(random() * side));
    }
    stack.layer = (stack.layer + 1) % layers;
    stack.count -= sizes[stack.layer];
    record();
  }
  function refresh() {
    // Replace just the top when a visitor taps, even while paused.
    stack.head = (stack.head + stack.newest) % capacity;
    stack.count -= stack.newest;
    record();
  }
  for (let i = 0; i < layers; i++) advance();
  return stack;
}
