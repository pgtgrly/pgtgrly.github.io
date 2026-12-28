/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Builds the whole shaft for one size of window: seven places one below and behind the other, the ways between them, and who goes there.
import { Place } from './place.js';
import { newTown } from './place.js';
import { DEEP } from './places/shaft.js';
import { rim } from './places/rim.js';
import { exchange } from './places/exchange.js';
import { tram } from './places/tram.js';
import { garden } from './places/garden.js';
import { workshop } from './places/workshop.js';
import { shops } from './places/shops.js';
import { water } from './places/water.js';
import { Mood } from './mood.js';
import { Timeline } from './timeline.js';
import { Way } from './way.js';
import { Walkers, drawings } from './walkers.js';
import { Cars } from './cars.js';
import { Far } from './far.js';
import { clearFront } from './front.js';

// in the order one gets to them. The names are those of the stops on the page
const PLACES = {
  name: rim,
  job: exchange,
  talks: tram,
  writing: garden,
  studio: workshop,
  apps: shops,
  end: water,
};
const STEP = {
  wide: { side: [4, -3.6, 4.4, -4.2, 3.8, -4], down: 8 },
  tall: { side: [1.7, -1.6, 1.8, -1.8, 1.6, -1.7], down: 7.2 },
};
const SHARP = 3.2; // so near to the depth of its stop a thing is painted in full size
const LESS = 0.8; // and the others at this share of it
// what is painted first is what is nearest to the depth in focus. These come before it by so many units, or after it: the two of them,
// a board or the name, the steps of a walk, and everything as it looks from far away
export const RANK = { crew: -99, words: -9, walk: 3, small: 5 };

const plus = (a, b) => a.map((v, i) => v + b[i]);

export class Town {
  // `stops`: the names on the page, `view(i)`: { w, h, tall, top, under } for stop i, `facts`: { words, size, apps }
  constructor(stops, view, facts) {
    const v0 = view(0);
    const steps = STEP[v0.tall ? 'tall' : 'wide'];
    let o = [0, 0, 0];
    newTown();
    this.places = stops.map((name, i) => {
      const v = view(i);
      const place = new Place(i, v, o);
      place.kind = PLACES[name];
      place.way = place.kind.plan({ v, o, ...facts });
      place.fall = place.way.fall;
      o = plus(o, [steps.side[i % 6], -steps.down - place.fall, DEEP]);
      return place;
    });
    const { places } = this;
    const legs = places.map((place, i) => {
      const { v } = place;
      place.kind.build(place, { v, ...facts });
      const next = places[i + 1];
      if (!next) return { down: null, nodes: [] };
      const world = (p) => plus(next.o, p);
      const halt = next.kind.halt?.({ v: next.v, ...next.way });
      const ahead = {
        o: next.o,
        way: { ...next.way, home: world(next.way.home) },
        halt: halt && { door: world(halt.door), rest: world(halt.rest), step: world(halt.step) },
      };
      // a tram needs somewhere to stop. Without its place it goes to where they will stand
      ahead.halt ??= { door: ahead.way.home, rest: plus(ahead.way.home, [2, 5, 6]), step: ahead.way.home };
      const nodes = place.kind
        .leave(place, ahead, { v })
        .map(([how, to, more]) => [
          how,
          to,
          more?.car ? { ...more, car: place.cars.find((c) => c.name === more.car) } : (more ?? {}),
        ]);
      return { down: place.lift ?? null, nodes };
    });
    clearFront(places, facts.sizes);
    this.timeline = new Timeline(places);
    this.mood = new Mood(
      stops.map((n) => Object.keys(PLACES).indexOf(n)),
      v0.tall,
    );
    this.way = new Way(plus(places[0].o, places[0].way.home), legs);
    this.walkers = new Walkers(this.way);
    this.cars = new Cars(this.way, places);
    this.far = new Far(
      places,
      v0.tall,
      stops.map((n) => Object.keys(PLACES).indexOf(n)),
    );
    this.items = places.flatMap((p) => p.sheets.flatMap((s) => s.list));
    this.lamps = [...places.flatMap((p) => p.lamps), ...this.cars.lamps];
    this.lake = places.at(-1).way.lake;
  }
  // every thing there is, for the small page: [{ thing, base, z: where it hangs }, …]
  things(more) {
    const all = new Map();
    const add = (thing, z) => {
      if (!all.has(thing)) all.set(thing, { thing, base: RANK.small, z: [] });
      all.get(thing).z.push(z);
    };
    for (const it of [...this.items, ...this.cars.items]) if (it.thing) add(it.thing, it.z);
    for (const t of more) add(t, this.places.length * DEEP);
    return [...all.values()];
  }
  // the drawings of Botch and Fetch. Standing comes first, then walking
  crew() {
    const { still, all } = drawings();
    return [...new Set([...still, ...all])].map((thing) => ({
      thing,
      base: still.includes(thing) ? RANK.crew : RANK.walk,
    }));
  }
  // what has to be painted in full for place `n`, when one unit in focus is `dots` wide
  wants(n, dots) {
    const need = new Map();
    const { o } = this.places[n];
    const list = this.places[n].sheets.flatMap((s) => s.list);
    for (const c of this.cars.list)
      if (Math.abs(c.part.from[2] - o[2] - 2) < DEEP / 2 + 2)
        list.push(...c.items.map((it) => ({ ...it, s: it.page ? 1 : c.car.s, z: o[2] })));
    for (const { thing, z, s, page, shop } of list) {
      if (!thing) continue;
      const words = page || thing.recipe[0] === 'signLetter';
      if (!need.has(thing))
        need.set(thing, { thing, dots: 0, sharp: false, base: words ? RANK.words : 0, z: [] });
      const it = need.get(thing);
      const near = shop !== undefined || Math.abs(z - o[2]) < SHARP;
      it.dots = Math.max(it.dots, dots * s * (near ? 1 : LESS));
      it.sharp ||= near;
      it.z.push(z);
    }
    return [...need.values()];
  }
}
