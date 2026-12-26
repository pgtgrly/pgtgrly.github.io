/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The writing: files whose letters come loose, fall, and lie in a heap. A caterpillar of icons eats them, the dog digs in them, and the rest climb back.
import { clamp, mix, rng } from './kit/shape.js';
import { ink } from './hues.js';
import { ICONS } from './sheet.js';

const LETTERS = { wide: 130, tall: 44 }; // how many are loose at once
const SIZE = { wide: 36, tall: 27 }; // a letter's box, in dots
const ROUND = 0.36; // how much of the box bumps into others
const GRIP = 0.6; // how rough the letters are: smooth ones never make a heap
const FALL = 1100;
const DROP = 0.07; // seconds between one letter coming loose and the next
const LIE = 13; // seconds in the heap before one climbs home
const BODY = 34; // how many icons long the caterpillar is
const LINK = 10; // dots from one to the next
const PACE = 120; // dots a second
const TYPING = 0.07;

export class FilesStop {
  constructor({ screen, loose, sound, sheet, dog, panels, tall, floor }) {
    Object.assign(this, { screen, loose, sound, sheet, dog, panels, tall, floor });
    this.files = [...document.querySelectorAll('.file')].map((el) => ({
      el,
      title: el.querySelector('a').textContent.trim(),
      win: panels.stops.flatMap((s) => s.wins).find((w) => w.el === el),
    }));
    const kind = tall ? 'tall' : 'wide';
    this.most = LETTERS[kind];
    this.big = SIZE[kind];
    this.round = this.big * ROUND;
    this.r = rng(77);
    this.icons = Object.keys(ICONS);
    this.tails();
  }
  // every file has a second line: the end of another file's title. It goes when you point at the file, and then only the real one is left
  tails() {
    const cut = (title) => {
      const words = title.split(/\s+/);
      return words.slice(Math.ceil(words.length / 2)).join(' ');
    };
    if (this.files.length < 2) return;
    this.files.forEach((f, i) => {
      f.tail = document.createElement('p');
      f.tail.className = 'tail painted';
      f.tail.setAttribute('aria-hidden', 'true');
      f.next = i + 1 + Math.floor(this.r() * (this.files.length - 1));
      f.t = -i * 0.7;
      f.el.append(f.tail);
      f.say = () => cut(this.files[f.next % this.files.length].title);
      f.tail.textContent = f.say();
    });
  }
  type(dt) {
    for (const [i, f] of this.files.entries()) {
      if (!f.tail) continue;
      const own = f.el.matches(':hover, :focus-within');
      f.t = own ? Math.min(f.t, TYPING * 14) - dt * 4 : f.t + dt;
      const text = f.say();
      const shown = Math.floor(f.t / TYPING);
      const hold = text.length + 60;
      const n = own ? shown : shown < hold ? shown : hold + text.length - shown;
      if (shown > hold + text.length) {
        f.next++;
        if (f.next % this.files.length === i) f.next++;
        f.t = -0.4;
      }
      const now = text.slice(0, Math.max(0, n));
      if (now !== f.was) f.tail.textContent = f.was = now;
    }
  }

  enter() {
    this.bits = [];
    this.t = 0;
    this.next = 0;
    this.home = this.floor();
    this.worm = { x: -60, y: this.screen.h * 0.5, a: 0, trail: [], fed: 0, gulp: [] };
    this.dog.put(this.screen.w * (this.tall ? 0.8 : 0.52), this.home, -1);
  }
  leave() {
    this.bits = [];
    this.dog.hide();
  }
  settle(world) {
    this.enter();
    for (const f of this.files) if (f.tail) f.tail.textContent = '';
    if (world.tidy) return this.dog.hide();
    for (let i = 0; i < 240; i++) this.simulate(0.033, { x: -999, y: -999 });
    this.dog.want = { down: 1, glad: 1 };
  }
  drop() {
    // one file at a time falls to pieces, for a while
    const f = this.files[(Math.floor(this.t / 2.2) * 2) % this.files.length];
    const box = f?.win?.now;
    const chars = f ? [...f.title].filter((c) => /[a-z0-9]/i.test(c)) : [];
    if (!box || !chars.length) return;
    const x = box[0] + 14 + this.r() * (box[2] - 28);
    const y = box[1] + box[3] * 0.62;
    const char = chars[Math.floor(this.r() * chars.length)];
    this.bits.push({
      x,
      y,
      vx: (this.r() - 0.5) * 60,
      vy: 0,
      a: 0,
      spin: (this.r() - 0.5) * 5,
      char,
      hue: this.r(),
      file: f,
      age: 0,
      lies: LIE * (0.6 + this.r()),
    });
  }

