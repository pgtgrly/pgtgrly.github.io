/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A night in the library: everything that happens in the building.
import { state } from './state.js';
import { bookmark, onRestart, readingApp } from './reader.js';
import { mix, smooth } from './kit/shape.js';
import { nook } from './furniture.js';
import { DOOR } from './hall.js';
import { place } from './pics.js';
import { pick } from './stack.js';
import { U, BAY, WIDE } from './light.js';
import { Lens } from './life.js';
import { Catalogue } from './search.js';
import { sound } from './noises.js';
import { $, root, cv, qs, pin, still, held, look } from './main.js';
import { scene, cam, narrow, stops, P, hall, stack, flock, motes, beside, lens, ans } from './room.js';
import { poses, ease, stand } from './stand.js';
import { size, places, along, spot, type } from './panels.js';
import { ptr, under } from './pointing.js';
import { landed, fly } from './crossing.js';
import { lit, light, bang, boom } from './bomb.js';
import { company } from './company.js';
import { ladTo, lan, lanTo, weather } from './weather.js';
import { nk, box, ask, putBack, answer } from './asking.js';

const resumePlace = pin === null ? onRestart(() => state.u) : null;
ans.box.addEventListener('click', (e) => {
  if (e.target.closest('[data-do]')) putBack();
});
addEventListener('click', (e) => {
  if (!state.lib || e.target.closest('a, button, input, form, .shelf, label')) return;
  Object.assign(ptr, { x: e.clientX, y: e.clientY, at: performance.now() });
  let h = under(e.clientX, e.clientY);
  for (const [a, b] of [
    [0, 7],
    [0, -7],
    [6, 0],
    [-6, 0],
    [0, 14],
    [0, -14],
  ])
    h = h || under(e.clientX + a, e.clientY + b);
  if (h?.who) {
    state.pat = 1;
    sound.play(h.who);
    state.dirty = true;
  } else if (h && landed) {
    sound.play('slide');
    ask((box.value = stack.word(h.id).w));
  }
});
document.addEventListener('focusin', (e) => {
  const s = e.target.closest('[data-stop]');
  if (!s || !e.target.matches(':focus-visible')) return;
  const i = +s.dataset.stop;
  if (Math.abs(state.u - i) > 0.2 || ans.busy || stops[i].rise) {
    putBack();
    scrollTo({ top: spot(i, e.target), behavior: still || stops[i].rise ? 'instant' : 'smooth' });
  }
});

