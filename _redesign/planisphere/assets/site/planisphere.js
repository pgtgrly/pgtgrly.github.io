/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Lie on your back on a hill and look up. Every star is a real one, where it really is.
// This file starts the picture and keeps it going: moment.js says what the sky is just now, and every part of the picture has a file of its own.
import { bookmark, afterTurn } from './reader.js';
import { whenVisible, whileVisible } from './visible.js';
import { clamp, smooth } from './kit/shape.js';
import { rad, unit } from './sky.js';
import { mul, turned, flip, unitv, local, turnBy, EPS } from './turns.js';
import { gl, quad, open, slow, make, use, buf, finish } from './gl.js';
import { HEAD, QUAD, FLARE } from './light.js';
import {
  root,
  canvas,
  band,
  still,
  pinned,
  phone,
  stops,
  pic,
  fovAt,
  measure,
  scope,
  signal,
  spare,
} from './stage.js';
import { S, front } from './views.js';
import { live, advance, calm } from './moment.js';
import { settle, seats } from './frame.js';
import { earth } from './earth.js';
import * as stars from './stars.js';
import * as lines from './lines.js';
import * as figs from './figs.js';
import * as written from './written.js';
import * as crossing from './crossing.js';
import * as seek from './seek.js';
import * as ground from './ground.js';
import * as hands from './hands.js';
import { tell } from './tell.js';
import { apps } from './apps.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';
import { Crew } from './crew.js';

const { sign } = written,
  SLOW = 1 / 38, // seconds: pictures that take longer than this make the picture coarser
  SMALLEST = 0.4, // how coarse it may become
  LONGEST = 0.05, // no step in time is longer than this
  TELLS = 0.12; // seconds between two looks at the clock

let soil, flare, sunLines;
let crew = null;
const sound = new Sound(plan);

/* ---------- time ---------- */
function step(dt) {
  const m = advance(dt);
  written.step(m, dt);
  ground.step(dt);
  const seeing = Math.max(m.veil, 1 - smooth(-0.24, -0.08, m.sun[2]));
  if (!band) {
    figs.choose(m, dt, m.near, sign.mixed);
    seek.step(m, dt, soil.places.hill);
    crew?.step(dt, m);
    while (crew?.news.length) sound.play(crew.news.shift());
    if (sound.at !== m.near.i) sound.mood(m.near.i);
  }
  figs.step(m, dt, seeing, sign.mixed);
  lines.strength(lines.GR.sun, m.veil * smooth(-0.05, 0.1, m.sun[2]) * 0.95, 1, lines.GOLD);
  lines.strength(lines.GR.pole, m.year ? 0.55 : 0, 1, lines.GOLD);
  lines.strength(lines.GR.mine, 0.95, 1, lines.BLUE);
  crossing.step(dt, !still && !pinned && !band);
}

