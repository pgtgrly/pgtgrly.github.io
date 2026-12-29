/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A hand in the room: what it can touch, and the buttons that do the same.

const all = (s) => [...document.querySelectorAll(s)];

export class Hands {
  constructor(w) {
    this.w = w;
    w.canvas.addEventListener(
      'click',
      (e) => {
        const x = e.clientX,
          y = e.clientY + (w.band ? scrollY : 0);
        Object.assign(w.m, { x, y, on: 1.6 });
        this.#touch(x, y);
      },
      { signal: w.signal },
    );
    if (!w.band) this.#buttons();
  }
  // metres from the middle of the picture, and what is there
  #under(px, py) {
    const { cam, now, dog } = this.w,
      x = (px - cam.cx) / cam.K,
      y = (cam.cy - py) / cam.K;
    if (dog) {
      if (x > -0.08 && x < 0.27 && y > 0.285 && y < 0.45) return { what: 'dog' };
      if (dog.pose === 'peek' && Math.hypot(x - 0.03, y - 0.2) < 0.075) return { what: 'dog' };
      if (Math.abs(x - 0.243) < 0.022 && y > dog.tip[1] - 0.02 && y < 0.3) return { what: 'tail' };
    }
    if (Math.abs(x) < 0.32 && Math.abs(y) < 0.24)
      return now.kind === 'puppets' ? this.#onStage(x, y) : { what: 'glass' };
    if (x > 0.44 && x < 0.8 && y > -0.32 && y < 0.2) return { what: 'lamp' };
    if (Math.abs(x) < 0.385 && y < 0.285 && y > -0.37) return { what: 'set' };
    return { what: '' };
  }
  #onStage(x, y) {
    const { show } = this.w,
      [cx, cy, much] = show.view,
      sx = ((x / 0.64) * 2.6667 - cx) * much,
      sy = ((y / 0.48) * 2 - cy) * much,
      { robot, dog } = show.place,
      block =
        show.hasBlocks &&
        show.blocks.find(
          (b) => b.on && Math.abs(sx - b.x) < show.big && Math.abs(sy + 0.74 - show.big) < show.big,
        );
    if (block) return { what: 'block', block };
    if (!show.hasBlocks && Math.abs(sx) < 0.56 && (sy > 0.39 || (sy < -0.36 && sy > -0.78)))
      return { what: 'fuse' };
    if (Math.abs(sx - robot.x) < 0.5 && Math.abs(sy - robot.y) < 0.42) return { what: 'robot' };
    if (Math.abs(sx - dog.x) < 0.32 && Math.abs(sy - dog.y - 0.03) < 0.42) return { what: 'sock' };
    if (show.hasBlocks && sy > 0.25 && sx > -0.5) return { what: 'fuse' };
    return { what: 'glass' };
  }
  #touch(x, y) {
    const { w } = this,
      { what, block } = this.#under(x, y),
      { show, evening, now, sound } = w;
    if (what === 'dog') w.dog.pet();
    if (what === 'tail') w.dog.flick();
    if (what === 'robot') show.hello();
    if (what === 'sock') show.bark();
    if (what === 'fuse') show.light();
    if (what === 'block') show.nudge(block);
    if (what === 'lamp') this.#lamp();
    if (what === 'set') evening.thump();
    if (what === 'glass' && now.kind === 'whale') sound.play('whale');
    if (what === 'glass' && now.kind === 'card') sound.play('chime');
    w.redraw();
  }
  #lamp() {
    const on = this.w.evening.switchLamp();
    all('[data-do="lamp"]').forEach((b) => b.setAttribute('aria-pressed', on));
  }
  #bang() {
    const { w } = this,
      n = w.tonight.findIndex((p) => p.kind === 'puppets');
    if (w.dial.at !== n) {
      w.dial.go(n);
      w.dial.read();
    }
    w.show.light();
  }
  #buttons() {
    const { w } = this,
      { dial } = w,
      does = {
        bang: () => this.#bang(),
        thump: () => w.evening.thump(),
        degauss: () => w.evening.degauss(),
        lamp: () => this.#lamp(),
        next: () => dial.go(dial.at + 1, true),
        back: () => dial.go(dial.at - 1, true),
        hello: () => w.show.hello(),
        bark: () => w.show.bark(),
        pet: () => w.dog.pet(),
      };
    for (const b of all('[data-do]'))
      b.addEventListener(
        'click',
        () => {
          does[b.dataset.do]?.();
          w.redraw();
        },
        { signal: w.signal },
      );
    dial.links.forEach((a, i) =>
      a.addEventListener(
        'click',
        (e) => {
          e.preventDefault();
          dial.go(i);
          history.replaceState(null, '', a.hash);
        },
        { signal: w.signal },
      ),
    );
    document.querySelector('.skip')?.addEventListener(
      'click',
      (e) => {
        e.preventDefault();
        dial.go(1);
        dial.pages[1].focus({ preventScroll: true });
      },
      { signal: w.signal },
    );
    // whoever goes by keyboard takes the channel along
    addEventListener(
      'focusin',
      (e) => {
        const n = dial.pages.indexOf(e.target.closest?.('.air'));
        w.keys = n >= 0 && e.target.matches(':focus-visible');
        if (!w.keys) return;
        if (n !== dial.at) {
          dial.go(n);
          dial.read();
        }
        dial.words();
        w.redraw();
      },
      { signal: w.signal },
    );
    addEventListener(
      'focusout',
      () => {
        w.keys = false;
      },
      { signal: w.signal },
    );
  }
}
