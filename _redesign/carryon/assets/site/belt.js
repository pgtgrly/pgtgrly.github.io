/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The belt: how far the page has been scrolled, where every bag lies, and where its words are. On a wide screen it runs to the left, on a phone it runs up.
const { max, min } = Math;
export const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
export const ease = (v) => v * v * (3 - 2 * v);

// how far each stop is from the one before it, in screens. The last one is further: the end of the machine lies between
const GAPS = [0, 1, 1, 1, 1, 1.5];
export const AT = GAPS.map((_, i) => GAPS.slice(0, i + 1).reduce((a, b) => a + b, 0));
export const EXIT = 4.66; // where the machine ends, in screens
export const LAST = AT.length - 1;
export const FAR = 60; // how far away the eye is: a long lens, so that things keep their shape

const stops = [...document.querySelectorAll('[data-stop]')],
  holds = stops.map((s) => s.querySelector('.hold')),
  said = stops.map((s) => s.querySelector('.words'));

export const belt = {
  stops,
  wide: true, // a wide picture, with the words beside the bags
  across: true, // which way it runs: across the screen, or up with the page
  w: 0,
  h: 0,
  tall: 0, // the height of the picture; on a phone it is higher than what shows between the browser's bars
  unit: 0.02, // how much of the world one dot of the page is
  marks: [],
  areas: [],

  measure(canvas, free) {
    this.w = innerWidth;
    this.wide = innerWidth > innerHeight * 0.95;
    // Long copy, zoom and a phone on its side need ordinary vertical scrolling.
    this.across =
      free &&
      this.wide &&
      this.w >= 780 &&
      innerHeight >= 640 &&
      said.every((el) => el.offsetHeight + 122 <= innerHeight);
    document.documentElement.classList.toggle('riding', this.across);
    this.h = holds[0].offsetHeight || innerHeight;
    this.tall = canvas.clientHeight || innerHeight;
    const span = this.wide ? [23.4, 14.3] : [10.2, 20.6];
    this.unit = max(span[0] / this.w, span[1] / this.tall);
    this.marks = stops.map((s) => {
      const r = s.getBoundingClientRect(),
        pad = parseFloat(getComputedStyle(s).paddingTop) || 0;
      return { top: r.top + scrollY + pad, pin: max(1, r.height - pad - this.h) };
    });
    // the part of the screen that the words leave free, as { x, y, w, h } of the world, from the middle
    this.areas = said.map((el, i) => {
      const o = holds[i].getBoundingClientRect(),
        r = el.getBoundingClientRect(),
        box = {
          left: r.left - o.left,
          right: r.right - o.left,
          top: r.top - o.top,
          bottom: r.bottom - o.top,
        },
        aside = stops[i].querySelector('.hold > .aside')?.getBoundingClientRect(),
        foot = aside && aside.height && this.wide ? max(14, this.h - (aside.top - o.top) + 10) : 26,
        nav = this.wide ? 62 : 88;
      let [x0, y0, x1, y1] = [box.right + 34, nav, this.w - 24, this.h - foot];
      if (!i)
        [x0, y0, x1, y1] = [12, nav, this.w - 12, min(box.top, aside?.height ? aside.top - o.top : 1e4) - 14];
      else if (!this.wide) [x0, y0, x1, y1] = [8, 16, this.w - 8, box.top - 14];
      else if (stops[i].dataset.stop === 'talks')
        [x0, y0, x1, y1] = [0, box.bottom + 26, this.w, this.h - max(18, foot)];
      else if (stops[i].dataset.stop === 'studio') x1 -= 30; // the parcel is deep, and shows its side
      const u = this.unit;
      return {
        x: ((x0 + x1) / 2 - this.w / 2) * u,
        y: (this.tall / 2 - (y0 + y1) / 2) * u,
        w: max(1, x1 - x0) * u,
        h: max(40, y1 - y0) * u,
      };
    });
  },
  // from a place on the page to a place on the belt: `go` in screens, `turn` how much of the first stop is over
  read(y) {
    let go = 0;
    this.marks.forEach((m, i) => {
      const top = m.top - y;
      if (i && top < GAPS[i] * this.h) go = AT[i] - max(0, top) / this.h;
    });
    return { go, turn: clamp((y - this.marks[0].top) / this.marks[0].pin) };
  },
  // the place on the page for stop u: 2 is the third stop, 2.5 half way to the next
  find(u) {
    const i = clamp(Math.floor(u), 0, LAST),
      m = this.marks[i],
      f = u - i;
    return f < 0.001 ? m.top + (i ? 1 : 0) : m.top + m.pin + f * GAPS[i + 1] * this.h;
  },
  nearest: (go) => AT.reduce((best, at, i) => (Math.abs(at - go) < Math.abs(AT[best] - go) ? i : best), 0),
  // the words go where the belt goes
  carry(go) {
    if (!this.across) {
      if (this.moved) holds.forEach((h) => (h.style.transform = h.style.opacity = ''));
      this.moved = false;
      return;
    }
    this.moved = true;
    holds.forEach((h, i) => {
      const x = clamp(AT[i] - go, -1.6, 1.6);
      h.style.transform = `translate3d(${(x * this.w).toFixed(1)}px,0,0)`;
      h.style.opacity = clamp((0.31 - Math.abs(x)) / 0.17); // still there for the keyboard and for whoever listens to the page
    });
  },
  // the middle of a stop, in the world
  spot(at) {
    return this.across ? [at * this.w * this.unit, 0] : [0, -at * this.h * this.unit];
  },
  // the camera: straight down, with a long lens. `go`: where on the belt it is
  view(go) {
    const [x, y] = this.spot(go),
      near = 20,
      far = 100,
      b = FAR / ((this.tall * this.unit) / 2),
      a = FAR / ((this.w * this.unit) / 2),
      eye = [x, y, FAR],
      v = [
        a,
        0,
        0,
        0,
        0,
        b,
        0,
        0,
        0,
        0,
        (far + near) / (near - far),
        -1,
        0,
        0,
        (2 * far * near) / (near - far),
        0,
      ];
    for (let i = 0; i < 4; i++) v[12 + i] -= v[i] * x + v[4 + i] * y + v[8 + i] * FAR;
    return { view: v, eye };
  },
  // from the world to the screen, and back at the height z
  screen(eye, [x, y, z = 0]) {
    const k = FAR / (FAR - z) / this.unit;
    return [this.w / 2 + (x - eye[0]) * k, this.tall / 2 - (y - eye[1]) * k];
  },
  world(eye, sx, sy, z = 0) {
    const k = ((FAR - z) / FAR) * this.unit;
    return [eye[0] + (sx - this.w / 2) * k, eye[1] + (this.tall / 2 - sy) * k];
  },
};

// somebody who goes through the links with the keyboard takes the belt along
addEventListener('focusin', (e) => {
  if (!belt.across || !belt.marks.length) return;
  const i = stops.findIndex((s) => s.contains(e.target));
  if (i < 0 || !holds[i].contains(e.target)) return;
  const m = belt.marks[i];
  if (scrollY < m.top - 2 || scrollY > m.top + m.pin + 2)
    scrollTo({ top: m.top + (i ? 1 : 0), behavior: 'instant' });
});
