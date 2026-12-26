/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Seven worlds, each inside the one before: getting them ready, and what the visitor can do to them.
import { state } from './state.js';
import { clamp } from './kit/shape.js';
import { write, ink } from './kit/strokes.js';
import { tiles as letterTiles } from './words.js';
import { root, qs, band, still, calm, N, TAN, canvas, stops, $, mod, fail } from './zoom.js';
import { gl, par, done, bake } from './gpu.js';
import { letters, P, W, want, vw, vh, asp, B, plan, cpu, layout, build } from './pages.js';
import { into, cam, draw } from './draw.js';
import { tiles, bomb, bug, clap, mouse, send, deal, come, blow, live } from './board.js';
import { step, q, visit, spin, advance } from './fall.js';
import { listen } from './noises.js';

/* one sound that seems to fall for ever, if you ask for it */
export let au = null;
listen?.addEventListener('click', () => {
  const on = listen.getAttribute('aria-pressed') !== 'true';
  if (on && !au) {
    const c = new (window.AudioContext || window.webkitAudioContext)(),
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

let run = 0;
export const seenNow = () => !document.hidden && !(band && scrollY > canvas.clientHeight),
  loop = (now) => {
    run = 0;
    const raw = Math.max(0, now - state.last) / 1000;
    state.last = now;
    if (!seenNow()) return;
    advance(clamp(raw, 0, 0.05));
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
      if (scrollY !== state.lastY) state.idle = 0;
      const down = scrollY > state.lastY;
      if (down) spin();
      state.lastY = scrollY;
      wake();
    },
    { passive: true },
  );
  addEventListener(
    'wheel',
    (e) => {
      state.idle = 0;
      if (scrollY <= 0 && e.deltaY < 0 && !e.ctrlKey) {
        state.off -= N;
        scrollTo({ top: step * N - 2, behavior: 'instant' });
        state.lastY = scrollY;
      }
    },
    { passive: true },
  );
  let ty = 0;
  addEventListener(
    'touchstart',
    (e) => {
      ty = e.touches[0].clientY;
      state.idle = 0;
    },
    { passive: true },
  );
  addEventListener(
    'touchmove',
    (e) => {
      state.idle = 0;
      if (scrollY <= 0 && e.touches[0].clientY > ty + 12) {
        state.off -= N;
        scrollTo({ top: step * N - 2, behavior: 'instant' });
        state.lastY = scrollY;
      }
    },
    { passive: true },
  );
  addEventListener('keydown', (e) => {
    state.idle = 0;
    if (scrollY <= 0 && ['ArrowUp', 'PageUp'].includes(e.key) && !e.target.closest?.('button')) {
      state.off -= N;
      scrollTo({ top: step * N - 2, behavior: 'instant' });
      state.lastY = scrollY;
    }
  });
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
    if (Math.abs(state.z - Math.round(state.z)) > 0.2) return;
    const [i, x, y] = world(e);
    if (i === 1) {
      const b = plan[1].u.uBomb;
      if (Math.hypot(x - b[0], y - b[1]) < b[2] * 1.25) return blow();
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
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    const at = performance.now();
    clearTimeout(state.held?.w);
    const me = { x: e.clientX, y: e.clientY, at, way: e.shiftKey ? -1 : 1 };
    me.w = setTimeout(() => {
      if (calm) return;
      state.held = me;
      bomb.way = me.way;
      root.classList.add('held');
      wake();
    }, 220);
    const end = (ev) => {
        clearTimeout(me.w);
        state.held = null;
        root.classList.remove('held');
        for (const n of ['pointerup', 'pointercancel']) removeEventListener(n, end);
        removeEventListener('pointermove', move);
        if (
          ev.type === 'pointerup' &&
          performance.now() - at < 230 &&
          Math.hypot(ev.clientX - me.x, ev.clientY - me.y) < 8
        )
          tap(ev);
      },
      move = (ev) => {
        if (!state.held && Math.hypot(ev.clientX - me.x, ev.clientY - me.y) > 9) clearTimeout(me.w);
      };
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, end);
    addEventListener('pointermove', move, { passive: true });
  });
  canvas.addEventListener('contextmenu', (e) => {
    if (state.held) e.preventDefault();
  });
  $('[data-blow]')?.addEventListener('click', blow);
  for (const s of stops)
    s.addEventListener('focusin', () => {
      const i = +s.dataset.stop;
      if (mod(Math.round(state.z)) !== i || Math.abs(state.z - Math.round(state.z)) > 0.12) visit(i);
    });
  for (const a of document.querySelectorAll('a[href^="#"]'))
    a.addEventListener('click', (e) => {
      const s = $(a.getAttribute('href'));
      if (s?.dataset.stop) {
        e.preventDefault();
        visit(+s.dataset.stop);
        s.querySelector('a, button')?.focus({ preventScroll: true });
      }
    });
}
addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType === 'touch') return;
    mouse.on = true;
    mouse.tx = (e.clientX / innerWidth) * 2 - 1;
    mouse.ty = 1 - (e.clientY / innerHeight) * 2;
  },
  { passive: true },
);
document.documentElement.addEventListener('pointerleave', () => {
  mouse.on = false;
  mouse.tx = mouse.ty = 0;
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
const start = () => {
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
    if (!band) root.classList.add('deep');
    layout();
    const u = plan[1].u,
      big = band || (cpu && state.pin == null) ? 1024 : 2048;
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
    state.z = band ? first : (state.pin ?? 0);
    const i = stops.findIndex((s) => '#' + s.id === location.hash);
    state.ready = true;
    if (i > 0 && !band && state.pin == null) {
      state.off = +stops[i].dataset.stop - scrollY / step;
      state.z = q();
    }
    state.lastY = scrollY;
    advance(0.001);
    draw();
    root.classList.add('lit');
  } catch (e) {
    return fail(e);
  }
  let rz = 0;
  addEventListener('resize', () => {
    cancelAnimationFrame(rz);
    if (canvas.clientWidth === vw && canvas.clientHeight === vh) return;
    const f = band ? 0 : q();
    layout();
    if (!band && state.pin == null) state.off = f - scrollY / step;
    draw();
  });
  document.fonts?.ready.then(() => {
    layout();
    draw();
  });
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
      mouse,
      go: (v) => {
        state.pin = v;
      },
    };
    window.photograph = (v, n = 20) => {
      state.pin = v;
      // held still the page isn't scrolled, and these two would stand where nobody sees them
      $('.exits').style.visibility = v < 0.5 ? '' : 'hidden';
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
    const more = () => {
      if (i > first + 6) return;
      if (done(want(mod(i)))) i++;
      setTimeout(more, 60);
    };
    more();
  }
};
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  fail('lost');
});
setTimeout(start, 0);
