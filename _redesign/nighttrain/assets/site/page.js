/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words on the page and what a hand does to them: when they are there, which button does what, and everything that can be heard.
import { Sound } from './sound/sound.js';
import { apps } from './apps.js';
import { clamp } from './kit/shape.js';
import { plan, wheels } from './tune.js';

const html = document.documentElement;
const FREE = 'a, button, input, textarea, select, label';

export class Page {
  constructor() {
    this.ears = new Sound(plan);
    this.stops = [...document.querySelectorAll('.stop')];
    this.words = this.stops.map((s) => s.querySelector('.words'));
    this.button = document.querySelector('.lamp');
    this.lit = !new URLSearchParams(location.search).has('dark');
    this.hand = { x: 0, y: 0, down: false, moved: 0, over: false }; // where the pointer is, in pixels
    this.button?.addEventListener('click', () => {
      this.lamp(!this.lit);
      this.place?.stage?.redraw();
    });
    this.#label();
    document.querySelector('.wick')?.addEventListener('click', () => this.#say('lift'));
    for (const [list, name] of [
      ['#talks li', 'board'],
      ['#writing li', 'house'],
    ])
      document.querySelectorAll(list).forEach((li, i) => {
        for (const e of ['pointerenter', 'focusin'])
          li.addEventListener(e, () => this.#say('point', i, name));
        for (const e of ['pointerleave', 'focusout'])
          li.addEventListener(e, () => this.#say('point', -1, name));
      });
    this.#pointer();
    apps.on((change) => this.#say('other', change));
  }
  // a stop that knows the word answers it
  #say(what, ...more) {
    return this.place?.[what]?.(...more);
  }
  #pointer() {
    const { hand } = this;
    const move = (x, y) => {
      const from = [hand.x, hand.y];
      [hand.x, hand.y, hand.over, hand.moved] = [x, y, true, this.time ?? 0];
      if (hand.down) this.#say('wipe', from, [x, y]);
      this.#say('hover', x, y);
    };
    addEventListener('pointerdown', (e) => {
      if (e.target.closest(FREE)) return;
      [hand.x, hand.y, hand.down, hand.over] = [e.clientX, e.clientY, true, true];
      hand.from = [e.clientX, e.clientY];
    });
    addEventListener('pointermove', (e) => e.pointerType !== 'touch' && move(e.clientX, e.clientY), {
      passive: true,
    });
    addEventListener('touchmove', (e) => move(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    const up = (e) => {
      if (
        hand.down &&
        hand.from &&
        Math.hypot(hand.x - hand.from[0], hand.y - hand.from[1]) < 8 &&
        !e.target.closest?.(FREE)
      )
        this.#say('touch', hand.x, hand.y);
      hand.down = false;
    };
    addEventListener('pointerup', up);
    addEventListener('pointercancel', () => (hand.down = false));
    addEventListener('touchend', () => (hand.down = false), { passive: true });
    html.addEventListener('pointerleave', () => {
      hand.over = false;
      this.#say('hover', -1, -1);
    });
  }

  /* ---- the reading lamp ---- */
  lamp(on) {
    this.lit = on;
    this.sound('click');
    this.#label();
    this.#say('lamp', on);
  }
  #label() {
    if (this.button) this.button.textContent = this.lit ? 'Turn the lamp off' : 'Turn the lamp on';
    html.classList.toggle('unlit', !this.lit);
  }

  sound(name, o) {
    this.ears.play(name, o);
  }
  /* a stop has just been built */
  meet() {}
  enter(i, place) {
    this.place = place;
    this.i = i;
    place.lamp?.(this.lit);
    html.dataset.at = this.stops[i].dataset.stop;
    this.button?.toggleAttribute('hidden', !place.lamp);
    this.ears.mood(i);
  }
  step({ v, i, dt, speed, dark, calm }) {
    this.time = (this.time ?? 0) + dt;
    this.#show(v, i, calm);
    // the rails are the beat of the tune, so it has to know how fast they go by
    wheels.speed = speed;
    if (!this.ears.on || calm) return;
    if (dark > 0.5 && !this.inside) this.sound('tunnel');
    this.inside = dark > 0.5;
  }
  /* the words come and go between the tunnels */
  #show(v, i, calm) {
    const last = i === this.words.length - 1;
    const k = calm ? 1 : clamp((0.36 - (last ? Math.max(0, -v) : Math.abs(v))) / 0.09);
    if (i === this.shown && Math.abs(k - this.k) < 0.004) return;
    [this.k, this.shown] = [k, i];
    this.words.forEach((w, n) => {
      const on = n === i ? k : 0;
      w.style.setProperty('--in', on.toFixed(3));
      w.style.pointerEvents = on > 0.3 ? '' : 'none';
    });
  }
}
