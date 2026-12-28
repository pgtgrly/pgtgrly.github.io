/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio. Its apps are painted in windows, each one infecting the next. There is a bomb here too, because all this was the studio's
// own scheduled job, gone a bit wrong. Set it off and the whole system falls down the glass.
import { clamp, mix, rng } from './kit/shape.js';
import { drawMark } from './kit/studio.js';
import { before, tiles, guest, speller } from './speller.js';
import { apps } from './apps.js';
import { layOut } from './desktops.js';
import { ink } from './hues.js';
import { Painter } from './painter.js';
import { BOT, DOG } from './crew.js';

const PULL = 0.9; // seconds from the string to the bang
const PIECES = { wide: [14, 10], tall: [7, 13] }; // the screen breaks into this many
const FALL = 1500;
const SMEAR = 0.3; // how bright the mark is that a falling piece leaves on the glass
const CELL = 26; // the heap is measured in columns this wide
const LATE = 1.7; // seconds after the bang until the first late letter moves
const CRAWL = 0.55; // seconds between two of them

export class StudioStop {
  constructor({ screen, loose, sound, sheet, dog, bot, panels, tall, floor }) {
    Object.assign(this, { screen, loose, sound, sheet, dog, bot, panels, tall, floor });
    this.painter = new Painter(screen, sound);
    this.r = rng(3);
    this.state = 'calm';
    this.t = 0;
    this.key = document.querySelector('[data-bomb]');
    sheet.add('bomb', 96, 96, (x) => drawMark(x, 48, 48, 92));
  }
  // where everybody stands
  measure() {
    const [x, y, w, h] = this.panels.spot('.picture');
    const { screen } = this;
    const words = this.panels.spot('.games');
    if (this.tall) {
      // Fetch and Botch stand just above the switch. Keep both visible
      // even when a longer store caption takes another row.
      const story = this.panels.spot('.house'),
        fire = this.panels.spot('.fire');
      const top = story ? story[1] + story[3] + 8 : y;
      const foot = words ? words[1] - 6 : y + h;
      const ledge = (fire?.[1] ?? foot) - 9;
      const s = clamp((ledge - top - 14) / (BOT.h + DOG.h), 0.32, 0.72);
      const size = Math.max(48, Math.min(w * 0.69, foot - top - 14));
      this.box = [x + size * 0.5, top + size * 0.5, size];
      this.home = foot;
      this.dog.scale = this.bot.scale = s;
      this.at = {
        bot: [x + w - BOT.w * s * 0.44, ledge],
        dog: [x + w - DOG.w * s * 0.54, top + (ledge - top) * 0.34],
      };
      this.bomb = [x + 26, foot - 23];
      return;
    }
    const size = Math.min(w, h * 0.86);
    this.box = [x + w - size / 2, y + size / 2, size];
    this.home = this.floor();
    const room = words ? this.home - words[1] - words[3] : screen.h;
    const under = room > BOT.h * 0.75; // is there room for him under the words?
    const big = under ? clamp(room / BOT.h, 0.75, 1.3) : 0.6;
    this.bot.scale = big;
    this.dog.scale = 1.1;
    if (!under) {
      this.at = { bot: [x + BOT.w * 0.1, this.home], dog: [x + w - DOG.w * 0.7, this.home] };
      this.bomb = [x + BOT.w * 0.6, this.home - 34];
    } else {
      this.at = { bot: [screen.w * 0.14, this.home], dog: [x + w - DOG.w * 0.7, this.home] };
      this.bomb = [screen.w * 0.275, this.home - 40];
    }
  }
  enter() {
    this.measure();
    this.state = 'calm';
    const { bot, dog, at } = this;
    this.sound('hello', at.bot[0]);
    this.painter.start(apps.app, this.box, [
      this.box[0] - this.box[2] * 0.4,
      this.box[1] - this.box[2] * 0.4,
    ]);
    bot
      .put(this.tall ? this.screen.w + 90 : -110, at.bot[1], 1)
      .then(
        { to: at.bot, pace: 190, pose: { holds: 'mug' } },
        { wait: 0.2, pose: { holds: 'mug', happy: 1 } },
      );
    dog
      .put(this.screen.w + 200, at.dog[1], -1)
      .then({ to: at.dog, pace: 260 }, { wait: 0.1, face: -1, pose: { sit: 1, happy: 1, glad: 1 } });
  }
  settle() {
    this.measure();
    this.state = 'calm';
    this.painter.start(
      apps.app,
      this.box,
      [this.box[0] - this.box[2] * 0.5, this.box[1] - this.box[2] * 0.5],
      { now: true },
    );
    this.bot.put(...this.at.bot, 1).want = { holds: 'mug', happy: 1 };
    this.dog.put(...this.at.dog, -1).want = { sit: 1, happy: 1 };
  }
  release() {
    if (!this.parcel) return;
    this.loose.remove(this.parcel);
    this.parcel = null;
  }
  leave() {
    this.release();
    if (this.state !== 'calm') this.calm();
    this.painter.jobs.length = 0;
    this.bot.hide();
    this.dog.hide();
  }

