/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Seven worlds, each inside the one before: getting them ready, and what the visitor can do to them.
import { output } from './sound/page.js';
import { bookmark, readingApp, leaveScene } from './reader.js';
import { lowPower } from './surface.js';
import { words_ } from './captions.js';
import { state } from './state.js';
import { clamp } from './kit/shape.js';
import { write, ink } from './kit/strokes.js';
import { apps } from './apps.js';
import { draw as impression } from './marks.js';
import { speller, tiles as letterTiles } from './speller.js';
import { root, qs, band, still, calm, N, TAN, canvas, stops, $, mod, fail } from './zoom.js';
import { gl, par, done, bake } from './gpu.js';
import { letters, P, W, want, vw, vh, asp, B, plan, cpu, layout, build } from './pages.js';
import { into, cam, draw } from './draw.js';
import { tiles, bug, clap, glint, send, deal, rack, come, blow, live } from './board.js';
import { yFor, q, visit, spin, advance } from './fall.js';
import { listen } from './noises.js';

/* one sound that seems to fall for ever, if you ask for it */
export let au = null;
listen?.addEventListener('click', () => {
  const on = listen.getAttribute('aria-pressed') !== 'true';
  if (on && !au) {
    const c = output(),
      o = c.createGain(),
      f = c.createBiquadFilter();
    o.gain.value = 0;
    f.type = 'lowpass';
    f.frequency.value = 1800;
    o.connect(f).connect(c.destination);
    au = {
      c,
      out: o,
      on: true,
      v: Array.from({ length: 8 }, () => {
        const a = c.createOscillator(),
          g = c.createGain();
        a.type = 'triangle';
        g.gain.value = 0;
        a.connect(g).connect(o);
        a.start();
        return { o: a, g };
      }),
    };
  }
  if (au) {
    au.on = on;
    on ? au.c.resume() : setTimeout(() => au.on || au.c.suspend(), 700);
    if (!on) au.out.gain.setTargetAtTime(0, au.c.currentTime, 0.1);
  }
  listen.setAttribute('aria-pressed', on);
  listen.textContent = on ? 'Sound off' : 'Sound on';
});

let run = 0,
  release;
export const seenNow = () => !document.hidden && !(band && scrollY > canvas.clientHeight),
  loop = (now) => {
    run = 0;
    const raw = Math.max(0, now - state.last) / 1000;
    state.last = now;
    if (!state.ready || !seenNow()) return;
    advance(clamp(raw, 0, 0.05), raw);
    // Behind the loader nobody sees it, and the next pictures are being made
    if (window.loading?.busy && !calm) return wake();
    draw();
    if (raw < 1.5 && raw > 0 && !calm) {
      state.slow = raw > 1 / 36 ? state.slow + raw : Math.max(0, state.slow - raw * 0.6);
      if (state.slow > 1.2 && state.scale > 0.3) {
        state.scale = Math.max(0.3, state.scale * 0.8);
        state.slow = -0.9;
        build();
        draw(); // a new size empties the canvas
      }
    }
    if (!calm) wake();
  },
  wake = () => {
    if (!run && state.ready) run = requestAnimationFrame(loop);
  };
