/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way in: starts the picture, runs its clock, and hands on what the visitor does with pointer, keys and page.
import { apps } from './apps.js';
import { clamp } from './kit/shape.js';
import { Page } from './page.js';
import { Scene } from './scene.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';

const root = document.documentElement;
const canvas = document.querySelector('.space');
const band = canvas.dataset.space === 'band';
const query = new URLSearchParams(location.search);
const pinned = query.has('u') ? +query.get('u') : null; // a photograph is wanted: one place, and no clock
const still = query.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
// what is heard on the way down, and where
const PASSED = [
  [1.84, 'land'],
  [2.16, 'crack'],
  [4.36, 'edge'],
  [5.12, 'through'],
];
const BLURRED = 0.3; // the least sharp it may get when the machine is slow
const soon = () => new Promise((done) => setTimeout(done, 40));

class Fall {
  u = -9;
  // the moon costs more to draw than the open sky, so each part keeps its own sharpness
  #sharp = [1, 1];
  #part = 0;
  #slow = 0;
  #last = 0;
  constructor() {
    if (!band) this.sound = new Sound(plan);
    this.page = new Page(canvas, still);
    this.scene = new Scene(canvas, {
      band,
      still,
      keep: pinned !== null,
      say: (name, much = 0) => this.#say(name, much),
    });
    this.at = pinned;
    if (!still && pinned === null) this.#sharp.fill(this.scene.card.slow ? BLURRED : 0.85);
  }
  #say(name, much) {
    if (this.u > -1) this.sound?.play(name, { pitch: name === 'tick' ? 1 - 0.55 * much : 1 });
  }
  get sharp() {
    return this.#sharp[this.#part];
  }

  /* ---- the picture ---- */
  async start() {
    const { scene } = this;
    while (pinned === null && !scene.done) await soon();
    scene.ready();
    if (!this.size()) return;
    this.advance(0.02);
    if (still) scene.t = 21;
    this.draw();
    if (pinned !== null) root.classList.add('posed');
    root.classList.add('lit');
    addEventListener('resize', () => this.size() && this.draw());
    document.fonts?.ready.then(() => this.size() && this.draw());
    if (!band) this.#listen();
    const moon = band ? null : this.#moon();
    if (pinned !== null) return this.#photograph(moon);
    if (still) return this.#byHand(moon);
    this.#last = performance.now();
    document.addEventListener('visibilitychange', () => (this.#last = performance.now()));
    requestAnimationFrame((now) => this.#frame(now));
  }
  /* the moon comes after the first picture */
  async #moon() {
    try {
      const { Moon } = await import('./moon/moon.js');
      const { scene, page } = this;
      const moon = new Moon(scene.card, scene.letters, page.slabs);
      while (!scene.card.done(...moon.programs)) await soon();
      moon.ready();
      scene.moon = moon;
      root.classList.add('landed');
      this.size();
      this.draw();
    } catch (e) {
      console.info('The moon could not be made.', String(e).slice(0, 1500));
    }
  }
  size() {
    if (!band) this.page.rest();
    const ok = this.scene.size(this.sharp, this.page);
    if (ok) this.page.measure();
    return ok;
  }
  get place() {
    return band ? 0 : (this.at ?? this.page.place);
  }
  advance(dt) {
    const go = this.place;
    const was = this.u;
    if (this.u < -1 || still || this.at !== null) this.u = go;
    else {
      let d = (go - this.u) * Math.min(1, dt * 4.5);
      const next = this.u + d;
      if (Math.max(this.u, next) > 5 && Math.min(this.u, next) < 5.95) {
        // the way through is a slow change of light, however fast the page is scrolled
        const most = dt * (Math.abs(go - this.u) > 1.2 ? 0.6 : 0.42);
        d = clamp(d, -most, most);
      }
      this.u += d;
    }
    if (was > -1) for (const [where, name] of PASSED) if (was < where && this.u >= where) this.#say(name);
    this.scene.move(dt, this.u);
  }
  draw() {
    const { scene, page, u } = this;
    if (!scene.w) return;
    scene.draw(u, band ? new Float32Array(8) : page.quiet(u));
    if (band) return;
    page.tell(u, scene.rate, scene.show.note, scene.moon);
    this.sound.mood(Math.round(clamp(u, 0, 6)));
  }
  #frame(now) {
    const raw = Math.max(0, now - this.#last) / 1000;
    this.#last = now;
    if (!band || scrollY < canvas.clientHeight) {
      this.advance(Math.min(0.1, raw));
      this.draw();
      if (!document.hidden && raw < 1.5) this.#pace(raw);
    }
    requestAnimationFrame((then) => this.#frame(then));
  }
  /* less sharp when frames come late for more than a moment */
  #pace(raw) {
    const part = this.scene.moon?.here ? 1 : 0;
    if (part !== this.#part) {
      const was = this.sharp;
      this.#part = part;
      this.#slow = -0.4;
      if (was !== this.sharp) this.size();
    }
    this.#slow = raw > 1 / 36 ? this.#slow + raw : Math.max(0, this.#slow - raw * 0.5);
    if (this.#slow < 1.3 || this.sharp <= BLURRED) return;
    this.#sharp[part] = Math.max(BLURRED, this.sharp * 0.78);
    this.#slow = -0.8;
    this.size();
    this.draw();
  }

  /* ---- no clock: pictures, and pages that keep still ---- */
  async #photograph(moon) {
    await moon;
    const { page, scene } = this;
    scene.t = 21;
    const run = (n) => {
      for (let i = 0; i < n; i++) this.advance(0.05);
      this.draw();
    };
    window.world = { run, fall: this, show: scene.show, stand: scene.stand };
    window.photograph = (u, warm = 20) => {
      this.at = u;
      if (!band) page.goTo(u);
      run(warm);
      return [0, 0];
    };
    photograph(pinned, +(query.get('warm') || 20));
    document.title += ' ready';
  }
  #byHand(moon) {
    let asked = 0;
    const again = () => {
      cancelAnimationFrame(asked);
      asked = requestAnimationFrame(() => {
        this.advance(0.001);
        this.draw();
      });
    };
    this.again = again;
    moon?.then(again);
    addEventListener('scroll', again, { passive: true });
  }

  /* ---- the visitor ---- */
  #listen() {
    const { page, scene } = this;
    const { turn, lean } = scene.stand;
    const put = (e) => [
      ((e.clientX / innerWidth) * 2 - 1) * scene.stand.asp,
      1 - (e.clientY / innerHeight) * 2,
    ];
    const isOnWords = (e) => e.target.closest?.('a, button, p, ul, h1, h2, h3');
    let moved = 0;
    let last = [0, 0];
    addEventListener(
      'pointermove',
      (e) => {
        if (!e.movementX && !e.movementY) return;
        lean.tx = (e.clientX / innerWidth) * 2 - 1;
        lean.ty = (e.clientY / innerHeight) * 2 - 1;
        if (!turn.held) {
          if (e.pointerType === 'mouse')
            root.classList.toggle('over', !isOnWords(e) && !!scene.who(...put(e), this.u));
          return;
        }
        const dx = e.clientX - last[0];
        const dy = e.clientY - last[1];
        last = [e.clientX, e.clientY];
        moved += Math.abs(dx) + Math.abs(dy);
        turn.a -= dx * 0.0045;
        turn.i = clamp(turn.i + dy * 0.003, -0.7, 0.7);
        root.classList.toggle('held', moved > 6);
        this.again?.();
      },
      { passive: true },
    );
    addEventListener('pointerdown', (e) => {
      if (e.button || isOnWords(e)) return;
      turn.held = true;
      last = [e.clientX, e.clientY];
      moved = 0;
    });
    const off = (e) => {
      if (!turn.held) return;
      turn.held = false;
      root.classList.remove('held');
      if (e.type === 'pointerup' && moved < 7) this.#press(...put(e));
    };
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, off);
    document.querySelector('[data-drop]')?.addEventListener('click', () => {
      scene.show.drop();
      this.again?.();
    });
    apps.on(({ app }) => {
      scene.show.app(app, apps.at === 0);
      this.again?.();
      if (!still) return new Promise((done) => setTimeout(done, 350));
    });
    // a link reached with the keyboard brings its own stop into view
    addEventListener('focusin', (e) => {
      const i = page.acts.indexOf(e.target.closest?.('.act'));
      if (this.at !== null || i < 0 || !e.target.matches(':focus-visible')) return;
      const at = page.place;
      if (at < i || at > i + 0.02) scrollTo({ top: page.top(i), behavior: 'instant' });
    });
  }
  /* a press on the picture: somebody says hello, or another bomb goes in from there */
  #press(sx, sy) {
    const { scene, u } = this;
    const who = scene.who(sx, sy, u);
    if (who) scene.show.greet(who);
    else if (u > 0.6 && u < 1.6 && apps.at === 0) scene.show.drop(sx, sy);
    this.again?.();
  }
}

/* what is left when there is no 3D: the page's own words over a drawn hole */
const fail = (e) => {
  console.info('The hole could not start, so the page is showing its words alone.', String(e).slice(0, 1200));
  root.classList.remove('js', 'lit');
};
const go = () => {
  if (!innerWidth || !innerHeight) return addEventListener('resize', go, { once: true });
  try {
    const fall = new Fall();
    if (!window.world) window.world = fall;
    fall.start().catch(fail);
  } catch (e) {
    fail(e);
  }
};
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  root.classList.remove('lit', 'js');
});
canvas.addEventListener('webglcontextrestored', () => location.reload());
go();
