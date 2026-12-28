/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page while it is open: one frame after another, only as sharp as this machine can keep up with.
import { bookmark } from './reader.js';
import { whileVisible } from './visible.js';
import { $, S, r, root, cv, px, pin, warm, still, held } from './set.js';
import { size, lay, stand, draw } from './layout.js';
import { acts, hire, move } from './cast.js';
import { stars } from './burst.js';
import { look, tap, over } from './pointing.js';
import { repaint } from './chips.js';
import { sound } from './noises.js';
import * as studio from './studio.js';

let alive = true;
const isClose = (c) => c.top < scrollY + S.H * 0.7 && c.top + c.high > scrollY + S.H * 0.3;

/* ---------- a frame ---------- */
function visit() {
  const mid = scrollY + S.H / 2;
  let best = Infinity;
  let now = S.now;
  for (const c of acts) {
    const away = Math.max(0, c.top - mid, mid - c.top - c.high);
    if (away < best) {
      best = away;
      now = c;
    }
    c.close = isClose(c);
    if (c.close && !c.want) {
      c.want = true;
      if (c.a && c !== acts[0]) c.w.postMessage({ t: 'grow' });
    }
    if (c.seen && !c.w && !c.asleep) hire(c);
  }
  if (now === S.now) return;
  if (S.now) sound.play('roll', { gain: 0.6 });
  S.now = now;
  sound.mood([...new Set(acts.map((c) => c.el))].indexOf(now.el));
}
function act(c, dt) {
  if (!c.a) return;
  look(c, dt);
  move(c, dt);
}
function frame(dt) {
  S.t += dt;
  stand();
  visit();
  if (!held) {
    S.shake = Math.max(0, S.shake - dt * 1.4);
    repaint();
  }
  for (const c of acts) if (c.seen) act(c, dt);
  stars.step(dt, -px(S.H));
  draw();
}

/* ---------- as sharp as the machine allows ---------- */
let slow = 0, // rises while frames come late
  frames = 0,
  rises = 0;
function pace(gap) {
  if (gap > 1500 || frames++ < 20) return;
  slow = slow * 0.92 + (gap > 26 ? 1 : gap > 19 ? 0.4 : -0.12) * 0.08;
  if (slow > 0.55 && S.dpr > 0.42) S.dpr = Math.max(0.42, S.dpr * 0.8);
  else if (slow < -0.115 && S.dpr < 1 && rises < 4) {
    S.dpr = Math.min(1, S.dpr * 1.12);
    rises++;
  } else return;
  slow = 0;
  size();
  // fewer hairs too, and each a little wider
  for (const c of acts)
    if (c.hairs && c.a) {
      c.a.b.fur.geometry.instanceCount = (c.hairs * (S.dpr > 0.8 ? 1 : S.dpr > 0.6 ? 0.75 : 0.5)) | 0;
      if (S.dpr <= 0.8) c.a.H.wide.value *= 1.15;
    }
}
let last = 0,
  scrolled = null;
function loop(ms) {
  if (!alive) return false;
  const gap = Math.max(0, ms - last);
  last = ms;
  if (!S.W && !size()) return;
  if (!still) {
    pace(gap);
    frame(Math.min(0.05, gap / 1000));
  } else if (S.dirty || scrollY !== scrolled) {
    scrolled = scrollY;
    frame(0);
  }
}

/* ---------- begin ---------- */
cv.addEventListener('webglcontextlost', () => {
  alive = false;
  for (const c of acts) c.w?.terminate();
  root.classList.remove('js', 'lit', 'grown');
});
const restore = bookmark('.wall');
root.classList.add('js');
size();
restore();
hire(acts[0]);
addEventListener('resize', () => {
  if (size() && (held || document.hidden)) frame(0);
});
new ResizeObserver(() => {
  lay();
  S.dirty = true;
}).observe($('main'));
if (location.hash && !held) setTimeout(() => $(location.hash)?.scrollIntoView(), 60);

// wait until everybody in view has a coat
async function dressed() {
  frame(0);
  for (let i = 0; i < 1200; i++) {
    stand();
    const here = acts.filter((c) => c.seen && !c.asleep);
    for (const c of here) {
      c.want = true;
      hire(c);
    }
    if (here.every((c) => c.ready === 2 && performance.now() - c.fresh > 60)) return;
    await new Promise((done) => setTimeout(done, 50));
  }
}
const shown = () => {
  root.classList.add('lit', 'grown');
  document.title += ' ready';
};
if (pin == null) {
  whileVisible(loop, {
    resume(time) {
      last = time;
    },
  });
  if (still)
    dressed().then(() => {
      for (const c of acts) act(c, 0.05);
      draw();
      shown();
      // Other walls start as they come into range, even with motion reduced.
    });
} else {
  /* one place on the page, for photographs */
  const world = (window.world = {
    ...studio,
    acts,
    tap,
    over,
    dressed,
    run(n) {
      for (let i = 1; i < n; i++) {
        S.t += 0.05;
        for (const c of acts)
          if (c.seen) {
            c.close = isClose(c);
            act(c, 0.05);
          }
        stars.step(0.05, -px(S.H));
      }
      frame(n ? 0.05 : 0);
    },
  });
  window.photograph = async (u, steps = 20) => {
    const walls = [...document.querySelectorAll('.wall')],
      i = Math.min(walls.length - 1, Math.floor(u));
    lay();
    const c = acts.find((a) => a.el === walls[i]);
    scrollTo({ top: c.top + (u - i) * c.high, behavior: 'instant' });
    await dressed();
    world.run(Math.max(1, steps));
    return [r.info.render.triangles, r.info.render.calls];
  };
  photograph(pin, warm).then((cost) => {
    console.log('tris', cost.join());
    shown();
  });
}
requestAnimationFrame(() => root.classList.add('lit'));
