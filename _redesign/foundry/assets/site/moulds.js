/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is cut into the sand, box by box: the letters of the name, and the channels that lead to them. Everything is in px of
// its own box. A region is what fills in one go: how it is drawn, where the iron comes in, where it goes on, and how long that
// takes.

const line = (places, wide) => (c) => {
  c.lineWidth = wide;
  c.beginPath();
  places.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
};
const all = (list) => (c) => list.forEach((f) => f(c));

// the letters of a word as they stand in the heading, and where they touch the ground
export function word(marks, face) {
  const draw = (c) => {
    for (const m of marks) {
      c.save();
      c.translate(m.x, m.base);
      c.scale(1, m.tall);
      c.font = `900 ${m.size}px ${face}`;
      c.fillText(m.q, 0, 0);
      c.restore();
    }
  };
  const [x0, x1] = [marks[0].x, marks.at(-1).x + marks.at(-1).w],
    base = marks[0].base,
    top = base - marks[0].high;
  const w = Math.ceil(x1 - x0) + 8,
    c = Object.assign(document.createElement('canvas'), { width: w, height: 3 }).getContext('2d', { willReadFrequently: true }); // prettier-ignore
  c.translate(4 - x0, 5 - base);
  draw(c);
  const { data } = c.getImageData(0, 1, w, 1),
    feet = [];
  for (let x = 0, from = -1; x <= w; x++) {
    const ink = x < w && data[x * 4 + 3] > 128;
    if (ink && from < 0) from = x;
    if (!ink && from >= 0) {
      if (x - from > 3) feet.push([x0 - 4 + (from + x) / 2, x - from]);
      from = -1;
    }
  }
  return { draw, x0, x1, base, top, feet, marks };
}

// iron comes in at `cup`, runs over the first word to its left side, through it, back, and through the second
export function name({ words, cup, w, h, px, wide }) {
  const T = 9 * px, // a channel
    low = (o) => o.base + 13 * px;
  const [a, b] = words;
  const row = (o, from, to) => {
    const y = low(o);
    return all([
      o.draw,
      line([[from, y], [to, y]], T), // prettier-ignore
      ...o.feet.map(([x, wide]) => line([[x, y], [x, o.base - 6 * px]], Math.min(wide * 0.7, 9 * px))), // prettier-ignore
    ]);
  };
  const left = Math.max(11 * px, a.x0 - (wide ? 34 : 13) * px),
    over = a.top - 21 * px,
    right = Math.min(w - 11 * px, a.x1 + (wide ? 34 : 13) * px);
  const bowl = (c) => {
    c.beginPath();
    c.moveTo(cup - 30 * px, -9);
    c.lineTo(cup + 26 * px, -9);
    c.quadraticCurveTo(cup + 20 * px, 14 * px, cup + 4 * px, over + 3 * px);
    c.lineTo(cup - 8 * px, over + 3 * px);
    c.quadraticCurveTo(cup - 22 * px, 14 * px, cup - 30 * px, -9);
    c.fill();
  };
  const regions = [
    {
      draw: all([bowl, line([[cup, over - 4 * px], [left + 12 * px, over + 6 * px], [left, over + 16 * px], [left, low(a)]], T)]), // prettier-ignore
      from: [cup, 2],
      to: [left, low(a)],
      secs: 0.42,
      lag: 0.2,
    },
    { draw: row(a, left, right), from: [left, low(a)], to: [right, low(a)], secs: 1.2, lag: 0.34 },
  ];
  let end = [right, low(a)];
  if (b) {
    const beside = b.x0 > a.x0 + 40 * px; // the second word stands further to the right: one step down, and in
    const l2 = Math.max(11 * px, b.x0 - (wide ? 34 : 13) * px),
      r2 = Math.min(w - 11 * px, b.x1 + (wide ? 34 : 13) * px),
      mid = low(a) + (b.top - low(a)) * 0.5;
    regions.push({
      draw: line(
        beside
          ? [end, [right, mid - 6 * px], [l2, mid + 4 * px], [l2, low(b)]]
          : [end, [right, mid - 9 * px], [right - 10 * px, mid - 4 * px], [l2 + 10 * px, mid + 7 * px], [l2, mid + 13 * px], [l2, low(b)]], // prettier-ignore
        T,
      ),
      from: end,
      to: [l2, low(b)],
      secs: 0.34,
      lag: 0.1,
    });
    regions.push({ draw: row(b, l2, r2), from: [l2, low(b)], to: [r2, low(b)], secs: 1.05, lag: 0.34 });
    end = [r2, low(b)];
  }
  regions.push({ draw: line([end, [end[0], h + 9]], T), from: end, to: [end[0], h], secs: 0.3, lag: 0.1, later: true });
  return { regions, out: end[0], gate: end[1] + T * 0.6 };
}
