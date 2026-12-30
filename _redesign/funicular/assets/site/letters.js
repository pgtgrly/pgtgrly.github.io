/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The outlines of the letters, taken from the typeface itself: a letter is painted small, and somebody walks round its edge.
const HIGH = 150, // dots from the foot of a capital to its head
  FACE = `880 ${HIGH}px "Big Shoulders", Impact, sans-serif`;
const kept = new Map();

// { loops, wide }: a capital is 1 high and stands on 0. What is solid lies to the left of the way
export function glyph(letter) {
  if (kept.has(letter)) return kept.get(letter);
  const sheet = document.createElement('canvas');
  sheet.width = HIGH * 1.4;
  sheet.height = HIGH * 1.5;
  const c = sheet.getContext('2d', { willReadFrequently: true });
  c.font = FACE;
  const m = c.measureText(letter),
    foot = HIGH * 1.15,
    left = 12;
  c.fillText(letter, left + m.actualBoundingBoxLeft, foot);
  const [W, H] = [sheet.width, sheet.height],
    px = c.getImageData(0, 0, W, H).data,
    ink = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : px[(y * W + x) * 4 + 3] / 255);
  sheet.width = 0;
  const cap = capital();
  const loops = walk(ink, W, H)
    .map((loop) => thin(loop, 0.42).map(([x, y]) => [(x + 0.5 - left) / cap, (foot - y - 0.5) / cap]))
    .filter((loop) => loop.length > 2);
  const out = { loops, wide: (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / cap };
  kept.set(letter, out);
  return out;
}
let caps = 0;
function capital() {
  if (caps) return caps;
  const c = document.createElement('canvas').getContext('2d');
  c.font = FACE;
  return (caps = c.measureText('H').actualBoundingBoxAscent);
}

// from square to square along the line where the ink is half as dark. The corners of a square are counted with the clock
function walk(ink, W, H) {
  const next = new Map();
  for (let y = -1; y < H; y++)
    for (let x = -1; x < W; x++) {
      const v = [ink(x, y), ink(x + 1, y), ink(x + 1, y + 1), ink(x, y + 1)],
        on = v.map((q) => q >= 0.5);
      if (on.every((q) => q === on[0])) continue;
      const cut = (i) => {
        const j = (i + 1) % 4,
          t = (0.5 - v[i]) / (v[j] - v[i]);
        return [
          [x + t, y],
          [x + 1, y + t],
          [x + 1 - t, y + 1],
          [x, y + 1 - t],
        ][i];
      };
      // the same side of two squares has one number
      const side = (i) =>
        [
          [x, y, 0],
          [x + 1, y, 1],
          [x, y + 1, 0],
          [x, y, 1],
        ][i].reduce((s, q) => s * 1024 + q + 2, 0);
      for (let i = 0; i < 4; i++) {
        if (on[i] || !on[(i + 1) % 4]) continue;
        let j = i;
        do j = (j + 1) % 4;
        while (!on[j] || on[(j + 1) % 4]);
        next.set(side(i), { from: cut(i), to: side(j) });
      }
    }
  const loops = [];
  while (next.size) {
    const loop = [];
    let [k] = next.keys();
    while (next.has(k)) {
      const { from, to } = next.get(k);
      next.delete(k);
      loop.push(from);
      k = to;
    }
    loops.push(loop);
  }
  return loops;
}
// leaves out what lies on a straight line
function thin(loop, most) {
  const keep = new Uint8Array(loop.length);
  const go = (a, b) => {
    let far = 0,
      at = -1;
    const [p, q] = [loop[a], loop[b % loop.length]],
      long = Math.hypot(q[0] - p[0], q[1] - p[1]);
    for (let i = a + 1; i < b; i++) {
      const [x, y] = loop[i],
        d =
          long < 1e-6
            ? Math.hypot(x - p[0], y - p[1])
            : Math.abs((q[0] - p[0]) * (p[1] - y) - (p[0] - x) * (q[1] - p[1])) / long;
      if (d > far) [far, at] = [d, i];
    }
    if (far > most) {
      keep[at] = 1;
      go(a, at);
      go(at, b);
    }
  };
  const half = loop.length >> 1;
  keep[0] = keep[half] = 1;
  go(0, half);
  go(half, loop.length);
  return loop.filter((_, i) => keep[i]);
}
