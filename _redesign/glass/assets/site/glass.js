/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A great window in a dark hall. This file puts the parts together and keeps them going.
import { whileVisible } from './visible.js';
import { surface } from './surface.js';
import * as T from './kit/three.min.js';
import { Look } from './kit/look.js';
import { Sparks } from './kit/nature.js';
import { clamp } from './kit/shape.js';
import { apps } from './apps.js';
import { loaded } from './faces.js';
import words from './words.js';
import { Sound } from './sound/sound.js';
import { plan as tune } from './tune.js';
import { $, $$, ask, canvas, posed, root, still } from './page.js';
import { w } from './world.js';
import { Cartoon } from './drawing/cartoon.js';
import { find } from './drawing/panes.js';
import { PICTURES } from './drawing/pictures.js';
import { plan } from './drawing/plan.js';
import { Light } from './hall/light.js';
import { hall } from './hall/hall.js';
import { dust } from './hall/dust.js';
import { glaze } from './window/window.js';
import { Loose } from './window/loose.js';
import { Crew } from './crew/crew.js';
import { Studio } from './studio.js';
import { jump, pass } from './sky/hours.js';
import { Daylight } from './sky/daylight.js';
import { blow, weather } from './sky/weather.js';
import { Birds } from './sky/birds.js';
import { measure, place } from './view/camera.js';
import { follow, lay } from './view/slabs.js';
import { hands, read, go } from './hands.js';
import { keys } from './keys.js';
import { bench, tellTime } from './bench.js';
import { forCameras } from './stops.js';

const LENS = {
  focus: 15,
  blur: 0.22,
  exposure: 1.0,
  grain: 0.022,
  warm: 0,
  vignette: 0.85,
  ao: [0.5, 1.0, 26],
  fog: [0, 0, 0, 0],
  rays: 1,
  sat: 1.1,
  glow: 1.15,
  low: [0.97, 0.98, 1.06],
  high: [1.02, 1, 0.97],
};
let day, birds, pane, hide;

function build() {
  const tall = innerWidth / innerHeight < 0.92,
    names = words.name.toUpperCase().split(' '),
    pl = plan(tall, [names[0], names.at(-1)]),
    look = new Look(canvas, { still }),
    scene = new T.Scene();
  pl.show = { face: 0, late: false, app: apps.app, at: apps.at };
  Object.assign(w, { still, pl, look, scene, cam: new T.PerspectiveCamera(30, 1, 0.3, 60) });
  w.car = new Cartoon(pl, tall ? 1180 : 2400, PICTURES);
  find(w.car);
  w.light = new Light(look, pl);
  Object.assign(look.lens, LENS);
  look.U.uSunD.value.set(0, 0.015, -0.3);
  w.sound = new Sound(tune);
  w.ring = (p) => w.sound.play('ping', { i: Math.round(p.y * 3), pan: clamp(p.x / 6, -1, 1), gain: 0.8 });
  w.sparks = new Sparks(w, 900, { gravity: -5, drag: 0.8, stretch: 0.02 });
  w.drops = new Sparks(w, 300, { gravity: -9, drag: 0.05, stretch: 0.012 });
  w.hall = hall(w.light, look, pl);
  pane = glaze(w.car);
  w.sheet = pane.sheet;
  w.loose = new Loose(w.sheet);
  w.crew = new Crew(w.sheet.ids);
  pane.figures = w.crew.drawn;
  w.studio = new Studio(w.sheet);
  day = new Daylight(w.sheet);
  birds = new Birds(pane.birds);
  const motes = dust(w.light, pl);
  scene.add(w.hall.room, w.hall.fire, motes, w.sparks.mesh, w.drops.mesh);
  hide = [pane.pane, w.crew.drawn.mesh, motes, w.sparks.mesh, w.drops.mesh, w.studio.chips.mesh, w.hall.fire];
}
w.wanted = (i) => w.hall.own[i] ?? w.lamp > 0.32 + ((i * 37) % 11) * 0.035;