  /* ---- from one app to the next: the dog brings it, and it spreads ---- */
  change(app, d, plain) {
    this.release();
    if (!this.box) this.measure();
    if (this.state !== 'calm') {
      this.calm(true);
      this.bot.put(...this.at.bot, 1).want = { holds: 'mug', happy: 1 };
      this.dog.put(...this.at.dog, -1).want = { sit: 1, happy: 1 };
    }
    if (plain) {
      const [cx, cy, size] = this.box;
      this.screen.healDots(cx, cy, size * 0.8, 0, 1);
      this.painter.start(app, this.box, [cx, cy], { now: true });
      return null;
    }
    const { dog, box, at } = this;
    const seed = [box[0] + box[2] * 0.4 * (d > 0 ? 1 : -1), box[1] + box[2] * 0.25];
    const parcel = this.loose.add(...dog.grip, 46, 32, this.painter.count * 0.37, {
      writes: false,
      carried: true,
    });
    this.parcel = parcel;
    this.painter.start(app, box, seed, { over: true });
    dog.stop().then(
      { to: [seed[0] + 34, seed[1] + 30], pace: 1350, leap: true, pose: { happy: 1 } },
      {
        call: () => {
          this.loose.remove(parcel);
          if (this.parcel === parcel) this.parcel = null;
          this.sound('bark', dog.x);
        },
      },
      { to: at.dog, pace: 420, leap: true },
      { wait: 0.1, face: -1, pose: { sit: 1, happy: 1, glad: 1 } },
    );
  }

