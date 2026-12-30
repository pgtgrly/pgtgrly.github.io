/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A garden of raked sand and the two who look after it. Scrolling walks down it from spring to the next spring; the last stop is a seat on the boards.
import { bookmark } from './reader.js';
import { whileVisible } from './visible.js';
import * as T from './kit/three.min.js';
import { clamp } from './kit/shape.js';
import { Sparks, motes } from './kit/nature.js';
import { World } from './world.js';
import { View } from './view.js';
import { AZIMUTH, Year } from './year.js';
import { Page } from './page.js';
import { Plan } from './plan.js';
import { Hand } from './hand.js';
import { grain } from './sand.js';
import { surfaces } from './things/surfaces.js';
import { AWAY, Seat } from './things/seat.js';
import { Fireflies } from './things/fireflies.js';
import { Litter } from './things/litter.js';
import { trees } from './things/trees.js';
import { Gardeners } from './crew/gardeners.js';
import { name } from './stops/name.js';
import { strip } from './stops/strip.js';
import { pond } from './stops/pond.js';
import { talks } from './stops/talks.js';
import { studio } from './stops/studio.js';
import { writing } from './stops/writing.js';
import { hello } from './stops/hello.js';
import { Pond } from './pond/pond.js';
import { Studio } from './studio/studio.js';

const live = new AbortController(),
  { signal } = live,
  root = document.documentElement,
  $$ = (s) => [...document.querySelectorAll(s)];
const SHADE = 5.4; // how high the branches are whose shade falls on the sand

class Garden {
  constructor(canvas) {
    const w = (this.w = new World(canvas, signal));
    this.view = new View(w);
    this.year = new Year(w);
    this.S = surfaces(w);
    this.page = new Page(w, this.view);
    if (document.querySelector('[data-pond]')) w.pond = new Pond(w, this.S);
    if (document.querySelector('[data-mark]')) w.studio = new Studio(w, this.S);
    this.plan = new Plan(w, this.view, this.S);
    this.hand = new Hand(w, this.view);
    w.view = this.view;
    this.ground = new T.Mesh(new T.PlaneGeometry(1, 1), w.sand.skin(grain(w.look)));
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.receiveShadow = true;
    w.scene.add(this.ground);
  }

