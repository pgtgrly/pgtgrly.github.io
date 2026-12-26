/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Runs the picture: one canvas behind the page, a clock, and where the visitor is on the way.
//
//   stage({ places, ways })
//
// A place is a stop on the page: { size(s), tick(s, dt), draw(c, s), tap(x, y) }. Before it is asked for anything it is
// told where its words are (`words`) and where they leave room (`free`), where the page wants something drawn (`spots`), and how far the page has
// carried it up (`lift`) or has still to go (`below`). A way is a function (c, s, k, places) that draws what is between two of them, k from 0 to 1.
//
//   s.u        0 at the first place, 1 at the second, and in between on the way
//   s.W, s.H   the size of the window; s.phone is true for a narrow or upright one; s.e is 1 on a middling screen
//   s.pointer  where somebody is pointing, or null
//
// It keeps the promises that `worlds check` and `worlds time` rely on: "lit" on the page once there is a picture, and with
// ?u=2&warm=20 in the address the world holds still at the third stop and says "ready" in its title.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const upright = matchMedia('(max-width: 46rem), (max-aspect-ratio: 5/6)'); // the same as in site.css
const ask = new URLSearchParams(location.search);
const MOST = 5.4e6; // more pixels than this cost time and show nothing
const SETTLED = 66; // frames after which whatever was begun is there to see
const SOFT = 9; // how quickly the picture follows the page
const POINTED = 3.5; // seconds that a pointer counts after it last moved
const SLOW = 0.038; // seconds for a frame: when it takes longer than this, fewer pixels. A phone that saves its battery takes 0.033

