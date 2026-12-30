/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way in: scroll moves between the stops, a tap pours, and the picture gets coarser on a slow machine.
import { bookmark } from './reader.js';
import { pageTurns } from './page-turns.js';
import { effectsButton } from './sound/button.js';
import { whileVisible } from './visible.js';
import { lowPower } from './surface.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { apps } from './apps.js';
import { ORDER } from './forms.js';
import { World, STEP } from './world.js';
import { before as now, after as later, cast } from './speller.js';
const D = document,
  root = D.documentElement,
  $ = (q, e = D) => e.querySelector(q),
  $$ = (q, e = D) => [...e.querySelectorAll(q)],
  Q = new URLSearchParams(location.search),
  PIN = Q.has('u'),
  LOW = root.hasAttribute('data-low-power'),
  STILL = Q.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = $('canvas.pour'),
  stops = $$('.stop'),
  after = $('.after'),
  title = D.title;
let W,
  H,
  tall,
  tops = [],
  s = 0,
  w,
  live = false,
  last = 0,
  dirty = true,
  reveal = 0,
  holdFlood = 0,
  seen = new WeakSet(),
  any = false,
  stillAt = -1,
  turns,
  relief;
const plain = (e) => {
  turns?.dispose();
  relief?.remove();
  console.info('The liquid could not start, so the page is showing its words alone.', e);
  root.classList.remove('js', 'lit');
  root.classList.add('flat');
};
const measure = () => {
  tops = stops.map((e) => [e.offsetTop, e.offsetHeight]);
};
const where = (y) => {
  const vh = innerHeight;
  for (let i = 0; i < tops.length; i++) {
    const [t, h] = tops[i],
      end = t + h - vh;
    if (y < end + vh || i === tops.length - 1) return i + (i === tops.length - 1 ? 0 : clamp((y - end) / vh));
  }
  return 0;
};
const yOf = (u) => {
  const i = clamp(Math.floor(u), 0, tops.length - 1),
    [t, h] = tops[i],
    vh = innerHeight,
    f = u - i;
  return f ? t + h - vh + f * vh : i ? t + (h - vh) * 0.3 : 0;
};
function size() {
  const vh = canvas.clientHeight || innerHeight,
    vw = innerWidth;
  if (!vw || !vh) return false;
  const t = vw / vh < 0.82;
  if (W === vw && Math.abs(H - vh) < 1) return true;
  W = vw;
  H = vh;
  if (t !== tall) {
    tall = t;
    root.classList.toggle('tall', t);
    if (w) {
      w.reset(t);
      any = false;
    }
  }
  measure();
  if (w) w.svh = stops[0].firstElementChild.clientHeight;
  $('.keys')?.classList.remove('set');
  for (const e of $$('.keys li')) e.style.removeProperty('--x');
  w?.size(W, H);
  dirty = true;
  return true;
}
// On a turn the old volume is freed. Let the selected casting stay
// visible while its new depth slices are measured over several frames.
let waitingFor;
function pending(app) {
  if (app === waitingFor) return;
  waitingFor = app;
  relief?.remove();
  relief = null;
  if (!app) return;
  const print = $('#studio .app[data-on] .puddle');
  if (print) {
    relief = print.cloneNode(true);
    canvas.after(relief);
  }
}
// which stop, and how much of the glass is under
function place() {
  s = where(scrollY);
  const f = s - Math.floor(s),
    i = clamp(Math.round(s), 0, ORDER.length - 1),
    k = ORDER[i];
  let c = f <= 0.06 || f >= 0.94 ? 0 : f < 0.5 ? smooth(0.04, 0.5, f) : 1 + smooth(0.5, 0.96, f);
  if (STILL) c = 0;
  const st = w.go(k);
  pending(k === 'studio' && !any && !st.ready ? apps.app : null);
  if (!st.ready) {
    c = STILL ? 0 : c || 1;
    holdFlood = c === 0 ? 0 : 1;
    if (f <= 0.06 || f >= 0.94) c = any ? 1 : 0;
  } else if (holdFlood > 0 && !PIN && !STILL) {
    holdFlood -= 0.02;
    if (c === 0 && any && !seen.has(st)) c = 2 - Math.max(0, holdFlood);
  }
  w.cover = c >= 2 ? 0 : c;
  slide(i);
  if (st.ready && (!seen.has(st) || st.fresh)) {
    st.fresh = false;
    seen.add(st);
    any = true;
    arrive(st);
  }
  // A fresh casting rises out of the pool, shedding the old one's coat.
  if (k !== 'studio') reveal = 0;
  else if (reveal && st.ready && c === 0) {
    const t = performance.now();
    if (reveal < 0) reveal = t;
    // Start below the crown of the casting so it is recognisable on the first frame.
    const a = clamp((t - reveal) / 350);
    w.cover = a >= 1 ? 0 : 2 - 0.39 * (1 - a) ** 2;
    if (a >= 1) reveal = 0;
  }
  if (root.dataset.at !== k) root.dataset.at = k;
  return st;
}
// words that need more room than there is slide up while you scroll
const full = (p) => {
  const l = p.lastElementChild;
  return l ? l.offsetTop + l.offsetHeight : 0;
};
function slide(i) {
  const e = stops[i],
    [t, h] = tops[i] || [0, 1],
    vh = innerHeight,
    k = clamp((scrollY - t - (h - vh) * 0.33) / Math.max(1, (h - vh) * 0.6));
  if (tall) {
    const p = $('.text', e);
    if (!p) return;
    const over = Math.max(0, full(p) - p.clientHeight);
    p.style.setProperty('--slide', `${-(over * k).toFixed(1)}px`);
  } else
    for (const q of $$('.say', e)) {
      const r = q.offsetTop + q.offsetHeight - vh + 12;
      q.style.setProperty('--slide', r > 0 ? `${-(r * k).toFixed(1)}px` : '0px');
    }
}
// Map links, including the arrows in an app, to the sliding lines themselves.
// offsetTop on a button can be relative to a moving app instead of the page.
function read(i, target) {
  const p = target?.closest('.say');
  if (!p) return scrollTo({ top: yOf(i), behavior: 'instant' });
  const [t, h] = tops[i],
    vh = innerHeight;
  const b = p.closest('.text');
  const over = tall
    ? Math.max(0, full(b) - b.clientHeight)
    : Math.max(0, p.offsetTop + p.offsetHeight - vh + 12);
  let k = 0;
  if (over) {
    const top = p.getBoundingClientRect().top;
    const r = target.getBoundingClientRect();
    const lo = tall ? 24 : $('.top').getBoundingClientRect().bottom - p.offsetTop + 6;
    const hi = (tall ? b.clientHeight : vh - p.offsetTop) - 8;
    const link = target
      .closest('.apps-nav')
      ?.parentElement.querySelector('.app[data-on] a')
      ?.getBoundingClientRect();
    let a = r.top,
      z = r.bottom;
    if (link && Math.max(z, link.bottom) - Math.min(a, link.top) <= hi - lo) {
      a = Math.min(a, link.top);
      z = Math.max(z, link.bottom);
    }
    k = clamp(((a + z - lo - hi) * 0.5 - top) / over);
  }
  scrollTo({ top: t + (h - vh) * (over ? 0.33 + k * 0.6 : 0.3), behavior: 'instant' });
  slide(i);
}
D.addEventListener('focusin', (e) => {
  const p = e.target.closest?.('.say');
  if (!p || !e.target.matches(':focus-visible') || !root.classList.contains('js')) return;
  const i = stops.indexOf(p.closest('.stop'));
  const r = e.target.getBoundingClientRect();
  const lo = tall
    ? p.closest('.text').getBoundingClientRect().top + 24
    : $('.top').getBoundingClientRect().bottom;
  if (r.top < lo || r.bottom > innerHeight - 8 || Math.round(s) !== i) read(i, e.target);
});
function arrive(st) {
  if (st.key === 'studio') setup(st);
  // The film under a new sign is already closed. Let the fresh streams
  // fall in real time, without advancing a second of fluid on a switch.
  const n = STILL || st.emblem || (st.spelling && st.age > 0) ? 0 : st.key === 'name' ? 120 : 75;
  for (let i = 0; i < n; i++) st.step(STEP);
  if (STILL) settle(st);
}
function settle(st) {
  if (st.settled) return;
  st.settled = true;
  // Reliefs already carry the first film. A still frame on a small
  // machine can use it immediately instead of running 560 extra steps.
  const n = st.emblem || LOW ? 8 : 560;
  for (let i = 0; i < n; i++) st.step(STEP);
}

