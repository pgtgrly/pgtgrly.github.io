/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Starlings that copy what they see: starts the picture, keeps it going, and moves the evening on as the visitor scrolls.
import { bookmark } from './reader.js';
import { loaded } from './faces.js';
import { Hand } from './hand.js';
import { clamp, smooth } from './kit/shape.js';
import { Scene } from './scene.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';
import { Wires } from './wires.js';
import words from './words.js';

const asked = new URLSearchParams(location.search);
const root = document.documentElement;
const canvas = document.querySelector('canvas.sky');
const still = asked.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const pinned = asked.has('u');
const MANY = 20000; // birds on a big screen
const FEW = 11000; // and on a phone
const NOON = 6; // seconds in, for a picture without motion
const ALONE = 5; // seconds before the dog barks by himself, once

class Show {
  #raf = 0;
  #last = 0;
  #slow = 0;
  #count = 0;
  #sharp = 1; // how much of the screen's sharpness it can afford
  #seen = true;
  #quiet = 0;
  #was = 0;
  acts = [...document.querySelectorAll('.act')];

  constructor(scene) {
    this.canvas = canvas;
    this.scene = scene;
    const { gl } = scene,
      card = gl.getExtension('WEBGL_debug_renderer_info');
    const soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
    this.limit = soft ? 760000 : (navigator.deviceMemory ?? 8) <= 4 ? 1900000 : 3400000;
    this.hand = new Hand(this);
    const list = document.querySelector('.wires');
    if (list?.children.length) this.wires = new Wires(list, still);
  }
  size() {
    const { clientWidth: w, clientHeight: h } = canvas;
    const dpr = devicePixelRatio || 1;
    this.d = Math.min(
      Math.sqrt(this.limit / Math.max(1, w * h)),
      Math.max(Math.min(dpr, 0.6), Math.min(dpr, 2) * this.#sharp),
    );
    const width = Math.max(1, Math.round(w * this.d)),
      height = Math.max(1, Math.round(h * this.d));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    this.w = w;
    this.h = h;
    return [w, h, this.d];
  }
  // where each act starts, and how much of its words don't fit in the window
  measure() {
    const tops = this.acts.map((el) => el.getBoundingClientRect().top + scrollY);
    this.stops = this.acts.map((el, i) => {
      const say = el.querySelector('.say');
      const over = Math.max(0, say.offsetTop + say.offsetHeight + 24 - innerHeight);
      if (el.dataset.act === 'studio') {
        this.studio = { x: say.offsetLeft, y: say.offsetTop, w: say.offsetWidth, h: say.offsetHeight };
      }
      return {
        el,
        say,
        over,
        top: tops[i],
        long: (tops[i + 1] ?? document.documentElement.scrollHeight) - tops[i],
      };
    });
  }
  layout() {
    this.scene.layout(...this.size());
    if (this.scene.band) return;
    root.classList.toggle('short', this.scene.view.short);
    this.wires?.layout();
    this.refresh();
  }
  refresh() {
    this.acts.forEach((el) => el.style.removeProperty('--more'));
    this.measure();
    this.stops.forEach(({ el, over }) => over && el.style.setProperty('--more', `${over}px`));
    this.measure();
  }

  /* how far on the evening is, counted in stops */
  where() {
    if (this.scene.band) return 0;
    if (this.at !== undefined) return this.at;
    const { stops } = this;
    let k = 0;
    while (k < stops.length - 1 && scrollY >= stops[k + 1].top - 1) k++;
    const { top, long, over } = stops[k];
    if (k === stops.length - 1) return k;
    return k + smooth(0.28, 0.81, clamp((scrollY - top - over) / Math.max(1, long - over)));
  }
  /* whoever stops scrolling between two acts is brought to the nearer one */
  #walk(dt) {
    const { scene } = this;
    const at = this.where();
    this.#quiet = at === this.#was ? this.#quiet + dt : 0;
    this.#was = at;
    const to = this.#quiet > 0.17 ? Math.round(at) : at;
    if (Math.abs(to - scene.u) > 1.35) {
      this.jump(to);
      return;
    }
    // never so fast that he can't be seen running
    const most = dt * (Math.abs(to - scene.u) > 0.9 ? 2.6 : 1.95);
    scene.u += clamp((to - scene.u) * (1 - Math.exp(-dt * 9)), -most, most);
    if (Math.abs(to - scene.u) < 0.0006) scene.u = to;
    this.mark();
  }
  /* the words of the act that is on, and which way they are lifted when they are long */
  mark() {
    if (this.scene.band) return;
    const on = Math.round(this.scene.u);
    const here = Math.abs(this.scene.u - on) < 0.3;
    const { flock, view, u } = this.scene;
    flock.clear = null;
    this.stops.forEach(({ el, say, over, top }, i) => {
      el.classList.toggle('on', here && i === on);
      if (i !== on) return;
      const shift = Math.round(clamp(scrollY - top, 0, over));
      say.style.translate = shift ? `0 ${-shift}px` : '';
      if (el.dataset.act === 'studio') {
        const { x, y, w, h } = this.studio;
        // Before the words arrive, steer the birds into the remaining sky.
        const strength = 1 - smooth(0.3, 0.49, Math.abs(u - i));
        const r = view.bird * 1.6 + 4;
        flock.clear = {
          mx: view.w / 2,
          my: view.horizon,
          left: x - r,
          top: y - shift - r,
          right: x + w + r,
          bottom: y - shift + h + r,
          strength,
        };
      }
    });
    this.scene.sound?.mood?.(on);
  }

