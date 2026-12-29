/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the pictures follow one another. The loop rests while the page is hidden, and draws fewer dots on a slow machine.
import { sceneRatio, paced } from './surface.js';
const SHARP = [2, 1.6, 1.3, 1.05, 0.85, 0.7]; // dots to a point of the page, from the best picture to the quickest
const LAST = SHARP.length - 1;

// size(dots to a point): make the picture that large; picture(seconds): move everything and draw; rests(): true when there is nothing to move, and then rest() is called once
export class Loop {
  constructor({ gl, size, picture, rests, rest, best = false, budget, signal }) {
    Object.assign(this, { size, picture, rests, rest, budget });
    this.level = best ? 0 : 1;
    this.tired = false; // a machine that cannot keep up even with the fewest dots gets one picture for every stop
    this.then = 0;
    this.next = 0;
    this.slow = this.easy = this.late = 0;
    this.draw = paced(gl, (now) => this.drawStep(now));
    this.signal = signal;
    const pause = () => {
      cancelAnimationFrame(this.next);
      this.then = 0;
      this.draw.cancel();
    };
    signal.addEventListener('abort', pause, { once: true });
    document.addEventListener('visibilitychange', () => (document.hidden ? pause() : this.wake()), {
      signal,
    });
  }
  fit() {
    this.size(
      sceneRatio(
        innerWidth,
        innerHeight,
        Math.min(devicePixelRatio || 1, SHARP[this.level]),
        1,
        this.budget,
        2200,
      ),
    );
  }
  wake = () => {
    if (this.signal.aborted || document.hidden) return;
    cancelAnimationFrame(this.next);
    this.next = requestAnimationFrame(this.tick);
  };
  judge(gap) {
    this.late = gap > 200 ? this.late + 1 : 0;
    if (gap > 400 && this.late < 3) return; // something else kept the page waiting
    this.slow = gap > 200 ? this.slow + 4 : gap > 22 ? this.slow + 1 : Math.max(0, this.slow - 0.5);
    this.easy = gap < 14 ? this.easy + 1 : gap > 18 ? 0 : this.easy;
    let to = this.level;
    if (this.late > 12 && to === LAST) this.tired = true;
    else if (this.slow > 12) to = Math.min(LAST, to + 1);
    else if (this.easy > 400) to = Math.max(0, to - 1);
    else return;
    this.slow = this.easy = 0;
    if (to === this.level) return;
    this.level = to;
    this.fit();
  }
  tick = (now) => {
    if (document.hidden) {
      this.then = 0;
      return;
    }
    if (this.rests()) {
      this.then = 0;
      this.rest();
      return;
    }
    this.wake();
    this.draw(now);
  };
  drawStep(now) {
    const gap = this.then ? Math.max(0, now - this.then) : 16;
    this.then = now;
    this.judge(gap);
    this.picture(Math.min(0.05, gap / 1000));
  }
}
