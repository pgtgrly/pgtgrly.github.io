/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Scrolling follows the path. A tap wakes things along it.
import { surface } from './surface.js';
import { whileVisible } from './visible.js';
import { clamp } from './kit/shape.js';
import { $, PIN, START, WARM, acts, calm, canvas, root, words } from './page.js';
import { apps } from './apps.js';
import { Type } from './letters/type.js';
import { place } from './place/place.js';
import { crew } from './crew/crew.js';
import { eyes } from './walk/eye.js';
import { hill } from './walk/hill.js';
import { life } from './walk/life.js';
import { notes } from './walk/notes.js';
import { says } from './walk/says.js';
import { touch } from './walk/touch.js';
import { typesetting } from './walk/typeset.js';
import { weather } from './walk/weather.js';

const STEP = 0.05;
const COARSER = 1.18; // a slow machine gets bigger type, in steps, up to
const COARSEST = 1.7;

function room(w) {
  w.vw = canvas.clientWidth || innerWidth;
  w.vh = canvas.clientHeight || innerHeight;
  w.tall = w.vw / w.vh < 0.9;
  w.dpr = Math.min(devicePixelRatio || 1, 3);
}

async function begin() {
  // everything about the walk that more than one part needs
  const w = {
    t: 0,
    at: [0, 0, 0], // the stop, how far through it, how far on the way to the next
    zoom: 1,
    zoomedAt: -9,
    noise: (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name })),
  };
  let fine = 1;
  const tops = (w.tops = []);
  let ripple = null;
  room(w);
  if (!(await surface(canvas, { colour: false, preserveDrawingBuffer: PIN }))) throw new Error('no WebGL 2');
  w.type = new Type(canvas, { keep: PIN });
  w.place = place(words());
  w.type.texts(w.place.pages.list.map((page) => page.text));
  w.eyes = eyes(w);
  w.typeset = typesetting(w);
  w.says = says(w);
  w.weather = weather(w);
  w.hill = hill(w);
  w.life = life(w);
  w.crew = crew(w);
  w.ripple = (x, z) => (ripple = { x, z, t: w.t });
  w.light = () => {
    if (!w.hill.light()) return;
    w.noise('fuse');
    if (calm) {
      w.hill.boom();
      button();
    }
  };
  const holes = notes(w);

  await w.type.prepare(w.place, w.eyes.cam);
  const reading =
    scrollY > 0 ? acts.find((act) => act.getBoundingClientRect().bottom > innerHeight * 0.4) : null;
  root.classList.add('lit');
  if (PIN || calm) root.classList.add('now');

  w.fit = () => {
    const wide = (w.tall ? w.vw / 84 : clamp(w.vw / 218, 5.6, 9)) * w.zoom * fine;
    w.type.size(w.vw, w.vh, w.dpr, w.vw / wide);
  };
  const measure = () => {
    room(w);
    w.fit();
    measureWords();
  };
  const measureWords = () => {
    const space = innerHeight - $('.top').offsetHeight - $('.knobs').offsetHeight - 48;
    const heights = acts.map((act) => act.querySelector('.note').offsetHeight);
    const extras = heights.map((h) => Math.max(0, h - space));
    acts.forEach((act, i) => {
      act.style.setProperty('--extra', extras[i] + 'px');
      act.style.setProperty('--high', heights[i] + 'px');
    });
    for (const [i, act] of acts.entries()) {
      const box = act.getBoundingClientRect();
      tops[i] = [box.top + scrollY, box.height, extras[i]];
    }
  };
  const scrolled = () => {
    for (const [i, [top, high]] of tops.entries()) {
      const hold = Math.max(1, high - 0.68 * innerHeight);
      if (scrollY < top + hold) return [i, clamp((scrollY - top) / hold), 0];
      if (scrollY < top + high) return [i, 1, clamp((scrollY - top - hold) / Math.max(1, high - hold))];
    }
    return [acts.length - 1, 1, 0];
  };

  function step(dt) {
    w.t += dt;
    w.weather.tick(dt);
    if (w.typeset.type(dt) && Math.floor(w.t * 7) !== Math.floor((w.t - dt) * 7)) w.noise('key');
    w.life.tick(dt);
    w.crew.tick(dt);
    w.hill.tick(dt);
    w.says.tick();
  }
  function draw() {
    const { type } = w;
    const { U, scene, shadow } = w.place;
    w.eyes.stand();
    U.uT.value = type.U.uTime.value = w.t;
    U.uEye.value.copy(w.eyes.eye);
    w.weather.draw();
    w.life.draw();
    w.hill.draw();
    w.crew.draw();
    scene.updateMatrixWorld(true);
    const age = ripple ? w.t - ripple.t : 9;
    if (ripple) U.uRip.value.set(ripple.x, ripple.z, age, age > 6 ? 0 : 1.4 * Math.exp(-age * 0.9));
    w.typeset.tick();
    type.U.uBang.value = w.hill.since;
    holes();
    w.says.draw();
    shadow(type.r, w.eyes.eye, w.eyes.dir, w.weather.night);
    type.draw(scene, w.eyes.cam);
  }
  w.run = (n) => {
    w.eyes.stand();
    for (let i = 0; i < n; i++) step(STEP);
    draw();
    label();
  };
  const arrive = () => {
    w.weather.settle();
    w.crew.place();
  };

  const [night, rain, fuse] = ['[data-night]', '[data-rain]', '[data-fuse]'].map($);
  const label = () => {
    const [n, r] = [w.weather.night > 0.5, w.weather.rain > 0.5];
    if (night.ariaPressed !== String(n)) night.setAttribute('aria-pressed', String(n));
    if (rain.ariaPressed !== String(r)) rain.setAttribute('aria-pressed', String(r));
  };
  const tune = $('[data-tune]');
  if (tune) $('.knobs').append(tune);
  night.hidden = rain.hidden = fuse.hidden = false;
  for (const [button, what] of [
    [night, 'night'],
    [rain, 'rain'],
  ])
    button.addEventListener('click', () => {
      w.weather.ask(what);
      if (!calm) return;
      w.weather.settle();
      w.run(1);
    });
  const button = () => {
    fuse.textContent = w.place.bang.g.visible
      ? calm && w.hill.grown
        ? 'Start again'
        : 'Light the fuse'
      : 'Print it again';
  };
  button();
  fuse.addEventListener('click', () => {
    if (w.place.bang.g.visible) {
      w.light();
      if (calm) redraw(1);
    } else {
      w.hill.press();
      w.noise('key');
      if (calm) redraw(1);
    }
  });
  apps.onFrame(({ app }) => {
    w.hill.show(app);
    button();
    if (calm) {
      w.crew.place();
      redraw(1);
    }
  });

  let asked = 0;
  function redraw(steps = 0) {
    cancelAnimationFrame(asked);
    asked = requestAnimationFrame(() => w.run(steps));
  }

  measure();
  if (reading) reading.scrollIntoView({ block: 'start', behavior: 'instant' });
  const watch = new ResizeObserver(measureWords);
  for (const act of acts) {
    watch.observe(act.querySelector('.note'));
    act.addEventListener('focusin', ({ target }) => {
      if (!target.matches(':focus-visible')) return;
      const [top, , extra] = tops[acts.indexOf(act)];
      const box = target.getBoundingClientRect();
      const shift = clamp(
        extra - parseFloat(act.style.getPropertyValue('--lift') || 0) + box.top - innerHeight * 0.4,
        0,
        extra,
      );
      if (act.classList.contains('off') || box.top < 60 || box.bottom > innerHeight - 60)
        scrollTo({ top: top + shift, behavior: 'instant' });
    });
  }
  addEventListener('resize', () => {
    if (!innerWidth || !innerHeight) return;
    measure();
    w.crew.place();
    draw();
  });
  if (w.type.software && !PIN && !calm) {
    fine = 1.35;
    w.fit();
  }
  canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));

  if (PIN) return photographs(w, tops, arrive);
  w.at = scrolled();
  arrive();
  w.run(6);
  if (w.type.broken) throw new Error('the letters would not compile');
  touch(w, redraw);
  if (calm) return stills(w, scrolled, arrive);
  live(w, { scrolled, step, draw, label, coarser });

  function coarser() {
    if (fine >= COARSEST) return;
    fine *= COARSER;
    w.fit();
  }
}

