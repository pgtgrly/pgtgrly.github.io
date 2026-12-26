/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* Walking about yourself: W A S D and the arrows, a drag to look round, and four keys on the glass of a phone. The first key takes over
   from the recorded run; scrolling, Escape or the button gives it back. */
const { sin, cos, min, max, hypot } = Math,
  EYE = 50;
export class Play {
  constructor({ start, stop, toss, note }) {
    this.on = false;
    this.keys = new Set();
    this.pad = { f: 0, s: 0, t: 0 };
    this.me = { x: 0, y: 0, z: 0, a: 0, s: null };
    this.v = { f: 0, s: 0, t: 0 };
    this.gone = 0;
    this.start = start;
    this.stop = stop;
    const typing = (e) =>
        /input|textarea|select/i.test(e.target.tagName) || e.altKey || e.ctrlKey || e.metaKey,
      MOVE = ['w', 'a', 's', 'd'],
      TURN = ['arrowleft', 'arrowright', 'arrowup', 'arrowdown'],
      B = document.querySelector('[data-play]'),
      glass = document.querySelector('.glass');
    this.button = B;
    addEventListener('keydown', (e) => {
      if (typing(e)) return;
      const n = e.key.toLowerCase();
      if (MOVE.includes(n) && !this.on) this.enter();
      if (!this.on) return;
      if (n === 'escape') return this.leave();
      // Tab is the map only while walking: on the tour it still goes from link to link
      if (n === 'tab' && !e.shiftKey) {
        e.preventDefault();
        if (!e.repeat) document.querySelector('[data-map]')?.click();
      }
      if (n === ' ' && !e.target.closest?.('button, a')) {
        e.preventDefault();
        if (!e.repeat) toss();
      }
      if (MOVE.includes(n) || TURN.includes(n)) {
        e.preventDefault();
        this.keys.add(n);
      }
    });
    addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    addEventListener('blur', () => this.keys.clear());
    addEventListener('wheel', () => this.on && this.leave(), { passive: true });
    B?.addEventListener('click', () => (this.on ? this.leave() : this.enter()));
    let from = null;
    glass.addEventListener('pointerdown', (e) => {
      if (this.on) {
        from = e.clientX;
        glass.setPointerCapture(e.pointerId);
      }
    });
    glass.addEventListener('pointermove', (e) => {
      if (from == null) return;
      this.me.a += (e.clientX - from) * -0.0052;
      this.dragged = (this.dragged || 0) + Math.abs(e.clientX - from);
      from = e.clientX;
    });
    for (const n of ['pointerup', 'pointercancel'])
      glass.addEventListener(n, () => {
        from = null;
        setTimeout(() => {
          this.dragged = 0;
        });
      });
    document.querySelectorAll('.pad button').forEach((b) => {
      const [axis, v] = (b.dataset.pad || '').split(':'),
        set = (q) => (e) => {
          e.preventDefault();
          if (axis === 'throw') {
            if (q) toss();
          } else this.pad[axis] = q ? +v : 0;
        };
      b.addEventListener('pointerdown', set(1));
      for (const n of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(n, set(0));
      b.addEventListener('contextmenu', (e) => e.preventDefault());
    });
    this.note = note;
  }
  enter() {
    if (this.on || !this.start(this.me)) return;
    this.on = true;
    this.button?.blur();
    this.show();
    this.note(
      matchMedia('(pointer: coarse)').matches
        ? 'Drag to look around. Tap Play again to go back to the tour.'
        : 'W A S D to walk, arrows or a drag to turn, space to throw, Tab for the map. Scroll to go back to the tour.',
      7,
    );
  }
  leave() {
    if (!this.on) return;
    this.on = false;
    this.keys.clear();
    this.show();
    this.stop(this.me);
  }
  show() {
    document.documentElement.classList.toggle('playing', this.on);
    this.button?.setAttribute('aria-pressed', this.on);
  }
  step(dt, crew) {
    const k = (n) => (this.keys.has(n) ? 1 : 0),
      p = this.pad,
      m = this.me,
      v = this.v,
      go = (n, to, r) => {
        v[n] += (to - v[n]) * min(1, dt * r);
      };
    go('f', max(-1, min(1, k('w') + k('arrowup') - k('s') - k('arrowdown') + p.f)), 9);
    go('s', max(-1, min(1, k('d') - k('a') + p.s)), 9);
    go('t', max(-1, min(1, k('arrowright') - k('arrowleft') + p.t)), 12);
    m.a += v.t * dt * 2.5;
    const ca = cos(m.a),
      sa = sin(m.a),
      q = (330 * dt) / max(1, hypot(v.f, v.s)),
      dx = (ca * v.f - sa * v.s) * q,
      dy = (sa * v.f + ca * v.s) * q,
      n = Math.ceil(hypot(dx, dy) / 6) || 1;
    m.z -= EYE;
    m.wade = true;
    for (let i = 0; i < n; i++) {
      m.x += dx / n;
      m.y += dy / n;
      crew.slide(m, 17, 27);
    }
    m.s = crew.map.at(m.x, m.y, m.s);
    const f = m.s?.f ?? m.z;
    m.z += (f - m.z) * min(1, dt * 13) + EYE;
    this.gone += hypot(dx, dy);
    return hypot(dx, dy) / max(dt, 0.001);
  }
}
