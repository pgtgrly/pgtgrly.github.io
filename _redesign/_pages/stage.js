/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every page of an app needs to come alive: how strong the device is, a clock that rests, taps, and a surface to draw on.
// The pages are complete without any of it. `alive` on the root says that this script runs, so the page can make room for it.
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const LATE = { full: 24, light: 45 }; // milliseconds between two pictures. More than that, too often, and it gets lighter

// --- how much the device can do: 'full', 'light' or 'still'. This is the one place that knows.
// Once levels.js of the worlds exists, take `power.level`, `on` and `drawn` from there.
const heard = [];
export const power = { level: guess() };
export const on = (tell) => heard.push(tell);

function guess() {
  const asked = new URLSearchParams(location.search).get('quality');
  if (asked === 'still' || calm.matches) return 'still';
  if (asked) return asked === 'low' ? 'light' : 'full';
  if (root.dataset.level) return root.dataset.level;
  if (root.hasAttribute('data-low-power')) return 'light';
  // As in _includes/remix/level.html: 2 stands for a phone with 3 GB or less, but 4 also for a good one with 6, so 4 starts full.
  return navigator.connection?.saveData || navigator.deviceMemory <= 2 ? 'light' : 'full';
}

function lighter(to) {
  if (to === power.level) return;
  power.level = to;
  root.dataset.level = to;
  for (const tell of heard) tell(to);
}
calm.addEventListener('change', () => lighter(guess()));

// Half a second at a time: when the middle gap is too long in three of four, one step down. Never up again.
let gaps = [];
let failed = [];
function drawn(gap) {
  if (gap > 300) return; // the tab was away, or the page was busy with something else once
  gaps.push(gap);
  if (gaps.reduce((a, b) => a + b, 0) < 500) return;
  const middle = gaps.sort((a, b) => a - b)[gaps.length >> 1];
  gaps = [];
  failed = [...failed, middle > LATE[power.level]].slice(-4);
  if (failed.filter(Boolean).length < 3) return;
  failed = [];
  lighter(power.level === 'full' ? 'light' : 'still');
}

// --- a strip of the page that plays by itself, as each page of the studio's own site has one. It stands in front of what
// is drawn here, a tap in it is its own, and while it fills the screen the rest of the page rests.
export const strip = document.querySelector('.slice');

// --- the clock. `step(dt, now)` runs while the tab is seen and `target` is on the screen. Thirty pictures a second at the light level.
// It rests when step gives back false, until wake() is called. `hush` is told when it rests behind the strip.
export function clock(step, target = null, hush = null) {
  let frame = 0;
  let last = 0;
  let seen = !target;
  let awake = true;
  const tick = (now) => {
    frame = 0;
    const gap = now - last;
    if (gap >= (power.level === 'light' ? 30 : 12)) {
      if (last) drawn(gap);
      const go = step(Math.min(0.1, last ? gap / 1000 : 1 / 60), now / 1000);
      last = now;
      if (go === false) {
        awake = false;
        last = 0;
        return;
      }
    }
    ask();
  };
  const ask = () => {
    if (!frame && seen && awake && !document.hidden && power.level !== 'still')
      frame = requestAnimationFrame(tick);
  };
  const rest = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
  };
  document.addEventListener('visibilitychange', () => (document.hidden ? rest() : ask()));
  if (target)
    new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) ask();
      else rest();
    }).observe(target);
  else if (strip) {
    const look = () => {
      const r = strip.getBoundingClientRect();
      if (seen === (r.top > 0 || r.bottom < innerHeight)) return;
      seen = !seen;
      if (seen) ask();
      else {
        rest();
        hush?.();
      }
    };
    addEventListener('scroll', look, { passive: true });
    addEventListener('resize', look);
  }
  on((now) => (now === 'still' ? rest() : ask()));
  ask();
  return {
    wake() {
      awake = true;
      ask();
    },
    get rests() {
      return !frame;
    },
  };
}

// --- the scroll: where it is and how fast, in screens a second, with its sign
export const scroll = { y: scrollY, speed: 0 };
export function scrolled(dt) {
  const y = scrollY;
  const now = (y - scroll.y) / innerHeight / Math.max(dt, 1 / 120);
  scroll.speed += (Math.max(-6, Math.min(6, now)) - scroll.speed) * Math.min(1, dt * 12);
  if (Math.abs(scroll.speed) < 0.002) scroll.speed = 0;
  scroll.y = y;
  return scroll;
}

