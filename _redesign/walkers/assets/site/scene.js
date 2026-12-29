/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A long hall with treadmills in it. Scrolling walks you along the wall; the notices are pinned to it.
import { bookmark, readingApp } from './reader.js';
import { paced } from './surface.js';
import { whenVisible } from './visible.js';
import { prepared } from './linking.js';
import { gl, open, soft, clamp, mix, smooth } from './walk/gl.js';
import { Hall } from './walk/hall.js';
import { Runner, TINTS, row, wide } from './walk/runner.js';
import { nameLines } from './kit/strokes.js';
import { School, first, child, rng } from './walk/learn.js';
import READY, { TOGETHER } from './walk/school.js';
import { LEARNED, face } from './walk/crew.js';
import { apps } from './apps.js';
import { Mould } from './walk/mould.js';
import { speller, tiles as spelt } from './speller.js';
const root = document.documentElement,
  $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  q = new URLSearchParams(location.search),
  pinned = q.has('u'),
  reduce = matchMedia('(prefers-reduced-motion: reduce)'),
  title = document.title,
  FAR = 15;
const canvas = $('.view'),
  lifetime = new AbortController(),
  { signal } = lifetime;
let still = reduce.matches || q.has('still');
open(canvas);
canvas.addEventListener(
  'webglcontextlost',
  () => {
    const restore = bookmark();
    lifetime.abort();
    root.classList.remove('deep', 'lit', 'calm');
    root.classList.add('flat');
    restore();
  },
  { once: true },
);
const hall = new Hall(),
  stops = $$('.stop'),
  texts = stops.map((s) => s.querySelector('.text')),
  brief = $('.studio .brief'),
  feature = $('.studio .feature'),
  note = $('[data-note]'),
  intro = note.textContent,
  N = stops.length,
  LINES = nameLines({ narrow: false }),
  NAME = [...LINES.join('')];
let W = 0,
  H = 0,
  K = 1,
  res = 1,
  slim = false,
  tops = [],
  pos = 0,
  t = 0,
  last = 0,
  frame = 0,
  seat = [],
  split = false,
  short = false,
  prefix = 0,
  column = 0,
  side = 0,
  pace = 16,
  settle = 0,
  shake = 0;
const cam = { x: 0, s: 100, f: 0.86 };
const made = (l, k = 0) => {
  const v = READY[l];
  return v ? Float32Array.from(v[k % v.length]) : null;
};

/* ---- school ---- */
const KEY = 'walkers-school-1',
  pupils = new Map(),
  book = (() => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch {
      return {};
    }
  })();
let school = null,
  keep = 0,
  lessons = 0,
  release = 0;
function save() {
  if (!keep) return;
  clearTimeout(keep);
  keep = 0;
  try {
    localStorage.setItem(KEY, JSON.stringify(book));
  } catch {
    /* private window */
  }
}
const ask = (list, more) => school?.postMessage({ want: list, ...more });
function heard({ data: m }) {
  if (still || document.hidden || signal.aborted) return;
  const r = pupils.get(m.id);
  if (m.id === 'crowd') {
    crowd.news = m;
    return;
  }
  if (!r) return;
  r.learn(m.best[0].g, m.gen, m.best[0].far);
  if (m.id[0] === 'n') {
    trace = null;
    r.log = (r.log || []).concat(+m.best[0].far.toFixed(2));
    if (r.log.length > 160) r.log = r.log.filter((_, i) => i % 2);
    book[m.id] = {
      gen: m.gen,
      log: r.log,
      best: m.best.map((b) => ({
        ...b,
        g: Array.from(b.g, (v) => +v.toFixed(3)),
        score: +b.score.toFixed(3),
        far: +b.far.toFixed(2),
      })),
    };
    clearTimeout(keep);
    keep = setTimeout(save, 1500);
  }
  report();
}
function report() {
  if (still && q.has('still')) return;
  if (still) {
    note.textContent = 'These jelly letters stand still when you choose less motion.';
    return;
  }
  const n = NAME.map((_, i) => book['n' + i]).filter(Boolean);
  if (!n.length) {
    note.textContent = intro;
    return;
  }
  const best = n.reduce((a, b) => (b.best[0].far > a.best[0].far ? b : a)),
    i = NAME.findIndex((_, k) => book['n' + k] === best),
    goes = n.reduce((a, b) => a + b.gen * 24, 0);
  note.textContent = `The letters have tried to walk ${goes.toLocaleString('en')} times, and ${NAME[i]} leads at ${best.best[0].far.toFixed(1)} metres in five seconds.`;
}

/* ---- the sets along the hall ---- */
const name = NAME.map(
    (l, i) =>
      new Runner(l, {
        tint: TINTS[i],
        id: 'n' + i,
        wait: 2 + i * 0.12,
        genes: book['n' + i] ? Float32Array.from(book['n' + i].best[0].g) : null,
      }),
  ),
  // the short word knows how to walk already. The letters that come later learn it while you watch
  tiles = spelt.map(
    ({ letter, i, late }) =>
      new Runner(letter, {
        tint: TINTS[[0, 2, 4, 5, 9][i % 5]],
        id: 't' + i,
        genes: late ? null : made(letter),
        wait: 0.4 + i * 0.2,
      }),
  ),
  learners = tiles.filter((r, i) => spelt[i].late || !made(spelt[i].letter)),
  // Botch and Fetch have finished school, and keep the bomb company
  crew = [
    new Runner('botch', {
      tint: [0.98, 0.66, 0.16],
      id: 'c0',
      genes: Float32Array.from(LEARNED.botch),
      wait: 0.6,
    }),
    new Runner('fetch', {
      tint: [0.24, 0.66, 0.64],
      id: 'c1',
      genes: Float32Array.from(LEARNED.fetch),
      wait: 0.3,
    }),
  ],
  bomb = new Runner('*', { tint: [0.42, 0.44, 0.6], id: 'b', genes: made('*'), rate: 0.8 }),
  talk = [...'TALKS'].map(
    (l, i) =>
      new Runner(l, { tint: TINTS[(i * 2) % 10], id: 'k' + i, genes: made(l, 1), wait: 0.3 + i * 0.15 }),
  ),
  pen = new Runner('W', { tint: [0.36, 0.58, 0.9], id: 'w', genes: made('W') }),
  run = NAME.map(
    (l, i) =>
      new Runner(l, {
        tint: TINTS[i],
        id: 'r' + i,
        genes: TOGETHER[i] ? Float32Array.from(TOGETHER[i]) : made(l),
        wait: 1,
      }),
  );
