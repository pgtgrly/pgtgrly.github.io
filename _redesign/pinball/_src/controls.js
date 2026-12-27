/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The visitor's hands: keys and taps for the flippers, a pointer that the two follow, and things that can be pressed.
import { apps } from './apps.js';
import { find, wood } from './things.js';

const CONTROL = 'a, button, input, select, textarea, summary, .card';
const LEFT = ['ArrowLeft', 'KeyZ', 'ShiftLeft', 'ControlLeft'];
const RIGHT = ['ArrowRight', 'KeyM', 'Slash', 'ShiftRight', 'ControlRight'];
const BOTH = ['Space', 'Enter', 'ArrowDown']; // for somebody who has one button
const PUSH = ['ArrowUp', 'KeyN'];

export class Controls {
  constructor(o) {
    Object.assign(this, o);
    this.view = null;
    this.hands = new Map(); // which finger holds which flipper
    this.pointer = null;
    this.from = 0;
    this.button = document.querySelector('[data-play]');
    this.button?.addEventListener('click', () => (this.game.playing ? this.leave() : this.enter()));
    document.querySelector('[data-featured]')?.addEventListener('click', () => {
      this.machine.hit();
      this.redraw();
    });
    addEventListener('keydown', (e) => this.key(e, true));
    addEventListener('keyup', (e) => this.key(e, false));
    addEventListener('pointerdown', (e) => this.down(e));
    addEventListener('pointermove', (e) => this.move(e), { passive: true });
    for (const name of ['pointerup', 'pointercancel']) addEventListener(name, (e) => this.up(e));
    addEventListener('blur', () => this.drop());
    addEventListener(
      'scroll',
      () => this.game.playing && Math.abs(scrollY - this.from) > 90 && this.leave(),
      {
        passive: true,
      },
    );
  }
  get game() {
    return this.machine.game;
  }
  enter() {
    if (this.game.playing) return;
    this.from = scrollY;
    this.root.classList.add('playing');
    this.button.textContent = this.button.dataset.stop;
    this.game.start();
    this.wake();
  }
  leave() {
    if (!this.game.playing) return;
    this.root.classList.remove('playing');
    this.button.textContent = this.button.dataset.start;
    this.game.stop();
    this.game.bank();
    this.drop();
    this.machine.show.named.fill(true);
    this.wake();
  }
  drop() {
    this.hands.clear();
    this.game.keys = [false, false];
  }
  key(e, down) {
    if (e.altKey || e.metaKey || (e.ctrlKey && !e.code.startsWith('Control'))) return;
    const { code } = e;
    if (!this.game.playing) {
      // only the two arrow keys start the game, and only when nothing else wants them
      if (!down || !code.startsWith('Arrow') || e.target.closest?.('input, textarea, select, [data-apps]'))
        return;
      if (code !== 'ArrowLeft' && code !== 'ArrowRight') return;
      this.enter();
    }
    if (code === 'Escape' && down) return this.leave();
    // Tab, and Enter on a link or a button, work as everywhere
    if (e.target.closest?.('a, button') && (code === 'Space' || code === 'Enter')) return;
    const sides = LEFT.includes(code)
      ? [0]
      : RIGHT.includes(code)
        ? [1]
        : BOTH.includes(code)
          ? [0, 1]
          : null;
    if (PUSH.includes(code)) {
      e.preventDefault();
      if (down && !e.repeat) this.push(Math.random() < 0.5 ? -1 : 1);
    } else if (sides) {
      e.preventDefault();
      if (!e.repeat) sides.forEach((i) => this.game.raise(i, down));
    }
  }
  push(way) {
    this.machine.pair.shaken.by += way * 3;
    this.play('thud', { gain: 0.35 });
    this.game.nudge(way);
  }
  look(view) {
    this.view = view;
    if (!this.pointer) return;
    // the camera moves under a pointer that stands still
    const p = wood(view, ...this.pointer, 1);
    if (p) this.machine.pair.look = p;
  }
  at(e) {
    return [e.clientX / innerWidth, e.clientY / innerHeight];
  }
  thing(e) {
    return this.view && !e.target.closest?.(CONTROL) ? find(this.view, ...this.at(e)) : null;
  }
  move(e) {
    if (!this.view) return;
    if (e.pointerType === 'mouse') this.pointer = this.at(e);
    if (Math.abs(this.ride.stay(1) - 0.5) < 0.62) {
      const p = wood(this.view, ...this.at(e));
      if (p && !e.target.closest?.(CONTROL)) this.machine.search.lead(p[0], p[2]);
    }
    if (e.pointerType === 'mouse' && !this.game.playing)
      this.root.classList.toggle('hot', Boolean(this.thing(e)));
  }
  down(e) {
    if (e.button > 0 || e.target.closest?.(CONTROL)) return;
    if (this.game.playing) {
      const side = e.clientX < innerWidth / 2 ? 0 : 1;
      this.hands.set(e.pointerId, side);
      this.game.raise(side, true);
      return;
    }
    if (this.view && Math.abs(this.ride.stay(1) - 0.5) < 0.62) {
      const p = wood(this.view, ...this.at(e));
      if (p) this.machine.search.lead(p[0], p[2]);
    }
    this.pressed = [this.thing(e), e.clientX, e.clientY];
  }
  up(e) {
    const side = this.hands.get(e.pointerId);
    if (side !== undefined) {
      this.hands.delete(e.pointerId);
      if (![...this.hands.values()].includes(side)) this.game.raise(side, false);
      return;
    }
    if (!this.pressed || e.type === 'pointercancel') return;
    const [thing, x, y] = this.pressed;
    this.pressed = null;
    if (thing && Math.hypot(e.clientX - x, e.clientY - y) < 12) this.press(thing);
  }
  press({ what, i }) {
    const { machine, play } = this;
    const { show, pair } = machine;
    if (what === 'bomb') machine.hit();
    else if (what === 'lantern') apps.next();
    else if (what === 'pair') {
      pair.poke(i);
      play(['beep', 'bark', 'peep'][i]);
    } else if (what === 'bumper') {
      show.pop(i);
      machine.rings[i] = 1;
      play('pop');
    } else if (what === 'bat') this.enter();
    else if (what === 'ramp') {
      const k = machine.talks.findIndex((t) => t.ramp === i);
      if (k >= 0) machine.chosen = k;
      play('ramp');
    } else if (what === 'target') play('fall');
    else if (what === 'drums') {
      machine.drum = machine.drum.map((_, k) => (k * 5 + 3) % 26);
      play('spin');
    } else play('click');
    this.redraw();
  }
}
