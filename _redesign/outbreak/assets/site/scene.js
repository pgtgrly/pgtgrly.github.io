/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The whole of it: it keeps the time, follows the scroll, moves the camera and gives every part its turn.
import { whileVisible } from './visible.js';
import * as T from './kit/three.min.js';
import { Look } from './kit/look.js';
import { clamp, mix } from './kit/shape.js';
import { loaded } from './faces.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';
import { Screen } from './screen.js';
import { Tube } from './tube.js';
import { caseOf } from './machine.js';
import { Room } from './room.js';
import { Panels } from './panels.js';
import { Hand } from './hand.js';
import { Loose } from './loose.js';
import { places, stand } from './stand.js';
import { layOut } from './desktops.js';
import { NameStop } from './name.js';
import { FindStop } from './find.js';
import { TalksStop } from './talks.js';
import { FilesStop } from './files.js';
import { StudioStop } from './studio.js';
import { EndStop } from './end.js';
import { Cleaner } from './clean.js';
import { Sheet, icons } from './sheet.js';
import { Actor } from './crew.js';
import { bookmark } from './reader.js';
import { apps } from './apps.js';

const DOTS = { wide: [1024, 768], tall: [360, 620] }; // the pretend screen: its size on a wide page, and the least and most width on a tall one
const GLASS = 2.4; // how high the glass is, in the room
const TURN = [0.26, 0.74]; // which part of the way from one stop to the next is spent changing over
const FRONT = 0.6; // how much of the changing over it takes until the old desktop is gone
const EXITS = [230, 52]; // the corner at the top right that the two links take, width and height
const REACH = { touch: 24, pen: 14 }; // how far from the middle of a window a finger still finds it, in dots

const root = document.documentElement;
const $ = (s) => document.querySelector(s);
const query = new URLSearchParams(location.search);
const pinned = query.has('u') ? Number(query.get('u')) : null;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const still = () => reduce.matches || query.has('still');

const canvas = $('.tube');
const view = $('.view');
const run = $('.run');
const sheet = $('.hello .paper');
const end = $('.end');
const work = $('#work');
const count = document.querySelectorAll('.stop').length;
const spot = new T.Vector3();
// what the little windows say. Lines with the name of a company were left out in index.html: no window may look as if it came from a real firm
const sayings = JSON.parse($('#sayings').textContent);
const titles = [...document.querySelectorAll('[data-talk]')].map((a) => a.textContent.trim());
// what the machine looks for: the long words of its own sentences, which name no firm
const terms = [
  ...new Set(
    sayings
      .slice(2)
      .join(' ')
      .split(/[^\p{L}]+/u)
      .filter((w) => w.length > 5),
  ),
];

const band = new Sound(plan);

await loaded;

const distance = () => (run.offsetHeight - view.clientHeight) / (count - 1);
const restore = bookmark();
root.classList.add('js');
let selected;
restore((i, _, control) => {
  scrollTo({ top: Math.round(i * distance()), behavior: 'instant' });
  selected = control;
});

class World {
  constructor() {
    this.look = new Look(canvas, { still: pinned !== null || still() });
    const gl = this.look.r.getContext();
    const who = gl.getExtension('WEBGL_debug_renderer_info');
    this.soft =
      /swiftshader|llvmpipe|software/i.test(who ? gl.getParameter(who.UNMASKED_RENDERER_WEBGL) : '') &&
      pinned === null;
    if (this.soft) this.look.samples = 0;
    this.scale = this.soft ? 0.5 : 1;
    this.camera = new T.PerspectiveCamera(26, 1, 0.05, 80);
    this.rest = this.camera.clone(); // stands where the words of the page were measured
    this.time = 0;
    this.pin = pinned;
    this.u = pinned ?? this.wanted();
    this.zone = Math.min(count - 2, Math.floor(this.u));
    this.tidy = false;
    // a noise at a place on the screen, in dots
    this.sound = (name, x = 0, gain = 1, pitch = 1) =>
      pinned === null &&
      band.play(name, { gain, pitch, pan: clamp((x / this.screen.w) * 1.4 - 0.7, -0.8, 0.8) });
    this.hand = new Hand(view, (x, y) => this.dots(x, y));
    this.hand.tap = (x, y, e) => this.tap(x, y, e);
    this.size();
    this.start();
  }