name.forEach((r, i) => {
  r.log = book['n' + i]?.log || [];
});
for (const r of [...name, ...learners, ...talk]) pupils.set(r.id, r);
let follow = 0;
const crowd = { all: [], t: 0, lead: null, news: null, heat: 0, back: 0, trail: [] },
  burst = { t: -1, fuse: -1, drops: [] },
  ink = [[], [], []],
  game = { on: false, t: 0 };
let own = null;
const local = () => {
  own ||= new School(crowd.all[0]?.p || new Runner('A').p, 5);
  let tries;
  const until = performance.now() + (pinned ? 900 : 60);
  do tries = own.next({}, 4);
  while (performance.now() < until && own.gen < 9);
  return { gen: own.gen, tries };
};
function warmUp() {
  const r = rng(5),
    parent = made('A'),
    p = crowd.all[0]?.p || new Runner('A').p;
  return {
    gen: 0,
    tries: Array.from({ length: 24 }, (_, i) => ({
      g: parent && i < 8 ? (i ? child(parent, null, r, 1) : parent) : first(p, r, 0.22),
    })),
  };
}
const newHeat = () => {
  // Before the worker's first heat there are already 24 pupils ready
  // for the starting line. Do not train a whole generation on the UI thread.
  const m = crowd.news || (pinned ? local() : warmUp()),
    made_ = m?.tries || Array.from({ length: 24 }, () => ({ g: null }));
  crowd.all = made_.slice(0, soft ? 14 : 24).map((g, i) => {
    const r = crowd.all[i] || new Runner('A', { tint: TINTS[2] });
    r.b.stand(0);
    r.shared = true;
    r.roll = 0;
    r.x = 0;
    r.y = 0;
    r.state = 'go';
    r.since = 0;
    r.from = 0;
    r.out = false;
    if (g.g) r.wear(g.g);
    r.b.t = 0;
    return r;
  });
  crowd.t = 0;
  crowd.trail = [];
  crowd.lead = crowd.all[0];
  crowd.heat = m?.gen || 0;
};
let trace, paper;
const chart = () => {
  const c = SETS[0].cam,
    top = (H * c.f) / c.s,
    y0 = 3.52,
    y1 = top - 64 / c.s,
    w = (W / c.s) * 0.9;
  if (y1 - y0 < 0.52) {
    sheet = null;
    return null;
  }
  sheet = { x: c.x, w, y0, y1 };
  return { x: c.x, y: (y0 + y1) / 2, w, h: y1 - y0, roll: 0 };
};
const curves = () => {
  if (!sheet || Math.abs(pos) > 0.98) return [];
  if (trace) return trace;
  const { x, w, y0, y1 } = sheet,
    a = x - w / 2 + 0.22,
    b = x + w / 2 - 0.22,
    h = y1 - y0 - 0.42,
    all = name.map((r) => r.log || []),
    n = Math.max(12, ...all.map((l) => l.length)),
    m = Math.max(2, ...all.flat());
  trace = all
    .map((l, i) => {
      const o = [];
      for (let k = 1; k < l.length; k++)
        o.push(
          mix(a, b, (k - 1) / (n - 1)),
          y0 + 0.18 + h * clamp(l[k - 1] / m),
          mix(a, b, k / (n - 1)),
          y0 + 0.18 + h * clamp(l[k] / m),
          0.02,
          0.95,
          0,
          0,
        );
      return { list: o, tint: TINTS[i].map((v) => v * 0.8), w: 0.02, back: true };
    })
    .filter((o) => o.list.length);
  return trace;
};
// No apps yet: the two figures test a spring-launched rocket.
const rocket = {
  motion: 'orbit',
  mark:
    'M50 5Q32 16 32 42L38 64H62L68 42Q68 16 50 5Z' +
    'M42 35A8 8 0 1 0 58 35A8 8 0 1 0 42 35Z' +
    'M27 44Q13 53 14 76L32 64ZM73 44Q87 53 86 76L68 64Z' +
    'M41 69Q37 77 50 95Q63 77 59 69Z',
};
const moulds = new Map();
let mould = null;
function cast(d) {
  const app = !apps.app ? rocket : apps.app === speller ? null : apps.app;
  mould = moulds.get(app) || null;
  if (mould) mould.reset(still, d);
  else if (app) {
    mould = new Mould(app, apps.at, still, d);
    if (moulds.size >= 5) moulds.delete(moulds.keys().next().value);
    moulds.set(app, mould);
  }
  const button = $('[data-light]');
  if (button) {
    button.toggleAttribute('data-bounce', !!mould);
    button.textContent = mould ? 'Bounce it' : 'Light it';
  }
  burst.t = burst.fuse = -1;
  burst.drops.length = 0;
  bomb.rate = 0.8;
}
const SETS = [
  {
    lay() {
      const A = name.slice(0, LINES[0].length),
        B = name.slice(LINES[0].length),
        w = Math.max(wide(A), wide(B));
      row(A, 0, 1.86);
      row(B, 0, 0.36);
      if (!slim && (short || H - seat[0] < H * 0.52)) {
        const s = Math.min((W - side - W * 0.065) / w, ((H - 62) * 0.81) / 3.36);
        return { s, left: 0.025, f: Math.min(0.925, (H * 0.5 + 28 + s * 1.63) / H) };
      }
      return slim
        ? { s: fits(w + 0.12, 3.3), x: w / 2 }
        : {
            s: Math.min((W * 0.945) / w, (H * 0.8) / 3.36),
            left: 0.026,
            get f() {
              return clamp((H * 0.96 - seat[0] - 14 + 1.7 * this.s) / H, 0.7, 0.875);
            },
          };
    },
    who: () => name,
    rolls: () => (paper ? [paper] : []),
  },
  {
    lay() {
      if (mould) {
        const w = 4.2,
          x = FAR + w / 2;
        mould.x = x;
        mould.y = 2.02;
        crew[0].x = x - 0.97;
        crew[1].x = x + 0.97;
        crew[0].y = crew[1].y = 0.36;
        return slim
          ? { s: fits(w, 4.92), x }
          : { s: Math.min((W * 0.52) / w, (H * 0.79) / 4.61), right: 0.05, end: FAR + w, f: 0.89 };
      }
      const w = Math.max(wide(tiles), 5.1),
        y = 2.18;
      const x0 = FAR;
      row(tiles, x0 + (w - wide(tiles)) / 2, y);
      const [b, f] = crew;
      b.y = f.y = bomb.y = 0.36;
      bomb.x = x0 + w * 0.44;
      b.x = bomb.x - (bomb.p.w + b.p.w) / 2 - 0.42;
      f.x = bomb.x + (bomb.p.w + f.p.w) / 2 + 0.42;
      return slim
        ? { s: fits(w + 0.12, 3.6), x: x0 + w / 2 }
        : { s: Math.min((W * 0.565) / w, (H * 0.82) / 3.62), right: 0.025, end: x0 + w, f: 0.885 };
    },
    who: () =>
      mould
        ? [mould, ...crew]
        : burst.t >= 0 && burst.t < 4.4
          ? [...tiles, ...crew]
          : [...tiles, bomb, ...crew],
    move(dt) {
      if (mould) return;
      if (burst.fuse >= 0) {
        burst.fuse += dt;
        bomb.rate = 1.3;
        if (burst.fuse > 2.3) bang();
      }
      if (burst.t >= 0) {
        burst.t += dt;
        const back = smooth(3.2, 4.4, burst.t);
        burst.drops.forEach((d, i) => {
          const n = Math.min(4, Math.round(dt / 0.0125)) || 1,
            h = dt / n;
          for (let k = 0; k < n; k++) {
            d.v -= 9.8 * h;
            d.x += d.u * h;
            d.y += d.v * h;
            const fl = d.y > 2.18 && Math.abs(d.x - bomb.x) < 2.3 ? 0 : d.r;
            if (d.y < fl) {
              d.y = fl;
              d.v = Math.abs(d.v) > 1 ? -d.v * 0.42 : 0;
              d.u *= 0.86;
            }
          }
          if (back > 0) {
            const j = i % bomb.p.n;
            d.x = mix(d.x, bomb.x + bomb.p.x[j], back * 0.3);
            d.y = mix(d.y, bomb.y + bomb.p.y[j], back * 0.3);
          }
        });
        if (burst.t > 4.4 && burst.t - dt <= 4.4) {
          bomb.b.stand(0);
          bomb.roll = 0;
          bomb.state = 'stand';
          bomb.clock = 0.8;
          bomb.rate = 0.8;
        }
        if (burst.t > 4.6) burst.t = -1;
      }
    },
    lines(L) {
      for (const r of crew) face(r, L.face, t);
      if (mould || (burst.t >= 0 && burst.t < 4.4)) return;
      const b = bomb.b,
        p = bomb.p,
        a = p.join.at(-1),
        x0 = b.x[a[0]] + bomb.dx,
        y0 = b.y[a[0]] + bomb.y,
        x1 = b.x[a[1]] + bomb.dx,
        y1 = b.y[a[1]] + bomb.y,
        l = Math.hypot(x1 - x0, y1 - y0) || 1,
        ex = (x1 - x0) / l,
        ey = (y1 - y0) / l,
        long = 0.34 * (1 - clamp(burst.fuse / 2.3));
      let px = x1 + ex * 0.09,
        py = y1 + ey * 0.09;
      for (let i = 1; i <= 6; i++) {
        const u = i / 6,
          X = x1 + ex * (0.09 + long * u) + long * u * u * 0.5,
          Y = y1 + ey * (0.09 + long * u) - long * u * u * 0.55;
        L.ink.push(px, py, X, Y, 0.018, 1, 0, 0);
        px = X;
        py = Y;
      }
      const lit = burst.fuse >= 0,
        z = lit ? 0.13 + 0.06 * Math.random() : 0.115;
      for (let i = 0; i < 3; i++) {
        const g = i * 1.047 + (lit ? Math.random() * 3 : 0.52);
        L.hot.push(
          px - Math.cos(g) * z,
          py - Math.sin(g) * z,
          px + Math.cos(g) * z,
          py + Math.sin(g) * z,
          0.021,
          1,
          0,
          0,
        );
      }
    },
  },
  {
    lay() {
      return slim
        ? { s: Math.min(W / 3.4, H * 0.125), x: FAR * 2 + 1.2, f: 0.52, long: 1 }
        : { s: H * 0.3, left: 0.2, at: FAR * 2, f: 0.8, long: 1 };
    },
    who: () => [],
    enter: () => newHeat(),
    move(dt) {
      if (!crowd.all.length) newHeat();
      crowd.t += dt;
      if (crowd.t > 6.2) {
        crowd.back += dt / 0.9;
        if (crowd.back >= 1) {
          crowd.back = 0;
          newHeat();
        }
        return;
      }
      let lead = null;
      for (const r of crowd.all) {
        if (r.out) {
          for (let i = 0; i < Math.round(dt * 240); i++) r.b.step({ go: 0 });
          continue;
        }
        r.move(dt);
        if (r.state === 'down') {
          r.state = 'x';
          r.out = true;
        }
        if (!lead || r.b.mid > lead.b.mid) lead = r;
      }
      if (lead && (!crowd.lead || crowd.lead.out || lead.b.mid > crowd.lead.b.mid + 0.12)) crowd.lead = lead;
      if ((crowd.tick = (crowd.tick || 0) + dt) > 0.11 && crowd.lead) {
        crowd.tick = 0;
        const r = crowd.lead,
          o = [];
        for (const [i, j] of r.p.join) o.push([r.b.x[i], r.b.y[i], r.b.x[j], r.b.y[j]]);
        crowd.trail.push(o);
        if (crowd.trail.length > 60) crowd.trail.shift();
      }
    },
    lines(L) {
      const X = FAR * 2;
      for (const r of crowd.all) {
        if (r === crowd.lead) continue;
        for (const [i, j] of r.p.join)
          L.faint.push(r.b.x[i] + X, r.b.y[i], r.b.x[j] + X, r.b.y[j], 0.013, r.out ? 0.34 : 0.62, 0, 0);
      }
      crowd.trail.forEach((o, k) => {
        for (const [a, b, c, d] of o)
          L.old.push(a + X, b, c + X, d, 0.005, (0.3 * (k + 4)) / (crowd.trail.length + 4), 0, 0);
      });
      L.ink.push(X + 0.5, 0.006, X + 0.5, 0.3, 0.012, 0.8, 0, 0);
    },
    bodies: () => (crowd.lead ? [{ ...crowd.lead.body(), dx: FAR * 2, dy: 0 }] : []),
    follow: () =>
      crowd.lead
        ? mix(clamp(Math.max(crowd.lead.b.mid, 0) - (slim ? 0.7 : 1.1), 0, 40), 0, smooth(0, 1, crowd.back))
        : 0,
  },
  {
    lay() {
      const w = wide(talk);
      row(talk, FAR * 3, slim ? 0.36 : 0.62);
      return slim
        ? { s: fits(w + 0.12, 1.9), x: FAR * 3 + w / 2 }
        : { s: Math.min((W * 0.575) / w, H * 0.5), right: 0.025, end: FAR * 3 + w, f: 0.8 };
    },
    who: () => talk,
  },
  {
    lay() {
      pen.x = FAR * 4;
      pen.y = 0.5;
      return slim
        ? { s: fits(2.45, 2.3), x: FAR * 4 }
        : { s: Math.min(H * 0.36, (W * 0.6) / 3.6), right: 0.03, end: FAR * 4 + 1.75, f: 0.86 };
    },
    who: () => [pen],
    paper: true,
    move() {
      const b = pen.b,
        p = pen.p;
      if (!pen.tips) {
        const hi = [...p.x.keys()].filter((i) => p.y[i] > 0.72).sort((a, c) => p.x[a] - p.x[c]);
        pen.tips = [hi[0], hi[Math.floor(hi.length / 2)], hi.at(-1)];
      }
      if (pen.state === 'up' || pen.state === 'down') {
        if (ink[0].length && ink[0].at(-1)) ink.forEach((l) => l.push(null));
        return;
      }
      if (pen.roll < (pen.was || 0) - 1) {
        const d = pen.was - pen.roll;
        ink.forEach((l) =>
          l.forEach((o) => {
            if (o) o[0] -= d;
          }),
        );
      }
      pen.was = pen.roll;
      pen.tips.forEach((i, k) => {
        const l = ink[k],
          e = l.at(-1),
          x = b.x[i],
          y = b.y[i];
        if (!e || Math.hypot(e[0] - x, e[1] - y) > 0.012) l.push([x, y]);
        if (l.length > 420) l.shift();
      });
    },
    lines(L) {
      const w = slim ? 1.15 : 1.68;
      for (const e of [-1, 1])
        L.ink.push(
          pen.x + e * (slim ? 1.21 : 1.75),
          pen.y + 0.02,
          pen.x + e * (slim ? 1.21 : 1.75),
          pen.y + 1.55,
          0.032,
          1,
          0,
          0,
        );
      ink.forEach((l, k) => {
        for (let i = 1; i < l.length; i++) {
          const a = l[i - 1],
            b = l[i];
          if (!a || !b) continue;
          const x = a[0] + pen.dx,
            X = b[0] + pen.dx;
          if (Math.min(x, X) < pen.x - w || Math.max(x, X) > pen.x + w) continue;
          L.pen.push(x, a[1] + pen.y, X, b[1] + pen.y, k === 1 ? 0.01 : 0.007, 0.92, 0, 0);
        }
      });
    },
    rolls: () => [{ x: pen.x, y: pen.y + 0.78, w: slim ? 2.42 : 3.5, h: 1.46, roll: pen.roll }],
    belts: () => [pen.belt({ w: slim ? 2.3 : 3.2 })],
  },
  {
    lay() {
      const A = run.slice(0, LINES[0].length),
        B = run.slice(LINES[0].length),
        x0 = FAR * 5;
      if (slim) {
        const w = Math.max(wide(A), wide(B));
        row(A, x0, 1.86);
        row(B, x0, 0.3);
        run.rows = [A, B];
        return { s: fits(w + 0.12, 3.3), x: x0 + w / 2 };
      }
      run.forEach((r, i) => {
        r.gap = i === LINES[0].length ? 0.55 : 0;
      });
      let x = x0;
      for (const r of run) {
        x += r.gap;
        r.x = x + r.p.w / 2 + 0.17;
        r.y = 0;
        x += r.p.w + 0.34;
      }
      run.rows = [run];
      return { s: Math.min((W * 0.95) / (x - x0), H * 0.4), x: (x + x0) / 2, f: 0.8, long: 1 };
    },
    who: () => run,
    move(dt) {
      game.t += dt;
      const on = game.on;
      for (const r of run) r.stay = !on;
      for (const R of run.rows) {
        let m = 0;
        for (const r of R) {
          r.shared = true;
          m += r.b.mid;
        }
        m /= R.length;
        R.v = mix(R.v || 0, (m - (R.m ?? m)) / dt, 0.1);
        const roll = (R.roll =
          R.roll === undefined
            ? m
            : R.roll + (m - R.roll) * (1 - Math.exp(-dt * 4)) + clamp(R.v, 0, 3) * dt * 0.8);
        R.m = m;
        for (let i = 0; i < R.length; i++) {
          const r = R[i];
          r.roll = roll;
          let f = 0;
          const off = r.b.mid - roll;
          for (const j of [i - 1, i + 1]) {
            const o = R[j];
            if (!o) continue;
            const d = o.b.mid - r.b.mid;
            f += Math.abs(d) > 0.1 ? clamp((d - Math.sign(d) * 0.1) * 13, -5, 5) : 0;
          }
          r.force = r.state === 'go' ? f - off * 1.2 : 0;
        }
      }
    },
    lines(L) {
      for (const R of run.rows)
        for (let i = 1; i < R.length; i++) {
          const a = R[i - 1],
            b = R[i],
            x0 = a.b.mid + a.dx,
            y0 = a.b.high + a.y - 0.03,
            x1 = b.b.mid + b.dx,
            y1 = b.b.high + b.y - 0.03,
            sag = clamp(0.3 - (x1 - x0 - (b.x - a.x)) * 1.6, 0.02, 0.4);
          let px = x0,
            py = y0;
          for (let k = 1; k <= 8; k++) {
            const u = k / 8,
              X = mix(x0, x1, u),
              Y = mix(y0, y1, u) - sag * 4 * u * (1 - u) * 0.5;
            L.rope.push(px, py, X, Y, 0.013, 1, 0, 0);
            px = X;
            py = Y;
          }
        }
    },
    belts: () =>
      slim
        ? run.rows.map((R) => ({
            x: (R[0].x + R.at(-1).x) / 2,
            y: R[0].y,
            w: R.at(-1).x - R[0].x + 1.0,
            legs: R[0].y > 1 ? 0.1 : 0.135,
            roll: R.roll || 0,
            num: -1,
          }))
        : [],
    ground: () => run.rows[0].roll || 0,
  },
];
function bang() {
  burst.fuse = -1;
  burst.t = 0;
  shake = still ? 0 : 1;
  const b = bomb.b;
  burst.drops = Array.from({ length: soft ? 16 : 34 }, (_, i) => {
    const j = i % bomb.p.n,
      g = Math.random() * 6.283,
      v = 1.5 + 4.5 * Math.random();
    return {
      x: b.x[j] + bomb.dx,
      y: b.y[j] + bomb.y,
      u: Math.cos(g) * v,
      v: Math.abs(Math.sin(g)) * v * 1.2 + 1.5,
      r: 0.05 + 0.09 * Math.random() ** 1.5,
    };
  });
  for (const r of tiles) {
    const d = r.x - bomb.x,
      f = 3.6 + 2.2 * Math.random();
    for (let i = 0; i < r.p.n; i++) {
      r.b.v[i] += f * (0.7 + 0.6 * Math.random());
      r.b.u[i] += d * 0.9 + (r.b.y[i] - 0.5) * (Math.random() - 0.5) * 7;
    }
    r.state = 'down';
    r.clock = 2;
  }
}
const one = ((d) => ({ b: d, p: d.p }))({
  p: { n: 1, runs: [[0]], springs: [], show: [] },
  x: [0],
  y: [0],
  pull: [],
});

