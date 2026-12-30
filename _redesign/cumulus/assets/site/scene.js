/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The best window seat there has ever been. This joins its parts: the page, the painted sky, the real one, the wind of the flight, the buttons and the sound.
import { apps } from './apps.js';
import { painted as firstPaint, paced, lowPower as low } from './surface.js';
import { World, WORDS } from './world.js';
import { Sights } from './sights.js';
import { Flight } from './flight.js';
import { Page } from './page.js';
import { paint } from './paint.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';

const NARROW = 0.8; // width for height: below this it is the phone's picture
const SHARP = { wide: 1.5, slim: 2 }; // pixels drawn for one of the window's, at most
const FEWEST = 0.6;
const SLOW = 1 / 40; // seconds a picture: slower than this and it is made of fewer pixels
const LONGEST = 0.06; // seconds one picture may take in the sky's time
const PACE = [1500, 500000]; // pixels of the preparations for one picture, at least and at most
const LAZY = 5; // how fast the eye follows a turn in the wind, per second
const AGAIN = 300; // milliseconds without a change of size before everything is made anew
const WARM = 5; // seconds of life before a photograph

const root = document.documentElement;
const canvas = document.querySelector('.world');
const painted = document.querySelector('canvas.painted');
const query = new URLSearchParams(location.search);
const pinned = query.has('u');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || query.has('still');
const page = new Page();
const sound = new Sound(plan);
let slim = innerWidth / innerHeight < NARROW;
const makeSights = () =>
  new Sights(new Flight(page.names, {}), {
    slim,
    calm,
    shape: innerWidth / innerHeight,
    talks: document.querySelectorAll('.talks li').length,
  });

let sights = makeSights();
let sharp = 1;
let budget = 2600000;
let sketch;
let repaint = 0;
let pace = 20000;
let world = null;
let failed = false;
let shown = null; // the stop that is painted
let u = page.u;
let time = 0;
let still = 0; // seconds that nobody has moved
let sway = [0, 0];

/* ---- the way in ---- */

/** Everything as it is at a stop when nobody is in a hurry. */
function settle(at) {
  sights.lines = page.lines();
  sights.step(0.001, at, { speed: 0, still: 0 });
  sights.show?.settle();
  sights.news;
}

function painting() {
  const stop = page.names[Math.round(page.u)];
  if (shown === stop) return;
  shown = stop;
  settle(page.names.indexOf(stop));
  sketch = paint(painted, page.names, stop, {
    where: WORDS[slim ? 'slim' : 'wide'],
    sights,
    slim,
    easel: sketch,
    low,
  });
  root.classList.add('painted');
}

function size() {
  const cw = canvas.clientWidth,
    ch = canvas.clientHeight;
  if (!cw || !ch) return;
  sharp = Math.min(sharp, SHARP[slim ? 'slim' : 'wide'], devicePixelRatio, Math.sqrt(budget / (cw * ch)));
  const w = Math.round(cw * sharp),
    h = Math.round(ch * sharp);
  if (w !== canvas.width) canvas.width = w;
  if (h !== canvas.height) canvas.height = h;
  world?.resize([canvas.width, canvas.height]);
}

// The same painting is available immediately, including the current
// app, if a worker, shader or context fails to start.
function stayPainted(reason) {
  if (failed) return;
  failed = true;
  made();
  running = turning = false;
  advanceSky?.cancel();
  if (nextFrame !== null) cancelAnimationFrame(nextFrame);
  nextFrame = null;
  world?.pool.close(reason);
  world = null;
  root.classList.remove('lit');
  root.classList.add('flat');
  painting();
}

async function begin() {
  await firstPaint();
  painting();
  if (!window.WebGL2RenderingContext) return stayPainted();
  world = World.open(canvas, page.names, slim);
  if (!world) return stayPainted();
  const { gl } = world.g;
  const card = gl.getExtension('WEBGL_debug_renderer_info');
  // Large ray-marched texture atlases can leave a software-rendered
  // browser building the sky long after the visitor has left the page.
  const software =
    !query.has('still') &&
    !query.has('fine') &&
    /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
  world.lean = low || software;
  advanceSky = paced(gl, expose);
  if (world.lean) budget = low ? 430000 : 590000;
  sharp = 9;
  size();
  const asked = Number(query.get('fine')) || (low ? 15 : software ? 17 : undefined);
  await world.prepare(asked, () => !pinned && wakeUp());
}

/* ---- one picture ---- */