  wake() {
    if (this.#raf || !this.#seen || document.hidden || still || pinned) return;
    this.#last = performance.now();
    this.#raf = requestAnimationFrame((t) => this.#frame(t));
  }
  /* something was pressed: without motion the picture is made again, a moment later */
  after() {
    if (!still) return this.wake();
    this.scene.flock.time += 0.8;
    this.scene.settle();
    this.scene.draw();
  }
  #frame(t) {
    this.#raf = 0;
    if (!this.#seen || document.hidden) return;
    const gap = Math.max(0, t - this.#last);
    this.#last = t;
    const dt = gap > 1500 ? 0.02 : clamp(gap / 1000, 0.002, 0.05);
    if (gap < 1500) this.#ease(gap);
    if (!this.scene.band) {
      this.#walk(Math.min(0.16, gap / 1000));
      this.#alone();
    }
    // a bird that turns quickly needs short steps
    const steps = Math.ceil(dt / 0.026);
    for (let i = 0; i < steps; i++) this.scene.step(dt / steps);
    this.scene.draw();
    this.#raf = requestAnimationFrame((next) => this.#frame(next));
  }
  /* once, the dog barks by himself, so that everyone sees who copies him */
  #alone() {
    if (this.barked || this.scene.u !== 0 || this.scene.time < NOON + ALONE) return;
    this.barked = true;
    this.scene.copy('dog');
  }
  /* on a slow machine: a coarser picture, then the sky drawn less often, then fewer birds */
  #ease(gap) {
    if (++this.#count < 5) return;
    this.#slow = this.#slow * 0.85 + Math.min(gap, 70) * 0.15; // one long frame alone changes nothing
    if (this.#slow < 30 || this.#count % 12) return;
    if (this.#sharp * this.d > 0.75) {
      this.#sharp *= clamp(Math.sqrt(26 / this.#slow), 0.6, 0.9);
      this.size();
    } else this.scene.lighten();
  }
  watch() {
    document.addEventListener('visibilitychange', () => this.wake());
    if (!this.scene.band) return;
    new IntersectionObserver(([entry]) => {
      this.#seen = entry.isIntersecting;
      this.wake();
    }).observe(canvas);
  }

  /* a stop at once */
  jump(u) {
    this.scene.u = u;
    this.mark();
    this.scene.settle();
  }
  go(stop) {
    const { top } = this.stops[clamp(Math.round(stop), 0, this.stops.length - 1)];
    scrollTo({ top: top + 2, behavior: 'instant' });
  }
}

/* without motion: the flock stands as a print, and changes when you scroll or press something */
function quiet(show) {
  const { scene } = show;
  scene.flock.time = NOON;
  scene.changed = () => show.after();
  const at = () => {
    show.jump(Math.round(show.where()));
    scene.draw();
  };
  at();
  let waiting = 0;
  addEventListener(
    'scroll',
    () => {
      waiting ||= requestAnimationFrame(() => {
        waiting = 0;
        if (scene.band) return;
        if (Math.round(show.where()) !== scene.u) at();
        else {
          show.mark();
          if (scene.flock.clear) scene.draw();
        }
      });
    },
    { passive: true },
  );
  if (asked.has('still')) document.title += ' ready';
}

/* for the camera: ?u=<stop>&warm=<steps> */
function posed(show) {
  const { scene } = show;
  window.world = {
    scene,
    show,
    run(steps) {
      for (let i = 0; i < steps; i++) for (let k = 0; k < 2; k++) scene.step(0.025);
      scene.draw();
    },
  };
  window.photograph = (u, steps = 10) => {
    show.at = clamp(u, 0, show.stops.length - 1);
    if (!scene.band) show.go(u);
    show.jump(show.at);
    window.world.run(steps);
  };
  scene.flock.time = NOON;
  root.classList.add('posed');
  window.photograph(Number(asked.get('u')) || 0, Number(asked.get('warm') || 10));
  document.title += ' ready';
}

function resizing(show) {
  let timer = 0;
  let stay = null;
  addEventListener('resize', () => {
    clearTimeout(timer);
    if (stay === null && !show.scene.band) stay = Math.round(show.scene.u);
    timer = setTimeout(() => {
      if (Math.abs(canvas.clientWidth - show.w) < 2 && Math.abs(canvas.clientHeight - show.h) < 2) {
        stay = null;
        return;
      }
      show.layout();
      if (!show.scene.band && !pinned && stay && Math.round(show.where()) !== stay) show.go(stay);
      stay = null;
      show.mark();
      show.scene.settle();
      show.scene.draw();
      show.wake();
    }, 150);
  });
}

async function start() {
  await loaded;
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: devicePixelRatio < 1.5,
    powerPreference: 'high-performance',
  });
  if (!gl) throw new Error('no WebGL here');
  const band = canvas.dataset.sky === 'band';
  const scene = await Scene.make(gl, {
    name: band ? canvas.dataset.word : words.name,
    many: Math.min(innerWidth, innerHeight) < 600 ? FEW : MANY,
    still,
    band,
    sound: band ? null : new Sound(plan),
  });
  const show = new Show(scene);
  const restoreReading = bookmark('.act');
  root.classList.add('lit'); // the words' own styles count for the layout
  show.layout();
  canvas.addEventListener('webglcontextlost', () => root.classList.replace('lit', 'plain'));
  restoreReading((i) => show.go(i));
  resizing(show);
  if (pinned) return posed(show);
  if (!band) {
    // App names and descriptions need not have the same number of lines.
    const observer = new ResizeObserver(() => {
      if (!root.classList.contains('lit')) return;
      show.refresh();
      show.mark();
      if (still) show.scene.draw();
    });
    for (const { say } of show.stops) observer.observe(say);
    document.addEventListener('focusin', (e) => {
      const stop = show.acts.indexOf(e.target.closest('.act'));
      if (stop < 0) return;
      const { top, over, say } = show.stops[stop];
      const box = e.target.getBoundingClientRect();
      const offset = parseFloat(say.style.translate.split(' ')[1]) || 0;
      const adjust = Math.max(0, box.bottom - offset + 20 - innerHeight);
      if (Math.round(show.where()) !== stop || box.top < 4 || box.bottom > innerHeight - 4)
        scrollTo({ top: top + clamp(adjust, 0, over), behavior: 'instant' });
    });
  }
  if (still) return quiet(show);
  scene.flock.time = NOON;
  show.jump(show.where());
  if (scene.u === 0) scene.scatter();
  scene.draw();
  show.watch();
  show.wake();
}
function go() {
  if (!canvas) return;
  if (!innerWidth || !innerHeight || !canvas.clientWidth)
    return addEventListener('resize', go, { once: true });
  // without 3D the page stays as it was: the same words over a painted sky
  start().catch(() => {
    root.classList.remove('lit');
    root.classList.add('plain');
  });
}
go();
