/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What goes on at the studio's bomb: the robot lights the fuse and counts down on his own face, the wall is blown open, you see the dog
// running in the wheel that drives it, and then he brings the letters that were missing. Another app's picture may take the bomb's place.
import { apps } from '../apps.js';
import { film } from '../wall/blocks.js';
import { C, dot, face, isLong } from '../wall/paint.js';
import { game, tiles } from '../words.js';
import { Dog, Robot } from './crew.js';

const FIRST = 3.2; // seconds until he lights it, and until he does so again
const AGAIN = 26;
const BURN = 6.5;
const OPEN = 9.5; // how long the wall stays open
const BURNT = [C.ink, C.butter, C.ivory, C.rust, C.orange, C.coral];
const PARTY = [C.butter, C.sky, C.navy, C.coral, C.ivory];
const any = (list) => list[Math.floor(Math.random() * list.length)];
const late = tiles.filter((tile) => tile.late);
const early = tiles.filter((tile) => !tile.late);

export class Show {
  door = 0; // how wide the wall stands open
  spark = null; // where it burns, in the hall's measure
  state = 'calm';
  constructor(page) {
    this.page = page;
    this.wall = page.wall;
    this.robot = new Robot(this.wall);
    this.dog = new Dog(this.wall);
    if (game && page.cards.length)
      apps.onFrame(({ app, d }) => {
        page.turnApp(apps.at);
        this.wall.sound.play('leaf', { gain: 0.6, pan: d * 0.3 });
        this.#other(app);
        this.wall.wake();
      });
  }

