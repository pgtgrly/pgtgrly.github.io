/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's part: the bomb that hangs in front of the sun, its fuse, what comes of it, and each app's own picture, all of them flown by birds.
import { apps } from '../apps.js';
import { dots } from '../marks.js';
import { game, mixed, tiles as letters } from '../speller.js';
import { bombPlaces } from '../flock/bomb.js';
import { figure } from '../flock/figure.js';
import { drawing, far, together } from '../flock/shapes.js';
import { clamp, smooth } from '../kit/shape.js';
import { change } from './letters.js';
import { Tiles } from './tiles.js';

const BURNS = 1.5; // seconds
const GIANT = 9; // seconds that he stays

export class Studio {
  bangs = 0;
  flash = 0; // how bright it is just now
  #lit = null; // when the fuse was lit
  #giant = null; // when he turned up
  #made = {};
  #marks = new Map();
  app = apps.app;
  circle = 1;
  call = -9;
  label = document.querySelector('[data-bang]');

  constructor(scene) {
    this.scene = scene;
    this.tiles = new Tiles(scene.sprites, letters);
    if (this.label && !this.featured) this.label.textContent = 'Call the flock';
    apps.onFrame(({ app, d }) => this.#show(app, d));
    apps.words = change;
  }
  get featured() {
    return !!this.app && this.app === game && !!letters.length;
  }
  layout(view) {
    this.#made = {};
    this.#marks.clear();
    this.tiles.layout(view);
  }
  #show(app, d) {
    this.app = app;
    this.circle = d;
    this.call = this.scene.time;
    this.tiles.reset();
    if (this.tiles.view) this.tiles.settle();
    this.bangs = this.flash = 0;
    if (this.label) this.label.textContent = this.featured ? 'Light the fuse' : 'Call the flock';
    this.#giant = this.#lit = null;
    this.scene.sound?.play('turn');
    this.scene.remake();
    // The starlings on the sun turn as one. Leave a few to wheel in late.
    if (this.scene.u > 1.7 && this.scene.u < 2.3) {
      const { late } = this.scene.flock;
      for (let i = 0; i < late.length; i++) late[i] *= i % 9 ? 0.04 : 0.37;
    }
    this.scene.changed?.();
  }