// ?u=<stop> : one moment, held still, for looking at
function photographs(w, tops, arrive) {
  window.world = w;
  window.photograph = (u, n = 20) => {
    const i = Math.min(acts.length - 1, Math.floor(u));
    const f = u - i;
    const [top, high] = tops[i];
    const hold = Math.max(1, high - 0.68 * innerHeight);
    w.at = f < 0.5 ? [i, f * 2, 0] : [i, 1, (f - 0.5) * 2];
    scrollTo({
      top: top + (f < 0.5 ? hold * f * 2 : hold + (high - hold) * (f - 0.5) * 2),
      behavior: 'instant',
    });
    arrive();
    w.zoomedAt = -9;
    w.run(n);
    return [w.type.tris, `${w.type.cols}x${w.type.rows}`];
  };
  window.photograph(START, WARM);
  document.title += ' ready';
}

// with less motion: a still picture at every stop
function stills(w, scrolled, arrive) {
  let asked = 0;
  addEventListener(
    'scroll',
    () => {
      cancelAnimationFrame(asked);
      asked = requestAnimationFrame(() => {
        const [i, held, x] = scrolled();
        w.at = x > 0.5 ? [i + 1, 0, 0] : [i, x > 0 ? 1 : held, 0];
        arrive();
        w.run(3);
      });
    },
    { passive: true },
  );
  document.title += /[?&]still/.test(location.search) ? ' ready' : '';
}

function live(w, { scrolled, step, draw, label, coarser }) {
  let last = performance.now();
  let slow = 0;
  let along = null; // where you are, as one number: two for every stop
  const number = ([i, held, x]) => i * 2 + held + x;
  const frame = (now) => {
    const passed = Math.max(0, now - last) / 1000;
    last = now;

    slow = passed > 1.5 ? slow : passed > 1 / 34 ? slow + passed : Math.max(0, slow - passed * 0.5);
    if (slow > 1.6) {
      slow = -1;
      coarser(); // before the picture: a new size empties the canvas
    }
    const to = number(scrolled());
    along = along === null ? to : along + (to - along) * (1 - Math.exp(-passed * 7));
    const i = Math.min(acts.length - 1, Math.floor(along / 2));
    const f = along - i * 2;
    w.at = [i, Math.min(1, f), Math.max(0, f - 1)];
    step(clamp(passed, 0.001, 0.1));
    draw();
    label();
  };
  whileVisible(frame, {
    resume(time) {
      last = time;
    },
  });
}

async function start() {
  if (!innerWidth || !innerHeight) return addEventListener('resize', start, { once: true });
  try {
    await begin();
  } catch (e) {
    console.info(
      'The place would not start, so the page is showing its words alone.',
      String(e?.stack || e).slice(0, 1500),
    );
    if (PIN) document.title += ' ready';
    root.classList.remove('lit');
    document.querySelectorAll('.knobs button:not([data-tune]),[data-fuse]').forEach((b) => (b.hidden = true));
  }
}
start();
