/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Walking through it. Scrolling goes along the path, keys go anywhere, dragging looks around.
import { clamp } from './kit/shape.js';
import { $, PIN, START, WARM, acts, calm, canvas, root, words } from './page.js';
import { apps } from './apps.js';
import { Type } from './letters/type.js';
import { place } from './place/place.js';
import { V } from './place/mould.js';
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

function begin() {
  // everything about the walk that more than one part needs
  const w = {
    t: 0,
    at: [0, 0, 0], // the stop, how far through it, how far on the way to the next
    free: V(), // your own steps off the path
    yaw: 0,
    pitch: 0,
    spin: 0,
    keys: {},
    home: false, // going back to the path
    mouse: [-9, -9],
    zoom: 1,
    zoomedAt: -9,
    noise: (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name })),
  };
  let fine = 1;
  let tops = [];
  let ripple = null;
  room(w);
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
    if (calm) w.hill.boom();
  };
  const holes = notes(w);

  // the words on the page keep still while you walk past them
  for (const act of acts) {
    const hold = document.createElement('div');
    hold.className = 'hold';
    hold.append(...act.childNodes);
    act.append(hold);
  }
  root.classList.add('lit');
  if (PIN || calm) root.classList.add('now');

  w.fit = () => {
    const wide = (w.tall ? w.vw / 84 : clamp(w.vw / 218, 5.6, 9)) * w.zoom * fine;
    w.type.size(w.vw, w.vh, w.dpr, w.vw / wide);
  };
  const measure = () => {
    room(w);
    w.fit();
    tops = acts.map((act) => {
      const box = act.getBoundingClientRect();
      return [box.top + scrollY, box.height];
    });
  };
  const scrolled = () => {
    for (const [i, [top, high]] of tops.entries()) {
      const hold = Math.max(1, high - innerHeight);
      if (scrollY < top + hold) return [i, clamp((scrollY - top) / hold), 0];
      if (scrollY < top + high) return [i, 1, clamp((scrollY - top - hold) / Math.min(innerHeight, high))];
    }
    return [acts.length - 1, 1, 0];
  };

  function step(dt, held = false) {
    w.t += dt;
    const { keys, free } = w;
    const ahead = (keys.w ? 1 : 0) - (keys.s ? 1 : 0);
    const aside = (keys.d ? 1 : 0) - (keys.a ? 1 : 0);
    w.yaw += (((keys.left ? 1 : 0) - (keys.right ? 1 : 0)) * 1.5 + w.spin) * dt;
    if (!held) w.spin *= Math.exp(-dt * 4);
    if (ahead || aside) {
      const [s, c, far] = [Math.sin(w.heading), Math.cos(w.heading), dt * 9];
      free.x += (-s * ahead + c * aside) * far;
      free.z += (-c * ahead - s * aside) * far;
    }
    if (w.home) {
      const k = Math.exp(-dt * 3.2);
      free.multiplyScalar(k);
      w.yaw *= k;
      w.pitch *= k;
      w.home = free.length() + Math.abs(w.yaw) + Math.abs(w.pitch) > 0.02;
    }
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
    type.U.uLamp.value = w.mouse[0] > -1 ? 1 : 0;
    type.U.uMouse.value.set((w.mouse[0] * w.dpr) / type.cw, type.rows - (w.mouse[1] * w.dpr) / type.ch, 0);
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
    if (night.dataset.on !== `${n}`) night.textContent = n ? 'Make it day' : 'Make it night';
    if (rain.dataset.on !== `${r}`) rain.textContent = r ? 'Stop the rain' : 'Make it rain';
    night.dataset.on = n;
    rain.dataset.on = r;
  };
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
  fuse.addEventListener('click', () => {
    w.light();
    if (calm) redraw(100);
  });
  apps.on(({ app }) => {
    w.hill.show(app);
    if (calm) redraw(60);
  });

  let asked = 0;
  function redraw(steps = 0) {
    cancelAnimationFrame(asked);
    asked = requestAnimationFrame(() => w.run(steps));
  }

  measure();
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
  const hands = touch(w, redraw);
  if (calm) return stills(w, scrolled, arrive);
  live(w, { scrolled, step, draw, label, hands, coarser });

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
    const hold = Math.max(1, high - innerHeight);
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
        w.free.set(0, 0, 0);
        w.yaw = w.pitch = 0;
        arrive();
        w.run(3);
      });
    },
    { passive: true },
  );
  document.title += /[?&]still/.test(location.search) ? ' ready' : '';
}

function live(w, { scrolled, step, draw, label, hands, coarser }) {
  let last = performance.now();
  let slow = 0;
  let along = null; // where you are, as one number: two for every stop
  const number = ([i, held, x]) => i * 2 + held + x;
  addEventListener('scroll', () => (w.home = true), { passive: true });
  const frame = (now) => {
    requestAnimationFrame(frame);
    const passed = Math.max(0, now - last) / 1000;
    last = now;
    if (document.hidden) return;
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
    step(clamp(passed, 0.001, 0.1), hands.held);
    draw();
    label();
  };
  requestAnimationFrame(frame);
}

function start() {
  if (!innerWidth || !innerHeight) return addEventListener('resize', start, { once: true });
  try {
    begin();
  } catch (e) {
    console.info(
      'The place would not start, so the page is showing its words alone.',
      String(e?.stack || e).slice(0, 1500),
    );
    if (PIN) document.title += ' ready';
    root.classList.remove('lit');
    document.querySelectorAll('.hold').forEach((hold) => hold.replaceWith(...hold.childNodes));
  }
}
start();
