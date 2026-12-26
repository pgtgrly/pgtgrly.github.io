/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What takes the two of them along: the tub on its rope, the tram, the lift at the boards, the lid of a piano on the water.
import { KIND } from './paint.js';
import { FOCUS, thing } from './place.js';
import { plate } from './things/street.js';
import { APART } from './way.js';

const ROPE = 6; // units of rope in one drawing of it
const LIFT = { s: 0.82, back: 1.5, long: 12 }; // the lift: how big, how far behind the boards its ropes hang, and how long they are

const base = (recipe) => ({
  kind: KIND.painted,
  thing: thing(recipe),
  s: 1,
  flip: false,
  turn: 0,
  sway: 0,
  dark: 0,
  foot: null,
  head: null,
  most: 1,
  shine: 1,
});

export class Cars {
  // `way`: the way, `places`: where the cars belong
  constructor(way, places) {
    this.way = way;
    this.list = [];
    this.lamps = [];
    places.forEach((p, n) => {
      if (p.lift)
        this.add(
          {
            ...p.lift,
            o: p.o,
            name: 'lift',
            back: ['plate'],
            shift: APART / 2,
            s: LIFT.s,
            line: null,
            front: null,
          },
          way.parts.find((q) => q.car === p.lift),
        );
      for (const car of p.cars)
        this.add(
          car,
          way.parts.find((q) => q.car === car),
          way.stops[n + 1]?.top,
        );
    });
  }
  add(car, part, arrived) {
    const it = { car, part, arrived, items: [] };
    it.back = base(car.back);
    it.back.foot = car.foot ?? null;
    it.items.push(it.back);
    if (car.front) it.items.push((it.front = base(car.front)));
    if (car.rope) it.items.push((it.line = base(['rope', ROPE])));
    if (car.load) it.items.push((it.load = { ...base(car.load.recipe), page: 1 }));
    if (car.name === 'lift')
      it.items.push(
        ...(it.ropes = [-1, 1].map((side) => ({ ...base(['rope', ROPE]), side, tall: LIFT.long / ROPE }))),
      );
    if (car.rocks) for (const i of it.items) i.wet = true;
    if (car.lamps || car.lantern) this.lamps.push((it.lamp = { x: 0, y: 0, z: 0, far: 4 }));
    this.list.push(it);
  }
  get items() {
    return this.list.flatMap((c) => c.items);
  }
  // Botch is at `s`
  update(s, time, still) {
    for (const { car, part, arrived, back, front, line, lamp, ropes, load } of this.list) {
      const f = this.way.ridden(part, s);
      if (load) {
        const [x, y, z] = car.load.at;
        part.car.down = car.fall * f;
        Object.assign(load, { x, y: y - part.car.down, z });
      }
      const shift = car.shift ?? 0;
      let at = car.line ? car.line(f) : [car.from[0] + shift, car.from[1] - car.fall * f, car.from[2]];
      if (car.after && s > part.end) {
        const t = Math.min(1, (s - part.end) / Math.max(0.1, arrived - part.end));
        const e = t * t * (3 - 2 * t);
        at = at.map((v, k) => v + (car.after[k] - v) * e);
      }
      const rock = car.rocks && !still ? Math.sin(time * 1.3) * car.rocks : 0;
      Object.assign(back, { x: at[0], y: at[1], z: at[2] + 0.02, s: car.s, turn: (car.turn ?? 0) + rock });
      if (front) Object.assign(front, { x: at[0], y: at[1], z: at[2] - 0.12, s: car.s, turn: rock });
      if (line) {
        const top = at[1] + 2.5 * car.s;
        const long = Math.max(0.05, car.rope[1] - top);
        Object.assign(line, {
          x: car.rope[0],
          y: car.rope[1],
          z: at[2] + 0.04,
          tall: long / ROPE,
          turn: Math.atan2(car.rope[0] - at[0], long),
        });
      }
      if (ropes) {
        // seen from the stop they stand right over the ends of the planks, though they hang behind the boards
        const k = (FOCUS + LIFT.back) / FOCUS;
        const [ex, ey] = [car.o[0], car.o[1] - car.fall * f];
        for (const r of ropes)
          Object.assign(r, {
            x: ex + (at[0] + r.side * plate.hold * LIFT.s - ex) * k,
            y: ey + (at[1] + 0.1 - ey) * k + LIFT.long,
            z: at[2] + LIFT.back,
          });
      }
      if (lamp)
        Object.assign(
          lamp,
          car.lantern
            ? { x: at[0] + car.lantern[0] * car.s, y: at[1] + car.lantern[1] * car.s, z: at[2] }
            : { x: at[0], y: at[1] + 0.9 * car.s, z: at[2] - 0.2, far: 5 },
        );
    }
  }
}
