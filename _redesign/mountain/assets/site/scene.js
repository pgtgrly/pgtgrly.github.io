/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The climb: one long valley of hanging cloth, from a thread of light in the dark up to the top, and round again.
import { FRAGMENT, LAMPS, TEXELS } from './cloth.js';
import { Climb, eyeAt, LENS, LINE, Stops } from './climb.js';
import { dawn, hour, round } from './day.js';
import { clamp, mix, noise, open, painting, picture, program, smooth } from './gl.js';
import { hands } from './hands.js';
import { name } from './letters.js';
import { Figures } from './figures.js';
import { Prints } from './prints.js';
import { ACROSS, heights, score } from './ridges.js';
import { music, plan } from './tune.js';
import { lampAt, valley } from './valley.js';
import { Sound } from './sound/sound.js';
import { bookmark, leaveScene, readingApp } from './reader.js';
import { whileVisible } from './visible.js';

const root = document.documentElement;
const $$ = (s) => [...document.querySelectorAll(s)];
const canvas = document.querySelector('canvas.world');
const query = new URLSearchParams(location.search);
const pinned = query.has('u');
const low = !pinned && root.hasAttribute('data-low-power');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches || query.has('still');
const WORDS = document.querySelector('h1').textContent.toUpperCase().trim().split(' ');
const BREATH = 24 / (music.bpm / 60); // seconds from one breath of the drone to the next, four bars of it
const OPENING = 5.4; // how far the dawn has to go, from the dark to first light
const DAWN = 3; // seconds that takes
const PUFF = 9; // seconds from one breath of air along the washing line to the next
const tall = () => innerWidth < (root.clientHeight || innerHeight) * 0.9;

/* ---- the graphics card, and the pictures the cloth is worked out from ---- */
const gl = open(canvas);
if (!gl) {
  root.classList.remove('js');
  root.classList.add('flat'); // the page without the scene: the same words, with the hills drawn flat
  await new Promise(() => {});
}
const card = gl.getExtension('WEBGL_debug_renderer_info');
const soft = /swiftshader|llvmpipe|software|basic render/i.test(
  gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '',
);
const linking = program(gl, FRAGMENT);
const lines = score();
picture(gl, 1, { data: lines.data, wide: ACROSS, tall: lines.rows, round: true });
{
  // soft noise and how steep it is along the cloth
  const n = 256;
  const a = noise(n, 6, 11, 3);
  const both = new Float32Array(n * n * 2);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const o = j * n + i;
      both[o * 2] = a[o];
      both[o * 2 + 1] = (a[j * n + ((i + 1) % n)] - a[j * n + ((i + n - 1) % n)]) * n * 0.5;
    }
  picture(gl, 2, { data: both, wide: n, tall: n, per: 2, round: true });
  // the same noise for whoever has to walk on it
  const texel = (i, j) => a[(((j % n) + n) % n) * n + (((i % n) + n) % n)];
  lines.swell = (u, v) => {
    const [x, y] = [u * n - 0.5, v * n - 0.5];
    const [i, j] = [Math.floor(x), Math.floor(y)];
    return mix(
      mix(texel(i, j), texel(i + 1, j), x - i),
      mix(texel(i, j + 1), texel(i + 1, j + 1), x - i),
      y - j,
    );
  };
  const four = [noise(n, 32, 5, 3), noise(n, 64, 6, 2), noise(n, 16, 7, 5), noise(n, 128, 8, 1)];
  const bytes = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) four.forEach((f, k) => (bytes[i * 4 + k] = f[i] * 255));
  picture(gl, 3, { data: bytes, wide: n, tall: n, per: 4, round: true });
}
const { p, at } = await linking.catch((error) => {
  root.classList.remove('js');
  root.classList.add('flat');
  reportError(error);
  return new Promise(() => {});
});
gl.useProgram(p);
['sheets', 'lines', 'swell', 'grain', 'name', 'play', 'prints'].forEach((n, i) => gl.uniform1i(at[n], i));

/* ---- the page and the valley ---- */
const parts = $$('.stop');
const page = new Stops(parts);
const climb = new Climb();
const figures = new Figures({ still });
const prints = new Prints(still);
figures.camp.choose();
const look = { figures: painting(gl, 5, figures.canvas), prints: painting(gl, 6, prints.canvas) };
let world = null;
let table = null,
  lettering;
