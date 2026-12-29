/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words on the page: when they are there, what they start, and everything that can be heard.
import { Sound } from './sound/sound.js';
import { findWord } from './walk.js';
import { ROOMS } from './rooms.js';
import { plan } from './tune.js';

const STRIDE = 0.075; // how much of a room one step covers
const html = document.documentElement;

export class Page {
  constructor({ story }) {
    this.story = story;
    this.ears = new Sound(plan);
    this.moved = false; // has the visitor touched the light yet?
    this.scribe = null; // which scribe has been greeted
    this.stops = [...document.querySelectorAll('.stop')];
    this.words = this.stops.map((s) => s.querySelector('.words'));
    this.walked = 0;
    this.quiet = 0; // seconds since the last step
    this.next = 9; // when the next far drop falls
    html.classList.toggle('caught', story.caught);
    addEventListener('click', (e) => {
      if (!e.target.closest('a,button')) this.moved = true;
    });
    addEventListener('focusin', (e) => {
      const i = this.stops.indexOf(e.target.closest?.('.stop'));
      if (i < 0 || !e.target.matches(':focus-visible')) return;
      if (!html.classList.contains('lit')) return;
      const { top, bottom } = e.target.getBoundingClientRect();
      if (i !== this.i || this.k < 0.9 || top < 0 || bottom > innerHeight) findWord(i, e.target);
    });
    this.wick = document.querySelector('.wick');
    this.wick?.addEventListener('click', () => this.room?.light?.());
    document.querySelectorAll('#talks li').forEach((li, i) => {
      li.addEventListener('click', () => {
        this.scribe = i;
        clearTimeout(this.greeting);
        this.greeting = setTimeout(() => (this.scribe = null), 2400);
      });
    });
  }
  enter(i, room) {
    this.scribe = null;
    this.room = room;
    this.i = i;
    this.ears.mood(i);
  }
  box() {
    return this.words[this.i]
      ?.querySelector(':scope > h2:not(.vh), :scope > .big, :scope > .aside')
      ?.getBoundingClientRect();
  }
  sound(name, o) {
    this.ears.play(name, o);
  }
  burst() {
    html.classList.add('burst');
  }
  step({ u, v, i, dt, calm, swing }) {
    this.#words(v, i);
    if (!this.ears.on || calm) return;
    // your boots
    const before = this.walked;
    this.walked += Math.min(0.2, Math.abs(u - (this.u ?? u)));
    this.u = u;
    this.quiet += dt;
    if (Math.floor(before / STRIDE) !== Math.floor(this.walked / STRIDE) && this.quiet > 0.3) {
      this.quiet = 0;
      this.count = (this.count ?? 0) + 1;
      this.sound('step', { pan: this.count % 2 ? 0.12 : -0.12, pitch: 0.9 + Math.random() * 0.2 });
    }
    // when you stop, somebody else needs one step more
    if (this.quiet > 0.85 && this.quiet - dt <= 0.85 && i > 0 && i < 6 && this.count % 3 === 0)
      this.sound('bare', { pan: -0.7 });
    if (swing > 3) this.sound('swing', { gap: 0.5, gain: Math.min(1, swing / 7) });
    if (Math.random() < dt * 0.5 && i < 6) this.sound('spit');
    if ((this.next -= dt) < 0) {
      this.next = 8 + Math.random() * 11;
      if (i < 6) this.sound('drip', { pan: Math.random() * 1.6 - 0.8, pitch: 0.8 + Math.random() * 0.5 });
    }
  }
  /* the words come and go with the light */
  #words(v, i) {
    const last = i === ROOMS.length - 1;
    html.classList.toggle('day', last && v > -0.055);
    const k = Math.min(1, Math.max(0, last ? (v + 0.05) / 0.05 : (0.4 - Math.abs(v)) / 0.11));
    if (i === this.shown && Math.abs(k - this.k) < 0.004) return;
    [this.k, this.shown] = [k, i];
    this.words.forEach((w, n) => {
      const on = n === i ? k : 0;
      w.style.setProperty('--in', on.toFixed(3));
      w.classList.toggle('away', on < 0.15);
    });
  }
}