  /* what the first picture needs, and then the rest a piece at a time */
  *make() {
    const { w, S } = this;
    this.fit();
    yield;
    this.crew = new Gardeners(w, S, this.plan);
    this.crew.stops = [name, pond, talks, studio, writing].slice(0, w.stops - 1).concat(hello);
    if (w.band) this.crew.stops = [strip];
    this.crew.year = this.year;
    this.hand.first.push((p) => this.crew.press(p));
    if (w.studio) this.hand.first.push((p) => w.studio.press(p));
    if (w.pond) this.touch(w.pond);
    this.dust = new Sparks(w, 420, { glow: false, gravity: 0.25, drag: 1.6, soft: 0.95, shape: 'a*=.5;' });
    w.scene.add(this.dust.mesh);
    this.crew.dust = this.dust;
    if (!w.band) w.fireflies = new Fireflies(w);
    this.crew.dug = (x, z, dx, dz) => this.kick(x, z, dx, dz);
    this.start();
    yield;
    this.petals = this.add(new Litter(w, 'petal', w.spare ? 98 : w.phone ? 130 : 260));
    yield;
    this.grove = trees(w, S, this.shades());
    w.scene.add(this.grove);
    yield;
    if (!w.band) yield* this.rest();
  }
  *rest() {
    const { w, S } = this;
    this.leaves = this.add(new Litter(w, 'leaf', w.spare ? 120 : w.phone ? 170 : 330));
    this.snow = motes(w, {
      n: w.spare ? 212 : w.phone ? 260 : 620,
      box: [w.size[0], 12, w.size[1] * 1.3],
      size: [0.018, 0.05],
      fall: [0.25, -1.05, 0.1],
      drift: 0.5,
      color: [0.95, 0.97, 1],
      alpha: 1,
      glow: false,
      follow: false,
    });
    w.scene.add(this.snow);
    yield;
    this.seat = new Seat(w, S);
    this.put();
  }
  add(litter) {
    litter.m.mesh.frustumCulled = false;
    this.w.scene.add(litter.m.mesh);
    return litter;
  }
  // trees that stand outside the picture, where their shade falls into a corner of each stop, and three behind the wall at the end
  shades() {
    const { w, year } = this,
      half = w.span / 2,
      list = [];
    for (let i = 0; i < w.stops - (w.stops > 1); i++) {
      const long = SHADE / Math.tan(year.height(i));
      list.push([
        (w.tall ? 0.3 : 0.55) * half + Math.sin(AZIMUTH) * long,
        -4,
        w.z(i) + (w.tall ? 2.5 : 1.8) + Math.cos(AZIMUTH) * long,
        i * 1.3,
        1.35,
        0.3,
      ]);
    }
    this.ghosts = list.length;
    if (!w.band) list.push([-9, 0, 0, 0.3, 1.15], [0.6, 0, 0, 2.2, 1.35], [9.5, 0, 0, 4, 1.2]);
    return list;
  }
  // things whose place depends on how far apart the stops are
  put() {
    const { w, view, seat, grove } = this;
    if (!seat) return;
    seat.put(view.edge);
    grove.userData.all
      .slice(this.ghosts)
      .forEach((o, i) => o.position.setZ(view.edge - AWAY - 2.6 - [0, 1.6, 0.5][i]));
    this.snow.userData.u.uBox.value.set(w.size[0], 12, w.size[1] * 1.3);
  }
  fit() {
    const { w, view, page, plan } = this,
      { clientWidth: W, clientHeight: H } = w.canvas;
    if (!W || !H) return;
    const same = W === w.W && H === w.H;
    if (same && this.laid) {
      page.measure();
      return false;
    }
    w.fit();
    view.fit();
    page.measure();
    plan.lay(w.band ? [] : page.plots);
    this.ground.scale.set(w.size[0] + 40, w.size[1] + 30, 1);
    this.laid = true;
    this.put();
    return true;
  }
  // where everything is when the page opens
  start() {
    const { w, crew } = this,
      z = w.z(w.u);
    w.zc = z;
    crew.sled.put(this.goal());
  }
  touch(pond) {
    const { w, hand } = this;
    hand.first.push((p) => {
      if (!w.near(pond.bank.zc, w.deep)) return false;
      const { heron, shoal } = pond;
      if (Math.hypot(p.x - heron.home.x, p.z + 0.45 - heron.home.z) < 0.55) {
        heron.fly();
        return true;
      }
      if (!pond.wet(p.x, p.z)) return false;
      shoal.near = { x: p.x, z: p.z, t: w.t };
      pond.tap(p.x, p.z);
      return true;
    });
  }
  // how far down the sand has to be raked
  goal() {
    const { w, view } = this,
      end = w.stops > 1 ? view.edge + 0.6 : 1e4;
    return Math.min(end, w.zc + w.deep * 0.66);
  }
  kick(x, z, dx, dz) {
    const { w } = this,
      r = w.random,
      c = w.snowing > 0.3 ? [0.9, 0.95, 1] : [0.8, 0.68, 0.51];
    for (let i = 0; i < 5; i++)
      this.dust.add(
        x + (r() - 0.5) * 0.4,
        0.12,
        z + (r() - 0.5) * 0.4,
        dx * (0.6 + r() * 1.6) + (r() - 0.5) * 1.4,
        0.7 + r() * 1.3,
        dz * (0.6 + r() * 1.6) + (r() - 0.5) * 1.4,
        0.5 + r() * 0.5,
        0.09 + r() * 0.16,
        ...c,
      );
  }

  /* one moment. blind: everything moves, nothing is drawn */
  tick(dt, blind = false, travel = dt) {
    const { w, view, year, page, crew } = this;
    w.t += dt;
    w.time.value = w.t;
    const u = page.rest(w.pin ?? page.where()),
      jump = Math.abs(u - w.u) > 1.6;
    w.u = w.still || w.pinned || jump ? u : w.u + (u - w.u) * (1 - Math.exp(-travel * 13));
    w.zc = w.band ? 0 : w.z(w.u);
    year.step(dt);
    view.step(dt);
    year.shade(view.sit);
    // A jump across several beds must expose the sign on landing. The
    // gardeners still rake as you walk between neighbouring beds.
    if ((w.still || jump) && crew) crew.sled.put(Math.max(crew.sled.at, this.goal()));
    w.sand.move(w.zc - 2.4 * view.sit, crew ? crew.sled.at : w.zc - w.deep);
    if (crew) crew.step(dt, this.goal(), travel);
    w.pond?.step(dt);
    w.studio?.step(dt);
    w.fireflies?.step(dt);
    this.fall(dt);
    w.sand.step(dt);
    if (blind) return;
    this.ground.position.set(0, 0, w.zc);
    this.grove?.userData.step((o, i) =>
      i < this.ghosts ? w.near(o.position.z + SHADE * 1.6, w.deep * 0.8 + 3) : view.sit > 0,
    );
    this.seat?.step();
    w.look.dome.visible = view.sit > 0.02;
    w.sand.u.uFar.value = view.sit > 0.3 ? view.edge - AWAY + 2.4 : -1e4;
    page.step(this.plan.held, crew?.sled);
    w.sound.mood(Math.round(w.u));
    w.look.render(w.scene, view.cam);
  }
  // whatever comes down from above
  fall(dt) {
    const { w, petals, leaves, snow } = this;
    petals?.step(dt, w.petals);
    leaves?.step(dt, w.leaves);
    if (!snow) return;
    snow.visible = w.snowing > 0.01;
    snow.userData.u.uMid.value.set(0, 5, w.zc);
    snow.userData.u.uA.value = w.snowing;
  }
  run(n) {
    for (let i = 0; i < n; i++) this.tick(0.05, true);
    this.tick(0.016);
  }
}

