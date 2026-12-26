/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The visitor's hand: it turns the watch, scrolls it, and holds one part up to look at.
import * as T from './kit/three.min.js';
import { mix } from './kit/shape.js';
import { SAY } from './parts/say.js';

const NEAR = 26, // pixels: a small part may be missed by this much
  NAME = 'PRANAVGARG',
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
    addEventListener('keydown', (e) => e.key === 'Escape' && this.shut());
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
      if (p.glass || p.r >= 3.2) continue;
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
    if (p === w.fuse.bomb) {
      if (w.at[0] === STUDIO && w.at[2] < 0.5 && !w.turntable.featured) return w.say('clink');
      w.fuse.light();
      if (w.at[0] === STUDIO && w.at[2] < 0.5) {
        if (w.still) this.settle();
        return;
      }
    } else w.fuse.out();
    w.pick = p;
    w.shut = false;
    Object.assign(w.drag, { x: 0, y: 0, vx: 0, vy: 0 });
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
      p === w.fuse.bomb
        ? ['Not a watch part', 'It came with the watch. The fuse looks like the asterisk from a cron job.']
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
    this.take(w.parts.at((i + d) % w.parts.length));
  }
  listen() {
    const { w } = this,
      { canvas } = w.stage,
      D = w.drag;
    let down = null,
      looked = 0;
    canvas.addEventListener('pointerdown', (e) => {
      down = { x: e.clientX, y: e.clientY, t: performance.now(), far: 0 };
      D.on = { x: e.clientX, y: e.clientY };
      D.vx = D.vy = 0;
      canvas.classList.add('grabbing');
      if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId);
    });
    addEventListener(
      'pointermove',
      (e) => {
        const { vw, vh, soft } = w.stage,
          mouse = e.pointerType === 'mouse';
        if (mouse) w.mouse = [(e.clientX / vw) * 2 - 1, (e.clientY / vh) * 2 - 1];
        if (D.on) {
          const dx = (e.clientX - D.on.x) / vh,
            dy = (e.clientY - D.on.y) / vh;
          down.far += Math.abs(dx) + Math.abs(dy);
          D.on = { x: e.clientX, y: e.clientY };
          D.x += dx * 1.5;
          D.vx = mix(D.vx, dx * 60, 0.3);
          if (mouse && w.pick) D.y += dy * 1.4;
          else if (mouse) scrollBy({ top: dy * vh * 2.2, behavior: 'instant' });
          if (w.still) requestAnimationFrame(w.draw);
        } else if (mouse && e.target === canvas && !soft && performance.now() - looked > 90) {
          looked = performance.now();
          canvas.classList.toggle('over', !!this.under(e.clientX, e.clientY));
        }
      },
      { passive: true },
    );
    const free = (e) => {
      if (down && e.type === 'pointerup' && down.far < 0.02 && performance.now() - down.t < 700) {
        const p = this.under(down.x, down.y);
        if (p && p !== w.pick) this.take(p);
        else this.shut();
      }
      down = null;
      D.on = null;
      canvas.classList.remove('grabbing');
    };
    for (const k of ['pointerup', 'pointercancel']) addEventListener(k, free);
  }
  /** The watch turns on for a moment after it is let go, and comes back. */
  step(dt) {
    const { w } = this,
      D = w.drag;
    if (D.on) return;
    D.x += D.vx * dt;
    D.y += D.vy * dt;
    const k = Math.exp(-dt * 1.7);
    D.vx *= k;
    D.vy *= k;
    if (w.pick) return;
    const home = 1 - Math.exp(-dt * 0.55);
    D.x -= D.x * home;
    D.y -= D.y * home;
  }
}