/* ---------- one picture ---------- */
function draw() {
  const { W, H } = pic;
  if (!W) return;
  const m = live.last,
    { t } = live,
    K = fovAt(m.fov),
    L = local(m.lst, m.lat),
    kind = m.land[m.swap < 0.5 ? 0 : 1],
    here = soil.places[kind],
    night = Math.max(m.veil, 1 - smooth(-0.3, -0.06, m.sun[2])),
    px = pic.dpr * (phone ? 0.8 : clamp(canvas.clientHeight / 820, 0.8, 1.5)),
    studio = sign.shape === 'studio' && sign.bomb,
    spark = sign.spark && studio ? unitv(turned(m.cam, turned(m.hand, sign.spark))) : [0, 0, -1],
    all = {
      uRes: [W, H],
      uT: t % 1000,
      uK: K,
      uCalm: calm(m),
      uNight: night * (1 - 0.15 * m.lit * smooth(-0.05, 0.3, m.moon[2])),
      uDim: 1,
      uCam: m.cam,
      uP: m.P,
      uLst: m.lst * rad,
      uLat: m.lat * rad,
      uPx: px,
      uHand: m.hand,
    };
  gl.viewport(0, 0, W, H);
  gl.disable(gl.BLEND);
  stars.drawSky({
    ...all,
    uSun: m.sun,
    uMoon: m.moon,
    uMoonL: unitv(m.moon.map((v, j) => m.sun[j] * 40 - v)), // the Moon is lit from where the Sun really is
    uLit: m.lit,
    uMoonOn: m.fade * (m.long ? clamp(1.5 - Math.abs(m.long) / 9) : 1),
    uPole: turned(L, turned(m.P, unit(270, 90 - EPS))),
    uVeil: m.veil,
    uCity: ground.glowOf(m),
    uToPlace: turnBy(front(kind)),
    uWater: here?.water != null && here.water > -100 ? here.water : -40,
    uRough: here?.calm ?? 1,
    uToEq: mul(flip(m.P), flip(L)),
    uFlash: ground.flashOf(),
    uNova: spark,
  });
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.SRC_ALPHA);
  figs.drawPlates(m, mul(m.cam, mul(L, m.P)), all);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  written.draw(m, all);
  gl.blendFunc(gl.ONE, gl.ONE);
  stars.setPlanets(m.src.all.slice(2));
  if (night > 0.004 || sign.mixed > 0.01) {
    const wet = night > 0.004 && (m.swap || !here || here.water != null);
    stars.drawStars(
      {
        ...all,
        uTrail: m.long * rad,
        uMix: sign.mixed * written.burst(),
        uTwo: written.between(),
        uBlast: studio ? sign.blast : 0,
        uNova: spark,
        uDense: sign.dense || 2.5,
        uBeam: seek.beam ? [...turned(m.cam, seek.beam.to), seek.beam.on * 1.6] : [0, 0, 1, 0],
      },
      m.fade > 0.5 && !m.long,
      wet ? MIRRORED : 0,
    );
  }
  drawLines(m, all, K, px);
  if (studio && sign.mixed > 0.6) {
    gl.bindVertexArray(quad);
    const flicker = 0.17 + 0.05 * Math.sin(t * 2.3) * Math.sin(t * 1.4);
    use(flare, {
      ...all,
      uNova: spark,
      uHot:
        smooth(0.6, 1, sign.mixed) *
        sign.here[0] *
        (flicker + (sign.blast ? 5 * Math.exp(-sign.blast * 2.6) : 0)),
      uRing: sign.blast,
    });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  crossing.draw(all, night);
  seek.draw(m, all, night);
  gl.disable(gl.BLEND);
  ground.draw(soil, kind, m, all, px, crew);
  gl.disable(gl.BLEND);
  gl.bindVertexArray(null);
}
const MIRRORED = 1400; // so many of the brightest stars are seen in the water too
function drawLines(m, all, K, px) {
  lines.pen({
    ...all,
    uQuiet: all.uCalm,
    uUnit: (rad * (phone ? 1.05 : 1) * K) / 0.77,
    uPx: Math.max(1, px),
  });
  figs.drawLines();
  hands.drawMine();
  if (m.veil < 0.02 || m.sun[2] < -0.1) return;
  // the face of the Sun stands upright, wherever the Sun is
  const f = m.sun,
    r = unitv([f[1], -f[0], 0]),
    v = [r[1] * f[2], -r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  lines.penOwn([r[0], v[0], f[0], r[1], v[1], f[1], r[2], v[2], f[2]]);
  sunLines.draw();
  lines.penSky(m.hand);
}

/* ---------- the size of the window ---------- */

// The camera and star catalogue depend on the visible window, not
// on the resolution of the framebuffer. An adaptive sample step must
// not regenerate an entire sky or all its dust and star textures.
function resizeGlass(w, h) {
  const limit = spare ? 680000 : phone ? 1560000 : 2240000;
  pic.dpr = Math.min(devicePixelRatio, 2, Math.sqrt(limit / (w * h))) * pic.scale;
  const width = Math.max(2, Math.round(w * pic.dpr)),
    height = Math.max(2, Math.round(h * pic.dpr));
  if (pic.W !== width) pic.W = canvas.width = width;
  if (pic.H !== height) pic.H = canvas.height = height;
  soil.size(pic.W, pic.H, pic.dpr);
}
function fit() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h || signal.aborted) return false;
  resizeGlass(w, h);
  if (pic.w === w && pic.h === h) return true;
  pic.w = w;
  pic.h = h;
  pic.asp = w / h;
  measure();
  settle();
  figs.seen.tagged = null;
  written.relay();
  return true;
}
// keep to the same part of the same stop when the window changes its size
function followSize() {
  let wide = innerWidth,
    seenAt = scrollY;
  const { tops } = pic,
    long = (list, i) => (list[i + 1] ?? list[i] + innerHeight) - list[i];
  let old = tops;
  addEventListener('scroll', () => innerWidth === wide && (seenAt = scrollY), { passive: true, signal });
  addEventListener(
    'resize',
    () => {
      const i = Math.max(
          0,
          old.findLastIndex((y) => y <= seenAt + 1),
        ),
        part = (seenAt - old[i]) / (long(old, i) || 1);
      if (!fit()) return;
      old = pic.tops;
      if (innerWidth !== wide && !band && !pinned) {
        wide = innerWidth;
        seenAt = afterTurn(old[i] + part * long(old, i), stops[i]);
        scrollTo({ top: seenAt, behavior: 'instant' });
      }
      if (still || pinned) step(0.016);
      draw();
    },
    { signal },
  );
}