/* ---------- a frame ---------- */
function step(dt) {
  state.time += dt;
  const target = pin != null ? state.u : state.ready ? along(scrollY) : 0;
  if (pin == null && !ans.busy)
    state.u = still ? Math.round(target) : state.u + (target - state.u) * (1 - Math.exp(-dt * 4.2));
  if (!ans.busy && Math.abs(state.u - target) < 1e-4) state.u = target;
  ptr.in = !still && performance.now() - (ptr.at ?? -5000) < 1500;
  const k = still ? 1 : 1 - Math.exp(-dt * 4);
  ptr.sx += ((ptr.in && !still ? ((ptr.x / state.W) * 2 - 1) * (state.tall ? 0.25 : 1) : 0) - ptr.sx) * k;
  ptr.sy += ((ptr.in && !still ? (ptr.y / state.H) * 2 - 1 : 0) - ptr.sy) * k;
  answer(dt);
  stand();
  fly(dt);
  boom(dt);
  const at = ans.busy ? 0 : Math.round(state.u);
  if (at !== sound.at) sound.mood(at);
  const p = pick.uPick.value;
  p.y = still ? 1 : p.y + (1 - p.y) * (1 - Math.exp(-dt * 12));
  p.w *= Math.exp(-dt * 7);
  weather(dt);
  company(dt);
  const way = ans.leg ? ans.p : ans.busy ? 0 : state.u - Math.floor(state.u),
    fl = Math.sin(way * Math.PI) ** 0.5 || 0;
  beside.step(cam, still ? 0 : way, ans.leg || Math.floor(state.u) % 2 ? -1 : 1, state.tall);
  if (!way) beside.a.visible = beside.b.visible = false;
  const F = [poses[0][2], 14.8, 12.4, 9, 9.6, 5, 5],
    X = [state.tall ? 1.7 : 1.3, 1.2, 1.12, 1.25, 1.15, 1.2],
    a = Math.floor(state.u),
    b = Math.min(5, a + 1),
    s = ease(state.u - a);
  lens.focus = mix(mix(mix(F[a], F[b], s), 13, ans.k), 2.1, fl);
  // on a phone the dog of the first picture sits close by: keep him sharp
  lens.blur = mix(
    mix(
      narrow ? mix(0.05, 0.12, smooth(0, 0.4, state.u)) : 0.12,
      0.045,
      smooth(2.4, 2.9, state.u) * smooth(3.7, 3.2, state.u),
    ),
    0.05,
    fl,
  );
  flock.u.uLit.value = 0.03 + 0.13 * smooth(0, 1, state.u);
  lens.exposure = mix(mix(X[a], X[b], s), 1.15, ans.k);
  const tw = state.u > 2.35 && state.u < 3.65 && cam.position.z > 13.4;
  lens.ao[2] = tw ? 26 : 34;
  {
    const c = U.uClr.value,
      z = U.uZc.value,
      k = ans.k,
      m = 1 - smooth(0.1, 0.8, k);
    c[0] = smooth(0.3, 0.85, state.u) * smooth(1.75, 1.3, state.u) * m;
    state.lens2?.step(
      smooth(0.8, 0.97, state.u) * smooth(1.3, 1.04, state.u) * smooth(0.12, 0, k),
      -(cam.position.x - poses[1][0]) * 2.2,
      (cam.position.y - poses[1][1]) * 2.2,
      still ? 0 : state.time,
      stops[1].flat && !stops[1].gap,
    );
    c[1] = smooth(1.3, 1.85, state.u) * smooth(2.8, 2.4, state.u) * m;
    c[2] = smooth(2.3, 2.85, state.u) * smooth(3.8, 3.35, state.u) * m;
    c[3] = smooth(3.3, 3.85, state.u) * smooth(4.75, 4.35, state.u) * m;
    c[4] = smooth(0.15, 0.9, k);
    for (let i = 0; i < 5; i++) z[i].w = 0.94 * c[i];
    if (state.u > 0.97 && state.u < 1.04) z[0].w *= 0.3;
    pen(dt);
  }
  U.uUp.value = state.tall ? mix(0.86, 0.45, smooth(0, 0.6, state.u)) : 0.45;
  root.style.setProperty('--front', (smooth(0.2, 0.02, state.u) * (1 - smooth(0, 0.15, ans.k))).toFixed(3));
  const nook = smooth(0.55, 0.95, state.door) * smooth(4.75, 4.96, state.u) * (1 - ans.k);
  nk.style.opacity = nook.toFixed(3);
  nk.style.pointerEvents = nook > 0.5 ? 'auto' : 'none';
  stack.see(cam.position, cam.position.z > WIDE - 0.4 || (state.u > 1.6 && state.u < 3.8));
  if (hall.tower) hall.tower.visible = state.u > 1.6 && state.u < 3.8;
  motes.u.uAt.value.copy(cam.position);
  motes.o.visible = !tw;
  type();
}
// the quill writes its line while you stand there, a book at a time, lets it dry, and starts again
let ink = 0;
function pen(dt) {
  const q = P.pics[4],
    L = flock.on,
    v = flock.u.uPen.value;
  if (!L || (L.a !== q && L.b !== q)) {
    v.set(99, 0, 0, 0);
    ink = 0;
    return;
  }
  if (state.u < 3.6) ink = 0;
  else if ((landed && state.u > 3.92) || ink > 0) ink += dt;
  const k = still ? 1 : ink < 4.2 ? ink / 4.2 : ink < 15 ? 1 : (ink = 0);
  v.set(q.from + (q.nib[0] + 0.1 - q.from) * k + (k >= 1 ? 2 : 0), L.b === q ? 1 : 0, q.band, q.from - 0.2);
}
const show = () => {
  look.time = state.time;
  look.render(scene, cam);
};
export function settle() {
  // The camera, weather and lettering all settle directly in still mode.
  // Only a search has several steps (send, put back and show its answer).
  const steps = ans.busy || ans.leg ? 5 : 2;
  for (let i = 0; i < steps; i++) step(0.05);
  show();
  state.dirty = false;
}
let frame = 0;
function wake() {
  if (!frame && state.alive && pin === null && !document.hidden) frame = requestAnimationFrame(loop);
}
function loop(ms) {
  frame = 0;
  if (!state.alive || document.hidden) return;
  if (!still) wake();
  const gap = state.last ? Math.max(0, ms - state.last) : 16;
  state.last = ms;
  if (!state.W && !size()) return;
  if (!state.ready && state.n > 1) {
    const t = performance.now(),
      most = scrollY > 30 ? 16 : Math.max(5, Math.min(11, gap * 0.32));
    do finish(1);
    while (!state.ready && performance.now() - t < most);
  }
  if (still) {
    if (state.dirty || scrollY !== loop.s) {
      loop.s = scrollY;
      settle();
    }
    state.n++;
    return;
  }
  if (pin != null) return;
  if (state.ready) {
    loop.drag = gap > 110 ? (loop.drag || 0) + 1 : 0;
    if (loop.drag > 2 && state.dpr > 0.45) {
      state.dpr = Math.max(0.45, state.dpr * 0.62);
      loop.drag = 0;
      size(false);
    }
  }
  state.n++;
  if (gap < 1500 && state.n > 25) {
    state.slow = state.slow * 0.92 + (gap > 27 ? 1 : gap > 19.5 ? 0.4 : -0.12) * 0.08;
    if (state.slow > 0.55 && state.dpr > 0.4) {
      state.dpr = Math.max(0.4, state.dpr * 0.8);
      state.slow = 0;
      size(false);
    } else if (state.slow < -0.115 && state.dpr < 1 && (loop.up || 0) < 3) {
      state.dpr = Math.min(1, state.dpr * 1.12);
      state.slow = 0;
      loop.up = (loop.up || 0) + 1;
      size(false);
    }
  }
  // standing still, with nothing touched and nothing on the wing, every other frame is enough
  const quiet =
    state.ready &&
    landed &&
    !ans.leg &&
    lit == null &&
    state.bangAt < 0 &&
    Math.abs(state.u - along(scrollY)) < 1e-4 &&
    (ans.k === 0 || ans.k === 1) &&
    ms - (ptr.at || 0) > 900 &&
    gap < 24;
  if (quiet && (loop.skip = !loop.skip)) {
    loop.owe = gap;
    return;
  }
  // a slow machine draws fewer frames, but nobody waits longer for the books to land
  let t = Math.min(0.5, (gap + (loop.owe || 0)) / 1000);
  loop.owe = 0;
  do {
    step(Math.min(0.05, t));
    t -= 0.05;
  } while (t > 0.001);
  show();
}
cv.addEventListener('webglcontextlost', () => {
  state.alive = false;
  root.classList.remove('js');
});
// the first wall is up before anything is drawn; the rest of the building goes up while you look at it
export function finish(k) {
  if (state.ready) return;
  for (let i = 0; i < k; i++) {
    if (hall.rest.length) {
      hall.rest.shift()();
      if (k < 9) return;
    }
    if (stack.shelve(1)) {
      state.room = nook();
      state.room.position.set(DOOR * BAY, 0, -0.27);
      scene.add(state.room);
      state.doorBay = stack.bays.find((b) => b.wall === 'N' && b.k === DOOR && !b.r0);
      state.lens2 = new Lens(scene, stack, P.disc, narrow ? 5.6 : 8);
      state.ready = true;
      state.warm = 1;
      // The permanent spines have taken their places. Their RGBA copies
      // were only needed to sample the masks while filling the shelves.
      for (const pic of P.pics) pic.px = null;
      if (look.main) look.warm(scene, cam);
      flock.forget();
      state.dirty = true;
      return;
    }
  }
}