if (!band) {
  addEventListener(
    'scroll',
    () => {
      if (!state.ready || state.pin != null || canvas.clientWidth !== vw || canvas.clientHeight !== vh)
        return;
      const down = scrollY > state.lastY;
      if (down) spin();
      state.lastY = scrollY;
      wake();
    },
    { passive: true },
  );
  const world = (e) => {
    const i = mod(Math.round(state.z)),
      c = cam(state.z);
    let k = c.c;
    if (mod(c.g) !== i) k = into(k, i);
    const X = ((e.clientX / innerWidth) * 2 - 1) * asp * k.z * TAN,
      Y = (1 - (e.clientY / innerHeight) * 2) * k.z * TAN;
    return [i, k.x + X, k.y + Y];
  };
  const tap = (e) => {
    if (!state.ready || Math.abs(state.z - Math.round(state.z)) > 0.2) return;
    const [i, x, y] = world(e);
    glint.on = true;
    glint.until = state.t + 1.5;
    glint.tx = (e.clientX / innerWidth) * 2 - 1;
    glint.ty = 1 - (e.clientY / innerHeight) * 2;

    if (i === 1) {
      const b = plan[1].u.uBomb;
      if (Math.hypot(x - b[0], y - b[1]) < b[2] * 1.25) return blow();
      if (state.tCharm) return;
      const q = tiles.find((q) => q.s > 0.5 && !q.go && Math.hypot(q.x - x, q.y - y) < plan[1].tiles.s * 1.4);
      if (q) send(q, [q.x, q.y, 0.115, q.a], 0, 0.5, 6.283);
    }
    if (i === 3) clap.to = 1;
    if (i === 4 && state.t - bug.on > 3.4) {
      bug.on = state.t;
      bug.fx = bug.x;
      bug.fy = bug.y;
      bug.gx = x - plan[4].u.uBug[0];
      bug.gy = y - plan[4].u.uBug[1];
      bug.a = Math.atan2(bug.gy - bug.fy, bug.gx - bug.fx);
    }
    if (calm) {
      live(0.05);
      draw();
    }
  };
  canvas.addEventListener('click', tap);
  $('[data-blow]')?.addEventListener('click', blow);
  for (const s of stops)
    s.addEventListener('focusin', (event) => {
      if (!state.ready) return;
      const i = +s.dataset.stop;
      if (
        mod(Math.round(state.z)) !== i ||
        Math.abs(state.z - Math.round(state.z)) > 0.12 ||
        (state.rows[i]?.more && event.target.matches(':focus-visible'))
      ) {
        visit(i, event.target);
        words_();
      }
    });
  for (const a of document.querySelectorAll('a[href^="#"]'))
    a.addEventListener('click', (e) => {
      const s = $(a.getAttribute('href'));
      if (state.ready && s?.dataset.stop) {
        e.preventDefault();
        visit(+s.dataset.stop);
        s.querySelector('a, button')?.focus({ preventScroll: true });
      }
    });
}
if (!band)
  $('.return').addEventListener('focusin', () => {
    if (state.ready && mod(Math.round(state.z)) < 5) {
      visit(6);
      words_();
    }
  });
document.addEventListener('visibilitychange', () => {
  state.last = performance.now();
  wake();
  if (au?.on) document.hidden ? au.c.suspend() : au.c.resume();
});
if (band) addEventListener('scroll', wake, { passive: true });