let was = page.u;
function advance(dt) {
  time += dt;
  u = page.u;
  const speed = (u - was) / dt;
  was = u;
  still = Math.abs(speed) > 0.002 ? 0 : still + dt;
  // Scrolling sends a gust along the route. A tap makes one small opening of its own.
  const lean = Math.tanh(speed);
  const to = [0.5 * Math.sin(u * Math.PI) * lean, lean * 0.5];
  sway = sway.map((v, i) => v + (to[i] - v) * (1 - Math.exp(-dt * LAZY)));
  world.wind.step(dt, u, canvas.width / canvas.height);
  if (page.names[Math.round(u)] === 'writing') sights.lines = page.lines();
  sights.step(dt, u, { speed, still });
  for (const what of sights.news) tell(what);
  sound.mood(Math.round(u));
}

function draw(exact = false) {
  const cam = world.camera(u, calm ? [0, 0] : sway);
  world.cam = cam;
  return world.draw(u, cam, sights.things(u, cam), { time, firm: exact });
}

const NOISES = {
  throw: 'throw',
  catch: 'catch',
  gone: 'gone',
  hello: 'hello',
  bark: 'bark',
  fuse: 'fuse',
  bang: 'bang',
  dream: 'dream',
  thunder: 'thunder',
};
const LATE = { thunder: 2.6 }; // seconds: it is far away
function tell(what) {
  sound.play(NOISES[what], { wait: LATE[what] ?? 0, gap: 0.2 });
}

/* ---- the clock ---- */

let last = 0;
let slow = 0;
let running = false;
let made;
const whole = new Promise((go) => (made = go)); // every cloud has been photographed
let turning = false,
  advanceSky,
  nextFrame = null;
// Baking and painting share the GPU. Check a single fence without
// blocking the reader before sending the next strip of cloud.
function tick(now) {
  nextFrame = null;
  if (!world || document.hidden) {
    running = false;
    return;
  }
  advanceSky(now);
  if (running) nextFrame = requestAnimationFrame(tick);
}
function expose(now) {
  const real = (now - last) / 1000;
  last = now;
  const busy = !world.has(99);
  if (!busy) made();
  if (busy) {
    pace = Math.max(
      PACE[0],
      Math.min(PACE[1], pace * (real > (window.loading?.busy ? 0.07 : 0.034) ? 0.7 : 1.25)),
    );
    world.work(pace);
  }
  // A visitor can reach an app while the first sky is being built.
  // Keep its painted emblem up until the matching clouds are ready.
  const lit = !turning && world.has(calm ? Math.round(page.u) : page.u);
  if (!lit && root.classList.contains('lit')) {
    root.classList.remove('lit');
    quiet.done = shown = null;
    painting();
  }
  if (lit) {
    if (calm) quiet();
    else {
      advance(Math.min(LONGEST, Math.max(0.001, real)));
      if (!window.loading?.busy) draw(); // behind the loader nobody sees it, and the rest of the sky is being made
    }
    if (!root.classList.contains('lit')) {
      sketch = null;
      root.classList.add('lit', 'ready');
    }
    if (!busy && !calm) measure(real);
  }
  if (calm && !busy && (!lit || quiet.done === u)) running = false;
}

/** For whoever wants no motion: one finished picture for every stop. */
function quiet() {
  const at = Math.round(page.u);
  if (quiet.done === at || !world.has(at)) return;
  u = at;
  settle(u);
  draw(true);
  quiet.done = at;
}

/** Fewer pixels when the machine cannot keep up. */
function measure(real) {
  if (real > 0.25) return;
  slow = Math.max(-1, slow + (real > SLOW ? 1 : -1) * real);
  if (slow < 1 || sharp <= FEWEST) return;
  slow = 0;
  sharp = Math.max(FEWEST, sharp * 0.8);
  size();
}

function wakeUp() {
  if (running || pinned || document.hidden || !world?.begun) return;
  running = true;
  last = performance.now();
  nextFrame = requestAnimationFrame(tick);
}

/* ---- the visitor ---- */