  /* everything drawn, nothing begun */
  ready() {
    const { bomb: at, robot, floor, ledge, dog, dogOnLedge } = this.page.plan;
    this.home = { x: dog, ground: dogOnLedge ? ledge.y : floor };
    this.at = { x: at.x + at.w / 2, y: at.y + at.h / 2 };
    this.path = this.#rope();
    this.robot.place(robot.x, robot.y);
    this.dog.place(this.home.x, this.home.ground);
    this.badge = null;
    this.moment = 0;
    if (this.page.featured) {
      early.forEach((tile) => this.#put(tile.i));
      if (this.wall.still) late.forEach((tile) => this.#put(tile.i));
      this.#burn(0);
    } else {
      this.badge = this.page.badge(apps.app, apps.at);
      this.page.hang(this.badge, 0, at.x, at.y);
      this.page.quiet(true);
    }
  }
  /* the fuse: from his hand, over the top, down to the bomb. A list of modules */
  #rope() {
    const { bomb: at, robot } = this.page.plan;
    const [wide, high] = this.wall.cast.robot;
    const hand = [robot.x + wide, robot.y + Math.round(high * 0.44)];
    const wick = [at.x + Math.round(at.w * 0.83), at.y + Math.round(at.h * 0.2)];
    const top = Math.max(1, at.y - 1);
    const right = hand[0] < wick[0];
    if (right) wick[0] = at.x + Math.round(at.w * 0.9);
    const way = [hand, [hand[0], top], [wick[0], top], wick];
    const cells = [];
    way.slice(1).forEach(([x1, y1], i) => {
      let [x, y] = way[i];
      while (x !== x1 || y !== y1) {
        cells.push([x, y]);
        x += Math.sign(x1 - x);
        y += Math.sign(y1 - y);
      }
    });
    return cells;
  }
  #put(i) {
    const { x, y } = this.page.tileAt(i);
    this.page.hang(this.page.letters, i, x, y);
  }
  #take(i) {
    const { s, h } = this.page.plan.tile;
    this.page.clear({ ...this.page.tileAt(i), w: s, h });
  }

  arrive() {
    this.t = 0;
    this.next = this.brought ? AGAIN : FIRST;
    this.spark = null;
    this.robot.actor.forget();
    this.dog.actor.forget();
    this.robot.pose = this.dog.pose = '';
    this.state = this.page.featured ? 'calm' : 'other';
    if (!this.dog.here || this.dog.doing !== 'sit') this.dog.place(this.home.x, this.home.ground);
    this.robot.show(this.state === 'other' ? 'look' : 'stand');
    this.dog.sit('sit');
  }
  live(dt) {
    if (this.wall.still) return;
    this.t += dt;
    this.robot.live(dt);
    this.dog.live(dt);
    this[`_${this.state}`]?.(dt);
  }

  _calm() {
    if (!this.path.length || !this.page.featured) return;
    if (this.t > this.next) this.light();
  }
  light() {
    if (!this.page.here || !this.page.featured || this.state !== 'calm') return;
    if (this.wall.still) {
      this.page.turnLine((this.turned = !this.turned));
      return;
    }
    if (this.brought) {
      // the last ones have to go before the next bang can bring them
      late.forEach((tile) => this.#take(tile.i));
      this.brought = false;
    }
    this.state = 'lit';
    this.t = 0;
    this.count = 4;
    this.robot.show('light', 1.2);
    this.page.resay(this.page.button, 'It is lit');
    this.wall.sound.play('fuse', { gain: 0.6 });
  }
  _lit() {
    const left = BURN - this.t;
    if (left < 3 && Math.ceil(left) < this.count && left > 0) {
      this.count = Math.ceil(left);
      this.robot.show(String(this.count), 1.1);
      this.wall.sound.play('count', { pitch: 1 + (3 - this.count) * 0.12 });
    }
    if (left < 0.35) {
      this.robot.show('brace', 1);
      this.dog.bark();
    }
    this.#burn(this.t / BURN);
    if (left <= 0) this.#blast();
  }
  /* the rope as far as it is there, and the spark at its end */
  #burn(k) {
    const { cards, grid } = this.wall;
    const { path, page } = this;
    const gone = Math.floor(k * path.length);
    path.forEach(([x, y], i) => {
      const n = grid.id(x, y);
      const upright = path[i + 1] ? path[i + 1][1] !== y : true;
      const f = i < gone ? page.bare.f[n] : face(2, upright ? 0b010101 : 0b001100, C.orange, C.ink);
      page.f[n] = f;
      page.r[n] = i < gone ? 0 : 0.8;
      if (page.here) cards.set(n, i < gone && i > gone - 5 ? dot(3 * (gone - i), C.butter, C.rust) : f);
      cards.to[n] = page.r[n];
    });
    this.#star(k > 0 ? path[gone] : null);
  }
  #star(at) {
    const { cards, grid } = this.wall;
    const box = ([x, y], tell) => {
      for (let j = -1; j < 2; j++)
        for (let i = -2; i < 3; i++) if (grid.has(x + i, y + j)) tell(grid.id(x + i, y + j), i, j);
    };
    const was = this.star;
    if (was && was !== at) box(was, (n) => cards.rest(n));
    this.star = at;
    this.spark = null;
    if (!at) return;
    const turn = Math.floor(this.t * 4) % 2 ? 0.52 : 0;
    film(cards, at[0] - 2, at[1] - 1, 5, 3, (x, y) => {
      const [a, b] = [x - 4.5, (y - 4) * 1.02];
      const d = Math.hypot(a, b);
      const ray = Math.abs(Math.sin((Math.atan2(b, a) + turn) * 3)) * d < 1.15;
      return d < 4.6 && ray ? C.ivory : d < 2.2 ? C.butter : -1;
    });
    box(at, (n, i, j) => (cards.to[n] = Math.max(this.page.r[n], 2.2 - Math.hypot(i, j) * 0.6)));
    this.spark = grid.spot(at[0] + 0.5, at[1] + 0.5);
  }

  #blast() {
    const { page, at, wall } = this;
    const { cards, grid } = wall;
    this.#star(null);
    this.state = 'blown';
    this.t = 0;
    page.resay(page.button, 'Stand back');
    this.robot.leave();
    this.dog.go(grid.W + 4, { then: 'off' });
    wall.bang(...grid.spot(at.x, at.y), grid.tall ? 9 : 14);
    const [ring, far, reach] = grid.tall ? [10, 17, 5.4] : [16, 27, 10];
    grid.every((x, y, n) => {
      const d = Math.hypot(x - at.x, (y - at.y) * grid.ch);
      const rough = d + Math.sin(Math.atan2(y - at.y, x - at.x) * 9) * 2.4 + Math.random() * 3;
      cards.outSpeed[n] += 26 * Math.exp(-(((d - ring) / 9) ** 2)) - (rough < ring + 4 ? 8 : 0);
      if (rough < reach) {
        cards.bare[n] = cards.time + OPEN + 2 + Math.random();
        cards.want[n] = page.f[n];
        return;
      }
      if (isLong(cards.want[n])) return cards.nudge(n, 6);
      cards.want[n] = rough < far ? dot(Math.random() * 14, any(BURNT), any(BURNT)) : page.f[n];
      cards.due[n] = cards.time + d * 0.014;
      cards.spin[n] = d < 40 ? 3 : 1;
    });
    wall.sound.play('blast', { gain: 1 });
  }
  _blown(dt) {
    const wide = this.wall.door.r;
    const { t } = this;
    if (t > 1.1 && t - dt <= 1.1) this.page.turnLine(true);
    if (t > 2.4 && t - dt <= 2.4) this.#healed();
    this.door = wide * Math.min(1, t * 3) * Math.max(0, Math.min(1, (OPEN + 1.4 - t) / 1.4));
    if (t < OPEN + 1.4) return;
    this.door = 0;
    this.state = 'mended';
    this.t = 0;
    this.page.turnLine(false);
    this.wall.sound.play('leaf', { gain: 0.8 });
  }
  /* round the hole the cards go back to their page */
  #healed() {
    const { cards, grid } = this.wall;
    grid.every((x, y, n) => cards.set(n, this.page.f[n], Math.random() * 0.7));
    grid.every((x, y, n) => (cards.to[n] = this.page.r[n]));
  }
  _mended(dt) {
    const { t } = this;
    if (t > 1.2 && t - dt <= 1.2) {
      this.robot.show('glad', 1.4);
      this.#burn(0);
      if (late.length) this.#bring();
      else this.#home(this.wall.grid.W + 4);
    }
  }
  /* the dog comes in from the right with the missing letters in front of his nose */
  #bring() {
    const { plan } = this.page;
    const { W } = this.wall.grid;
    const { s } = plan.tile;
    const end = this.page.tileAt(late.at(-1).i).x + s;
    const { y } = this.page.tileAt(0);
    this.dog.carried = late.map(({ i }) => ({
      figure: this.page.letters,
      i,
      x: this.page.tileAt(i).x - end - 1,
      y,
    }));
    const from = W + end - this.page.tileAt(late[0].i).x + 2;
    this.dog.go(end, { from, ground: plan.floor, push: true, done: () => this.#knock(end) });
  }
  #knock(end) {
    const { cards, sound } = this.wall;
    late.forEach((tile) => this.#put(tile.i));
    this.dog.carried = [];
    this.brought = true;
    const { x, y } = this.page.tileAt(early.length);
    cards.wave({ x, y: y + 2, speed: 40, force: 0.9, reach: 40 });
    sound.play('knock');
    sound.play('cheer', { gain: 0.8, wait: 0.12 });
    this.robot.show('heart', 2.4);
    this.dog.sit('glad', 1.8);
    this.#confetti(x, y);
    this.state = 'cheering';
    this.t = 0;
    this.end = end;
  }
  _cheering() {
    if (this.t > 2) this.#home(this.end);
  }
  #home(from) {
    const { W } = this.wall.grid;
    const { x, ground } = this.home;
    const back = () => this.dog.go(x, { from: W + 4, ground });
    if (this.page.plan.dogOnLedge && from < W) this.dog.go(W + 4, { from, then: 'off', done: back });
    else this.dog.go(x, { from, ground });
    this.state = 'calm';
    this.t = 0;
    this.next = AGAIN;
    this.page.resay(this.page.button, this.page.button.dataset.text);
  }
  #confetti(cx, cy) {
    const { cards, grid } = this.wall;
    const { floor } = this.page.plan;
    const reach = grid.tall ? 18 : 40;
    grid.every((x, y, n) => {
      const d = Math.hypot(x - cx, (y - cy) * grid.ch);
      if (d > reach || y >= floor || isLong(cards.want[n]) || this.page.calm[n] === 0) return;
      if (this.robot.actor.has(n) || this.dog.actor.has(n)) return;
      cards.ring(n, d * 0.016, dot(4 + Math.random() * 11, this.page.ground, any(PARTY)), 0.55 + d * 0.012);
    });
  }

  /* another app is being shown, or the featured one again */
  #other(app) {
    const { page, wall } = this;
    if (!this.path || !page.drawn) return; // ready() sets the latest sign after a resize
    const { bomb: at, tile } = page.plan;
    const home = app === game;
    this.door = 0;
    this.#star(null);
    this.turned = false;
    page.turnLine(false, true);
    page.quiet(!home);
    const row = { x: tile.x, y: tile.y, w: (tile.s + tile.gap) * tiles.length, h: tile.h };
    if (tiles.length) page.clear(row);
    this.dog.carried = [];
    this.brought = false;
    this.path.forEach(([x, y]) => page.clear({ x, y, w: 1, h: 1 }));
    this.moment = 0;
    page.clear(at);
    this.badge = home ? null : page.badge(app, apps.at);
    page.hang(this.badge ?? page.round, 0, at.x, at.y, { wave: !wall.still, interval: 0.0027, direct: true });
    if (home) {
      (wall.still ? tiles : early).forEach((t) => this.#put(t.i));
      this.#burn(0);
    }
    this.state = home ? 'calm' : 'other';
    this.t = 0;
    this.next = FIRST + 2;
    if (!page.here) return;
    this.robot.show(home ? 'glad' : 'look', 2.4);
    if (this.dog.doing === 'off')
      this.dog.go(this.home.x, { from: wall.grid.W + 4, ground: this.home.ground });
    else this.dog.bark();
  }
  /* its picture has four moments, one after another */
  _other() {
    const i = Math.floor(this.t / 0.68) % 4;
    if (!this.badge || i === this.moment) return;
    this.moment = i;
    const { x, y } = this.page.plan.bomb;
    this.page.hang(this.badge, i, x, y);
  }

  press(x, y) {
    if (this.robot.here && this.robot.actor.covers(x, y) && this.state !== 'lit') this.robot.press();
    else if (this.dog.here && this.dog.actor.covers(x, y)) this.dog.bark();
    else if (Math.hypot(x - this.at.x, (y - this.at.y) * this.wall.grid.ch) < this.page.plan.bomb.w / 2) {
      if (this.state === 'other') apps.next();
      else this.light();
    } else return false;
    return true;
  }
}
