/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The deep sea: filling it a little at a time, what the visitor can do to it, and the clock.
import { state } from './state.js';
import { clamp, mix } from './kit/shape.js';
import { FIRST, root, cv, band, $, qs, still, fail, ro } from './abyss.js';
import {
  VH,
  W,
  gl,
  vw,
  vh,
  hw,
  R,
  herds,
  herd,
  prepare,
  clearFloor,
  missing,
  docY,
  measure,
  size,
  cam,
  mouse,
  lamp,
  shock,
  wake,
} from './stage.js';
import {
  name,
  snow,
  jellies,
  shoal,
  mine,
  octopods,
  word,
  angler,
  view2,
  rope,
  bottom,
  floorPlan,
  rest,
} from './cast.js';
import { apps } from './apps.js';
import { letters, step, spells, pulse } from './moves.js';
import { bang } from './mine.js';
import { proj, ray, render } from './draw.js';
import { words } from './captions.js';
import { forget } from './sight.js';
import { noises } from './noises.js';

// ---- sound, only after a click ----
export let sound = null;

// ---- putting it in the water, a little at a time, the first view first ----
measure();
size();
if (!band) letters();
if (band) {
  state.Y = [0];
  state.stops = [];
}
let generation = 0,
  loading;
const wipe = () => {
    generation++;
    loading?.abort();
    loading = new AbortController();
    for (const h of herds) {
      gl.deleteVertexArray(h.a);
      gl.deleteBuffer(h.b);
      forget(h);
    }
    herds.length = 0;
    clearFloor();
    state.L = {};
  },
  pause = () => new Promise((r) => setTimeout(r, 0));
const first = () => {
    name();
    snow();
  },
  later = [mine, word, jellies, shoal, rope, octopods, rest, angler, view2, bottom];
