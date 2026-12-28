/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The film: one table, one street, seven scenes, and a beat that everybody keeps. The scroll bar turns the table. Drawings are
// made on twos, twelve a second, and on ones while the street goes by.
import { whileVisible } from './visible.js';
import { Stage, GLASS, DRAWN } from './film/stage.js';
import { all } from './film/stuff.js';
import { Dirt } from './film/dirt.js';
import { angle, STOPS } from './town/places.js';
import { Bits } from './cast/bits.js';
import { Sheet } from './cast/sheet.js';
import { Stars } from './cast/stars.js';
import { SCENES } from './acts/list.js';
import { page } from './page.js';
import { bookmark, readingApp } from './reader.js';
import { loaded, head } from './faces.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';

const Q = new URLSearchParams(location.search),
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches || Q.has('still'),
  FPS = 24,
  BEAT = 8, // pictures to a beat: 180 beats a minute
  TALL = [0.955, 0.985, 1.02, 1.005]; // how tall everything in town stands, over one beat
const mix = (a, b, t) => a + (b - a) * t,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v));
await loaded;
// where on the table every stop of this page is. A page without the studio's apps has no picture palace
const spots = page.names.map((n) => angle(STOPS.indexOf(n)));

const root = document.documentElement;
const stage = new Stage(document.querySelector('canvas.world'));
stage.pen.face = head;
const film = {
  stage,
  calm,
  phone: false,
  names: page.names,
  rows: page.rows,
  sound: new Sound(plan),
  bits: new Bits(),
  dirt: new Dirt(stage.lens.print.u),
  frame: 0,
  b: 0, // beats, a quarter at a time: a drawing is held for two pictures
  rate: 1, // the clock at the studio can make everybody hurry
  u: 0, // the stop we are at
  slid: 0, // how far the street has moved since the last picture
  shake: 0,
  hand: { x: 0, y: 0, seen: false, px: 0, py: 0 },
  edge: { l: -1, r: 1, t: -1, b: 1 }, // the window, in the units of the drawings
  acts: [],
  // how far the place of stop k is from the middle of the glass
  off: (k) => (spots[k] + turn) * GLASS * DRAWN,
  box(k) {
    const c = page.card(k);
    if (!c) return [0, 0, 0, 0];
    const s = shots[k],
      f = DRAWN / s.unit;
    return [
      (c[0] - stage.w / 2) * f + s.x * DRAWN,
      (c[1] - s.feet * stage.h) * f,
      (c[2] - stage.w / 2) * f + s.x * DRAWN,
      (c[3] - s.feet * stage.h) * f,
    ];
  },
  words: (k) => page.card(k), // his words at stop k: left, top, right, bottom in pixels
  top: (k) => page.words(k), // where the words of stop k begin, in pixels from the top of the window
  point(px, py) {
    Object.assign(this.hand, { px, py, seen: true, at: this.frame });
    this.aim();
  },
  aim() {
    const f = DRAWN / stage.unit;
    this.hand.x = (this.hand.px - stage.w / 2) * f + stage.x * DRAWN;
    this.hand.y = (this.hand.py - stage.feet * stage.h) * f;
  },
  press() {
    const { x, y } = this.hand,
      act = this.acts[Math.round(this.u)];
    if (Math.abs(this.u - act.k) < 0.2 && act.press?.(x, y)) return this.redraw();
    const who = this.stars.hit(x, y);
    if (who) {
      this.sound.play(who === 'fetch' ? 'bark' : 'hello', { pan: x / 900 });
      this.bits.shout(
        this.stars[who].x,
        this.stars[who].y - (who === 'fetch' ? 80 : 150) * this.stars[who].size,
        1,
        5,
        -2.4,
        -0.7,
      );
      this.stars[who].squirm = 8;
    }
    this.redraw();
  },
  // his words have a new size: the picture moves over
  fit() {
    aims = this.acts.map((a) => a.shot(innerWidth, innerHeight, this.phone));
    if (calm) shots = aims;
  },
  redraw() {
    if (calm && root.classList.contains('lit')) still();
  },
};
let turn = -spots[0],
  shots = [], // the lens at every stop
  aims = []; // and as it should be: a card can grow or shrink
const LENS = ['unit', 'feet', 'eye', 'away', 'x'];
film.acts = page.names.map((name, k) => new SCENES[name](film, k));
film.stars = new Stars(film);
const LIMBS = {
  name: ['card', '#cf4a30'],
  job: ['letter', '#2f8a82'],
  talks: ['bill', '#e2a948'],
  studio: ['sign', '#2f8a82'],
  apps: ['bill', '#cf4a30'],
  writing: ['news', '#e87a33'],
};
const cards = page.names.map(
  (name, k) => LIMBS[name] && new Sheet({ kind: LIMBS[name][0], paint: LIMBS[name][1], me: (k * 0.29) % 1 }),
);