let room = 1,
  sheet = null;
const fits = (w, tall) => Math.min((W * 0.955) / w, (H * room) / tall); // on a phone the hall gets whatever the notice leaves free
function measure() {
  const parts = texts.map((x) => x.offsetHeight);
  split = !parts[1];
  prefix = split ? brief.offsetHeight : 0;
  if (split) parts[1] = feature.offsetHeight;
  return parts;
}
function lay() {
  W = root.clientWidth;
  H = innerHeight;
  short = matchMedia('(min-width:530px) and (orientation:landscape) and (max-height:520px)').matches;
  slim = W < 760 && !short;
  seat = measure();
  side = texts[0].offsetWidth;
  column = (split ? feature : texts[1]).getBoundingClientRect().right;
  const lead = slim ? Math.max(H * 0.34, H - prefix - 16) : H * 0.06;
  stops[1].style.setProperty('--arrival', lead + 'px');
  texts.forEach((x, i) => {
    x.style.setProperty('--h', seat[i] + 'px');
    x.parentElement.style.setProperty('--paper', seat[i] + (split && i === 1 ? prefix + lead : 0) + 'px');
  });
  tops = stops.map((s) => s.offsetTop).concat(root.scrollHeight);
  // The glass needs two full-size colour targets as well as the screen.
  // Keep ordinary phone resolution and cap large high-DPI surfaces.
  const pixels = soft && !pinned ? 1_650_000 : 3_700_000;
  K = Math.min(devicePixelRatio || 1, 2, Math.sqrt(pixels / (W * H)));
  SETS.forEach(place);
  sheet = trace = null;
  paper = slim && !still ? chart() : null;
  size();
}
function place(S, i) {
  // Fit the hall above each notice, even with long titles and extra talks.
  room = slim ? Math.max(0.32, (H - seat[i] - 22) / H) : 1;
  const c = S.lay();
  if (slim) {
    c.f = i === 2 ? Math.min(0.56, room - 0.03) : room - (i === 3 ? 0.075 : 16 / H);
    if (i === 0) c.s = Math.min(c.s, Math.max(0.16 * H, c.f * H - Math.min(105, H * 0.13)) / 3.52);
    if (i === 3) c.s = Math.min(c.s, (H * c.f) / 2.15);
    // At rest there is no training graph over the name. Let the jelly fill
    // the notice's free space while keeping clear of the three top links.
    const high = i === 0 && still ? 3.25 : i === 1 ? (mould ? 4.8 : 3.55) : i === 3 ? 1.85 : 0;
    if (high) {
      const middle = 0.5 * (room + (high * c.s + (i ? 0 : 62)) / H);
      c.f = Math.min(c.f, mix(c.f, middle, 0.78));
    }
  }
  c.tall = slim ? 7.6 : 3.75;
  if (c.left !== undefined) c.x = (c.at ?? i * FAR) + W / 2 / c.s - (c.left * W) / c.s;
  if (c.right !== undefined) {
    const span = i === 4 ? 3.5 : c.end - i * FAR;
    c.s = Math.min(c.s, Math.max(0.18 * W, W - column - W * 0.058) / span);
    c.x = c.end - span / 2 - column / (2 * c.s);
    if (short && (i === 1 || i === 3)) {
      const high = i === 1 ? (mould ? 4.8 : 3.55) : 1.95;
      c.f = Math.min(c.f, 0.53 + (high * c.s * 0.5) / H);
    }
  }
  if (short && i === 2) c.x -= (column * 0.58) / c.s;
  S.cam = c;
}
function size() {
  const k = K * res,
    w = Math.round(W * k),
    h = Math.round(H * k);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  hall.size(w, h);
}

