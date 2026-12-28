/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words that a scene draws for itself. They come from _data/things.yml, like the words on the page.
const words = JSON.parse(document.getElementById('site-words')?.textContent || '{}');
export default words;

// Two rows for alphabets made of pieces, or for sending to a drawing worker.
// The full spelling, including spaces and accents, stays in words.name and in the heading.
const [given = '', ...rest] = (words.name || '').trim().split(/\s+/);
export const nameRows = [given, rest.join('')].map((row) =>
  row
    .normalize('NFD')
    .toUpperCase()
    .replace(/[^A-Z]/g, ''),
);

// The studio's two characters, by name: { robot, dog }. They stay when the apps change.
export const cast = { robot: words.studio?.cast?.robot ?? '', dog: words.studio?.cast?.dog ?? '' };

// Everything the studio has out or on its way, the featured one first: { slug, name, line, when, link, mark, motion, guest, spell }.
// The list can grow, shrink or be empty. apps.js says which one the visitor is looking at; marks.js draws `mark`.
export const list = words.studio?.apps ?? [];

// The featured app, or null when there is none. A scene must do well without one.
export const game = list[0] ?? null;

// Some scenes build a letter set just once. Its owner can be anywhere in the list.
export const speller = list.find((app) => app.spell?.length) ?? null;

// A character of an app's own ('fizz' is a penguin), or ''. He comes and goes with it.
export const guest = game?.guest ?? '';

// The two words an app's letter tiles spell, before the bang and after it, such as CAT and CATER.
// Both are '' when it has nothing to spell, and `after` always starts with `before`.
export const spelling = (app) => {
  const [first = '', second = ''] = (app?.spell ?? []).map((word) => String(word).toUpperCase());
  return { before: first, after: second.startsWith(first) ? second : first };
};
export const { before, after } = spelling(game);

// One entry for each tile. The late ones only turn up after the bang. An empty list means: no tiles.
export const tilesFor = (app) => {
  const { before, after } = spelling(app);
  return [...after].map((letter, i) => ({ letter, i, late: i >= before.length }));
};
export const tiles = tilesFor(game);

// The tiles in another order, for a bang that mixes them up: a list of places in `tiles`. Always the same for the same
// number, and every fourth time they are home again. `read(places)` is what they spell then.
export const read = (places) => places.map((i) => after[i]).join('');
export const mixed = (times, source = tiles) => {
  const places = source.map((tile) => tile.i);
  if (times % 4 === 0) return places;
  for (let i = places.length - 1, r = times * 7919 + 13; i > 0; i--) {
    r = (r * 48271) % 2147483647;
    const j = r % (i + 1);
    [places[i], places[j]] = [places[j], places[i]];
  }
  return places.every((i, j) => source[i].letter === source[j].letter) ? places.reverse() : places;
};