export function stage({ places, ways }) {
  const canvas = document.querySelector('.world'),
    c = canvas.getContext('2d', { alpha: false }),
    stops = [...document.querySelectorAll('.stop')],
    all = Object.values(places),
    held = ask.has('u');
  let last = 0,
    from = [], // where the page is when a place is reached
    until = [], // and when it is left
    drawn = -1,
    point = null,
    late = 0,
    frames = 0,
    cut = 1;

  const s = {
    c,
    stops,
    time: 0,
    u: +(ask.get('u') ?? 0),
    pointer: null,
    // does something and draws it, also for somebody who asked for less movement
    act(f) {
      f();
      if (calm || held) s.run(SETTLED);
    },
    // lets time pass at once, then draws
    run(n) {
      for (let i = 0; i < n; i++) move(1 / 30);
      show();
    },
  };

  /* ---- where everything is on the page ---- */
  function measure() {
    const top = (e) => e.getBoundingClientRect().top + scrollY;
    stops.forEach((e, i) => {
      from[i] = i ? top(e) : 0;
      until[i] = Math.max(from[i], from[i] + e.offsetHeight - s.H);
      const place = all[i];
      place.marks = [...e.querySelectorAll('.spot')].map((m) => {
        const r = m.getBoundingClientRect();
        return {
          x: r.left + r.width / 2,
          y: r.top + scrollY + r.height / 2,
          r: Math.min(r.width, r.height) / 2,
        };
      });
      place.tall = s.H + (s.phone ? until[i] - from[i] : 0);
      place.free = room(e);
      const w = e.querySelector('.words').getBoundingClientRect();
      place.words = { x: w.left, y: w.top + scrollY - from[i], w: w.width, h: w.height };
    });
  }
  // the part of the window that a stop's words leave free
  function room(stop) {
    const words = stop.querySelector('.words').getBoundingClientRect(),
      gap = 26 * s.e;
    if (s.phone)
      return { x: 0, y: 0, w: s.W, h: Math.max(200, words.top - stop.getBoundingClientRect().top) };
    const x = words.left > s.W / 2 ? 0 : words.right + gap;
    return { x, y: 0, w: (x ? s.W : words.left - gap) - x, h: s.H };
  }
  function pixels() {
    s.sharp = Math.min(devicePixelRatio || 1, 2, Math.sqrt(MOST / (s.W * s.H))) * cut;
    canvas.width = Math.round(s.W * s.sharp);
    canvas.height = Math.round(s.H * s.sharp);
  }
  function fit() {
    const [W, H] = [innerWidth, canvas.clientHeight || innerHeight];
    // a phone says "resize" each time its address bar comes or goes. The canvas is as tall as without one, so nothing changes
    if (s.W === W && s.H === H) return measure();
    s.W = W;
    s.H = H;
    s.phone = upright.matches;
    s.e = s.phone ? Math.min(s.W / 390, s.H / 700, 1.9) : Math.max(0.5, Math.min(s.W / 1440, s.H / 900));
    pixels();
    measure();
    all.forEach((p) => p.size(s));
    if (calm || held) s.run(1);
    else show();
  }

  /* ---- how far the visitor is ---- */
  function where() {
    let i = 0;
    while (i < stops.length - 1 && scrollY >= from[i + 1] - 1) i++;
    if (i === stops.length - 1 || scrollY <= until[i]) return i;
    const k = (scrollY - until[i]) / Math.max(1, from[i + 1] - until[i]);
    return calm ? i + Math.round(k) : i + Math.min(0.9999, k);
  }
  function settle(i) {
    const place = all[i];
    place.lift = s.phone ? Math.max(0, Math.min(until[i] - from[i], scrollY - from[i])) : 0;
    place.below = Math.max(0, from[i] - scrollY);
    place.spots = place.marks.map(({ x, y, r }) => ({ x, y: y - scrollY, r }));
    return place;
  }

  /* ---- time ---- */
  function move(dt) {
    s.time += dt;
    const i = Math.min(all.length - 1, Math.floor(s.u + 1e-4)),
      k = s.u - i;
    if (point && (point.left -= dt) < 0) point = null;
    for (const j of k > 0.001 ? [k < 0.55 && i, k > 0.4 && i + 1] : [i]) {
      if (j === false || !all[j]) continue;
      const place = settle(j);
      s.pointer = point && k <= 0.001 ? [point.x, point.y + place.lift] : null;
      place.tick(s, dt);
    }
  }
  function show() {
    drawn = s.u;
    c.setTransform(s.sharp, 0, 0, s.sharp, 0, 0);
    const i = Math.min(all.length - 1, Math.floor(s.u + 1e-4)),
      k = s.u - i;
    settle(i);
    if (k <= 0.001) all[i].draw(c, s);
    else {
      settle(i + 1);
      ways[i](c, s, k, places);
    }
  }
  function frame(t) {
    const real = (t - last) / 1000 || 0.016,
      dt = Math.min(0.05, real);
    last = t;
    const to = where();
    s.u =
      Math.abs(to - s.u) < 0.0015 || Math.abs(to - s.u) > 1.6
        ? to
        : s.u + (to - s.u) * (1 - Math.exp(-dt * SOFT));
    move(dt);
    show();
    // a tired machine gets fewer pixels, twice at most
    if (real < 0.2 && ++frames > 30) late += (real - late) * 0.05;
    if (frames > 120 && late > SLOW && cut > 0.5) {
      cut *= 0.72;
      frames = late = 0;
      pixels();
      show();
    }
    requestAnimationFrame(frame);
  }

  fit();
  document.documentElement.classList.add('lit');
  measure();
  addEventListener('resize', fit);
  let wide = 0;
  new ResizeObserver(() => {
    if (wide === document.body.offsetHeight) return;
    wide = document.body.offsetHeight;
    measure();
  }).observe(document.body);

  const onWords = (e) => e.target.closest?.('a, button, .plate');
  addEventListener(
    'pointermove',
    (e) => (point = onWords(e) ? null : { x: e.clientX, y: e.clientY, left: POINTED }),
    { passive: true },
  );
  // on the canvas itself: an iPhone sends no click to the window for a tap on a picture
  canvas.addEventListener('click', (e) => {
    point = { x: e.clientX, y: e.clientY, left: POINTED };
    const i = Math.round(s.u);
    if (Math.abs(s.u - i) < 0.02) s.act(() => all[i].tap?.(e.clientX, e.clientY + all[i].lift));
  });

  if (held) {
    s.run(+(ask.get('warm') ?? 20));
    document.title += ' ready';
    window.photograph = (u, warm = 20) => {
      if (u >= stops.length) return;
      const i = Math.floor(u);
      s.u = u;
      scrollTo({
        top: u === i ? from[i] : until[i] + (u - i) * (from[i + 1] - until[i]),
        behavior: 'instant',
      });
      s.run(warm);
    };
  } else if (calm) {
    // still pictures: each place is run on until it has settled, and then only goes along with the page
    s.run(SETTLED);
    addEventListener(
      'scroll',
      () => {
        s.u = where();
        if (s.u === drawn) show();
        else s.run(SETTLED);
      },
      { passive: true },
    );
  } else requestAnimationFrame(frame);
  window.world = s;
  return s;
}