  /* ---- sizes ---- */
  size() {
    const wide = view.clientWidth;
    const high = view.clientHeight;
    if (!wide || !high) return false;
    const tall = wide < high * 0.8;
    const fresh = tall !== this.tall || (tall && Math.abs(wide / high / this.shape - 1) > 0.2);
    Object.assign(this, { wide, high });
    root.classList.toggle('tall', tall);
    if (fresh) this.build(tall);
    const chin = (this.chin = $('.chin').offsetHeight);
    this.places = places({ wide, high, tall, chin, tube: this.tube, face: this.room.face });
    if (!tall) this.clear(this.places.far);
    stand(this.rest, {}, this.places.near, this.places.near, 0, { wide, high });
    // where words may stand: inside the glass, above the keys
    const near = this.places.near.scale;
    const gw = this.tube.w * near;
    const gh = this.tube.h * near;
    const edge = tall ? 14 : 34;
    const left = Math.max(edge, (wide - gw) / 2 + edge);
    const top = Math.max(tall ? 14 : 22, (high - gh) / 2 + edge);
    const bottom = Math.max(chin + 12, (high - gh) / 2 + edge);
    for (const [name, v] of Object.entries({ left, right: left, top, bottom, chin }))
      view.style.setProperty(`--${name}`, `${Math.round(v)}px`);
    this.look.size(wide, high, Math.min(devicePixelRatio || 1, 2) * this.scale);
    sheet.style.cssText = '';
    this.panels.measure(tall);
    this.wasNear = null;
    this.aim();
    return true;
  }
  // the machine moves down a little if it would stand under the two links in the corner
  clear(far) {
    const { wide, high } = this;
    stand(this.camera, {}, far, far, 0, { wide, high });
    const c = caseOf(this.tube);
    const [right, top] = this.page(c.w / 2, this.room.face.y - c.low + c.h / 2, 0);
    if (right > wide - EXITS[0]) far.shift[1] += Math.max(0, EXITS[1] - top);
  }
  // everything that depends on the shape of the glass
  build(tall) {
    this.tall = tall;
    this.shape = this.wide / this.high;
    // Rotating the phone replaces the glass and the casts. Everything
    // attached to that screen can leave with it, including DOM listeners.
    this.events?.abort();
    this.events = new AbortController();
    if (this.screen) {
      this.stops[4].release();
      this.room.dispose();
      this.screen.dispose();
    }
    const [w, h] = tall ? [clamp(Math.round(this.wide), ...DOTS.tall), 0] : DOTS.wide;
    this.screen = new Screen(this.look.r, w, h || Math.round((w * this.high) / this.wide));
    this.screen.say(sayings);
    this.tube = new Tube(this.screen, { w: (GLASS * this.screen.w) / this.screen.h, h: GLASS });
    this.room = new Room(this.look, this.tube);
    this.loose = new Loose(this.screen, (...a) => this.sound(...a));
    this.panels = new Panels(
      view,
      this.screen,
      (x, y) => this.tube.toDots(this.rest, x, y, this.wide, this.high),
      (x, y) => this.tube.toPage(this.camera, x, y, this.wide, this.high),
    );
    this.sheet = new Sheet(this.screen);
    icons(this.sheet);
    this.dog = new Actor(this.screen, 'dog');
    this.bot = new Actor(this.screen, 'bot');
    const shared = {
      signal: this.events.signal,
      screen: this.screen,
      loose: this.loose,
      sheet: this.sheet,
      dog: this.dog,
      bot: this.bot,
      panels: this.panels,
      tall,
      sound: (...a) => this.sound(...a),
      floor: () => this.floor(),
    };
    const name = sayings[0].toUpperCase().split(' ');
    const lines =
      tall && name[0].length > 5 ? [name[0].slice(0, 3), name[0].slice(3), ...name.slice(1)] : name;
    this.stops = [
      new NameStop({
        ...shared,
        lines,
        above: 46 / this.high,
        below: ($('.chin').offsetHeight + sheet.offsetHeight + 26) / this.high,
        redo: () => this.redo(),
      }),
      new FindStop({ ...shared, words: terms }),
      new TalksStop({ ...shared, titles }),
      new FilesStop(shared),
      new StudioStop(shared),
      new EndStop({ ...shared, held: () => this.room.jar.caught > 0.5 }),
    ];
    this.cleaner = new Cleaner(shared);
    this.laid = null;
    this.front = null;
    this.busy = null;
  }
  // the lowest dots that the keys don't hide, at some share of the page's width: the glass is round
  floor(across = 0.5) {
    return this.tube.toDots(this.rest, this.wide * across, this.high - this.chin, this.wide, this.high)[1];
  }
  dots(x, y) {
    const box = view.getBoundingClientRect();
    return this.tube.toDots(this.camera, x - box.left, y - box.top, this.wide, this.high);
  }

