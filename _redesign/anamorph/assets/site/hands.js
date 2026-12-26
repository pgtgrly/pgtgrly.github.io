/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a visitor can do with a pointer or with keys: look round, walk round the cloud, brush the things, cut one down, meet the robot and the dog, light the fuse.
import { clamp } from './kit/shape.js';

const FAR = 1.1; // how far round the cloud you can walk from each place

export class Hands {
  constructor(w, swarm, crew, fuse) {
    Object.assign(this, { w, swarm, crew, fuse });
    this.x = this.y = 0;
    this.in = this.down = this.drag = this.over = false;
    const quiet = { passive: true };
    addEventListener('pointermove', (e) => this.move(e), quiet);
    addEventListener('pointerdown', (e) => this.press(e), quiet);
    addEventListener('pointerup', (e) => this.release(e), quiet);
    addEventListener('pointercancel', (e) => this.release(e), quiet);
    addEventListener('keydown', (e) => this.key(e));
    document.addEventListener('mouseleave', () => (this.in = false));
    this.back = document.querySelector('.back');
    this.back.addEventListener('click', () => {
      this.home();
      this.back.hidden = true;
    });
    document.querySelector('.fuse')?.addEventListener('click', () => fuse.light());
  }
  home() {
    const { walk, sway } = this.w;
    walk.X = 0;
    sway.X = sway.Y = 0;
  }
  /* over the words you are reading, not looking round */
  reading(e) {
    const { u, copies } = this.w,
      i = Math.round(u);
    if (Math.abs(u - i) >= 0.2 || !copies[i]) return false;
    return [...copies[i].children].some((q) => {
      const c = q.getBoundingClientRect();
      return (
        c.width &&
        e.clientX > c.left - 40 &&
        e.clientX < c.right + 40 &&
        e.clientY > c.top - 30 &&
        e.clientY < c.bottom + 30
      );
    });
  }
  move(e) {
    const { w } = this,
      { walk, sway, W, H } = w,
      dx = e.clientX - this.x,
      dy = e.clientY - this.y;
    this.x = e.clientX;
    this.y = e.clientY;
    if (!this.in) {
      this.in = true;
      return;
    }
    w.idle = 0;
    if (w.still) return;
    this.over = this.reading(e);
    if (this.down) {
      if (!this.drag && Math.abs(e.clientX - this.x0) > 7) {
        this.drag = true;
        w.root.classList.add('dragging');
      }
      if (this.drag) walk.X = clamp(walk.X - (dx / W) * (w.layout === 'wide' ? 1.5 : 1.1), -FAR, FAR);
      return;
    }
    if (e.pointerType === 'touch') return;
    if (this.over) {
      sway.X *= 0.6;
      sway.Y *= 0.6;
    } else {
      sway.X = clamp(sway.X + (dx / W) * 0.3, -0.15, 0.15);
      sway.Y = clamp(sway.Y - (dy / H) * 1.3, -0.6, 0.8);
    }
    this.brush(dx);
  }
  brush(dx) {
    const { w, swarm, crew } = this,
      pan = (this.x / w.W) * 2 - 1,
      who = crew.at(this.x, this.y),
      i = who ? -1 : swarm.pick(this.x, this.y);
    if (who) crew.brush(who, dx);
    if (i >= 0 && i !== this.last) {
      swarm.brush(i, clamp(dx * 0.05, -2.6, 2.6) + (dx < 0 ? -0.5 : 0.5));
      w.sound.play('tick', { size: w.hall.R[i], pan });
    }
    this.last = i;
  }
  press(e) {
    this.x = e.clientX;
    this.y = e.clientY;
    this.in = true;
    if (e.button || e.target.closest('a,button')) return;
    this.down = true;
    this.drag = false;
    this.x0 = e.clientX;
    this.y0 = e.clientY;
  }
  release(e) {
    const { w, swarm, crew } = this,
      tap = Math.hypot(e.clientX - this.x0, e.clientY - this.y0) < 7;
    if (this.down && !this.drag && e.type === 'pointerup' && tap && !w.still) {
      const who = crew.at(e.clientX, e.clientY),
        i = who ? -1 : swarm.pick(e.clientX, e.clientY);
      if (who) crew.touch(who);
      if (i >= 0) {
        swarm.cut(i, 0, 0.2, 0);
        crew.notice(i);
        w.sound.play('snip', { pan: (e.clientX / w.W) * 2 - 1 });
      }
    }
    this.down = this.drag = false;
    w.root.classList.remove('dragging');
    if (e.pointerType === 'touch') this.in = false;
  }
  key(e) {
    const { w } = this;
    if (e.target.closest('input, textarea, .apps-nav') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') this.home();
    if (w.still) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      w.walk.X = clamp(w.walk.X + (e.key === 'ArrowLeft' ? -0.1 : 0.1), -FAR, FAR);
      w.idle = 0;
    }
  }
  /* the button that takes you back to where the picture is whole */
  step() {
    const far = Math.abs(this.w.walk.X);
    if (far > 0.04 && this.back.hidden && !this.drag) this.back.hidden = false;
    else if (far < 0.015 && !this.back.hidden) this.back.hidden = true;
  }
}
