/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The director. One pair of cats, five stages; the cats are always on the stage you are looking at.
import { Actor } from './actor.js';
import { Hero } from './hero.js';
import { Studio } from './studio.js';
import { Talks } from './talks.js';
import { Writing } from './writing.js';
import { End } from './end.js';
import { play, toggle } from './sound.js';
import { loaded } from './faces.js';
import { clamp } from './ink.js';
import { apps } from './apps.js';
const root = document.documentElement,
  q = new URLSearchParams(location.search),
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  pin = q.has('u') ? +q.get('u') : null,
  still = q.has('still') || calm,
  STEP = 1 / 24,
  KEY = 'rivals:score';
const cats = [new Actor(false), new Actor(true)],
  score = (() => {
    try {
      return JSON.parse(sessionStorage.getItem(KEY)) || [0, 0];
    } catch {
      return [0, 0];
    }
  })();
export const show = {
  cats,
  score,
  stages: [],
  at: -1,
  held: false,
  calm: still,
  lead: () => clamp(score[1] - score[0], -4, 4),
  sound: (n) => play(n),
  point(white) {
    score[white ? 1 : 0]++;
    if (Math.max(...score) > 25) {
      score[0] = Math.max(0, score[0] - 20);
      score[1] = Math.max(0, score[1] - 20);
    }
    try {
      sessionStorage.setItem(KEY, JSON.stringify(score));
    } catch {
      /* private window */
    }
    for (const s of show.stages) s.scored?.();
  },
};
const KIND = [Hero, Studio, Talks, Writing, End],
  els = [...document.querySelectorAll('.stage')];
show.stages = els.slice(0, KIND.length).map((el, i) => new KIND[i](el, show));
const sharp = () =>
  Math.min(devicePixelRatio || 1, still ? 1.5 : innerWidth < 760 ? 2.5 : 2) * (show.thin || 1);
let W = 0,
  H = 0;
const seen = (s) => {
  const r = s.el.getBoundingClientRect();
  return r.bottom > -H * 0.25 && r.top < H * 1.25;
};
function fit(force) {
  if (!innerWidth || !innerHeight) return;
  const nw = innerWidth !== W;
  W = innerWidth;
  H = innerHeight;
  for (const s of show.stages) {
    if (!still && !seen(s)) {
      if (s.w) s.drop();
      continue;
    }
    const r = s.el.getBoundingClientRect();
    if (force || nw || !s.w || Math.abs(r.height - s.h) > 1 || s.D !== sharp()) {
      s.size(sharp());
      if (still) {
        fresh();
        s.still();
        s.draw();
      }
    }
  }
}
// which stage fills most of the window
function pick() {
  let b = -1,
    best = 0;
  show.stages.forEach((s, i) => {
    const r = s.el.getBoundingClientRect(),
      v = Math.min(r.bottom, H) - Math.max(r.top, 0);
    if (v > best) {
      best = v;
      b = i;
    }
  });
  return b;
}
// both cats as they are before anything has happened to them
const fresh = () => {
  for (const c of cats) {
    c.dizzy = 0;
    c.busy = 0;
    c.held = null;
    c.vis = true;
    c.ones = false;
    c.press = 1;
    c.off = false;
    c.clip = null;
    c.glad = false;
    c.grit = false;
    c.landed = null;
    c.puffs = null;
    c.back = false;
    c.path = null;
    c.idle = 1;
    c.front = [1, 0];
    c.K = c.white ? '#fff' : '#000';
    c.L = c.white ? '#000' : '#fff';
    c.idle = 1;
    c.gaze = null;
    c.up = 1;
    c.air = false;
    c.tw = null;
    c.gait = null;
  }
};
function cue(i) {
  if (i === show.at || i < 0) return;
  const old = show.stages[show.at],
    s = show.stages[i];
  if (old) {
    if (old.w)
      for (const c of cats)
        if (c.vis) {
          old.fx.puff(c.x, c.y - 30 * c.s * c.up, c.s * 1.9);
          old.fx.puff(c.x, c.y - 70 * c.s * c.up, c.s * 1.5);
        }
    old.on = false;
    old.script = null;
    old.leave?.();
    old.dirty = true;
  }
  fresh();
  show.at = i;
  s.enter(old ? (i > show.stages.indexOf(old) ? 1 : -1) : 0);
}
let last = 0,
  bank = 0;
const swing = (s) => {
  let b = false;
  for (const l of s.lines) if (l.busy > 0 || l.held) b = true;
  return b;
};
function step(dt) {
  for (const s of show.stages) if (s.w && (s.on || s.lively?.() || swing(s) || s.fx.a.length)) s.tick(dt);
}
function paint(all) {
  for (const s of show.stages) if (s.w && (s.dirty || all)) s.draw();
}
let slow = 0;
function frame(now) {
  const raw = Math.max(0, now - last) / 1000;
  last = now;
  requestAnimationFrame(frame);
  if (document.hidden) return;
  fit();
  cue(pick());
  if (raw > 0.055 && raw < 1.5) {
    if (++slow > 40 && (show.thin || 1) > 0.55) {
      show.thin = (show.thin || 1) * 0.8;
      slow = 0;
    }
  } else slow = Math.max(0, slow - 0.5);
  if (!show.held) {
    bank = Math.min(0.12, bank + raw);
    while (bank >= STEP) {
      bank -= STEP;
      step(STEP);
    }
  }
  paint();
}