  /* ---- where we are ---- */
  wanted() {
    return clamp(scrollY / Math.max(1, distance()), 0, count - 1);
  }
  go(i, instant) {
    scrollTo({ top: Math.round(i * distance()), behavior: instant ? 'instant' : 'smooth' });
  }
  get at() {
    return Math.round(this.u);
  }
  aim() {
    const { far, near, jar } = this.places;
    const { u } = this;
    const last = count - 1;
    const sway =
      still() || this.tall
        ? [0, 0]
        : [this.hand.gaze[0] * 0.12 * clamp(1 - u * 4), -this.hand.gaze[1] * 0.06 * clamp(1 - u * 4)];
    const spec = { wide: this.wide, high: this.high, sway };
    const come = this.tall ? 1 : clamp((u - 0.08) / 0.62);
    const go = clamp((u - last + 1 - 0.3) / 0.6);
    if (go) stand(this.camera, this.look.lens, near, jar, go, spec);
    else stand(this.camera, this.look.lens, far, near, come, spec);
    this.near = come === 1 && go === 0;
    this.room.jar.near(go);
    this.tube.follow(this.camera, this.time);
    // no word may stand outside the glass
    let clip = '';
    if (!this.near) {
      const [l, t] = this.tube.toPage(this.camera, 0, 0, this.wide, this.high);
      const [r, b] = this.tube.toPage(this.camera, this.screen.w, this.screen.h, this.wide, this.high);
      clip = `inset(${t.toFixed(1)}px ${(this.wide - r).toFixed(1)}px ${(this.high - b).toFixed(1)}px ${l.toFixed(1)}px)`;
    }
    if (clip !== this.clip) work.style.clipPath = this.clip = clip;
  }

