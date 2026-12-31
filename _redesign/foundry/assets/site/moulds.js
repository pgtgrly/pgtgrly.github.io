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
  const bowl = funnel(cup, px);
  const regions = [
    {
      draw: all([bowl, line([[cup, 26 * px], [cup - 5 * px, over - 9 * px], [cup - 22 * px, over - 3 * px], [left + 12 * px, over + 6 * px], [left, over + 16 * px], [left, low(a)]], T)]), // prettier-ignore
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
  return { regions, ...plug(regions, end, h, px, T) };
}

// Things that make themselves heard, one for each talk, on a square of 100 by 100. They stand on the middle of its lower edge
export const HEARD = [
  // a bell
  'M44 12A6 6 0 1 1 56 12V17Q74 21 76 45Q77 66 88 78V84H12V78Q23 66 24 45Q26 21 44 17ZM40 88H60Q59 98 50 98 41 98 40 88Z',
  // a megaphone
  'M10 40H30L84 12Q90 10 90 18V74Q90 82 84 80L56 66 60 92Q60 98 54 98H42Q37 98 36 93L31 57H10Q5 57 5 52V45Q5 40 10 40Z',
  // a microphone
  'M50 4A17 17 0 0 1 67 21V45A17 17 0 0 1 33 45V21A17 17 0 0 1 50 4ZM20 40H28V46Q28 67 50 67 72 67 72 46V40H80V47Q80 71 55 75V88H72V98H28V88H45V75Q20 71 20 47Z',
  // a horn
  'M6 30L20 28Q58 32 84 6L94 8V62L84 64Q70 48 58 47V60Q58 74 44 74H26V60H40Q44 60 44 56V46L20 42 6 42ZM40 78H60V98H40Z',
  // a whistle
  'M8 34H92V50H76A28 28 0 1 1 20 60L8 52ZM48 54A10 10 0 1 0 48.1 54ZM42 90H58V98H42Z',
  // a gong
  'M14 6H86V98H76V16H55V24A28 28 0 1 1 45 24V16H24V98H14Z',
];
// how a shape stands in a box: filled on a canvas
export const shape = (d, { x, y, w, h }) => {
  const path = new Path2D(d);
  return (c) => {
    c.save();
    c.translate(x, y);
    c.scale(w / 100, h / 100);
    c.fill(path, 'evenodd');
    c.restore();
  };
};
export { all, line };

// A main channel down one side, and in each row a branch with moulds that fill from below. `rows`: [{ y, moulds: [{x,y,w,h,d}] }]
export function tree({ rows, main, cup, exit, h, px, foot = 9 }) {
  const T = 9 * px,
    bowl = funnel(cup, px),
    regions = [];
  let at = [cup, 2];
  if (Math.abs(cup - main) > 2 * px || !rows.length) {
    const to = [main, 62 * px];
    regions.push({ draw: all([bowl, line([[cup, 26 * px], [cup, 44 * px], to], T)]), from: at, to, secs: 0.3, lag: 0.1 }); // prettier-ignore
    at = to;
  }
  rows.forEach((row, i) => {
    const y = row.y + foot * px,
      left = Math.min(...row.moulds.map((m) => m.x + m.w / 2)),
      right = Math.max(...row.moulds.map((m) => m.x + m.w / 2)),
      far = main > right ? left : right,
      to = [main, y];
    regions.push({
      draw: all([
        ...(regions.length ? [] : [bowl]),
        line([at[1] < 9 ? [cup, 26 * px] : at, to], T),
        line([to, [far, y]], T),
        ...row.moulds.flatMap((m) => [
          shape(m.d, m),
          line([[m.x + m.w / 2, y], [m.x + m.w / 2, m.y + m.h * 0.84]], (m.gate ?? 9) * px), // prettier-ignore
        ]),
      ]),
      from: at,
      to: exit && i === rows.length - 1 ? [exit, y] : to,
      secs: row.secs ?? 0.5,
      lag: 0.3,
    });
    if (exit && i === rows.length - 1) {
      const before = regions.at(-1).draw;
      regions.at(-1).draw = all([before, line([to, [exit, y]], T)]);
      at = [exit, y];
    } else at = to;
  });
  return { regions, ...plug(regions, at, h, px, T) };
}
// down to the lower end of the box, where a plug holds it back
function plug(regions, at, h, px, T) {
  const gate = [at[0], h - 38 * px];
  regions.push({ draw: line([at, gate], T), from: at, to: gate, secs: 0.25, lag: 0.1 });
  regions.push({
    draw: line([gate, [at[0], h + 9]], T),
    from: gate,
    to: [at[0], h],
    secs: 0.1,
    lag: 0.1,
    later: true,
  });
  return { out: at[0], gate: gate[1] + T * 0.55 };
}
// where the iron falls in
export const funnel = (x, px) => (c) => {
  c.beginPath();
  c.moveTo(x - 28 * px, -9);
  c.lineTo(x + 28 * px, -9);
  c.quadraticCurveTo(x + 20 * px, 24 * px, x + 5 * px, 34 * px);
  c.lineTo(x - 5 * px, 34 * px);
  c.quadraticCurveTo(x - 20 * px, 24 * px, x - 28 * px, -9);
  c.fill();
};
// Pig iron, as it was cast for four hundred years: one long channel, and short bars that lie at it like a litter at its mother
export function pigs({ bars, main, cup, h, px }) {
  const T = 9 * px,
    regions = [];
  let at = [cup, 2];
  const first = [main, 62 * px];
  regions.push({ draw: all([funnel(cup, px), line([[cup, 26 * px], [cup, 44 * px], first], T)]), from: at, to: first, secs: 0.3, lag: 0.1 }); // prettier-ignore
  at = first;
  for (const m of bars) {
    const y = m.y + m.h / 2,
      to = [main, y];
    regions.push({ draw: all([line([at, to], T), line([to, [m.x + m.w - 4 * px, y]], 7 * px), shape(m.d, m)]), from: at, to, secs: 0.42, lag: 0.2 }); // prettier-ignore
    at = to;
  }
  return { regions, ...plug(regions, at, h, px, T) };
}
