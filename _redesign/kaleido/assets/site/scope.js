/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A kaleidoscope: mirrors, a cap full of things, and your hand on the tube. This file puts the parts together and keeps them going.
//   gl/      the card, and what it is told to do        cap/     what lies in the cap, and how it moves
//   tube/    the mirrors, and the words between them    studio/  the bomb, the apps, Botch and Fetch
import { prepared } from './linking.js';
import { bookmark } from './reader.js';
import { whileVisible } from './visible.js';
import { loaded } from './faces.js';
import { $, spare, band, canvas, pinned, reduced, root, still, stop0, warm, word } from './page.js';
import { clamp, mix, rng, smooth } from './tools.js';
import { card } from './gl/context.js';
import { atlas } from './cap/atlas.js';
import { Chamber } from './cap/chamber.js';
import { fill } from './cap/fill.js';
import { NAME } from './cap/letters.js';
import { RECIPES, setLetter, tilesOf } from './cap/recipes.js';
import { CHARMS } from './studio/charms.js';
import { crew } from './studio/crew.js';
import { showing } from './studio/showing.js';
import { fuse } from './studio/bang.js';
import { extent, mirrors, mirrorsAt, sideways } from './tube/mirrors.js';
import { wordsOf } from './tube/words.js';
import { clockwork, stopOf } from './time.js';
import { drawing, programs } from './draw.js';
import { hands } from './hands.js';
import { buttons } from './tray.js';
import { tiles } from './speller.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';

const MOST = spare || band ? 800000 : 2e6, // points in the window
  CAP = spare || band ? 630000 : 1.65e6; // and in the picture of the cap

// everything the parts share
function shared(g) {
  const hour = new Date().getHours() + new Date().getMinutes() / 60,
    day = pinned || still ? 0.55 : smooth(5, 9, hour) * smooth(20, 16.5, hour),
    secs = $('.stop'),
    cap = new Chamber();
  return {
    g,
    canvas,
    signal: live.signal,
    cap,
    T: cap.all,
    secs,
    ins: secs.map((s) => $('.in', s)[0]),
    hint: $('.hint')[0],
    /* the window */
    W: 0,
    H: 0,
    dpr: 1,
    scale: g.soft && !still && !pinned ? 0.5 : 1,
    uE: [500, 400], // half the picture of the cap
    U: 1, // how big things are
    /* the words, as the tube knows them */
    boxes: [],
    calm: [0, 0, 0, 0],
    print: [100, 100],
    homes: {},
    shown: 1,
    /* the tube */
    picked: -1,
    aim: 0,
    t: 0,
    cur: 0,
    phi: 0,
    om: 0,
    drag: 0,
    dragTo: 0,
    auto: 0,
    idle: 0,
    rush: 0,
    M0: null,
    lamp: 0.6,
    key: [1.18, mix(0.84, 1.02, day), mix(0.52, 0.9, day)],
    /* what can happen to it */
    open: 0,
    openTo: 0,
    fuse: 0,
    flash: 0,
    crack: 0,
    updown: 0,
    extra: 0,
    er: 0,
    /* hands */
    trail: [],
    sheet: { at: [0, 0], to: [0, 0], print: null },
    noise: () => {},
    say: () => {},
  };
}

const live = new AbortController(),
  g = card(canvas);
if (g) {
  const w = shared(g);
  canvas.addEventListener('webglcontextlost', () => plain(w), { once: true });
  try {
    await begin(w);
  } catch (error) {
    plain(w);
    console.info('The kaleidoscope could not start, so the page is showing its words.', error.message);
  }
} else root.classList.remove('js');

function plain(w) {
  if (w.signal.aborted) return;
  live.abort();
  w.sound?.set?.(false, { save: false });
  root.classList.remove('js', 'lit', 'on');
  if (band) return;
  for (const el of w.ins) el.style.removeProperty('opacity');
  const page = w.secs[w.cur];
  (page?.querySelector('.apps') ?? page)?.scrollIntoView({ block: 'center', behavior: 'instant' });
}