/* ---- one moment ---- */
let now = -1;
function step(dt) {
  t += dt;
  const mid = scrollY + H * 0.5;
  let i = 0;
  while (i < N - 1 && tops[i + 1] <= mid) i++;
  const f = (mid - tops[i]) / (tops[i + 1] - tops[i]),
    to = i + (i < N - 1 ? 0.5 * smooth(0.79, 1, f) : 0) - (i > 0 ? 0.5 * (1 - smooth(0, 0.21, f)) : 0);
  pos = pinned || still ? to : mix(pos, to, 1 - Math.exp(-dt * 9));
  if (Math.abs(pos - to) < 4e-4) pos = to;
  const n = Math.round(pos);
  if (n !== now) {
    now = n;
    if (!still) SETS[n].enter?.();
    enter(n);
  }
  if (still) pose();
  else
    SETS.forEach((S, k) => {
      if (Math.abs(k - pos) > 0.98) return;
      for (const r of S.who()) r.move(dt);
      S.move?.(dt);
    });
  shake = Math.max(0, shake - dt * 1.4);
  follow = mix(follow, SETS[2].follow(), 1 - Math.exp(-dt * 5));
}

function draw() {
  const a = Math.floor(pos),
    b = Math.min(N - 1, a + 1),
    k = smooth(0, 1, pos - a),
    A = SETS[a].cam,
    B = SETS[b].cam;
  cam.s = Math.exp(mix(Math.log(A.s), Math.log(B.s), k));
  cam.f = mix(A.f, B.f, k);
  const X = (i) => SETS[i].cam.x + (i === 2 ? follow : 0);
  cam.x = mix(X(a), X(b), k);
  const j = shake * shake * 0.05;
  const c = { x: cam.x + Math.sin(t * 71) * j, s: cam.s, f: cam.f + Math.sin(t * 57) * j * 0.3 };
  const L = {
      ink: [],
      hot: [],
      faint: [],
      old: [],
      pen: [],
      rope: [],
      wire: [],
      face: { dark: [], glow: [], trim: [] },
    },
    belts = [],
    bodies = [],
    rolls = [];
  SETS.forEach((S, i) => {
    if (Math.abs(i - pos) > 0.98) return;
    const who = S.who();
    for (const r of who) {
      bodies.push(r.body());
      r.wire?.(L.wire, c.x + 99);
      if (!S.belts && !(i === 5)) belts.push(r.belt());
    }
    if (S.belts) belts.push(...S.belts());
    if (S.rolls) rolls.push(...S.rolls());
    if (S.bodies) bodies.push(...S.bodies());
    S.lines?.(L);
    if (i === 1 && burst.t >= 0 && burst.t < 4.4) {
      for (const d of burst.drops)
        bodies.push({ ...one, b: { p: one.p, x: [d.x], y: [d.y], pull: [] }, tint: bomb.tint, r: d.r });
      belts.push(bomb.belt({ num: -1 }));
    }
  });
  const view = W / c.s / 2 + 1;
  const seen = bodies.filter((o) => {
    const m = o.b.x[0] + (o.dx || 0);
    return Math.abs(m - c.x) < view;
  });
  hall.draw({
    cam: c,
    W,
    H,
    t: still ? 3 : t,
    tall: mix(A.tall, B.tall, k),
    long: mix(A.long || 0, B.long || 0, k) > 0.5 ? 1 : 0,
    shift: SETS[5].ground && a >= 4 ? 0 : 0,
    belts,
    rolls,
    bodies: seen,
    lines: [
      ...curves(),
      { list: L.pen, tint: [0.1, 0.16, 0.42], w: 0.009, back: true },
      { list: L.old, tint: [0.16, 0.22, 0.3], w: 0.006, back: true },
      { list: L.faint, tint: [0.13, 0.18, 0.26], w: 0.013 },
      { list: L.wire, tint: [0.12, 0.12, 0.13], w: 0.008 },
      { list: L.rope, tint: [0.8, 0.72, 0.56], w: 0.015 },
      { list: L.ink, tint: [0.1, 0.1, 0.11], w: 0.017 },
      { list: L.hot, tint: [1, 0.72, 0.25], w: 0.021 },
      { list: L.face.trim, tint: [0.1, 0.36, 0.36], w: 0.03, front: true },
      { list: L.face.dark, tint: [0.05, 0.06, 0.08], w: 0.02, front: true },
      { list: L.face.glow, tint: [0.84, 1, 0.86], w: 0.021, front: true },
    ],
    w: canvas.width,
    h: canvas.height,
  });
}

