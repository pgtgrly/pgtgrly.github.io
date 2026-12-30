/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A wall of split flaps in low sun: starts it, keeps it going, and moves the camera as the visitor scrolls. stage.js has everything in it.
import { bookmark } from './reader.js';
import { loaded } from './faces.js';
import { Hand } from './hand.js';
import { clamp, smooth } from './kit/shape.js';
import { Sound } from './sound/sound.js';
import { Stage } from './stage.js';
import { plan } from './tune.js';
import { C, dot, kindOf, solid } from './wall/paint.js';

const lowPower = document.documentElement.hasAttribute('data-low-power');

const asked = new URLSearchParams(location.search);
const root = document.documentElement;
const canvas = document.querySelector('canvas.wall');
const still = asked.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const pinned = asked.has('u');
const RIBBON = [C.butter, C.coral, C.cream, C.mint, C.butter, C.cobalt];

class Show {
  #raf = 0;
  #last = 0;
  #slow = 0;
  #count = 0;
  #sharp = 1; // how much of the screen's sharpness it can afford
  #seen = true;
  tops = [];

  constructor(stage) {
    this.stage = stage;
    this.hand = new Hand(stage);
    stage.wake = () => this.wake();
  }
  size() {
    const { grid } = this.stage;
    const dpr = Math.min(devicePixelRatio || 1, lowPower ? 1 : 2);
    const d = Math.min(
      Math.sqrt((lowPower ? 9e5 : 3.6e6) / (grid.vw * grid.vh)),
      Math.max(Math.min(dpr, 0.9), Math.min(dpr, 2) * this.#sharp),
    );
    const width = Math.round(grid.vw * d),
      height = Math.round(grid.vh * d);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
  }
  layout() {
    this.stage.layout();
    this.tops = [];
    this.size();
  }

  get travel() {
    return Math.max(0, this.stage.grid.vh - innerHeight);
  }
  // The painted cards and their real controls travel by the same amount.
  pan() {
    const { stage, tops } = this;
    if (stage.band || !tops.length) return;
    const at = clamp(Math.round(stage.u), 0, tops.length - 1);
    const y = clamp(scrollY - tops[at], 0, this.travel);
    const lift = Math.round(y * (1 - smooth(0.12, 0.5, Math.abs(stage.u - at))));
    if (lift === this.lift) return;
    this.lift = lift;
    document.body.style.setProperty('--lift', `-${lift}px`);
  }

  /* how far down the page the visitor is, counted in stops */
  where() {
    const { stage } = this;
    if (stage.band) return 0;
    if (!this.tops.length) this.tops = stage.stops.map((el) => el.getBoundingClientRect().top + scrollY);
    if (this.at !== undefined) return this.at;
    const { tops } = this;
    let k = 0;
    while (k < tops.length - 2 && scrollY >= tops[k + 1] - 1) k++;
    const start = tops[k] + this.travel;
    return k + smooth(0.32, 0.76, clamp((scrollY - start) / Math.max(1, tops[k + 1] - start)));
  }
  /* where the picture should be. Whoever stops scrolling between two pages is brought to the nearer one, so that nothing stays cut off */
  #goal(dt) {
    const at = this.where();
    this.quiet = at === this.was ? this.quiet + dt : 0;
    this.was = at;
    return this.quiet > 0.2 ? Math.round(at) : at;
  }
  #walk(dt) {
    const { stage } = this;
    const { grid, back, pointer } = stage;
    const to = this.#goal(dt);
    if (Math.abs(to - stage.u) > 1.3) stage.u = to - Math.sign(to - stage.u) * 0.3;
    stage.u += (to - stage.u) * (1 - Math.exp(-dt * 7));
    if (Math.abs(to - stage.u) < 0.0006) stage.u = to;
    const page = stage.frontOf(stage.u);
    if (page !== stage.page) {
      const through = page === back || stage.page === back;
      const x = through ? stage.door.x : (pointer?.x ?? grid.W / 2);
      stage.flip(page, x, through ? grid.H / 2 : page > stage.page ? grid.H : 0);
    }
    stage.mark();
    this.pan();
  }
  #lean(dt) {
    const { lean } = this.hand;
    this.eye ??= { x: 0, y: 0 };
    for (const k of ['x', 'y']) this.eye[k] += (lean[k] - this.eye[k]) * Math.min(1, dt * 3);
  }

  wake() {
    if (this.#raf || !this.#seen || document.hidden || still || pinned) return;
    this.#last = performance.now();
    this.#raf = requestAnimationFrame((t) => this.#frame(t));
  }
  #frame(t) {
    this.#raf = 0;
    if (!this.#seen || document.hidden) return;
    const gap = Math.max(0, t - this.#last);
    const dt = gap > 1500 ? 0.02 : clamp(gap / 1000, 0.002, 0.16);
    this.#last = t;
    if (gap < 1500 && !window.loading?.walking) this.#ease(gap);
    if (!this.stage.band) this.#walk(dt);
    this.#lean(dt);
    this.stage.step(dt);
    this.stage.render(dt, this.eye);
    this.#raf = requestAnimationFrame((next) => this.#frame(next));
  }
  /* on a slow machine the picture gets coarser, and then the shade is drawn less often */
  #ease(gap) {
    if (++this.#count < 5) return;
    this.#slow = this.#slow * 0.85 + gap * 0.15;
    if (this.#slow < 32 || this.#count % 12) return;
    if (this.#sharp > 0.42) {
      this.#sharp = Math.max(0.4, this.#sharp * clamp(Math.sqrt(30 / this.#slow), 0.6, 0.9));
      this.size();
    } else this.stage.lite = true;
  }
  watch() {
    document.addEventListener('visibilitychange', () => this.wake());
    if (!this.stage.band) return;
    new IntersectionObserver(([entry]) => {
      this.#seen = entry.isIntersecting;
      this.wake();
    }).observe(canvas);
  }

  /* a stop at once, with nothing on its way */
  jump(u) {
    const { stage } = this;
    stage.u = u;
    stage.age = 99;
    stage.show(stage.frontOf(u));
    stage.cards.reset(stage.grid, stage.board);
    stage.show(stage.page);
    stage.mark();
    stage.cards.settle();
    this.pan();
  }
  draw() {
    this.stage.step(0.0001);
    this.stage.render(0.016, { x: 0, y: 0 });
  }
  go(stop, target) {
    const el = this.stage.stops[clamp(Math.round(stop), 0, this.stage.stops.length - 1)];
    const line = target?.closest('.said');
    const mid = line ? line.offsetTop + line.offsetHeight / 2 : target ? this.stage.grid.vh / 2 : 0;
    const offset = clamp(mid - innerHeight * (line?.matches('.apps-nav') ? 0.72 : 0.5), 0, this.travel);
    scrollTo({ top: el.getBoundingClientRect().top + scrollY + offset + 2, behavior: 'instant' });
  }
}

/* for a picture without motion: a ribbon of bright cards caught on their way down */
function caught({ cards, grid, board }) {
  grid.every((x, y, n) => {
    const k = (x / grid.W + (y / grid.H) * 0.42 - (grid.tall ? 0.7 : 0.955)) / 0.11;
    if (k <= 0 || k >= 1 || kindOf(cards.want[n]) !== 1) return;
    board.faces[n * 5] = solid(RIBBON[Math.floor(Math.random() * RIBBON.length)]);
    board.poses[n * 5 + 2] = clamp(k + (Math.random() - 0.5) * 0.34, 0.06, 0.97) * Math.PI;
  });
}

/* without motion the same things are there, all at once */
function quiet(show) {
  const { stage } = show;
  const draw = () => {
    stage.cards.settle();
    show.draw();
  };
  stage.wake = draw;
  stage.cards.time = 6;
  const at = () => {
    show.jump(stage.band ? 0 : Math.round(show.where()));
    if (!stage.band && stage.page === 0) caught(stage);
    show.draw();
  };
  at();
  let waiting = 0;
  const later = () => {
    waiting ||= requestAnimationFrame(() => {
      waiting = 0;
      if (!stage.band && Math.round(show.where()) !== stage.u) at();
      else show.pan();
    });
  };
  addEventListener('scroll', later, { passive: true });
  if (asked.has('still')) document.title += ' ready';
}

/* for the camera: ?u=<stop>&warm=<steps> */
function posed(show) {
  const { stage } = show;
  window.world = {
    stage,
    run(steps) {
      for (let i = 0; i < steps; i++) stage.step(0.05);
      stage.render(0.016, show.hand.lean);
    },
  };
  window.photograph = (u, steps = 10) => {
    show.at = clamp(u, 0, stage.stops.length - 1);
    show.go(u);
    show.jump(show.at);
    window.world.run(steps);
  };
  stage.cards.time = 6;
  window.photograph(Number(asked.get('u')) || 0, Number(asked.get('warm') || 10));
  document.title += ' ready';
}

/* the wall starts empty, and its first page falls into place */
function opening({ cards, grid, board, pages, page }) {
  grid.every((x, y, n) => {
    board.faces[n * 5] = board.faces[n * 5 + 1] = solid(pages[page].ground);
    cards.due[n] = cards.time + 0.1 + (x + grid.MX) * 0.009 + (y + grid.MY) * 0.006 + Math.random() * 0.08;
    cards.spin[n] = Math.floor(Math.random() * 2);
    cards.out[n] = 0;
    if (Math.random() < 0.1) board.faces[n * 5 + 1] = dot(6, pages[page].ground, pages[page].ink);
  });
}

function buttons(show) {
  const {
    stage,
    stage: { studio, sound },
  } = show;
  studio?.button?.addEventListener('click', () => {
    studio.show.light();
    stage.wake();
  });
  document.querySelector('[data-hurry]')?.addEventListener('click', () => {
    stage.drums({ x: stage.door.x - 14, y: stage.grid.H * 0.45 });
    stage.wake();
  });
  // the sound button says what it does now, on its cards too
  const button = document.querySelector('[data-sound]');
  if (button)
    new MutationObserver(() => {
      const label = button.textContent.trim();
      stage.pages[0].resay?.(button, label);
      if (sound.on) sound.play('chime', { gain: 0.8 });
      stage.wake();
    }).observe(button, { attributeFilter: ['aria-pressed'] });
  document.addEventListener('focusin', (e) => {
    if (!e.target.matches(':focus-visible')) return;
    const stop = stage.stops.indexOf(e.target.closest('.page'));
    if (stop < 0 || pinned) return;
    const r = e.target.getBoundingClientRect();
    if (Math.round(show.where()) !== stop || r.top < 4 || r.bottom > innerHeight - 4) show.go(stop, e.target);
  });
}

function resizing(show) {
  const { stage } = show;
  let timer = 0;
  let stay = null;
  addEventListener('resize', () => {
    clearTimeout(timer);
    show.tops = [];
    if (stay === null && Math.abs(stage.u - Math.round(stage.u)) < 0.02) stay = Math.round(stage.u);
    timer = setTimeout(() => {
      const { vw, vh } = stage.grid;
      const taller = Math.abs(canvas.clientHeight - vh);
      if (Math.abs(canvas.clientWidth - vw) < 2 && taller < 2) {
        stay = null;
        return;
      }
      const active = document.activeElement?.closest('.said');
      show.layout();
      if (!stage.band && !pinned && stay !== null) {
        const page = stage.stops[stay];
        const selected = page.querySelector('html[data-other-app] .apps-nav');
        const line = page.contains(active) ? active : selected;
        if (line || Math.round(show.where()) !== stay) show.go(stay, line);
        show.where();
        show.pan();
      }
      stay = null;
      if (still || pinned) show.draw();
      else show.wake();
    }, 150);
  });
}

async function start() {
  await loaded;
  const stage = new Stage(canvas, new Sound(plan), { still, pinned });
  await stage.ready();
  const show = new Show(stage);
  const restore = bookmark('.page');
  root.classList.add('lit'); // the words' own styles count for the layout
  show.layout();
  restore((i, _, control) => show.go(i, control));
  stage.mark();
  if (!stage.band) buttons(show);
  resizing(show);
  if (pinned) return posed(show);
  if (still) return quiet(show);
  if (!stage.band && show.where() !== 0) show.jump(show.where());
  else opening(stage);
  show.watch();
  show.wake();
}
function go() {
  if (!canvas) return;
  if (!innerWidth || !innerHeight || !canvas.clientWidth)
    return addEventListener('resize', go, { once: true });
  start().catch((error) => {
    root.classList.remove('lit');
    root.classList.add('plain');
    console.info('The page stays as it is:', error);
  });
}
go();