// the studio: take the short word now, or wait for Botch to drop the other letters. The thud lights the fuse, and what goes off is not what you would expect
const G = { mode: 'idle', t: 0 };
const tell = (m) => {
  if (after) after.textContent = m;
};
function setup(st) {
  if (!st.spelling) return;
  const F = st.F,
    [rx, ry] = F.row;
  const [n, m, pitch] = st.vals.uRack,
    split = rx + (m - n * 0.5) * pitch;
  const right = rx + 1.12,
    left = rx - n * pitch * 0.5;
  st.er = {
    kind: [5, 6],
    b: [(right + split) / 2, ry + 0.365, (right - split) / 2, 0.59],
    d: [0, F.fly, 0],
    on: true,
  };
  st.now = { kind: [4], b: [(left + split) / 2, ry, (split - left) / 2, 0.218], d: [0, 0, 0], on: false };
  st.moves = [st.er, st.now];
  st.spark = [F.at[0] + 0.47, F.at[1] + 0.44, 0.2];
  G.mode = 'idle';
  tell('');
  $$('.go button').forEach((b) => (b.disabled = false));
}
const act = (m) => {
  const st = w?.at;
  if (!st?.spelling || st.app !== apps.app || G.mode !== 'idle') return;
  if (STILL) {
    st.er.on = m === 'take';
    st.now.on = m === 'take';
    st.now.d[1] = m === 'take' ? -0.62 : 0;
    dirty = true;
    tell(m === 'take' ? `You took ${now}.` : `${later}.`);
    if (PIN) w.draw();
    return;
  }
  G.mode = m;
  G.t = 0;
  G.v = 0;
  $$('.go button').forEach((b) => (b.disabled = true));
  if (m === 'fuse') tell('You lit the fuse.');
};
function game(dt, st) {
  G.t += dt;
  const e = st.er,
    c = st.now,
    fly = st.F.fly;
  if (G.mode === 'wait') {
    if (G.t < 0.35) e.d[1] = fly + 0.05 * Math.sin((G.t / 0.35) * Math.PI);
    else {
      G.v -= 5.2 * dt;
      e.d[1] += G.v * dt;
      if (e.d[1] <= 0) {
        e.d[1] = 0;
        if (Math.abs(G.v) > 0.7) {
          if (!G.hit) {
            G.hit = 1;
            w.tremble = 1;
            w.hear?.('thud', 0.6, 1);
            for (const x of [0.25, 0.65, 1.05]) {
              w.splash(st.F.row[0] + x, 0.42, 1.4e-4, 3);
              w.splash(st.F.row[0] + x, -0.1, 6e-5, 3);
            }
          }
          G.v *= -0.22;
        } else {
          e.on = false;
          G.mode = 'fuse';
          G.t = 0;
          G.hit = 0;
          tell(`${later}. The thud lit the fuse.`);
        }
      }
    }
  } else if (G.mode === 'fuse') {
    w.flashAt = st.spark;
    w.flash = 0.035 + 0.03 * Math.sin(G.t * 47) * Math.sin(G.t * 31);
    w.hear?.('hiss', 0, 1);
    if (w.hand && Math.hypot(w.hand.x - st.spark[0], w.hand.y - st.spark[1]) < 0.24) {
      G.mode = 'idle';
      G.t = 0;
      w.flash = 0;
      tell('You drowned the spark.');
      w.hear?.('pssh', 0, 1);
      if (!e.on) {
        G.mode = 'back';
      } else $$('.go button').forEach((b) => (b.disabled = false));
    } else if (Math.random() < dt * 16 && w.blobs.length < 16)
      w.blobs.push({
        p: [...st.spark],
        v: [(Math.random() - 0.5) * 0.9, 0.4 + Math.random() * 0.8, 0.2 + Math.random() * 0.4],
        r: 0.006 + Math.random() * 0.006,
        a: 0,
      });
    if (G.mode === 'fuse' && G.t > 2.6) {
      G.mode = 'boom';
      G.t = 0;
      w.flash = 1.5;
      w.flashAt = [st.F.at[0], st.F.at[1], 0.7];
      w.tremble = 1.6;
      st.up = -1;
      for (const c of st.film.cells) if (st.film.h[c] > 0.03) st.film.h[c] += 0.25;
      tell('It went off, and up is down for a bit.');
      w.hear?.('boom', 0, 1);
    }
  } else if (G.mode === 'boom') {
    if (G.t > 0.5) {
      e.on = true;
      e.d[1] = mix(e.d[1], fly + 0.03 * Math.sin(G.t * 2), 1 - Math.exp(-dt * 1.3));
    }
    if (G.t > 5.2) {
      st.up = 1;
      st.age = Math.min(st.age, 1.2);
      for (const q of st.sources) q.t = q.t?.gone ? null : q.t;
      G.mode = 'rest';
      G.t = 0;
      w.hear?.('thud', 0, 0.5);
      w.tremble = 0.6;
      tell('Back to normal.');
    }
  } else if (G.mode === 'back') {
    if (G.t > 1.4) {
      e.on = true;
      e.d[1] = Math.min(fly, e.d[1] + dt * 0.35);
      if (e.d[1] >= fly) {
        G.mode = 'rest';
        G.t = 0;
      }
    }
  } else if (G.mode === 'take') {
    c.on = true;
    if (G.t < 1.5) {
      c.d[1] = -0.62 * smooth(0, 1.4, G.t) ** 1.5;
      if (!G.hit && G.t > 0.3) {
        G.hit = 1;
        w.hear?.('gulp', 0, 1);
        for (const x of [-0.86, -0.43, 0]) {
          w.splash(st.F.row[0] + x, 0.4, 1e-4, 1.2);
          w.splash(st.F.row[0] + x, 0, 1e-4, 1.2);
        }
        tell(`You took ${now}. ${cast.robot} still has the rest.`);
      }
    } else if (G.t > 3.6) {
      c.d[1] = -0.62 * (1 - smooth(3.6, 6, G.t));
      if (G.t > 6) {
        c.d[1] = 0;
        c.on = false;
        G.hit = 0;
        G.mode = 'rest';
        G.t = 0;
      }
    }
  } else if (G.mode === 'rest') {
    if (G.t > 0.6) {
      G.mode = 'idle';
      $$('.go button').forEach((b) => (b.disabled = false));
    }
  } else if (!e.on) {
    e.on = true;
    e.d[1] = fly;
  } else e.d[1] = fly + 0.008 * Math.sin(w.t * 1.7);
}

