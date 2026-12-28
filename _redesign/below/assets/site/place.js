/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A place is a stack of sheets, and a sheet is a few things hung at the same depth. Here they are written down; scene.js turns them into numbers.
// A thing is named by its recipe, such as ['cliff', 5]: things/all.js knows how each is drawn, and the painter gets nothing but the recipe.
import { rng } from './kit/shape.js';
import { KIND } from './paint.js';
import { make } from './things/all.js';

export const FOCUS = 12; // from the eye to the depth that is sharp
export const HIGH = 10; // how many units fit from top to foot at that depth

const FRONT = -0.5; // sheets nearer than this are a frame for the picture. What grows on them needs something to grow on, for whoever sees it from further away
const GROWS = ['fern', 'grass', 'bellflower', 'reeds', 'railing', 'barrier'];
const HANGS = { roots: [-1.3, 1.2], creeper: [-0.9, 0.9] }; // what grows down from somewhere: its top is lost in the dark, so that nobody sees it cut off

const made = new Map();
// The same object can be hung on several sheets of one town. A
// freshly measured town owns a new set of recipes, shapes and sizes.
export const newTown = () => made.clear();
// the thing of a recipe: { key, recipe, box, colour, … }. The same recipe is always the same thing
export const thing = (recipe) => {
  const key = recipe.length > 1 ? JSON.stringify(recipe) : recipe[0];
  if (!made.has(key)) made.set(key, { key, recipe, ...make(recipe) });
  return made.get(key);
};

class Sheet {
  constructor(place, z, name) {
    Object.assign(this, { place, z: place.o[2] + z, name, list: [], on: (FOCUS + z) / FOCUS });
  }
  // a thing on `x, y`, counted from the middle of the place (y up). s: how big, flip, turn, sway: how much the wind moves it,
  // dark: at least this black, foot and head: [where it begins to sink into the mist, over how long], most: never more mist than this,
  // page: 1 for paper or enamel with words on it, a little brighter than the rest; 2 when it also stays sharp whatever the eye does
  add(
    recipe,
    x,
    y,
    {
      s = 1,
      flip = false,
      turn = 0,
      sway = 0,
      dark = 0,
      foot = null,
      head = null,
      most = 1,
      shine = 1,
      page = 0,
      ...more
    } = {},
  ) {
    head ??= HANGS[recipe[0]] ?? null;
    const it = {
      kind: KIND.painted,
      thing: thing(recipe),
      x: this.place.o[0] + x,
      y: this.place.o[1] + y,
      z: this.z,
      s,
      flip,
      turn,
      sway,
      dark,
      foot,
      head,
      most,
      shine,
      page,
      frame: this.z - this.place.o[2] < FRONT,
      ...more,
    };
    if (it.thing.colour) it.kind = KIND.crew;
    this.list.push(it);
    return it;
  }
  // the same by where it is seen: `x, y` on the screen when one stands at the stop. `sunk`: when the eye has gone down this far
  put(recipe, x, y, { sunk = 0, ...o } = {}) {
    if (this.z - this.place.o[2] < FRONT) {
      const { s = 1, flip } = o;
      const more = GROWS.includes(recipe[0])
        ? [['lip', 1 + (this.list.length % 2)], { s, flip }]
        : HANGS[recipe[0]]
          ? [['liana', 1], { s, flip, head: [7, 3] }]
          : null;
      if (more) this.add(more[0], x * this.on, y * this.on - sunk, more[1]);
    }
    return this.add(recipe, x * this.on, y * this.on - sunk, o);
  }
  light(kind, x, y, w, h, colour, much, more) {
    const it = {
      kind,
      x: this.place.o[0] + x,
      y: this.place.o[1] + y,
      z: this.z,
      w,
      h,
      colour,
      much,
      turn: 0,
      ...more,
    };
    this.list.push(it);
    return it;
  }
  // a lamp at `x, y`: it lights what is near it, and the air round it
  lamp(x, y, far = 4.5, strong = 1) {
    const it = this.light(KIND.halo, x, y, far * 0.62, far * 0.62, [1, 0.66, 0.3], 0.62 * strong);
    this.place.lamps.push({ x: it.x, y: it.y, z: this.z, far, halo: it });
    return it;
  }
  halo(x, y, r, colour, much) {
    return this.light(KIND.halo, x, y, r, r, colour, much);
  }
  // light that falls from `x, y` down
  shaft(x, y, w, h, turn, colour, much) {
    this.light(KIND.shaft, x, y, w / 2, h, colour, much, { turn });
    return this;
  }
  mist(x, y, w, h, much) {
    this.light(KIND.wisp, x, y, w / 2, h / 2, null, much);
    return this;
  }
}

export class Place {
  // `n`: which place, `v`: the view, `o`: where its middle is in the whole shaft
  constructor(n, v, o) {
    Object.assign(this, { n, v, o, sheets: [], lamps: [], signs: [], cars: [], fall: 0, r: rng(77 + n) });
  }
  sheet(z, name) {
    const s = new Sheet(this, z, name);
    this.sheets.push(s);
    return s;
  }
  // where words of the page belong: `what` is the element's name, `i` which of them, `lift`: what they go down with
  sign(what, i, x, y, z, sunk = 0, lift = null) {
    const [a, b, c] = this.spot(x, y, z);
    this.signs.push({ what, i, x: a, y: b - sunk, z: c, lift });
  }
  // from the screen at the stop to the shaft
  spot(x, y, z = 0) {
    const on = (FOCUS + z) / FOCUS;
    return [this.o[0] + x * on, this.o[1] + y * on, this.o[2] + z];
  }
  // dust at every depth, so that the air between the sheets can be seen
  motes(z0, z1, many, wide, high, colour = [1, 0.82, 0.55]) {
    for (let i = 0; i < many; i++) {
      const z = this.o[2] + z0 + (z1 - z0) * this.r();
      const k = (FOCUS + z - this.o[2]) / FOCUS;
      const s = this.sheets.reduce((a, b) => (Math.abs(b.z - z) < Math.abs(a.z - z) ? b : a));
      s.light(
        KIND.mote,
        (this.r() - 0.5) * wide * k,
        (this.r() - 0.5) * high * k,
        0.018 + 0.03 * this.r() ** 3,
        0,
        colour,
        0.25 + 0.5 * this.r(),
        { drift: this.r() * 9 },
      );
    }
  }
}