  /* ---- the desktop gives way to the next one along a front that climbs the glass ---- */
  lay(i) {
    if (this.laid === i) return;
    layOut(this.screen, i, this.tidy);
    this.laid = i;
  }
  frontAt(u) {
    const c = clamp((u - this.zone - TURN[0]) / (TURN[1] - TURN[0]));
    return mix(this.screen.h + 40, -40, clamp(c / FRONT));
  }
  climb() {
    const zone = Math.min(count - 2, Math.floor(this.u));
    const to = (y) => {
      if (y === this.front) return;
      this.lay(y < this.front ? this.zone + 1 : this.zone);
      this.screen.healRows(this.front, y);
      this.loose.shake(Math.min(y, this.front));
      this.front = y;
    };
    while (this.zone < zone) {
      to(-40);
      this.zone++;
      this.front = this.screen.h + 40;
    }
    while (this.zone > zone) {
      to(this.screen.h + 40);
      this.zone--;
      this.front = -40;
    }
    to(this.frontAt(this.u));
  }
  // the desktop as it should be here, at once
  settle() {
    this.aim();
    this.zone = Math.min(count - 2, Math.floor(this.u));
    this.front = this.frontAt(this.u);
    this.lay(this.at);
    this.screen.heal();
    this.loose.clear();
    this.stops.forEach((s) => s.leave());
    this.panels.tick(this.u, 0, { still: still(), tidy: true, near: this.near });
    this.finished();
    this.shown = this.at;
  }
  // this stop with everything already done. On a clean screen the two who cleaned it stay and look at it
  finished() {
    const { bot, dog, tall, at, screen } = this;
    this.vacate();
    this.stops[at].settle(this);
    if (!this.tidy || at < 1 || at > 3) return;
    bot.scale = tall ? 0.8 : 1.1;
    dog.scale = tall ? 0.8 : 1;
    bot
      .put(screen.w * 0.82, this.floor(0.82), -1)
      .then({ wait: 1, pose: { holds: 'mop', arm: 0.4, happy: 1 } });
    dog.put(screen.w * (tall ? 0.5 : 0.68), this.floor(0.6), 1).then({ wait: 1, pose: { sit: 1, happy: 1 } });
  }
  vacate() {
    for (const one of [this.bot, this.dog]) {
      one.hide();
      one.scale = 1;
    }
  }
  // the visitor has walked from one stop to the next
  arrive() {
    this.stops[this.shown].leave();
    this.vacate();
    this.loose.clear();
    if (this.cleaner.on) this.cleaner.stop();
    this.shown = this.at;
    band.mood(this.at);
    const stop = this.stops[this.at];
    if (this.tidy) {
      this.lay(this.at);
      this.finished();
    } else if (this.at) stop.enter();
    else this.redo(0.4);
  }

  /* ---- the two keys ---- */
  clean() {
    if (this.cleaner.on) return;
    const go = !this.tidy;
    this.tidy = go;
    cleaning.textContent = go ? 'Let it loose' : 'Clean it up';
    cleaning.setAttribute('aria-pressed', String(go));
    root.classList.toggle('tidy', go);
    this.panels.measure(this.tall);
    this.laid = null;
    if (go) this.sound('hello', this.screen.w);
    this.stops[this.at].leave();
    this.vacate();
    if (still() || !go) {
      this.settle();
      if (!go && !still()) this.arrive();
      return;
    }
    this.lay(this.at);
    this.cleaner.start(() => {
      this.finished();
      this.room.jar.catch();
    });
  }
  // The last page stays open while the bug jumps on or off the desk.
  letOut() {
    const jar = this.room.jar;
    if (jar.leap && !jar.leap.back) return;
    if (this.tidy) this.clean();
    this.sound('pop', this.screen.w * 0.2);
    this.freed = !this.freed;
    if (still()) jar.set(+!this.freed);
    else if (this.freed) {
      if (jar.leap || !jar.caught) jar.set(1);
      jar.release();
    } else jar.catch();
  }

  // the first stop again, from a clean sheet
  redo(seconds = 1.1) {
    this.busy = { t: 0, for: seconds, done: () => this.at === 0 && this.stops[0].begin() };
    this.stops[0].leave();
    this.loose.clear();
  }

  /* ---- the hand ---- */
  tap(x, y, e) {
    if (e.target.closest('.win, .paper, .label, .sign')) return;
    if (this.stops[this.at].tap?.(x, y)) return;
    const it = this.loose.hit(x, y, REACH[e.pointerType]);
    if (it && (it.bred || this.loose.onButton(it, x, y))) this.loose.close(it, x, y);
  }

