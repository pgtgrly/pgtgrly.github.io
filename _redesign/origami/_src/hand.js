/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The visitor's hand: a corner of the loose sheet can be folded, a folded model can be turned, and everything can be tapped.
import { bake } from './bake.js';
import { Sheet, app } from './fold.js';
import { $$, canvas, clamp, ease, mix, quiet, root } from './page.js';
import { CORNER } from './paper.js';
import { NONE, about, back, between, both, turned } from './turn.js';

const NEAR = { wide: 0.22, tall: 0.3 }, // this close to a corner takes hold of it
  LEAST = 0.12, // a fold smaller than this springs back
  STILL = 7, // pixels: less than this is a tap
  SPEED = 0.0065, // how far the model turns for a pixel
  WEAR = 400; // creases of the visitor's own that are kept

const crease = (from, to) => {
  const dx = to[0] - from[0],
    dy = to[1] - from[1],
    a = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  return { from, a, b: [a[0] - dy, a[1] + dx], far: Math.hypot(dx, dy) };
};

export class Hand {
  // scene: see scene.js. tapped: what to do when something was only tapped
  constructor({ scene, sound, tapped }) {
    Object.assign(this, { scene, sound, tapped });
    this.folds = [];
    this.model = null; // the sheet as folded by hand
    this.k = this.t = 0;
    this.live = this.held = this.point = null;
    this.back = false;
    this.hover = -1;
    this.memory = [];
    this.turn = NONE;
    this.spin = [0, 0];
    this.buttons = $$('[data-act=open]');
    this.minding = false;
    this.keep = (e) => this.held?.kind === 'fold' && e.cancelable && e.preventDefault();
    addEventListener('pointerdown', (e) => this.#down(e));
    addEventListener('pointermove', (e) => this.#move(e), { passive: true });
    for (const type of ['pointerup', 'pointercancel']) addEventListener(type, (e) => this.#up(e));
    document.addEventListener('mousedown', (e) => this.held && e.preventDefault());
    root.addEventListener('pointerleave', () => {
      this.point = null;
      this.hover = -1;
    });
  }

  /* ---- time ---- */
  // staying: is the page still at the stop with the loose sheet?
  tick(d, staying) {
    this.#mind(this.scene.loose);
    if (this.held?.kind !== 'turn') {
      const v = Math.hypot(...this.spin);
      if (v > 0.02) {
        this.turn = both(about(-this.spin[1], this.spin[0], 0, v * d), this.turn);
        this.spin = this.spin.map((x) => x * Math.exp(-d * 2.6));
      } else this.turn = between(this.turn, NONE, ease(1.5, d));
    }
    if (!this.model || this.live) return;
    if (!this.back && staying) {
      this.t = Math.min(1, this.t + d * 5);
      return;
    }
    // when the page moves on, the sheet opens again by itself, fold after fold
    this.back = true;
    this.t -= d * 4.2;
    if (this.t > 0) return;
    if (this.k > 0) {
      this.k--;
      this.t = 1;
      this.sound.play('crease', { gain: 0.5 });
    } else this.clear();
  }
  // while the sheet is loose, a finger that has hold of a corner does not scroll the page
  #mind(loose) {
    if (loose === this.minding) return;
    this.minding = loose;
    const how = loose ? addEventListener : removeEventListener;
    how('touchmove', this.keep, { passive: false });
  }
  clear() {
    this.model = null;
    this.folds = [];
    this.back = false;
    this.k = this.t = 0;
    this.#show();
  }
  open() {
    this.back = true;
    this.#show();
  }
  #show() {
    for (const b of this.buttons) b.hidden = !this.folds.length || this.back;
  }
  #sheet(extra) {
    const s = new Sheet(1);
    for (const f of extra ? [...this.folds, extra] : this.folds) s.step((o) => o.beyond(f.from, f.a, f.b, 1));
    return bake(s);
  }
  // from one corner to a place, all at once
  fold(from, to) {
    this.folds.push(crease(from, to));
    this.model = this.#sheet();
    this.#folded();
    this.t = 1;
  }
  #folded() {
    this.k = this.folds.length - 1;
    for (const c of this.model.creases) if (c.step === this.k) this.memory.push(c);
    if (this.memory.length > WEAR) this.memory.splice(0, 100);
    this.#show();
  }

  /* ---- where the pointer is on the paper ---- */
  #ray(e) {
    const { w, h, eye, aspect } = this.scene,
      x = ((e.clientX / w) * 2 - 1) * aspect,
      y = 1 - (e.clientY / h) * 2;
    return { d: [x, y, -eye], x, y };
  }
  #onSheet(r) {
    const { q, at, s } = this.scene.world,
      { eye } = this.scene,
      n = turned(q, [0, 0, 1]),
      k =
        (at[0] * n[0] + at[1] * n[1] + (at[2] - eye) * n[2]) /
        (r.d[0] * n[0] + r.d[1] * n[1] + r.d[2] * n[2]),
      p = turned(back(q), [r.d[0] * k - at[0], r.d[1] * k - at[1], eye + r.d[2] * k - at[2]]);
    return [p[0] / s, p[1] / s];
  }
  // the corner under the finger: only those that stick out
  #corner(p) {
    const list = this.model ? this.model.end.flatMap((g) => g.P.map((q) => app(g.M, q))) : CORNER,
      c = list.reduce((s, a) => [s[0] + a[0] / list.length, s[1] + a[1] / list.length], [0, 0]);
    let best = null,
      far = this.scene.stops.tall ? NEAR.tall : NEAR.wide;
    for (const a of list) {
      const d = Math.hypot(a[0] - p[0], a[1] - p[1]),
        out = (b) => (b[0] - a[0]) * (a[0] - c[0]) + (b[1] - a[1]) * (a[1] - c[1]) < 1e-3;
      if (d < far && list.every(out)) {
        far = d;
        best = a;
      }
    }
    return best;
  }

  /* ---- the pointer ---- */
  #down(e) {
    const { scene } = this;
    if (e.button || !scene.world || e.target.closest('a, button, input')) return;
    const r = this.#ray(e),
      what = scene.touched(r),
      // the corners are curled, so the mouse may well be where a corner would lie; a finger there wants to scroll
      near = scene.loose && !this.back && (what || e.pointerType === 'mouse'),
      c = near ? this.#corner(this.#onSheet(r)) : null;
    if (!what && !c) return;
    if (c) this.held = this.live = { kind: 'fold', c, id: e.pointerId };
    this.held ??= {
      kind: 'turn',
      what,
      x: e.clientX,
      y: e.clientY,
      from: [e.clientX, e.clientY],
      t: performance.now(),
      id: e.pointerId,
      still: true,
    };
    if (this.held.kind === 'turn') scene.pressed();
    root.classList.add('holding');
    if (e.pointerType === 'mouse') e.preventDefault();
    scene.wake();
  }
  #move(e) {
    const r = this.scene.world && this.#ray(e),
      mouse = e.pointerType === 'mouse';
    if (!r) return;
    this.point = mouse || this.held ? r : null;
    if (!this.held) {
      if (mouse) this.#over(e, r);
      return;
    }
    if (e.pointerId !== this.held.id) return;
    if (this.held.kind === 'fold') this.#pull(r);
    else this.#turning(e);
  }
  #over(e, r) {
    const { scene } = this,
      c = scene.loose && !this.back ? this.#corner(this.#onSheet(r)) : null;
    this.hover = c ? CORNER.indexOf(c) : -1;
    canvas.parentElement.style.cursor =
      !e.target.closest('a, button') && (c || scene.touched(r)) ? 'grab' : '';
  }
  #pull(r) {
    const { held } = this,
      f = crease(held.c, this.#onSheet(r));
    if (f.far < 0.04) return;
    try {
      this.model = this.#sheet(f);
    } catch {
      return; // the paper would not go there
    }
    this.k = this.folds.length;
    this.t = clamp(0.8 + f.far * 0.13, 0, 0.955);
    if (!held.f) this.sound.play('crease', { gain: 0.4 });
    held.f = f;
  }
  #turning(e) {
    const { held } = this,
      dx = e.clientX - held.x,
      dy = e.clientY - held.y,
      dt = Math.max(8, performance.now() - held.t) / 1000;
    if (held.still && Math.hypot(e.clientX - held.from[0], e.clientY - held.from[1]) > STILL) {
      held.still = false;
      this.scene.released(false);
    }
    Object.assign(held, { x: e.clientX, y: e.clientY, t: performance.now() });
    if (held.still || quiet) return;
    this.turn = both(about(dy * SPEED, dx * SPEED, 0, Math.hypot(dx, dy) * SPEED), this.turn);
    this.spin = [mix(this.spin[0], (dx * SPEED) / dt, 0.4), mix(this.spin[1], (-dy * SPEED) / dt, 0.4)];
  }
  #up(e) {
    const { held } = this;
    if (!held || e.pointerId !== held.id) return;
    this.held = this.live = null;
    root.classList.remove('holding');
    const off = e.type === 'pointercancel';
    if (held.kind === 'fold') return this.#let(held.f, off);
    if (performance.now() - held.t > 120) this.spin = [0, 0];
    if (held.still && !off) this.tapped(held.what, this.scene.released(true));
    else this.scene.released(false);
  }
  #let(f, off) {
    if (f && f.far > LEAST && !off) {
      this.folds.push(f);
      this.#folded();
      this.sound.play('crease', { gain: 1.3 });
    } else if (this.model) {
      this.model = this.folds.length ? this.#sheet() : null;
      this.k = Math.max(0, this.folds.length - 1);
      this.t = 1;
    }
    this.scene.fresh();
  }
}
