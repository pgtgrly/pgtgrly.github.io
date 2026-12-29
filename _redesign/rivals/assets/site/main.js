/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The director. One pair of cats, five stages; the cats are always on the stage you are looking at.
import { whileVisible } from './visible.js';
import { lowPower, sceneRatio } from './surface.js';
import { afterTurn, holdApp } from './reader.js';
import { Actor } from './actor.js';
import { Hero } from './hero.js';
import { Studio } from './studio.js';
import { carved } from './props.js';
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
// Stop measuring every scene at 60 Hz. Camera motion only needs fresh
// dimensions after a scroll, a resize, or a change in the drawing budget.
let W = 0,
  H = 0,
  current = -1,
  reading,
  dirty = true,
  queued = false;

const sharp = (r) =>
  sceneRatio(
    r.width,
    r.height,
    Math.min(devicePixelRatio || 1, still ? 1.5 : innerWidth < 760 ? 2.5 : 2),
    show.thin || 1,
    2260000,
    4096,
  );

function fit() {
  if (!innerWidth || !innerHeight) return;
  dirty = false;
  const turn = W && W !== innerWidth && reading;
  W = innerWidth;
  H = innerHeight;
  if (turn && pin == null) {
    const r = turn.el.getBoundingClientRect();
    const center = scrollY + r.top + r.height * turn.fraction;
    const top = afterTurn(center - H / 2, turn.el);
    scrollTo({ top: Math.max(0, top), behavior: 'instant' });
  }

  let best = 0;
  const boxes = els.map((el) => el.getBoundingClientRect());
  const edge = H * (lowPower ? 0.12 : 0.25);
  for (const [i, s] of show.stages.entries()) {
    const r = boxes[i];
    if (r.bottom <= -edge || r.top >= H + edge) {
      if (s.w) s.drop();
      continue;
    }
    const visible = Math.min(r.bottom, H) - Math.max(r.top, 0);
    if (visible > best) {
      best = visible;
      current = i;
      reading = { el: s.el, fraction: clamp((H / 2 - r.top) / r.height) };
    }
    const canvas = s.cv.getBoundingClientRect();
    const d = sharp(canvas);
    if (Math.abs(canvas.width - s.w) <= 0.5 && Math.abs(canvas.height - s.h) <= 0.5 && s.D === d) continue;
    s.size(d);
    if (still) {
      fresh();
      s.still();
      s.draw();
    }
  }
}
function requestFit() {
  dirty = true;
  if (still && !queued) {
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      if (dirty) fit();
    });
  }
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

  if (dirty) fit();
  cue(current);
  if (raw > 0.055 && raw < 1.5) {
    if (++slow > 40 && (show.thin || 1) > 0.55) {
      show.thin = (show.thin || 1) * 0.8;
      dirty = true;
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

// ---- hands: tap the line, tap a cat, tap a thing
const where = (e) => {
  const s = show.stages.find((s) => s.w && s.el === e.target.closest?.('.stage')) || show.stages[show.at];
  if (!s) return null;
  const r = s.cv.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right) return null;
  return { s, x: e.clientX - r.x, y: e.clientY - r.y };
};
// The cats glance towards a nearby tap and then return to each other.
for (const c of cats)
  c.tempt = () => {
    const m = show.mouse;
    if (!m || m.s !== show.stages[show.at] || performance.now() - m.t > 1600) return null;
    const h = c.spot(...c.head());
    return Math.hypot(m.x - h[0], m.y - h[1]) < 190 ? [m.x, m.y] : null;
  };
addEventListener('click', (e) => {
  if (e.target.closest?.('a, button') || show.held || still) return;
  const p = where(e);
  if (!p || !p.s.on) return;
  show.mouse = { ...p, t: performance.now() };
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
  const keep = pin == null && holdApp();
  root.classList.add('live');
  if (still) root.classList.add('still');
  const y = keep ? keep() : undefined;
  if (y != null) scrollTo({ top: y, behavior: 'instant' });
  fit();
  if (!show.stages.some((s) => s.w)) return false;
  const studio = show.stages.find((s) => s instanceof Studio);
  const fuse = studio?.el.querySelector('[data-do="fuse"]');
  const label = () => {
    if (fuse) fuse.textContent = carved() ? 'Flip the blocks' : 'Let it go off';
  };
  label();
  apps.onFrame(() => {
    label();
    if (!studio?.w) return;
    // A piece of the poster may still be in view above the studio.
    const hero = show.stages[0];
    if (hero?.w) {
      if (still) {
        fresh();
        hero.still();
      }
      hero.draw();
    }
    // A new throw can interrupt one in flight.
    const reset = studio.up && studio.on;
    if (still || reset) fresh();
    studio.bl.turn(studio.cx, still || show.held || !studio.on);
    if (still) studio.still();
    else if (reset) studio.enter(0);
    studio.draw();
  });
  if (pin == null) {
    addEventListener('scroll', requestFit, { passive: true });
    addEventListener('resize', requestFit);
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(() => requestFit());
      els.forEach((e) => observer.observe(e));
    }
  }
  if (still) {
    if (pin !== null) goto(pin);
  } else if (pin != null) {
    goto(pin);
    run(+(q.get('warm') || 20));
  } else {
    cue(current);
    paint(true);
    last = performance.now();
    whileVisible(frame, {
      resume(time) {
        last = time;
      },
    });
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