/* ---- running ---- */
function enter(n) {
  if (still) return;
  if (!school) return;
  if (n === 1)
    ask(
      spelt
        .map(({ letter, i }) => ({ id: 't' + i, letter, seed: seed(), most: 90, keen: 2 }))
        .filter(({ id }) => pupils.has(id) && !pupils.get(id).asked && (pupils.get(id).asked = 1)),
    );
  if (n === 2 || n === 1)
    ask([{ id: 'crowd', letter: 'A', seed: seed(), most: 200, crowd: true, keen: n === 2 ? 4 : 1 }]);
  if (n === 5 && !game.began) {
    game.began = 1;
    release = setTimeout(() => {
      release = 0;
      if (!still && !document.hidden && now === 5 && !game.on) $('[data-run]').click();
    }, 1500);
  }
}
const seed = () => (Math.random() * 1e9) | 0;
function begin() {
  lessons = 0;
  if (school || still || document.hidden || signal.aborted) return;
  try {
    school = new Worker('/assets/site/walk/worker.js', { type: 'module' });
    school.onmessage = heard;
    school.onerror = (e) => {
      console.warn('no lessons:', e.message);
      school = null;
    };
    ask(
      NAME.map((l, i) => ({
        id: 'n' + i,
        letter: l,
        seed: seed(),
        saved: book['n' + i],
        keen: 3,
        most: 160,
      })),
    );
    if (now > 0) enter(now);
  } catch (e) {
    console.warn(e);
  }
}
const quality = () => {
  const pixels = innerWidth * innerHeight * Math.min(2, devicePixelRatio || 1) ** 2;
  const moving = Math.min(1, Math.max(0.42, Math.sqrt(102400 / Math.max(1, pixels))));
  res = soft ? (pinned || still ? clamp(+(q.get('res') || 1) || 1, 0.25, 1.5) : moving) : 1;
};
const show = paced(gl, draw);
function wake() {
  if (!frame && !signal.aborted && !document.hidden && !pinned) frame = requestAnimationFrame(tick);
}
function tick(n) {
  frame = 0;
  if (document.hidden || signal.aborted) return;
  const gone = last ? Math.max(1, n - last) : 16;
  last = n;
  syncApp();
  if (still) {
    step(0);
    show(null, true);
    return;
  }
  if (gone < 250) {
    pace = mix(pace, gone, 0.06);
    if (++settle > 60) {
      if (pace > 25 && res > 0.4) {
        res = Math.max(0.4, res * 0.85);
        settle = 0;
        size();
      } else if (pace < 12.5 && res < 1) {
        res = Math.min(1, res * 1.12);
        settle = 0;
        size();
      }
    }
  }
  step(Math.min(0.05, gone / 1000));
  show();
  if (!root.classList.contains('lit')) {
    root.classList.add('lit');
    lessons = setTimeout(begin, 300);
  }
  wake();
}
const go = (u) => {
  if (u === 1 && split) return locate(1, true);
  const i = Math.min(N - 1, Math.floor(u));
  scrollTo({
    top:
      tops[i] +
      (Math.min(tops[i + 1], root.scrollHeight) - tops[i]) * (u - i + (Number.isInteger(u) && i ? 0.32 : 0)),
    behavior: 'instant',
  });
};
// The two still races need a convincing mid-stride pose. Defer them
// until their own sets approach instead of simulating both on entry.
function pose() {
  if (!crowd.all.length && Math.abs(pos - 2) < 0.98) {
    newHeat();
    for (let i = 0; i < 64; i++) SETS[2].move(0.05);
    follow = SETS[2].follow();
  }
  if (!pen.tips && Math.abs(pos - 4) < 0.98) {
    for (let i = 0; i < 90; i++) {
      pen.move(0.05);
      SETS[4].move(0.05);
    }
  }
}
let turn = 0;
function syncApp() {
  if (!turn) return;
  cast(turn);
  turn = 0;
  place(SETS[1], 1);
}
function reached(i, app) {
  if (!i) return 0;
  if (i === 1 && split) {
    if (!app) return tops[1];
    // The summary and the app are separate notices. Let the first one
    // clear the picture and seat the second at its sticky position.
    const start = tops[1] + brief.offsetTop + prefix;
    const rest = slim ? H - seat[1] - 13 : (H - seat[1]) / 2;
    return start + Math.max(20, H * 0.48 - rest + 12);
  }
  if (seat[i] > H && !app) return tops[i] - H * 0.05;
  return tops[i] + (tops[i + 1] - tops[i]) * 0.3;
}
function locate(i, app) {
  scrollTo({ top: reached(i, app), behavior: 'instant' });
}
let atTop = true,
  stop = 0,
  progress = 0,
  appInSight = false;
