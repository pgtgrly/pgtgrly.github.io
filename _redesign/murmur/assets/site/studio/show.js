/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's part: the bomb that hangs in front of the sun, its fuse, what comes of it, and each app's own picture, all of them flown by birds.
import { apps } from '../apps.js';
import { dots } from '../marks.js';
import { mixed, tiles as letters } from '../words.js';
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

  constructor(scene) {
    this.scene = scene;
    this.tiles = new Tiles(scene.sprites, letters);
    apps.on(() => this.#show());
    apps.words = change;
  }
  get featured() {
    return !apps.app || apps.app.slug === this.first;
  }
  layout(view) {
    this.#made = {};
    this.first ??= apps.app?.slug;
    this.tiles.layout(view);
  }
  #show() {
    this.#giant = this.#lit = null;
    this.scene.sound?.play('turn');
    this.scene.remake(this.scene.view?.disc);
    this.scene.changed?.();
  }

  // what the birds make here just now
  making() {
    const { view, flock } = this.scene;
    const key = this.#giant !== null ? 'giant' : this.featured ? 'bomb' : apps.app.slug;
    return (this.#made[key] ??= this[key === 'giant' ? 'giant' : key === 'bomb' ? 'bomb' : 'mark'](
      view,
      flock,
    ));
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
    const [x, y, r] = view.disc;
    const size = r * 1.42;
    const points = dots(apps.app, 4000).map(([a, b]) => [x + a * size, y - b * size]);
    // as many birds as the picture has room for
    const many = Math.min(flock.most * 0.9, (size * size * 0.55) / view.each);
    return together([drawing(points, { sway: 0.5 * view.sway }), Math.round(many)], [far(view), 0]);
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
    if (this.#lit !== null || !this.featured) return;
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
    this.sprites = this.tiles.list.length ? this.tiles.step(dt, time, on, landed) : [];
    this.carriers = this.tiles.carriers(time, on);
  }
}
