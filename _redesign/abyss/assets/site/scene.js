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
  docY,
  measure,
  size,
  cam,
  mouse,
  lamp,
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
  rest,
} from './cast.js';
import { letters, step } from './moves.js';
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
letters();
if (band) {
  state.Y = [0];
  state.stops = [];
}
const wipe = () => {
    for (const h of herds) {
      gl.deleteVertexArray(h.a);
      gl.deleteBuffer(h.b);
      forget(h);
    }
    herds.length = 0;
    state.L = {};
  },
  pause = () => new Promise((r) => setTimeout(r, 0));
const first = () => {
    name();
    snow();
  },
  later = [jellies, shoal, rope, mine, octopods, word, angler, view2, bottom, rest];
async function fill(all) {
  wipe();
  if (band) {
    bandSea();
    return;
  }
  first();
  for (const f of later) {
    if (!all) await pause();
    f();
  }
  herds.sort(
    (a, b) =>
      (({ puff: 1, zooid: 2, comb: 3, snow: 4 })[a.k] || 0) -
      ({ puff: 1, zooid: 2, comb: 3, snow: 4 }[b.k] || 0),
  );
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
const wait = async () => {
  for (const h of herds) {
    await W.ready([h.K.p, ...(h.K.s ? [h.K.s] : [])]);
  }
};
await W.ready(W.first);
const full = state.pinned !== null || still;
if (full) {
  await fill(true);
  await wait();
} else {
  wipe();
  if (band) bandSea();
  else first();
  await wait();
}
state.jump = state.jumpLamp = true;
const loose = () => {
  step(0.016);
  if (full) {
    for (let i = 0; i < 60; i++) step(0.04);
    if (still) state.open = 9;
  }
  words();
  render();
};
loose();
root.classList.add('lit');
if (!full && !band) {
  (async () => {
    for (const f of later) {
      await pause();
      f();
      for (const h of herds)
        while (!W.done(h.K.p) || (h.K.s && !W.done(h.K.s))) await new Promise((r) => setTimeout(r, 30));
    }
    const o = { puff: 1, zooid: 2, comb: 3, snow: 4 };
    herds.sort((a, b) => (o[a.k] || 0) - (o[b.k] || 0));
  })().catch(fail);
}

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
  if (gap < 1500 && ++n > 6) {
    slow = slow * 0.92 + gap * 0.08;
    if (slow > 26 && n % 20 === 0) {
      if (state.scale > 0.42) {
        state.scale *= 0.84;
        size();
      } else state.steps = 9;
    }
  }
  step(dt);
  words();
  render((n * 0.618) % 1);
  raf = requestAnimationFrame(frame);
}
// ---- hands ----
const where = (e) => {
  const r = band ? cv.getBoundingClientRect() : { left: 0, top: 0, width: vw, height: vh };
  return [((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2];
};
let lx = 0,
  ly = 0;
addEventListener(
  'pointermove',
  (e) => {
    const [x, y] = where(e);
    mouse.x = clamp(x, -1.1, 1.1);
    mouse.y = clamp(y, -1.1, 1.1);
    mouse.on = true;
    mouse.fast = (mouse.fast || 0) + Math.hypot(x - lx, y - ly);
    const d = Math.hypot((x - lx) * hw, ((y - ly) * VH) / 2);
    if (d > 0.3) {
      lx = x;
      ly = y;
      const p = ray(mouse.x, mouse.y, 9.6);
      wake.set([...p, state.t], state.wakeN * 4);
      state.wakeN = (state.wakeN + 1) % 12;
    }
  },
  { passive: true },
);
for (const ev of ['pointerup', 'pointercancel'])
  addEventListener(ev, (e) => {
    if (e.pointerType !== 'mouse')
      setTimeout(() => {
        mouse.on = false;
      }, 1800);
  });
root.addEventListener('pointerleave', (e) => {
  if (e.pointerType === 'mouse') mouse.on = false;
});
const hit = (p, r) => {
  const q = proj(p);
  return Math.hypot((q[0] * 2 - 1 - mouse.x) * hw, ((q[1] * 2 - 1 - mouse.y) * VH) / 2) < r;
};
addEventListener('pointerdown', (e) => {
  if ((still && state.pinned === null) || e.target.closest('a,button')) return;
  const [x, y] = where(e);
  mouse.x = x;
  mouse.y = y;
  mouse.on = true;
  const p = ray(x, y, 9.6);
  for (let i = 0; i < 3; i++) {
    wake.set([...p, state.t + i * 0.12], state.wakeN * 4);
    state.wakeN = (state.wakeN + 1) % 12;
  }
  if (state.L.mine && !state.L.mine.away && !state.fuse && hit(state.L.mine.p, state.L.mine.s * 1.1))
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
    for (let i = 0; i < 40; i++) step(0.05);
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
press('[data-blow]', () => {
  if (still) {
    state.L.mine.away = 0;
    bang();
    for (let i = 0; i < 110; i++) step(0.05);
    render();
    return;
  }
  if (!state.fuse && state.L.mine && !state.L.mine.away) state.fuse = 0.02;
});
press('[data-take]', (b) => {
  const w = state.L.word,
    whole = b.dataset.take === 'whole';
  if (!w) return;
  w.want = whole ? 'whole' : '';
  w.back = 0;
  w.next = null;
  w.won = 0;
  w.t = still ? 5 : 0;
  if (!whole) {
    w.spell = FIRST;
    w.hop = still ? 0 : 2;
  }
  setTimeout(() => sound?.chime(whole ? 5 : 3), whole ? 3900 : 100);
  w.hold = still && whole;
  now3();
});
press('[data-call]', () =>
  flash(proj(lamp.aim).map((v, i) => (i ? cam[1] + ((v * 2 - 1) * VH) / 2 : cam[0] + (v * 2 - 1) * hw))),
);
press('[data-sound]', (b) => {
  sound = sound ? (sound.stop(), null) : noises();
  b.setAttribute('aria-pressed', !!sound);
  b.textContent = sound ? 'Sound off' : 'Sound on';
});
document.addEventListener('visibilitychange', wake2);
if (band)
  new IntersectionObserver(([e]) => {
    live = e.isIntersecting;
    wake2();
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
    await fill(true);
    await wait();
    state.open = 9;
    state.jump = state.jumpLamp = true;
    full ? loose() : wake2();
  }, 160);
});
if (still && state.pinned === null) {
  let q = 0;
  addEventListener(
    'scroll',
    () => {
      if (!q)
        q = requestAnimationFrame(() => {
          q = 0;
          state.jump = state.jumpLamp = true;
          step(0.0001);
          words();
          render();
        });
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
  } else {
    render();
  }
  document.title += ' ready';
} else wake2();