/* ---------- start ---------- */
let last = 0,
  late = 0, // how long the pictures have been too slow
  told = 0;
function frame(now) {
  const dt = Math.max(0, now - last) / 1000;
  last = now;
  step(Math.min(LONGEST, dt));
  if ((told += dt) > TELLS) {
    told = 0;
    tell();
  }
  if (dt < 1.5 && !window.loading?.busy) {
    late = dt > SLOW ? late + Math.min(dt, 0.4) : Math.max(0, late - dt * 0.5);
    if (late > 1.2 && pic.scale > SMALLEST) {
      pic.scale = Math.max(SMALLEST, pic.scale * 0.8);
      late = -0.8;
      resizeGlass(pic.w, pic.h);
    }
  }
  if (!window.loading?.busy) draw(); // behind the loader nobody sees it, and the other places are being built
}
const again = () => {
  step(0.05);
  draw();
  tell();
};
// when nothing moves by itself, a picture is only drawn when something has changed
let wakeFrame = 0;
const wake = () => {
  if (!still || pinned || wakeFrame || signal.aborted) return;
  wakeFrame = requestAnimationFrame(() => {
    wakeFrame = 0;
    again();
  });
};

let nextPlate = 0;
async function engrave() {
  const todo = await figs.engrave();
  const next = () => {
    if (signal.aborted) return;
    const f = todo.shift();
    if (!f) return;
    figs.inkOf(f);
    if (still && !pinned) wake();
    if (!pinned && todo.length) nextPlate = setTimeout(() => whenVisible().then(next), 120);
  };
  // behind the loader one plate after another, and the rest later
  while (window.loading?.on && !pinned && todo.length > 1 && !signal.aborted) {
    figs.inkOf(todo.shift());
    await new Promise((r) => setTimeout(r));
  }
  if (pinned) while (todo.length) next();
  else nextPlate = setTimeout(() => whenVisible().then(next), 900);
}
// the places are built one after another, the first one first
async function build() {
  try {
    for (const kind of new Set(S.map((s) => s.land))) {
      if (document.hidden) await whenVisible();
      if (signal.aborted) return;
      await soil.want(kind, kind === 'hill' && !band ? seats() : {});
      if (signal.aborted) return;
      if (kind === 'hill' && !band) crew = new Crew(soil.places.hill);
      if (still || band) {
        if (crew) step(0.05);
        draw();
      }
    }
  } finally {
    soil.release();
  }
}
function forTests(done) {
  canvas.style.transition = 'none';
  const run = (n) => {
    for (let i = 0; i < n; i++) step(0.05);
    draw();
    tell();
  };
  window.world = {
    set focus(id) {
      figs.seen.focus = figs.F.find((f) => f.id === id);
      figs.seen.wait = 1e9;
    },
    run,
    nova: (s) => (sign.nova = live.t - s),
    boom: hands.bang,
    hand: (h) => Object.assign(live, { hand: h, idle: -99 }),
    trail: (d) => S.forEach((s) => (s.trail = d)),
    joined: hands.joined,
    redraw: hands.redraw,
    get crew() {
      return crew;
    },
    live,
    pic,
  };
  window.photograph = (u, n = 20) => {
    live.pin = u;
    const top = pic.tops[Math.min(stops.length - 1, Math.floor(u))] + innerHeight * 0.12;
    scrollTo({ top, behavior: 'instant' });
    figs.seen.next = 0;
    figs.seen.focus = null;
    run(n);
    return [0, 0];
  };
  done.then(() => {
    window.photograph(live.pin, 30);
    document.title += ' ready';
  });
}

