/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The whole of it: keeps the time, follows the scroll, moves the eye down and in, and gives every part its turn.
import words, { list as games, spelling } from './words.js';
import { bookmark } from './reader.js';
import { apps } from './apps.js';
import { loaded } from './faces.js';
import { Glass } from './glass.js';
import { Pages } from './pages.js';
import { FOCUS, HIGH } from './place.js';
import { IRIS, Stack } from './stack.js';
import { Town } from './town.js';
import { Signs } from './signs.js';
import { Hands } from './hands.js';
import { Bang } from './bang.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';

const TALL = 0.8; // narrower than this share of its height, and the view is laid out for a phone
const FOLLOW = 13; // how fast the eye follows the scroll
const SWAY = { wide: [0.62, 0.34], tall: [0.34, 0.2] }; // how far the head moves after a tap, in units
const IDLE = 0.12; // and all by itself
const PAGES = { tall: 1536, wide: 2048, dense: 2560 }; // how large the pages are: on a phone, on a wide screen, on one with twice the dots
const DENSE = 1500; // that is, with more than this from top to foot
const LAMP = [1, 0.6, 0.24]; // the colour of every lamp
const HIS_LAMP = 3.3; // how far Botch's lamp reaches
const HOLE = 1.7; // units: and how wide a hole it makes in what passes in front of the two of them
const HOLD = [0.72, 0.6]; // how much of the way to the next place it takes until the one after it is painted, and until that is undone
const STEADY = { wide: [3.2, 1.6], tall: [2.4, 1.75] }; // how near his lamp has to come until the window stops flickering
const PEEK = [0.19, 1.2]; // how far one leans towards the shop that is looked at: share of the way, at most
const REFOCUS = 9; // how fast the eye refocuses
const ROOM = [
  [0.45, 1.45],
  [0.55, 0.9],
]; // what Botch and Fetch take up: half as wide, and high
const SLOW = 24; // milliseconds a frame: slower than this for a while, and there will be fewer dots
const FEWEST = 0.55;
const PATIENCE = 1100; // milliseconds: the words come up when what they stand on has been painted, and after this in any case
const TURN = 4; // units the eye goes until it is thought over again what to paint first

const $ = (s) => document.querySelector(s);
const root = document.documentElement;
const query = new URLSearchParams(location.search);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const still = () => calm.matches || query.has('still');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a + (b - a) * t;

const canvas = $('.glass');
const view = $('.view');
const run = $('.run');
const stops = [...document.querySelectorAll('.stop')];
const names = stops.map((s) => s.dataset.stop);
const pinned = query.has('u') ? Number(query.get('u')) : null;
const band = new Sound(plan);

