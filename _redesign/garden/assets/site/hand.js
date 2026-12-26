/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Your rake. It follows the pointer, and every bit of the way is a line in the sand. Touch the water instead, and it rings.
import { HALF, handRake } from './things/rakes.js';

export class Hand {
  constructor(w, view, S) {
    Object.assign(this, { w, view, x: 0, z: 0, tx: 0, tz: 0, turn: 0, lift: 1, held: false, wet: false });
    this.far = 0; // how much has been raked
    this.mouse = { x: 0, y: 0, px: 0, py: 0, on: false };
    this.first = []; // whoever wants to answer a press before the rake does: (place) => true
    this.hear = {}; // drawn(x, z), pushed(x, z, dx, dz), over(place)
    this.rake = handRake(S);
    this.rake.visible = !w.band;
    w.scene.add(this.rake);
    this.listen();
  }
  put(x, z, turn) {
    this.x = this.tx = x;
    this.z = this.tz = z;
    this.turn = turn;
  }
  at(e) {
    const { w, view } = this;
    return view.under(view.cam, e.clientX, e.clientY + (w.band ? scrollY : 0));
  }
  listen() {
    const { canvas } = this.w,
      m = this.mouse,
      quiet = { passive: true };
    addEventListener('pointermove', (e) => this.move(e), quiet);
    canvas.addEventListener('mousedown', (e) => e.preventDefault());
    canvas.addEventListener('pointerdown', (e) => this.press(e));
    for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => this.drop(), quiet);
    document.addEventListener('pointerleave', () => (m.on = false));
  }
  move(e) {
    const { w, mouse: m } = this;
    m.x = e.clientX;
    m.y = e.clientY;
    m.px = (e.clientX / w.W) * 2 - 1;
    m.py = (e.clientY / w.H) * 2 - 1;
    m.on = e.pointerType === 'mouse';
    if (!w.ready) return;
    const p = this.at(e);
    if (this.held) {
      this.tx = p.x;
      this.tz = p.z;
      this.hear.still?.();
    } else {
      this.hear.over?.(p, this.wet, m.on);
      if (this.wet) this.hear.still?.();
    }
  }
  press(e) {
    const { w } = this;
    if (!w.ready || e.button) return;
    const p = this.at(e);
    for (const f of this.first) if (f(p, e)) return;
    this.held = true;
    this.put(p.x, p.z, this.turn);
    this.hear.started?.();
    try {
      w.canvas.setPointerCapture(e.pointerId);
    } catch {
      /* the finger is gone already */
    }
    w.canvas.classList.add('held');
  }
  drop() {
    if (this.held) this.hear.dropped?.();
    this.held = this.wet = false;
    this.w.canvas.classList.remove('held');
  }

  /* one moment */
  step(dt) {
    const { w, rake } = this,
      dx = this.tx - this.x,
      dz = this.tz - this.z,
      l = Math.hypot(dx, dz);
    this.lift += ((this.held ? 0 : 1) - this.lift) * Math.min(1, dt * 9);
    if (this.held && l > 0.02) this.pull(dx, dz, l, dt);
    rake.position.set(this.x, 0.055 - this.lift * 0.03, this.z);
    rake.rotation.set(0, this.turn, 0);
    rake.visible = !w.band && this.view.sit < 0.05;
  }
  pull(dx, dz, l, dt) {
    const { w } = this,
      n = Math.max(1, Math.ceil(l / 0.16)),
      a = Math.atan2(dx, dz);
    let off = Math.atan2(Math.sin(a - this.turn), Math.cos(a - this.turn));
    for (let i = 1; i <= n; i++) {
      off -= off * Math.min(1, (l / n) * 3);
      this.turn = a - off;
      const x = this.x + (dx * i) / n,
        z = this.z + (dz * i) / n;
      w.sand.mark(x, z, a, l / n + 0.05, HALF * Math.max(0.3, Math.abs(Math.cos(off))), 0, 0.97, w.random());
      this.hear.drawn?.(x, z);
    }
    this.hear.pushed?.(this.tx, this.tz, (dx / l) * 2.2, (dz / l) * 2.2);
    this.x = this.tx;
    this.z = this.tz;
    this.far += l;
    w.sound.play('rake', { gain: Math.min(1, l / dt / 5), pan: this.x / w.span, gap: 0.09 });
  }
}
