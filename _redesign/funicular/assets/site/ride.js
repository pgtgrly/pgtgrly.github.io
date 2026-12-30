/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the cars do, and when. One number says it all: how far GARG has come up the line. PRANAV has come down by just as much,
// because they hang on one rope. The page moves it. So does whoever gets in, a little, and the water: a full tank at the top
// pulls the other car up, at the start and once more at the end.
import { END, LONG, RUN } from './rail.js';
import { run, START } from './path.js';
import { FUNNEL, SPOUT, inside, stand } from './cars.js';
import { clip, ease, max, min, mix, sin } from './paintbox.js';

// seconds of the opening: the tap opens, the tank is full, the rope goes tight, the bang, everything rolls
const OPEN = 0.15,
  FULL = 1.35,
  TIGHT = 1.45,
  BANG = 1.95,
  ROLL = 1.9;
const HOME = 9; // seconds that the line takes to run back at the end
const say = (what) => document.dispatchEvent(new CustomEvent('noise', { detail: what }));

export function ride(cars, crew) {
  let clock = 99, // seconds since the page was opened
    fresh = false, // nobody has seen it yet
    back = 0, // 0: the page says where the cars are. 1: they have run back
    want = 0,
    fill = 9, // seconds since the tap at the top was opened
    kick = 0,
    push = 0,
    since = 0; // seconds at the last stop
  const tank = [1, 0];
  const own = {
    places: [0, 0],
    pull: 1,
    wave: { at: 0, high: 0 },
    flow: 0,
    wake: 1,
    bang: 99,
    r: 0,
    back: 0,
    dusk: 0, // at the end it gets dark, for whoever stays
  };
  function set(v) {
    const roll = clip((clock - BANG) / ROLL);
    const r = run(v) - START * (1 - roll * roll * (3 - 2 * roll)) * (v < 0.2 ? 1 : 0);
    const home = back * back * (3 - 2 * back);
    own.r = min(RUN, max(0, mix(r, 0, home) + kick));
    own.back = back;
    own.places[0] = LONG - END - own.r;
    own.places[1] = END + own.r;
  }
  return {
    ...own,
    own,
    tank,
    // the page has just been opened: the next picture is the first one, before sunrise
    begin() {
      fresh = true;
    },
    get opening() {
      return clock < BANG + ROLL;
    },
    // the picture at rest: at the end the cars have already gone back
    jump(v) {
      clock = fresh && v < 0.02 ? 0 : 99;
      kick = push = 0;
      back = want = v > 3.97 ? 1 : 0;
      fill = 9;
      since = 0;
      tank[0] = v > 3.6 || !clock ? 0 : 1;
      tank[1] = back;
      Object.assign(own, { pull: clock ? 1 : 0, flow: 0, wake: clock ? 1 : 0, bang: 99, dusk: 0 });
      own.wave.high = 0;
      set(v);
      crew.jump(v > 1.99 ? 1 : 0);
    },
    // `weight` got on
    load(side, weight) {
      push += (side ? -3.4 : 3.4) * weight;
    },
    again() {
      if (fill < 2.4) return;
      want = want ? 0 : 1;
      fill = 0;
      say('water');
    },
    step(v, dt) {
      fresh = false;
      const was = clock;
      clock += dt * (v > 0.02 ? 2.5 : 1);
      if (was < OPEN && clock >= OPEN) say('water');
      if (was < TIGHT && clock >= TIGHT) {
        say('rope');
        crew.hop(crew.fetch);
      }
      if (was < BANG && clock >= BANG) {
        say('bang');
        crew.cabin[1].v -= 7;
        crew.cabin[0].v += 3;
        crew.cabin[1].w += 0.5;
        own.bang = 0;
      }
      own.bang += dt;
      // the last stop: the tank is filled, and the line runs back by itself
      since = v > 3.97 ? since + dt : 0;
      if (since > 0.9 && since - dt <= 0.9 && !want) this.again();
      if (v < 3.9 && (want || back)) {
        want = 0;
        fill = 9;
        back = max(0, back - dt / 0.9);
      }
      const early = fill;
      fill += dt;
      if (early < 1.7 && fill >= 1.7) {
        say('bang');
        own.wave.at = 0;
        own.wave.high = 0.5;
        crew.cabin[0].v += 4;
        crew.cabin[1].v += 4;
        own.bang = 0;
      }
      own.dusk = v < 3.9 ? max(0, own.dusk - dt) : min(1, own.dusk + (since > 13 ? dt / 14 : 0));
      if (v >= 3.9 && fill > 1.9) back = want ? min(1, back + dt / HOME) : max(0, back - dt / HOME);

      const top = want ? 1 : 0;
      const start = clock < BANG;
      own.flow = start
        ? clip((clock - OPEN) / 0.15) * clip((FULL + 0.15 - clock) / 0.2)
        : fill < 1.5
          ? clip(fill / 0.15) * clip((1.5 - fill) / 0.2)
          : 0;
      if (start) tank[0] = ease(clip((clock - OPEN - 0.1) / (FULL - OPEN)));
      else if (v < 3.4) tank[0] = min(1, tank[0] + dt);
      else if (fill < 1.6) tank[top] = max(tank[top], clip(fill / 1.4));
      else tank[1 - top] = max(0, tank[1 - top] - dt * 0.7);
      if (v < 3.3) tank[1] = max(0, tank[1] - dt);
      // the rope: slack, then tight, then a wave all the way down
      own.pull = clock > 6 ? 1 : ease(clip((clock - TIGHT) / 0.22));
      if (clock < 6) {
        own.wave.at = clip((clock - TIGHT) / (BANG - TIGHT));
        own.wave.high = 0.9 * clip((clock - TIGHT) / 0.1) * Math.exp(-max(0, clock - BANG) * 4);
      } else {
        own.wave.at += dt / 0.9;
        own.wave.high *= Math.exp(-dt * 1.4);
      }
      own.wake = ease(clip((clock - 1.7) / 1.7));
      push += (-7 * kick - 2.6 * push) * dt;
      kick += push * dt;
      set(v);
    },
    // the lamps in a car, -1 for out. They come on one car after the other when somebody pulls the lever
    lamp: (side) => clip((clock - (side ? 0.62 : 0.34)) / 0.07) - 1,
    // how far the full car hangs in its springs
    get heavy() {
      return [0, 1].map((i) => 0.42 * tank[i] * (own.flow > 0 || clock < BANG ? 1 : 0.5));
    },
    // the crane at the top, the water that comes out of it, and what the glasses show
    draw(solid, parts, stands, big, how, t) {
      const top = back > 0 || want ? 1 : own.r > RUN / 2 ? 1 : 0,
        car = cars[top],
        out = top ? 1 : -1,
        k = big[top],
        [place] = stand(car, LONG - END, k);
      const x = out * (car.W / 2 + FUNNEL);
      const o = inside(place, [x, 0, 0]);
      solid.draw(parts.crane, standing(o, place, out, 1, 1, k), how[top]);
      cars.forEach((c, i) => {
        const s = stands[i];
        solid.draw(
          parts.water,
          standing(inside(s, [c.glass, 1.16, 1.24]), s, 1, 0.17, 0.02 + 3.5 * tank[i], s.k),
          how[i],
        );
      });
      if (own.flow <= 0.01) return null;
      const foot = inside(stands[top], [x, 2.35, 0.6]),
        from = inside(place, [x, SPOUT, 0.6]),
        r = own.flow * (0.17 + 0.02 * sin(t * 31));
      solid.draw(parts.water, standing(foot, place, 1, r, (from[1] - foot[1]) / k, k), how[top]);
      return { at: foot, big: k };
    },
  };
}
// three rows for something that is `thick` across and `high`
const standing = (o, { x, y, z }, flip, thick, high, k) => {
  const [a, b, c] = [flip * thick * k, high * k, thick * k];
  return [
    x[0] * a,
    y[0] * b,
    z[0] * c,
    o[0],
    x[1] * a,
    y[1] * b,
    z[1] * c,
    o[1],
    x[2] * a,
    y[2] * b,
    z[2] * c,
    o[2],
  ];
};
