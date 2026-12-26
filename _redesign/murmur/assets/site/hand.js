/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the visitor does: the pointer is a falcon, and things can be pressed. Every press also works without motion.
import { CAUGHT } from './story.js';

const OWN = 'a, button, input, label, .apps'; // these are the page's, not the picture's

export class Hand {
  constructor(show) {
    this.show = show;
    this.scene = show.scene;
    const { scene } = this;
    addEventListener('pointermove', (e) => this.#move(e), { passive: true });
    addEventListener('pointerleave', () => scene.falcon.away());
    document.addEventListener('mouseleave', () => scene.falcon.away());
    addEventListener('click', (e) => this.#press(e));
    if (scene.band) return;
    document.querySelector('[data-bang]')?.addEventListener('click', () => this.#light());
    this.#dreams();
    this.#asks();
  }
  #at(e) {
    const { left, top } = this.show.canvas.getBoundingClientRect();
    return [e.clientX - left, e.clientY - top];
  }
  #mine(e) {
    return !e.target.closest?.(OWN);
  }
  #move(e) {
    if (e.pointerType !== 'mouse' || this.scene.still) return;
    const [x, y] = this.#at(e);
    if (!this.#mine(e) || y < 0 || y > this.scene.view.h) return this.scene.falcon.away();
    const over = this.scene.band ? null : this.#over(x, y);
    this.show.canvas.classList.toggle('press', Boolean(over));
    if (over) this.scene.falcon.away();
    else this.scene.falcon.to(x, y);
    this.show.wake();
  }
  // what can be pressed there
  #over(x, y) {
    const { scene } = this;
    const { u, view, pair, studio } = scene;
    const who = pair.under(x, y);
    if (who) return who;
    const near = Math.hypot(x - view.sun[0], y - view.sun[1]) < Math.max(34, view.sun[2] * 1.15);
    if (!near) return null;
    if (u > 1.7 && u < 2.3) return studio.featured ? 'fuse' : null;
    if (u > CAUGHT && u < 3.4) return 'sun';
    return u > 3.6 && u < 4.4 ? 'moon' : null;
  }
  #press(e) {
    if (!this.#mine(e)) return;
    const { scene, show } = this;
    const [x, y] = this.#at(e);
    if (y < 0 || y > scene.view.h) return;
    const over = scene.band ? null : this.#over(x, y);
    if (over === 'fuse') return this.#light();
    if (over === 'sun') scene.drop();
    else if (over === 'moon') scene.peek();
    else if (over) scene.copy(over);
    else this.#fright(x, y, e.pointerType === 'mouse');
    show.after();
  }
  #fright(x, y, mouse) {
    const { scene } = this;
    if (scene.still) return;
    scene.sound?.play('wings', { pan: (x / scene.view.w) * 2 - 1 });
    if (scene.u > 0.6 && scene.u < 1.5) {
      scene.tell(x, y);
      return;
    }
    if (!mouse) scene.falcon.to(x, y);
    scene.flock.fright(x, y, 1.6);
  }
  #light() {
    this.scene.studio.light();
    this.show.after();
  }
  // he dreams of whatever you point at in the list
  #dreams() {
    const { scene } = this;
    const links = [...document.querySelectorAll('[data-act="writing"] li a')];
    const word = (a) =>
      a.textContent
        .split(/[^\p{L}\p{N}]+/u)
        .filter((w) => w.length < 12)
        .sort((p, q) => q.length - p.length)[0] ?? 'zzz';
    scene.dreams = ['zzz', ...links.map(word)];
    for (const a of links) {
      const on = () => {
        scene.dream(word(a));
        this.show.after();
      };
      const off = () => scene.dream(null);
      a.addEventListener('pointerenter', on);
      a.addEventListener('focus', on);
      a.addEventListener('pointerleave', off);
      a.addEventListener('blur', off);
    }
  }
  #asks() {
    const form = document.querySelector('[data-ask]');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.scene.ask(form.querySelector('input').value);
      this.scene.sound?.play('wings');
      this.show.after();
    });
  }
}
