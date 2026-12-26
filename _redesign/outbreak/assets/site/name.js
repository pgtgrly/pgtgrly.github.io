/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first stop: ten windows drop in one by one, and each of them writes a letter of the name with its own trail.
// They never quite leave it alone: every now and then one goes back and writes its letter again in another colour.
import { rng } from './kit/shape.js';
import { block } from './sheet.js';
import { nameStrokes, Scribe } from './pen.js';
import { ink } from './hues.js';

const EVERY = 0.13; // seconds between one window landing and the next
const FALL = 0.42; // seconds in the air
const REST = 0.22; // seconds it lies there before it starts
const PACE = 1.25; // seconds to write a letter
const AGAIN = 3.6; // seconds between two letters being written again
const TAG = 'Drag this'; // on a small tag beside one of the windows, until somebody has
const FORGET = 13; // seconds after which the visitor's own trails are cleared away

const letters = (screen, strokes) => {
  const by = new Map();
  for (const s of strokes) {
    const key = `${s.line} ${s.letter}`;
    if (!by.has(key)) by.set(key, []);
    by.get(key).push(s);
  }
  return [...by.values()].map((own, n) => ({
    scribe: new Scribe(screen, own, { say: n * 2 }),
    long: own.reduce((sum, s) => sum + s.path.length, 0),
    state: 'away',
    t: 0,
    n,
  }));
};

export class NameStop {
  constructor({ screen, loose, sound, sheet, lines, tall, above, below, redo }) {
    Object.assign(this, { screen, loose, sound, sheet, redo });
    this.told = false;
    sheet.add('tag', 96, 26, (x, w, h) => {
      block(x, 0, 0, w, h, '#d9d4c8', { line: '#1d1430' });
      x.fillStyle = '#1d1430';
      x.font = '700 16px Sickbay';
      x.textAlign = 'center';
      x.fillText(TAG, w / 2, 19);
    });
    const room = tall ? { top: above, bottom: below, side: 0.04 } : {};
    this.letters = letters(screen, nameStrokes(lines, screen.w, screen.h, room));
    this.r = rng(9);
    this.hue = 0;
    this.wait = AGAIN;
    this.mess = 0;
  }
  // from nothing: the windows arrive with some weight
  begin() {
    for (const l of this.letters) {
      this.loose.remove(l.tip);
      Object.assign(l, { state: 'waiting', t: -l.n * EVERY, tip: null });
      l.scribe.again(this.hue);
    }
    this.mess = 0;
  }
  // written, and lying still
  settle() {
    for (const l of this.letters) {
      l.scribe.again(this.hue);
      l.scribe.write(1e6);
      this.rest(l);
    }
  }
  rest(l) {
    const p = l.scribe.tip();
    this.loose.remove(l.tip);
    l.state = 'resting';
    l.t = 0;
    l.tip = this.loose.add(p.x, p.y, p.w, p.h, p.hue, {
      say: l.scribe.say + l.scribe.strokes.length - 1,
      letter: l,
    });
  }
  leave() {
    for (const l of this.letters) {
      this.loose.remove(l.tip);
      Object.assign(l, { state: 'away', tip: null });
    }
  }
  tick(dt, { hand, still }) {
    for (const l of this.letters) {
      l.t += dt;
      if (l.state === 'waiting' && l.t >= FALL) {
        l.state = 'landed';
        l.t = 0;
        this.sound('land', l.scribe.tip(0, 0).x, 0.6 + 0.4 * this.r());
      } else if (l.state === 'landed' && l.t > REST) {
        l.state = 'writing';
        this.sound('write', l.scribe.tip().x);
      } else if (l.state === 'writing') {
        l.scribe.write((l.long / PACE) * dt);
        if (l.scribe.done) this.rest(l);
      }
    }
    if (still) return;
    if (hand.held) {
      this.told = true;
      this.mess = Math.max(this.mess, 0.01);
      this.quiet = 0;
    }
    this.quiet = (this.quiet ?? 0) + dt;
    if (this.mess && this.quiet > FORGET) {
      this.mess = 0;
      this.redo();
      return;
    }
    this.wait -= dt;
    if (this.wait < 0 && !this.mess) {
      this.wait = AGAIN;
      const free = this.letters.filter((l) => l.state === 'resting' && !l.tip.held && !l.tip.carried);
      const l = free[Math.floor(this.r() * free.length)];
      if (!l) return;
      this.loose.remove(l.tip);
      l.tip = null;
      l.scribe.again(l.scribe.hue + 0.18 + this.r() * 0.2);
      l.state = 'writing';
    }
  }
  // somebody who takes hold of the tag means the window
  press(x, y) {
    const [a, b] = this.tag ?? [-999, 0];
    if (Math.abs(x - a) > 50 || Math.abs(y - b) > 18) return null;
    return this.loose.grab(this.letters.at(-1).tip, x, y);
  }
  over() {
    this.tag = null;
    const l = this.letters.at(-1);
    if (this.told || l?.state !== 'resting' || l.t < 1 || !this.sheet) return;
    const { x, y, h } = l.tip;
    this.tag = [Math.min(x, this.screen.w - 54), y + h * 0.5 + 16];
    this.sheet.put('tag', ...this.tag, { shine: 0.1 });
  }
  draw() {
    for (const l of this.letters) {
      if (l.state === 'away' || l.state === 'resting') continue;
      const p = l.scribe.tip();
      let drop = 0;
      if (l.state === 'waiting') {
        if (l.t < 0) continue;
        drop = 1 - (l.t / FALL) ** 2; // it falls from above the glass
      } else if (l.state === 'landed') drop = -0.02 * Math.sin(Math.min(1, l.t / 0.14) * Math.PI); // and gives a little
      const y = p.y - drop * (p.y + p.h);
      this.screen.window(p.x - p.w / 2, y - p.h / 2, p.w, p.h, ink(p.hue), {
        say: l.scribe.say + Math.min(l.scribe.i, l.scribe.strokes.length - 1),
        shade: 0.5,
      });
    }
  }
}
