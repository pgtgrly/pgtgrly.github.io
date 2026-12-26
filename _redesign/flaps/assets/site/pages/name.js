/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first page: the name as large as it goes, a clock, and now and then a dog that runs right through the letters.
import { noise, clamp } from '../kit/shape.js';
import { digital, film } from '../wall/blocks.js';
import { C, dot, face, kindOf } from '../wall/paint.js';
import { Actor, STRIDE, reach } from './actor.js';
import { NOTE, Page } from './page.js';

const FIRST_RUN = 4.5; // seconds until he turns up, and between two visits
const AGAIN = 21;

export class Name extends Page {
  ground = C.pink;
  ink = C.wine;
  side = 'coral';
  swell = 1.5;

  constructor(wall, el) {
    super(wall, el);
    this.dog = new Actor(wall);
    this.exits = document.querySelector('.exits');
    this.one('.board').prepend(this.exits);
  }

  lay(sheet) {
    const { W, H, tall } = this.grid;
    const [first, ...rest] = this.all('h1 span').map((s) => s.textContent.trim().toUpperCase());
    const second = rest.join(' ');
    const h = tall ? Math.floor(H * 0.22) : Math.floor((H - 9) / 2);
    const y = tall ? 6 : 4;
    this.low = y + h + (tall ? 2 : 1);
    this.posters = tall
      ? [
          { text: first, x: 1, y, w: W - 2, h, gap: 0.24 },
          { text: second, x: 7, y: this.low, w: W - 8, h },
        ]
      : [
          { text: first, x: 2, y, w: W - 4, h, gap: 0.37 },
          { text: second, x: 36, y: this.low, w: W - 38, h },
        ];
    this.posters = this.posters.filter((p) => p.text);
    for (const p of this.posters) Object.assign(p, { ink: C.wine, up: tall ? 2 : 2.8 });
    this.path = y + (h >> 1) - (tall ? 3 : 4);
    super.lay(sheet);
  }
  #sand(x, y) {
    const l = noise(x * 0.045, y * 0.08, 0) * 9 + (y / this.grid.H - 0.55) * 9;
    return dot(clamp(l, 0, 9), C.pink, C.rose);
  }
  backdrop() {
    this.grid.every((x, y, n) => (this.f[n] = this.#sand(x, y)));
  }
  /* the letters go from wine at the top to coral dots at the foot, as if the sun had got at them */
  #sunlit() {
    for (const b of this.posters)
      this.box(b, (x, y, n) => {
        const inside = this.mask(x, y);
        const low = (y - b.y) / b.h;
        const d = Math.round(clamp((low - 0.34) * 17 + noise(x * 0.13, y * 0.16, 2) * 5, 0, 15));
        if (inside === 2) this.f[n] = dot(d, C.wine, C.coral);
        else if (inside === 0) this.f[n] = this.#sand(x, y);
        else if (d > 8) this.f[n] = face(3, this.sheet, C.pink, C.coral);
      });
  }
  place() {
    this.#sunlit();
    const { W, H, tall } = this.grid;
    const ink = 'night';
    const edge = tall ? 1 : 3;
    let at = edge;
    const row = (el, y) => (at += this.say(el, { x: at, y, w: 20, ink }).n + (tall ? 1.5 : 2)) | 0;
    const links = this.all('.top a');
    const beside = (el, y) => (at = row(el, y));
    links.slice(0, -1).forEach((el) => beside(el, 1));
    this.say(links.at(-1), { x: edge, y: 1, w: 30, ink, right: true });
    if (tall) at = edge;
    for (const el of this.exits.children) beside(el, tall ? 3 : 1);
    const x = edge;
    const w = tall ? W - 2 : 30;
    const top = tall ? this.posters.at(-1).y + this.posters.at(-1).h + 2 : Math.max(this.low + 1, H - 19);
    const lede = this.say(this.one('.lede'), { x, y: top, w, ink });
    const note = this.say(this.one('.aside'), { x, y: lede.end + 1, w, ...NOTE });
    const box = this.say(this.one('.type'), {
      x: x + 1,
      y: note.end + 1,
      w: w - 2,
      on: 'wine',
      ink: 'cream',
    });
    this.sound = this.one('[data-sound]');
    if (getComputedStyle(this.sound).display === 'none') return; // nothing moves, so nothing sounds
    const beneath = tall || box.n > 18;
    const spot = beneath ? { x: x + 1, y: box.end + 1 } : { x: x + box.n + 4, y: box.y };
    this.say(this.sound, { ...spot, w: 14, on: 'cobalt', ink: 'cream', others: ['Sound off'] });
  }

  arrive() {
    this.dog.forget();
    this.friend?.forget();
    this.hello = null;
    this.t = 0;
    this.run = null;
    this.next = FIRST_RUN;
    this.#clock();
  }
  /* he comes through from the left */
  fetch() {
    if (this.run || this.wall.still) return;
    this.run = { x: -this.wall.cast.long - 2, stride: 0, wait: 0 };
    this.wall.sound.play('bark', { gain: 0.4, pan: -0.8 });
  }
  live(dt) {
    this.#clock();
    if (this.wall.still) return;
    this.t += dt;
    if (this.t > this.next) this.fetch();
    if (this.run) this.#runs(dt);
    if (this.hello != null) this.#waves(dt);
    this.#glint();
  }
  /* his name was typed, or the robot's */
  called(who) {
    if (who === 'dog') this.fetch();
    else this.#greet();
  }
  #greet() {
    const { grid, sound } = this.wall;
    this.friend ??= new Actor(this.wall);
    this.hello = 0;
    this.stands = { x: grid.tall ? 12 : 44, y: this.posters.at(-1).y - (grid.tall ? 5 : 3) };
    sound.play('hello');
  }
  #waves(dt) {
    const { cast } = this.wall;
    this.hello += dt;
    const pose = this.hello > 3 ? 'blink' : Math.floor(this.hello * 3.4) % 2 ? 'waving' : 'wave';
    this.friend.show([{ figure: cast.botch, i: cast.poses[pose], ...this.stands }]);
    if (this.hello < 3.3) return;
    this.friend.leave();
    this.hello = null;
  }
  #runs(dt) {
    const { run } = this;
    const { cast, grid, sound } = this.wall;
    if ((run.wait -= dt) > 0) return;
    run.wait += STRIDE;
    run.x += reach(grid);
    if (run.x > grid.W + 3) {
      this.dog.leave();
      this.run = null;
      this.next = this.t + AGAIN;
      return;
    }
    const i = run.stride++ % 4;
    this.dog.show([{ figure: cast.going, i: cast.moves.run[i], x: run.x, y: this.path }]);
    sound.play('paws', { gain: 0.35, pan: (run.x / grid.W) * 1.6 - 0.8 });
  }
  press(x, y) {
    if (!this.dog.covers(x, y)) return false;
    this.wall.sound.play('bark', { gain: 0.8 });
    this.run.x += this.grid.tall ? 3 : 5; // he makes a jump of it
    return true;
  }
  /* a band of bright cards goes over the ground, slowly */
  #glint() {
    const { TW, TH, N } = this.grid;
    const { cards } = this.wall;
    const k = ((this.t * 0.055) % 1.6) - 0.2;
    for (let q = 0; q < 34; q++) {
      const n = Math.floor(Math.random() * N);
      const where = (n % TW) / TW + (Math.floor(n / TW) / TH) * 0.5;
      if (kindOf(this.f[n]) === 1 && Math.abs(where - k) < 0.07) cards.flick(n);
    }
  }
  #clock() {
    const { grid, cards, still, pinned } = this.wall;
    if (still || pinned) return;
    const two = (v) => String(v).padStart(2, '0');
    const d = new Date();
    const lit = digital([d.getHours(), d.getMinutes(), d.getSeconds()].map(two).join(':'));
    const [x, y] = [grid.W - (grid.tall ? 20 : 21), grid.H - 4];
    film(cards, x, y, 18, 3, (a, b) => (lit(a - 2, b - 1) ? C.cream : C.wine));
  }
}
