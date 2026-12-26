/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The windows that hold the words of the page. The words are HTML; this draws the window behind them on the tube.
// Scrolling drags them: they come up from below, stop, and leave over the top, and the frozen screen keeps a copy of every place they pass.
import { clamp, mix } from './kit/shape.js';
import { ink } from './hues.js';

const TINTS = {
  plum: [0.42, 0.12, 0.42],
  blue: [0.1, 0.3, 0.66],
  violet: [0.38, 0.2, 0.68],
  green: [0.09, 0.4, 0.24],
  orange: [0.72, 0.22, 0.05],
};
const GAP = 5; // dots between one copy and the next
const BUSY = 70; // copies one window may leave in one frame
const EDGE = 6; // on a narrow page a window stays this far inside, so that no word leaves the glass on the way
const SWING = 0.15; // how far a window swings to the side on its way, as a share of the page

export class Panels {
  // `where` turns a place on the page into dots, for a page with its nose near the glass; `page` turns dots into a place on the page as it is now
  constructor(view, screen, where, page) {
    this.view = view;
    this.screen = screen;
    this.where = where;
    this.page = page;
    this.stops = [...view.querySelectorAll('.stop')].map((el, i) => ({
      el,
      i,
      wins: [...el.querySelectorAll('.win')].map((win, k) => ({
        el: win,
        bar: win.querySelector('.bar'),
        buttons: [...win.querySelectorAll('.btn')],
        tint: TINTS[win.dataset.tint] ?? TINTS.plum,
        hue: i * 0.17 + k * 0.23,
        late: Math.min(k, 5) * 0.035,
        push: [0, 0],
        last: null,
      })),
      loose: [...el.querySelectorAll('.fire .btn')],
    }));
  }

  // the places of all windows when nothing moves. Called after every change of size or of words
  measure(tall) {
    this.tall = tall;
    const base = this.view.getBoundingClientRect();
    for (const s of this.stops) this.fit(s, base);
    for (const s of this.stops)
      for (const w of s.wins) {
        w.el.style.transform = '';
        w.off = w.el.hidden || (w.el.dataset.only === 'tall' && !tall);
        const r = w.el.getBoundingClientRect();
        Object.assign(w, {
          x: r.left - base.left,
          y: r.top - base.top,
          w: r.width,
          h: r.height,
          barHigh: w.bar ? w.bar.offsetHeight : 0,
        });
        w.inside = w.buttons.map((b) => {
          const q = b.getBoundingClientRect();
          return { el: b, x: q.left - r.left, y: q.top - r.top, w: q.width, h: q.height };
        });
        w.last = null;
        w.move = null;
        w.side = w.x + w.w / 2 < base.width / 2 ? 1 : -1; // it swings towards the middle
      }
  }

  // as many posts and talks as there is room for. The rest are on their own page
  fit(s, base) {
    const rows = [...s.el.querySelectorAll('.file, .talks li')];
    for (const row of rows) row.hidden = false;
    for (const w of s.wins) w.el.style.transform = '';
    const floor = base.bottom - parseFloat(getComputedStyle(this.view).getPropertyValue('--chin')) - 6;
    const low = () =>
      Math.max(...s.wins.filter((w) => !w.el.hidden).map((w) => w.el.getBoundingClientRect().bottom));
    while (rows.length > 1 && low() > floor) rows.pop().hidden = true;
  }

  // where an element of the page is on the screen, in dots: [left, top, width, height]
  spot(selector) {
    const el = this.view.querySelector(selector);
    if (!el) return null;
    const win = this.stops.flatMap((s) => s.wins).find((w) => w.el === el); // a window is asked where it rests, not where it happens to be
    const base = this.view.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const [x, y, w, h] = win
      ? [win.x, win.y, win.w, win.h]
      : [r.left - base.left, r.top - base.top, r.width, r.height];
    const [l, t] = this.where(x, y);
    const [a, b] = this.where(x + w, y + h);
    return [l, t, a - l, b - t];
  }
  // how far each stop's windows are from their places, -1 gone over the top, 0 here, 1 still below
  static away(u, i, count, late = 0) {
    const k = clamp((Math.abs(u - i) - 0.26) / 0.48);
    if (u > i) return i === count - 1 ? 0 : -clamp(k * 1.7 - late);
    return i === 0 ? 0 : clamp(1 - clamp((1 - k - 0.25 - late) / (0.75 - late)));
  }