/* keeping up: if the machine can't, draw fewer pixels */
class Pace {
  constructor(garden) {
    this.g = garden;
    this.slow = 0;
  }
  step(raw) {
    const { w } = this.g,
      { look } = w;
    if (raw > 1.5 || window.loading?.busy) return;
    this.slow = raw > 1 / 36 ? this.slow + Math.min(raw, 0.5) : Math.max(0, this.slow - raw * 0.5);
    if (this.slow < 1.4 || look.scale <= 0.4) return;
    this.slow = -1;
    look.scale = Math.max(0.4, look.scale * 0.8);
    if (look.scale < 0.7) look.samples = Math.min(look.samples, 2);
    look.size(w.W, w.H, look.dpr);
  }
}

/* buttons in the text */
function buttons(g) {
  const on = (s, f) =>
    $$(s).forEach((b) => b.addEventListener('click', () => (f(), g.w.redraw?.()), { signal }));
  on('[data-call]', () => g.crew?.call());
  on('[data-tap]', () => g.w.pond.tap(...g.w.pond.open()));
  on('[data-boom]', () => g.w.studio.knock());
  on('[data-year]', () => (g.w.still ? g.year.next() : g.year.pass(), g.crew?.call()));
}

/* a page that stands still: every stop has one picture, made when you get there */
function still(g) {
  const { w } = g;
  let wait = 0;
  let settling = 0;
  let requested = 0;
  w.redraw = () => {
    if (requested || signal.aborted) return;
    requested = requestAnimationFrame(() => {
      requested = 0;
      g.run(2);
    });
  };
  if (w.pinned) return;
  const cancel = () => {
    clearTimeout(wait);
    cancelAnimationFrame(settling);
    cancelAnimationFrame(requested);
    requested = settling = 0;
  };
  signal.addEventListener('abort', cancel, { once: true });
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) cancel();
      else w.redraw();
    },
    { signal },
  );
  let stop = g.page.rest(g.page.where());
  addEventListener(
    'scroll',
    () => {
      const at = g.page.rest(g.page.where());
      if (at === stop || document.hidden) return;
      stop = at;
      w.redraw();
      clearTimeout(wait);
      cancelAnimationFrame(settling);
      // Let the sand settle out of sight in small batches. A new scroll
      // gets the next frame instead of waiting behind sixty simulation steps.
      wait = setTimeout(() => {
        let left = w.spare ? 16 : 40;
        const smooth = () => {
          const end = performance.now() + 4;
          for (let i = 0; i < 8 && left; i++) {
            g.tick(0.05, true);
            left--;
            if (performance.now() >= end) break;
          }
          if (left) settling = requestAnimationFrame(smooth);
          else {
            settling = 0;
            g.tick(0.016);
          }
        };
        settling = requestAnimationFrame(smooth);
      }, 220);
    },
    { passive: true, signal },
  );
}

function moving(g) {
  const { w } = g,
    pace = new Pace(g);
  let last = performance.now();
  const frame = (now) => {
    const raw = Math.max(0, now - last) / 1000;
    last = now;
    if (w.W) {
      pace.step(raw); // before the picture: a new size empties the canvas
      // The camera and sled keep up with the scroll even on a slow painter.
      // The water and the animals take a smaller step to stay stable.
      g.tick(clamp(raw, 0.001, 0.05), false, clamp(raw, 0.001, 0.28));
    }
  };
  whileVisible(frame, {
    signal,
    target: w.band ? w.canvas : null,
    resume(time) {
      last = time;
    },
  });
}

