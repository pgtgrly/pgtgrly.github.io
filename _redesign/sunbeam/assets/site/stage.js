/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Runs the picture: one canvas behind the page, a clock, and where the visitor is on the way.
//
// It is painted flat on three sheets that nobody sees: `c`, what is far; `s.near`, what is solid and stands in the way of
// light; and `s.fire`, small, what burns by itself. lamp.js then lights them, the way that s.mood says and from where s.lamp,
// s.hearth and s.flash are. Where there is no 3D card all three are one sheet, and it is the page's own canvas.
//
//   stage({ places, ways, wide })
//
// A place is a stop on the page: { size(s), tick(s, dt), draw(c, s), tap(x, y) }. Before it is asked for anything it is
// told where its words are (`words`) and where they leave room (`free`), where the page wants something drawn (`spots`), and how far the page has
// carried it up (`lift`) or has still to go (`below`). A way is a function (c, s, k, places) that draws what is between two of them, k from 0 to 1,
// and `wide` how many metres the window is wide on each of them, for ruler.js.
//
//   s.u        0 at the first place, 1 at the second, and in between on the way
//   s.W, s.H   the size of the window; s.phone is true for a narrow or upright one; s.e is 1 on a middling screen
//   s.pointer  where somebody last tapped, or null
//   s.lamp     [x, y, how strong, how wide it is itself]: where the light is. s.hearth and s.flash are two more. s.rush
//              [x, y, how much] draws everything out from a place, for the falls. All of them are for one picture only,
//              and have to be said again for the next
//
// It keeps the promises that `worlds check` and `worlds time` rely on: "lit" on the page once there is a picture, and with
// ?u=2&warm=20 in the address the world holds still at the third stop and says "ready" in its title.
import { whileVisible } from './visible.js';
import { sceneRatio } from './surface.js';
import { afterTurn, bookmark, holdApp } from './reader.js';
import { GLOW, lamp } from './lamp.js';
import { LIT } from './moods.js';
import { ruler, width } from './ruler.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const upright = matchMedia(
  '(max-width: 30rem), (max-width: 46rem) and (max-aspect-ratio: 6/5), (max-aspect-ratio: 5/6)',
); // the same as in site.css
const ask = new URLSearchParams(location.search);
const MOST = (navigator.deviceMemory ?? 8) <= 4 ? 1.85e6 : 3.15e6; // more pixels than this cost time and show nothing
const SETTLED = 66; // frames after which whatever was begun is there to see
const SAID = 0.76; // how far down the window the scene says something, as in site.css
const SOON = 70; // px of the page in which that comes and goes
const SOFT = 9; // how quickly the picture follows the page
const POINTED = 3.5; // seconds that the light stays where it was sent
const HOPELESS = 0.1; // and longer than this it won't ever get there with the lamp
const SLOW = 0.038; // seconds for a frame: when it takes longer than this, fewer pixels. A phone that saves its battery takes 0.033