/* ---- where the camera is, and where the words are ---- */
function look() {
  const k = Math.floor(film.u),
    t = film.u - k,
    e = t * t * (3 - 2 * t),
    a = shots[k],
    b = shots[k + 1] ?? a,
    s = {};
  for (const q of LENS) s[q] = mix(a[q], b[q], e);
  // between two stops the camera steps back a little
  film.acts[k + 1]?.come?.(s, t);
  stage.frame(s);
  const f = DRAWN / s.unit;
  film.edge = {
    l: s.x * DRAWN - (stage.w / 2) * f,
    r: s.x * DRAWN + (stage.w / 2) * f,
    t: -s.feet * stage.h * f,
    b: (1 - s.feet) * stage.h * f,
  };
  film.aim();
}
// how far the words of stop k have gone to the side, in pixels. The camera may step back; the words then still leave the window
const slide = (k) =>
  Math.abs(film.u - k) > 0.999
    ? 1e5
    : (film.off(k) / DRAWN - (stage.x - shots[k].x)) * Math.max(stage.unit, shots[k].unit);
function words() {
  page.names.forEach((_, k) => {
    if (cards[k])
      page.slide(k, calm ? (Math.round(film.u) === k ? 0 : 1e5) : slide(k), film.acts[k].seen ?? 1);
    else page.slide(k, 0, clamp(1 - Math.abs(film.u - k) * 5, 0, 1) * (film.acts[k].seen ?? 1));
  });
}
// one of the cards, where the words of its stop are now
function rect(k) {
  const c = page.card(k),
    x = slide(k);
  if (!c || Math.abs(x) > stage.w * 1.4) return null;
  const f = DRAWN / stage.unit,
    X = (v) => (v + x - stage.w / 2) * f + stage.x * DRAWN,
    Y = (v) => (v - stage.feet * stage.h) * f;
  return [X(c[0]), Y(c[1]), X(c[2]), Y(c[3])];
}

/* ---- one picture ---- */
function size() {
  const w = innerWidth,
    h = innerHeight;
  if (!w || !h) return false;
  film.phone = w / h < 0.8;
  root.classList.toggle('tall', film.phone);
  root.classList.toggle('low', !film.phone && (w < 1100 || h < 760));
  stage.resize(w, h, Math.min(devicePixelRatio || 1, film.phone ? 2 : 1.75) * quality);
  if (!root.classList.contains('js')) return true;
  page.measure();
  film.fit();
  shots = aims.map((s) => ({ ...s }));
  look();
  return true;
}
function tick(want) {
  film.frame++;
  if (film.hand.seen && film.frame - film.hand.at > FPS) film.hand.seen = false;
  if (film.frame % 2 === 0) film.b += 0.25 * film.rate;
  film.u += (want - film.u) * (calm ? 1 : 0.34);
  if (Math.abs(want - film.u) < 5e-4) film.u = want;
  const k = Math.floor(film.u),
    t = film.u - k,
    was = turn;
  turn = -mix(spots[k], spots[k + 1] ?? spots[k], t * t * (3 - 2 * t));
  film.slid = Math.abs(turn - was) > 1 ? 0 : (turn - was) * GLASS * DRAWN;
  all.turn.value = turn;
  shots.forEach((s, i) => LENS.forEach((q) => (s[q] += (aims[i][q] - s[q]) * 0.22)));
  look();
  film.shake *= 0.72;
  film.acts.forEach((a) => Math.abs(film.u - a.k) < 1.05 && a.step());
  film.stars.step();
  film.bits.step(film.slid);
  if (!calm) film.dirt.step(film.frame);
}
const draw = (pen) => {
  const { u, acts } = film,
    near = acts.filter((a) => Math.abs(u - a.k) < 0.999);
  pen.nib = clamp(stage.unit * (film.phone ? 0.0145 : 0.0142), 1.5, 5) * stage.dpr;
  for (const a of near) a.back(pen);
  cards.forEach((c, k) => {
    const r = c && film.acts[k].bare !== true && rect(k);
    if (!r) return;
    const one = (film.phone ? 175 : Math.min(236, stage.h * 0.4)) / stage.unit;
    c.calm = calm;
    c.eye =
      film.hand.seen && film.u === k
        ? [clamp((film.hand.x - r[2]) / 400, -1, 1), clamp((film.hand.y - r[1]) / 300, -1, 1)]
        : null;
    c.step(film.b, r, {
      rel: -film.slid ? film.slid : 0,
      bare: film.phone,
      size: 1.25 * one,
      wave: film.acts[k].cardWaves,
      floor: film.edge.b,
      perch: film.phone ? film.acts[k].perch : 0,
    });
    c.draw(pen, film.b);
  });
  film.stars.draw(pen);
  for (const a of near) a.front(pen);
  film.bits.draw(pen);
};
function picture() {
  const i = Math.floor((((film.b * 4) % 4) + 4) % 4),
    s = film.shake;
  all.beat.value.set(calm ? 1 : TALL[i], calm ? 1 : TALL[(i + 2) % 4], 0, 0);
  stage.clock.visible = !film.acts.some((a) => a.down);
  stage.rig.visible = film.u > page.names.length - 2 + 0.02;
  const j = calm ? 0 : 1;
  stage.lens.print.u.weave.value
    .set(
      j * (Math.sin(film.frame * 12.9) * 0.35 + s * Math.sin(film.frame * 2.4)),
      j * (Math.cos(film.frame * 7.7) * 0.5 + s * Math.cos(film.frame * 3.1)),
    )
    .multiplyScalar(stage.dpr);
  stage.lens.print.u.quiet.value = calm ? 0.6 : 1;
  words();
  stage.shoot(turn, draw, calm ? 3 : Math.floor(film.frame / 2));
}

