/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One square of paper. Scrolling folds it and unfolds it; between two models it always goes back to being a flat sheet, with one more set of creases in it.
// This is where it starts. If the browser cannot draw it, the page keeps its words and its printed pictures.
import { bookmark } from './reader.js';
import { calm, canvas, pinned, query, root, still } from './page.js';
import { Sound } from './sound/sound.js';
import { loaded } from './faces.js';
import { Light } from './light.js';
import { Scene } from './scene.js';
import { Stops } from './stops.js';
import { fibre } from './fibre.js';
import { plan } from './tune.js';

const lowPower = document.documentElement.hasAttribute('data-low-power');

const MODELS = ['crane', 'fox', 'boat', 'botch', 'bomb', 'penguin', 'frame'],
  PIECES = ['tummy', 'pad', 'strip', 'cup', 'fetch', 'coat', 'ear'], // Botch and Fetch
  MANY = lowPower ? 8 : still ? 40 : 16, // successive samples of a still sheet
  MOST = lowPower ? 8.5e5 : matchMedia('(pointer: coarse)').matches ? 1.9e6 : 2.8e6, // dots on the canvas
  SLOW = 26, // milliseconds a picture: slower than this and it is drawn smaller
  LEAST = 0.45,
  LONGEST = 0.05; // seconds between two pictures
const title = document.title;

/* the paper is folded in a worker, or here if there is none */
function foldAll(models, came) {
  return new Promise((all, no) => {
    const names = [...MODELS, ...PIECES],
      take = (m) => {
        models[m.name] = m;
        came(m);
        if (names.every((n) => models[n])) all();
      },
      here = () =>
        import('./models.js').then(({ make }) => names.forEach((n) => models[n] || take(make(n)))).catch(no);
    try {
      const w = new Worker(new URL('./folder.js', import.meta.url), { type: 'module' });
      w.onmessage = ({ data }) => take(data);
      w.onerror = () => {
        w.terminate();
        here();
      };
      w.postMessage(names);
    } catch {
      here();
    }
  });
}

class Page {
  constructor(light) {
    Object.assign(this, { light, models: {}, raf: 0, last: 0, left: 0, scale: 1, slow: 0, shown: false });
    this.scene = new Scene({
      light,
      stops: new Stops(),
      sound: new Sound(plan),
      models: this.models,
      fresh: () => this.fresh(),
      wake: () => this.wake(),
    });
  }
  size() {
    const w = innerWidth,
      h = canvas.clientHeight || innerHeight;
    if (!w || !h) return;
    const most = Math.min(devicePixelRatio || 1, lowPower ? 1 : 2) * this.scale,
      d = Math.min(Math.max(0.6, most), Math.sqrt(MOST / (w * h)));
    this.light.size(Math.round(w * d), Math.round(h * d));
    this.scene.size(w, h);
  }
  // something changed: a still picture has to be made again
  fresh() {
    if (!this.shown) return;
    this.light.restart();
    this.left = still || calm ? (this.light.float ? MANY : 1) : 0;
    this.wake();
  }
  wake() {
    if (!this.raf && !pinned && !document.hidden) this.raf = requestAnimationFrame((t) => this.#frame(t));
  }
  #frame(t) {
    this.raf = 0;
    if (document.hidden) return;
    if (calm || still) return this.#stillFrame();
    const gap = Math.max(0, t - this.last);
    this.last = t;
    if (gap && gap < 1500) this.#hurry(gap, t);
    this.scene.tick(Math.min(LONGEST, gap / 1000 || 0.016), gap / 1000);
    if (!window.loading?.busy) this.scene.draw(); // behind the loader nobody sees it, and the other sheets are being folded
    this.wake();
  }
  #stillFrame() {
    if (this.left <= 0) return;
    if (!this.light.seen) this.scene.tick(0);
    this.scene.draw(true);
    if (--this.left) this.wake();
    else ready();
  }
  #hurry(gap, t) {
    if (window.loading?.busy) return;
    this.slow = this.slow * 0.92 + gap * 0.08;
    if (this.slow < SLOW || this.scale < LEAST || t < 4000) return;
    this.scale *= 0.82;
    this.slow = 16;
    this.size();
  }
  // n steps of a twentieth of a second, and then a picture made of a few
  run(n = 1, pictures = still ? 24 : 3) {
    for (let i = 0; i < n; i++) this.scene.tick(LONGEST);
    this.light.restart();
    if (!this.light.float) return this.scene.draw();
    for (let i = 0; i < pictures; i++) this.scene.draw(true);
  }
  listen() {
    addEventListener('resize', () => {
      this.size();
      if (calm || still) this.fresh();
      else if (!pinned) this.scene.draw();
    });
    addEventListener('scroll', () => calm && this.scene.stops.where() !== this.scene.u && this.fresh(), {
      passive: true,
    });
    document.addEventListener('visibilitychange', () => {
      this.last = 0;
      if (document.hidden) {
        cancelAnimationFrame(this.raf);
        this.raf = 0;
      } else this.wake();
    });
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      plain();
    });
  }
}
const plain = () => {
  root.classList.remove('js', 'lit');
  root.classList.add('flat');
};
const ready = () => {
  if (!document.title.endsWith(' ready')) document.title = title + ' ready';
  if (!pinned && !still) document.title = title;
};

/* for pictures and tests: /?u=2.5 pins the page at a place, and window.photograph(u, steps) takes it to another */
function pose(page) {
  const { scene } = page,
    { stops } = scene;
  window.world = { run: (n, pictures) => page.run(n, pictures), scene, act: (name) => scene.act(name) };
  window.photograph = (u, steps = 10) => {
    stops.pinned = Math.min(stops.last, Math.max(0, u));
    stops.go(stops.pinned);
    page.run(steps);
  };
  if (pinned) stops.go(stops.where());
}

async function begin() {
  const light = new Light(canvas, { small: lowPower || innerWidth < 700 });
  light.picture('tFibre', fibre(), true);
  await loaded;
  const page = new Page(light),
    { scene, models } = page;
  page.size();
  for (let i = 0; i < 200 && !light.ready(); i++) await new Promise((go) => setTimeout(go, 16));
  light.check();
  const all = foldAll(models, () => page.wake()).then(() => scene.duo.open(models));
  if (pinned || still || calm) await all;
  window.loading?.wait(all);
  // The unrolled page stays readable while the models fold. Now the
  // captions take their places on the table, including the one in use.
  const restore = bookmark('.act');
  root.classList.add('js', 'lit');
  page.size();
  restore((i, _, control) => scene.stops.read(i, control));
  scene.u = scene.stops.where();
  scene.tick(0);
  scene.draw();
  page.shown = true;
  page.listen();
  pose(page);
  if (pinned) {
    page.run(+(query.get('warm') || 4));
    ready();
  } else if (still || calm) page.fresh();
  else page.wake();
}
begin().catch(plain);