class World {
  constructor(glass, first) {
    this.glass = glass;
    this.signs = new Signs(view);
    Object.assign(this, {
      time: 0,
      y: 0,
      pin: pinned,
      scale: glass.soft && pinned === null && !still() ? 0.8 : 1,
      sharp: FOCUS,
      peek: [0, 0],
      lean: [0, 0],
      shown: 0,
      wide: 0,
      high: 0,
    });
    this.apps = apps;
    this.hands = new Hands(view, this);
    this.build(first);
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.restoring = true;
      this.pages.close();
    });
    canvas.addEventListener('webglcontextrestored', async (e) => {
      e.preventDefault(); // no need to start the page over
      await this.glass.start();
      this.restoring = false;
      this.wide = 0;
      this.build();
      wake();
    });
  }

  /* ---- everything that depends on the size of the window ---- */
  build(first = 0) {
    const [wide, high] = [view.clientWidth, view.clientHeight];
    if (!wide || !high || (wide === this.wide && high === this.high)) return false;
    const at = this.town ? this.spot.u : first;
    Object.assign(this, { wide, high, unit: high / HIGH, tall: wide < high * TALL });
    root.classList.toggle('tall', this.tall);
    this.dots();
    const m = this.signs.measure(this.unit);
    const size = {
      bio: m.bio[0],
      job: m.job[0],
      talks: m.talk ?? [],
      posts: m.post ?? [],
      about: m.about[0],
      app: m.app?.[0] ?? [1, 1],
      ends: m.ends[0],
    };
    const w = wide / this.unit;
    const exits =
      $('.exits').getBoundingClientRect().height +
      parseFloat(getComputedStyle(root).fontSize) * (this.tall ? 0.7 : 1);
    const top = HIGH / 2 - exits / this.unit;
    const facts = {
      words,
      size,
      sizes: (what, i) => m[what]?.[i] ?? [1, 1],
      apps: games.map((a) => ({ ...a, word: spelling(a).after })),
      selected: apps.at,
    };
    this.town = new Town(
      names,
      (i) => ({ w, h: HIGH, tall: this.tall, top, under: this.signs.under(stops[i], this.unit) }),
      facts,
    );
    const { places, timeline, items, lamps, mood } = this.town;
    this.signs.hang(places, stops, this);
    this.rings();
    run.style.height = `${Math.round((timeline.long + 1) * high)}px`;
    const workshop = places[names.indexOf('studio')];
    const hot = this.bang?.hot;
    this.bang = new Bang(workshop, places.at(-1));
    this.bang.select(apps.at, hot);
    this.shops = places[names.indexOf('apps')] ?? null;
    this.exchange = places[names.indexOf('job')];
    this.steps = items.filter((it) => it.step !== undefined).map((it) => ({ it, y: it.y, t: 9 }));
    this.pages?.close();
    this.pages = new Pages(
      this.glass,
      PAGES[
        this.tall || navigator.deviceMemory <= 4
          ? 'tall'
          : !this.glass.soft && high * this.dpr > DENSE
            ? 'dense'
            : 'wide'
      ],
    );
    this.stack = new Stack(this.glass, this.pages, mood, items, lamps);
    this.first = null;
    this.y = this.pin !== null ? timeline.scroll(this.pin) : at ? timeline.scroll(at) : scrollY / high;
    if (at && this.pin === null) scrollTo({ top: this.y * high, behavior: 'instant' });
    this.look();
    this.hold();
    this.pages.keepSmall(this.town.crew(), this.town.things(this.bang.puffs), this.unit * this.dpr);
    return true;
  }
  dots() {
    const maxPixels = this.glass.soft ? 620000 : this.tall ? 1500000 : 2470000;
    this.dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(maxPixels / (this.wide * this.high)));
    const width = Math.max(1, Math.round(this.wide * this.dpr * this.scale)),
      height = Math.max(1, Math.round(this.high * this.dpr * this.scale));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
  }
  rings() {
    this.bells = this.town.items
      .filter((it) => it.bell !== undefined)
      .map((it) => ({ it, turn: it.turn, t: null }));
    const buttons = [...document.querySelectorAll('[data-bell]')];
    this.bells.forEach(({ it }) => {
      const el = buttons[it.bell];
      if (el) this.signs.tie(el, it, [0, -0.45]);
    });
  }

  /* ---- where the eye is ---- */
  look() {
    const { timeline } = this.town;
    let spot = timeline.at(this.y);
    // no travelling for whoever doesn't want it: the stop that is nearer
    if (still() && this.pin === null && spot.t)
      spot =
        spot.t < 0.5
          ? { ...spot, t: 0, u: spot.i + 0.25, way: spot.i }
          : timeline.at(timeline.stop(spot.i + 1));
    this.spot = spot;
    this.u = spot.u;
    this.eye = timeline.eye(spot);
    return spot;
  }
  get at() {
    return Math.min(names.length - 1, Math.round(this.spot.way));
  }
  // paints ahead: the place one is in and the next one, and when that has nearly been reached the one after it
  hold() {
    const { i, t } = this.spot;
    const z = this.eye[2] + FOCUS;
    if (Math.abs(z - this.pages.focus) > TURN) this.pages.turn(z);
    const last = names.length - 1;
    let from = this.first ?? i;
    if (i > from || (i === from && t > HOLD[0])) from = i + Number(t > HOLD[0]);
    else if (i < from && !(i === from - 1 && t > HOLD[1])) from = i;
    from = Math.min(from, last - 1);
    if (from === this.first) return;
    this.first = from;
    const dots = this.unit * this.dpr;
    for (const n of [from, from + 1]) this.pages.hold(n, this.town.wants(n, dots));
  }
  go(i, sunk = 0) {
    const top = Math.round(this.town.timeline.stop(i, sunk) * this.high);
    scrollTo({ top, behavior: still() ? 'instant' : 'smooth' });
  }

  /* ---- time ---- */
  // `dt`: seconds, never many. `real`: how long it has really been, for the eye, which keeps up with the page however few pictures there are
  step(dt, real = dt) {
    this.time += dt;
    const { town, time } = this;
    const { timeline, walkers, cars, far } = town;
    const calmly = still();
    const want = this.pin !== null ? timeline.scroll(this.pin) : clamp(scrollY / this.high, 0, timeline.long);
    this.y =
      calmly || this.pin !== null || Math.abs(want - this.y) < 0.0003
        ? want
        : mix(this.y, want, 1 - Math.exp(-real * FOLLOW));
    const from = this.eye[2];
    const spot = this.look();
    this.hold();
    const by = from === this.eye[2] ? null : this.stack.goneBy(from, this.eye[2]);
    if (by)
      this.sound('pass', by.x, {
        gain: Math.min(1.4, by.size / 9),
        pitch: 1.5 - Math.min(1, by.size / 14),
        gap: 0.16,
      });
    this.pages.tick(time, dt);
    this.bang.update(dt, calmly);
    this.refocus(real, calmly);
    // the head: towards a tap, a little by itself, and a jolt when something goes off
    const reach = SWAY[this.tall ? 'tall' : 'wide'];
    const [gx, gy] = calmly ? [0, 0] : this.hands.gaze(dt);
    const idle = calmly ? [0, 0] : [Math.sin(time * 0.31) * IDLE, Math.sin(time * 0.23 + 1) * IDLE * 0.5];
    const shake = calmly ? 0 : this.bang.shake;
    this.lean = [gx * reach[0] + idle[0] + this.peek[0], gy * reach[1] + idle[1] + this.peek[1] + shake];
    this.eye[0] += this.lean[0];
    this.eye[1] += this.lean[1];
    this.lean[1] -= shake * 0.5;

    walkers.update(spot, dt, time, calmly);
    if (walkers.note !== null) this.stepOn(walkers.note);
    for (const s of this.steps) {
      s.t += dt;
      s.it.y = s.y - 0.07 * Math.exp(-s.t * 5) * Number(!calmly);
      s.it.shine = 1 + 1.6 * Math.exp(-s.t * 3);
    }
    cars.update(walkers.s, time, calmly);
    far.move(spot, this.eye);
    for (const b of this.bells) {
      if (b.t !== null) b.t += dt;
      b.it.turn = b.turn + (b.t === null || calmly ? 0 : 0.3 * Math.sin(b.t * 6.5) * Math.exp(-b.t * 1.1));
    }
    const lamp = walkers.lamp;
    const { pane, o } = this.exchange;
    const [none, all] = STEADY[this.tall ? 'tall' : 'wide'];
    this.steady =
      Math.abs(lamp.z - o[2]) < 3
        ? clamp((none - Math.hypot(lamp.x - pane[0], lamp.y - pane[1])) / (none - all))
        : 0;
    this.stack.wake([lamp, ...this.hands.light()], dt, this.eye[2] + FOCUS, calmly);
    if (this.at !== this.shown) {
      this.shown = this.at;
      root.dataset.chamber = names[this.at];
      band.mood(this.at);
    }
  }
  // the eye goes from one shop to the next: what was sharp gets soft, what was soft gets sharp
  refocus(dt, calmly) {
    let [sharp, x, y] = [FOCUS, 0, 0];
    const n = this.shops?.n;
    const near = this.shops ? clamp(1 - Math.abs(this.spot.way - n) * 3) : 0;
    this.shops?.row.step(calmly ? 1 : dt);
    if (near && this.shops.windows.length) {
      const win = this.shops.windows[apps.at] ?? this.shops.windows[0];
      const [ex, ey, ez] = this.town.timeline.eye({ i: n, f: 0, t: 0 });
      sharp = mix(FOCUS, win.z - ez, near);
      [x, y] = [win.x - ex, win.y - ey].map((v) => clamp(v * PEEK[0], -PEEK[1], PEEK[1]) * near);
    }
    const e = calmly || this.pin !== null ? 1 : 1 - Math.exp(-dt * REFOCUS);
    this.sharp = mix(this.sharp, sharp, e);
    this.peek = [mix(this.peek[0], x, e), mix(this.peek[1], y, e)];
  }
  draw() {
    const { town, eye, lean, bang, stack, walkers = town.walkers } = this;
    const pond = clamp((this.spot.way - (names.length - 1) + 0.86) / 0.4);
    const { botch, fetch } = walkers;
    const lamp = { ...walkers.lamp, far: HIS_LAMP };
    const many = stack.fill({
      eye,
      lean,
      time: this.time,
      dots: this.unit * this.dpr * this.scale,
      wide: this.wide / this.unit,
      still: still(),
      clear: bang.clear,
      soot: (z) => bang.soot(z),
      notes: names[this.at] === 'writing',
      loose: [botch.it, fetch.it, ...town.cars.items, ...bang.items],
      water: town.lake,
      pond,
      steady: this.steady,
      walker: { x: botch.it.x + 0.5, z: botch.it.z, wind: walkers.wind },
    });
    const crew = [botch.it, fetch.it].map((it, i) => {
      const k = FOCUS / (it.z - eye[2]);
      const [x, y] = [(it.x - eye[0]) * k + lean[0], (it.y - eye[1]) * k + lean[1]];
      return [x - ROOM[i][0], y + ROOM[i][1], x + ROOM[i][0], y];
    });
    const [left, right] = crew;
    const [x, y] = [(left[0] + right[2]) / 2, (left[1] + left[3]) / 2];
    const aspect = canvas.width / canvas.height;
    const mood = town.mood.at(this.spot.way);
    const flash = bang.flash;
    mood.skyIn = mood.skyIn.map((v) => v * (1 + 0.4 * flash));
    this.glass.draw(many, {
      ...mood,
      eye,
      lean,
      sharp: this.sharp,
      lens: [HIGH / 2, FOCUS, aspect, canvas.height],
      iris: IRIS,
      clock: still() ? 0 : this.time,
      ramp: town.mood.ramp,
      lamp: stack.burning([lamp], eye),
      lampInk: LAMP.map((v) => v * (1 + 2.5 * flash)),
      him: [x / aspect / (HIGH / 2), y / (HIGH / 2), botch.it.z - 0.5, HOLE / (HIGH / 2)],
      water: town.lake,
      pond,
    });
    const bare = this.pages.legible(this.at) ? '' : names[this.at];
    if (bare !== this.bare) view.dataset.bare = this.bare = bare;
    this.signs.place(eye, lean, crew);
  }

  /* ---- what can be done here ---- */
  sound(name, x = 0, more = {}) {
    if (this.pin !== null) return;
    band.play(name, { pan: clamp(((x - this.eye[0]) / (this.wide / this.unit)) * 1.6, -0.8, 0.8), ...more });
  }
  ring(n) {
    const bell = this.bells.find((b) => b.it.bell === n);
    if (!bell) return;
    bell.t = 0;
    this.sound('bell', bell.it.x, { note: n });
    const { botch, fetch } = this.town.walkers;
    botch.do('pull', this.time, 0.9);
    fetch.do('up', this.time, 1.6);
  }
  stepOn(note) {
    const s = this.steps.find(({ it }) => it.step === note);
    if (s) s.t = 0;
    this.sound('key', s?.it.x, { note });
  }
  explode() {
    if (!this.bang.go(still())) return;
    wake();
    if (!this.bang.letters) {
      this.sound('lamp', this.bang.place.bomb.x);
      this.town.walkers.fetch.do('wag', this.time, 1.5);
      return;
    }
    const { bomb } = this.bang.place;
    this.sound('bang', bomb.x);
    const { botch, fetch } = this.town.walkers;
    if (still()) return;
    botch.do('duck', this.time, 1.3);
    fetch.do('duck', this.time, 1.1);
    setTimeout(() => {
      botch.do('cheer', this.time, 2.4);
      fetch.do('cheer', this.time, 2.8);
    }, 1350);
  }
  // is there anything to draw again when nothing moves by itself?
  busy() {
    const now = `${scrollY} ${apps.at} ${this.bang.t !== null} ${this.time < this.town.walkers.botch.until} ${this.town.walkers.goal - this.town.walkers.roam}`;
    const same = now === this.was && this.bang.t === null;
    this.was = now;
    return !same;
  }
  run(n = 1) {
    for (let i = 0; i < n; i++) this.step(0.05);
    this.draw();
  }
  // until everything that can be seen from here has been painted
  async painted() {
    while (!this.pages.idle) {
      this.pages.tick(this.time - 9, 0, true);
      await new Promise((done) => setTimeout(done, 8));
    }
  }
}