const here = (e) => [(e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2];
addEventListener('click', (e) => {
  if (!root.classList.contains('lit') || !world?.cam || e.target.closest('a, button')) return;
  const stop = page.names[Math.round(u)];
  if (!calm) world.wind.puff(here(e), canvas.width / canvas.height);
  if (stop === 'studio') {
    const [x, y] = sights.spot(stop, world.cam, here(e));
    const who = sights.crew.who(x, y);
    if (who) sights.crew.hello(who);
    else sights.crew.throwAt(x, y);
    if (calm) {
      sights.crew.pose(who);
      quiet.done = null;
    }
  } else {
    if (stop === 'apps' && sights.show && !sights.show.wants) {
      sights.show.gust();
      if (unmoved()) again();
    }
    sound.play('puff', { gain: 0.5 });
  }
  if (calm) wakeUp();
});
/** Is what we see a picture that does not move by itself? Then it has to be made again when something in it changes. */
const unmoved = () => calm || !root.classList.contains('lit');
function again() {
  sights.show.settle();
  quiet.done = shown = null;
  if (root.classList.contains('lit')) wakeUp();
  else wantPainting();
}
function wantPainting() {
  if (!repaint)
    repaint = requestAnimationFrame(() => {
      repaint = 0;
      if (!root.classList.contains('lit')) painting();
    });
}
/** A tap on a talk lights its part of the storm. */
document.querySelectorAll('.talks li').forEach((li, i) => {
  for (const what of ['click', 'focusin']) li.addEventListener(what, () => sights.storm.flicker(i));
});
const light = document.querySelector('[data-light]');
const labelLight = () => {
  if (light && sights.show) light.textContent = sights.show.wants ? 'Light the fuse' : 'Send a gust';
};
light?.addEventListener('click', (e) => {
  if (!sights.show) return;
  if (!sights.show.wants) {
    sights.show.gust();
    sound.play('puff');
    if (unmoved()) again();
    return;
  }
  sights.show.light();
  if (unmoved()) {
    sights.show.bang();
    again();
  }
  e.currentTarget.textContent = e.currentTarget.dataset.again;
});
apps.onFrame(({ app }) => {
  if (!sights.show) return;
  sights.show.show(app);
  labelLight();
  sound.play('turn');
  if (unmoved()) again();
});
addEventListener(
  'scroll',
  () => {
    if (!root.classList.contains('lit')) wantPainting();
    if (calm && quiet.done !== Math.round(page.u)) wakeUp();
  },
  { passive: true },
);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return wakeUp();
  running = false;
  if (nextFrame !== null) cancelAnimationFrame(nextFrame);
  nextFrame = null;
  advanceSky?.cancel();
});

let later = 0;
addEventListener('resize', () => {
  page.measure();
  clearTimeout(later);
  later = setTimeout(async () => {
    const now = innerWidth / innerHeight < NARROW;
    const changed = now !== slim;
    slim = now;
    if (changed) {
      turning = !!world;
      sights = makeSights();
      if (apps.app) sights.show?.show(apps.app);
      root.classList.remove('lit');
    } else sights.fit(innerWidth / innerHeight);
    if (!root.classList.contains('lit')) {
      shown = null;
      painting();
    }
    if (changed && world) {
      await prepared;
      if (!world || now !== slim) return;
      await world.turn(slim).catch(stayPainted);
      if (!world || now !== slim) return;
      turning = false;
    }
    sharp = 9;
    if (world) size();
    quiet.done = null;
    wakeUp();
  }, AGAIN);
});
canvas.addEventListener('webglcontextlost', () => {
  shown = null;
  stayPainted(new Error('The sky lost its drawing surface.'));
});

root.classList.toggle('bare', query.has('bare'));
if (apps.app) sights.show?.show(apps.app);
labelLight();
if (pinned) page.go(Number(query.get('u')) || 0);
const prepared = begin().catch(stayPainted);
// The painted sky is only for whoever can't have the other one
window.loading?.wait(prepared.then(() => world && !world.lean && !pinned && whole));

/* ---- for photographs and tests ---- */

if (query.has('look'))
  window.cumulus = {
    page,
    get world() {
      return world;
    },
    get sights() {
      return sights;
    },
    draw,
  };
window.world = {
  /** n more pictures, each a sixtieth of a second later. */
  run(n) {
    for (let i = 0; i < n && world?.has(page.u); i++) {
      advance(1 / 60);
      draw();
    }
  },
};
if (pinned) {
  const finish = async (at) => {
    while (!failed && !world?.has(at)) {
      world?.work(1 << 15);
      if (world?.begun) world.g.wait();
      await new Promise((done) => setTimeout(done, world?.begun ? 0 : 60));
    }
  };
  window.photograph = async (at, steps = 0) => {
    page.measure();
    page.go(at);
    await finish(at);
    if (!world) return painting();
    u = was = page.u;
    canvas.style.transition = 'none';
    root.classList.add('lit');
    sketch = null;
    for (let i = 0; i < (calm ? 1 : WARM * 20 + steps); i++) advance(0.05);
    draw(true);
    world.g.wait();
  };
  await window.photograph(Number(query.get('u')) || 0, Number(query.get('warm')) || 0);
  document.title += ' ready';
}
