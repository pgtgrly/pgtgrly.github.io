/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The wall with its pages, the hall behind it and the camera: everything that has to be there for one picture.
import { flat } from './eye.js';
import { hall } from './hall/hall.js';
import { Route } from './hall/route.js';
import { Sign } from './hall/sign.js';
import { Wheel } from './crew/wheel.js';
import { clamp, smooth } from './kit/shape.js';
import { End } from './pages/end.js';
import { Name } from './pages/name.js';
import { Speller } from './pages/spell.js';
import { Strip } from './pages/strip.js';
import { Studio } from './pages/studio.js';
import { Talks } from './pages/talks.js';
import { Writing } from './pages/writing.js';
import { Cast } from './pictures/cast.js';
import { Board } from './wall/board.js';
import { Cards } from './wall/cards.js';
import { Grid } from './wall/grid.js';
import { C, lightOf } from './wall/paint.js';
import { Print } from './wall/print.js';
import { Reel } from './wall/reel.js';

const PAGES = { name: Name, talks: Talks, writing: Writing, studio: Studio, end: End };
const TAU = Math.PI * 2;
// people who walk past the tall windows: how fast, where they start, how large
const PASSING = [
  [4.6, 46, 0.62],
  [-5.4, 104, 0.7],
  [3.6, 162, 0.52],
];
const TEN_PAST = [10 + 9.5 / 60, 9.5];

export class Stage {
  u = 0; // where the visitor is, counted in stops
  page = 0; // which page the wall shows
  pointer = null; // where it meets the wall, in modules
  turn = 0; // how far the works have gone round
  age = 99; // seconds since the blast
  flash = 0;
  shake = 0;
  blast = [0, 0, 1];
  lite = false;
  #side = [0.5, 0.2, 0.1];
  #lamps = new Float32Array(20);
  #people = new Float32Array(12);
  #frames = 0;

  constructor(canvas, sound, { still, pinned }) {
    Object.assign(this, { canvas, sound, still, pinned });
    this.band = canvas.dataset.wall === 'band';
    this.board = new Board(canvas, pinned || still);
    this.cards = new Cards();
    this.print = new Print();
    this.reel = new Reel(this.board);
    this.speller = new Speller(this);
    this.stops = this.band ? [canvas.closest('.mast')] : [...document.querySelectorAll('.page')];
    this.boards = this.stops.map((el) => el.querySelector('.board'));
    this.back = this.band ? -1 : this.stops.findIndex((el) => el.dataset.page === 'back');
    this.pages = this.band
      ? [new Strip(this, this.stops[0])]
      : this.stops.filter((_, i) => i !== this.back).map((el) => new PAGES[el.dataset.page](this, el));
    this.studio = this.pages.find((page) => page instanceof Studio);
    this.spare = this.pages.length; // one sheet more, for the second half of the studio's line
  }
  async ready() {
    await this.board.ready(this.band ? {} : Wheel.shaders);
    if (this.band) return;
    this.wheel = new Wheel(this.board);
    this.sign = new Sign(this.boards[this.back].querySelector('.sign'));
  }
  wake() {} // flaps.js puts its own here