await loaded;
const glass = new Glass(canvas);
await glass.start();
let first = 0;
bookmark()((index, el, control) => {
  // The shops are a stop inside the studio.
  first = control ? stops.indexOf(control.closest('.stop')) : index;
});
root.classList.add('js');
const world = (window.world = new World(glass, first));
window.photograph = async (u, warm = 2) => {
  world.pin = u;
  world.y = world.town.timeline.scroll(u);
  world.look();
  world.hold();
  await world.painted();
  world.run(Math.max(1, warm));
  return `${world.stack.seen} things`;
};

apps.onFrame(({ d }) => {
  world.shops?.row.turn(apps.at, d, still());
  world.bang.select(apps.at);
  wake();
  const { walkers } = world.town;
  world.sound('focus', world.eye[0] + d * 3, { pitch: d > 0 ? 1 : 0.84 });
  walkers.fetch.do('wag', world.time, 1.2);
  walkers.botch.do('up', world.time, 1.6);
});
$('[data-bomb]')?.addEventListener('click', () => world.explode());
document.querySelectorAll('[data-bell]').forEach((b, i) => b.addEventListener('click', () => world.ring(i)));
// a key press that lands on something further down brings its place along
view.addEventListener('focusin', (e) => {
  view.scrollTop = 0;
  if (!e.target.matches(':focus-visible')) return;
  const block = world.signs.of(e.target);
  const i = stops.indexOf(e.target.closest('.stop'));
  if (i < 0) return;
  const place = world.town.places[i];
  const { spot } = world;
  const sunk = block?.lift
    ? place.fall * (spot.i === i ? spot.f : Number(spot.i > i))
    : block
      ? clamp(place.o[1] - block.y, 0, place.fall)
      : 0;
  if (spot.i !== i || spot.t || Math.abs(spot.f * place.fall - sunk) > 1.5)
    scrollTo({ top: Math.round(world.town.timeline.stop(i, sunk) * world.high), behavior: 'instant' });
});