/* ---------- opening time ---------- */
P.zones.forEach((z, i) => {
  const a = place(z.f, z.x, z.y),
    b = place(z.f, z.x + z.w, z.y + z.h);
  U.uZc.value[i].set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, 0.5);
  if (!i) {
    U.uZc.value[0].set((a.x + b.x) / 2, (a.y + b.y) / 2, WIDE, 0);
    U.uZh.value[0].set(Math.abs(a.x - b.x) * 0.2, Math.abs(a.x - b.x) * 0.2, 0.4, Math.abs(a.x - b.x) * 0.32);
    return;
  }
  U.uZh.value[i].set(
    Math.abs(a.x - b.x) / 2 - 0.25 || 0,
    Math.abs(a.y - b.y) / 2 - 0.2,
    Math.abs(a.z - b.z) / 2 - 0.25,
    0.5,
  );
  if (Math.abs(a.x - b.x) < 0.01) U.uZh.value[i].x = 0.4;
  if (Math.abs(a.z - b.z) < 0.01) U.uZh.value[i].z = 0.4;
});
// Fill the bays in small batches, letting button presses and the first
// paint through even on a page with reduced motion.
const breathe = () => globalThis.scheduler?.yield?.() ?? new Promise((r) => setTimeout(r, 0));
for (let k = 0; k < stack.first;) {
  const until = performance.now() + 12;
  do {
    stack.shelve(1);
    k++;
  } while (k < stack.first && performance.now() < until);
  if (k < stack.first) await breathe();
}
size(false);
const ready = look.warm(scene, cam);
// Nobody walks in yet: put the rest of the building up first
if (window.loading?.on && !held)
  window.loading.wait(
    (async () => {
      await ready;
      while (!state.ready && window.loading.on) {
        const until = performance.now() + 14;
        do finish(1);
        while (!state.ready && performance.now() < until);
        await new Promise((go) => setTimeout(go, 0));
      }
      await look.warm(scene, cam);
    })(),
  );