// --- a tap anywhere that is not on something with a job of its own, and not the end of a scroll or of marking some text.
// Phones say `click` only on things they take for buttons, so this listens to the finger itself.
export function taps(tell, target = document) {
  let down = null;
  let last = -1e4;
  const told = (e) => {
    if (e.target.closest?.('a, button, summary, input, label, [role="button"], .slice')) return;
    if (String(getSelection() ?? '')) return;
    last = performance.now();
    tell(e.clientX, e.clientY, e);
  };
  target.addEventListener(
    'pointerdown',
    (e) => (down = e.isPrimary && !e.button ? { x: e.clientX, y: e.clientY, at: performance.now() } : null),
  );
  target.addEventListener('pointercancel', () => (down = null));
  target.addEventListener('pointerup', (e) => {
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 12 && performance.now() - down.at < 600)
      told(e);
    down = null;
  });
  target.addEventListener('click', (e) => performance.now() - last > 900 && !window.PointerEvent && told(e));
}

// Browsers from before 2022 draw no rounded corners by themselves.
if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect)
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) {
    this.rect(x, y, w, h);
  };

// --- a canvas and how many dots it gets. The weak level never has more than half a million, whatever the screen says.
export function surface(canvas, wide, high, most = 3e6) {
  const cap = power.level === 'full' ? most : 460000;
  const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(cap / Math.max(1, wide * high)));
  canvas.width = Math.max(1, Math.round(wide * ratio));
  canvas.height = Math.max(1, Math.round(high * ratio));
  const c = canvas.getContext('2d');
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { c, ratio };
}

// A canvas that stands over the whole screen, as big as the screen gets: on a phone the browser's own bars come and go, and
// it must not be stretched then. The style gives it 100% by 100vh.
export const over = (canvas) => [
  canvas.offsetWidth || document.documentElement.clientWidth,
  Math.max(canvas.offsetHeight, innerHeight),
];

export function layer(className, before = null) {
  const canvas = document.createElement('canvas');
  canvas.className = className;
  canvas.setAttribute('aria-hidden', 'true');
  if (before) before.before(canvas);
  else document.body.append(canvas);
  return canvas;
}

// --- where things stand on the page, in points from its top left corner
export function box(el) {
  const r = el.getBoundingClientRect();
  return {
    x: r.left + scrollX,
    y: r.top + scrollY,
    w: r.width,
    h: r.height,
    right: r.right + scrollX,
    bottom: r.bottom + scrollY,
  };
}

// Tells when the page has another shape: a turned phone, a typeface that arrived, a picture that found its size.
export function shaped(tell) {
  let wait = 0;
  let was = '';
  const look = () => {
    clearTimeout(wait);
    wait = setTimeout(() => {
      const now = [innerWidth, document.body.scrollHeight].join();
      if (now === was) return;
      was = now;
      tell();
    }, 60);
  };
  addEventListener('resize', look);
  new ResizeObserver(look).observe(document.body);
  document.fonts?.ready.then(look);
  was = [innerWidth, document.body.scrollHeight].join();
  tell();
}

// A headline as single letters that can be moved. It is still read aloud as one. The pieces have names of their own,
// so that no rule of the page for a span in a headline meets them.
export function letters(el) {
  const out = [];
  const split = (node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === 1) split(child);
      if (child.nodeType !== 3) continue;
      const parts = document.createDocumentFragment();
      for (const word of child.data.split(/(\s+)/)) {
        if (!word.trim()) {
          parts.append(word ? ' ' : '');
          continue;
        }
        const whole = document.createElement('x-word');
        whole.className = 'whole'; // a word never breaks
        for (const letter of word) {
          const one = document.createElement('x-letter');
          one.className = 'letter';
          one.textContent = letter;
          whole.append(one);
          out.push(one);
        }
        parts.append(whole);
      }
      child.replaceWith(parts);
    }
  };
  const says = el.textContent.replace(/\s+/g, ' ').trim();
  const inner = document.createElement('x-all');
  inner.setAttribute('aria-hidden', 'true');
  inner.append(...el.childNodes);
  split(inner);
  const plain = document.createElement('x-said');
  plain.className = 'said';
  plain.textContent = says;
  el.append(plain, inner);
  return out;
}