export async function stage({ places, ways, wide }) {
  const stops = [...document.querySelectorAll('.stop')],
    all = Object.values(places),
    plates = stops.map((e) => e.querySelector('.plate')),
    size = ruler(document.querySelector('.size')),
    says = [...document.querySelectorAll('.say')].map((e) => ({ e, words: e.firstElementChild, shown: -1 })),
    held = ask.has('u');
  let canvas = document.querySelector('.world'),
    light = null,
    c = null,
    last = 0,
    from = [], // where the page is when a place is reached
    until = [], // and when it is left
    drawn = -1,
    point = null,
    late = 0,
    frames = 0,
    cut = 1;

  const s = {
    stops,
    time: 0,
    u: +(ask.get('u') ?? 0),
    pointer: null,
    still: calm || held, // nothing begins, everything has already happened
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

  /* ---- the sheets ---- */
  const sheet = (how) => document.createElement('canvas').getContext('2d', how);
  async function sheets() {
    s.fire = sheet({ alpha: false });
    try {
      light = ask.has('flat') ? null : await lamp(canvas);
    } catch {
      light = null;
    }
    if (light) {
      c = sheet({ alpha: false });
      s.near = sheet();
      canvas.addEventListener('webglcontextlost', flat, { once: true });
    } else s.near = c = canvas.getContext('2d', { alpha: false }) ?? flat();
  }
  // no lamp, or not any more: a canvas that has had 3D on it can't be painted on, so another one takes its place
  function flat() {
    const other = canvas.cloneNode();
    canvas.replaceWith(other);
    light?.putAway();
    for (const q of [canvas, c?.canvas, s.near?.canvas]) if (q) q.width = q.height = 1;
    canvas = other;
    canvas.addEventListener('click', tapped);
    light = null;
    s.near = c = canvas.getContext('2d', { alpha: false });
    if (s.W) {
      pixels();
      if (calm || held) show();
    }
    return c;
  }

  /* ---- where everything is on the page ---- */
  function measure() {
    const top = (e) => e.getBoundingClientRect().top + scrollY;
    for (const q of says)
      Object.assign(q, { top: top(q.e), tall: q.e.offsetHeight - q.words.offsetHeight, line: s.H * SAID });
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
      place.spots = place.marks.map(({ x, y, r }) => ({ x, y, r }));
      place.scroll = undefined;
      place.tall = s.H + (s.phone ? until[i] - from[i] : 0);
      place.free = room(e);
      const w = e.querySelector('.words').getBoundingClientRect();
      place.words = { x: w.left, y: w.top + scrollY - from[i], w: w.width, h: w.height };
    });
    // all of them, also those nobody has been to: a keyboard may be at the talks before the picture is
    stops.forEach((_, i) => settle(i));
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
    // With software lighting only, pay for extra detail when the
    // picture is still. Coarse uploads keep moving scenes responsive.
    const moving = light?.basic && !s.still;
    const ratio = Math.min(moving ? 1.2 : 2, devicePixelRatio || 1);
    const area = moving ? 450000 : light?.basic ? 870000 : MOST;
    s.sharp = sceneRatio(s.W, s.H, ratio, 1, area, 4096) * cut;
    for (const q of new Set([canvas, c.canvas, s.near.canvas])) {
      const width = Math.round(s.W * s.sharp),
        height = Math.round(s.H * s.sharp);
      if (q.width !== width) q.width = width;
      if (q.height !== height) q.height = height;
    }
    s.fire.canvas.width = light ? Math.ceil(s.W / GLOW) : 1;
    s.fire.canvas.height = light ? Math.ceil(s.H / GLOW) : 1;
    light?.size(s.W, s.H);
  }
  // Remember which paragraph or passage was under the centre of the
  // window. Measure it again after turning, without rebuilding the
  // whole picture when only the browser chrome moves.
  let reading;
  function remember(force = false) {
    if (held) return;
    const center = scrollY + innerHeight * 0.5;
    if (!force && reading?.center === center) return;
    let i = 0;
    while (i + 1 < from.length && center >= from[i + 1]) i++;
    const foot = until[i] + s.H;
    const gap = i + 1 < from.length && center > foot;
    const start = gap ? foot : from[i];
    const end = gap ? from[i + 1] : foot;
    reading = { i, gap, center, fraction: (center - start) / Math.max(1, end - start) };
  }
  function fit() {
    const [W, H] = [innerWidth, canvas.clientHeight || innerHeight];
    if (!W || !H || (s.W === W && s.H === H)) return;
    const ready = !!s.W;
    const turn = reading && W !== s.W;
    s.W = W;
    s.H = H;
    s.phone = upright.matches;
    s.e = s.phone ? Math.min(W / 390, H / 700, 1.9) : Math.max(0.5, Math.min(W / 1440, H / 900));
    pixels();
    measure();
    if (turn) {
      const { i, gap, fraction } = reading;
      const foot = until[i] + s.H;
      const start = gap ? foot : from[i];
      const end = gap ? from[i + 1] : foot;
      const y = start + fraction * (end - start) - innerHeight * 0.5;
      const top = gap ? y : afterTurn(y, stops[i]);
      scrollTo({ top, behavior: 'instant' });
      stops.forEach((_, j) => settle(j));
    }
    all.forEach((p) => p.size(s));
    if (!held) s.u = where();
    remember(true);
    if (ready) {
      if (calm || held) s.run(1);
      else show();
    }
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
    if (place.scroll === scrollY) return place;
    place.scroll = scrollY;
    place.lift = s.phone ? Math.max(0, Math.min(until[i] - from[i], scrollY - from[i])) : 0;
    place.below = Math.max(0, from[i] - scrollY);
    for (let n = 0; n < place.spots.length; n++) place.spots[n].y = place.marks[n].y - scrollY;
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
      s.pointer = point && k <= 0.001 ? [point.x, point.y + (place === places.space ? 0 : place.lift)] : null;
      place.tick(s, dt);
    }
  }
  // what is said on the way comes and goes where it stands, and is never seen passing by
  function speak() {
    for (const q of says) {
      const gone = scrollY + q.line - q.top, // since it got to its place
        shown = Math.min(1, Math.max(0, Math.min(gone + SOON, q.tall - gone + SOON) / SOON));
      // Bring the note in as a whole so even a pause at its edge is legible.
      const read = +(shown > 0.36);
      if (read !== q.shown) q.words.style.opacity = q.shown = read;
    }
  }
  // The picture eases to a halt. The words follow the page immediately.
  // Reserve the bottom for the ruler only while *neither* page is there.
  function readScale() {
    const target = held ? s.u : where(),
      i = Math.floor(target),
      k = target - i;
    const bottom = scrollY + s.H;
    if (k <= 0.02 || k >= 0.98 || bottom < until[i] + s.H + 90 || bottom >= from[i + 1] - 8)
      return size(0, 0);
    size(width(wide[i], k), 1);
  }
  // the light falls on the page's own panels too
  function shine(i) {
    if (!plates[i] || !s.lamp) return;
    const { words, below, lift } = all[i];
    plates[i].style.setProperty('--lx', `${Math.round(s.lamp[0] - words.x)}px`);
    plates[i].style.setProperty('--ly', `${Math.round(s.lamp[1] - words.y - below + lift)}px`);
  }
  function show() {
    drawn = s.u;
    c.setTransform(s.sharp, 0, 0, s.sharp, 0, 0);
    if (light) s.near.setTransform(s.sharp, 0, 0, s.sharp, 0, 0);
    s.fire.setTransform(1 / GLOW, 0, 0, 1 / GLOW, 0, 0);
    s.fire.fillStyle = '#000000';
    s.fire.fillRect(0, 0, s.W, s.H);
    if (light) s.near.clearRect(0, 0, s.W, s.H);
    s.mood = LIT.plain;
    s.lamp = s.hearth = s.flash = s.rush = null;
    const i = Math.min(all.length - 1, Math.floor(s.u + 1e-4)),
      k = s.u - i;
    settle(i);
    speak();
    readScale();
    if (k <= 0.001) {
      all[i].draw(c, s);
      shine(i);
    } else {
      settle(i + 1);
      ways[i](c, s, k, places);
    }
    light?.draw({ back: c.canvas, front: s.near.canvas, glow: s.fire.canvas }, s, s.mood);
  }
  function frame(t) {
    const real = (t - last) / 1000 || 0.016,
      dt = Math.min(0.05, real);
    last = t;
    remember();
    const to = where();
    s.u =
      Math.abs(to - s.u) < 0.0015 || Math.abs(to - s.u) > 1.6
        ? to
        : s.u + (to - s.u) * (1 - Math.exp(-dt * SOFT));
    move(dt);
    show();
    // a tired machine gets fewer pixels, twice at most, and then no lamp. One that can't do it at all gets none at once
    // Count long-running frames, too. Ignore a single loading hitch,
    // but do not leave a software renderer stuck at one frame a second.
    if (++frames > (light?.basic ? 5 : 12))
      late += (Math.min(real, 0.32) - late) * (frames < 40 ? 0.12 : 0.05);
    if (
      (frames > (light?.basic ? 18 : 40) && late > HOPELESS && light) ||
      (frames > 120 && late > SLOW && (cut > 0.55 || light))
    ) {
      const less = !light || (late < HOPELESS && cut > 0.55);
      frames = late = 0;
      if (less) {
        cut *= 0.72;
        pixels();
      } else flat();
      show();
    }
  }

  await sheets();
  const restore = bookmark('.stop', undefined, holdApp());
  document.documentElement.classList.add('lit');
  restore();
  fit();
  addEventListener('resize', fit);
  let long = document.body.offsetHeight;
  new ResizeObserver(() => {
    const height = document.body.offsetHeight;
    if (long === height || !s.W) return;
    long = height;
    measure();
    remember(true);
    if (calm) stillFrame();
  }).observe(document.body);

  let queued = false;
  function stillFrame() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      remember();
      s.u = where();
      if (s.u === drawn) show();
      else s.run(SETTLED);
    });
  }

  // on the canvas itself: an iPhone sends no click to the window for a tap on a picture
  function tapped(e) {
    point = { x: e.clientX, y: e.clientY, left: POINTED };
    const i = Math.round(s.u);
    if (Math.abs(s.u - i) < 0.02) {
      const place = settle(i);
      s.act(() => place.tap?.(e.clientX, e.clientY + (place === places.space ? 0 : place.lift)));
    }
  }
  canvas.addEventListener('click', tapped);

  if (held) {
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
    window.photograph(s.u, +(ask.get('warm') ?? 20));
    document.title += ' ready';
  } else if (calm) {
    s.run(SETTLED);
    addEventListener('scroll', stillFrame, { passive: true });
  } else {
    // Allow only one moving picture in flight. A slower lamp must
    // never leave canvas uploads blocking the next tap or scroll.
    let spin = light?.pace(frame);
    show();
    whileVisible(
      (time) => {
        if (!light && spin) {
          spin.cancel();
          spin = null;
        }
        (spin ?? frame)(time);
      },
      {
        resume(time) {
          last = time;
        },
        pause() {
          spin?.cancel();
        },
      },
    );
  }
  window.world = s;
  return s;
}
