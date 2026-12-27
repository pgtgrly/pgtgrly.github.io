/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The strip at the head of the blog's pages: a few of the same sheets, with Botch and Fetch at the foot of the lamp. It turns to a tap
// and sinks a little as one reads on; when it is out of sight nothing is drawn.
import { Glass } from './glass.js';
import { Mood } from './mood.js';
import { Pages } from './pages.js';
import { FOCUS, HIGH, newTown, Place, thing } from './place.js';
import { landing } from './places/landing.js';
import { IRIS, Stack } from './stack.js';
import { Actor, SIZE } from './walkers.js';

const GARDEN = 3; // it borrows the colours of that place
const UNIT = { wide: 62, tall: 50 }; // CSS pixels for one unit
const LIGHT = { wide: [0.62, -0.1, 0.62], tall: [0.05, -0.42, 0.5] }; // where the light stands, away from the words, and how wide
const SWAY = 0.4;
const SINK = 1.6; // units the eye goes down while the strip scrolls out of sight
const LAMP = [1, 0.6, 0.24];
const PAGE = 1536;

const canvas = document.querySelector('.strip');
const root = document.documentElement;
const lost = document.body.classList.contains('lost');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const mix = (a, b, t) => a + (b - a) * t;

class Strip {
  constructor() {
    this.glass = new Glass(canvas);
    Object.assign(this, { time: 0, head: [0, 0], want: [0, 0], wide: 0, u: 0 });
  }
  build() {
    const [wide, high] = [canvas.clientWidth, canvas.clientHeight];
    if (!wide || !high || (wide === this.wide && high === this.high)) return;
    newTown();
    const dpr = Math.min(
      devicePixelRatio || 1,
      2,
      Math.sqrt((this.glass.soft ? 520000 : 1320000) / (wide * high)),
    );
    Object.assign(this, { wide, high, dpr });
    canvas.width = Math.round(wide * dpr);
    canvas.height = Math.round(high * dpr);
    const tall = wide < 700;
    const kind = tall ? 'tall' : 'wide';
    const unit = UNIT[kind];
    Object.assign(this, { unit, bath: [...LIGHT[kind], 1] });
    const v = { w: wide / unit, h: high / unit };
    this.v = v;
    const place = (this.place = new Place(0, v, [0, 0, 0]));
    const x = v.w / 2 - (tall ? 2.6 : 4.2);
    const { ground, stand } = landing(place, v, { x, lost, size: tall ? 0.54 : 0.68 });
    this.stand = { x: stand, y: ground };
    this.actors = ['botch', 'fetch'].map((name) => new Actor(name));
    this.pages?.close();
    this.pages = new Pages(this.glass, tall ? 1024 : PAGE, 2);
    this.mood = new Mood([GARDEN, GARDEN + 1]);
    const items = place.sheets.flatMap((s) => s.list);
    this.stack = new Stack(this.glass, this.pages, this.mood, items, place.lamps);
    const all = new Map();
    for (const it of items) if (it.thing) all.set(it.thing, Math.max(all.get(it.thing) ?? 0, it.s));
    const dots = unit * dpr;
    this.pages.hold(
      0,
      [...all].map(([t, s]) => ({ thing: t, dots: dots * s, sharp: true, base: 1 })),
    );
    this.pages.keepSmall(
      this.poses().map((t) => ({ thing: t, base: 0 })),
      [...all.keys()].map((t) => ({ thing: t, base: 2 })),
      dots * SIZE.botch,
    );
  }
  poses() {
    return [...new Set(this.actors.flatMap((a) => a.still()).map(thing))];
  }
  step(dt) {
    this.time += dt;
    this.pages.tick(this.time, dt);
    this.head = this.head.map((h, i) => mix(h, this.want[i], 1 - Math.exp(-dt * 3)));
    const { x, y } = this.stand;
    this.actors.forEach((a, i) => a.pause({ x: x + i * 1.02, y, z: 0 }, this.time, calm.matches, lost));
  }
  draw() {
    const [hx, hy] = calm.matches ? [0, 0] : this.head;
    const down = calm.matches ? 0 : Math.min(1, scrollY / this.high) * SINK;
    const lean = [hx * SWAY, hy * SWAY * 0.5];
    const eye = [lean[0], lean[1] - down, -FOCUS];
    const [botch, fetch] = this.actors;
    const many = this.stack.fill({
      eye,
      lean,
      time: this.time,
      dots: this.unit * this.dpr,
      wide: this.v.w,
      still: calm.matches,
      clear: 0,
      soot: () => 0,
      loose: [botch.it, fetch.it],
      water: 0,
      pond: 0,
      steady: 1,
      walker: { x: 0, z: 0, wind: 0 },
    });
    this.stack.wake([{ x: botch.it.x + 1, y: botch.it.y + 1 }], 0.016, 0, calm.matches);
    this.glass.draw(many, {
      ...this.mood.at(0),
      bath: this.bath,
      eye,
      lean,
      sharp: FOCUS,
      lens: [this.v.h / 2, FOCUS, canvas.width / canvas.height, canvas.height],
      iris: IRIS.map((v) => (v * HIGH) / this.v.h),
      clock: calm.matches ? 0 : this.time,
      ramp: this.mood.ramp,
      lamp: this.stack.burning([{ x: botch.it.x + 0.6, y: botch.it.y + 0.95, z: 0, far: 3 }], eye),
      lampInk: LAMP,
      water: 0,
      pond: 0,
    });
  }
}

try {
  const strip = new Strip();
  await strip.glass.start();
  strip.build();
  let seen = true;
  let last = 0;
  let pending = 0;
  function schedule() {
    if (!seen || document.hidden) {
      cancelAnimationFrame(pending);
      pending = last = 0;
    } else if (!pending) pending = requestAnimationFrame(loop);
  }
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    schedule();
  }).observe(canvas);
  document.addEventListener('visibilitychange', schedule);
  calm.addEventListener('change', schedule);
  addEventListener(
    'click',
    (e) => (strip.want = [(e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2]),
    { passive: true },
  );
  addEventListener('resize', () => {
    strip.build();
    schedule();
  });
  const loop = (now) => {
    pending = 0;
    const gap = Math.max(0, now - last);
    last = now;
    if (!seen || document.hidden) return;
    if (strip.pages.waits(gap)) return schedule();
    const dt = Math.min(0.05, gap / 1000);
    strip.step(dt);
    strip.draw();
    if (!calm.matches || !strip.pages.idle || strip.time < 1) schedule();
  };
  schedule();
  root.classList.add('lit');
} catch (e) {
  console.info('The strip could not start, so the page goes without it.', e);
  canvas.remove();
}
