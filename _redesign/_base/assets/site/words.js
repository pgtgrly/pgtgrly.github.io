// The words that a scene draws for itself. They come from _data/things.yml, like the words on the page.
const words = JSON.parse(document.getElementById('site-words')?.textContent || '{}');
export default words;

// The studio's two characters, by name: { robot, dog }. They stay when the games change.
export const cast = { robot: words.studio?.cast?.robot ?? '', dog: words.studio?.cast?.dog ?? '' };

// The game the studio has on show, or null when there is none. A scene must do well without one.
export const game = words.studio?.next ?? null;

// A character of the game's own ('fizz' is a penguin), or ''. He comes and goes with the game.
export const guest = game?.guest ?? '';

// The two words its letter tiles spell, before the bang and after it, such as CAT and CATER.
// Both are '' when the game has nothing to spell, and `after` always starts with `before`.
const spelt = (game?.spell ?? []).map((word) => String(word).toUpperCase());
export const before = spelt[0] ?? '';
export const after = (spelt[1] ?? '').startsWith(before) ? (spelt[1] ?? before) : before;

// One entry for each tile. The late ones only turn up after the bang. An empty list means: no tiles.
export const tiles = [...after].map((letter, i) => ({ letter, i, late: i >= before.length }));
