/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// When does the iron get where? The channels and moulds of one box are a map of small squares. The iron comes in at one of
// them and always takes the lowest free one next, so it falls, runs along the ground, and rises in whatever is hollow, in
// all of it at once. What is far from the inlet lags behind a little: that makes the letters fill one after another.
//
//   flood({ w, h, map }, [{ from: [x, y], to: [x, y], secs, lag }, …])
//     map     one byte for each square: 0 sand, 1 what belongs to the first region, 2 to the second …
//     later   on a region: it lies behind a plug, so it doesn't count for how long it all takes
//     gives   Float32Array, four numbers each: when (seconds), how much of the stream goes on through here for ever, and
//             which way it runs (x, y)
//
// It is the only place that knows when a square is filled. The shaders compare that with the clock.
const LATE = 1e4;

// the lowest number first
function heap() {
  const keys = [],
    who = [];
  const swap = (a, b) => {
    [keys[a], keys[b]] = [keys[b], keys[a]];
    [who[a], who[b]] = [who[b], who[a]];
  };
  return {
    get size() {
      return who.length;
    },
    put(key, i) {
      let at = who.push(i) - 1;
      keys.push(key);
      for (let up = (at - 1) >> 1; at && keys[up] > keys[at]; at = up, up = (at - 1) >> 1) swap(at, up);
    },
    take() {
      const top = who[0],
        [key, i] = [keys.pop(), who.pop()];
      if (who.length) {
        [keys[0], who[0]] = [key, i];
        for (let at = 0, low; ; at = low) {
          low = at;
          for (const k of [2 * at + 1, 2 * at + 2]) if (k < who.length && keys[k] < keys[low]) low = k;
          if (low === at) break;
          swap(at, low);
        }
      }
      return top;
    },
  };
}

export function* flood({ w, h, map }, regions) {
  const n = w * h,
    out = new Float32Array(n * 4),
    when = new Float32Array(n).fill(LATE),
    long = new Float32Array(n),
    before = new Int32Array(n).fill(-1);
  const nearest = ([x, y], r) => {
    let best = -1,
      far = 1e9;
    for (let i = 0; i < n; i++) {
      if (map[i] !== r) continue;
      const d = ((i % w) - x) ** 2 + (((i / w) | 0) - y) ** 2;
      if (d < far) [best, far] = [i, d];
    }
    return best;
  };
  let clock = 0;
  for (const [k, { from, to, secs, lag = 0.3, via, later }] of regions.entries()) {
    const r = k + 1,
      start = nearest(from, r);
    if (start < 0) continue;
    const queue = heap(),
      seen = new Uint8Array(n),
      order = [];
    seen[start] = 1;
    queue.put(0, start);
    while (queue.size) {
      const i = queue.take(),
        x = i % w,
        y = (i / w) | 0;
      order.push(i);
      for (const [dx, dy] of [
        [0, 1],
        [-1, 0],
        [1, 0],
        [0, -1],
      ]) {
        // prettier-ignore
        const j = i + dx + dy * w;
        if (x + dx < 0 || x + dx >= w || y + dy < 0 || y + dy >= h || seen[j] || map[j] !== r) continue;
        seen[j] = 1;
        before[j] = i;
        long[j] = long[i] + 1;
        queue.put(-(y + dy) + lag * long[j], j);
      }
    }
    yield;
    order.forEach((i, q) => (when[i] = clock + (secs * q) / order.length));
    // parts of a shape that hang together with nothing are fed from behind, when the iron stands next to them
    for (let i = n - 1; i >= 0; i--) {
      if (map[i] !== r || seen[i]) continue;
      const part = [i];
      seen[i] = 1;
      for (let q = 0; q < part.length; q++)
        for (const j of [part[q] - 1, part[q] + 1, part[q] - w, part[q] + w])
          if (j >= 0 && j < n && map[j] === r && !seen[j] && Math.abs((j % w) - (part[q] % w)) < 2) {
            seen[j] = 1;
            part.push(j);
          }
      let near = start,
        far = 1e9;
      for (const j of order) {
        const d = ((j % w) - (i % w)) ** 2 + (((j / w) | 0) - ((i / w) | 0)) ** 2;
        if (d < far) [near, far] = [j, d];
      }
      part.sort((a, b) => b - a);
      part.forEach((j, q) => (when[j] = Math.min(clock + secs, when[near] + (secs * (q + 1)) / (part.length + order.length * 0.6)))); // prettier-ignore
    }
    // the way that the iron goes on taking once everything is full
    if (to) {
      const drain = (goal) => {
        for (let i = nearest(goal, r); i >= 0 && i !== start; i = before[i]) out[i * 4 + 1] = 1;
      };
      drain(to);
      for (const q of via ?? []) drain(q);
    }
    if (!later) clock += secs;
    yield;
  }
  for (let i = 0; i < n; i++) {
    const b = before[i];
    out[i * 4] = when[i];
    if (b >= 0) {
      out[i * 4 + 2] = Math.sign((i % w) - (b % w)) * (Math.abs(i - b) < w ? 1 : 0);
      out[i * 4 + 3] = i - b >= w ? 1 : b - i >= w ? -1 : 0;
    }
  }
  yield;
  // the sand next to a mould gets the numbers of its neighbours, because the card looks between the squares
  for (let turn = 0; turn < 3; turn++) {
    const more = [];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (when[i] < LATE) continue;
        let [t, p, a, b, m] = [0, 0, 0, 0, 0];
        for (let dy = -1; dy < 2; dy++)
          for (let dx = -1; dx < 2; dx++) {
            const j = i + dy * w + dx;
            if (x + dx < 0 || x + dx >= w || j < 0 || j >= n || when[j] >= LATE) continue;
            t += out[j * 4];
            p += out[j * 4 + 1];
            a += out[j * 4 + 2];
            b += out[j * 4 + 3];
            m++;
          }
        if (m) more.push([i, t / m, (p / m) * 0.7, a / m, b / m]);
      }
    for (const [i, ...v] of more) {
      out.set(v, i * 4);
      when[i] = v[0];
    }
    yield;
  }
  yield;
  // the stream is as wide as three squares, and turns its corners softly
  const soft = out.slice();
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (when[i] >= LATE) continue;
      for (let k = 1; k < 4; k++) {
        let s = 0,
          m = 0;
        for (let dy = -1; dy < 2; dy++)
          for (let dx = -1; dx < 2; dx++) {
            const j = i + dy * w + dx,
              f = dx && dy ? 1 : dx || dy ? 2 : 4;
            if (when[j] >= LATE) continue;
            s += out[j * 4 + k] * f;
            m += f;
          }
        soft[i * 4 + k] = s / m;
      }
    }
  return { data: soft, secs: clock };
}