// the window has a new size
function fit(w) {
  const W = canvas.clientWidth,
    H = canvas.clientHeight;
  if (!W || !H) return;
  Object.assign(w, { W, H, short: !band && H < 540 && W > H * 1.2 });
  w.phone = (W < 700 || W < H * 0.82) && !band && !w.short;
  // Retain the bright edge of a letter on the smallest glass.
  // A 320px phone at half scale used to get a 160px smear.
  const nominal = Math.min(devicePixelRatio, 2, Math.sqrt(MOST / (W * H)));
  const sharp = Math.min(nominal, Math.max(nominal * w.scale, 254 / Math.min(W, H)));
  if (canvas.width !== Math.round(W * sharp)) canvas.width = Math.round(W * sharp);
  if (canvas.height !== Math.round(H * sharp)) canvas.height = Math.round(H * sharp);
  w.dpr = canvas.width / W;
  w.mid = Math.round(W / 2);
  sideways(w);
  w.my = Math.round(H * (band ? 0.5 : w.phone ? 0.465 : 0.485));
  w.hole = band ? W : w.short ? W * 0.48 : w.phone ? H * 0.6 : Math.min(H * 0.76, W * 0.5);
  w.stopH = w.secs[0]?.getBoundingClientRect().height ?? H;
  root.style.setProperty('--mx', w.mid + 'px');
  root.style.setProperty('--my', w.my + 'px');
  // the picture of the cap is as big as the biggest room between any mirrors
  let [a, b] = [0, 0];
  for (let i = 0; i < Math.max(1, w.secs.length); i++)
    for (const n of band ? [4] : [3, 4, 5, 6, 8, 0]) {
      if (n === 3 && mirrorsAt(w, i) !== 3) continue;
      const size = extent(mirrors(w, i, n).walls);
      a = Math.max(a, size[0]);
      b = Math.max(b, size[1]);
    }
  w.uE = [Math.ceil(a) + 4, Math.ceil(b) + 4];
  const most = g.soft && !pinned && !still ? 3e5 : CAP,
    k = Math.min(w.dpr * 1.5, Math.sqrt(most / (4 * w.uE[0] * w.uE[1]))),
    deep = { mips: true };
  const target = (which, x, y, flags) => {
    const old = w[which];
    if (old?.w === x && old.h === y) return old;
    g.drop(old);
    return g.target(x, y, flags);
  };
  w.cell = target('cell', Math.round(w.uE[0] * 2 * k), Math.round(w.uE[1] * 2 * k), deep);
  w.half = target('half', Math.max(8, w.cell.w >> 1), Math.max(8, w.cell.h >> 1), deep);
  w.view = target('view', canvas.width, canvas.height);
  w.glow = target('glow', Math.max(8, canvas.width >> 2), Math.max(8, canvas.height >> 2), deep);
  for (const s of [w.cell, w.half]) {
    g.onto(s);
    g.gl.clearColor(0, 0, 0, 1);
    g.gl.clear(g.gl.COLOR_BUFFER_BIT);
  }
  w.M0 = null;
}

// Engrave the gems while the driver links the programs. The printed
// page and its selector remain usable until all three are ready.
function engrave(w) {
  const first = [...new Set(band ? word : NAME.first + NAME.last)].map((l) => [l, (b) => setLetter(b, l)]),
    odd = RECIPES.filter(([n]) => !band || /cog|wire|foil|feather|moon/.test(n)),
    glyphs = band ? [] : [...CHARMS, ...tilesOf(tiles)];
  w.atlas = atlas(g, [...first, ...glyphs, ...odd]);
  return new Promise((resolve, reject) => {
    const { signal } = w;
    signal.addEventListener('abort', resolve, { once: true });
    whileVisible(
      () => {
        try {
          const until = performance.now() + 5;
          do {
            w.atlas.bake(1);
          } while (w.atlas.left && performance.now() < until);
          if (w.atlas.left) return;
          signal.removeEventListener('abort', resolve);
          resolve();
        } catch (error) {
          reject(error);
        }
        return false;
      },
      { signal },
    );
  });
}
async function begin(w) {
  const P = programs(g);
  await Promise.all([
    loaded,
    prepared(
      g.gl,
      Object.values(P).map((x) => x.p),
    ),
    engrave(w),
  ]);
  if (w.signal.aborted) return;
  Object.values(P).forEach(g.use);
  const restore = band || pinned ? null : bookmark();
  root.classList.add('js');
  fit(w);
  if (!w.W) {
    root.classList.remove('js');
    return;
  }
  restore?.((i) => scrollTo({ top: i * w.stopH, behavior: 'instant' }));
  open(w, P);
}