/* ---- time ---- */
let quality = 1,
  last = 0,
  due = 0,
  slow = 0,
  fence = null,
  asked = 0;
const gl = stage.gl.getContext();
const ready = () => {
  if (!fence) return true;
  if (gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) return false;
  gl.deleteSync(fence);
  fence = null;
  return true;
};
// everybody keeps the beat of the band, when it plays
function beat(dt) {
  const { sound } = film;
  let more = dt * FPS;
  if (sound.on && sound.desk && sound.band?.step) {
    const steps = sound.step - (sound.next - sound.desk.ctx.currentTime) / sound.band.step,
      want = (steps / 2) * BEAT, // the tune is written in eighths
      off = ((((want - due - film.frame) % BEAT) + BEAT * 1.5) % BEAT) - BEAT / 2;
    more += clamp(off * 0.08, -0.5 * more, 0.5 * more);
  }
  return more;
}
function loop(now) {
  const dt = Math.max(0, Math.min(0.25, (now - last) / 1000));
  last = now;
  const want = page.follow(dt);
  due += beat(dt);
  if (due < 1 || !ready()) return;
  const took = performance.now() - asked,
    n = Math.min(6, Math.floor(due));
  due = Math.min(1, due - n);
  // too much for this machine: a coarser picture, not a slower film
  if (asked && n > 1) slow += took > 60 ? 1 : 0;
  else slow = Math.max(0, slow - 0.25);
  if (slow > 10 && quality > 0.45) {
    quality *= 0.8;
    slow = 0;
    size();
  }
  for (let i = 0; i < n; i++) tick(want);
  const moving = Math.abs(film.slid) > 0.2 || film.acts.some((a) => a.ones);
  if (!moving && Math.floor(film.frame / 2) === Math.floor((film.frame - n) / 2)) return;
  picture();
  film.sound.mood(Math.round(film.u) + (Math.abs(film.slid) > 1.5 ? 0.5 : 0));
  fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  asked = performance.now();
}
// for reduced motion and for tests: the stop as it is after so many pictures
function still(warm = 0) {
  const k = Math.round(page.where());
  film.acts[k].still?.();
  for (let i = 0; i < warm; i++) tick(k);
  picture();
}

// Keep the printed programme, links and app controls on screen until the
// projector is warm. The usher finds the same bill on the moving street.
size();
await stage.warm();
const restore = bookmark('[data-shot]');
root.classList.add('js');
size();
if (!Q.has('u')) restore((k, _row, control) => page.jump(k, control));
page.start(film, (k) => film.acts[k]);
window.world = {
  film,
  stage,
  page,
  run(n = 1) {
    for (let i = 0; i < n; i++) tick(page.where());
    picture();
  },
  get tris() {
    return stage.tris;
  },
};
// for tests: the page at stop u, some pictures later
window.photograph = async (u, warm = 40) => {
  page.jump(u);
  film.u = u;
  tick(u);
  if (calm) return still(warm);
  for (let i = 0; i < warm; i++) tick(u);
  picture();
};
addEventListener('resize', () => {
  const at = page.where(),
    turn = stage.w !== innerWidth;
  if (!size()) return;
  if (turn && !Q.has('u')) page.jump(at, readingApp(false) ?? document.activeElement);
  if (calm || Q.has('u')) {
    film.u = calm ? Math.round(at) : at;
    tick(film.u);
    picture();
  }
});
if (Q.has('u')) await window.photograph(+Q.get('u'), +(Q.get('warm') ?? 40));
else if (calm) {
  let k = -1;
  const see = () => {
    const now = Math.round(page.where());
    if (now === k) return;
    k = now;
    film.u = k;
    still(40);
  };
  addEventListener('scroll', see, { passive: true });
  see();
} else {
  film.u = page.where();
  tick(film.u);
  picture();
  whileVisible(loop, {
    resume(time) {
      last = time;
      asked = 0;
    },
  });
}
document.documentElement.classList.add('lit');
document.title += ' ready';