// The type goes on the page first. Until the first image arrives let
// the reader scroll through it, open links and choose any app.
function proof() {
  const plots = $$('.plot');
  if (!plots.length) return () => {};
  let at = -1;
  const page = () => {
    const step = Math.max(1, plots[0].parentElement.offsetHeight);
    const stop = clamp(Math.round(scrollY / step), 0, plots.length - 1);
    if (stop === at) return;
    plots[at]?.classList.remove('on');
    plots[stop].classList.add('on');
    at = stop;
  };
  addEventListener('scroll', page, { passive: true, signal });
  page();
  return () => {
    removeEventListener('scroll', page);
    plots[at]?.classList.remove('on');
  };
}

const pause = () => new Promise((go) => requestAnimationFrame(go));
async function go(canvas) {
  await Promise.all([400, 700].map((weight) => document.fonts?.load(weight + ' 1rem "Shippori Mincho"')));
  const restore = canvas.dataset.sand === 'band' ? null : bookmark('.part');
  root.classList.add('developing', 'lit');
  restore?.((_, part) => scrollBy({ top: part.getBoundingClientRect().top, behavior: 'instant' }));
  const unpin = proof();
  try {
    await pause();
    if (signal.aborted) return;
    const g = new Garden(canvas),
      { w } = g,
      job = g.make();
    buttons(g);
    window.world = Object.assign(w, { garden: g, run: (n) => g.run(n) });
    while (!job.next().done) {
      await pause();
      if (signal.aborted) return;
    }
    // The programs depend on the light from all round. Without it they would all be linked a second time, on the way down
    if (!w.pinned) g.year.step(0);
    const lantern = !w.pinned && w.fireflies?.light;
    if (lantern) lantern.visible = false;
    await w.look.warm(w.scene, g.view.cam);
    // the fireflies are a lamp that comes on at dusk, and a scene with one lamp more needs other programs
    if (lantern && window.loading?.spare()) {
      lantern.visible = true;
      await w.look.link(w.scene.children, w.scene, g.view.cam);
    }
    if (signal.aborted) return;
    g.fit();
    // The reader may already have scrolled several stops while the
    // garden came up. Start both the camera and the sled at that stop.
    if (!w.band) {
      if (w.pinned) g.page.go(w.pin);
      w.u = g.page.rest(w.pin ?? g.page.where());
      g.start();
    }
    w.ready = true;
    unpin();
    addEventListener(
      'resize',
      () => {
        const at = w.pin ?? Math.round(w.u);
        if (!g.fit()) return;
        if (!w.band) {
          g.page.go(at);
          w.u = at;
          g.start();
        }
        if (w.still || w.pinned) g.run(2);
      },
      { signal },
    );
    if (!w.pinned && !w.still) {
      g.tick(0.016);
      root.classList.remove('developing');
      return moving(g);
    }
    canvas.style.transition = 'none';
    still(g);
    g.run(w.warm || (w.spare ? 12 : 42));
    root.classList.remove('developing');
    document.title += ' ready';
    window.photograph = (u, warm = 60) => {
      w.pin = u;
      w.u = g.page.rest(u);
      w.sand.z0 = null;
      if (!w.band) g.page.go(u);
      g.crew.stop = -1;
      w.zc = w.z(w.u);
      g.crew.sled.put(g.goal());
      g.run(warm);
      return [w.look.tris, w.look.calls];
    };
  } catch (e) {
    unpin();
    throw e;
  }
}

const canvas = document.querySelector('.sand');
if (!canvas.clientWidth || !canvas.clientHeight)
  await new Promise((done) =>
    new ResizeObserver((_, observer) => {
      if (!canvas.clientWidth || !canvas.clientHeight) return;
      observer.disconnect();
      done();
    }).observe(canvas),
  );
const flat = () => {
  if (signal.aborted) return;
  const w = window.world,
    at = w ? Math.round(w.u) : -1;
  live.abort();
  w?.sound?.set?.(false, { save: false });
  root.classList.remove('developing', 'drawn', 'lit', 'js');
  root.classList.add('flat');
  for (const e of $$('.raked,[data-lies]')) e.style.removeProperty('transform');
  const part = $$('.part')[at];
  (part?.querySelector('.apps') ?? part)?.scrollIntoView({ block: 'center', behavior: 'instant' });
};
canvas.addEventListener('webglcontextlost', flat, { once: true });
try {
  await go(canvas);
} catch (error) {
  flat();
  throw error;
}
