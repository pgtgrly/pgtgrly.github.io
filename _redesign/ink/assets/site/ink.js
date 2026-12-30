/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sheets, one after another: how the scroll washes one into the next, when they are painted, and how much a slow machine is
// spared. What is on them: landscapes.js, studio.js, pond.js. The words: writing.js. The water: water.js. The hand: hand.js.
import { Water } from './water.js';
import { Sheet, clamp } from './paint.js';
import { loaded } from './faces.js';
import { $, $$, INKS, MOODS, page, pt, query, root } from './page.js';
import { runs, wrap, write } from './writing.js';
import { bioSheet, endSheet, jobSheet, nameSheet, strip } from './landscapes.js';
import { postsSheet } from './pond.js';
import { makeStudio } from './studio.js';
import { makeHand } from './hand.js';
await loaded;

import { bookmark, readingApp } from './reader.js';
import { passages } from './paper.js';
const STUDIO = 2; // which of the sheets is the studio's
// how many dots to paint: a machine that can't keep up goes on to the next
const CAPS = [2.6e6, 1.7e6, 1.0e6, 0.62e6, 0.36e6];

export async function start(fonts) {
  const cv = $('.water'),
    band = cv.hasAttribute('data-band'),
    pinned = query.has('u') || query.has('still'), // for photographs
    w = new Water(cv, {}),
    cache = new Map(),
    live = { A: new Sheet(), B: new Sheet() },
    main = $('main'),
    secs = band ? [] : $$('main > section'),
    picture = () => ({ width: cv.width, height: cv.height, k: w.k });
  const gl = w.gl,
    card = gl.getExtension('WEBGL_debug_renderer_info');
  const soft = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  );
  const memory = navigator.deviceMemory ?? 8;
  const light = root.hasAttribute('data-low-power') || (soft && !pinned);
  const base = light
    ? CAPS.length - 1
    : soft || memory <= 2
      ? 2
      : memory <= 4 || matchMedia('(pointer:coarse)').matches
        ? 1
        : 0;
  w.setQuick(query.has('quick') || base > 1);
  let level = base,
    blasts = 0,
    wet = false,
    pos = 0,
    want = 0,
    rest = 0,
    flight = null,
    slots = { A: null, B: null },
    pin = query.has('u') ? +query.get('u') || 0 : null,
    dirty = 0,
    VH = 0; // how high the window is, without the bars a phone slides in and out
  // Leave the name on dry paper until the water is ready to carry it.
  await Promise.all([fonts, w.prepare()]);
  const restore = band ? null : bookmark('main > section');
  if (!band) root.classList.add('js');
  secs.forEach(wrap);
  const paper = passages(secs);
  const noise = (what) => document.dispatchEvent(new CustomEvent('noise', { detail: what })); // sound/along.js plays it
  const studio = band ? null : makeStudio(w, picture, noise);
  const SCENES = band ? [strip()] : [nameSheet, bioSheet, studio.sheet, jobSheet, postsSheet, endSheet];

  // ---- keeping sheets ready
  const forget = (s) => {
    for (const sheet of s.sheets) sheet.release(w.gl);
    for (const [cv] of s.words) cv.width = cv.height = 0;
  };
  const spec = (i, m = page.mood) => {
    const key = i + '/' + m;
    let s = cache.get(key);
    if (!s) {
      const M = MOODS[m],
        S = new Sheet(),
        B = new Sheet(),
        was = page.mood;
      page.mood = m;
      const sc = SCENES[i],
        tx =
          secs[i] && !(page.column && secs[i].querySelector('.passage'))
            ? write((sc.runs ?? runs)(secs[i]), S, B, picture())
            : [];
      for (const p of B.parts) p.add = 2;
      const sheets = sc.build(M, S, B);
      page.mood = was;
      for (const h of sheets) h.T = 1e6;
      s = {
        i,
        m,
        key,
        sheets,
        words: tx,
        live: sc.live && ((S, e) => sc.live(S, e)),
      };
      // Keep both sheets in the wash and two neighbours, independent
      // of how many colours of ink have been mixed.
      if (cache.size >= (light ? 3 : 4))
        for (const old of cache.values()) {
          if (old === slots.A || old === slots.B) continue;
          cache.delete(old.key);
          forget(old);
          break;
        }
      cache.set(key, s);
    }
    return s;
  };
  const put = (slot, s) => {
    if (slots[slot] === s) return;
    const other = slot === 'A' ? 'B' : 'A';
    if (slots[other] === s) {
      w.trade();
      [slots.A, slots.B] = [slots.B, slots.A];
      return;
    }
    w.layer(slot, s.sheets, 1e6, s.words);
    w[slot === 'A' ? 'liveA' : 'liveB'] = 0;
    slots[slot] = s;
  };
  // Arrival and interrupted washes both settle on the destination.
  // The two framebuffers may have just been replaced by a resize.
  const land = () => {
    put('A', slots.B ?? spec(flight.to));
    pos = flight.to;
    flight = null;
    w.blast = [0, 0, 0];
    w.tau = w.last = 0;
    w.gain = 1;
  };
  const alive = (slot, dt) => {
    const s = slots[slot];
    if (!s?.live) return;
    const S = live[slot].clear();
    S.T = 1e6;
    // what moves is painted on the sheet it is handed. A scene may add sheets of its own, and words that are still soaking in
    const more = s.live(S, { t: page.time, dt, M: MOODS[s.m], m: s.m, old: flight?.blast && slot === 'A' });
    w.layer('L' + slot, more?.sheets ?? [S], 1e6, more?.set, more?.soak);
  };

  const N = SCENES.length,
    stops = () => secs.map((s, i) => (i === N - 1 ? root.scrollHeight - VH : s.offsetTop)),
    scrollU = () => {
      if (band) return 0;
      const y = scrollY,
        st = stopsNow;
      let i = 0;
      while (i < N - 2 && y >= st[i + 1]) i++;
      const from = st[i] + paper.length[i];
      return clamp(i + Math.max(0, y - from) / Math.max(1, st[i + 1] - from), 0, N - 1);
    };
  let stopsNow = [0];
  // Set the type and the reading position before requesting new GPU storage.
  const fitPaper = (cw, ch) => {
    page.W = cw;
    page.H = ch;
    VH = innerHeight;
    page.tall = cw / ch < 0.95;
    root.classList.toggle('tall', page.tall);
    if (!band) {
      page.column = page.tall ? cw < 350 || VH < 728 : cw < 950 || VH < 768;
      root.classList.toggle('column', page.column);
      // Keep a clear margin for every 46px link inside the round brushstroke.
      page.split = page.column || (page.tall && (cw < 380 || cw / ch < 0.4 || cw / ch > 0.54));
      root.classList.toggle('split-end', page.split);
      studio.snug();
      paper.layout(page.column);
      stopsNow = stops();
      paper.update(stopsNow);
    }
  };
  const fitWater = () => {
    const { W: cw, H: ch } = page;
    const k = Math.min(devicePixelRatio || 1, 2.5, Math.sqrt(CAPS[level] / (cw * ch)));
    w.setQuick(query.has('quick') || level > 1);
    w.size(cw, ch, k);
    root.classList.toggle('coarse', k < 0.85);
    slots = { A: null, B: null };
    for (const old of cache.values()) forget(old);
    cache.clear();
    if (!band) {
      here.now = null;
      if (flight) land();
    }
  };
  const fit = () => {
    const cw = cv.clientWidth,
      ch = cv.clientHeight;
    if (!cw || !ch) return false;
    fitPaper(cw, ch);
    fitWater();
    return true;
  };
  const protect = () =>
    w.protect(
      page.column && $('.here .passage')
        ? []
        : $$('.here .pr:not(.big1)').flatMap((e) => [...e.getClientRects()]),
    );
  const here = (i) => {
    if (here.now === i) return;
    here.now = i;
    secs.forEach((s, j) => s.classList.toggle('here', j === i));
    root.classList.toggle('dark', !!SCENES[i]?.sky);
    protect();
  };
  const theme = () => {
    const M = MOODS[page.mood];
    root.style.setProperty('--ink', M.ink);
    root.style.setProperty('--link', M.acc);
    w.tint = M.tint;
    w.fall = M.fall;
  };

  // ---- what the buttons do
  const act = studio?.act ?? {};
  const blow = () => {
    const b = studio.bomb,
      from = spec(STUDIO, page.mood);
    page.mood = (page.mood + 1) % MOODS.length;
    blasts++;
    wet = true;
    const word = studio.shuffle();
    theme();
    const to = spec(STUDIO, page.mood);
    put('A', from);
    put('B', to);
    flight = { t: 0, d: 3.2, to: STUDIO, blast: 1 };
    w.blast = [b[0] / page.W, 1 - b[1] / page.H, 1];
    w.seed = [Math.random(), Math.random(), Math.random(), Math.random()];
    w.tau = w.last = 0;
    for (let i = 0; i < 24; i++) {
      const a = i * 2.4,
        l = b[2] * (0.35 + 0.9 * Math.random());
      fall.push({
        x: b[0] + Math.cos(a) * l,
        y: b[1] + Math.sin(a) * l,
        r: b[2] * (0.05 + 0.13 * Math.random()),
        c: INKS[(i + blasts) % 5],
        t: -0.012 * i,
        dx: Math.cos(a),
        dy: Math.sin(a),
        v: b[2] * 9,
      });
    }
    w.ring(b[0], b[1], 1.6);
    const up = MOODS[page.mood].fall < 0;
    $('.s-studio [role=status]').textContent =
      `The ink has changed colour${up ? ', and it floats up now' : ''}.` +
      (word ? ` The letters say ${word}.` : '');
  };

  // is there something to read here? a drop spreads and sinks, so it looks a little to the sides and some way down
  const onWords = (x, y) =>
    $$('.here :is(p, h2, h3, a, button)').some((e) => {
      const b = e.getBoundingClientRect();
      return b.width && x > b.left - 46 && x < b.right + 46 && y > b.top - 100 && y < b.bottom + 20;
    });
  const fall = [];
  let auto = 2.2,
    lastY = 0,
    idle = 9;
  const advance = (dt, elapsed = dt) => {
    page.time += dt;
    if (page.time > pt.until) pt.in = 0;
    const y = scrollY;
    idle = Math.abs(y - lastY) > 0.5 ? 0 : idle + elapsed;
    lastY = y;
    want = pin ?? scrollU();
    if (pin === null && idle > 0.16) want = Math.round(want);
    if (page.still && pin === null) want = Math.round(want);
    studio?.advance(dt, Math.round(pos) === STUDIO);
    if (studio?.burn(dt) && Math.abs(pos - STUDIO) < 0.05) blow();
    if (flight) {
      flight.t += flight.blast ? dt : elapsed;
      const k = page.still ? 1 : clamp(flight.t / flight.d);
      w.tau = flight.blast ? 1 - Math.pow(1 - k, 1.7) : k * k * (3 - 2 * k);
      if (k >= 1) land();
      here(flight ? (flight.blast || k > 0.55 ? flight.to : -1) : Math.round(pos));
      w.gain = flight?.blast ? 1 + 0.55 * Math.exp(-flight.t * 7) : 1;
    } else {
      if (!page.still && Math.abs(want - pos) > 1.3 && pin === null) {
        const f = Math.round(pos),
          to = Math.round(want);
        put('A', spec(f));
        put('B', spec(to));
        w.tau = w.last = 0;
        flight = { t: 0, d: 0.32, to };
        w.seed = [Math.random(), Math.random(), Math.random(), Math.random()];
      } else if (pin !== null || page.still) pos = want;
      else pos += (want - pos) * (1 - Math.exp(-elapsed * 15));
      if (!flight) {
        if (Math.abs(want - pos) < 0.0015) pos = want;
        const i = Math.min(N - 1, Math.floor(pos + 1e-4)),
          f = clamp(pos - i);
        put('A', spec(i));
        // Keep the letters dry for most of each sheet. The wash belongs
        // in the short distance between two sheets.
        const tau = clamp((f - 0.35) / 0.3);
        if (i !== advance.i) {
          advance.i = i;
          w.last = tau;
          if (tau <= 0) w.seed = [Math.random(), Math.random(), Math.random(), Math.random()];
        }
        if (tau > 0 && i < N - 1) put('B', spec(i + 1));
        w.tau = tau;
        here(tau < 0.1 ? i : tau > 0.93 ? i + 1 : -1);
      }
    }
    const settled = !flight && (w.tau <= 0 || w.tau >= 1);
    rest = settled ? rest + dt : 0;
    w.rinse = settled ? Math.max(14 * Math.max(0, 1 - rest / 0.75), studio?.rinse ?? 0) : 0;
    w.keep = settled && Math.round(pos) === 0 && !pt.used ? 0.1 : 0.02;
    // a drop falls now and then, on its own
    if (settled && !page.still && rest > 1) {
      auto -= dt;
      if (auto < 0) {
        auto = 5 + Math.random() * 5;
        const sc = SCENES[Math.round(pos)],
          [x, y, c] = sc.spots[Math.floor(Math.random() * sc.spots.length)],
          X = page.W * (x + (Math.random() - 0.5) * 0.06),
          Y = page.H * (y + (Math.random() - 0.5) * 0.05);
        if (!onWords(X, Y))
          fall.push({
            x: X,
            y: Y,
            r: Math.min(page.W, page.H) * (0.012 + 0.01 * Math.random()),
            c: [MOODS[page.mood].INK, MOODS[page.mood].SEA, MOODS[page.mood].sun][c],
            t: 0,
          });
      }
    }
    // wet letters run: a thread of ink lets go here and there, sinks and curls
    if (!page.still && !flight && w.tau <= 0.0 && rest > 0.4) {
      const L = SCENES[Math.round(pos)].leak;
      L?.forEach(([x, y, c, r], n) => {
        const g = Math.sin(page.time * 0.43 + n * 2.1) + 0.35 * Math.sin(page.time * 1.7 + n);
        if (g > 0.28)
          w.drop(
            x + Math.sin(page.time * 5.1 + n) * r * 0.5,
            y,
            r * (0.7 + 0.3 * Math.sin(page.time * 9)),
            [MOODS[page.mood].INK, MOODS[page.mood].SEA, MOODS[page.mood].sun][c],
            0.55,
            0.1,
          );
      });
    }
    for (const f of fall) {
      if (f.v) {
        if (f.t >= 0 && f.t < 0.16) {
          w.drop(f.x, f.y, f.r, f.c, 0.9, 0.4);
          w.poke(f.x, f.y, f.dx * f.v, f.dy * f.v, f.r * 2.2);
          f.x += f.dx * f.v * dt;
          f.y += f.dy * f.v * dt;
        }
      } else {
        if (f.t === 0) w.ring(f.x, f.y, 0.8);
        if (f.t < 0.22) w.drop(f.x + Math.sin(f.t * 40) * f.r * 0.3, f.y, f.r, f.c, 0.8, 0.8);
      }
      f.t += dt;
    }
    while (fall.length && fall[0].t > 0.22) fall.shift();
  };
  const draw = (dt) => {
    alive('A', dt);
    if (w.tau > 0) alive('B', dt);
    {
      const h = clamp(dt, 0.001, 0.04);
      w.lag = Math.max(1, dt / h);
      w.step(h);
    }
    w.show();
  };

  // ---- tap a sheet or a button
  const go = (i, target) => scrollTo({ top: paper.read(i, target), behavior: 'instant' });
  if (!band) {
    makeHand(cv, {
      water: w,
      sky: () => !!SCENES[Math.round(pos)].sky,
      wake: () => wake(),
      touch: (x, y) => SCENES[Math.round(pos)].touch?.(x, y),
    });
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-do]');
      if (!b) return;
      act[b.dataset.do]?.();
      wake();
    });
    studio.request = () => {
      if (page.still) dirty = 1;
      next();
    };
    studio.changed = () => {
      // A new drawing takes the chosen colour immediately, even when
      // the previous fuse has only just burst.
      if (flight?.blast) land();
      if (wet) {
        wet = false;
        fall.length = 0;
        w.blot();
      }
      if (page.column) {
        paper.layout(true, STUDIO);
        stopsNow = stops();
        paper.update(stopsNow);
        if (here.now === STUDIO && secs[STUDIO].contains(document.activeElement))
          go(STUDIO, document.activeElement);
      }
      if (here.now === STUDIO) protect();
      if (page.still) dirty = 0;
    };
    document.addEventListener('focusin', (e) => {
      const i = secs.indexOf(e.target.closest('main > section'));
      if (i >= 0 && (paper.length[i] || Math.round(pin ?? want) !== i) && e.target.matches(':focus-visible'))
        go(i, e.target);
    });
    $('.skip').addEventListener('click', (e) => {
      e.preventDefault();
      main.focus({ preventScroll: true });
      go(1);
    });
  } else {
    // the strip on the other pages is a picture with a page around it: a press lets one drop fall
    const place = (e) => {
      const b = cv.getBoundingClientRect();
      Object.assign(pt, { x: e.clientX - b.left, y: e.clientY - b.top, in: 1 });
    };
    cv.addEventListener('click', (e) => {
      place(e);
      pt.c = (pt.c + 1) % INKS.length;
      fall.push({ x: pt.x, y: pt.y, r: page.H * 0.035, c: INKS[pt.c], t: 0 });
      wake();
    });
  }

  // ---- running
  let raf = 0,
    was = 0,
    slow = 0,
    seen = true;
  const busy = () => !document.hidden && seen;
  const loop = (now) => {
    raf = 0;
    // A frame queued before a rotation must not interpret the browser's
    // newly clamped offset against the old sheet lengths.
    if (!busy() || turn) return;
    const gap = Math.max(0, now - was);
    was = now;
    if (!page.still && !window.loading?.walking && (gap < 1500 || soft)) {
      if (gap > 34) slow += gap > 400 ? 9 : gap > 90 ? 3 : 1;
      else slow = Math.max(0, slow - 0.35);
    }
    const dt = clamp(gap / 1000, 0.001, level > 1 ? 0.3 : 0.05);
    if (slow > 14 && level < CAPS.length - 1) {
      level = gap > 400 ? CAPS.length - 1 : level + 1;
      slow = -20;
      fit();
    }
    advance(dt, gap / 1000);
    draw(dt);
    next();
  };
  const next = () => {
      if (raf || !busy() || pinned || (page.still && !dirty)) return;
      if (page.still) dirty--;
      raf = requestAnimationFrame(loop);
    },
    wake = () => {
      if (page.still) dirty = light ? 2 : 4;
      next();
    };
  document.addEventListener('visibilitychange', () => {
    was = performance.now();
    next();
  });
  if (band)
    new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      was = performance.now();
      next();
    }).observe(cv);
  let turn = 0;
  const paintTurn = () => {
    turn = 0;
    fitWater();
    advance(0.001);
    draw(0.001);
    next();
  };
  const resize = () => {
    const cw = cv.clientWidth,
      ch = cv.clientHeight;
    if (!cw || !ch || !page.W) return;
    if (cw === page.W && Math.abs(ch - page.H) < 2) {
      if (VH === innerHeight) return;
      VH = innerHeight;
      if (!band) {
        if (page.column) paper.layout(true);
        stopsNow = stops();
        paper.update(stopsNow);
      }
      return;
    }
    const i = here.now >= 0 && here.now != null ? here.now : Math.round(pos);
    fitPaper(cw, ch);
    if (band || pinned) return paintTurn();
    // Browser chrome changes only the height. A turn changes the whole
    // sheet. Keep its caption and selected control in place as it turns.
    pos = i;
    here(i);
    go(i, readingApp(false) ?? document.activeElement);
    if (page.column) paper.lift();
    if (!turn) turn = requestAnimationFrame(paintTurn);
  };
  if (!band && !pinned) addEventListener('resize', resize);
  new ResizeObserver(resize).observe(cv);
  cv.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    cancelAnimationFrame(raf);
    cancelAnimationFrame(turn);
    raf = 1;
    root.classList.remove('js', 'lit');
  });
  addEventListener(
    'scroll',
    () => {
      if (page.column) paper.lift();
      if (page.still) {
        if (here.now === Math.round(scrollU())) return;
        dirty = 1;
        next();
      } else wake();
    },
    { passive: true },
  );
  if (!fit())
    await new Promise((r) => {
      const t = setInterval(() => {
        if (fit()) {
          clearInterval(t);
          r();
        }
      }, 200);
    });
  restore?.((i, _el, target) => go(i, target));
  if (page.column) paper.lift();
  theme();
  pos = pin ?? Math.round(scrollU());

  const show = (u, warm = 20) => {
    const i = Math.floor(u),
      f = u - i;
    if (pinned && !band && stopsNow[i] != null) {
      const top = stopsNow[i] + f * ((stopsNow[i + 1] ?? stopsNow[i]) - stopsNow[i]);
      scrollTo({ top, behavior: 'instant' });
    }
    pin = i;
    advance.i = -1;
    advance(0.001);
    page.time = Math.max(page.time, 1.2);
    if (f > 0.02)
      for (let j = 1; j <= warm; j++) {
        pin = i + f * Math.min(1, j / (warm * 0.85));
        advance(0.04);
        alive('A', 0.04);
        if (w.tau > 0) alive('B', 0.04);
        w.step(0.04);
      }
    else
      for (let j = 0; j < Math.min(warm, 12); j++) {
        advance(0.05);
        w.step(0.04);
      }
    pin = u;
    draw(0.02);
    w.gl.finish();
  };
  if (pinned) {
    if (pin !== null) stopsNow = stops();
    show(pin ?? scrollU(), +query.get('warm') || 24);
    if (query.has('still') && !query.has('u'))
      addEventListener(
        'scroll',
        () => {
          pin = Math.round(scrollU());
          advance(0.01);
          draw(0.01);
        },
        { passive: true },
      );
  } else {
    advance(0.016);
    draw(0.016);
    if (page.still) {
      dirty = light ? 0 : 1;
    }
    was = performance.now();
    next();
  }
  window.world = {
    w,
    run: (n) => {
      for (let i = 0; i < n; i++) {
        advance(0.05);
        if (i < n - 1) w.step(0.04);
        else draw(0.04);
      }
      w.gl.finish();
    },
    act,
    get pos() {
      return pos;
    },
    get level() {
      return level;
    },
    get mood() {
      return page.mood;
    },
    set mood(m) {
      page.mood = m;
      theme();
      slots = { A: null, B: null };
    },
    studio,
  };
  window.photograph = (u, warm = 24) => {
    show(u, warm);
    return [(live.A.n / 3) | 0, 60];
  };
  root.classList.add('ready', 'lit');
  if (pinned) {
    await new Promise((r) => setTimeout(r, 60));
  }
  document.title += ' ready'.repeat(pinned || query.has('ready') ? 1 : 0);
}