// The first tap opens the stream. Each new tap starts a fresh one.
function input() {
  addEventListener('click', (e) => {
    if (STILL || e.target.closest('a,button,.skip,.say') || !window.getSelection()?.isCollapsed) return;
    w.pour(e.clientX, e.clientY);
    if (w.at?.key === 'studio' && w.cam) {
      const st = w.at,
        a = w.toScreen(st.F.at[0], st.F.at[1], 0.3);
      if (
        Math.hypot(a[0] - e.clientX, a[1] - e.clientY) < ((0.3 / (w.cam.D * 0.36)) * H) / 2 &&
        G.mode === 'idle'
      )
        act('fuse');
    }
  });
  for (const a of $$('[data-wash]'))
    a.addEventListener('focus', () => {
      if (!STILL && w.at?.ready && a.closest('.stop').id === w.at.key) w.at.wash(+a.dataset.wash);
    });
  $('.go .take')?.addEventListener('click', () => act('take'));
  $('.wait')?.addEventListener('click', () => act('wait'));
  effectsButton(
    $('.sound'),
    () => import('./sound.js'),
    (m) => (on) => {
      w.hear = on ? m.start() : (m.stop(), null);
    },
  );
}
function step(dt) {
  w.tick(dt);
}
function keys() {
  const li = $$('.keys li');
  if (!li.length || !w?.cam || w.at.key !== 'links' || !root.classList.contains('lit')) return;
  const F = w.at.F;
  const y = w.toScreen(F.at[0], F.at[1] - 0.78, 0)[1];
  $('.find').style.setProperty('--rail', Math.round(y) + 'px');
  li[0].parentElement.classList.add('set');
  li.forEach((e, i) => {
    const [x] = w.toScreen(F.at[0] + (i - 2) * F.gap, F.at[1] - 0.78, 0);
    e.style.setProperty('--x', x.toFixed(1) + 'px');
  });
}
function camera(dt) {
  const k = 1 - Math.exp(-dt * 2.5),
    sway = tall ? 0.05 : 0.035;
  w.eye[0] = mix(w.eye[0], (tall ? 0 : w.look[0] * 0.16) + sway * Math.sin(w.t * 0.23), k);
  w.eye[1] = mix(w.eye[1], tall ? 0 : -w.look[1] * 0.05, k);
}
// how coarse the picture is: found by trying
const LEVELS = [1, 0.82, 0.68, 0.55, 0.44, 0.34, 0.26];
let level = 2,
  sum = 0,
  count = 0,
  good = 0;
