/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Falling sand: the whole page is one sheet of grains. This file starts it and keeps it running.
import { apps } from './apps.js';
import { Gpu } from './gpu.js';
import { Grains } from './grains.js';
import { Hand } from './hand.js';
import { clamp, mix } from './kit/shape.js';
import { Painter } from './painter.js';
import { Bomb } from './show/bomb.js';
import { Crew } from './show/crew.js';
import { Hills } from './show/hills.js';
import { Picture } from './show/picture.js';
import { Tiles } from './show/tiles.js';
import { Sound } from './sound/sound.js';
import { plan as music } from './tune.js';
import { measure } from './world/page.js';
import { plan } from './world/plan.js';

const root = document.documentElement;
const query = new URLSearchParams(location.search);
const canvas = document.querySelector('canvas.grains');
const band = canvas?.dataset.grains === 'band'; // the small chamber on top of an inner page
const pinned = query.has('u'); // for the test bench: time only passes when it is told to
const still = query.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const AHEAD = 90; // cells above and below the window that keep moving
const LOOKS = 5; // seconds somebody can look at the bomb before Botch gets an idea

class World {
  top = 0;
  time = 0;
  #fine = 1;
  #flame = 0; // seconds until the flame that Botch threw gets there
  #seen = 0;
  #warm = new Set();
  constructor() {
    const say = (name, x, more) => this.say(name, x, more);
    this.gpu = new Gpu(canvas, pinned || still);
    this.grains = new Grains(this.gpu);
    this.painter = new Painter(this.gpu, canvas, +canvas.dataset.room || 0);
    this.crew = new Crew(this.grains, say);
    this.bomb = new Bomb(this.grains, this.painter, say);
    this.picture = new Picture(this.grains, say);
    this.tiles = new Tiles(this.gpu, this.grains, this.painter, say);
    this.hills = new Hills(this.grains, still);
    if (!band) this.sound = new Sound(music);
  }
  say(name, x, more) {
    this.sound?.play(name, { pan: clamp((x / this.page.W - 0.5) * 1.3, -0.8, 0.8), ...more });
  }
  room(y) {
    return this.grid.of(y);
  }
  layout() {
    const page = measure(canvas, band, this.#fine, this.gpu.longest);
    this.page = page;
    this.hills.lay();
    this.grid = plan(page, (height, shade) => this.hills.cell(height, shade));
    this.grains.load(this.grid, page);
    this.painter.load(page, this.grid);
    this.crew.load(page, this.grid);
    this.bomb.load(this.grid.bomb, page);
    this.picture.load(this.grid.bomb, page);
    this.tiles.load(page);
    this.hills.load(this.grid.hills, page, this.grid.st);
    this.grid.st = this.grid.home = null; // it is all on the graphics card now
    this.#warm.clear();
    this.#flame = 0;
    if (apps.at) this.show(apps.app, true);
    this.place();
  }
  size() {
    this.page.vh = band ? canvas.clientHeight : innerHeight;
    this.painter.size();
  }
  place() {
    const { page } = this;
    this.top = band ? 0 : clamp(scrollY / page.C, 0, Math.max(0, page.H - page.vh / page.C));
  }

  /* ---- what can be asked of the studio's chamber ---- */
  light() {
    if (this.bomb.stage !== 'idle' || this.#flame) return;
    const thrown = !still && this.crew.throwFlame(...this.bomb.tip);
    this.#flame = thrown ? 1.3 : 0.01;
    this.#seen = 1e3;
  }
  take(word) {
    if (word === 'now') return this.tiles.take();
    const x = this.crew.run ? mix(...this.crew.run, 0.32) : this.tiles.end;
    this.crew.dig(x, () => this.tiles.grow(x, this.crew.fetch?.foot ?? this.tiles.floor));
  }
  show(app, atOnce) {
    const other = apps.at > 0;
    if (other) this.bomb.leave();
    this.tiles.rest(other);
    this.crew.shy(other);
    this.picture.show(app, apps.at, atOnce);
    if (atOnce && !other) this.bomb.back();
  }

  /* ---- time ---- */
  step(dt, ticks) {
    const { page, grains, painter, bomb, top } = this;
    const bottom = top + page.vh / page.C;
    this.time += dt;
    const near = page.caves[1] && !band && bottom > page.caves[1].y0 + 20 && top < page.caves[1].y1 - 20;
    if (near && (this.#seen += dt) > LOOKS && this.#seen < 1e3 && !still) this.light();
    if (this.#flame > 0 && (this.#flame -= dt) <= 0) {
      this.#flame = 0;
      bomb.light();
    }
    bomb.step(dt, (x) => {
      this.tiles.blast();
      this.crew.blast(x);
    });
    if (this.picture.step(dt) && !apps.at) bomb.back();
    if (bomb.made && bomb.stage === 'idle' && !painter.spark[3])
      painter.spark.set([...bomb.tip, 5.6 * bomb.made.q, 1]);
    this.tiles.step(dt);
    this.crew.step(dt, { top, bottom, bomb });
    if (!still) this.hills.step(dt, top, bottom);
    grains.pass(dt);
    for (const b of painter.bursts) b.age += dt;
    painter.bursts = painter.bursts.filter((b) => b.age < 2.6).slice(-8);
    painter.flash *= Math.exp(-dt * 5.5);
    grains.tilt += ((this.hand?.lean ?? 0) - grains.tilt) * Math.min(1, dt * 6);
    const deep = page.vh / page.C;
    if (ticks)
      grains.run(
        ticks,
        Math.max(0, Math.floor(top - AHEAD)),
        Math.min(page.H, Math.ceil(bottom + deep * 0.42)),
      );
  }
  draw(relight = true) {
    const { bomb, painter } = this;
    painter.extra = [];
    if (bomb.stage === 'lit') {
      const [x, y, r] = painter.spark;
      painter.extra.push({ x, y, r: r * 1.3, c: [1.7, 1.05, 0.5], k: 0.7 + 0.3 * Math.random() });
    }
    if (painter.flash > 0.02 && bomb.made)
      painter.extra.push({
        x: bomb.made.x,
        y: bomb.made.y,
        r: bomb.made.r,
        c: [2.6, 1.1, 0.35],
        k: painter.flash,
      });
    painter.draw(this.grains, this.top, this.time, relight);
  }
  /* one picture that does not move: every chamber has had a moment to settle the first time it is seen */
  shot() {
    this.place();
    const i = this.room(this.top + (this.page.vh / this.page.C) * 0.4);
    if (!this.#warm.has(i)) {
      this.#warm.add(i);
      for (let k = 0; k < 14; k++) this.step(0.03, 1);
    }
    this.draw();
  }
  /* a machine that cannot keep up gets bigger grains, and after that a softer picture */
  slower(ms, frames) {
    if (frames === 14 && ms > 42 && this.#fine === 1) {
      this.#fine = band ? 1.4 : 1.7;
      this.layout();
    } else if (ms > 30 && this.painter.scale > 0.5 && frames % 12 === 0) {
      this.painter.scale = Math.max(0.5, this.painter.scale * 0.84);
      this.size();
    }
  }
}

/* ---- running ---- */
function run(world) {
  let last = 0;
  let asked = 0;
  let ms = 0;
  let left = 0; // time that has not been turned into ticks yet
  let frames = 0;
  let live = true;
  const frame = (now) => {
    asked = 0;
    if (!live || document.hidden) return;
    const gap = Math.max(0, now - last);
    const dt = clamp(gap / 1000, 0.004, 0.05);
    last = now;
    if (++frames > 3 && gap < 1500) {
      ms = ms * 0.9 + gap * 0.1;
      world.slower(ms, frames);
    }
    world.place();
    world.sound?.mood(world.room(world.top + (world.page.vh / world.page.C) * 0.45));
    left = Math.min(left + dt, 0.05);
    const ticks = clamp(Math.floor(left * 60), 0, ms > 40 ? 1 : 3);
    left -= ticks / 60;
    world.hand?.step(dt);
    world.step(dt, ticks);
    world.draw(ms < 24 || frames % 2 === 0);
    lean(world.grains.tilt);
    asked = requestAnimationFrame(frame);
  };
  world.wake = () => {
    if (asked || !live || document.hidden) return;
    last = performance.now();
    asked = requestAnimationFrame(frame);
  };
  document.addEventListener('visibilitychange', world.wake);
  if (band)
    new IntersectionObserver(([e]) => {
      live = e.isIntersecting;
      world.wake();
    }).observe(canvas);
  world.wake();
}
let leaning = 0;
const lean = (tilt) => {
  if (Math.abs(tilt - leaning) < 0.0005) return;
  leaning = tilt;
  document.body.style.setProperty('--tilt', `${(tilt * 4.2).toFixed(2)}deg`);
};
/* with reduced motion the picture is only made again when the page has moved */
function stand(world) {
  let asked = 0;
  world.wake = () => {
    asked ||= requestAnimationFrame(() => {
      asked = 0;
      world.shot();
    });
  };
  if (!band) addEventListener('scroll', world.wake, { passive: true });
  world.shot();
}
/* for the test bench: ?u=2 is the third stop, and `photograph` goes to any other */
function pin(world) {
  canvas.style.transition = 'none';
  world.wake = () => {};
  window.world = {
    all: world,
    run(n) {
      for (let i = 0; i < n; i++) world.step(1 / 30, 1);
      world.draw();
    },
  };
  window.photograph = (u, ticks = 20) => {
    const { stops } = world.page;
    const i = Math.min(stops.length - 1, Math.floor(u));
    scrollTo({ top: mix(stops[i] ?? 0, stops[i + 1] ?? root.scrollHeight, u - i), behavior: 'instant' });
    world.place();
    window.world.run(ticks);
    return `${world.page.C.toFixed(2)} ${world.page.W}x${world.page.H}`;
  };
  photograph(+query.get('u'), +(query.get('warm') || 20));
}

function listen(world) {
  const click = (css, act) =>
    document.querySelectorAll(css).forEach((b) => b.addEventListener('click', () => (act(b), world.wake())));
  click('[data-fuse]', () => world.light());
  click('[data-take]', (b) => world.take(b.dataset.take));
  apps.on(({ app }) => {
    world.show(app, still);
    if (still) for (let i = 0; i < 40; i++) world.step(0.03, 1);
    world.wake();
  });
  let timer = 0;
  addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const wide = band ? canvas.clientWidth : root.clientWidth;
      if (band || Math.abs(wide - world.page.vw) > 1) world.layout();
      else world.size();
      world.wake();
    }, 160);
  });
  // the page can get longer when its letters arrive
  document.fonts?.ready.then(() => {
    if (band || Math.abs(document.body.scrollHeight / world.page.C - world.page.H) < 3) return;
    world.layout();
    world.wake();
  });
}

async function start() {
  const world = new World();
  await world.gpu.ready();
  if (!band && !still) world.hand = new Hand(world);
  world.layout();
  root.classList.add('lit');
  (pinned ? pin : still ? stand : run)(world);
  listen(world);
  if (pinned || query.has('still')) document.title += ' ready';
}
function go() {
  if (!canvas) return;
  if (!innerWidth || !innerHeight || !canvas.clientWidth)
    return addEventListener('resize', go, { once: true });
  start().catch((e) => {
    console.info(`The grains could not start, so the page is showing its words alone. ${e.message}`);
    root.classList.remove('js', 'lit');
  });
}
go();