// ---- hands: pull the line, tap a cat, tap a thing
const where = (e) => {
  const s = show.stages.find((s) => s.w && s.el === e.target.closest?.('.stage')) || show.stages[show.at];
  if (!s) return null;
  const r = s.el.getBoundingClientRect();
  return { s, x: e.clientX - r.x, y: e.clientY - r.y };
};
// a cat looks at your pointer when it comes close, for as long as it keeps moving
for (const c of cats)
  c.tempt = () => {
    const m = show.mouse;
    if (!m || m.s !== show.stages[show.at] || performance.now() - m.t > 1600) return null;
    const h = c.spot(...c.head());
    return Math.hypot(m.x - h[0], m.y - h[1]) < 190 ? [m.x, m.y] : null;
  };
let from = null;
addEventListener(
  'pointermove',
  (e) => {
    const p = where(e);
    if (!p || show.held || still) return;
    const { s, x, y } = p;
    show.mouse = { s, x, y, t: performance.now() };
    s.hover?.(x, y);
    const same = from && from.s === s;
    for (const l of s.lines) {
      const k = l.near(x, y),
        d = l.off(x, y, k),
        b = l.base[k],
        along = Math.hypot(x - b[0], y - b[1]);
      if (l.held) {
        const lim = Math.min(W, H) * (e.buttons ? 0.3 : 0.13);
        if (Math.abs(d) > lim || along - Math.abs(d) > 60) {
          l.let();
          play('twang');
          s.twang?.(l);
        } else l.held = [k, d];
      } else if (same && along - Math.abs(d) < 30) {
        const a = l.off(from.x, from.y, k);
        if (a * d < 0 && Math.abs(a) < 160) l.pull(k, d);
      }
    }
    from = p;
  },
  { passive: true },
);
const free = () => {
  for (const s of show.stages)
    for (const l of s.lines)
      if (l.held) {
        l.let();
        play('twang');
        s.twang?.(l);
      }
  from = null;
};
addEventListener('pointerup', free);
addEventListener('pointercancel', free);
document.addEventListener('pointerleave', free);
let down = null;
addEventListener('pointerdown', (e) => {
  down = [e.clientX, e.clientY];
  const p = where(e);
  from = p;
});
addEventListener('click', (e) => {
  if (e.target.closest?.('a, button') || show.held || still) return;
  if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 14) return;
  const p = where(e);
  if (!p || !p.s.on) return;
  let hit = null;
  const ln = p.s.lines.find((l) => Math.abs(l.off(p.x, p.y)) < 20);
  for (const c of cats)
    if (c.vis) {
      const m = c.spot(0, 55),
        d = Math.hypot((p.x - m[0]) / 34, (p.y - m[1]) / 60) / c.s;
      if (d < 1 && (!hit || d < hit[1])) hit = [c, d];
    }
  if (!p.s.tap?.(p.x, p.y, hit?.[0]) && ln) {
    ln.kick(p.x, p.y, 1100, 5);
    play('twang');
    p.s.plucked?.(p.x, p.y);
  }
});
for (const b of document.querySelectorAll('[data-do]'))
  b.addEventListener('click', () => show.stages.find((s) => s.el.contains(b))?.do?.(b.dataset.do));
document.querySelector('[data-hold]')?.addEventListener('click', (e) => {
  show.held = !show.held;
  e.currentTarget.setAttribute('aria-pressed', show.held);
  e.currentTarget.textContent = show.held ? 'Carry on' : 'Hold still';
});
document.querySelector('[data-sound]')?.addEventListener('click', (e) => {
  const on = toggle();
  e.currentTarget.setAttribute('aria-pressed', on);
  e.currentTarget.textContent = on ? 'Sound off' : 'Sound on';
});

// ---- for the camera
const run = (n) => {
  if (still) return n;
  for (let t = 0; t < n * 0.05 - 1e-6; t += STEP) step(STEP);
  paint(true);
  return n;
};
const goto = (u) => {
  const i = clamp(Math.round(u), 0, show.stages.length - 1),
    el = show.stages[i].el;
  scrollTo({ top: el.getBoundingClientRect().top + scrollY, behavior: 'instant' });
  fit();
  if (still) return;
  const old = show.stages[show.at];
  if (old) {
    old.on = false;
    old.script = null;
    old.leave?.();
  }
  show.at = -1;
  cue(i);
};
window.world = {
  run,
  show,
  goto,
  one: (skip) => {
    step(STEP);
    if (!skip) paint(true);
  },
};
window.photograph = (u, warm = 20) => {
  goto(u);
  return run(warm);
};
const start = () => {
  if (!innerWidth || !innerHeight) return false;
  root.classList.add('live');
  fit(true);
  if (!show.stages.some((s) => s.w)) return false;
  if (still) {
    root.classList.add('still');
    apps.on(() => requestAnimationFrame(() => fit(true))); // nothing moves, so the blocks are painted again
    addEventListener('scroll', () => fit(), { passive: true });
    addEventListener('resize', () => fit(true));
  } else if (pin != null) {
    goto(pin);
    run(+(q.get('warm') || 20));
  } else {
    cue(pick());
    paint(true);
    last = performance.now();
    requestAnimationFrame(frame);
  }
  document.title += ' ready'.repeat(pin != null || (still && q.has('still')) ? 1 : 0);
  return true;
};
await loaded;
root.classList.add('lettered');
if (!start())
  addEventListener('resize', function f() {
    if (start()) removeEventListener('resize', f);
  });