function pace(ms) {
  if (PIN || ms > 1500 || window.loading?.busy) return;
  sum += ms;
  count++;
  if (sum < 420 && count < 24) return;
  const a = sum / count;
  sum = count = 0;
  if (a > 30 && level < LEVELS.length - 1) {
    level += a > 90 ? 2 : 1;
    level = Math.min(level, LEVELS.length - 1);
    good = -4;
    w.size(W, H, LEVELS[level]);
  } else if (a < 18.5 && level > 0) {
    if (++good > 5) {
      good = 0;
      level--;
      w.size(W, H, LEVELS[level]);
    }
  }
}
// Behind the loader: the programs of every stop, and the whole of the next one.
let made;
if (!PIN) window.loading?.wait(new Promise((go) => (made = go)));
function prepare(st) {
  const next = ORDER[ORDER.indexOf(st.key) + 1],
    list = lowPower ? [next].filter(Boolean) : ORDER,
    done = list.filter((k) => [w.programs(k)].every((p) => w.g.ready(p.bake) && w.g.ready(p.front))).length;
  window.loading.to(done / (list.length + 1));
  if (done < list.length) return;
  if (next && !w.ready(next)) return w.stage(next).measure(12);
  made();
  made = null;
}
let ahead = 0;
function frame(now) {
  if (!live) return false;
  if (!size()) {
    last = now;
    return;
  }
  const ms = Math.max(0, now - last),
    dt = clamp(ms / 1000, 0, 0.15);
  last = now;
  const st = place();
  if (!st.ready) st.measure(tall ? 7 : 9);
  const wet = st.ready && seen.has(st);
  if (made && wet) prepare(st);
  // Behind the loader nobody sees it, and the other stops are being made
  if (wet && !STILL && window.loading?.busy) return void lit();
  const next = apps.list.length > 1 ? apps.list[(apps.at + 1) % apps.list.length] : null;
  if (wet && st.spelling && next && ms < 45 && now > ahead && !w.ready('studio', next)) {
    // Let the first casting and its links appear before preparing the
    // second side. It shares the program already in use at this stop.
    if (!frame.since) frame.since = now;
    if (now - frame.since > 410) w.stage('studio', next).measure(2);
  }
  if (STILL) {
    if (wet && (stillAt !== st.key || dirty)) {
      stillAt = st.key;
      dirty = false;
      w.draw();
      lit();
      keys();
    }
    return;
  }
  w.acc = Math.min(w.acc + dt, STEP * 8);
  while (w.acc >= STEP) {
    step(STEP);
    w.acc -= STEP;
  }
  if (st.key === 'studio' && st.ready && st.er) game(dt, st);
  camera(dt);
  if (!wet && !w.cover) return;
  w.draw();
  keys();
  if (wet) lit();
  pace(ms);
  // get the next stop ready while there is time
  if (st.ready && ms < 60 && now > ahead) {
    const i = ORDER.indexOf(st.key),
      n = (st.key === 'studio' ? [ORDER[i + 1]] : [ORDER[i + 1], ORDER[i - 1]]).find((k) => k && !w.ready(k));
    if (n) {
      const p = w.programs(n);
      if (w.g.ready(p.bake) && w.g.ready(p.front)) {
        if (now - (n === frame.n ? frame.t : ((frame.n = n), (frame.t = now))) > 500) w.stage(n).measure(3);
      }
    }
  }
}
function lit() {
  if (!root.classList.contains('lit')) root.classList.add('lit');
}
const run = (n) => {
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) {
      step(STEP);
      if (w.at.key === 'studio' && w.at.er) game(STEP, w.at);
    }
    camera(0.05);
  }
  w.draw();
  lit();
  keys();
  return 'ok';
};
function pinned(u, warm) {
  measure();
  scrollTo({ top: yOf(u), behavior: 'instant' });
  const k = ORDER[clamp(Math.round(u), 0, 5)],
    st = w.go(k);
  st.measure(1e6);
  place();
  w.eye = [0, 0];
  if (STILL) {
    settle(st);
    w.draw();
    lit();
    keys();
    return;
  }
  return run(warm);
}
async function begin() {
  if (!size()) {
    await new Promise((go) => {
      const f = () => {
        if (innerWidth && innerHeight) {
          removeEventListener('resize', f);
          go();
        }
      };
      addEventListener('resize', f);
    });
    size();
  }
  w = new World(canvas, { tall, still: STILL });
  w.app = apps.app;
  apps.onFrame(({ app }) => {
    w.app = app;
    G.mode = 'idle';
    G.hit = w.tremble = w.flash = 0;
    tell('');
    dirty = true;
    if (w.at?.key !== 'studio') return;
    reveal = STILL || PIN ? 0 : -1;
    if (PIN) {
      const st = w.go('studio');
      st.measure(1e6);
      place();
      if (STILL) w.draw();
      else run(12);
    }
  });
  w.svh = stops[0].firstElementChild.clientHeight;
  w.play = null;
  w.size(W, H, PIN || STILL ? 1 : LEVELS[level]);
  const opening = w.programs('name');
  addEventListener('resize', () => {
    if (!size()) return;
    // Changing the shape of the vessel releases the previous stage.
    // Restore the level on the page before selecting its replacement.
    turns?.fit();
    if (!turns) return;
    if (PIN) pinned(+Q.get('u'), 2);
    else if (live) {
      place();
      if (w.at.ready) {
        w.draw();
        keys();
      }
    }
  });
  D.fonts?.ready.then(measure);
  addEventListener('load', measure);
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    live = false;
    plain('lost');
  });
  while (!PIN && !(w.compiled && w.g.ready(opening.front) && w.g.ready(opening.bake)))
    await new Promise((r) => setTimeout(r, 30));
  const restore = bookmark();
  root.classList.add('js');
  w.svh = stops[0].firstElementChild.clientHeight;
  measure();
  const locate = (i, _, control) => read(i, control);
  restore(locate);
  turns = pageTurns('.stop', { reveal: locate });
  input();
  if (PIN) {
    const k = $('.keys');
    if (k) k.style.transition = 'none';
    await D.fonts?.ready;
    pinned(+Q.get('u'), +(Q.get('warm') || 40));
    window.photograph = pinned;
    D.title = title + ' ready';
  } else {
    live = true;
    last = performance.now();
    whileVisible(frame, {
      resume(time) {
        last = time;
      },
    });
    const h = location.hash && D.getElementById(location.hash.slice(1));
    if (h && scrollY < 2) {
      measure();
      const i = stops.indexOf(h);
      if (i > 0) scrollTo({ top: yOf(i), behavior: 'instant' });
    }
  }
  window.world = {
    run,
    w,
    G,
    act,
    get s() {
      return s;
    },
    get level() {
      return level;
    },
  };
}
D.addEventListener('visibilitychange', () => {
  if (D.hidden) w?.endPour();
});
D.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || !root.classList.contains('js')) return;
  const i = stops.findIndex((x) => '#' + x.id === a.getAttribute('href'));
  if (i < 0) return;
  e.preventDefault();
  measure();
  history.replaceState(null, '', a.getAttribute('href'));
  scrollTo({ top: yOf(i), behavior: STILL ? 'instant' : 'smooth' });
  if (a.classList.contains('skip')) {
    stops[i].tabIndex = -1;
    stops[i].focus({ preventScroll: true });
  }
});
begin().catch(plain);