  /* ---- the bang ---- */
  light() {
    if (apps.app !== speller || !this.key) return null;
    this.release();
    if (this.state !== 'calm') return this.mend();
    if (!this.box) this.measure(); // pressed before the visitor has come this far
    this.state = 'lit';
    this.t = 0;
    this.painter.tick(99);
    this.bot.stop().then({ wait: PULL, pose: { holds: 'string', arm: 1, happy: 1 } });
    this.dog.stop().then({ wait: 0.3, pose: { sit: 0, bark: 1 } }, { wait: 0.2, pose: {} });
    this.sound('fuse', this.bomb[0]);
    this.sound('bark', this.dog.x);
    this.key.textContent = 'Put it back';
    this.key.setAttribute('aria-pressed', 'true');
  }
  bang() {
    this.state = 'down';
    this.t = 0;
    this.sound('bang', this.bomb[0]);
    const { screen } = this;
    screen.begin();
    this.loose.draw();
    this.bombSprite();
    screen.flushLive();
    screen.photograph();
    this.loose.clear();
    layOut(screen, 4, true); // nothing is left of the desktop but its colour
    screen.heal();
    this.heap = new Float32Array(Math.ceil(screen.w / CELL) + 1);
    const [nx, ny] = PIECES[this.tall ? 'tall' : 'wide'];
    this.pieces = [];
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const w = screen.w / nx;
        const h = screen.h / ny;
        const x = (i + 0.5) * w;
        const y = (j + 0.5) * h;
        const dx = x - this.bomb[0];
        const dy = y - this.bomb[1];
        const d = Math.hypot(dx, dy) + 60;
        const kick = 26000 / d;
        this.pieces.push({
          from: [i * w, screen.h - j * h, (i + 1) * w, screen.h - (j + 1) * h],
          x,
          y,
          w,
          h,
          vx: (dx / d) * kick + (this.r() - 0.5) * 130,
          vy: (dy / d) * kick - 90 - this.r() * 150,
          a: 0,
          spin: (this.r() - 0.5) * 2.4,
          wait: 0.02 + d * 0.00035 + this.r() * 0.05,
        });
      }
    // the words of the page go down with their windows
    this.falling = this.panels.stops[4].wins.filter((w) => !w.el.hasAttribute('data-stays'));
    for (const w of this.falling)
      Object.assign(w, { fallen: true, vy: -120 - this.r() * 120, wait: 0.12 + this.r() * 0.25 });
    this.letters();
    const away = this.tall ? 0.5 : 0.62;
    this.bot
      .stop()
      .then(
        { wait: 0.7, pose: { holds: 'mug', oops: 1, lean: -0.12 } },
        { wait: 1.4, pose: { holds: 'mug', oops: 1 } },
        { wait: 1, pose: { holds: 'mug', happy: 1 } },
      );
    this.dog
      .stop()
      .then(
        { to: [screen.w * away, this.home], pace: 420, pose: {} },
        { wait: 0.8, pose: { down: 1, glad: 1 } },
        { wait: 0.1, pose: { sit: 1, happy: 1, glad: 1 } },
      );
  }
  letters() {
    const n = tiles.length;
    if (!n) return (this.tiles = []);
    const { screen } = this;
    const room = screen.w * (this.tall ? 0.92 : 0.86);
    const size = Math.min(screen.h * (this.tall ? 0.16 : 0.24), room / (n * 0.98));
    const step = size * 0.94;
    const y = screen.h * (this.tall ? 0.3 : 0.32);
    this.tiles = tiles.map(({ letter, late }, i) => {
      const x = screen.w / 2 + (i - (n - 1) / 2) * step;
      const lot = tiles.slice(0, i).filter((t) => t.late).length;
      return {
        letter,
        late,
        size,
        x: late ? x : screen.w / 2 + (i - (before.length - 1) / 2) * step,
        y: late ? this.floor() + size : y,
        to: [x, y],
        hue: i / n + 0.06,
        wait: LATE + lot * CRAWL,
        t: 0,
        a: 0,
        i,
      };
    });
  }
  mend() {
    this.calm();
    this.state = 'mending';
    this.t = 0;
    this.sound('sweep', this.screen.w / 2);
  }
  // `at once` is for when the visitor walks away or asks for another app in the middle of it
  calm(over) {
    for (const w of this.falling ?? [])
      Object.assign(w, { fallen: false, push: over ? [0, 0] : [0, -this.screen.h] });
    this.falling = null;
    this.pieces = null;
    this.tiles = [];
    this.state = 'calm';
    if (this.key) this.key.textContent = 'Set it off';
    this.key?.removeAttribute('aria-pressed');
    layOut(this.screen, 4, false);
    if (over) this.screen.heal();
  }

  tick(dt, { still, tidy }) {
    if (this.parcel) this.loose.move(this.parcel, this.dog.grip[0] + 14 * this.dog.face, this.dog.grip[1]);
    if (!still && !tidy) this.painter.tick(dt);
    if (this.state === 'calm') return;
    this.t += dt;
    if (this.state === 'lit' && this.t > PULL) this.bang();
    else if (this.state === 'down') this.fall(dt);
    else if (this.state === 'mending') {
      const k = clamp(this.t / 0.8);
      const y = (v) => mix(this.screen.h + 40, -40, v);
      this.screen.healRows(y(clamp((this.t - dt) / 0.8)), y(k));
      if (k === 1) {
        this.state = 'calm';
        this.enter();
      }
    }
  }
  fall(dt) {
    const { screen } = this;
    const floor = this.floor() + 10;
    for (const w of this.falling) {
      w.wait -= dt;
      if (w.wait > 0) continue;
      w.vy += FALL * dt;
      w.push = [w.push[0] + w.vy * 0.03 * w.side * dt, Math.min(w.push[1] + w.vy * dt, this.screen.h * 2.4)];
    }
    for (const p of this.pieces) {
      p.wait -= dt;
      if (p.wait > 0 || p.lies) continue;
      const [x0, y0] = [p.x, p.y];
      p.vy += FALL * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.a += p.spin * dt;
      const at = clamp(Math.round(p.x / CELL), 0, this.heap.length - 1);
      const low = floor - p.h * 0.25 - this.heap[at];
      if (p.y > low) {
        p.y = low;
        p.vy *= -0.26;
        p.vx *= 0.6;
        p.spin *= 0.4;
        if (Math.abs(p.vy) < 90 || p.x < -p.w || p.x > screen.w + p.w) {
          p.lies = true;
          const reach = Math.round(p.w / CELL / 2);
          for (let i = -reach; i <= reach; i++)
            if (this.heap[at + i] !== undefined)
              this.heap[at + i] += p.h * 0.3 * (1 - Math.abs(i) / (reach + 1));
        } else if (this.r() < 0.4) this.sound('drop', p.x);
      }
      p.gone = (p.gone ?? 0) + Math.hypot(p.x - x0, p.y - y0);
      if (p.gone > p.h * 0.8)
        screen.press(screen.wreck, p.from, p.x, p.y, { w: p.w, h: p.h, turn: p.a, dim: SMEAR });
    }
    screen.flushLive(screen.kept);
    // the letters: the first ones simply stay, the late ones climb out from underneath
    for (const l of this.tiles) {
      l.t += dt;
      if (!l.late) {
        l.x = mix(l.x, l.to[0], this.t > LATE ? 1 - Math.exp(-dt * 5) : 0);
        l.a = Math.sin(l.t * 9) * 0.12 * Math.exp(-l.t * 2.2);
        continue;
      }
      const t = l.t - l.wait;
      if (t < 0) continue;
      if (!l.out) {
        l.out = true;
        this.sound('climb', l.x);
      }
      const k = clamp(t / 1.15);
      l.walk = k < 1 ? 1 : 0;
      l.y = mix(this.floor() + l.size, l.to[1], k);
      l.x = l.to[0] + Math.sin(k * 11) * 12 * (1 - k);
      l.a = Math.sin(t * 15) * 0.1 * l.walk;
      if (k === 1 && !l.said) {
        l.said = true;
        this.sound('land', l.x, 0.7);
      }
    }
  }
  bombSprite() {
    if (apps.app !== speller || !this.key || (this.state !== 'calm' && this.state !== 'lit')) return;
    const shake = this.state === 'lit' ? this.t / PULL : 0;
    const [x, y] = this.bomb;
    this.sheet.put('bomb', x + Math.sin(this.t * 60) * 2.5 * shake, y, {
      w: this.tall ? 58 : 84,
      h: this.tall ? 58 : 84,
      turn: Math.sin(this.t * 40) * 0.1 * shake,
      shine: 0.3,
    });
  }
  draw() {
    this.bombSprite();
  }
  over() {
    if (this.state !== 'down') return;
    const { screen, sheet } = this;
    for (const l of this.tiles) {
      if (l.late && l.t < l.wait) continue;
      const s = l.size * 0.9;
      const tint = ink(l.hue);
      if (l.walk)
        for (const q of [-1, 1])
          screen.window(
            l.x + q * s * 0.24 - 4,
            l.y + s * 0.46 + Math.sin(l.t * 15 + q * 1.6) * 5,
            9,
            17,
            tint,
            { bar: -1, shade: 0, dye: 0.8 },
          );
      screen.window(l.x - s / 2, l.y - s * 0.52, s, s * 1.04, tint, {
        shade: 0.6,
        bar: Math.max(12, s * 0.16),
      });
      const g = Math.round(s * 0.86);
      sheet.put(sheet.letter(l.letter, 128, '#241a2e', '#cdbfa8'), l.x, l.y + s * 0.09, {
        w: g,
        h: g,
        turn: l.a * 0.5,
        shine: 0.1,
      });
    }
    // what falls is in front of what stays
    for (const p of this.pieces)
      screen.sprite(screen.wreck, p.from, p.x, p.y, { w: p.w, h: p.h, turn: p.a, dim: p.lies ? 0.8 : 1 });
    const last = this.tiles.at(-1);
    if (guest === 'fizz' && last?.said) this.fizz ??= sheet.add('fizz', 60, 66, penguin) && true;
    if (this.fizz && last?.said) {
      const s = last.size;
      sheet.put(
        'fizz',
        last.x + (this.tall ? 0 : s * 0.72),
        last.y + (this.tall ? s * 0.92 : s * 0.3) - Math.abs(Math.sin(last.t * 6)) * 8,
        { w: s * 0.5, h: s * 0.55 },
      );
    }
  }
}

// the word game's own penguin. He is only here for the letters
function penguin(x) {
  const oval = (cx, cy, rx, ry, c) => {
    x.fillStyle = c;
    x.beginPath();
    x.ellipse(cx, cy, rx, ry, 0, 0, 7);
    x.fill();
  };
  oval(30, 36, 23, 27, '#0d0a18');
  oval(30, 36, 21, 25, '#2c3f7c');
  oval(30, 42, 15, 18, '#fbf4e2');
  oval(23, 25, 7, 8, '#fbf4e2');
  oval(37, 25, 7, 8, '#fbf4e2');
  oval(24, 26, 2.6, 3.4, '#0d0a18');
  oval(36, 26, 2.6, 3.4, '#0d0a18');
  oval(30, 33, 6, 3.6, '#ff9a2e');
  oval(20, 62, 7, 3.4, '#ff9a2e');
  oval(40, 62, 7, 3.4, '#ff9a2e');
}
