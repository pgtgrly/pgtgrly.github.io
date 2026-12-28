/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the dog does. He is the growing end of the mould: wherever he runs, his tail stays behind as a vein, and that is how it gets there.
import { clamp, mix, smooth } from '../../kit/shape.js';
import { still, small, noise } from '../page.js';
import { feed } from '../mould/food.js';
import { track, sow } from '../mould/ground.js';
import { plate, splash } from './plate.js';
import { path } from './path.js';
import { dogParts, mouth, behind } from './dog-shape.js';
import { place } from './figure.js';
import { comb } from './comb.js';

const PACE = 3.3, // body heights a second, running
  CREEP = 0.16,
  PATIENCE = 9, // seconds that he can wait for an oat that nobody lets him have
  HOLD = 2.6; // for how long the way he took is kept open, until the mould uses it by itself

export const dog = {
  homes: [], // where he belongs at each stop: { x, y, s }, his feet and his height
  stop: 0,
  x: 0,
  y: 0,
  s: 100,
  dir: 1,
  mode: 'home', // home, run, eat, bring
  goal: null, // the oat he is after
  way: [],
  speed: 0,
  left: 0, // seconds that what he is doing still takes
  steps: [], // where his tail has been
  held: 0,
  carry: false, // the bomb
  glad: 0,
  hop: 0,
  flat: 1, // 0 is a puddle
  since: 0, // since when he has been waiting
  p: {
    run: 0,
    phase: 0,
    sit: 1,
    low: 0,
    nod: 0,
    look: [0, 0],
    shut: 0,
    glad: false,
    wide: 0,
    wag: 0,
    happy: 0.3,
    ear: 0,
    paw: 0,
    chew: 0,
  },
};
const home = () => dog.homes[Math.min(dog.stop, dog.homes.length - 1)],
  tail = () => [dog.x - Math.sign(dog.dir || 1) * behind * dog.s * 0.75, dog.y - 2],
  mind = (o) => (o.ready && !o.told ? false : !o.had);

