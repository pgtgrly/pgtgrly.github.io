/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small things that Botch and Fetch know how to do when they play by themselves. Each makes one goal for play/bot.js.
import { walk as way } from '../play/way.js';

export const walk = (world, who, x) => way(world.shapes, world.pair[who], x);
/** Jump again and again, as high as it goes. */
export const tap = (b, t) => !b.ground || t % 0.16 > 0.08;

const there = (world, who, x, near = 0.2) =>
  Math.abs(world.pair[who].x - x) < near && !!world.pair[who].ground;

export const rest = (seconds, mark) => ({ say: `rest ${seconds}`, until: (_, t) => t > seconds, mark });
export const go = (who, x, more = {}) => ({
  say: `${who} goes to ${x.toFixed(1)}`,
  lead: who,
  want: (w) => walk(w, who, x),
  until: (w) => there(w, who, x),
  ...more,
});
/** One of them goes, and waits there for the other. */
export const both = (x, x2) => [go('dog', x), go('robot', x2)];

/** Straight up, until he has it. */
export const leap = (x, id) => ({
  say: `Fetch jumps for ${id}`,
  lead: 'dog',
  want: (w, t) => {
    const d = w.pair.dog;
    if (Math.abs(d.x - x) > 0.14 && d.ground) return walk(w, 'dog', x);
    return { move: Math.abs(d.x - x) > 0.1 ? Math.sign(x - d.x) * 0.3 : 0, jump: tap(d, t) };
  },
  until: (w) => held(w, id),
});
export const fetch = (x, id) => ({
  say: `Fetch gets ${id}`,
  lead: 'dog',
  want: (w) => walk(w, 'dog', x),
  until: (w) => held(w, id),
});
export const drop = (x, id) => ({
  say: `Fetch goes down for ${id}`,
  lead: 'dog',
  want: (w) => ({ move: Math.abs(x - w.pair.dog.x) > 0.15 ? Math.sign(x - w.pair.dog.x) * 0.7 : 0 }),
  until: (w) => held(w, id),
});
export const dig = (x, id) => ({
  say: `Fetch digs for ${id}`,
  lead: 'dog',
  want: (w) => (there(w, 'dog', x, 0.24) ? { pull: true } : walk(w, 'dog', x)),
  until: (w) => held(w, id),
});
/** Botch goes to what is broken, and Fetch comes up to him with the piece. */
export const mend = (x, id, side = 1) => [
  go('robot', x, { until: (w) => whole(w, id) || there(w, 'robot', x) }),
  {
    say: `mending ${id}`,
    lead: 'dog',
    want: (w) => (w.mending ? {} : walk(w, 'dog', x + side * 0.55)),
    until: (w) => whole(w, id),
  },
];
const whole = (w, id) => w.broken.find((b) => b.id === id).mended;
const held = (w, id) => w.pieces.find((p) => p.id === id).held;
