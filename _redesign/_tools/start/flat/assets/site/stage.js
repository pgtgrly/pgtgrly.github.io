/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Runs a flat world: one canvas behind the page, a clock, and where the visitor is. scene.js says what is drawn.
//
//   stage({ size(s), tick(s, dt), draw(s), tap(s, x, y) })
//
//   s.u        0 at the first stop, 1 at the second, and in between on the way
//   s.W, s.H   the size of the window; s.narrow is true for a phone held upright
//   s.at(x, stop, paint)   paints one stop's picture, moved x to the side, where no words cover it
//   s.act(f)   does something and draws it, also for somebody who asked for less movement
//
// It keeps the promises that `worlds check` and `worlds time` rely on: "lit" on the page once there is a picture, and with
// ?u=2&warm=20 in the address the world holds still at the third stop and says "ready" in its title.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ask = new URLSearchParams(location.search);
const SHARPEST = 2; // more pixels than this cost time and show nothing

export function stage(plan) {
  const canvas = document.querySelector('.world'),
    c = canvas.getContext('2d'),
    stops = [...document.querySelectorAll('.stop')],
    held = ask.has('u');
  let last = 0,
    tops = [],
    drawn = -1;

  const s = {
    c,
    u: +(ask.get('u') ?? 0),
    fill(colour) {
      c.fillStyle = colour;
      c.fillRect(0, 0, s.W, s.H);
    },
    at(x, stop, paint) {
      c.save();
      c.translate(x, 0);
      c.shadowColor = 'rgba(40, 25, 10, 0.28)'; // every piece lies a little above the sheet
      c.shadowBlur = 14 * s.sharp;
      c.shadowOffsetX = -5 * s.sharp;
      c.shadowOffsetY = 9 * s.sharp;
      paint(c, free(stop), s);
      c.restore();
    },
    act(f) {
      f();
      if (calm || held) s.run(30);
    },
    // lets time pass at once, then draws
    run(frames) {
      for (let i = 0; i < frames; i++) plan.tick(s, 1 / 30);
      show();
    },
  };

  // the part of the window beside a stop's words, or above them on a phone
  function free(stop) {
    const side = stops[stop]?.dataset.side;
    if (s.narrow) {
      const words = stops[stop]?.querySelector('.card')?.offsetHeight ?? 0,
        top = stop ? s.H * 0.03 : s.H * 0.12; // the first stop has the links above it
      return { x: 0, y: top, w: s.W, h: Math.max(s.H * 0.25, s.H - words - 40 - top) };
    }
    if (!side) return { x: 0, y: s.H * 0.08, w: s.W, h: s.H * 0.7 };
    const card = Math.min(s.W * 0.5, 560);
    return { x: side === 'left' ? card : 0, y: s.H * 0.1, w: s.W - card, h: s.H * 0.8 };
  }

  function show() {
    drawn = s.u;
    c.setTransform(s.sharp, 0, 0, s.sharp, 0, 0);
    plan.draw(s);
  }

  function measure() {
    tops = stops.map((e) => e.getBoundingClientRect().top + scrollY);
  }
  function fit() {
    s.W = canvas.clientWidth || innerWidth;
    s.H = canvas.clientHeight || innerHeight;
    s.sharp = Math.min(devicePixelRatio, SHARPEST);
    s.narrow = s.W < s.H * 0.9;
    canvas.width = Math.round(s.W * s.sharp);
    canvas.height = Math.round(s.H * s.sharp);
    measure();
    plan.size(s);
    show();
  }

  // A stop is reached when its top is 30 hundredths of a window above the window's: then its words stand still.
  const PAST = 0.3;
  const placeOf = (stop) => (stop ? tops[Math.min(stop, tops.length - 1)] + PAST * innerHeight : 0);
  function where() {
    let i = 0;
    while (i < stops.length - 1 && scrollY >= placeOf(i + 1)) i++;
    const way = i < stops.length - 1 ? (scrollY - placeOf(i)) / (placeOf(i + 1) - placeOf(i)) : 0,
      x = Math.max(0, Math.min(1, (way - 0.35) / 0.65)); // stay a while, then go
    return calm ? i + Math.round(x) : i + x * x * (3 - 2 * x);
  }

  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    s.u = where();
    plan.tick(s, dt);
    show();
    requestAnimationFrame(frame);
  }

  fit();
  document.documentElement.classList.add('lit');
  measure();
  addEventListener('resize', fit);
  new ResizeObserver(measure).observe(document.body);
  addEventListener('click', (e) => {
    if (!e.target.closest('a, button, .card')) s.act(() => plan.tap?.(s, e.clientX, e.clientY));
  });

  if (held) {
    s.run(+(ask.get('warm') ?? 20));
    document.title += ' ready';
    window.photograph = (u, warm = 20) => {
      if (u >= stops.length) return;
      s.u = u;
      scrollTo({ top: placeOf(u), behavior: 'instant' });
      s.run(warm);
    };
  } else if (calm) {
    s.run(20);
    addEventListener('scroll', () => ((s.u = where()), s.u !== drawn && s.run(1)), { passive: true });
  } else requestAnimationFrame(frame);
  window.world = s;
  return s;
}