let [W, H] = [0, 0];
let scale = soft && !pinned && !query.has('fine') ? (still ? 0.78 : 0.55) : 1;
let density = 1;

// where something among the words of a stop is, on a cloth that hangs `z` in front of the eye
function box(what, stop, z) {
  const el = typeof what === 'string' ? document.querySelector(what) : what;
  const b = el.getBoundingClientRect();
  const c = el.closest('.copy').getBoundingClientRect();
  const air = parseFloat(getComputedStyle(el).paddingTop) * (el.matches('.words') ? 1 : 0); // room kept free above the words
  const eye = eyeAt(stop);
  const { shift } = climb.at(stop);
  const x = (px) => eye[0] + (((px - W / 2) / H + shift[0]) / LENS) * z;
  const y = (py) => eye[1] + (((H / 2 - py) / H + shift[1]) / LENS) * z;
  return {
    left: x(b.left - c.left),
    right: x(b.right - c.left),
    top: y(b.top - c.top + air),
    bottom: y(b.bottom - c.top),
  };
}
function build() {
  const narrow = tall();
  // Keep the top ridge under the two rows of links, including on short phones.
  const fits = W / H / (narrow ? 390 / 844 : 1.6);
  const size = clamp(fits, 0.9, 1.2);
  const peak = clamp((0.335 - 107 / H) / 0.21, 0.5, 1);
  const rise = narrow ? [(1.92 * peak) / size, 1.35 / size] : [1.62, 1.62];
  const letters = name(WORDS, heights(WORDS, rise, 0.026));
  lettering = picture(gl, 4, { data: letters.data, wide: letters.wide, tall: letters.tall }, lettering);
  gl.uniform3f(at.strip, ...letters.size, letters.words);
  climb.layout(narrow, [0.3, 1.6]);
  const shop = figures.layout(narrow, prints.app, fits);
  if (shop && !narrow) shop[1] -= clamp((590 - H) / 320) * 0.079;
  world = valley({
    narrow,
    fits,
    score: lines,
    letters,
    box,
    talks: $$('.talks li'),
    stones: $$('.stones li'),
    shop,
  });
  climb.layout(narrow, [0.3, world.cloth.crest(world.near, 0.3)]);
  world.letters = letters.cuts.flatMap((c, n) => c.letters.map((l) => [n, l.from + 0.3, l.to + 0.3]));
  figures.settle(world);
  const { list } = world.cloth;
  table = picture(
    gl,
    0,
    {
      data: null,
      wide: TEXELS,
      tall: list.length,
      per: 4,
      soft: false,
      deep: true,
    },
    table,
  );
  // the first screen comes up one cloth after another, the one behind the words before the others
  list
    .filter((s) => s.home === 0 && !s.word)
    .sort((a, b) => Boolean(b.holds) - Boolean(a.holds) || Math.abs(a.z - 10.5) - Math.abs(b.z - 10.5))
    .forEach((s, i) => (s.turn = i));
}
function fit() {
  // first the right layout: a wide one on a phone would make the phone zoom out, and then every measure is wrong
  root.classList.toggle('narrow', tall());
  [W, H] = [innerWidth, root.clientHeight || innerHeight];
  if (!W || !H) return;
  // Measure the sheets together, before applying their extra travel.
  for (const part of parts) part.style.setProperty('--over', '0px');
  const extra = parts.map((part) => Math.max(0, part.querySelector('.copy').scrollHeight - H));
  parts.forEach((part, i) => part.style.setProperty('--over', extra[i] + 'px'));
  page.measure();
  density = Math.min(devicePixelRatio || 1, low ? 1.5 : 2, Math.sqrt((low ? 960000 : 3.4e6) / (W * H)));
  resolution();
}
function resolution() {
  const k = density;
  const size = [Math.round(W * k * scale), Math.round(H * k * scale)];
  if (canvas.width !== size[0] || canvas.height !== size[1]) {
    [canvas.width, canvas.height] = size;
    gl.viewport(0, 0, ...size);
  }
}

