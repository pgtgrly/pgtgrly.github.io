/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What one has just come past hangs in front of the next stop, black and out of focus. It is a frame for the picture there,
// so whatever would hang over a board or over the two of them is moved to the side, and left out where that isn't enough.
import { FOCUS } from './place.js';

const NEAR = [0.4, 11.4]; // how far in front of a stop things are looked at
const AIR = 0.25; // free room round every board
const PUSH = 0.3; // moves by so much at a time
const MOST = 7; // and no further than this, as seen on the screen
const FREE = { x: 0.8, y: [3.1, -3.3] }; // and the middle of the picture: this share of its width, from here to there
const TWO = { x: [-0.7, 2], y: [-0.2, 1.9] }; // the room Botch and Fetch take, from where Botch stands

// the outline of a thing on the screen of a stop: [left, top, right, foot], from the middle, y up
const seen = (it, o, sunk) => {
  const k = FOCUS / (it.z - o[2] + FOCUS);
  let [x0, y0, x1, y1] = it.thing.box;
  if (it.flip) [x0, x1] = [-x1, -x0];
  const x = (it.x - o[0]) * k;
  const y = (it.y - o[1] + sunk) * k;
  return [x + x0 * it.s * k, y - y0 * it.s * k, x + x1 * it.s * k, y - y1 * it.s * k];
};
const over = (a, b, dx) => a[0] + dx < b[2] && a[2] + dx > b[0] && a[3] < b[1] && a[1] > b[3];

export const clearFront = (places, sizes) => {
  places.forEach((place, n) => {
    if (!n) return;
    const { o, v, fall } = place;
    const before = places[n - 1].sheets
      .flatMap((s) => s.list)
      .filter((it) => it.thing && !it.way && o[2] - it.z > NEAR[0] && o[2] - it.z < NEAR[1]);
    // every board as it is when it can be read, and how far one has sunk then
    const boards = place.signs.map((s) => {
      const [w, h] = sizes(s.what, s.i);
      const sunk = s.lift ? 0 : Math.max(0, Math.min(fall, o[1] - s.y));
      const k = FOCUS / (s.z - o[2] + FOCUS);
      const [x, y] = [(s.x - o[0]) * k, (s.y - o[1] + sunk) * k];
      return { box: [x - w / 2 - AIR, y + h / 2 + AIR, x + w / 2 + AIR, y - h / 2 - AIR], sunk };
    });
    const [hx, hy] = place.way.home;
    boards.push({ box: [hx + TWO.x[0], hy + TWO.y[1], hx + TWO.x[1], hy + TWO.y[0]], sunk: 0 });
    boards.push({ box: [(-v.w / 2) * FREE.x, FREE.y[0], (v.w / 2) * FREE.x, FREE.y[1]], sunk: 0 });
    // its own frame has to keep off the words too, but may stand in the middle
    const own = place.sheets
      .flatMap((s) => s.list)
      .filter((it) => it.frame && it.thing && (it.thing.box[2] - it.thing.box[0]) * it.s < v.w);
    for (const it of [...before, ...own]) {
      const views = (own.includes(it) ? boards.slice(0, -1) : boards).map(({ box, sunk }) => [
        seen(it, o, sunk),
        box,
      ]);
      const free = (dx) => views.every(([a, b]) => !over(a, b, dx));
      if (free(0)) continue;
      const [a] = views[0];
      const side = (a[0] + a[2]) / 2 > 0 ? 1 : -1;
      let dx = 0;
      while (Math.abs(dx) < MOST && !free(dx)) dx += side * PUSH;
      if (free(dx) && Math.abs((a[0] + a[2]) / 2 + dx) - (a[2] - a[0]) / 2 < v.w / 2)
        it.x += (dx * (it.z - o[2] + FOCUS)) / FOCUS;
      else it.gone = true;
    }
  });
};