let last = 0;
let begun = null; // when the first picture was shown, until the words are there
let stepped = 0; // when the last picture was made
let slow = 0;
let resized = 0;
let pending = 0;
function ask() {
  if (!pending && !document.hidden && !world.restoring && pinned === null)
    pending = requestAnimationFrame(loop);
}
function wake() {
  if (pinned !== null) return;
  world.was = null;
  world.pages.rest = 0;
  ask();
}
function loop(now) {
  pending = 0;
  if (document.hidden || world.restoring) return (last = now);
  const gap = Math.max(0, now - last);
  last = now;
  if (begun !== null && (world.pages.legible(world.at) || now - begun > PATIENCE)) {
    begun = null;
    root.classList.add('lit');
    document.title += ' ready';
  }
  if (gap > 0 && gap < 1500) {
    slow = mix(slow, Number(gap > SLOW), 0.04);
    if (slow > 0.8 && world.scale > FEWEST) {
      world.scale *= 0.82;
      slow = 0;
      world.dots();
    }
  }
  if (world.pages.waits(gap)) return ask();
  if (still() && world.pages.idle && !world.busy()) return;
  const real = Math.max(0, now - stepped) / 1000 || 0.016;
  stepped = now;
  world.step(Math.min(0.05, real), Math.min(0.5, real));
  world.draw();
  ask();
}
if (pinned !== null) {
  console.log(await window.photograph(pinned, Number(query.get('warm') ?? 2)));
  root.classList.add('lit');
  document.title += ' ready';
} else {
  world.run(1);
  last = begun = stepped = performance.now();
  ask();
  addEventListener('scroll', wake, { passive: true });
  addEventListener('click', wake);
  calm.addEventListener('change', wake);
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(pending);
    pending = 0;
    if (!document.hidden) {
      last = stepped = performance.now();
      wake();
    }
  });
}
addEventListener('resize', () => {
  clearTimeout(resized);
  resized = setTimeout(() => {
    if (!world.build()) return;
    wake();
    if (world.pin !== null) world.painted().then(() => world.run(1));
  }, 160);
});