  // it is caught when you get to the end, or when somebody has cleaned up, and gets away behind your back
  jar() {
    const { jar } = this.room;
    const there = this.u > count - 1.35;
    if (!there) this.freed = false;
    const want = this.tidy || (there && !this.freed);
    const button = $('[data-out]');
    const label = this.freed ? 'Catch it again' : 'Let it out again';
    if (button && button.textContent !== label) button.textContent = label;
    if (still() || (!there && !this.tidy))
      return jar.leap || jar.caught === Number(want) || jar.set(Number(want));
    if (want && !this.cleaner.on) jar.catch(() => this.sound('lid', this.screen.w * 0.2));
  }
  // the sheet on the wall goes out of the picture as we come near, and the words in the jar come when we are there
  ends() {
    if (!this.tall) {
      const gone = clamp(this.u * 4.5);
      sheet.style.transform = gone ? `translate(${-gone * 120}%,0) rotate(${-gone * 5}deg)` : '';
      sheet.classList.toggle('gone', gone === 1);
    }
    root.classList.toggle('past-start', this.u > 0.28);
    const last = count - 1;
    const near = still() ? Number(this.at === last) : clamp((this.u - last + 0.13) / 0.1);
    const { jar } = this.room;
    const held = near;
    if (near + held === this.wasNear) return;
    this.wasNear = near + held;
    end.style.setProperty('--near', near.toFixed(3));
    end.style.setProperty('--held', held.toFixed(3));
    end.toggleAttribute('data-here', near > 0);
    if (!near) return;
    for (const [el, at] of jar.papers()) {
      const p = at.map(([x, y, z]) => this.page(x, y, z));
      Object.assign(el.style, {
        left: `${p[0][0]}px`,
        top: `${p[0][1]}px`,
        width: `${p[1][0] - p[0][0]}px`,
        height: `${p[1][1] - p[0][1]}px`,
      });
    }
  }
  page(x, y, z) {
    const p = spot.set(x, y, z).project(this.camera);
    return [(p.x * 0.5 + 0.5) * this.wide, (0.5 - p.y * 0.5) * this.high];
  }

  /* ---- time ---- */
  start() {
    this.settle();
    if (this.at === 0 && !still() && pinned === null) {
      this.screen.heal();
      this.stops[0].begin();
    }
  }
  step(dt) {
    this.time += dt;
    this.look.time = this.time;
    const want = this.pin ?? this.wanted();
    this.u =
      still() || this.pin !== null
        ? want
        : Math.abs(want - this.u) < 0.0004
          ? want
          : mix(this.u, want, 1 - Math.exp(-dt * 9));
    this.aim();
    this.hand.tick(dt);
    const state = { hand: this.hand, still: still(), tidy: this.tidy, near: this.near, time: this.time };
    // on the way back to the name nothing may be left lying on it
    this.panels.tick(this.u, dt, { ...state, tidy: this.tidy || (this.at === 0 && want < this.u) });
    if (still()) {
      if (this.at !== this.shown) this.settle();
    } else this.climb();
    if (this.busy) {
      const was = this.busy.t;
      this.busy.t = Math.min(1, was + dt / this.busy.for);
      this.screen.healRows(mix(-40, this.screen.h + 40, was), mix(-40, this.screen.h + 40, this.busy.t));
      if (this.busy.t === 1) {
        const { done } = this.busy;
        this.busy = null;
        done();
      }
    }
    if (this.at !== this.shown) this.arrive();
    this.stops[this.at].tick(dt, state);
    this.cleaner.tick(dt);
    this.dog.tick(dt);
    this.bot.tick(dt);
    this.loose.tick(dt, this.hand, [4, 4, this.screen.w - 4, this.screen.h - 4]);
    this.ends();
    this.room.tick(still() ? 0 : this.time);
    this.jar();
    this.room.jar.tick(this.time, dt, this.hand.gaze);
  }
  draw() {
    const { screen } = this;
    const sway = still() ? 0.3 : 0.3 + 0.26 * Math.sin(this.time * 0.31);
    const [x, y] =
      this.hand.over && !this.tall ? [this.hand.x, this.hand.y] : [screen.w * sway, screen.h * 0.12];
    const k = still() || pinned !== null ? 1 : 0.06;
    const l = screen.lamp.value;
    l.set(mix(l.x, x, k), mix(l.y, y, k), 300);
    screen.begin();
    this.stops[this.at].draw?.();
    this.loose.draw();
    this.stops[this.at].over?.();
    this.dog.draw(this.time);
    this.bot.draw(this.time);
    this.panels.draw(); // last, so that nobody walks through the words
    screen.show();
    this.look.render(this.room.scene, this.camera);
  }
  frame(dt) {
    this.step(dt);
    this.draw();
  }
}

