/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// All the stops in one long world, from dusk to sunrise, made to measure for the words on the page.
import { buildName } from './name.js';
import { buildTalks } from './talks.js';
import { buildWriting } from './writing.js';
import { buildStudio } from './studio.js';
import { buildEnd } from './end.js';

const PARTS = ['solids', 'planks', 'pegs', 'pieces', 'broken', 'soils', 'bells', 'blocks', 'lifts'];

/** What the camera shows at a stop: a window of units that holds all of `home`. What happens on `foot` must not be hidden by the words. */
const frame = ({ x: [x0, x1], y: [y0, y1], tall, foot }, shape) => {
  if (tall) return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, tall, wide: tall * shape, from: x0, to: x1, foot }; // on a phone it goes along with them from side to side
  const high = Math.max(y1 - y0, (x1 - x0) / shape);
  return {
    x: (x0 + x1) / 2,
    y: (y0 + y1) / 2 - (high - (y1 - y0)) * 0.18,
    tall: high,
    wide: high * shape,
    foot,
  };
};

/** words: { name, talks, posts, links: how many there are of each, tiles, apps: whether there are any }. Gives { level for play/world.js, stops, shows, goals }; a show is one stop of the page. */
export const buildWorld = ({ name, talks, posts, links, tiles, apps }, slim, shape = slim ? 0.46 : 1.6) => {
  const stops = [buildName(name, slim)];
  stops.push(buildTalks(talks, stops[0].next, slim));
  stops.push(buildWriting(posts, stops[1].next, slim));
  stops.push(buildStudio(tiles, stops[2].next, slim, apps));
  stops.push(buildEnd(links, stops[3].next, slim));
  const level = Object.fromEntries(PARTS.map((k) => [k, stops.flatMap((s) => s[k] ?? [])]));
  Object.assign(level, {
    robot: stops[0].robot,
    dog: stops[0].dog,
    floor: Math.min(...stops.map((s) => s.floor)) - 7,
  });
  const shows = stops.flatMap((stop) =>
    stop.parts.map((p) => ({ stop, home: frame(p.home ?? stop.home, shape) })),
  );
  // when each show begins, and when they have done all there is to do
  let i = 0;
  const goals = stops.flatMap((s) =>
    s.parts.flatMap((p) => {
      const show = i++;
      return p.goals.map((g, k) => ({
        ...g,
        mark: g.arrive ? `in${show}` : k === p.goals.length - 1 ? `out${show}` : g.mark,
      }));
    }),
  );
  return { level, stops, shows, goals };
};