/* ---- what is going on ---- */
const now = {
  u: 0,
  along: 0,
  t: 3,
  opened: still || pinned ? OPENING : soft ? 4.1 : 0, // drawn without a graphics card, only the last of it
  spin: 0,
  view: null,
  day: null,
  note: null,
};
const gust = { x: 0, y: 0, age: 9, by: 0 };
// the switch for the music stands with the two links that every design has
const exits = document.querySelector('.exits');
if (exits) {
  const b = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Sound on' });
  b.dataset.tune = b.dataset.sound = '';
  b.setAttribute('aria-pressed', 'false');
  exits.append(b);
}
const sound = new Sound({ ...plan, button: '[data-sound]' });
const play = (what, more) => sound.play(what, more);
let mood = -1;

// how big the mountain ahead is at every stop: where, how high, how wide its foot
const PEAK = {
  wide: [
    [0.045, 0.35, 0.62],
    [0.2, 0.33, 0.62],
    [0.12, 0.38, 0.66],
    [0.3, 0.43, 0.72],
    [0.22, 0.48, 0.8],
    [0, 0.5, 0.9],
  ],
  narrow: [
    [0.02, 0.3, 0.62],
    [0.02, 0.34, 0.6],
    [-0.05, 0.33, 0.6],
    [0.04, 0.35, 0.6],
    [-0.04, 0.38, 0.62],
    [0, 0.4, 0.7],
  ],
};
// far cloth takes its colour from the hour
const AIR = [
  [1, 1, 1],
  [0.75, 0.9, 1.25],
  [1.05, 1.1, 1],
  [0.72, 1.15, 1.6],
  [0.86, 1.05, 1.5],
  [1, 1, 1],
];
function hills(u, eye) {
  const i = Math.min(4, Math.floor(u));
  const k = smooth(0, 1, u - i);
  const [a, b] = [
    world.narrow ? PEAK.narrow[i] : PEAK.wide[i],
    world.narrow ? PEAK.narrow[i + 1] : PEAK.wide[i + 1],
  ];
  world.ahead.forEach((s, n) => {
    s.z = s.start.z + eye[2];
    s.base = s.start.base + eye[1];
    s.off = s.start.off + eye[0] * 0.7;
    s.first ??= [...s.dye];
    s.dye = s.first.map((v, c) => (c < 3 ? Math.min(0.97, v * mix(AIR[i][c], AIR[i + 1][c], k)) : v));
    if (n === 2) s.peak = [0, 1, 2].map((j) => mix(a[j], b[j], k) * s.start.z + (j ? 0 : eye[0]));
    else s.peak = [s.start.peak[0] + eye[0], s.start.peak[1], s.start.peak[2]];
    s.seen = 1 - smooth(4.35, 4.8, u);
  });
}
// every sheet to its place: not up yet, up, making room for somebody passing, or let down for the night
function move(u, eye, dt) {
  const opened = now.opened;
  for (const s of world.cloth.list) {
    const n = s.home;
    const t = s.touch;
    t.by += (t.to - t.by) * (1 - Math.exp(-dt * (t.to > t.by ? 5 : 1.8)));
    if (n < 0) continue;
    s.down = 0;
    let up = 1;
    if (n === 0) {
      if (s.word) {
        s.more[1] = smooth(1, 3.5, opened);
        up = smooth(0.9, 1.4, opened);
        s.seen = up;
        up = 1;
      } else up = smooth(1.5 + s.turn * 0.12, 2.9 + s.turn * 0.12, opened);
    } else {
      const f = clamp((s.z - eyeAt(n)[2]) / 18);
      up = smooth(n - 0.8 + 0.34 * f, n - 0.36 + 0.3 * f, u);
      if (s.word)
        s.more[0] = -Math.cos(Math.PI * smooth(0.1 + s.word[0] * 0.9, 2 + s.word[0] * 0.9, now.spin));
    }
    if (!s.word || n) s.seen = smooth(0, 0.3, up);
    if (n === 5) s.seen *= 1 - smooth(5.3, 5.56, u);
    if (u > n + 1.05) s.seen = 0;
    if (s.seen <= 0) continue;
    s.down = (1 - up) * (n ? 2.4 : 0.1 * s.z) + (n === 5 ? smooth(5.15, 5.6, u) * 1.5 : 0);
    s.down += world.cloth.makeRoom(s, eye, smooth(0.05, 0.2, Math.abs(u - n)));
    if (s.swings) swing(s, dt);
  }
}
function swing(s, dt) {
  const w = s.swings;
  // Now and then a little air goes along the line, one cloth after another. In between the words hang still.
  const since = (now.t + (s.shape[1] - s.shape[0]) * 0.5) % PUFF;
  const puff = since < 1.2 ? Math.sin((Math.PI * since) / 1.2) : 0;
  const air = still || low || Math.abs(now.u - s.home) > 0.3 ? 0 : puff * 0.22;
  w.v += (air - w.by * 22 - w.v * 1.6) * dt;
  w.by += w.v * dt;
  if (!air && Math.abs(w.v) + Math.abs(w.by) < 0.0015) w.v = w.by = 0;
  if (s.more[1] === w.by) return;
  s.more[1] = w.by;
  s.el.style.transform = w.by ? `skewX(${(Math.atan(w.by) * 180) / Math.PI}deg)` : '';
}