function remember() {
  if (pending || root.clientWidth !== W || Math.abs(innerHeight - H) > 100) return;
  const y = scrollY;
  atTop = y < 2;
  stop = 0;
  while (stop < N - 1 && tops[stop + 1] <= y + H * 0.5) stop++;
  progress = (y + H * 0.5 - tops[stop]) / (tops[stop + 1] - tops[stop]);
  if (stop === 1) {
    const arrow = feature.querySelector('[data-step="1"]')?.getBoundingClientRect();
    appInSight = arrow && arrow.bottom > 0 && arrow.top < H;
  } else appInSight = false;
}
let pending = 0;
function resize() {
  if (document.hidden || signal.aborted) return;
  if (pending) return;
  pending = requestAnimationFrame(() => {
    pending = 0;
    const oldH = H;
    lay();
    if (pinned) go(+q.get('u') || 0);
    else if (!atTop) {
      const app = stop === 1 && appInSight && readingApp(false);
      if (app) locate(stop, app);
      else if (Math.abs(oldH - H) > 94 || stop > 0)
        scrollTo({
          top: tops[stop] + progress * (tops[stop + 1] - tops[stop]) - H * 0.5,
          behavior: 'instant',
        });
    }
    remember();
    if (pinned) draw();
    else wake();
  });
}
function pause() {
  cancelAnimationFrame(pending);
  cancelAnimationFrame(frame);
  frame = pending = last = 0;
  clearTimeout(lessons);
  if (release) {
    clearTimeout(release);
    release = game.began = 0;
  }
  save();
  school?.postMessage({ on: false });
  show.cancel();
}
function resume() {
  if (signal.aborted || document.hidden || pinned) return;
  if (!still) {
    if (!school) lessons = setTimeout(begin, 300);
    else {
      school.postMessage({ on: true });
      enter(now);
    }
  }
  resize();
}
await prepared(gl);
await whenVisible();
if (signal.aborted) throw new Error('Lost the hall while it was being painted.');
const restore = bookmark();
root.classList.add('deep');
root.classList.toggle('calm', still);
report();
cast(1);
quality();
lay();
restore((i, section, app) => locate(i, app));
remember();
const off = apps.on(({ d }) => {
  turn = d;
  if (pinned) {
    syncApp();
    draw();
  } else wake();
});
const observer = new ResizeObserver(() => {
  const oldPrefix = prefix;
  if (measure().some((height, i) => height !== seat[i]) || prefix !== oldPrefix) resize();
});
for (const x of [...texts, brief, feature]) observer.observe(x);
addEventListener(
  'resize',
  () => {
    if (root.clientWidth === W && Math.abs(innerHeight - H) < 130 && matchMedia('(pointer: coarse)').matches)
      return;
    resize();
  },
  { signal },
);
addEventListener(
  'scroll',
  () => {
    remember();
    wake();
  },
  { passive: true, signal },
);
document.addEventListener('visibilitychange', () => (document.hidden ? pause() : resume()), { signal });
reduce.addEventListener(
  'change',
  () => {
    if (q.has('still') || pinned) return;
    pause();
    still = reduce.matches;
    root.classList.toggle('calm', still);
    cast(1);
    quality();
    report();
    resume();
  },
  { signal },
);
signal.addEventListener(
  'abort',
  () => {
    pause();
    school?.terminate();
    observer.disconnect();
    off();
    for (const b of $$('[data-forget], [data-how], [data-run]')) b.onclick = null;
  },
  { once: true },
);

