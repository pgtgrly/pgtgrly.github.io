/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The plan of the house, read off the page: which floor is behind which words, and where the pipe goes. A long list makes a
// high room. Heights are px down the page, `up()` turns them into the world's.
import { max, min } from './paintbox.js';

export const up = (page) => -page;
export const CELLAR = 5; // the room under the last one, which has no words

export function layout({ W, H, frames, name }) {
  const wide = W > 760,
    e = wide ? max(1.05, min(1.5, W / 1150)) : min(1.2, W / 360), // how large things are
    R = 19 * e, // half the pipe
    far = max(1.12 * H, 0.98 * W), // how far the visitor stands from the wall
    at = W - 32 * e; // beside the words the pipe always runs here
  const last = frames.length - 1,
    end = frames[last];
  const bottom = (i) => frames[i].end + H; // where the words of a stop are over at the latest
  const middle = (i) => (bottom(i) + frames[i + 1].top) / 2;

  // the last way has two floors: the cellar has a ceiling and a wall to the outside
  const dug = [bottom(last - 1) + 105 * e, end.top - 24 * e];
  const floors = frames.map((f, i) => ({ room: i, f, low: i === last ? f.end + H + 900 : i === last - 1 ? dug[0] : middle(i) })); // prettier-ignore
  floors.splice(last, 0, { room: CELLAR, low: dug[1] });
  // and between the talks and the studio the whole house goes by
  const drop = { hall: [bottom(1) + 74 * e, frames[2].top - 54 * e] };
  floors[1].low = drop.hall[0];
  floors.forEach((f, i) => (f.top = i ? floors[i - 1].low : -700));
  floors[2].top = drop.hall[1];

  /* ---- the pipe, corner by corner ---- */
  const corners = [];
  const go = (x, page, z, bend = 60 * e, thick = R, more) =>
    corners.push({ x, y: up(page), z, bend, wide: thick, ...more }) - 1;
  const G = name.at(-1),
    row = name.filter((l) => Math.abs(l.y - G.y) < 4);
  const r = (wide ? 50 : 40) * e;
  // the bell stands beside the last letter, over the lower edge of the sign
  const bell = {
    x: min(W - r - (wide ? 34 : 5) * e, G.x + G.w / 2 + r + 16 * e),
    page: row[0].y + (wide ? 52 : 34) * e,
    r,
  };
  go(bell.x - 12 * e, bell.page, 104 * e, 0, R, { room: 0 });
  go(bell.x, bell.page, 42 * e, 40 * e);
  go(bell.x, bell.page + 84 * e, 42 * e, 40 * e);
  go(at, bell.page + 124 * e, 42 * e, 40 * e);

  // out towards the visitor, once across the window and back in, one floor lower
  let low = floors[0].low;
  const span = min(W, 900 * e);
  go(at, low - 190 * e, 42 * e, 90 * e, R, { room: 0 });
  const swoop = [go(at - 10 * e, low - 90 * e, 330 * e, 90 * e, R * 1.5, { room: 0 })];
  go(W - span * 0.76, low - 20 * e, 360 * e, 90 * e, R * 1.7, { room: 0 });
  swoop.push(go(W - span * 0.78, low + 120 * e, 330 * e, 90 * e, R * 1.5, { room: 1 }));
  go(at, low + 190 * e, 42 * e, 90 * e, R, { room: 1 });

  // the long drop, made of glass, right in front of him
  const [sky, ground] = drop.hall;
  drop.wide = (wide ? 84 : 70) * e;
  const [gone, back] = [sky + 128 * e, ground - 128 * e],
    near = 285 * e;
  go(at, sky + 84 * e, 42 * e, 60 * e, R, { room: 1 });
  drop.from = go(W / 2, gone, near, 80 * e, drop.wide, { room: 1, glass: 1 });
  drop.to = go(W / 2, back, near, 80 * e, drop.wide, { room: 1, glass: 1 });
  go(at, ground - 84 * e, 42 * e, 60 * e, R, { room: 2 });

  // to and fro, so that the whole name can be read as it runs by
  low = floors[2].low;
  const [a, b] = [W - min(W, 700 * e) + 34 * e, W - 30 * e];
  const zigzag = [go(at, low - 196 * e, 42 * e, 46 * e, R, { room: 2 })];
  go(a, low - 196 * e, 150 * e, 62 * e, R * 1.2, { room: 2 });
  go(a, low - 66 * e, 290 * e, 62 * e, R * 1.3, { room: 2 });
  go(b - 24 * e, low - 54 * e, 300 * e, 62 * e, R * 1.3, { room: 2 });
  go(b - 24 * e, low + 78 * e, 300 * e, 62 * e, R * 1.3, { room: 3 });
  go(a, low + 90 * e, 290 * e, 62 * e, R * 1.3, { room: 3 });
  go(a, low + 218 * e, 150 * e, 62 * e, R * 1.2, { room: 3 });
  zigzag.push(go(at, low + 222 * e, 42 * e, 46 * e, R, { room: 3 }));

  // a knot in the cellar, too tight for ten letters
  const [q0, q1] = dug,
    deep = q1 - q0;
  const knot = (t) => q0 + deep * t;
  go(at, knot(0.2), 42 * e, 60 * e, R, { room: CELLAR });
  go(at - 10 * e, knot(0.3), 250 * e, 60 * e, R * 1.3, { room: CELLAR });
  go(W - span * 0.2, knot(0.86), 330 * e, 90 * e, R * 1.7, { room: CELLAR });
  go(W - span * 0.8, knot(0.8), 360 * e, 90 * e, R * 1.8, { room: CELLAR });
  go(W - span * 0.8, knot(0.32), 330 * e, 90 * e, R * 1.8, { room: CELLAR });
  const plug = go(W - span * 0.42, knot(0.36), 240 * e, 70 * e, R * 1.5, { room: CELLAR });
  // out of the cellar, round once more, and up into the horn
  const edge = W - 24 * e,
    horn = {
      x: W - (wide ? 170 : 74) * e,
      page: end.picture.y + end.picture.h * (wide ? 0.72 : 0.8),
      r: (wide ? 74 : 44) * e,
    };
  go(edge - 6 * e, knot(0.6), 180 * e, 60 * e, R * 1.2, { room: CELLAR });
  go(edge, knot(1) + 40 * e, 80 * e, 60 * e, R, { room: last });
  go(edge, horn.page + 124 * e, 60 * e, 26 * e, R, { room: last });
  go(horn.x + 2 * e, horn.page + 124 * e, 60 * e, 26 * e, R, { room: last });
  go(horn.x + 2 * e, horn.page + 58 * e, 60 * e, 60 * e, R, { room: last });
  go(horn.x - 16 * e, horn.page, 76 * e, 0, R * 1.15, { room: last });

  return {
    W,
    H,
    e,
    R,
    far,
    wide,
    at,
    bell,
    horn,
    drop,
    plug,
    runs: [swoop, zigzag],
    dug,
    floors,
    corners,
    frames,
    last,
    marks: name,
  };
}