/* ---- the picture ---- */
const lampRow = new Float32Array(LAMPS * 4);
function draw() {
  const { u, view, day, t } = now;
  const end = round(u);
  const shift = [view.shift[0], view.shift[1] + end.look * 1.1];
  gl.uniform2f(at.res, canvas.width, canvas.height);
  gl.uniform2f(at.shift, ...shift);
  gl.uniform3f(at.eye, ...view.eye);
  gl.uniform1f(at.lens, view.lens);
  gl.uniform1f(at.focus, view.focus);
  gl.uniform1f(at.aperture, view.aperture);
  gl.uniform2f(at.sun, ...day.sun);
  gl.uniform3f(at.sunlight, ...day.light);
  gl.uniform3f(at.zenith, ...day.air);
  gl.uniform3f(at.night, ...day.front);
  gl.uniform1f(at.high, day.high);
  gl.uniform3fv(at.dips, day.dips);
  gl.uniform1f(at.expose, day.expose);
  gl.uniform1f(at.now, t);
  gl.uniform2f(at.wind, (t / BREATH) * Math.PI * 2, 1);
  gl.uniform4f(at.ring, gust.x, gust.y, gust.age, gust.by);
  const dark = Math.min(1, now.opened / 1.5);
  const thread = Math.max(end.thread, u < 0.5 ? 1 - smooth(2.7, 4.6, now.opened) : 0);
  gl.uniform4f(at.turned, end.stars, end.river, end.over, thread);
  gl.uniform4f(at.thread, LINE, u > 1 ? 1.2 : dark * 1.2, 1, 0);
  gl.uniform4f(at.sung, ...(now.note ?? [-1, 0, 0, 0]));
  figures.colours(gl, at, view);
  gl.uniform4f(at.fold, ...prints.fold);
  const { data, count } = world.cloth.table(view.eye);
  table.fill(data);
  gl.uniform1i(at.first, 0);
  gl.uniform1i(at.count, count);
  const lamps = world.lamps
    .map((way, k) => {
      const [x, y, z] = lampAt(way, k, Math.min(u, 5), t);
      const rise = smooth(4.95 + k * 0.03, 5.5 + k * 0.02, u);
      const bright = (0.72 - k * 0.04) * (1 - rise) + 0.0;
      return [
        x,
        y + rise * rise * 9,
        z + rise * 4,
        bright * smooth(1.6 + k * 0.25, 2.8 + k * 0.25, now.opened),
      ];
    })
    .concat(figures.lights)
    .sort((a, b) => a[2] - b[2]);
  lampRow.fill(0);
  lamps.slice(0, LAMPS).forEach((l, i) => lampRow.set(l, i * 4));
  gl.uniform1i(at.lamps, Math.min(LAMPS, lamps.length));
  gl.uniform4fv(at.lamp, lampRow);
  if (figures.draw(view, H * density * scale)) look.figures.fill();
  if (prints.draw()) look.prints.fill();
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

/* ---- one moment ---- */
// When svh changes the browser can clamp scrollY to the shorter page
// before resize arrives. Anchor the view to the last sheet we painted.
let displayedY = 0;
let from = 0; // the step of the music that was last looked at
function tune(dt) {
  // whoever hears it or not, the flute goes on, and each of its notes lights the next letter of the name
  const long = 60 / music.bpm / 4;
  const step = Math.floor(now.t / long);
  if (step !== from) {
    from = step;
    const flute = music.parts.find((q) => q.who === 'flute');
    const place = now.u > 4 ? 5 : 1;
    const n = music.at(
      flute,
      music.starts[place] + (step % ((music.starts[place + 1] ?? music.long) - music.starts[place])),
    );
    if (n) {
      now.next = ((now.next ?? -1) + 1) % world.letters.length;
      now.note = [...world.letters[now.next], 1.2];
    }
  }
  if (now.note) now.note[3] *= Math.exp(-dt * 1.3);
}
function tick(dt, elapsed = dt) {
  now.t += dt;
  // whoever scrolls on has the rest of the dawn at once
  const pace = (OPENING / DAWN) * (now.u > 0.03 || scrollY > H * 0.03 ? 6 : 1);
  now.opened = Math.min(OPENING, now.opened + Math.min(elapsed, 0.35) * pace);
  if (!still && !pinned) ({ u: now.u, along: now.along } = page.at(scrollY));
  const { u } = now;
  now.view = climb.at(Math.min(u, 6));
  if (!still) {
    now.view.eye[0] += Math.sin(now.t * 0.21) * 0.014;
    now.view.eye[1] += Math.sin(now.t * 0.27) * 0.008;
  }
  displayedY = scrollY;
  const by = page.slide(u, displayedY) / H;
  // On short landscape screens let the studio words pass the hanging print.
  // Both the block and the camp stay in sight while choosing an app.
  now.view.shift[1] -= !world.narrow && Math.round(u) === 4 ? Math.min(by, 0.045) : by;
  now.day = dawn(hour(u), u < 0.5 ? smooth(1.7, 4.9, now.opened) : 1);
  now.spin = u > 4.55 && u < 5.6 ? (still ? 9 : now.spin + dt) : 0;
  gust.age += dt;
  gust.by *= Math.exp(-dt * 0.5);
  if (gust.age > 4) gust.by = 0;
  hills(u, now.view.eye);
  move(u, now.view.eye, dt);
  figures.tick(dt, now, world, play);
  prints.tick(dt);
  tune(dt);
  search(dt);
  const stop = Math.min(parts.length - 1, Math.round(u));
  if (stop !== mood) {
    mood = stop;
    sound.mood(Math.min(5, stop) % 6);
  }
  see(u);
}
// the words of a stop are there while the eye stands still
function see(u) {
  parts.forEach((el, i) => {
    const there = smooth(0.15, 0.05, Math.abs(Math.min(u, parts.length - 1) - i));
    el.classList.toggle('here', there > 0.2);
    el.style.setProperty('--see', there.toFixed(3));
  });
}
// a light goes along the houses, looks into some of them, and one stays lit
let looked = 99;
function search(dt) {
  const s = world.street;
  if (Math.abs(now.u - 1) > 0.4) looked = 0;
  else looked += dt;
  const k = still ? 9 : looked % 16;
  const [a, b] = [s.z * -0.02, s.found * s.shape[0] + 0.3];
  s.shape[2] = k < 4.2 ? mix(eyeAt(1)[0] + (world.narrow ? -1.8 : a), b + 2.2, smooth(0, 4.2, k)) : -99;
}

/* ---- running ---- */
const scene = new AbortController();
const { signal } = scene;
let before = 0,
  nextFrame = 0,
  slow = 0,
  fast = 0,
  ready = false;
function loop(when) {
  // A slow rasteriser gets a breath between pictures, never between scroll steps.
  if (soft && when < nextFrame && now.u === page.at(scrollY).u) return;
  const gap = Math.max(0, when - before);
  before = when;
  tick(clamp(gap / 1000, 0.001, soft ? 0.25 : 0.05), gap / 1000);
  draw();
  if (!ready) done();
  if (soft) {
    nextFrame = when + Math.max(45, (performance.now() - when) * 1.7);
    return;
  }
  if (gap > 1500) return;
  if (gap > 30) (slow++, (fast = 0));
  else if (++fast > 90) slow = Math.max(0, slow - 1);
  if (slow > 26 && scale > 0.42) {
    scale *= 0.82;
    slow = 0;
    resolution();
    draw(); // a new size empties the canvas
  }
}
let requested;
function refresh() {
  if (requested || signal.aborted || document.hidden) return;
  requested = requestAnimationFrame(() => {
    requested = 0;
    wake();
  });
}
function wake() {
  if (signal.aborted || document.hidden) return;
  nextFrame = 0;
  if (still) {
    if (!pinned) ({ u: now.u } = page.at(scrollY));
    if (!pinned) now.u = Math.min(6, Math.round(now.u));
    const steps = ready ? 3 : 18;
    for (let i = 0; i < steps; i++) tick(0.05);
    draw();
    if (!ready) done();
  }
}
function done() {
  ready = true;
  root.classList.remove('developing');
  root.classList.add('ready');
  if (pinned) document.title += ' ready';
}
const pose = (u, warm) => {
  scrollTo({ top: page.y(u), behavior: 'instant' });
  now.u = u;
  see(u);
  for (let i = 0; i < warm; i++) tick(0.034);
};

await document.fonts?.ready;
const restore = bookmark();
root.classList.toggle('narrow', tall());
root.classList.add('lit', 'developing');
for (const b of $$('[data-sound]')) b.hidden = false;
fit();
build();
function place(i, control, along = 0) {
  const stop = page.slides[i];
  const top = control ? page.showing(control) : stop ? stop[0] + stop[1] * along : page.end;
  scrollTo({ top, behavior: 'instant' });
}
restore((i, part, control) => place(i, control));
if (scrollY > H * 0.03) now.opened = OPENING;
hands({
  signal,
  now,
  world: () => world,
  view: () => now.view,
  gust,
  figures,
  play,
  sound,
  still,
  wake: still ? refresh : wake,
  show(y) {
    if (pinned) return;
    scrollTo({ top: y, behavior: 'instant' });
    // Expose the native line immediately, even with a slow renderer.
    // The next frame brings the backing cloth to the same position.
    displayedY = scrollY;
    const i = Math.round(page.at(displayedY).u);
    page.slide(i, displayedY);
    see(i);
    if (still) refresh();
    else wake();
  },
  page,
  size: () => [W, H],
});
prints.on((d) => {
  figures.camp.choose();
  figures.stain = 0;
  figures.stained = false;
  figures.puffs.length = 0;
  figures.drawn = -9;
  play('fold', { pitch: d > 0 ? 1 : 0.92 });
  if (still || pinned) {
    tick(0.016);
    draw();
  }
});
addEventListener(
  'resize',
  () => {
    if (!innerWidth || !innerHeight || gl.isContextLost()) return;
    if (innerWidth === W && (root.clientHeight || innerHeight) === H) return;
    const at = page.at(displayedY);
    const i = Math.round(at.u),
      stop = page.slides[i];
    const along = stop?.[1] ? clamp((displayedY - stop[0]) / stop[1]) : 0;
    const control = parts[i]?.querySelector('.apps') && readingApp(false, parts[i]);
    fit();
    build();
    if (!pinned) place(i, control, along);
    wake();
  },
  { signal },
);
addEventListener('load', () => page.measure(), { signal });
if (still) {
  document.addEventListener('visibilitychange', refresh, { signal });
  addEventListener('scroll', refresh, { passive: true, signal });
}
// On a lost context, the valley stays open as a continuous printed page.
canvas.addEventListener(
  'webglcontextlost',
  () => {
    const restorePaper = leaveScene();
    scene.abort();
    prints.release();
    cancelAnimationFrame(requested);
    root.classList.remove('lit', 'developing', 'ready', 'js', 'narrow');
    root.classList.add('flat');
    restorePaper();
  },
  { once: true },
);
if (pinned) {
  if (query.has('open')) now.opened = Number(query.get('open'));
  const warm = Number(query.get('warm') ?? 20);
  pose(Number(query.get('u')), warm);
  if (query.has('open')) now.opened = Number(query.get('open'));
  tick(0.001);
  draw();
  done();
} else if (still) wake();
else
  whileVisible(loop, {
    signal,
    resume(time) {
      before = time;
      nextFrame = 0;
    },
  });

window.world = {
  now,
  figures,
  prints,
  page,
  sound,
  cloth: () => world,
  run(n = 1) {
    for (let i = 0; i < n; i++) tick(0.034);
    draw();
  },
  bang: () => figures.light(play),
  state: () => ({
    u: now.u,
    scale,
    soft,
    size: [canvas.width, canvas.height],
    sheets: world.cloth.shown?.length,
  }),
};
window.photograph = async (u, warm = 30) => {
  pose(u, warm);
  draw();
  return world.cloth.shown.length;
};
