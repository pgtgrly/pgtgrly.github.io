/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page with the words: scrolling, the studio, the places behind the paper.
import { clamp, mix } from './kit/shape.js';
import { $, paper, pinned, roll, spare } from './page.js';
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
import { OFF, TAIL } from './roll.js';

const OPENING = 2.7; // seconds the paper runs when the page opens
const REST = 1.2; // seconds somebody has to stand at the end before the roll goes on
const EASY = 0.8; // how fast it runs there, against the tempo of the tune

export class Front extends World {
  constructor(card) {
    super(card);
    // no tune of its own: every note is a hole that has reached the bar
    this.sound = new Sound({ ...plan, music: null });
    this.from = scrollY; // where the page is, a moment behind the scroll position
    this.lead = 0; // how far the paper is ahead of the place the scroll gives it, or behind
    this.far = 0; // while the page opens: how far behind it began
    this.stood = 0; // seconds since the last scroll
    this.tiles = new Tiles(this);
    this.bang = new Bang(this);
    this.run = new Run(this);
    this.duo = new Duo(this);
    this.stage = new Stage(this, $('[data-cut="stage"]'));
  }
  // false when the window has no size yet
  open() {
    if (!this.fit()) return false;
    this.duo.listen();
    this.tiles.spell(apps.app);
    if (this.bang.tune) this.bang.change(apps.app, 1);
    // Print the new line as soon as the reel clicks. Only the disc needs to travel.
    let reel, end;
    apps.words = (from, to, d) => {
      clearTimeout(end);
      reel?.cancel();
      from.removeAttribute('data-going');
      if (this.calm) return;
      reel = to.animate([{ transform: 'translateY(' + d * 0.55 + 'em)' }, { transform: 'none' }], {
        duration: 280,
        easing: 'cubic-bezier(.18,.8,.24,1)',
      });
      // Release the compositor effect even when the page is stopped mid-turn.
      end = setTimeout(() => {
        reel.cancel();
        reel = null;
      }, 440);
    };
    this.signal.addEventListener(
      'abort',
      () => {
        clearTimeout(end);
        reel?.cancel();
        apps.words = null;
      },
      { once: true },
    );
    this.places = new Places(this);
    this.hands = new Hands(this);
    this.from = scrollY;
    this.pos = this.last = this.way.along(this.from).pos;
    return true;
  }
  fit() {
    return super.fit(() => this.lay());
  }
  // everything that depends on where the words have ended up
  lay() {
    const { p } = this,
      { style } = document.body;
    // Keep the current scroll range while measuring. A shorter temporary body resets scrollY.
    roll.style.transform = roll.style.opacity = '';
    if (this.places) this.places.was = '';
    this.roll.fill();
    this.bar.which.fill(-1);
    if (this.way) this.way.measure();
    else this.way = new Way(this);
    this.bang.measure();
    this.stage.fit(this.roll.at(this.stage.el), p.pit);
    const order = $('.say');
    const sheet = order && this.roll.at(order);
    if (sheet) {
      this.tiles.from = Math.min(sheet.y, this.stage.top);
      this.tiles.end = Math.max(sheet.y + sheet.h, this.stage.end);
    }
    this.high = paper.offsetHeight;
    style.height = `${Math.ceil(this.way.end + p.H + p.deep)}px`;
  }
  /* ---- running by itself ---- */
  // As the page opens the last of the blank paper goes over the bar, at about the tempo of the tune. The first line is in the window all the time
  wind() {
    if (this.calm || pinned || scrollY > 5) return;
    const { p } = this,
      bio = $('.bio'),
      line = parseFloat(getComputedStyle(bio).lineHeight) || 26,
      foot = p.yr - p.base + this.roll.at(bio).y - OFF + line;
    this.far = clamp(p.by - 26 - foot, 0, this.roll.speed * 2.6);
    this.lead = -this.far;
    this.at = scrollY;
  }
  // the paper belongs to the scroll again, and glides to where that wants it
  #yield() {
    this.stood = this.far = 0;
    if (!this.lead) return;
    this.lead = 0;
    if (this.tape.state === 'idle') this.tape.state = 'home';
  }
  #itself() {
    if (this.calm || pinned) return;
    const { way, p, roll } = this,
      now = performance.now(),
      dt = Math.min(0.5, (now - (this.clock ?? now)) / 1000); // by the clock: on a slow phone it takes no longer
    this.clock = now;
    if (scrollY !== this.at || this.tape.state !== 'idle') {
      this.at = scrollY;
      return this.#yield();
    }
    this.stood += dt;
    if (this.far) {
      const k = Math.min(1, this.stood / OPENING);
      this.lead = -this.far * (1 - k * (1.5 - 0.5 * k * k));
      if (k === 1) this.lead = this.far = 0;
    } else if (!spare && this.stood > REST && scrollY > way.end + p.deep * 0.7) {
      this.lead += roll.speed * EASY * Math.min(1, this.stood - REST) * dt;
      if (this.lead > roll.long + TAIL - way.pos[2] - (p.by - p.yr)) this.#yield(); // the end of the roll: it winds back and begins again
    }
  }
  /* ---- time ---- */
  jump() {
    this.advance(0, true);
  }
  advance(dt, jump = false) {
    this.#itself();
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
    this.from = this.calm || jump ? scrollY : mix(this.from, scrollY, Math.min(1, dt * 18));
    if (Math.abs(this.from - scrollY) < 0.05) this.from = scrollY;
    Object.assign(way.view, way.along(this.from));
    this.want = way.view.pos + this.lead;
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
