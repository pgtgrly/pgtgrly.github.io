/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The front page: the table with the studio on it, everybody's hands, and the sound.
import { clamp, mix } from './kit/shape.js';
import { World } from './world.js';
import { Studio } from './studio.js';
import { Duo } from './duo.js';
import { Stage } from './stage.js';
import { Hands } from './hands.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';
import { GLYPHS } from './glyphs.js';
import words from './words.js';

// what the day job is about, in light: the last word of the project's name
const job = (words.project?.match(/[A-Za-z]+$/)?.[0] ?? '').toUpperCase(),
  JOB = job && job.length < 11 && [...job].every((c) => GLYPHS[c]) ? job : 'WORK';

// a word whose light has been shaken: two words swap their first letters, one word lets a letter slip
const slipped = (lines) => {
  if (lines.length === 2) {
    const [a, b] = lines;
    return [b[0] + a.slice(1), a[0] + b.slice(1)];
  }
  const [word] = lines;
  return [word.endsWith('S') ? 'S' + word.slice(0, -1) : word[0] + word[2] + word[1] + word.slice(3)];
};

export class Front extends World {
  constructor(card) {
    super(card);
    this.sound = new Sound(plan);
    for (const g of this.place.spots) if (g.key === 'job') g.lines = [JOB];
    this.lost = 0; // seconds that the words stay misspelt
    this.idle = 99; // since the last tap
    this.studio = new Studio(this);
    this.duo = new Duo(this);
    this.stage = new Stage(this);
    this.touched = (x, y) => this.studio.touched(x, y);
    this.left = (from, to) => from.g !== to.g && this.sound.play('pass', { gap: 0.6 });
  }
  get programs() {
    return [...super.programs, this.stage.program];
  }
  open() {
    if (!this.fit()) return false;
    this.hands = new Hands(this);
    return true;
  }
  measure() {
    super.measure();
    this.stage.fit();
  }
  /* ---- the words ---- */
  says(g) {
    if (g === this.studio?.spot) return this.studio.says;
    if (this.lost > 0 && this.light.ready(`${g.key} slipped`, g.aspect)) return this.#slip(g);
    return super.says(g);
  }
  #slip(g) {
    return { g, key: `${g.key} slipped`, what: this.lines(slipped(g.lines)) };
  }
  misspell() {
    for (const g of this.place.spots) if (g.key !== 'studio' && g.key !== 'job') this.wordOf(this.#slip(g));
  }
  wish() {
    super.wish();
    this.studio.wish();
  }
  /* ---- time ---- */
  advance(dt, snap = false, took = dt) {
    this.lost = Math.max(0, this.lost - dt);
    this.idle += dt;
    this.studio.advance(dt);
    super.advance(dt, snap, took);
    this.duo.advance(dt);
    this.stage.advance(dt);
    this.more = this.studio.more;
    const here = this.to.g === this.studio.spot ? smoothed(this.s) : 1 - smoothed(this.s);
    this.sun = mix(0.26, 0.15, this.from.g === this.to.g && this.to.g !== this.studio.spot ? 0 : here);
    this.bright = (this.studio.fuse > 0 ? 1 + 0.18 * Math.sin(this.t * 40) : 1) * (1 + this.flash * 2);
    if (this.moodAt !== this.cur) this.sound.mood((this.moodAt = this.cur));
  }
  get pace() {
    if (this.to?.g !== this.studio.spot) return super.pace;
    if (this.duo.run?.kind === 'leap') return 1 / 0.51;
    return this.duo.way ? 1 / 2 : super.pace;
  }
  /* ---- for pictures ---- */
  photograph(u, warm) {
    const { spots, page, H, phone } = this.place,
      last = spots.length - 1,
      i = clamp(Math.floor(u), 0, last),
      k = u - i,
      stop = (g) =>
        g === spots[0]
          ? 0
          : clamp(
              g.y + g.h / 2 - H * (g.key === 'studio' ? (phone ? 0.55 : 0.6) : phone ? 0.42 : 0.52),
              0,
              page - H,
            );
    scrollTo({
      top: u > last + 0.99 ? page : mix(stop(spots[i]), stop(spots[Math.min(last, i + 1)]), k),
      behavior: 'instant',
    });
    this.advance(0, true);
    if (k > 0.01 && i < last) {
      this.from = this.says(spots[i]);
      this.to = this.says(spots[i + 1]);
      this.s = k;
      return this.render();
    }
    this.steps(Math.max(4, warm));
  }
}
const smoothed = (x) => x * x * (3 - 2 * x);
