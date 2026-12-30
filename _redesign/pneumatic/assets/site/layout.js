// The plan of the house, read off the page: which floor is behind which words, and where the pipe goes. A long list makes a
// high room. Heights are px down the page, `up()` turns them into the world's.
import { max, min } from './paintbox.js';

export const up = (page) => -page;

export function layout({ W, H, frames, name }) {
  const wide = W > 760,
    e = wide ? max(1.05, min(1.5, W / 1150)) : min(1.2, W / 360), // how large things are
    R = 19 * e, // half the pipe
    far = max(1.12 * H, 0.98 * W); // how far the visitor stands from the wall
  const floors = frames.map((f, i) => {
    const next = frames[i + 1];
    return { i, f, low: next ? (f.end + H + next.top) / 2 : f.end + H + 700 };
  });
  floors.forEach((f, i) => (f.top = i ? floors[i - 1].low : -700));

  const corners = [];
  const go = (x, page, z, bend = 60 * e, wide = R, more) =>
    corners.push({ x, y: up(page), z, bend, wide, ...more }) - 1;
  const last = name.at(-1),
    row = name.filter((l) => Math.abs(l.y - last.y) < 4);
  const r = (wide ? 50 : 40) * e;
  // it stands beside the last letter, over the lower edge of the sign
  const bell = {
    x: min(W - r - 5 * e, last.x + last.w / 2 + r + 16 * e),
    page: row[0].y + (wide ? 6 : 34) * e,
    r,
  };
  const at = W - 32 * e; // beside the words it always runs here
  go(bell.x - 12 * e, bell.page, 104 * e, 0, R, { room: 0 });
  go(bell.x, bell.page, 42 * e, 40 * e);
  go(bell.x, bell.page + 84 * e, 42 * e, 40 * e);
  go(at, bell.page + 124 * e, 42 * e, 40 * e);
  floors.slice(0, -1).forEach(({ low }, i) => {
    go(at, low - 190 * e, 42 * e, 90 * e, R, { room: i });
    go(at - 10 * e, low - 90 * e, 330 * e, 90 * e, R * 1.5, { room: i });
    go(W * 0.24, low - 20 * e, 360 * e, 90 * e, R * 1.7, { room: i });
    go(W * 0.22, low + 120 * e, 330 * e, 90 * e, R * 1.5, { room: i + 1 });
    go(at, low + 190 * e, 42 * e, 90 * e, R, { room: i + 1 });
  });
  const end = frames.at(-1);
  go(at, end.top + 160 * e, 42 * e, 80 * e, R, { room: frames.length - 1 });
  go(at - 60 * e, end.top + 260 * e, 200 * e, 80 * e, R);
  return { W, H, e, R, far, wide, at, bell, floors, corners, frames, marks: name };
}