  /* ---- the heap: discs that push each other apart ---- */
  simulate(dt, hand) {
    this.t += dt;
    this.next -= dt;
    if (this.next < 0 && this.bits.length < this.most) {
      this.next = DROP;
      this.drop();
    }
    const { bits, screen, round: R } = this;
    const floor = this.home - R;
    for (const b of bits) {
      b.age += dt;
      if (b.climbs) {
        // home it goes, straight up the glass on short legs
        const box = b.file.win?.now;
        if (!box) continue;
        const dx = box[0] + box[2] / 2 - b.x;
        b.y -= 95 * dt;
        b.x += clamp(dx, -40, 40) * dt + Math.sin(b.age * 14) * 0.7;
        b.a = Math.sin(b.age * 14) * 0.2;
        b.gone = b.y < box[1] + box[3] * 0.7;
        continue;
      }
      b.vy += FALL * dt;
      b.px = b.x;
      b.py = b.y;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      const dx = b.x - hand.x;
      const dy = b.y - hand.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < 46) {
        b.x += (dx / d) * (46 - d);
        b.y += (dy / d) * (46 - d);
        b.age = Math.min(b.age, 2);
      }
      if (b.age > b.lies && Math.abs(b.vy) < 60) b.climbs = true;
    }
    for (let pass = 0; pass < 4; pass++) {
      for (let i = 0; i < bits.length; i++) {
        const a = bits[i];
        if (a.climbs) continue;
        for (let j = i + 1; j < bits.length; j++) {
          const b = bits[j];
          if (b.climbs) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const q = dx * dx + dy * dy;
          if (q >= R * R * 4 || !q) continue;
          const d = Math.sqrt(q);
          const push = (R * 2 - d) / d / 2;
          a.touched = b.touched = true;
          a.x -= dx * push;
          a.y -= dy * push;
          b.x += dx * push;
          b.y += dy * push;
        }
        a.x = clamp(a.x, R, screen.w - R);
        if (a.y > floor) {
          a.y = floor;
          a.touched = true;
        }
      }
    }
    for (const b of bits) {
      if (b.climbs) continue;
      if (b.touched) b.x = mix(b.x, b.px, GRIP);
      b.touched = false;
      const vx = (b.x - b.px) / dt;
      const vy = (b.y - b.py) / dt;
      b.spin = mix(b.spin, vx / R, 0.3);
      b.a += clamp(b.spin, -9, 9) * dt * (Math.hypot(vx, vy) > 14 ? 1 : 0);
      b.vx = clamp(vx * 0.985, -900, 900);
      b.vy = clamp(vy, -900, 900);
    }
    this.bits = bits.filter((b) => !b.gone);
    this.crawl(dt);
  }

  /* ---- the caterpillar: its body is simply where its head has been ---- */
  crawl(dt) {
    const w = this.worm;
    let goal = null;
    let best = 1e9;
    w.rest = Math.max(0, (w.rest ?? 0) - dt);
    for (const b of w.rest ? [] : this.bits) {
      if (b.climbs || b.age < 1.2) continue;
      const d = Math.hypot(b.x - w.x, b.y - w.y);
      if (d < best) [best, goal] = [d, b];
    }
    const to =
      goal && this.t > 1.5
        ? Math.atan2(goal.y - w.y, goal.x - w.x)
        : Math.atan2(
            this.screen.h * (this.tall ? 0.86 : 0.6) - w.y,
            this.screen.w * (0.5 + 0.42 * Math.sin(this.t * 0.6)) - w.x,
          );
    const turn = Math.atan2(Math.sin(to - w.a), Math.cos(to - w.a));
    w.a += clamp(turn, -2.6 * dt, 2.6 * dt) + Math.sin(this.t * 5) * 1.5 * dt;
    w.x += Math.cos(w.a) * PACE * dt;
    w.y = Math.min(this.home - 10, w.y + Math.sin(w.a) * PACE * dt);
    const last = w.trail[0];
    if (!last || Math.hypot(last[0] - w.x, last[1] - w.y) > 3) w.trail.unshift([w.x, w.y]);
    w.trail.length = Math.min(w.trail.length, Math.ceil((BODY * LINK) / 3) + 4);
    if (goal && best < 20) {
      this.bits.splice(this.bits.indexOf(goal), 1);
      w.gulp.push(0);
      if (++w.fed % 3 === 0) w.rest = 3.5; // three, and then a walk
      this.sound('gulp', w.x);
    }
    w.gulp = w.gulp.map((g) => g + dt * 26).filter((g) => g < BODY);
  }
  tick(dt, { hand, still, tidy }) {
    if (still || tidy) return;
    this.type(dt);
    this.simulate(Math.min(dt, 0.033), hand.over ? hand : { x: -999, y: -999 });
    this.dig(dt);
  }
  // the dog finds something in the heap now and then, and throws it over his shoulder
  dig(dt) {
    const { dog } = this;
    dog.y = this.home;
    this.dug = (this.dug ?? 0) + dt;
    const near = this.bits.filter(
      (b) => !b.climbs && Math.abs(b.x - dog.grip[0]) < 34 && b.y > this.home - 60,
    );
    if (near.length && !dog.busy) {
      dog.want = { down: 0.8 + 0.2 * Math.sin(this.t * 18), glad: 1 };
      if (this.dug > 0.42) {
        this.dug = 0;
        const b = near[0];
        b.vx = -dog.face * (240 + this.r() * 260);
        b.vy = -420 - this.r() * 260;
        b.y -= 6;
        this.sound('dig', b.x);
      }
    } else if (!dog.busy && this.bits.length > 6) {
      const b = this.bits.filter((q) => !q.climbs)[Math.floor(this.r() * 6)];
      if (b) dog.then({ to: [clamp(b.x + 30, 40, this.screen.w - 40), this.home], pace: 190, pose: {} });
    }
  }
  draw() {
    const { sheet, worm, screen } = this;
    for (const b of this.bits) {
      const name = sheet.letter(b.char, this.big, '#fff6e2', '#6b5a86');
      const tint = ink(b.hue);
      sheet.put(name, b.x, b.y, { turn: b.a, tint: tint.map((v) => 0.45 + v * 0.6), shine: 0.3 });
      if (b.climbs)
        for (const s of [-1, 1])
          screen.window(b.x + s * 7 - 1, b.y + 9 + Math.sin(b.age * 14 + s) * 2, 2, 6, tint, {
            bar: -1,
            shade: 0,
            dye: 1,
          });
    }
    for (let i = BODY - 1; i >= 0; i--) {
      const p = worm.trail[Math.round((i * LINK) / 3)];
      if (!p) continue;
      const bulge = worm.gulp.reduce((m, g) => Math.max(m, 1 - Math.abs(g - i) / 2.2), 0);
      const s = (i ? mix(28, 14, i / BODY) : 34) * (this.tall ? 0.85 : 1) * (1 + bulge * 0.4);
      sheet.put(
        i ? this.icons[i % this.icons.length] : 'folder',
        p[0],
        p[1] + Math.sin(i * 0.8 - this.t * 9) * 2.2,
        { w: s, h: s, turn: Math.sin(i * 0.8 - this.t * 9 + 1.5) * 0.14 },
      );
    }
    const eye = worm.trail[0];
    if (eye)
      sheet.put(
        'eyes',
        eye[0] + Math.cos(worm.a) * 4,
        eye[1] + 2 + Math.sin(-this.t * 9) * 2.2 + Math.sin(worm.a) * 3,
      );
  }
}
