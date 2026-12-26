/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A globe taken down from the wall, or brought by Fetch: it comes close, you can turn it and shake it, and go into the world it is of.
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
    this.far = 7.5; // how far from your eyes it is held
    this.pull = null;
    addEventListener(
      'pointerdown',
      (e) =>
        this.it &&
        !e.target.closest?.('a, button') &&
        (this.pull = { x: e.clientX, y: e.clientY, at: performance.now(), far: 0 }),
    );
    addEventListener('pointermove', (e) => this.pull && this.drag(e));
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => (this.pull = null));
    addEventListener('keydown', (e) => this.it && this.key(e));
  }
  get open() {
    return !!this.it;
  }
  drag(e) {
    const p = this.pull;
    const { globe } = this.it;
    const [dx, dy, now] = [e.clientX - p.x, e.clientY - p.y, performance.now()];
    globe.spin = clamp(globe.spin * 0.6 + dx * 0.16, -9, 9);
    const speed = Math.hypot(dx, dy) / Math.max(8, now - p.at);
    p.far += Math.hypot(dx, dy);
    if (speed > 1.1 && globe.mini.twist[0] > 0.6) this.shake(clamp(speed * 0.6, 0.7, 1.6));
    this.tip = clamp((this.tip ?? 0) + dy * 0.004, -0.35, 0.35);
    Object.assign(p, { x: e.clientX, y: e.clientY, at: now });
  }
  shake(force) {
    this.it.globe.shake(force);
    noise('shake');
  }
  key(e) {
    if (e.key === 'Escape') this.back();
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
      this.it.globe.spin = e.key === 'ArrowLeft' ? -2.4 : 2.4;
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') this.shake(1.2);
    else return;
    e.preventDefault();
  }
  // i: which world. from: { c, r }, where it comes from if it isn't the wall
  take(i, from = null, focus = false) {
    const { name } = this.worlds[i];
    if (this.it?.i === i) return;
    this.away();
    this.far = from ? 2.2 : 7.5; // between the shelves there is less room
    const globe = new Globe(recipe(name), { seed: seed(name) % 997 });
    globe.turn = 0.9;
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
    this.take(list[Math.floor(Math.random() * list.length)], null, focus);
  }
  away() {
    if (!this.it) return;
    this.it.globe.spin = 0;
    this.going.push(this.it);
    this.it = null;
  }
  back() {
    if (!this.it) return;
    this.away();
    noise('back');
    if (panel.contains(document.activeElement))
      document.querySelector('.here [data-do]')?.focus({ preventScroll: true });
    panel.hidden = true;
    document.documentElement.classList.remove('holding');
  }
  // where on the picture a held globe is, and how large
  place(out) {
    const { w } = this;
    const { cam } = w;
    const tall = w.H > w.W * 1.1;
    const [x, y, size] = tall
      ? [0.5, 0.33, Math.min(0.4 * w.W, 0.24 * w.H)]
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
      if (!this.pull) {
        g.spin *= Math.exp(-dt * 1.6);
        g.turn += (Math.round(g.turn / 6.2832) * 6.2832 - g.turn) * Math.min(1, dt * 0.35);
        this.tip = (this.tip ?? 0) * Math.exp(-dt * 2);
      }
      g.mini.group.rotation.x = this.tip;
      move(this.it, 1);
    }
    for (const o of this.going) move(o, 0);
    this.going = this.going.filter((o) => {
      if (o.k > 0) return true;
      if (o.wall) this.empty(o.i, false);
      w.scene.remove(o.globe.group);
      o.globe.free();
      return false;
    });
  }
}
