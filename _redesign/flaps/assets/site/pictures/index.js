/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Which picture hangs beside a talk or a post. A title is known by a word in it; one that nobody has drawn for yet gets a large first letter
// on rays, in paints of its own, so new posts look after themselves.
import { change, preface, python, surface, wrap } from './posts.js';
import { painter } from './painter.js';
import { sunrays } from './parts.js';
import { plot, reload, retro } from './talks.js';

const KNOWN = [
  [/reload/i, reload],
  [/retroactiv|api definition/i, retro],
  [/plot/i, plot],
  [/python/i, python],
  [/framework/i, surface],
  [/extension|wrapper/i, wrap],
  [/constant/i, change],
  [/preface/i, preface],
];
const PAINTS = [
  ['coral', 'peach', 'cream', 'wine'],
  ['cobalt', 'blue', 'butter', 'navy'],
  ['bottle', 'moss', 'mint', 'night'],
  ['butter', 'cream', 'cobalt', 'coral'],
  ['wine', 'rust', 'pink', 'night'],
  ['lake', 'sky', 'white', 'navy'],
];

function initial(title) {
  const seed = [...title].reduce((a, c) => (a * 31 + c.codePointAt(0)) % 9973, 7);
  const [ground, ray, letter, shade] = PAINTS[seed % PAINTS.length];
  const first = (title.match(/[\p{L}\p{N}]/u)?.[0] ?? '•').toUpperCase();
  return {
    high: { [letter]: 2.4, [shade]: 1.2, [ray]: 0.6 },
    draw(k, ax, ay, f) {
      k.box(-ax, -ay, 2 * ax, 2 * ay, ground);
      sunrays(k, 0, 0, 0.2, 3, 16, ray, f * 0.5, 0.5);
      k.disc(0, 0, 0.78, shade);
      k.letter(first, 0.04, 0.05, 1.5, ground);
      k.letter(first, 0, 0, 1.5, letter);
    },
  };
}

/* one picture for each title, none of them twice: { high, drawings } for the reel */
export function picturesFor(titles) {
  const used = new Set();
  return titles.map((title) => {
    const known = KNOWN.find(([word, picture]) => word.test(title) && !used.has(picture))?.[1];
    if (known) used.add(known);
    const picture = known ?? initial(title);
    return {
      high: picture.high,
      drawings: [0, 1].map((f) => (x, ax, ay) => picture.draw(painter(x), ax, ay, f)),
    };
  });
}
