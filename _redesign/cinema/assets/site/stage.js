/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Runs the house: one canvas behind the page, a clock, and how far the visitor has gone. What is drawn comes from
// house/world.js, at all three levels.
//
//   s.u          0 at the first stop, 1 at the second, and in between on the way
//   s.W, s.H     the window; s.e is 1 on a middling phone or screen, s.phone is true for an upright window
//   s.y          how far down the page the window is, in px
//   s.stops      for each stop: from and until (where the page is when it is reached and left), high, el
//   s.still      nothing moves by itself: everything that would happen has happened
//
// It keeps the promises that `worlds check` and `worlds time` rely on: "lit" on the page once there is a picture, and with
// ?u=2&warm=20 in the address the world holds still at the third stop and says "ready" in its title.
import { whileVisible } from './visible.js';
import { afterTurn, bookmark, holdApp } from './reader.js';
import { paced, painted } from './surface.js';
import { level, watch } from './stage/levels.js';
import { world } from './house/world.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || level.now === 'still'; // the weakest get the same
const upright = matchMedia('(max-aspect-ratio: 5/6)'); // the same as in site.css
const beside = matchMedia('(min-aspect-ratio: 5/6) and (min-width: 44rem)'); // the words stand on the left, as in site.css
const ask = new URLSearchParams(location.search);
const SETTLED = 40; // pictures after which whatever was begun is there to see
const root = document.documentElement;
const breath = () => new Promise((go) => setTimeout(go));