const parts = new Map([
  [mine, ['mine', 'chain']],
  [word, ['fetch', 'botch']],
  [angler, ['angler']],
  [rest, ['giant']],
  [bottom, ['ground', 'bones', 'crab', 'pig']],
]);
const LOW = document.documentElement.hasAttribute('data-low-power');
// A pause at the bottom of the opening scene avoids shaping the whole
// sea bed for a visitor who stops at the studio. A resize cancels the wait.
function nearby(y, signal) {
  if (!document.hidden && scrollY >= y) return;
  return new Promise((resolve) => {
    function check() {
      if (!signal.aborted && (document.hidden || scrollY < y)) return;
      removeEventListener('scroll', check);
      document.removeEventListener('visibilitychange', check);
      signal.removeEventListener('abort', check);
      resolve();
    }
    signal.addEventListener('abort', check);
    addEventListener('scroll', check, { passive: true });
    document.addEventListener('visibilitychange', check);
  });
}
// If an embedded browser disallows workers, herd() can still build any
// missing shape locally. Never wait for work from an earlier viewport.
function sculptor(signal) {
  let hand,
    disabled = false;
  function stop() {
    hand?.terminate();
    hand = null;
  }
  async function shape(f) {
    if (disabled || !parts.has(f) || signal.aborted) return;
    const keys = missing(parts.get(f));
    if (!keys.length) return;
    try {
      hand ??= new Worker('/assets/site/sculpt.js', { type: 'module' });
      const made = await new Promise((resolve, reject) => {
        const cancel = () => resolve(null);
        signal.addEventListener('abort', cancel, { once: true });
        hand.onmessage = ({ data }) => {
          signal.removeEventListener('abort', cancel);
          resolve(data);
        };
        hand.onerror = (e) => {
          e.preventDefault();
          signal.removeEventListener('abort', cancel);
          reject(e);
        };
        hand.postMessage({ keys, bed: floorPlan() });
      });
      if (made && !signal.aborted) prepare(made);
    } catch {
      stop();
      disabled = true;
    }
  }
  return { shape, stop };
}
async function deeper(born, held) {
  const { signal } = loading;
  const studio = sculptor(signal);
  // While the page is held the shapes of one part are carved and its programs linked while the next one is put in the water
  const together = !held && window.loading?.on && !LOW,
    linking = [];
  let next;
  try {
    for (const [i, f] of later.entries()) {
      if (!held) {
        await pause();
        if (generation !== born) return;
        const y = f === bottom ? Math.max(0, docY[2] - vh * 1.35) : 0;
        // While the page is held it makes everything: nobody meets half a sea bed on the way down
        if ((!window.loading?.on || LOW) && (scrollY < y || document.hidden)) {
          studio.stop();
          await nearby(y, signal);
        }
      }
      if (generation !== born) return;
      await (next ?? studio.shape(f));
      if (generation !== born) return;
      next = together && later[i + 1] ? studio.shape(later[i + 1]) : null;
      const start = herds.length;
      f();
      if (held) continue;
      const linked = wait(start);
      if (together) linking.push(linked);
      else await linked;
      if (generation !== born) return;
      if ((f === word && Math.abs(scrollY - docY[1]) < vh) || (f === view2 && scrollY > vh * 0.5)) repaint();
    }
    await Promise.all(linking);
    if (generation !== born) return;
    const order = { puff: 1, zooid: 2, comb: 3, snow: 4 };
    herds.sort((a, b) => (order[a.k] || 0) - (order[b.k] || 0));
    if (!held && scrollY > vh * 0.25) repaint();
  } finally {
    studio.stop();
  }
}
function bandSea() {
  state.L.combs = [
    [hw * 0.55, -0.2, 2.4, 1.25],
    [-hw * 0.62, 0.6, -0.5, 0.9],
  ].map(([x, y, z, s], i) => ({
    o: [x, y, z],
    p: [x, y, z],
    s,
    q: ro(0, 0, 0),
    c: [i * 0.137 + 0.1, 0, 0, 0],
    tilt: i ? 0.4 : -0.9,
  }));
  state.L.comb = herd('comb', 2);
  state.L.crowns = Array.from({ length: 9 }, (_, i) => ({
    o: i ? [(R() - 0.5) * hw * 2.4, (R() - 0.5) * 5, -3 - R() * 7] : [-hw * 0.12, 0.1, 1.4],
    p: [0, 0, 0],
    s: i ? 0.8 : 1.05,
    q: ro(0.2, 0, 0),
    c: [R(), 0, 0, 0],
    a: i ? 0 : 1,
  }));
  state.L.crown = herd('crown', 9);
  state.L.snow = herd('snow', 1400);
  state.line = [6, 0.16, 0.9, hw * 0.8];
  state.L.stem = herd('stem', 1, { me: [70, 0, 0, 0] });
  state.L.zoo = herd('zooid', 420);
  for (let i = 0; i < 420; i++)
    state.L.zoo.put(i, [0, 0, 0], 1, [0, 0, 0, 1], [i / 6, (i * 0.382) % 1, 0.75 + R() * 0.6, 0]);
  state.L.colony = state.L.snow;
}
const wait = async (start = 0) => {
  const programs = new Set();
  for (let i = start; i < herds.length; i++) {
    const h = herds[i];
    programs.add(h.K.p);
    if (h.K.s) programs.add(h.K.s);
  }
  await W.ready(programs);
};
const held = state.pinned !== null,
  full = held || still;
async function fill() {
  wipe();
  const born = generation;
  if (band) bandSea();
  else {
    first();
    if (held) await deeper(born, true);
  }
  await wait();
  if (born !== generation) return;
  state.jump = state.jumpLamp = true;
  step(0.016);
  if (held) {
    for (let i = 0; i < 60; i++) step(0.04);
    if (still) state.open = 9;
  }
  words();
  const hidden = window.loading?.on && !LOW && !band && !full;
  if (!hidden) render();
  if (held || band) return;
  const rest = deeper(born, false).catch(fail);
  if (window.loading?.on && !LOW) window.loading.wait(rest);
}
if (!held) await pause();
await W.ready(W.first);
await fill();
root.classList.add('lit');

let raf = 0,
  last = 0,
  slow = 0,
  n = 0,
  live = true;