const first = band ? +band.dataset.level || 0 : state.pin != null ? mod(Math.floor(state.pin)) : 0;
want(first);
if (!band) want(mod(first + 1));
const LACQUER = [
  [0.7, 0.031, 0.013, 1],
  [0.26, 0.04, 0.58, 2],
  [0.009, 0.26, 0.76, 3],
  [0.01, 0.33, 0.22, 4],
];
// Distance maps survive a resize. Keep a few of the most recent impressions.
const charms = new Map();
function makeCharm(d) {
  const selected = apps.app && apps.app !== speller;
  state.tCharm = null;
  state.tilt = state.twirl = state.flash = 0;
  const words = $('.news');
  if (words) words.textContent = '';
  state.colour = [0, 0, 0, 0];
  const button = $('[data-blow]');
  if (button) button.textContent = selected ? 'Spin the charm' : 'Set off the bomb';
  if (!selected) return;
  const i = { attract: 0, orbit: 1, pour: 2 }[apps.app.motion] ?? Math.max(0, apps.at - 1) % LACQUER.length;
  state.colour = LACQUER[i];
  state.turn = calm || !d ? -99 : state.t;
  state.turnDir = d || 1;
  if (charms.has(apps.app)) {
    state.tCharm = charms.get(apps.app);
    charms.delete(apps.app);
    charms.set(apps.app, state.tCharm);
    return;
  }
  state.tCharm = letters(
    (ctx, at, k) => {
      ctx.fillStyle = '#fff';
      impression(ctx, apps.app, ...at(0, 0), 2.12 * k);
    },
    [0, 0, 1.24, 1.24],
    256,
  );
  charms.set(apps.app, state.tCharm);
  if (charms.size > 5) {
    const [first, t] = charms.entries().next().value;
    gl.deleteTexture(t);
    charms.delete(first);
  }
}
function plain(error) {
  const restore = !band && state.ready && leaveScene();
  state.ready = false;
  cancelAnimationFrame(run);
  release?.();
  if (au?.on) {
    au.on = false;
    au.c.suspend();
  }
  fail(error);
  if (restore) restore();
}
const start = () => {
  if (gl.isContextLost()) return;
  try {
    if (state.pin == null && par && ![P.noise, P.fibres, P.lens, P.down, P.up, P.film, W[first]].every(done))
      return setTimeout(start, 30);
    state.noise = bake(P.noise, 512, 512, gl.RGBA8, gl.UNSIGNED_BYTE, gl.REPEAT, {});
    const many = Math.max(1, letterTiles.length);
    state.tGlyph = letters(
      (x, at, k) =>
        letterTiles.forEach(({ letter: c, i }) =>
          ink(x, write(c), ...at(i + 0.5, 0.5), 0.52 * k, 0.52 * k, 0.155 * k),
        ),
      [many / 2, 0.5, many / 2, 0.5],
      160 * many,
    );
    state.tGlyph.box = 0;
    if (!band) makeCharm(0);
    const restore = !band && bookmark();
    if (!band) root.classList.add('deep');
    layout();
    const u = plan[1].u,
      big = band || ((cpu || lowPower) && state.pin == null) ? 1024 : asp < 0.95 ? 1344 : 1792;
    state.fibre =
      band && first !== 1 && first !== 0
        ? state.noise
        : bake(
            P.fibres,
            big,
            Math.round((big * u.uArea[3]) / u.uArea[2]),
            gl.RGBA16F,
            gl.HALF_FLOAT,
            gl.CLAMP_TO_EDGE,
            { uArea: u.uArea },
          );
    deal();
    if (calm) {
      come();
      for (const q of tiles)
        if (q.go) {
          [q.x, q.y, q.z, q.a] = q.go.to;
          q.s = 1;
          q.go = null;
        }
      state.t = 7;
    }
    if (!band)
      release = apps.onFrame(({ d }) => {
        makeCharm(d);
        deal();
        if (calm || state.pin != null) draw();
      });
    state.z = band ? first : (state.pin ?? 0);
    const i = stops.findIndex((s) => '#' + s.id === location.hash);
    state.ready = true;
    if (restore) {
      let placed = false;
      restore((_, el, control) => {
        placed = true;
        visit(+el.dataset.stop, control);
      });
      if (!placed && i > 0) visit(+stops[i].dataset.stop);
    }
    state.lastY = scrollY;
    advance(0.001);
    draw();
    root.classList.add('lit');
  } catch (e) {
    return plain(e);
  }
  // Remember the app key and the running line before remeasuring the
  // page. A 90-degree turn may already have shortened the scroll area.
  function refit() {
    if (!state.ready) return;
    const oldRack = plan[1].tiles;
    if (band || state.pin != null) {
      layout();
      rack(oldRack);
      draw();
      return;
    }
    const f = q(state.lastY) - state.off;
    const i = mod(Math.round(f));
    const row = state.rows[i];
    const target =
      i === 1 &&
      readingApp(
        false,
        stops.find((s) => +s.dataset.stop === i),
      );
    const along = row.more ? clamp((state.lastY - row.y) / row.more) : 0;
    layout();
    rack(oldRack);
    if (target) visit(i, target);
    else {
      const y = yFor(f) + (!Number.isInteger(f) ? 0 : along * state.rows[i].more);
      scrollTo({ top: y, behavior: 'instant' });
      state.lastY = scrollY;
    }
    draw();
  }
  let rz = 0;
  addEventListener('resize', () => {
    if (rz) return;
    rz = requestAnimationFrame(() => {
      rz = 0;
      if (
        !canvas.clientWidth ||
        !canvas.clientHeight ||
        (canvas.clientWidth === vw && canvas.clientHeight === vh)
      )
        return;
      refit();
    });
  });
  if (document.fonts?.status === 'loading') document.fonts.ready.then(refit);
  if (state.pin != null) {
    window.world = {
      run: (n) => {
        for (let i = 0; i < n; i++) advance(0.05);
        draw();
      },
      blow,
      tiles,
      bug,
      clap,
      glint,
      go: (v) => {
        state.pin = v;
      },
    };
    window.photograph = (v, n = 20) => {
      if (v < 0 || v >= N) return false;
      state.pin = v;
      if (!band) scrollTo({ top: yFor(v), behavior: 'instant' });
      for (let i = 0; i < n; i++) advance(0.05);
      draw();
      return [mod(Math.floor(v)), B.w];
    };
    photograph(state.pin, +(qs.get('warm') || 20));
    document.title += ' ready';
    return;
  }
  if (still) return;
  state.last = performance.now();
  wake();
  if (!band && !calm) {
    let i = first + 1;
    // the next pictures are linked before the page opens, and what is left of them after that
    const ahead = new Promise((go) => {
      const more = () => {
        if (!state.ready || i > first + 6) return go();
        if (done(want(mod(i)))) i++;
        setTimeout(more, window.loading?.on ? 8 : 60);
      };
      more();
    });
    window.loading?.wait(ahead);
  }
};
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  plain('lost');
});
setTimeout(start, 0);
