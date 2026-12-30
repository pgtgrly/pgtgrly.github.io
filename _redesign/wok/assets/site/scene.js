/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The stall. Puts the shots in order, runs the cooking clock from the scroll bar, swings the camera from one shot to the next, and draws.
import { compileScene, early } from './linking.js';
import { whileVisible } from './visible.js';
import * as T from './kit/three.min.js';
import { fetched } from './kit/fetch.js';
import { U, Shade } from './wok/light.js';
import { Strands } from './wok/strands.js';
import { Noodles } from './wok/noodles.js';
import { Fire } from './wok/fire.js';
import { Lens } from './wok/lens.js';
import { wok } from './wok/pan.js';
import { back, bulbs } from './wok/air.js';
import { SHOTS } from './shots/list.js';
import { bookmark } from './reader.js';
import { apps } from './apps.js';
import { page } from './page.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';

const lowPower = document.documentElement.hasAttribute('data-low-power');

const STEP = 1 / 240; // seconds of the food's own time in one step of the strands: slow motion
const SWING = 0.17; // seconds to swing out of a shot, and the same again into the next
const SLOW = 1 / 38; // a frame that takes longer than this makes the picture smaller
const Q = new URLSearchParams(location.search);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const canvas = document.querySelector('canvas.world');
const gl = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
gl.toneMapping = T.NoToneMapping;
gl.outputColorSpace = T.LinearSRGBColorSpace;
gl.setClearColor(0x000000, 1);
gl.info.autoReset = false;
gl.debug.onShaderError = (c, p, v, f) =>
  console.error('shader', (c.getShaderInfoLog(f) || c.getShaderInfoLog(v)).slice(0, 900));

const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(32, 1, 4, 420),
  lite = lowPower || Math.min(innerWidth, innerHeight) < 600,
  links = lite ? 20 : 26,
  strands = new Strands(lite ? 620 : 920, links, lite ? 0.42 : 0.34),
  noodles = new Noodles(strands),
  shade = new Shade(lowPower ? 768 : lite ? 1024 : 2048),
  lens = new Lens(gl),
  fire = new Fire(),
  stall = {
    gl,
    cam,
    scene,
    eye: { value: cam.position },
    strands,
    noodles,
    fire,
    lens,
    links,
    lite,
    U,
    calm: calm.matches,
    sound: new Sound(plan),
    hot: 1,
    wants: 1,
    heat: 0,
  };
// the visitor turns the burner up, or down again
stall.flame = (button) => {
  stall.wants = stall.wants > 1 ? 1 : 1.75;
  button.setAttribute('aria-pressed', stall.wants > 1);
  stall.sound?.play('flare');
};

// what several shots share: the back of the stall, its lamps, the wok, the fire
const FAR = [
  ...[-88, -66, -45, -25, -6, 13, 32, 52, 73].map((x, i) => [
    x,
    60 + ((x - 4) / 34) ** 2 * 2.2 + (i % 2),
    -115,
    2.9,
    0.6 + (i % 3) * 0.14,
    '#ff9a42',
  ]),
  ...[-70, -38, 40, 66, 92].map((x, i) => [x, 42 + (i % 2) * 5, -118, 5.4, 0.13, '#ff8a3a']),
  [84, 20, -100, 6.5, 0.16, '#4fd0d8'],
  [92, 8, -100, 6.5, 0.12, '#4fd0d8'],
];
const shared = {
  back: back(),
  bulbs: bulbs(FAR),
  wok: wok(stall.eye),
  fire: new T.Group().add(
    fire.sheet({ gain: 0.7, z: -23, soft: 0.006 }),
    fire.sheet({ gain: 0.36, z: -34, flip: -1, wide: 1.25, tall: 1.25, soft: 0.01 }),
  ),
  noodles: noodles.mesh,
};
Object.values(shared).forEach((o) => scene.add(o));
stall.pan = shared.wok;

const shots = SHOTS.map(({ Make, uses, burn = 0 }) => ({ Make, uses, burn, made: null }));
let on = -1, // the shot in the picture
  t = 0,
  time = 0,
  swing = 0, // -1 to 0 going out, 0 to 1 coming in
  way = 1,
  phone = false,
  scale = 1,
  tris = 0,
  slow = 0,
  odd = 0;