/* A tap gives the jelly a small bounce without taking it off its treadmill. */
const at = (e) => [(e.clientX - W / 2) / cam.s + cam.x, (H * cam.f - e.clientY) / cam.s];
const near = (x, y) => {
  let best = null,
    m = 0.26;
  for (const S of SETS)
    if (Math.abs(SETS.indexOf(S) - pos) < 0.6)
      for (const r of S.who())
        for (let i = 0; i < r.p.n; i++) {
          const d = Math.hypot(r.b.x[i] + r.dx - x, r.b.y[i] + r.y - y);
          if (d < m) {
            m = d;
            best = [r, i];
          }
        }
  return best;
};
canvas.addEventListener(
  'click',
  (e) => {
    if (still || String(getSelection())) return;
    const found = near(...at(e));
    if (!found) return;
    const [r, i] = found;
    const { x, y, u, v } = r.b;
    for (let k = 0; k < r.p.n; k++) {
      const dx = x[k] - x[i],
        dy = y[k] - y[i];
      const push = 2.8 / (1 + 10 * (dx * dx + dy * dy));
      v[k] += push;
      u[k] += push * dx;
    }
  },
  { signal },
);
/* ---- buttons ---- */
$('[data-forget]').onclick = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* fine */
  }
  name.forEach((r, i) => {
    delete book['n' + i];
    trace = null;
    r.log = [];
    r.b.g = null;
    r.next = null;
    r.gen = 0;
    r.b.pull.fill(0);
    r.fall(0.7);
  });
  ask(NAME.map((l, i) => ({ id: 'n' + i, letter: l, seed: seed(), keen: 3, most: 160, anew: true })));
  note.textContent = 'They are starting again from scratch.';
};
$('[data-light]')?.addEventListener(
  'click',
  () => {
    if (mould) {
      mould.bounce(still);
      if (pinned) draw();
      else wake();
      return;
    }
    if (still) {
      if (burst.t < 0) {
        bang();
        for (let i = 0; i < 9; i++) SETS[1].move(0.05);
        burst.t = 0.5;
      } else burst.t = -1;
      if (pinned) draw();
      else wake();
      return;
    }
    if (burst.t < 0 && burst.fuse < 0) burst.fuse = 0;
  },
  { signal },
);
const HOW = {
  step: {
    bump: 0.055,
    ground: (x) => (Math.abs(((((x / 1.6 + 0.5) % 1) + 1) % 1) * 1.6 - 0.8) < 0.13 ? 0.055 : 0),
  },
  ice: { grip: 0.12 },
  moon: { g: 1.62 },
};
$$('[data-how]').forEach((b) => {
  b.onclick = () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    $$('[data-how]').forEach((o) => o.setAttribute('aria-pressed', on && o === b));
    const how = on ? HOW[b.dataset.how] : {};
    talk.forEach((r, i) => {
      r.how = how;
      if (!on) r.learn(made(r.letter, 1) || r.b.g, 0, 0);
    });
    wake();
    ask(
      talk.map((r, i) => ({
        id: 'k' + i,
        letter: r.letter,
        seed: seed(),
        saved: {
          gen: 0,
          best: [{ g: Array.from(made(r.letter, 1) || r.b.g), score: 0, far: 0, fell: true }],
        },
        how: { grip: how.grip, g: how.g, steps: how.bump },
        keen: 6,
        most: on ? 80 : 0,
        anew: true,
      })),
    );
  };
});
$('[data-run]').onclick = () => {
  game.on = !game.on;
  const b = $('[data-run]');
  b.setAttribute('aria-pressed', game.on);
  b.textContent = game.on ? 'Stand still' : 'Let them run';
};
for (const a of $$('a[href^="#"]'))
  a.addEventListener(
    'click',
    (e) => {
      const s = $(a.getAttribute('href'));
      if (!s) return;
      e.preventDefault();
      const i = stops.indexOf(s);
      scrollTo({
        top: reached(i),
        behavior: still ? 'instant' : 'smooth',
      });
      s.tabIndex = -1;
      s.focus({ preventScroll: true });
    },
    { signal },
  );
