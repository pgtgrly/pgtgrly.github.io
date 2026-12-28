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
    this.hand = { x: 0, y: 0, over: false, left: 0 }; // A glance towards the last tap.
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
        li.addEventListener('focusin', () => this.#say('point', i, name));
        li.addEventListener('focusout', () => this.#say('point', -1, name));
      });
    document.addEventListener('focusin', (e) => {
      if (!html.classList.contains('ready') || !e.target.matches(':focus-visible')) return;
      const stop = e.target.closest('.stop');
      if (stop && this.stops[this.i] !== stop) stop.scrollIntoView({ behavior: 'instant' });
    });
    addEventListener('click', (e) => {
      if (e.target.closest(FREE) || !window.getSelection()?.isCollapsed) return;
      const { clientX: x, clientY: y } = e;
      Object.assign(this.hand, { x, y, over: true, left: 1.2 });
      this.#say('touch', x, y);
      this.place?.stage?.redraw();
    });
    apps.onFrame((change) => this.#say('other', change));
  }
  // a stop that knows the word answers it
  #say(what, ...more) {
    return this.place?.[what]?.(...more);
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
    this.hand.left -= dt;
    this.hand.over = this.hand.left > 0;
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
    const k = calm ? 1 : clamp((0.46 - (last ? Math.max(0, -v) : Math.abs(v))) / 0.06);
    if (i === this.shown && Math.abs(k - this.k) < 0.004) return;
    [this.k, this.shown] = [k, i];
    this.words.forEach((w, n) => {
      const on = n === i ? k : 0;
      w.style.setProperty('--in', on.toFixed(3));
      w.style.pointerEvents = on > 0.95 ? '' : 'none';
      w.classList.toggle('shown', on > 0);
    });
  }
}