function make(k) {
  const s = shots[k];
  if (!s.made) {
    s.made = new s.Make(stall);
    s.made.group.visible = false;
    scene.add(s.made.group);
  }
  s.made.build?.(phone);
  return s.made;
}
function show(k) {
  if (on >= 0) {
    shots[on].made.group.visible = false;
    shots[on].made.leave?.();
  }
  on = k;
  const shot = make(k);
  shot.group.visible = true;
  shot.enter?.();
  for (const [name, o] of Object.entries(shared)) o.visible = shots[k].uses.includes(name);
  strands.load(shot.set);
  fire.feed = 1.2;
  if (shots[k].burn) for (let i = 0; i < (fire.lit ? 14 : shots[k].burn); i++) fire.step(gl, 1 / 45);
  fire.lit = fire.lit || !!shots[k].burn;
  document.documentElement.dataset.shot = page.names[k];
  stall.sound?.mood(k);
}
function size() {
  const w = innerWidth,
    h = innerHeight;
  if (!w || !h) return false;
  // The lens carries four samples of half-float colour and depth. Bound
  // their total area on large high-density displays, even before adapting.
  const dpr =
    Math.min(
      devicePixelRatio || 1,
      lowPower ? 1 : 2,
      Math.sqrt((lowPower ? 8.2e5 : lite ? 2e6 : 2304000) / (w * h)),
    ) * scale;
  phone = w / h <= 0.8;
  const rw = Math.round(w * dpr),
    rh = Math.round(h * dpr);
  if (canvas.width !== rw || canvas.height !== rh) gl.setSize(rw, rh, false);
  lens.size(rw, rh);
  cam.aspect = w / h;
  if (on >= 0) {
    const shot = make(on);
    if (shot.set && shot.set !== strands.set) strands.load(shot.set);
  }
  return true;
}

// one moment of the food: n small steps of the strands
function tick(dt, n = 1) {
  time += dt;
  U.uTime.value = time;
  stall.heat = 0;
  const shot = shots[on].made,
    how = shot.update(t, dt, stall) ?? {};
  if (shot.set) for (let i = 0; i < n; i++) strands.step(STEP, how);
  stall.hot += (stall.wants - stall.hot) * Math.min(1, dt * 2);
  fire.feed *= stall.hot;
  if (shots[on].burn) fire.step(gl, Math.min(dt, 1 / 45) * (how.slow ?? 0.5));
}
// the hiss is as loud as what lies in the pan is hot, and now and then a drop of water finds the oil
let since = 0;
function sizzle(dt) {
  const { sound, heat, hot } = stall;
  if (!sound.on || (since += dt) < 0.12) return;
  since = 0;
  sound.steady.sizzle.level(heat * hot);
  if (Math.random() < heat * hot * 0.55)
    sound.play('spit', {
      gain: 0.4 + Math.random(),
      pan: Math.random() * 1.4 - 0.7,
      pitch: 0.6 + Math.random(),
    });
}
const lightAt = new T.Vector3();
function draw() {
  const shot = shots[on].made,
    v = shot.frame(cam, phone, t),
    l = shot.light(t),
    s = Math.sign(swing) * (1 - Math.abs(swing)) || 0;
  lens.focus = v.focus;
  lens.open = v.open ?? 1;
  lens.expose = v.expose ?? 1;
  lens.whip = swing ? (1 - Math.abs(swing)) * 0.42 * way : 0;
  cam.updateProjectionMatrix();
  if (s) cam.rotateY(-s * way * 0.22);
  cam.updateMatrixWorld();
  page.pin(cam, shot, phone);
  U.uSoftCol.value.setRGB(1, 0.88, 0.74).multiplyScalar(l.soft ?? 0.42);
  if (shot.set) noodles.send(cam.position, odd++ % 3 === 0 || swing);
  else if (odd) noodles.clear();
  shade.aim(lightAt.set(...l.at), l.wide);
  shade.draw(gl, scene);
  gl.info.reset();
  lens.shoot(scene, cam, time);
  tris = gl.info.render.triangles;
}

// where the page is: which shot, and how far through it
function follow() {
  const here = page.where();
  const focused = stall.focused === here.k;
  stall.focused = null;
  if (focused) swing = 0;
  if (here.k !== on && !swing) {
    way = here.k > on ? 1 : -1;
    if (focused || calm.matches || Q.has('still')) show(here.k);
    else swing = -1e-4;
  }
  t = here.k === on ? here.t : here.k > on ? 0.5 : -0.5;
  if (calm.matches || Q.has('still')) t = shots[on].made.still ?? 0;
}
function move(dt) {
  if (!swing) return;
  if (swing < 0) {
    swing -= dt / SWING;
    if (swing <= -1) {
      show(page.where().k);
      swing = 1;
      follow();
    }
  } else if ((swing -= dt / SWING) <= 0) swing = 0;
}

