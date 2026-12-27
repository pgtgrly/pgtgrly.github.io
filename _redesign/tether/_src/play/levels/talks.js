/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Work and talks, at nightfall. A little open-air theatre: every talk is a lantern slide that Fetch brings back and Botch puts into its lantern.
import { rest, go, fetch, drop, dig, mend, tap } from './goals.js';

/** So many stand on the stage, the newest; the page names all of them. */
export const STANDS = 3;
const ROOM = 5.6; // from one lantern to the next
const START = 1.6;
const PIT = 2.9; // too deep to jump out of
const BEAM = 2.25;
const box = (x0, y0, x1, y1, tag) => ({
  points: [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ],
  tag,
});
export const THICK = 6; // how deep the islands go, for the lead to run along

/** Where the slide of each talk has ended up; after the last way it starts again. */
const WAYS = ['beam', 'pit', 'soil'];

export const buildTalks = (talks, [x, y], slim) => {
  const stage = Math.max(1, Math.min(STANDS, talks));
  const solids = [];
  const planks = [];
  const pieces = [];
  const broken = [];
  const soils = [];
  const goals = [go('dog', x + 1), go('robot', x + 0.7, { arrive: true })];
  const stands = [];
  let from = x;
  for (let i = 0; i < stage; i++) {
    const a = x + START + ROOM * i;
    const way = WAYS[i % WAYS.length];
    const id = `slide${i}`;
    const lantern = [a + 3.75, y + 0.55];
    const find = a + 1.3;
    if (way === 'beam') {
      planks.push({ from: [a + 0.3, y + BEAM], to: [a + 2.3, y + BEAM] });
      pieces.push({ id, at: [find, y + BEAM + 0.34], slide: i });
      goals.push(
        {
          say: 'up on the beam',
          lead: 'dog',
          want: (w, t) =>
            Math.abs(w.pair.dog.x - find + 0.6) < 0.3 || !w.pair.dog.ground
              ? { jump: tap(w.pair.dog, t) }
              : { move: Math.sign(find - 0.6 - w.pair.dog.x) * 0.7 },
          until: (w) => w.pair.dog.y > y + BEAM - 0.05 && !!w.pair.dog.ground,
        },
        fetch(find + 0.1, id),
      );
    } else if (way === 'pit') {
      const [l, r] = [a + 0.45, a + 2.1];
      solids.push(box(from, y - THICK, l, y), box(l, y - THICK, r, y - PIT));
      from = r;
      pieces.push({ id, at: [find, y - PIT + 0.32], slide: i });
      goals.push(go('robot', l - 0.75), drop(find, id), rest(0.3), {
        say: 'and is pulled up',
        lead: 'dog',
        want: (w) => ({ pull: true, move: w.pair.dog.x > l + 0.35 ? -0.6 : 0 }),
        until: (w) => w.pair.dog.y > y - 0.1 && !!w.pair.dog.ground,
      });
    } else {
      soils.push({ at: [find, y], wide: 1.1, gives: id });
      pieces.push({ id, at: [find, y + 0.3], slide: i, hidden: true });
      goals.push(dig(find, id));
    }
    broken.push({ id: `lantern${i}`, at: [lantern[0] - 0.45, y], needs: id, lantern: i });
    stands.push({
      at: [lantern[0], y],
      talk: i,
      screen: [a + 2.75, y + 4.15],
      beam: way === 'beam' ? [a + 0.3, a + 2.3, y + BEAM] : null,
      pit: way === 'pit' ? [a + 0.45, a + 2.1, y - PIT] : null,
      soil: way === 'soil' ? find : null,
    });
    goals.push(go('dog', lantern[0] - 0.1), ...mend(lantern[0] - 0.75, `lantern${i}`), rest(0.5));
  }
  const x1 = x + START + ROOM * stage + 0.9;
  solids.push(box(from, y - THICK, x1, y));
  const wide = 19.4;
  const mid = (x + x1) / 2;
  return {
    name: 'talks',
    x0: x,
    x1,
    floor: y,
    solids,
    planks,
    pieces,
    broken,
    soils,
    stands,
    views: slim || talks > STANDS, // no titles on the screens: they are in the list below
    parts: [{ goals }],
    next: [x1, y],
    home: slim
      ? { x: [x + 0.1, x1 - 0.1], tall: 14.5, y: [y - 7.7, y + 6.8], foot: y }
      : { x: [mid - wide / 2, mid + wide / 2], y: [y - 4.9, y + 7.2] },
  };
};
