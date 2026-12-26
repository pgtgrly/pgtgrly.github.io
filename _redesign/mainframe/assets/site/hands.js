/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a visitor's hands do to the city: any key lights towers in time with the typing, and a touch on the street paints the city in two other colours, from there outwards.
import { rng } from './kit/shape.js';
import { HUES } from './air.js';
import { spot, street } from './pin.js';

const PAINT = 190; // how fast new paint runs, metres a second
const DONE = 1500;
// other pairs for the two main colours of the city, in the order in which they are offered
const PAIRS = [
  [
    [1, 0.09, 0.3],
    [0.05, 0.62, 1],
  ],
  [
    [0.42, 1, 0.1],
    [1, 0.33, 0.055],
  ],
  [
    [1, 0.56, 0.17],
    [0.12, 0.25, 1],
  ],
  [
    [0.05, 0.9, 0.62],
    [1, 0.16, 0.5],
  ],
  null, // and back to how it was
];

export class Hands {
  constructor({ play, towers, same, view, busy, touch }) {
    Object.assign(this, { play, towers, same, view, busy });
    this.paint = [0, 0, -100, 0];
    this.pair = 0;
    this.dice = rng(8);
    this.uniforms = { uPaint: this.paint };
    addEventListener('keydown', (e) => {
      if (
        e.key.length !== 1 ||
        e.key === ' ' ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.target.closest?.('input, textarea')
      )
        return;
      this.key(e.key);
    });
    addEventListener('click', (e) => {
      if (e.target.closest('a, button, input, label, summary') || String(getSelection())) return;
      const on = (p) => spot(this.view(), p);
      if (touch(e.clientX, e.clientY, on)) return;
      this.pour(e.clientX, e.clientY);
    });
  }
  // a dozen towers in sight flash up, and the ride gets faster
  key(sign) {
    const { uEye } = this.view();
    const near = this.towers.filter((t) => t.w > 3 && Math.hypot(t.x - uEye[0], t.z - uEye[2]) < 330);
    for (let i = 0; i < 12 && near.length; i++) near[Math.floor(this.dice() * near.length)].glow = 5;
    this.busy(0.34);
    this.play('key', { pitch: 1 + (sign.codePointAt(0) % 12) * 0.05 });
  }
  pour(x, y) {
    if (this.pouring) return;
    const at = street(this.view(), x, y) ?? [this.view().uEye[0], this.view().uEye[2] - 200];
    const [a, b] = PAIRS[this.pair++ % PAIRS.length] ?? [HUES[3], HUES[2]];
    const next = HUES.map((h, i) => (i === 3 ? a : i === 2 ? b : h));
    this.same.uHueNew.set(next.flat());
    [this.paint[0], this.paint[1], this.paint[2]] = [at[0], at[1], 0];
    this.pouring = true;
    this.play('slide', { gain: 0.8 });
  }
  tick(dt) {
    if (!this.pouring) return;
    this.paint[2] += dt * (PAINT + this.paint[2] * 0.5);
    if (this.paint[2] < DONE) return;
    this.pouring = false;
    this.same.uHue.set(this.same.uHueNew);
    this.paint[2] = -100;
  }
}