function chart() {
  if (signal.aborted) return;
  const section = root.classList.contains('lit') && stops[Math.round(live.u)];
  scope.abort();
  cancelAnimationFrame(wakeFrame);
  clearTimeout(nextPlate);
  soil?.release();
  sound.set(false, { save: false });
  root.classList.remove('js', 'lit');
  if (section)
    (section.querySelector('.apps') ?? section).scrollIntoView({ block: 'center', behavior: 'instant' });
}
async function begin() {
  canvas.addEventListener('webglcontextlost', chart, { once: true, signal });
  open(canvas, pinned, spare);
  if (slow() && !pinned && !still) pic.scale = 0.5;
  stars.begin(spare ? 1536 : phone || band ? 2048 : 4096);
  lines.begin();
  figs.begin();
  written.begin();
  crossing.begin();
  seek.begin();
  flare = make(QUAD, FLARE, ['p']);
  soil = earth(gl, {
    HEAD,
    make,
    use,
    buf,
    spare,
    signal,
    rich: spare ? 0.42 : phone ? 0.6 : band ? 0.5 : 1,
  });
  await Promise.all([finish(), document.fonts?.ready]);
  if (signal.aborted) return;
  stars.bake();
  sunLines = new lines.Lines(lines.sunFace());
  hands.begin({ wake, sound, crew: () => crew });
  const restore = band ? null : bookmark('[data-at]');
  root.classList.add('js');
  fit();
  restore?.();
  if (!band && scrollY < innerHeight * 0.6) written.dress('name');
  // The stars already spell the name as the opening type leaves.
  sign.mixed = sign.shape ? 1 : 0;
  for (let i = 0; i < 3; i++) step(0.05);
  draw();
  tell();
  root.classList.add('lit');
  const done = [build(), ...(band ? [] : [engrave()])];
  followSize();
  if (!band) hands.listen(signal);
  signal.addEventListener(
    'abort',
    apps.onFrame(() => {
      sound.play('join');
      crew?.glance();
      wake();
    }),
    { once: true },
  );
  const complete = Promise.all(done);
  if (!band && !spare) window.loading?.wait(complete);
  if (pinned) return forTests(complete);
  complete.catch(chart);
  if (still) return addEventListener('scroll', wake, { passive: true, signal });
  if (band)
    return whileVisible(
      () => {
        step(0.05);
        draw();
      },
      { interval: 1000, target: canvas, signal },
    );
  last = performance.now();
  whileVisible(frame, {
    signal,
    resume(time) {
      last = time;
    },
  });
}
const go = async () => {
  if (!innerWidth || !innerHeight || !canvas.clientHeight)
    return addEventListener('resize', go, { once: true });
  try {
    await begin();
  } catch (e) {
    console.info('The sky could not start, so the page is showing its chart.', String(e).slice(0, 1200));
    chart();
  }
};
go();