const wake2 = () => {
  if (!raf && live && !document.hidden && !full) {
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
};
function frame(now) {
  raf = 0;
  if (!live || document.hidden) return;
  const gap = Math.max(0, now - last),
    dt = clamp(gap / 1000, 0.002, 0.05);
  last = now;
  // Behind the loader nobody sees it, and the rest of the sea is being filled
  if (window.loading?.busy) return void (raf = requestAnimationFrame(frame));
  if (gap < 1500 && ++n > 6) {
    slow = slow * 0.92 + gap * 0.08;
    if (slow > 26 && n % 20 === 0) {
      if (state.scale > 0.42) {
        state.scale *= 0.84;
        size();
      } else state.steps = 9;
    }
  }
  step(dt, Math.max(0.002, Math.min(0.55, gap / 1000)));
  words();
  render((n * 0.618) % 1);
  raf = requestAnimationFrame(frame);
}
// ---- hands ----
const where = (e) => {
  const r = band ? cv.getBoundingClientRect() : { left: 0, top: 0, width: vw, height: vh };
  return [((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2];
};
const hit = (p, r) => {
  const q = proj(p);
  return Math.hypot((q[0] * 2 - 1 - mouse.x) * hw, ((q[1] * 2 - 1 - mouse.y) * VH) / 2) < r;
};
addEventListener('click', (e) => {
  if ((still && state.pinned === null) || e.target.closest('a,button')) return;
  const [x, y] = where(e);
  mouse.fast = Math.min(1, Math.hypot(mouse.x - x, mouse.y - y));
  mouse.x = x;
  mouse.y = y;
  mouse.on = true;
  const p = ray(x, y, 9.6);
  for (let i = 0; i < 3; i++) {
    wake.set([...p, state.t + i * 0.12], state.wakeN * 4);
    state.wakeN = (state.wakeN + 1) % 12;
  }
  if (
    spells() &&
    state.L.mine &&
    !state.L.mine.away &&
    !state.fuse &&
    hit(state.L.mine.p, state.L.mine.s * 1.1)
  )
    state.fuse = 0.9;
  if (state.L.ang && hit(state.L.ang.p, state.L.ang.s * 1.2)) state.L.ang.snap = 1.7;
});
// a flash of the lamp, by a tap on the water or by the button; the far animals pass it on
const flash = (p) => {
  if (state.L.far?.call(p[0], p[1], state.t)) sound?.tick();
};
addEventListener('click', (e) => {
  if (
    !state.L.far ||
    still ||
    e.target.closest?.('a,button') ||
    (state.L.ang && hit(state.L.ang.p, state.L.ang.s * 1.2))
  )
    return;
  const [x, y] = where(e);
  flash([cam[0] + x * hw, cam[1] + (y * VH) / 2]);
});
const press = (s, f) => $(s).forEach((b) => b.addEventListener('click', () => f(b)));
const now3 = () => {
  if (still) {
    state.jumpLamp = true;
    lamp.k = lamp.on;
    state.dark = lamp.on ? 0 : 1;
    step(0.001);
    words();
    render();
  }
};
const torch = () => {
  lamp.on = lamp.on ? 0 : 1;
  sound?.click();
  $('[data-lamp]').forEach((b) => {
    b.setAttribute('aria-pressed', !lamp.on);
    b.textContent = lamp.on ? 'Lamp off' : 'Lamp on';
  });
  root.classList.toggle('dark', !lamp.on);
  now3();
};
press('[data-lamp]', torch);
const say = () => {
  const label = spells()
    ? 'Set the mine off'
    : apps.app?.motion === 'attract'
      ? 'Pull the shoal'
      : apps.app?.motion === 'orbit'
        ? 'Spin the shoal'
        : 'Scatter the shoal';
  for (const el of $('[data-blow]')) el.textContent = label;
};
let redraw = 0,
  chime = 0;
function repaint() {
  if (still && !redraw && state.pinned === null && !document.hidden)
    redraw = requestAnimationFrame(() => {
      redraw = 0;
      if (document.hidden) return;
      step(0.0001);
      words();
      render();
    });
}
if (!band) {
  say();
  apps.on(() => {
    clearTimeout(chime);
    state.fuse = 0;
    state.turn = 99;
    shock.k = shock.r = 0;
    state.odd = state.odds = 0;
    const L = state.L;
    if (L.leviathan) L.leviathan.t = 99;
    for (const octopus of L.dumbos || []) octopus.s = 0.001;
    if (L.dog) {
      L.dog.off.fill(0);
      L.dog.v.fill(0);
      L.dog.spin = 0;
    }
    if (L.mine) L.mine.away = L.mine.heat = L.mine.sway = 0;
    if (L.word)
      Object.assign(L.word, { spell: FIRST, want: '', back: 0, next: null, won: 0, t: 99, hold: false });
    for (const line of $('.news')) line.textContent = '';
    say();
    pulse();
    repaint();
  });
}
press('[data-blow]', () => {
  if (!spells()) {
    pulse();
    sound?.tick();
    repaint();
    return;
  }
  if (!state.L.mine) return;
  if (still) {
    state.L.mine.away = 0;
    state.odd = state.odds = 0;
    for (const b of state.L.dumbos) b.s = 0.001;
    if (state.L.leviathan) state.L.leviathan.t = 99;
    bang();
    // At rest show the result directly. A long warm-up used to update the
    // entire ocean a hundred times on this tap.
    const { mine, word, dog, dumbos, leviathan } = state.L;
    if (word) {
      word.t = 3;
      dog.v.fill(0);
      dog.spin = 0;
    }
    if (leviathan?.t === 0) leviathan.t = 5.5;
    for (const b of dumbos)
      if (b.age === 0) {
        b.age = 5.5;
        b.s = b.full;
        b.p = [...b.home];
      }
    mine.away = 5.5;
    shock.k = 0.29;
    shock.r = 46;
    if (state.odds > 0) state.odd = 1;
    // Turning the camera halfway round would freeze the letters upside down behind the controls.
    state.turn = 99;
    step(0.001);
    words();
    render();
    return;
  }
  if (!state.fuse && state.L.mine && !state.L.mine.away) state.fuse = 0.02;
});
press('[data-take]', (b) => {
  const w = state.L.word,
    whole = b.dataset.take === 'whole';
  if (!w || !spells()) return;
  w.want = whole ? 'whole' : '';
  w.back = 0;
  w.next = null;
  w.won = 0;
  w.t = still ? 5 : 0;
  if (!whole) {
    w.spell = FIRST;
    w.hop = still ? 0 : 2;
  }
  clearTimeout(chime);
  chime = setTimeout(() => sound?.chime(whole ? 5 : 3), whole ? 3900 : 100);
  w.hold = still && whole;
  now3();
});
press('[data-call]', () =>
  flash(proj(lamp.aim).map((v, i) => (i ? cam[1] + ((v * 2 - 1) * VH) / 2 : cam[0] + (v * 2 - 1) * hw))),
);
let desk;
press('[data-sound]', (b) => {
  if (sound) {
    clearTimeout(chime);
    sound.stop();
    sound = null;
  } else {
    sound = desk ??= noises();
    sound.start();
  }
  b.setAttribute('aria-pressed', !!sound);
  b.textContent = sound ? 'Sound off' : 'Sound on';
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    cancelAnimationFrame(raf);
    raf = 0;
    cancelAnimationFrame(redraw);
    redraw = 0;
    clearTimeout(chime);
  } else {
    wake2();
    repaint();
  }
});
if (band)
  new IntersectionObserver(([e]) => {
    live = e.isIntersecting;
    if (!live) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else wake2();
  }).observe(cv);
let rt = 0,
  w0 = vw,
  h0 = vh;
addEventListener('resize', () => {
  clearTimeout(rt);
  rt = setTimeout(async () => {
    if (Math.abs(cv.clientWidth - w0) < 2 && Math.abs(cv.clientHeight - h0) < 2) return;
    w0 = cv.clientWidth;
    h0 = cv.clientHeight;

    measure();
    size();
    state.open = 9;
    await fill().catch(fail);
    wake2();
  }, 160);
});
if (still && state.pinned === null) {
  addEventListener(
    'scroll',
    () => {
      state.jump = state.jumpLamp = true;
      repaint();
    },
    { passive: true },
  );
}
if (full) {
  const go = (u) => {
    const i = clamp(Math.floor(u), 0, docY.length - 1),
      j = Math.min(docY.length - 1, i + 1);
    state.pinY = mix(docY[i], docY[j], u - i);
    scrollTo(0, state.pinY);
  };
  if (state.pinned !== null) {
    window.world = {
      tris: () => herds.filter((h) => h.on && h.g).map((h) => [h.k, h.n, Math.round((h.g.n / 3) * h.n)]),
      run(k) {
        for (let i = 0; i < k; i++) step(0.05);
        words();
        render();
      },
      L: () => state.L,
      mouse,
      lamp,
      torch,
      bang: (k) => {
        state.blown = k;
        bang();
      },
      take: (s) => $(`[data-take=${s}]`)[0].click(),
      call: (x, y) => state.L.far.call(cam[0] + x * hw, cam[1] + (y * VH) / 2, state.t),
      point: (x, y) => {
        mouse.x = x;
        mouse.y = y;
        mouse.on = true;
      },
    };
    window.photograph = (u, k = 20) => {
      state.pinned = u;
      go(u);
      state.jump = state.jumpLamp = true;
      step(0.02);
      state.jumpLamp = true;
      world.run(k);
      return u;
    };
    photograph(state.pinned, +(qs.get('warm') || 20));
  }
  document.title += ' ready';
} else wake2();
