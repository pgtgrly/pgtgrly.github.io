/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The evening at the drive-in: the film on the screen follows the words, and the button lights the bomb.
import { list, speller } from './words.js';
import { apps } from './apps.js';
import { height, PADS } from './town/land.js';
import { STAND } from './town/plan.js';
import { Film } from './film.js';
import { Stall } from './stall.js';

const [DX, DZ] = PADS.drivein,
  PICTURE = 8; // which of the ten this is
const noise = (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name }));

export class Show {
  // gone(): he would rather not be seen just now. Gives back where he was
  constructor(paintings, { calm, button, said, gone }) {
    Object.assign(this, { paintings, calm, gone });
    const floor = height(DX, DZ - 24);
    this.film = new Film(list, [DX, floor + 4 + 5.75, DZ - 24 + 0.2, 24, 11.5]);
    this.stall = new Stall(paintings.town.detail);
    this.stall.group.position.set(STAND[0], height(...STAND), STAND[1]);
    paintings.extra.add(this.film.mesh, this.stall.group);
    this.stall.letters(apps.app === speller);
    if (apps.at) this.film.show(apps.at, true);
    apps.on(() => {
      this.stall.letters(apps.app === speller);
      button?.removeAttribute('aria-disabled');
      if (said) said.textContent = '';
      paintings.stale(PICTURE);
    });
    apps.onFrame(() => {
      this.film.show(apps.at, calm.matches);
      paintings.stale(PICTURE);
    });
    button?.addEventListener('click', () => {
      const lit = this.stall.light(calm.matches, (word) => {
        if (said) said.textContent = word;
        button.removeAttribute('aria-disabled');
        this.stare();
      });
      if (lit) button.setAttribute('aria-disabled', 'true');
    });
  }
  // everybody looks at the popcorn. When it is over, somebody has left the hill, and only one of them saw it
  stare() {
    const [x, z, up] = this.gone(),
      { cast } = this.paintings;
    cast.mind([x, height(x, z) + up + 11, z]);
    if (this.calm.matches) return;
    cast.growls = 1.3;
    noise('growl');
    clearTimeout(this.timeout);
    this.timeout = setTimeout(() => cast.mind(), 6000);
  }
  // seen: whether this picture is in the window
  tick(dt, time, seen) {
    this.film.tick(dt, this.calm.matches ? 0 : time);
    if (!seen && !this.stall.busy) return;
    if (this.stall.tick(dt, time)) this.paintings.stale(PICTURE);
  }
}