  // what the birds make here just now
  making() {
    const { view, flock } = this.scene;
    if (!this.app) return (this.#made.empty ??= far(view));
    if (this.#giant !== null) return (this.#made.giant ??= this.giant(view, flock));
    if (this.featured) return (this.#made.bomb ??= this.bomb(view, flock));
    if (!this.#marks.has(this.app)) {
      if (this.#marks.size >= 3) this.#marks.delete(this.#marks.keys().next().value);
      this.#marks.set(this.app, this.mark(view, flock));
    }
    return this.#marks.get(this.app);
  }
  bomb(view, flock) {
    const { dark, star, spark, heart } = bombPlaces(view.disc, view.each);
    this.heart = heart;
    this.star = drawing(star, { tone: 2, sway: 0.5 * view.sway });
    this.fuse = [heart[0] + view.disc[2] * 0.36 - spark[0], heart[1] - view.disc[2] * 0.52 - spark[1]];
    return together(
      [drawing(dark, { sway: 0.5 * view.sway }), Math.round(Math.min(dark.length * 1.15, flock.most * 0.88))],
      [this.star, star.length],
      [far(view), 0],
    );
  }
  mark(view, flock) {
    const [x, y, r] = view.disc,
      flocking = dots(this.app, 2048);
    // The sun is round. Leave room for outstretched wings even at
    // the corners of a square drawing.
    let edge = 0.247;
    for (const [a, b] of flocking) edge = Math.max(edge, a * a + b * b);
    const size = (r * 0.924) / Math.sqrt(edge);
    const shape = drawing(
      flocking.map(([a, b]) => [x + a * size, y - b * size]),
      { sway: 0.42 * view.sway },
    );
    const many = Math.round(Math.min(flock.most * 0.86, (size * size * 0.56) / view.each));
    const rim = Math.ceil(Math.min(many * 0.07, r * 1.5));
    const gather = this.app.motion === 'attract',
      rain = this.app.motion === 'pour';
    // A second flight breaks from the edge. Birds return to the poles,
    // fall either side of a drop, or bank around the rim of the sun.
    const flocklets = {
      place: (time, { goal, look, own }, from, to) => {
        const turn = this.circle;
        const wave = this.scene.still ? (turn > 0 ? 0.12 : 1.35) : Math.max(0, 1 - (time - this.call) * 0.85);
        for (let i = from; i < to; i++) {
          const k = 4 * i,
            side = i % 2 ? 1 : -1,
            p = (own[k] + time * 0.31) % 1,
            spread = own[k + 2] - 0.5,
            a = turn * (p * 6.283 + 0.12 * spread),
            c = Math.cos(a),
            s = Math.sin(a),
            wing = 1 + 0.15 * spread + 0.07 * Math.cos(17 * p) + wave * 0.12,
            px = gather ? side * (0.46 + 0.58 * (1 - p)) : rain ? side * (0.93 + 0.04 * s + spread * 0.2) : c,
            py = gather ? -0.37 - 0.41 * Math.sin(p * 2.6) : rain ? 1.58 * (p - 0.5) : 0.96 * s;
          goal[k] = x + r * wing * px;
          goal[k + 1] = y + r * wing * py;
          goal[k + 2] = spread * 130 + 50 * c;
          goal[k + 3] = 0.18 + Math.sin(p * Math.PI) ** 2 * 0.76;
          look[i * 2] = gather ? -side : rain ? side * 0.26 : -s * turn;
          look[i * 2 + 1] = gather ? 0.4 * c : rain ? 1 : c * turn;
        }
      },
    };
    return together([flocklets, rim], [shape, many], [far(view), 0]);
  }
  giant(view, flock) {
    const [x, y, r] = view.disc;
    const size = r * (view.wide ? 2.5 : 1.95);
    const on = { x, y: view.wide ? view.horizon + 8 : y + r * 1.2, size, side: 1 };
    return together(
      [figure('robot', (time) => this.scene.pair.pose('robot', time), on), Math.round(flock.most * 0.92)],
      [far(view), 0],
    );
  }

  // light the fuse
  light() {
    if (!this.app) return;
    if (!this.featured) {
      const { scene } = this,
        [x, y] = scene.view.disc;
      this.circle *= -1;
      this.call = scene.time;
      scene.sound?.play('wings');
      scene.pair.act('dog', 'bark', scene.time, 2);
      if (!scene.still) scene.flock.fright(x, y, 0.54);
      return;
    }
    if (this.#lit !== null) return;
    if (this.scene.still) return this.#turn();
    this.#giant = null;
    this.scene.remake();
    this.#lit = this.scene.time;
    this.scene.sound?.play('fuse');
  }
  // without motion: at once what comes of it, and at the next press the bomb again
  #turn() {
    if (this.#giant === null) return this.#bang();
    this.#giant = null;
    this.tiles.reset();
    this.scene.remake();
  }
  #bang() {
    const { scene } = this;
    const [x, y] = scene.view.disc;
    this.bangs++;
    this.flash = scene.still ? 0 : 1;
    scene.flock.fright(this.heart?.[0] ?? x, this.heart?.[1] ?? y, scene.still ? 0 : 5);
    this.tiles.bang(this.bangs > 1 ? mixed(this.bangs - 1) : null);
    scene.pair.act('robot', 'cheer', scene.time + 0.6, GIANT);
    scene.pair.act('dog', 'bark', scene.time + 0.3, 3);
    scene.sound?.play('bang');
    this.#giant = scene.time;
    this.#lit = null;
    scene.remake([x, y]);
  }
  #burn(time) {
    const t = clamp((time - this.#lit) / BURNS);
    if (this.star) {
      // the star runs down the fuse, and flickers on the way
      this.star.shift = [this.fuse[0] * t, this.fuse[1] * t];
      this.star.loose = 1 + 5 * Math.sin(t * 60) ** 2;
    }
    if (t >= 1) this.#bang();
  }
  step(dt, time, show) {
    this.flash *= Math.exp(-dt * 5);
    if (this.#lit !== null) this.#burn(time);
    else if (this.star && this.#giant === null) this.star.shift = null;
    if (this.#giant !== null && time - this.#giant > GIANT) {
      this.#giant = null;
      this.scene.remake();
    }
    if (show < 0.01 && this.tiles.loose) {
      this.tiles.reset();
      this.bangs = 0;
      this.#giant = this.#lit = null;
    }
    const on = this.featured ? smooth(0.05, 0.9, show) : 0;
    const { sound, view } = this.scene;
    const landed = (x, hard) => sound?.play('tile', { gain: 0.25 + hard * 0.5, pan: (x / view.w) * 2 - 1 });
    this.sprites = on > 0 && this.tiles.list.length ? this.tiles.step(dt, time, on, landed) : [];
    this.carriers = this.tiles.carriers(time, on);
  }
}