function open(w, P) {
  const r = rng(11);
  w.words = wordsOf(w);
  Object.assign(w, drawing(w, P));
  fill(w.cap, band ? 0.53 : spare ? 0.63 : w.phone || w.short ? 0.74 : 1, band ? word : undefined);
  for (const t of w.T) {
    t.x = (r() * 2 - 1) * w.uE[0] * 0.7;
    t.y = (r() * 2 - 1) * w.uE[1] * 0.55;
  }
  w.turn = (d) => {
    w.dragTo = Math.round((w.dragTo + d) * 1e6) / 1e6;
    w.idle = 0;
    if (!still) return;
    w.drag = w.dragTo;
    w.redraw();
  };
  if (!band) {
    w.crew = crew(w);
    showing(w);
    fuse(w);
    buttons(w);
    w.sound = new Sound(plan);
    w.noise = (name, how) => w.sound.play(name, how);
  }
  const advance = clockwork(w);
  w.settle = (n) => {
    for (let i = 0; i < n; i++) advance(0.04);
  };

  root.classList.add('lit');
  advance(0);
  for (const t of w.T) {
    t.s = t.size;
    if (t.home) Object.assign(t, { x: t.home.x, y: t.home.y, a: t.home.a || 0 });
  }
  w.settle(spare ? 22 : still ? 34 : pinned ? 100 : 52);
  w.render();
  root.classList.add('on');
  if (!band) {
    w.snap = (i) => {
      scrollTo({ top: i * w.stopH, behavior: 'instant' });
      w.drag = w.dragTo = w.auto = 0;
      advance(0);
    };
    hands(w);
  }
  addEventListener('resize', () => resized(w, advance), { signal: w.signal });
  photographs(w, advance);
  run(w, advance);
}

function resized(w, advance) {
  // the bar of a phone comes and goes: that is not a new size
  if (canvas.clientWidth === w.W && Math.abs(canvas.clientHeight - w.H) <= 130) return;
  const u = w.fraction ?? w.cur;
  fit(w);
  if (!band) scrollTo({ top: u * w.stopH, behavior: 'instant' });
  advance(0);
  if (still) w.settle(spare ? 10 : 17);
  w.render();
}

function run(w, advance) {
  if (pinned) {
    canvas.style.transition = 'none';
    if (band) window.world.run(8);
    else window.photograph(stop0, warm);
    document.title += ' ready';
    return;
  }
  let waiting = 0,
    posed = 0;
  w.redraw = (steps) => {
    if (typeof steps === 'number') posed = Math.max(steps, posed);
    if (waiting || w.signal.aborted) return;
    waiting = requestAnimationFrame(() => {
      waiting = 0;
      if (w.signal.aborted) return;
      const there = Math.round(stopOf(w)) === w.cur;
      advance(there ? 0.02 : 0);
      // A stop change fits the name, figures and tile row directly. Give
      // the loose stones only a short settling pass around those shapes.
      if (!there) posed = spare ? 10 : 17;
      if (posed) w.settle(posed);
      posed = 0;
      w.render();
      w.render(); // the stones see each other as they were a picture ago
    });
  };
  if (still) {
    if (!band) addEventListener('scroll', w.redraw, { passive: true, signal: w.signal });
    w.redraw();
    return;
  }
  let before = performance.now(),
    late = 0;
  // a card that cannot keep up gets a smaller picture
  const keepUp = (secs) => {
    if (secs > 1.5) return;
    late = secs > 1 / 36 ? late + Math.min(secs, 0.5) : Math.max(0, late - secs * 0.5);
    if (late <= 1.5 || w.scale <= 0.5) return;
    late = -2;
    w.scale = Math.max(0.5, w.scale * 0.8);
    fit(w);
    advance(0);
  };
  const frame = (now) => {
    const secs = Math.max(0, now - before) / 1000;
    before = now;
    keepUp(secs);
    advance(clamp(secs, 0, 0.05));
    w.render();
  };
  whileVisible(frame, {
    signal: w.signal,
    target: band ? canvas : null,
    resume(time) {
      before = time;
    },
  });
}

// for photographs and tests
function photographs(w, advance) {
  if (reduced && !pinned) return;
  w.run = (n) => {
    for (let i = 0; i < n; i++) {
      advance(0.05);
      if (i > n - 3) w.render();
    }
  };
  window.world = w;
  window.photograph = (u, n = 20) => {
    scrollTo({ top: u * w.stopH, behavior: 'instant' });
    w.settle(110);
    w.run(Math.max(3, n));
  };
}
