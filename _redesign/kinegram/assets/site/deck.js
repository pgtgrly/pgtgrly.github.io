/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The controls: a slider for the speed, a switch for the strobe, and a small sign that says how it is going.
import { $ } from './page.js';

const MARKS = [-1, 0, 1, 2, 3], // the slider likes to stop at these
  NEAR = 0.09;

const words = (v) => {
  if (Math.abs(v) < 0.06) return 'Stopped';
  if (v < 0) return Math.abs(v + 1) < 0.05 ? 'Backwards' : 'Turning back';
  if (Math.abs(v - 1) < 0.05) return 'Just right';
  if (Math.abs(v - 2) < 0.05) return 'Double speed';
  return v < 1 ? 'Too slow' : 'Too fast';
};

export class Deck {
  constructor({ changed }) {
    this.sign = $('[data-say]');
    this.knob = $('[data-speed]');
    this.lamp = $('[data-strobe]');
    this.speed = 1;
    this.strobe = true;
    this.knob?.addEventListener('input', () => {
      const v = +this.knob.value / 100;
      this.speed = MARKS.find((n) => Math.abs(v - n) < NEAR) ?? v;
      changed('speed');
    });
    this.lamp?.addEventListener('click', () => {
      this.strobe = !this.strobe;
      this.lamp.setAttribute('aria-pressed', this.strobe);
      this.lamp.textContent = this.strobe ? 'Strobe on' : 'Strobe off';
      changed('strobe');
    });
  }
  stop() {
    this.speed = 0;
    if (this.knob) this.knob.value = 0;
  }
  // disc: the one in front. held: whether somebody has a hand on it
  say(disc, held) {
    const now = held
      ? 'In your hand'
      : disc.hold != null
        ? 'Stopped'
        : this.strobe
          ? words(disc.v)
          : 'Lamp on';
    if (now === this.said || !this.sign) return;
    this.sign.textContent = this.said = now;
  }
}