  // `near` says that the camera stands where the page was measured
  tick(u, dt, { still, tidy, near }) {
    const high = this.view.clientHeight;
    const wide = this.view.clientWidth;
    for (const s of this.stops) {
      let any = false;
      for (const w of s.wins) {
        if (w.off) {
          any ||= Math.abs(u - s.i) < 0.45;
          continue;
        }
        const e = still ? (Math.abs(u - s.i) < 0.5 ? 0 : 1) : Panels.away(u, s.i, this.stops.length, w.late);
        const k = Math.sign(e) * Math.abs(e) ** 1.6;
        const travel = e > 0 ? high - w.y + 40 : w.y + w.h + 40;
        // a window that was pulled aside goes home by itself
        if (!w.held && !w.fallen && (w.push[0] || w.push[1])) {
          const back = Math.exp(-dt * 5);
          w.push = Math.abs(w.push[0]) + Math.abs(w.push[1]) < 0.6 ? [0, 0] : w.push.map((v) => v * back);
        }
        const out = Math.abs(e);
        let swing = (Math.sin(out * Math.PI) ** 2 + 0.35 * Math.sin(out * 9.5)) * SWING * wide * w.side;
        if (this.tall) swing = clamp(swing, Math.min(0, EDGE - w.x), Math.max(0, wide - EDGE - w.x - w.w));
        w.dx = swing + w.push[0];
        w.dy = k * travel + w.push[1];
        const rests =
          w.el.hasAttribute('data-featured') && document.documentElement.hasAttribute('data-other-app');
        w.shown = Math.abs(e) < 0.999 && !rests;
        if (rests !== w.rests) {
          w.el.style.visibility = rests ? 'hidden' : '';
          w.rests = rests;
        }
        any ||= w.shown;
        if (w.shown !== w.was) {
          w.el.classList.toggle('gone', !w.shown);
          w.was = w.shown;
        }
        if (!w.shown) {
          w.last = null;
          continue;
        }
        this.leave(w, tidy || still || w.fallen);
        const move = near
          ? w.dx || w.dy
            ? `translate(${w.dx.toFixed(2)}px,${w.dy.toFixed(2)}px)`
            : ''
          : this.follow(w);
        if (move !== w.move) w.el.style.transform = w.move = move;
      }
      if (any !== s.any) {
        s.el.toggleAttribute('data-here', any);
        s.any = any;
      }
    }
  }

  // the words stay on their window while the camera is still walking up to it
  follow(w) {
    const [x, y, wide, high] = w.now;
    const [l, t] = this.page(x, y);
    const [r] = this.page(x + wide, y);
    const [, b] = this.page(x, y + high);
    return `translate(${(l - w.x).toFixed(2)}px,${(t - w.y).toFixed(2)}px) scale(${((r - l) / w.w).toFixed(4)},${((b - t) / w.h).toFixed(4)})`;
  }
  box(w) {
    const x = w.x + w.dx;
    const y = w.y + w.dy;
    const [l] = this.where(x, y + w.h / 2);
    const [r] = this.where(x + w.w, y + w.h / 2);
    const [, t] = this.where(x + w.w / 2, y);
    const [, b] = this.where(x + w.w / 2, y + w.h);
    return [l, t, r - l, b - t, (r - l) / w.w];
  }
  // copies along the way from where it was to where it is
  leave(w, quiet) {
    const now = this.box(w);
    const was = w.last;
    w.now = now;
    if (!was || quiet) {
      w.last = now;
      return;
    }
    const far = Math.max(
      Math.abs(now[0] - was[0]),
      Math.abs(now[1] - was[1]),
      Math.abs(now[0] + now[2] - was[0] - was[2]),
      Math.abs(now[1] + now[3] - was[1] - was[3]),
    );
    if (far < GAP) return;
    const n = Math.min(BUSY, Math.floor(far / GAP));
    for (let i = 0; i < n; i++) {
      const k = i / n;
      const [x, y, a, b] = [0, 1, 2, 3].map((j) => mix(was[j], now[j], k));
      w.hue += 0.004;
      if (y < this.screen.h + 4 && y + b > -4)
        this.screen.stamp(x, y, a, b, ink(w.hue), {
          dye: 0.42,
          dim: 0.62,
          shade: 0.14,
          bar: Math.max(6, Math.round(w.barHigh * now[4])),
        });
    }
    w.last = now;
  }

  draw() {
    for (const s of this.stops)
      for (const w of s.wins) {
        if (w.off || !w.shown || !w.now) continue;
        const [x, y, a, b, scale] = w.now;
        this.screen.window(x, y, a, b, w.tint, {
          shade: 0.5,
          bar: w.barHigh ? Math.round(w.barHigh * scale) : 6,
        });
        for (const q of w.inside)
          this.button(x + q.x * scale, y + q.y * scale, q.w * scale, q.h * scale, q.el);
      }
  }
  button(x, y, w, h, el) {
    const down = el.matches(':active');
    this.screen.window(x, y + (down ? 1 : 0), w, h, down ? [0.55, 0.5, 0.5] : [0.88, 0.84, 0.78], {
      bar: -1,
      shade: down ? 0 : 0.2,
      dye: 0.55,
    });
  }

  // the title bar under the hand, if there is one: it can be pulled, and it writes
  grab(el, x, y, toPage) {
    const bar = el.closest?.('.bar');
    const w = bar && this.stops.flatMap((s) => s.wins).find((q) => q.bar === bar);
    if (!w) return null;
    const from = [...w.push];
    const [x0, y0] = toPage(x, y);
    w.held = true;
    return {
      drag: (px, py) => {
        const [a, b] = toPage(px, py);
        w.push = [from[0] + a - x0, from[1] + b - y0];
        w.dx = w.push[0];
        w.dy = w.push[1];
        this.leave(w, false);
      },
      drop: () => (w.held = false),
    };
  }
}