  /* the wall for a window of this size, with all its pages */
  layout() {
    const { board, cards, print, pages } = this;
    const grid = (this.grid = new Grid(this.canvas, this.band));
    cards.reset(grid, board);
    print.reset(grid, board);
    board.shape(grid, pages.length + 1, print.sheet);
    this.reel.clear();
    this.cast = new Cast(this.reel, grid);
    pages.forEach((page, i) => page.lay(i));
    print.press();
    if (this.band) this.route = new Route(grid, {});
    else this.#backstage();
    this.show(this.page);
    cards.settle();
  }
  /* the hole in the wall is where the bomb is, and the wheel stands right behind it */
  #backstage() {
    const { grid, back } = this;
    const { tall } = grid;
    const at = this.studio.plan.bomb;
    const [x, y] = grid.spot(at.x + at.w / 2, at.y + at.h / 2);
    const r = tall ? 6.2 : 11;
    this.door = { x, y, r };
    const deck = y - r * 0.78;
    this.works = hall({ grid, door: this.door, deck });
    this.route = new Route(grid, { back, door: this.door, deck, hall: this.works });
    // he stands where the hole shows him, and once you are through, he goes ahead to where you see him from the way through
    const him = tall
      ? [
          [x + 4.2, -7.4],
          [x + 8, -12],
          [x + 3.9, -16.8],
        ]
      : [
          [x + 6.5, -7],
          [x + 7.6, -6.6],
          [x + 8.6, -7.4],
        ];
    this.wheel.place({ x: x - 2, z: -11.5, r: tall ? 6 : 8.4, deck, him });
    this.#hangSign();
    const near = ([a]) => Math.abs(a - this.route.end.at[0]);
    const lamps = [...this.wheel.lamps, ...this.works.lamps.sort((a, b) => near(a) - near(b))];
    this.near = Array.from({ length: 5 }, (_, i) => lamps[i % lamps.length]);
  }
  #hangSign() {
    const { works } = this;
    this.board.build([...works.corners, ...this.sign.build(this.grid, this.route.end, works.deck)]);
  }
  /* a page at once, with nothing falling */
  show(i) {
    const { cards, pages } = this;
    this.page = i;
    const page = (cards.page = pages[i]);
    page.prepare();
    cards.want.set(page.f);
    cards.to.set(page.r);
    page.arrive();
  }
  /* and with all of it */
  flip(i, x, y, slow) {
    this.page = i;
    this.pages[i].prepare();
    this.cards.turnTo(this.pages[i], x, y, slow);
    this.sound.play('turn', { gain: 0.7 });
  }
  /* the page the wall shows when the visitor is there. While they are behind it, it turns to the next one */
  frontOf(u) {
    if (this.back < 0) return 0;
    return u < this.back - 0.28 ? Math.min(this.back - 1, Math.round(u)) : this.back;
  }
  #opening() {
    if (this.back < 0) return;
    const v = this.u - (this.back - 1);
    const walk = smooth(0.1, 0.4, v) * (1 - smooth(1.42, 1.62, v)) * this.door.r;
    const r = Math.max(walk, this.studio.here ? this.studio.show.door : 0);
    this.cards.door = [this.door.x, this.door.y, r < 0.05 ? 0 : r];
  }

  /* one moment on */
  step(dt) {
    const { cards, pages, speller, wheel } = this;
    const times = Math.max(1, Math.round(dt / 0.009));
    this.#opening();
    for (let i = 1; i <= times; i++) cards.step(dt / times, i === 1);
    if (cards.landed) this.sound.play('clack', { gain: clamp(cards.landed / 160, 0.12, 0.9), gap: 0.045 });
    pages[this.page].live(dt);
    if (speller.live()) this.#spelt();
    document.documentElement.classList.toggle('spelling', !!speller.text);
    const halves = Math.ceil(dt / 0.034);
    for (let i = 0; i < halves; i++)
      cards.heave(dt / halves, this.pointer && !this.behind ? this.pointer : null);
    this.age += dt;
    this.flash *= Math.exp(-dt * 5);
    this.shake *= Math.exp(-dt * 4);
    wheel?.step(dt, smooth(-0.42, -0.06, this.u - this.back));
    this.turn += dt * (wheel?.speed ?? 1);
  }
  /* the typed word goes, and if it was one of the two names, here he is */
  #spelt() {
    const { grid, page, speller } = this;
    if (this.field) this.field.value = '';
    this.flip(page, grid.W / 2, grid.H / 2, 0.012);
    if (speller.name) this.pages[page].called?.(speller.name);
  }
  bang(x, y, reach) {
    this.blast = [x, y, reach];
    this.age = 0;
    this.flash = 1.5;
    this.shake = 1;
  }
  /* a push on the drums from behind: everything near goes round */
  drums({ x, y }) {
    this.cards.wave({ x, y, speed: 24, force: 1.4, turns: 5, chance: 0.95, reach: this.grid.W, back: true });
    this.wheel.hurry();
    this.sound.play('chain');
    this.sound.play('bark', { gain: 0.6, wait: 0.15 });
  }

  render(dt, lean) {
    const { cards, grid, board, still, pinned, works } = this;
    const { time } = cards;
    const eye = this.route.at(this.u, lean);
    if (this.shake > 0.01)
      eye.eye = eye.eye.map((q, i) => q + Math.sin(time * [71, 83, 67][i]) * this.shake * 0.5);
    this.cam = flat(eye, grid.vw / grid.vh, grid.tall ? 0.5 : 0.6, 460);
    this.behind = !this.band && eye.eye[2] < -0.6;
    const page = cards.page;
    const k = pinned || still ? 1 : 1 - Math.exp(-dt * 3);
    lightOf(C[page.side]).forEach((v, i) => (this.#side[i] += (v - this.#side[i]) * k));
    const spark = this.studio?.here && this.age > 4 ? this.studio.show.spark : null;
    this.near?.forEach((l, i) => this.#lamps.set([...l, 0.95 + 0.04 * Math.sin(time * 5 + i * 4)], i * 4));
    this.#crowd(time);
    const s = {
      time,
      turn: this.turn,
      eye: eye.eye,
      vp: this.cam.vp,
      sunny: 0.8 + 0.2 * Math.sin(time * 0.11 + 1),
      people: this.#people,
      blast: spark ? [...spark, this.blast[2]] : this.blast,
      age: this.age,
      flash: spark ? 0.6 + 0.07 * Math.sin(time * 9) : this.flash,
      side: this.#side,
      tint: lightOf(page.ground),
      hands: this.#clock(),
      lamps: this.#lamps,
      hole: [...cards.door, 1],
      deck: works ? [this.wheel.x, works.deck, this.wheel.z, this.wheel.r] : [0, -999, 0, 1],
      behind: this.behind,
      shade: !this.lite || this.#frames % 3 === 0,
      px: (this.canvas.height / Math.tan(eye.fov / 2)) * 0.5,
    };
    this.#frames++;
    board.draw(s, this.wheel && ((moment) => this.wheel.draw(moment)));
    this.#words();
  }
  #crowd(time) {
    const { W, tall } = this.grid;
    PASSING.forEach(([speed, from, size], i) => {
      const way = W + 90;
      const x = ((((time * speed + from) % way) + way) % way) - 20;
      this.#people.set([x, i, size * (tall ? 0.6 : 1), time * Math.abs(speed) * 0.85 + i], i * 4);
    });
  }
  #clock() {
    const now = new Date();
    const minutes = now.getMinutes() + now.getSeconds() / 60;
    const [h, m] = this.still || this.pinned ? TEN_PAST : [(now.getHours() % 12) + minutes / 60, minutes];
    return [(h / 12) * TAU, (m / 60) * TAU];
  }
  /* the page's own words move with the wall, so they lie on the cards that spell them from wherever you look */
  #words() {
    const { grid, back, boards, cam, sign } = this;
    if (this.band) return;
    const { vw, vh, cw, H, ch } = grid;
    const stop = clamp(Math.round(this.u), 0, boards.length - 1);
    sign.lay(cam, grid, stop === back ? clamp(2.4 - Math.abs(this.u - back) * 9) : 0);
    if (stop === back) return;
    const corners = [
      [0, 0],
      [vw, 0],
      [vw, vh],
      [0, vh],
    ];
    const m = cam.css([0, H * ch, 0], [1 / cw, 0, 0], [0, -1 / cw, 0], vw, vh, corners);
    boards[stop].style.transform = m || 'scale(0)';
  }
  /* which stop's words can be reached */
  mark() {
    const here = clamp(Math.round(this.u), 0, this.stops.length - 1);
    if (here === this.here) return;
    this.here = here;
    this.stops.forEach((el, i) => el.classList.toggle('on', i === here));
    this.sound.mood(here);
  }
}
