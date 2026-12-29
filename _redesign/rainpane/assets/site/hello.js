/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last stop: morning. The window that the glass was in all along, which opens, and the sparrows on its sill.
import { mix, rng, smooth } from './kit/shape.js';
import { now, tall, still, calm, $, HELLO } from './page.js';
import { SHAPE } from './crew.js';
import { doodle } from './doodles.js';
import { Sill } from './sill.js';

const SUN = [0.016, 0.095]; // where it stands in the street: across, up

export class Hello {
  constructor(w) {
    this.w = w;
    this.sill = new Sill(w.gx, rng(77), w.say);
    this.button = $('[data-window]');
    this.crumbs = $('[data-crumbs]');
    this.near = 0;
    this.sill.say = (open) => {
      this.button.textContent = open ? 'Close the window' : 'Open the window';
      this.crumbs.style.visibility = open ? 'visible' : 'hidden';
    };
    this.button.addEventListener('click', () => this.swing(), { signal: w.signal });
    this.crumbs.addEventListener(
      'click',
      () => {
        if (!this.sill.panes) return;
        this.sill.touched = 1;
        this.sill.feed();
        if (still) w.run(1);
      },
      { signal: w.signal },
    );
    w.gx.guests.push((to, map, how) => how !== 'wide' && this.sill.draw(to, how === 'soft'));
  }
  #layout() {
    this.sill.layout(now.W, now.H, tall(), $('#hello .note').getBoundingClientRect());
  }
  // a ring around the sun, and somebody in the open window who has finished work
  open() {
    this.#layout();
    this.settled = false;
    const [x0, y0, x1, y1] = this.sill.panes[1],
      high = (y1 - y0) * (tall() ? 0.42 : 0.37), // half of theirs
      at = [mix(x0, x1, tall() ? 0.5 : 0.64), y1 - high];
    this.at = [...at, high * SHAPE];
    this.w.crew.layout(...this.at, true);
    const V = this.w.gx.view,
      s = now.H * (tall() ? 0.3 : 0.32),
      x = (((SUN[0] - V[0]) / V[2]) * 0.5 + 0.5) * now.W,
      y = (0.5 - ((SUN[1] - V[1]) / V[3]) * 0.5) * now.H;
    return doodle('sun', x - s / 2, y - s / 2, s, Math.max(9, s * 0.042));
  }
  swing() {
    const { sill } = this;
    sill.touched = 1;
    sill.say(sill.open());
    if (!still) return;
    sill.settle(sill.want);
    this.w.run(1);
  }
  step(dt, { hand, written }) {
    const { sill } = this,
      here = written.stop === HELLO;
    this.near = this.at ? smooth(4.2, 4.6, now.u) : 0;
    if (here) this.w.crew.step(dt, { finger: hand, still: calm() });
    if (now.u < 4 && !sill.panes) return;
    if (!sill.panes) this.#layout();
    sill.step(dt, { on: smooth(4.4, 4.92, now.u), dry: here && written.done, hand });
    if (!here || !calm() || this.settled) return;
    this.settled = true;
    sill.settle(1);
    sill.say(1);
  }
  get uniforms() {
    if (this.sill.on > 0) this.w.gx.frame();
    return this.sill.uniforms;
  }
  // wood and open air are not glass. On the sash that slides, a finger moves along with it: null, or how far it is up
  slid(x, y) {
    const what = this.sill.hit(x, y);
    return typeof what === 'number' ? what : null;
  }
  press(x, y) {
    const what = this.sill.hit(x, y);
    if (what === 'rail') this.swing();
    else if (what === 'air') {
      if (!this.sill.near(x, y)) this.#greeted(x, y);
      if (still) this.w.run(1);
    } else return what === 'bar';
    return true;
  }
  #greeted(x, y) {
    const [cx, cy, half] = this.at || [9, 9, 0];
    if (Math.hypot(x - cx, (y - cy) * SHAPE) > half) return false;
    this.w.crew.knock(x, y);
    this.w.say('bark', { gain: 0.8, wait: 0.1 });
    this.w.say('hello', { gain: 0.6, wait: 0.5 });
    return true;
  }
}
