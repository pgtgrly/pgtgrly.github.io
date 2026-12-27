/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tap lifts a part into view. A second tap replaces it.
import * as T from './kit/three.min.js';
import { SAY } from './parts/say.js';

const NEAR = 26, // pixels: a small part may be missed by this much
  NAME = document.querySelector('.bench h1').textContent.replace(/\s/g, '').toUpperCase(),
  STUDIO = 4; // the stop where the bomb is already in front
const $ = (s) => document.querySelector(s);

export class Hand {
  /** settle: draws a picture for someone who asked for no movement. */
  constructor(w, settle) {
    Object.assign(this, { w, settle, tag: $('.tag'), ray: new T.Raycaster(), spot: new T.Vector2() });
    this.letters = w.parts.filter((p) => p.swap);
    $('[data-prev]').onclick = () => this.go(-1);
    $('[data-next]').onclick = () => this.go(1);
    $('[data-shut]').onclick = () => this.shut();
    for (const b of document.querySelectorAll('[data-fuse]')) {
      b.hidden = false;
      b.onclick = () => w.fuse.light();
    }
    this.listen();
  }
  /** What is under this place on the window: one of the two, a part, or nothing. */
  under(x, y) {
    const { w, ray } = this,
      { vw, vh, cam } = w.stage;
    ray.setFromCamera(this.spot.set((x / vw) * 2 - 1, 1 - (y / vh) * 2), cam);
    let best = null,
      nearest = Infinity;
    for (const p of [...w.crew.all, ...w.parts]) {
      if ((p.glass && w.pick !== p) || !p.mesh.visible) continue;
      const h = ray.intersectObject(p.mesh, true)[0];
      if (h && h.distance < nearest) {
        nearest = h.distance;
        best = p;
      }
    }
    if (best) return best;
    nearest = NEAR;
    for (const p of w.parts) {
      if (p.glass || !p.mesh.visible || p.r >= 3.2) continue;
      const [px, py] = w.stage.onWindow(w.v.copy(p.c).applyMatrix4(p.mesh.matrixWorld)),
        d = Math.hypot(px - x, py - y);
      if (d < nearest) {
        nearest = d;
        best = p;
      }
    }
    return best;
  }
  take(p) {
    const { w, tag } = this;
    if (w.fuse.since < 6) return;
    if (p.poke) {
      p.poke();
      if (w.still) this.settle();
      return;
    }
    if (p === w.fuse.bomb && !w.turntable.turned) {
      if (w.at[0] === STUDIO && w.at[2] < 0.5 && !w.turntable.featured) return w.say('clink');
      w.fuse.light();
      if (w.at[0] === STUDIO && w.at[2] < 0.5) {
        if (w.still) this.settle();
        return;
      }
    } else w.fuse.out();
    w.pick = p;
    w.shut = false;
    w.leftward = w.at[0] !== 3;
    tag.classList.toggle('left', w.leftward);
    tag.hidden = false;
    document.documentElement.classList.add('picked');
    w.say('take');
    this.tell();
    if (w.still) this.settle();
  }
  tell() {
    const { w } = this,
      p = w.pick;
    if (!p) return;
    const [name, line] =
      w.turntable.turned && p === w.fuse.bomb
        ? ['Winding wheel', 'A seat for the watchmaker, with holes to save weight.']
        : w.turntable.turned && p.flips
          ? ['Enamel disc', 'The picture sits between two fine gold wires.']
          : p === w.fuse.bomb
            ? [
                'Not a watch part',
                'It came with the watch. The fuse looks like the asterisk from a cron job.',
              ]
            : (SAY[p.kind] ?? ['A part', '']);
    $('[data-name]').textContent = p.swap ? `The letter ${NAME[this.letters.indexOf(p)]}` : name;
    $('[data-say]').textContent =
      p.left != null ? 'This one was left over. The watch seems fine without it.' : line;
  }
  shut() {
    const { w } = this;
    if (!w.pick) return;
    w.shut = true;
    w.fuse.out();
    this.tag.hidden = true;
    w.say('put');
    if (w.still) this.settle();
  }
  go(d) {
    const { w } = this,
      i = w.pick ? w.parts.indexOf(w.pick) : 0;
    w.picked = 0;
    const choose = (n) => w.parts.at((i + n * d) % w.parts.length);
    const p = choose(1);
    this.take(p.kind === 'fizz' && !p.mesh.visible ? choose(2) : p);
  }
  listen() {
    const { w } = this;
    w.stage.canvas.addEventListener('click', ({ clientX, clientY }) => {
      const part = this.under(clientX, clientY);
      if (part && part !== w.pick) this.take(part);
      else this.shut();
    });
    addEventListener(
      'scroll',
      () => {
        if (w.pick && !w.shut) this.shut();
      },
      { passive: true },
    );
  }
}