if (held)
  while (!state.ready) {
    const until = performance.now() + 12;
    do finish(1);
    while (!state.ready && performance.now() < until);
    if (!state.ready) await breathe();
  }
await ready;
// The shelves can fill in the background. Only move the text onto them
// when a picture is ready to take the place of the plain page.
const restore = bookmark();
root.classList.add('js');
size();
const openAt = (at, section, control) => {
  const nearest = Math.min(stops.length - 1, Math.max(0, Math.round(at)));
  scrollTo({ top: spot(nearest, control ?? readingApp(false, stops[nearest].el)), behavior: 'instant' });
  state.u = nearest;
};
restore(openAt);
resumePlace?.(openAt);
addEventListener('resize', () => {
  const at = Math.round(state.u),
    control = !ans.busy && pin === null && at === 2 && readingApp(false);
  if (!size()) return;
  if (control) openAt(at, null, control);
  if (held && !document.hidden) {
    step(0);
    show();
  }
  clearTimeout(size.t);
  if (state.tall !== narrow && pin == null)
    size.t = setTimeout(() => {
      if (root.clientWidth / innerHeight < 0.82 !== narrow) startOver();
    }, 600);
});
new ResizeObserver(() => {
  places();
  state.dirty = true;
}).observe($('main'));
const changes = new ResizeObserver(places);
for (const part of document.querySelectorAll('#studio .after, #studio .go, #studio .new'))
  changes.observe(part);
const books = fetch('/assets/site/library.json')
  .then((r) => r.json())
  .then((j) => {
    state.lib = new Catalogue(j.posts);
    stack.speak(state.lib.tokens);
    flock.forget();
    state.lens2?.fill();
    beside.print(j.posts[0] ? state.lib.posts[0].words : []);
    state.dirty = true;
    if (box.value) ask(box.value);
  })
  .catch((e) => console.info('The catalogue did not load.', e.message));
window.library = {
  ask,
  putBack,
  light,
  bang,
  stack,
  flock,
  ans,
  pics: P.pics,
  scene,
  cam,
  look,
  get u() {
    return state.u;
  },
};
if (pin != null) {
  window.world = {
    run(k) {
      for (let i = 0; i < k; i++) step(0.05);
      show();
    },
  };
  window.photograph = async (v, warm = 20) => {
    await books;
    if (ans.busy) {
      putBack();
      for (let i = 0; i < 80; i++) step(0.05);
    }
    state.u = v;
    state.door = v > 4.55 ? 1 : 0;
    for (let i = 0; i < 6; i++) step(0.05);
    state.lad = ladTo;
    lan.copy(lanTo);
    world.run(Math.max(1, warm));
    return [look.tris, look.calls];
  };
  photograph(pin, +(qs.get('warm') || 20)).then((a) => {
    console.log('tris', a.join(), 'books', stack.total, P.pics.map((p) => p.slots.length).join());
    root.classList.add('lit');
    document.title += ' ready';
  });
} else {
  if (still)
    books.then(() => {
      settle();
      root.classList.add('lit');
      setTimeout(() => {
        document.title += ' ready';
      }, 100);
    });
  state.wake = wake;
  if (still) addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', () => {
    state.last = 0;
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else state.dirty = true;
  });
  wake();
  if (!still) requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('lit')));
}
