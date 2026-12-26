/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page with the words: scrolling, the roll that runs by itself, the studio, the places behind the paper.
import { clamp, mix } from './kit/shape.js';
import { $, paper, pinned, roll } from './page.js';
import { World } from './world.js';
import { Way, Places } from './way.js';
import { Stage } from './stage.js';
import { Duo } from './duo.js';
import { Tiles } from './tiles.js';
import { Run } from './run.js';
import { Bang } from './bang.js';
import { Hands } from './hands.js';
import { Sound } from './sound/sound.js';
import { plan, tuneUp } from './tune.js';
import { apps } from './apps.js';

export class Front extends World {
  constructor(card) {
    super(card);
    // no tune of its own: every note is a hole that has reached the bar
    this.sound = new Sound({ ...plan, music: null });
    this.from = scrollY; // where the page is, a moment behind the wheel
    this.tiles = new Tiles(this);
    this.bang = new Bang(this);
    this.run = new Run(this);
    this.duo = new Duo(this);
    this.stage = new Stage(this, $('[data-cut="stage"]'));
  }
  // false when the window has no size yet
  open() {
    if (!this.fit()) return false;
    this.tiles.spell(apps.app);
    this.places = new Places(this);
    this.hands = new Hands(this);
    $('[data-sound]')?.addEventListener(
      'click',
      () => this.sound.on && !this.calm && !this.auto && this.play(true),
    );
    this.from = scrollY;
    this.pos = this.last = this.way.along(this.from).pos;
    if (!pinned && !this.calm && scrollY < 5) this.pos = this.last = this.p.base - 150; // it starts by winding itself on
    return true;
  }
  fit() {
    return super.fit(() => this.lay());
  }
  // everything that depends on where the words have ended up
  lay() {
    const { p } = this,
      { style } = document.body;
    style.height = 'auto';
    roll.style.transform = roll.style.opacity = '';
    if (this.places) this.places.was = '';
    this.roll.fill();
    this.bar.which.fill(-1);
    if (this.way) this.way.measure();
    else this.way = new Way(this);
    this.bang.measure();
    this.stage.fit(this.roll.at(this.stage.el), p.pit);
    this.high = paper.offsetHeight;
    style.height = `${Math.ceil(this.way.end + p.H + p.deep)}px`;
  }
  /* ---- running by itself ---- */
  play(on) {
    this.auto = on;
    this.feed = scrollY;
    const b = $('[data-do="play"]');
    b.textContent = on ? 'Stop the roll' : 'Play the roll';
    b.setAttribute('aria-pressed', on);
    this.sound.play('lever');
    if (!on || scrollY < this.way.end - 4) return;
    scrollTo({ top: 0, behavior: 'instant' });
    this.feed = 0;
  }
  #roll(dt) {
    this.feed += this.roll.speed * dt * this.way.rate(this.feed) * (1 + 0.02 * Math.sin(this.t * 1.4));
    if (Math.abs(this.feed - scrollY) > 60) this.feed = scrollY;
    scrollTo({ top: this.feed, behavior: 'instant' });
    if (this.feed >= this.way.end) this.play(false);
  }
  /* ---- time ---- */
  jump() {
    this.advance(0, true);
  }
  advance(dt, jump = false) {
    if (this.auto) this.#roll(dt);
    this.#scroll(dt, jump);
    const { way, tape, bang, p } = this;
    this.places.show();
    tape.advance(dt);
    this.last = this.pos;
    this.pos = this.calm ? this.want : jump ? tape.goal : this.pos + tape.follow(dt);
    if (Math.abs(tape.goal - this.pos) < 0.02) this.pos = tape.goal;
    const moved = Math.abs(this.pos - this.last),
      fast = jump ? 0 : moved / Math.max(dt, 0.001);
    this.pace += (clamp(fast / 200) - this.pace) * Math.min(1, dt * 6);
    this.pull = mix(this.pull, clamp((this.pos - this.last) / 40, -1, 1), Math.min(1, dt * 8));
    if (moved > 0.01) this.fresh.paper = true;
    this.bar.read(this.last, this.pos);
    this.duo.advance(dt);
    this.run.advance(dt);
    this.tiles.advance(dt);
    bang.advance(dt);
    this.stage.advance(dt);
    way.look(dt);
    super.advance(dt);
    this.shift = bang.slip * p.pit;
    paper.style.transform = `translate3d(${this.shift.toFixed(2)}px,${(p.yr - roll.offsetTop - this.pos).toFixed(2)}px,0)`;
    this.#listen(fast);
  }
  #scroll(dt, jump) {
    const { way, p } = this;
    this.from =
      this.calm || jump ? scrollY : mix(this.from, scrollY, Math.min(1, dt * (this.auto ? 60 : 11)));
    if (Math.abs(this.from - scrollY) < 0.05) this.from = scrollY;
    Object.assign(way.view, way.along(this.from));
    this.want = way.view.pos;
    this.see();
    if (!p.deep || Math.abs(way.view.pan - this.pan) < 0.1) return;
    this.pan = way.view.pan;
    document.documentElement.style.setProperty('--pan', `${-this.pan.toFixed(1)}px`);
  }
  // the paper rustles as fast as it runs, and the strings are made the first time anyone wants to hear them
  #listen(fast) {
    const { sound } = this;
    if (!sound.on || !sound.desk) return;
    if (!this.tuned) tuneUp(sound.desk.ctx);
    this.tuned = true;
    if (this.t - (this.heard ?? 0) < 0.12) return;
    this.heard = this.t;
    sound.steady.paper?.level(clamp(fast / 1600, 0, 1), undefined, 0.2);
  }
  /* ---- for pictures ---- */
  photograph(u, warm) {
    const { stops } = this.way,
      i = Math.min(stops.length - 2, Math.floor(u));
    scrollTo({ top: mix(stops[i], stops[i + 1], clamp(u - i)), behavior: 'instant' });
    this.jump();
    this.steps(Math.max(4, warm));
  }
  steps(n) {
    for (let i = 0; i < n; i++) {
      this.advance(0.05);
      if (i > n - 3) this.render();
    }
  }
}
