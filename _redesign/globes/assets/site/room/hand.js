/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A globe taken down from the wall, or brought by Fetch: tap it again for snow, or step into its world.
// The panel beside it (.held in index.html) says which world that is.
import { V } from '../kit/geo.js';
import { clamp, mix, smooth } from '../kit/shape.js';
import { Globe } from '../glass/globe.js';
import { recipe, seed } from '../tiny/all.js';
import { noise, seen, worlds as listed } from './page.js';

const say = document.querySelector('#say');
const panel = document.querySelector('.held');
const [title, says, been, go] = ['h2', '.says', '.been', '.in'].map((q) => panel.querySelector(q));
const [right, up, ahead, spot] = [V(), V(), V(), V()];

export class Hand {
  // spot(i): where globe i of the wall is, { c, r }. empty(i, yes): take it out of the wall, or put it back
  constructor(w, worlds, { spot, empty }) {
    Object.assign(this, { w, worlds, spot, empty });
    this.it = null;
    this.going = []; // on their way back
    this.shown = new Set();
    this.k = 0;
    addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !this.it || e.defaultPrevented) return;
      this.back();
      if (w.still) w.run(1);
    });
    this.far = 7.5; // how far from your eyes it is held
  }
  get open() {
    return !!this.it;
  }
  shake(force) {
    if (this.w.still) {
      const globe = this.it.globe;
      globe.turn = globe.turn > 0 ? -0.48 : 0.48;
      globe.spin = 0;
    } else this.it.globe.spin = force * 1.4;
    this.it.globe.shake(force);
    noise('shake');
  }
  // i: which world. from: { c, r }, where it comes from if it isn't the wall
  take(i, from = null, focus = false) {
    const { name } = this.worlds[i];
    if (this.it?.i === i) return;
    if (!this.it) this.origin = document.activeElement;
    this.away();
    this.far = from ? 2.2 : 7.5; // between the shelves there is less room
    const globe = new Globe(recipe(name), {
      seed: seed(name) % 997,
      size: this.w.spare ? 192 : this.w.soft ? 256 : this.w.phone ? 320 : 512,
    });
    globe.turn = this.w.still ? 0 : 0.9;
    globe.lit = 0;
    const home = from ?? this.spot(i);
    if (!from) this.empty(i, true);
    this.it = { i, globe, from: { c: home.c.clone(), r: home.r }, k: 0, wall: !from, u: this.w.u };
    this.w.scene.add(globe.group);
    this.shown.add(i);
    noise('take');
    this.write(this.worlds[i]);
    if (focus) go.focus({ preventScroll: true });
  }
  write({ name, title: t, says: s }) {
    const all = listed.length;
    const have = seen();
    title.textContent = t || name;
    says.textContent = s || '';
    go.href = `/remix/?look=${name}`;
    been.textContent = all
      ? `${have.has(name) ? 'You’ve been to this one. ' : ''}You’ve seen ${Math.min(all, [...have].filter((n) => this.worlds.some((o) => o.name === n)).length)} of ${all}.`
      : '';
    say.textContent = [title.textContent, says.textContent].filter(Boolean).join('. ');
    panel.hidden = false;
    panel.querySelector('.caption').scrollTop = 0;
    document.documentElement.classList.add('holding');
  }
  // the worlds you haven't been to and haven't had in your hand, or all of them when there are none left
  fresh() {
    const have = seen();
    const all = this.worlds.map((_, i) => i).filter((i) => i !== this.it?.i);
    const left = all.filter((i) => !have.has(this.worlds[i].name) && !this.shown.has(i));
    return left.length ? left : all;
  }
  other(focus) {
    const list = this.fresh();
    if (list.length) this.take(list[Math.floor(Math.random() * list.length)], null, focus);
  }
  release(o) {
    if (o.wall) this.empty(o.i, false);
    this.w.scene.remove(o.globe.group);
    o.globe.free();
  }
  away() {
    if (!this.it) return;
    this.it.globe.spin = 0;
    // Rapid turns leave room for just the last departing globe.
    // Clear a still globe immediately, including its own shadow map.
    if (this.going.length) this.release(this.going.pop());
    if (this.w.still || !this.it.k) this.release(this.it);
    else this.going.push(this.it);
    this.it = null;
  }
  back() {
    if (!this.it) return;
    this.away();
    noise('back');
    const restore = panel.contains(document.activeElement);
    panel.hidden = true;
    document.documentElement.classList.remove('holding');
    if (restore) {
      const source =
        this.origin?.closest('.here [data-do]') || document.querySelector('.here [data-do], .here a');
      source?.focus({ preventScroll: true });
    }
    this.origin = null;
  }
  // where on the picture a held globe is, and how large
  place(out) {
    const { w } = this;
    const { cam } = w;
    const tall = w.H > w.W * 1.1;
    const [x, y, size] = tall
      ? [0.5, 0.305, Math.min(0.4 * w.W, 0.208 * w.H)]
      : [0.33, 0.5, Math.min(0.31 * w.H, 0.24 * w.W)];
    const tan = Math.tan((cam.fov * Math.PI) / 360);
    const v = cam.view;
    cam.matrixWorld.extractBasis(right, up, ahead);
    out.copy(cam.position).addScaledVector(ahead, -this.far);
    out.addScaledVector(right, (((x * w.W + v.offsetX) / w.W) * 2 - 1) * tan * cam.aspect * this.far);
    out.addScaledVector(up, (1 - ((y * w.H + v.offsetY) / w.H) * 2) * tan * this.far);
    return ((size * 2) / w.H) * tan * this.far;
  }
  // the lens looks at what is in the hand
  focus(d) {
    return mix(d, this.far, this.k);
  }
  tick(dt, u) {
    const { w } = this;
    const { cam } = w;
    if (this.it && Math.abs(u - this.it.u) > 0.3) this.back();
    this.k += ((this.it ? 1 : 0) - this.k) * (w.still ? 1 : Math.min(1, dt * 4));
    const r = this.place(spot);
    const move = (o, to) => {
      o.k = w.still ? to : clamp(o.k + (to ? dt / 1.1 : -dt / 0.7));
      const s = smooth(0, 1, o.k);
      const { globe, from } = o;
      globe.stand(
        mix(from.c.x, spot.x, s),
        mix(from.c.y, spot.y, s) + Math.sin(s * Math.PI) * 0.1 * this.far,
        mix(from.c.z, spot.z, s),
        mix(from.r, r, s),
      );
      if (o === this.it && s === 1 && !o.there) {
        o.there = true;
        globe.shake(1);
      }
      globe.tick(dt, cam, w.look.r);
    };
    if (this.it) {
      const g = this.it.globe;
      g.spin *= Math.exp(-dt * 1.6);
      if (!w.still) g.turn += (Math.round(g.turn / 6.2832) * 6.2832 - g.turn) * Math.min(1, dt * 0.35);
      move(this.it, 1);
    }
    if (this.going.length) {
      const o = this.going[0];
      move(o, 0);
      if (!o.k) this.release(this.going.pop());
    }
  }
}