const world = new World();
function showApp(control) {
  const games = control?.closest('.games');
  if (!games || games.scrollHeight <= games.clientHeight) return;
  const bottom = control.getBoundingClientRect().bottom - games.getBoundingClientRect().bottom;
  if (bottom > -6) games.scrollTop += bottom + 6;
}
showApp(selected);
apps.onFrame(({ app, d }) => (world.at === 4 ? world.stops[4].change(app, d, still() || world.tidy) : null));

if (world.look.r.getContext().getExtension('KHR_parallel_shader_compile'))
  await world.look.warm(world.room.scene, world.camera);
world.run = (n) => {
  for (let i = 0; i < n; i++) world.step(0.05);
  world.draw();
};
window.world = world;
window.photograph = (u, warm = 40) => {
  world.u = world.pin = u;
  world.settle();
  world.room.jar.set(Number(u > count - 1.35 || world.tidy));
  world.run(warm);
  return `${world.look.tris},${world.look.calls}`;
};

const cleaning = $('[data-clean]');
cleaning.addEventListener('click', () => world.clean());
$('[data-out]')?.addEventListener('click', () => world.letOut());
$('[data-bomb]')?.addEventListener('click', () => world.stops[4].light());
// a key press that lands on something further down brings its stop along
view.addEventListener('focusin', (e) => {
  view.scrollTop = 0;
  const stop = e.target.closest('.stop');
  const i = [...document.querySelectorAll('.stop')].indexOf(stop);
  if (i >= 0 && Math.abs(world.wanted() - i) > 0.25 && e.target.matches(':focus-visible')) world.go(i, true);
});

let last = 0;
let slow = 0;
function loop(now) {
  const gap = Math.max(0, now - last);
  last = now;
  if (gap > 0 && gap < 1500 && pinned === null && !window.loading?.walking) {
    slow = mix(slow, gap > 27 ? 1 : 0, 0.04);
    if (slow > 0.8 && world.scale > 0.5) {
      world.scale *= 0.8;
      slow = 0;
      world.size();
    }
  }
  world.frame(Math.min(0.05, gap / 1000 || 0.016));
}
if (pinned !== null) {
  window.photograph(pinned, Number(query.get('warm') ?? 2));
  document.title += ' ready';
} else {
  world.draw();
  root.classList.add('lit');
  requestAnimationFrame((t) => {
    last = t;
    whileVisible(loop, {
      resume(time) {
        last = time;
      },
    });
    document.title += ' ready';
  });
}
root.classList.add('lit');
addEventListener('resize', () => {
  // The six desktops use the height of the tube as their scroll ruler.
  // Keep the desktop in view when the ruler changes on a quarter turn.
  const turn = pinned === null && view.clientWidth && view.clientWidth !== world.wide;
  const control = turn && world.at === 4 ? apps.visibleArrow : null;
  if (world.size()) {
    if (turn) world.go(world.u, true);
    if (world.laid === null) world.settle();
    if (control) showApp(control);
    world.draw();
  }
});