document.addEventListener(
  'focusin',
  (e) => {
    if (!e.target.matches(':focus-visible') || e.target.matches('.stop')) return;
    const i = texts.findIndex((x) => x.contains(e.target));
    if (i < 0) return;
    const r = e.target.getBoundingClientRect();
    if (r.top >= 0 && r.bottom <= H) return;
    e.target.scrollIntoView({ block: 'center', behavior: 'instant' });
  },
  { signal },
);
window.world = {
  run: (n) => {
    for (let i = 0; i < n; i++) step(0.05);
    draw();
    gl.finish();
    return n;
  },
  name,
  tiles,
  talk,
  bomb,
  pen,
  cam: () => ({ ...cam }),
  runners: run,
  crowd,
  book,
  at: () => [pos, now, burst.t],
};
window.photograph = (u, warm = 0) => {
  go(u);
  return world.run(warm);
};
const ready = () => {
  root.classList.add('lit');
  document.title = title + ' ready';
};
if (pinned) {
  name.forEach((r, i) => {
    if (!r.b.g && q.get('fresh') === null)
      r.wear(made(r.letter, NAME.slice(0, i).filter((c) => c === r.letter).length));
  });
  go(+q.get('u') || 0);
  if (still) {
    step(0);
    draw();
  } else world.run(+(q.get('warm') || 60));
  ready();
} else if (still) {
  step(0);
  draw();
  ready();
} else wake();