export const settleIn = (homes) => {
  dog.homes = homes;
  Object.assign(dog, {
    mode: 'home',
    goal: null,
    way: [],
    steps: [],
    speed: 0,
    carry: false,
    since: plate.t,
  });
  if (!homes.length) return;
  const h = home();
  Object.assign(dog, { x: h.x, y: h.y, s: h.s, dir: h.dir });
  for (const o of homes) {
    const x = o.x - o.dir * behind * o.s * 0.75;
    feed(plate.net, { x, y: o.y, kin: 0, far: 340, weight: 0.8, loud: true });
    sow(plate.net, x, o.y);
  }
};
const stepTail = () => {
  const [x, y] = tail(),
    last = dog.steps.at(-1);
  if (last && Math.hypot(x - last[0], y - last[1]) < plate.net.g * 0.6) return;
  dog.steps.push([x, y]);
};
// the vein behind him: kept open until the mould has found out that it is a good one
export const hold = () => {
  if (plate.t > dog.held) return;
  for (let i = 1; i < dog.steps.length; i++) track(plate.net, ...dog.steps[i - 1], ...dog.steps[i]);
};
const run = (x, y, mode = 'run', straight = false) => {
  dog.way = straight ? [[x, y]] : path(plate.net, dog.x, dog.y, x, y);
  dog.mode = mode;
  dog.p.sit = Math.min(dog.p.sit, 0.6);
  dog.steps = [tail()];
};
// where he stands to eat what is at x, y
const beside = (x, y) => {
  const d = x > dog.x ? 1 : -1;
  return [x - d * dog.s * 0.52, y + dog.s * 0.12, d];
};
export const pat = () => {
  dog.glad = plate.t + 1.8;
  dog.hop = 1;
  noise('bark');
};
// he is told that he may
export const allow = () => {
  for (const o of plate.given)
    if (o.ready && !o.told) {
      o.told = true;
      noise('bark');
    }
};
const eat = () => {
  const o = dog.goal,
    [x, y] = tail();
  track(plate.net, x, y, o.x, o.y);
  dog.steps.push([o.x, o.y]);
  dog.held = plate.t + HOLD;
  if (o.n === undefined) feed(plate.net, o);
  o.had = true;
  o.eaten = Math.min(o.eaten, plate.net.t);
  dog.mode = 'eat';
  dog.left = 0.9;
  noise('ooze');
};
const next = () => {
  const { given, top, H } = plate,
    seen = given.filter((o) => mind(o) && !o.air && o.y > top - 40 && o.y < top + H + 40);
  if (!seen.length) return false;
  dog.goal = seen.reduce((a, b) =>
    Math.hypot(b.x - dog.x, b.y - dog.y) < Math.hypot(a.x - dog.x, a.y - dog.y) ? b : a,
  );
  const [x, y] = beside(dog.goal.x, dog.goal.y);
  run(x, y);
  return true;
};
// the nearest way out of the picture that leads past nobody and over no words
const away = () => {
  const { x, y, s } = home(),
    { W, H, top } = plate;
  return W - x < s * 1.6 ? [W + s * 1.1, y] : [x + s * 0.3, Math.max(y, top + H) + s * 1.2];
};
// off he goes, and comes back with something that is not an oat
export const bring = () => {
  const { bomb } = plate;
  if (!plate.word || !bomb || dog.carry) return;
  if (still) {
    Object.assign(bomb, {
      place: 'down',
      x: bomb.spot[0],
      y: bomb.spot[1],
      bad: plate.net.t,
      eaten: plate.net.t,
    });
    return;
  }
  bomb.place = 'away';
  bomb.bad = -1;
  run(...away(), 'bring', true);
};
// never mind the bomb
export const forget = () => {
  if (dog.mode !== 'bring') return;
  dog.carry = false;
  run(home().x, home().y, 'back');
};
const arrive = () => {
  const { bomb } = plate;
  if (dog.mode === 'run' && dog.goal) return eat();
  if (dog.mode === 'bring' && !dog.carry) {
    dog.carry = true;
    bomb.place = 'carried';
    const [mx] = mouth(dog.p),
      side = dog.x < bomb.spot[0] ? -1 : 1; // he comes from there, and puts it down in front of him
    return run(bomb.spot[0] + side * mx * dog.s, bomb.spot[1] + dog.s * 0.35, 'bring', true);
  }
  if (dog.mode === 'bring') {
    dog.carry = false;
    Object.assign(bomb, {
      place: 'down',
      x: bomb.spot[0],
      y: bomb.spot[1],
      fell: plate.t,
      eaten: 1e9,
      bad: -1,
    });
    dog.glad = plate.t + 1.4;
    noise('bark');
  }
  const h = home();
  if (Math.hypot(h.x - dog.x, h.y - dog.y) > dog.s * 0.4) return run(h.x, h.y, 'back');
  dog.mode = 'home';
};
const walk = (dt) => {
  let [x, y] = dog.way[0];
  const reach = Math.max(6, dog.s * 0.12);
  while (dog.way.length > 1 && Math.hypot(x - dog.x, y - dog.y) < Math.max(reach, plate.net.g)) {
    dog.way.shift();
    [x, y] = dog.way[0];
  }
  const dx = x - dog.x,
    dy = y - dog.y,
    q = Math.hypot(dx, dy),
    last = dog.way.length === 1,
    top = PACE * dog.s * (small ? 0.9 : 1) * (last ? clamp(q / (dog.s * 0.5), 0.25, 1) : 1);
  dog.speed = mix(dog.speed, top, 1 - Math.exp(-dt * 7));
  const go = Math.min(q, dog.speed * dt);
  if (q > 0.01) {
    dog.x += (dx / q) * go;
    dog.y += (dy / q) * go;
  }
  if (Math.abs(dx) > 4) dog.turn = Math.sign(dx);
  stepTail();
  dog.held = plate.t + HOLD;
  if (last && q < 5) {
    dog.way = [];
    dog.speed = 0;
    if (dog.goal) dog.turn = dog.goal.x > dog.x ? 1 : -1;
    arrive();
  }
};
// an oat he has been shown and may not have yet. He waits, then he creeps, then he can't help it
const wait = (dt) => {
  const o = plate.given.find((g) => g.ready && !g.told);
  dog.p.low = mix(dog.p.low, 0, 1 - Math.exp(-dt * 4));
  if (!o || dog.stop) return;
  dog.turn = o.x > dog.x ? 1 : -1;
  const k = plate.t - dog.since;
  if (k < PATIENCE) return;
  const [x, y] = beside(o.x, o.y),
    q = Math.hypot(x - dog.x, y - dog.y);
  if (q < dog.s * 0.7 || k > PATIENCE + 9) return allow();
  const go = Math.sin(plate.t * 1.7) > -0.3;
  dog.p.low = mix(dog.p.low, 1, 1 - Math.exp(-dt * 5));
  if (!go) return;
  dog.x += ((x - dog.x) / q) * CREEP * dog.s * dt * 2;
  dog.y += ((y - dog.y) / q) * CREEP * dog.s * dt * 2;
  dog.p.phase += dt * 5;
  dog.p.run = 0.16;
  dog.held = plate.t + HOLD;
  stepTail();
};
export const live = (dt, stop) => {
  if (!dog.homes.length) return;
  if (stop !== dog.stop) {
    // he comes along when the page moves on
    dog.stop = stop;
    const h = home(),
      { top, H } = plate;
    dog.goal = null;
    dog.carry = false;
    if (plate.bomb?.place === 'carried') plate.bomb.place = 'away';
    dog.y = clamp(dog.y, top - dog.s, top + H + dog.s);
    if (still) Object.assign(dog, { x: h.x, y: h.y, mode: 'home' });
    else run(h.x, h.y, 'back', true);
  }
  dog.s = mix(dog.s, home().s, 1 - Math.exp(-dt * 3));
  if (dog.way.length) walk(dt);
  else if (dog.mode === 'eat') {
    dog.left -= dt;
    if (dog.left < 0) {
      dog.goal = null;
      dog.mode = 'home';
      dog.glad = plate.t + 1.2;
      dog.since = plate.t;
    }
  } else if (!next()) {
    const h = home();
    if (
      dog.stop &&
      dog.mode === 'home' &&
      plate.t - dog.since > 0.8 &&
      Math.hypot(h.x - dog.x, h.y - dog.y) > dog.s * 0.4
    )
      run(h.x, h.y, 'back');
    else if (!dog.way.length) wait(dt);
  }
  if (dog.mode === 'home' && !dog.way.length && !dog.goal && dog.stop) dog.turn = home().dir;
  body(dt);
};
// how all that looks
const body = (dt) => {
  const { p } = dog,
    { t, ptr } = plate,
    ease = (k) => 1 - Math.exp(-dt * k),
    pace = clamp(dog.speed / (PACE * dog.s));
  dog.dir = mix(dog.dir, dog.turn ?? 1, ease(11));
  p.run = mix(p.run, dog.way.length ? pace : 0, ease(9));
  p.phase += (dog.speed * dt) / (dog.s * 0.19);
  p.sit = mix(p.sit, dog.mode === 'home' && !dog.way.length && p.low < 0.3 ? 1 : 0, ease(6));
  p.glad = t < dog.glad;
  p.happy = mix(p.happy, p.glad ? 1 : dog.way.length ? 0.2 : 0.45, ease(5));
  p.wag += dt * (p.glad ? 19 : 8);
  p.ear = mix(p.ear, p.run + dog.hop * 0.7, ease(7));
  p.chew = dog.mode === 'eat' ? Math.abs(Math.sin(t * 13)) : mix(p.chew, 0, ease(12));
  dog.hop = Math.max(0, dog.hop - dt * 2.4);
  const b = (t * 0.27 + 0.4) % 1;
  p.shut = b < 0.035 ? 1 : 0;
  const o = dog.goal ?? plate.air?.oat ?? plate.given.find((g) => g.ready && !g.told),
    at =
      ptr && t - ptr.t < 3 && !dog.goal
        ? [ptr.x, plate.top + ptr.y]
        : o
          ? [plate.air?.x ?? o.x, plate.air?.y ?? o.y]
          : null,
    f = Math.sign(dog.dir || 1),
    lx = at ? clamp(((at[0] - dog.x) * f) / (dog.s * 2), -1, 1) : Math.sin(t * 0.7) * 0.5,
    ly = at ? clamp((dog.y - dog.s * 0.7 - at[1]) / (dog.s * 1.6), -1, 1) : 0;
  p.look = [mix(p.look[0], lx, ease(8)), mix(p.look[1], ly, ease(8))];
  p.nod = mix(p.nod, dog.mode === 'eat' ? -1.1 : dog.way.length ? 0 : ly * 0.8, ease(8));
  p.wide = mix(
    p.wide,
    comb(plate.bomb ? Math.hypot(dog.x - plate.bomb.x, dog.y - plate.bomb.y) : 0) > 0.2 ? 1 : 0,
    ease(10),
  );
  p.paw =
    mix(p.paw, !dog.stop && o?.ready && !o.told && Math.sin(t * 1.1) > 0.55 ? 1 : 0, ease(9)) *
    (p.sit > 0.7 ? 1 : 0);
  if (dog.carry) {
    const [mx, my] = mouth(p);
    Object.assign(plate.bomb, { x: dog.x + mx * dog.s * dog.dir, y: dog.y - my * dog.s - hopped() });
  }
};
const hopped = () => Math.sin(smooth(0, 1, dog.hop) * Math.PI) * dog.s * 0.3;
export const dogBars = () =>
  dog.homes.length && dog.y > plate.top - dog.s && dog.y < plate.top + plate.H + dog.s * 2
    ? place(dogParts(dog.p), {
        x: dog.x + tremble(dog),
        y: dog.y - hopped(),
        s: dog.s,
        dir: dog.dir,
        flat: dog.flat,
      })
    : [];
// while the honeycomb runs through the plate, nobody stands still
export const tremble = (o) => {
  const { bomb, t } = plate,
    k = bomb ? comb(Math.hypot(o.x - bomb.x, o.y - bomb.y)) : 0;
  return k > 0.05 ? Math.sin(t * 61) * k * 1.6 : 0;
};
export const onDog = (x, y) =>
  Math.abs(x - dog.x) < dog.s * 0.62 && y < dog.y + dog.s * 0.12 && y > dog.y - dog.s * 1.1;
export const startle = () => {
  dog.hop = 1;
  splash(dog.x, dog.y - dog.s * 0.4, { n: 5 });
};