export async function stage() {
  const held = ask.has('u');
  let canvas = document.querySelector('.world'),
    screen = null,
    last = 0,
    drawn = null,
    broken = 0;

  const s = {
    stops: [...document.querySelectorAll('.stop')].map((el) => ({ el, from: 0, until: 0, high: 0 })),
    time: 0,
    speed: 0, // of the scroll, in windows a second, with its sign
    u: +(ask.get('u') ?? 0),
    y: 0,
    held,
    calm,
    still: calm || held,
    act(f) {
      f();
      if (s.still) s.run(SETTLED);
    },
    run(n) {
      for (let i = 0; i < n; i++) move(1 / 30);
      show();
    },
    // back to the start, and it is all done again
    again: () => screen?.again(),
    // everything further down, before the page can be scrolled
    all: () => screen?.all(),
    press: (i, from) => screen?.press(i, from),
    change: (app, d) => screen?.change(app, d),
    tapped: (stop) => screen?.tapped(stop),
  };

  /* ---- where everything is on the page ---- */
  function measure() {
    for (const stop of s.stops) {
      stop.from = stop.el.getBoundingClientRect().top + scrollY;
      stop.high = stop.el.offsetHeight;
      stop.until = Math.max(stop.from, stop.from + stop.high - s.H);
    }
    s.stops[0].from = 0;
  }
  // Remember which passage was under the middle of the window, for when the phone is turned
  let reading;
  function remember(force = false) {
    if (held) return;
    const middle = scrollY + innerHeight * 0.5;
    if (!force && reading?.middle === middle) return;
    let i = 0;
    while (i + 1 < s.stops.length && middle >= s.stops[i + 1].from) i++;
    const { from, until } = s.stops[i],
      foot = until + s.H,
      gap = i + 1 < s.stops.length && middle > foot;
    const a = gap ? foot : from,
      b = gap ? s.stops[i + 1].from : foot;
    reading = { i, gap, middle, part: (middle - a) / Math.max(1, b - a) };
  }
  function look() {
    s.W = root.clientWidth || innerWidth || 390;
    s.H = canvas.clientHeight || innerHeight || 700;
    s.phone = upright.matches;
    s.beside = beside.matches;
    s.e = s.phone
      ? Math.min(s.W / 390, s.H / 760, 1.8)
      : Math.max(0.62, Math.min(s.W / 1200, s.H / 800, 1.5));
  }
  let ready = false;
  function fit() {
    const [W, H] = [root.clientWidth, canvas.clientHeight || innerHeight];
    if (!W || !H || (ready && s.W === W && s.H === H)) return;
    const turn = reading && W !== s.W,
      built = s.phone;
    look();
    if (ready && built !== s.phone) turned();
    screen.size();
    measure();
    if (turn) {
      const { i, gap, part } = reading,
        foot = s.stops[i].until + s.H;
      const a = gap ? foot : s.stops[i].from,
        b = gap ? s.stops[i + 1].from : foot;
      const y = a + part * (b - a) - innerHeight * 0.5;
      scrollTo({ top: gap ? y : afterTurn(y, s.stops[i].el), behavior: 'instant' });
    }
    where();
    remember(true);
    screen.sized();
    if (ready) {
      if (s.still) s.run(1);
      else show();
    }
    ready = true;
  }

  /* ---- how far the visitor is ---- */
  function where() {
    s.y = scrollY;
    if (held) return;
    const { stops } = s;
    let i = 0;
    while (i < stops.length - 1 && s.y >= stops[i + 1].from - 1) i++;
    if (i === stops.length - 1 || s.y <= stops[i].until) s.u = i;
    else s.u = i + Math.min(0.9999, (s.y - stops[i].until) / Math.max(1, stops[i + 1].from - stops[i].until));
  }

  /* ---- time ---- */
  function move(dt) {
    s.time += dt;
    screen.tick(dt);
  }
  function show() {
    if (drawn === null) root.setAttribute('data-drawn', '');
    drawn = s.y;
    screen.show();
  }
  function frame(t) {
    if (window.loading?.busy) return (last = t);
    const real = (t - last) / 1000 || 0.016,
      dt = Math.min(0.05, real),
      was = s.y;
    last = t;
    remember();
    where();
    const quiet = level.now === 'still' && !screen.busy;
    if (quiet && s.y === drawn) return clocked.rest?.();
    s.speed += ((s.y - was) / s.H / Math.max(0.004, real) - s.speed) * Math.min(1, dt * 12);
    move(dt);
    show();
    if (!window.loading?.on) clocked(t); // what is made behind the loader says nothing about the device
  }

  let clocked = Object.assign(() => {}, { rest() {} }),
    stop = null;
  function run() {
    stop?.();
    clocked = watch();
    const spin = paced(screen.gl, frame);
    stop = whileVisible(spin, {
      resume(time) {
        last = time;
      },
      pause() {
        spin.cancel();
        clocked.rest?.();
      },
    });
  }

  // the card gave up. Once more, with less to do. If that fails too, the page is there without a picture
  async function gone() {
    stop?.();
    if (broken++ || held) return bare();
    const other = canvas.cloneNode();
    canvas.replaceWith(other);
    canvas = other;
    level.down();
    if (!(await begin())) return bare();
    screen.size();
    screen.sized();
    await screen.ready(s.u);
    screen.settle();
    show();
    run();
  }
  // a phone that is turned needs another hall: a wide one, or a tall one
  let turning = 0;
  async function turned() {
    const mine = ++turning,
      other = canvas.cloneNode(),
      was = screen;
    const next = await world(other, s).catch(() => null);
    if (!next || mine !== turning) return next?.leave();
    stop?.();
    canvas.replaceWith(other);
    canvas = other;
    screen = next;
    was.leave();
    canvas.addEventListener('webglcontextlost', gone, { once: true });
    look();
    screen.size();
    screen.sized();
    await screen.ready(s.u);
    screen.settle();
    if (s.still) s.run(SETTLED);
    else run();
  }
  function bare() {
    stop?.();
    screen?.leave();
    root.classList.remove('lit', 'js', 'developing');
    root.removeAttribute('data-drawn');
    canvas.remove();
    return null;
  }
  async function begin() {
    screen = await world(canvas, s).catch((error) => {
      console.error(error);
      return null;
    });
    if (!screen) return null;
    canvas.addEventListener('webglcontextlost', gone, { once: true });
    return screen;
  }

  await painted();
  look();
  if (!(await begin())) return bare();
  const restore = bookmark('.stop', undefined, holdApp());
  screen.before();
  root.classList.add(...(window.loading?.on ? ['developing', 'lit'] : ['lit']));
  restore();
  await breath();
  look();
  fit();
  addEventListener('resize', fit);
  document.addEventListener('click', (e) => {
    if (e.target.closest('a, button, nav, summary') || !screen || String(getSelection())) return;
    s.act(() => screen.tap(e.clientX, e.clientY));
  });
  let long = document.body.offsetHeight;
  new ResizeObserver(() => {
    const now = document.body.offsetHeight;
    if (long === now || !s.W) return;
    long = now;
    measure();
    where();
    remember(true);
    screen.sized(true);
    if (s.calm) later();
  }).observe(document.body);

  let queued = false;
  function later() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      remember();
      where();
      s.run(1);
    });
  }

  // nothing moves from here on, and whatever would have happened has happened
  async function rest() {
    stop?.();
    s.calm = s.still = true;
    screen.settle();
    s.run(1);
    await screen.ready(s.stops.length);
    where();
    screen.settle();
    s.run(SETTLED);
    addEventListener('scroll', later, { passive: true });
  }
  // the sheets that are made stay as they are: only the picture has fewer dots from here on
  level.on((now) => {
    if (now === 'still') return s.still || rest();
    screen.size();
    show();
  });
  if (held) {
    window.photograph = async (u, warm = 20) => {
      if (u >= s.stops.length) return;
      const i = Math.floor(u);
      s.u = u;
      scrollTo({
        top:
          u === i ? s.stops[i].from : s.stops[i].until + (u - i) * (s.stops[i + 1].from - s.stops[i].until),
        behavior: 'instant',
      });
      where();
      screen.settle();
      await screen.ready(u, true);
      s.run(warm);
    };
    await window.photograph(s.u, +(ask.get('warm') ?? 20));
    document.title += ' ready';
  } else if (calm) {
    where();
    screen.settle();
    await screen.ready(s.u, true);
    s.run(SETTLED);
    addEventListener('scroll', later, { passive: true });
  } else {
    await screen.ready(s.u);
    where();
    show();
    run();
    window.loading?.opened?.then(() => screen.opened());
  }
  window.world = s;
  return s;
}