/* a moment later */
function advance(dt) {
  w.t += dt;
  w.time.value = w.look.time = w.t;
  w.fly = Math.min(1, Math.max(w.fly + dt / 0.65, (performance.now() - (w.depart ?? 0)) / 650));
  pass(dt);
  blow(dt, w.loose.out, () => {
    w.sound.play('thunder', { wait: 0.5 });
    w.crew.startle();
  });
  birds.tick(dt, w.loose.out);
  w.loose.tick(dt);
  w.studio.tick(dt);
  w.crew.tick(dt);
  w.hall.lit.forEach((v, i) => {
    w.hall.lit[i] = clamp(v + (w.wanted(i) ? dt * 1.6 : -dt * 3));
  });
  // A breath of parallax from the candlelight.
  w.px = still || posed ? 0 : Math.sin(w.t * 0.24) * 0.1;
  w.py = still || posed ? 0 : Math.sin(w.t * 0.39) * 0.06;
}
w.draw = () => {
  place();
  day.set();
  pane.snowed.value = w.pack;
  pane.shine();
  w.hall.flicker(w.t);
  w.light.shadows(w.scene, [...hide, ...w.loose.meshes]);
  w.look.render(w.scene, w.cam);
  follow();
  tellTime();
  const mood = w.rain > 0.3 ? 2 : w.near ? 1 : 0;
  if (mood !== w.sound.at) w.sound.mood(mood);
};
w.run = (n) => {
  for (let i = 0; i < n; i++) advance(0.05);
  w.draw();
};
// with nothing moving on the page, whatever was asked for has already happened
w.settle = () => {
  if (still) w.run(60);
};

function size() {
  if (!innerWidth || !innerHeight) return;
  measure();
  lay();
}
function live() {
  let last = performance.now(),
    slow = 0;
  const frame = (t) => {
    const passed = Math.max(0, t - last) / 1000;
    last = t;

    // a computer that cannot keep up gets a smaller picture. Before it is drawn: a new size empties the canvas
    if (passed < 1.5) slow = passed > 1 / 34 ? slow + passed : Math.max(0, slow - passed * 0.5);
    if (slow > 1.4 && w.look.scale > 0.42) {
      w.look.scale = Math.max(0.42, w.look.scale * 0.8);
      if (w.look.scale < 0.7) w.look.samples = 2;
      slow = -1;
      size();
    }
    for (let dt = clamp(passed, 0.001, 0.12); dt > 0; dt -= 0.034) advance(Math.min(dt, 0.034));
    w.draw();
  };
  whileVisible(frame, {
    resume(time) {
      last = time;
    },
  });
}

async function begin() {
  if (!(await surface(canvas, { depth: true, colour: 'half' }))) throw new Error('no WebGL here');
  await loaded;
  build();
  measure();
  jump();
  place();
  if (w.look.r.getContext().getExtension('KHR_parallel_shader_compile')) await w.look.warm(w.scene, w.cam);
  // A reader may already be on a plain slab when the window lights up.
  const k =
    scrollY > 32
      ? $$('.slab').find((s) => {
          const box = s.getBoundingClientRect();
          return box.top < innerHeight * 0.6 && box.bottom > innerHeight * 0.25;
        })?.dataset.k
      : null;
  hands();
  keys();
  bench();
  addEventListener('resize', () => {
    size();
    w.draw();
  });
  canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));
  if (posed || still) root.classList.add('now');
  root.classList.add('lit');
  root.classList.remove('developing');
  size();
  jump();
  weather('clear', true);
  forCameras();
  if (posed) return;
  if (k) go(k, true);
  else read();
  w.run(still ? 6 : 1);
  if (!still) live();
  else {
    w.draw();
    if (ask('still') !== null) document.title += ' ready';
  }
}
// without the light the page is the same window laid flat, in plain HTML
function fail(e) {
  console.info(
    'The window could not be lit, so the page is showing its plain panes.',
    String(e?.stack || e).slice(0, 1500),
  );
  if (posed) document.title += ' ready';
  root.classList.remove('lit', 'near', 'now', 'developing', 'tools-open');
  root.classList.add('flat');
  $('.tip').hidden = $('[data-bench]').hidden = true;
  $('.bench').hidden = true;
  $('[data-fuse]').hidden = true;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.removeAttribute('tabindex');
  for (const el of $$('.slab, .slab h2, .slab .text')) el.removeAttribute('style');
}
const start = () => {
  if (!innerWidth || !innerHeight) addEventListener('resize', start, { once: true });
  else {
    root.classList.add('developing');
    begin().catch(fail);
  }
};
start();