let last = 0;
function loop(now) {
  const dt = Math.min(Math.max(0, now - last) / 1000, 0.05);
  last = now;
  if (!dt || window.loading?.busy) return; // behind the loader nobody sees it, and the other dishes are being made
  follow();
  move(dt);
  tick(dt);
  sizzle(dt);
  draw();
  // too slow for this machine: a smaller picture, not a slower one
  slow = slow * 0.95 + (dt > SLOW ? 0.05 : 0);
  if (slow > 0.75 && scale > 0.5) {
    scale = Math.max(0.5, scale * 0.82);
    slow = 0;
    size();
    draw(); // a new size empties the canvas
  }
}
// without movement: draw a still when there is something new to show
let repaint = 0;
function still() {
  if (repaint) {
    cancelAnimationFrame(repaint);
    repaint = 0;
  }
  follow();
  tick(1 / 60, 24);
  draw();
}

size();
// Warm the dish nearest the reader. The menu remains a readable page until
// the shaders are ready, even after a link or an app has been selected.
const rows = [...document.querySelectorAll('.row')];
const initial = rows.findIndex((row) => row.getBoundingClientRect().bottom > innerHeight / 3);
make(
  Q.has('u') ? Math.min(rows.length - 1, Math.max(0, Math.round(+Q.get('u') || 0))) : Math.max(0, initial),
);
if (early(gl.getContext())) await compileScene(gl, scene, cam);
const restore = bookmark('.row');
document.documentElement.classList.add('js');
page.start(stall, () => shots[on]?.made);
size();
function read(i, _, control) {
  page.jump(i);
  const copy = control?.closest('.copy');
  if (!copy || copy.scrollHeight <= copy.clientHeight) return;
  const over = control.getBoundingClientRect().bottom - copy.getBoundingClientRect().bottom + 10;
  if (over > 0) copy.scrollTop += over;
}
restore(read);
show(page.where().k);
follow();

const world = {
  run(n = 1) {
    for (let i = 0; i < n; i++) tick(1 / 60);
    draw();
  },
  go(k) {
    swing = 0;
    show(k);
  },
  stall,
  shots,
  get shot() {
    return shots[on].made;
  },
  get tris() {
    return tris;
  },
};
window.world = world;
// for tests: the page at stop u, some frames later
window.photograph = (u, warm = 30) => {
  page.jump(u);
  swing = 0;
  if (page.where().k !== on) show(page.where().k);
  follow();
  world.run(warm);
};
let width = innerWidth;
addEventListener('resize', () => {
  if (!size()) return;
  // These captions are fixed over separate shots. The old scroll offset
  // may be several shots away by the time the height has changed.
  if (width !== innerWidth && !Q.has('u') && on >= 0) {
    read(on, null, page.names[on] === 'studio' ? apps.visibleArrow : null);
  }
  width = innerWidth;
  if (calm.matches || Q.has('still') || Q.has('u')) (follow(), draw());
});
const ahead = window.loading?.on && !lowPower;
if (Q.has('u')) window.photograph(+Q.get('u'), +(Q.get('warm') ?? 30));
else if (calm.matches || Q.has('still')) {
  still();
  let k = on;
  addEventListener(
    'scroll',
    () => {
      const now = page.where().k;
      if (now !== k) {
        k = now;
        still();
      } else page.fade();
    },
    { passive: true },
  );
  stall.paintNow = still;
  stall.redraw = () => {
    if (!repaint) repaint = requestAnimationFrame(still);
  };
} else {
  tick(1 / 60, 30);
  if (!ahead) draw();
  last = performance.now();
  whileVisible(loop, {
    resume(time) {
      last = time;
    },
  });
}
// Nobody scrolls yet: cook every dish ahead. A weak phone makes each one when it is wanted.
if (ahead)
  window.loading.wait(
    (async () => {
      const linking = [];
      for (let k = 0; k < shots.length; k++) {
        make(k);
        linking.push(compileScene(gl, scene, cam));
        window.loading.to((k + 0.5) / shots.length);
        await new Promise((go) => requestAnimationFrame(go));
      }
      await Promise.all(linking);
      const main = new T.WebGLRenderTarget(4, 4);
      await fetched(gl, scene, cam, { main });
      main.dispose();
    })(),
  );
document.documentElement.classList.add('lit');
document.title += ' ready';
