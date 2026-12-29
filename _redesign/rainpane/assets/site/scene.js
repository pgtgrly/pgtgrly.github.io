/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One pane, one night. Scrolling turns the hours from nine in the evening to sunrise; a finger, yours or nobody's, writes in the mist; the rain does the rest.
import { bookmark } from './reader.js';
import { whileVisible } from './visible.js';
import { clamp, mix, smooth, rng } from './kit/shape.js';
import { dwell } from './dwell.js';
import { prepared } from './linking.js';
import { canvas, band, query, still, pinned, reduced, root, parts, now, tall, calm } from './page.js';
import { spare, JOB, STUDIO, TALKS, WRITING, HELLO } from './page.js';
import { hour } from './hours.js';
import { Town, atlas } from './town.js';
import { Glass } from './glass.js';
import { Drops } from './drops.js';
import { Written } from './written.js';
import { Breath } from './breath.js';
import { Sign } from './sign.js';
import { Storm } from './storm.js';
import { Crew } from './crew.js';
import { Idle } from './idle.js';
import { fingers } from './fingers.js';
import { controls } from './controls.js';
import { say, mood } from './heard.js';
import { stops } from './stops.js';

const live = new AbortController(),
  { signal } = live,
  gx = new Glass(canvas),
  { gl } = gx,
  dice = rng(21),
  town = new Town(),
  water = new Drops(),
  breath = new Breath(),
  written = band ? null : new Written(gx, water, dice),
  sign = new Sign(gx),
  storm = new Storm(town, dice, say),
  crew = band ? null : new Crew(gx, dice),
  idle = band ? null : new Idle(water, written, dice),
  card = gl.getExtension('WEBGL_debug_renderer_info'),
  slowCard = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  ),
  w = { signal, gx, town, water, breath, written, sign, storm, crew, dice, say, hand: null, tilt: 0 },
  acts = band ? [] : stops(w);
gx.put(gx.atlas, atlas(), true);
if (slowCard && !calm()) gx.scale = innerWidth < innerHeight ? 0.55 : 0.45;
canvas.addEventListener(
  'webglcontextlost',
  () => {
    live.abort();
    const at = written?.stop;
    root.classList.remove('lit', 'drawn', 'js');
    if (at >= 0)
      (at === STUDIO ? (parts[at].querySelector('.apps') ?? parts[at]) : parts[at]).scrollIntoView({
        block: 'center',
        behavior: 'instant',
      });
  },
  { once: true },
);

// where the mist is thin enough to show the lamps, at each stop: [across, down, half width, half height], on a wide pane and on a tall one
const THIN = [
  [
    [0.74, 0.97, 0.46, 0.3],
    [0.24, 0.97, 0.4, 0.25],
    [0.95, 0.98, 0.46, 0.2],
    [0.22, 0.99, 0.4, 0.22],
    [0.76, 0.98, 0.42, 0.26],
    [0.24, 0.5, 0.36, 0.22],
  ],
  [
    [0.56, 0.625, 0.6, 0.15],
    [0.1, 0.6, 0.4, 0.11],
    [0.98, 0.18, 0.3, 0.07],
    [0.98, 0.57, 0.42, 0.1],
    [0.98, 0.46, 0.45, 0.12],
    [0.5, 0.15, 0.5, 0.1],
  ],
];
const thin = [...THIN[+tall()][0]];
let pin = pinned ? +query.get('u') : null,
  tops = [],
  arrived = false,
  street = ''; // what the still picture of the street was made for

/* where the page is */
function place() {
  if (band) return 1;
  if (pin != null) return pin;
  let i = 0;
  while (i < HELLO && scrollY >= tops[i + 1] - 1) i++;
  const f = i < HELLO ? clamp((scrollY - tops[i]) / (tops[i + 1] - tops[i])) : 0;
  return i + (reduced ? +(f > 0.5) : dwell(f, 0.3));
}
const go = (k, immediate = false) => {
  if (signal.aborted || band) return;
  scrollTo({ top: tops[k] + (k ? 4 : 0), behavior: reduced || immediate ? 'instant' : 'smooth' });
  if (immediate) {
    // A keyboard focus change must reveal its own text even while the
    // glass is still catching up or the driver is finishing a picture.
    parts.forEach((part, i) => part.firstElementChild.classList.toggle('on', i === k));
    arrived = false;
  }
};

/* one moment. blind: nobody sees it, so nothing is drawn on the screen */
function step(dt, blind) {
  now.t += dt;
  const to = place();
  now.u = !arrived || still ? to : now.u + (to - now.u) * Math.min(1, dt * 15);
  arrived = true;
  const { t, u } = now,
    h = hour(clamp(u, 0, HELLO)),
    i = Math.round(u);
  if (!band) write(dt, i);
  if (band) sign.step(dt, 0);
  for (const act of acts) act.step?.(dt, w);
  light(h, t, u);
  storm.step(dt);
  town.go(dt, t, u, say);
  town.shine(h, t, u, 1 - now.dark);
  rain(dt, h);
  mist(dt, i, u);
  idle?.step(dt, !calm() && written.done && written.stop === i && i < HELLO);
  mood(i);
  if (blind) return;
  const dawn = smooth(WRITING, HELLO, u);
  crew?.draw({
    top: h.top,
    hor: h.hor,
    room: [0.62, 0.42, 0.27].map((v) => v * (1 - 0.5 * dawn)),
    t,
    flash: now.flash,
    wet: h.rain,
    on: Math.max(acts[STUDIO].near, acts[HELLO].near),
  });
  gx.street(town, sign, t);
  for (let k = 0; k < 4; k++) {
    const goal = THIN[+tall()][clamp(i, 0, HELLO)][k];
    thin[k] = calm() ? goal : mix(thin[k], goal, Math.min(1, dt * 1.6));
  }
  gx.pane(water.buf, water.pack(), {
    uT: t % 100,
    uLum: h.lum * (1 - now.dark * 0.45),
    uFlash: now.flash,
    uWarm: 1 - smooth(WRITING, HELLO, u),
    uExpo: h.ex,
    uWords: band ? 0 : written.fade,
    uFogA: h.fog,
    uGlow: h.glow,
    uRain: h.rain,
    uInk: smooth(4.4, 4.9, u),
    uThin: [thin[0] * now.A, thin[1], thin[2] * now.A, thin[3]],
    uSunD: [0.016, h.sun[0], smooth(0.5, 1, h.sun[1])],
    uFrame: 0,
    uBig: [0, 0, 0, 0],
    ...acts[JOB]?.uniforms,
    ...acts[HELLO]?.uniforms,
  });
  shown();
}
function write(dt, i) {
  if (written.stop !== i) open(i, false);
  written.step(dt, true);
}
function open(i, first) {
  // Return the sheet to mist between headings. Keep rain on the outer pane, but never
  // leave the old name behind the studio lettering when a visitor moves straight there.
  if (!first && written.stop !== i) gx.mist({ to: 0.97, k: 1, forget: 1, fade: 1, hold: 0 });
  written.open(i, (glass) => acts[i].open(glass, w), first);
}
// the still part of the street is drawn again when the hour or the power has changed
function light(h, t, u) {
  const made = [(Math.round(u * 50) / 50).toFixed(2), now.dark.toFixed(2)].join();
  if (made === street) return;
  street = made;
  gx.city({
    uTop: h.top,
    uHor: h.hor,
    uLamp: h.lamp.map((v) => v * (1 - now.dark * 0.97)),
    uWin: h.win,
    uBlack: now.dark,
    uT: t,
    uK: town.K,
    uDay: smooth(4.3, 5, u),
    uSun: [0.016, h.sun[0], 0, h.sun[1]],
  });
}
function rain(dt, h) {
  water.wind = mix(water.wind, Math.sin(now.t * 0.13) * 0.07 + w.tilt * 0.8, Math.min(1, dt));
  water.step(dt, now.A, h.rain * (tall() ? 0.8 : 1));
  if (h.rain < 0.1) for (const d of water.a) if (d.R < 0.006) d.R -= dt * 0.00012;
  gx.beads(water.small, water.ns, 0.012 * dt);
  water.ns = 0;
}
const wipes = new Float32Array(60 * 8);
function mist(dt, i, u) {
  const opening = written?.clean > 0.2;
  if (opening) gx.wipe(wipes, wipe(dt));
  let k = 0.06; // how fast the mist comes back
  if (w.breathing > 0) {
    w.breathing -= dt;
    k = 1.8;
  } else if (written?.clean > 0) k = 6;
  else if (written?.fade < 0.9) k = 2.4;
  if (Math.abs(u - TALKS) < 0.7) k = Math.max(k, 0.7);
  const heal = written?.healing > 0;
  if (heal) k = 4;
  gx.mist({
    to: mix(0.985, 0.8, smooth(4.2, 5, u)) * (acts[TALKS]?.mist ?? 1),
    k: Math.min(1, dt * k),
    forget: Math.min(1, dt * (heal ? 4 : 0.012)),
    fade: Math.min(1, dt * 0.35),
    hold: band || opening ? 0 : written.fade ** 2,
  });
  gx.rub(water.rubs, water.nr);
  water.nr = 0;
  breath.step(dt);
  gx.rub(breath.out, breath.n);
}
// before new words are written, the small drops leave the places where they will stand
function wipe(dt) {
  let n = 0;
  for (const [a, b, c, d] of water.keep) {
    const half = (d - b) / 2,
      rows = Math.max(1, Math.ceil(half / 0.05));
    for (let j = 0; j < rows && n < 60; j++) {
      const y = b + ((j + 0.5) * (d - b)) / rows;
      wipes.set([a, y, c, y, (half / rows) * 1.15, Math.min(0.6, dt * 9), 0, 0], n++ * 8);
    }
  }
  return n;
}

/* the pane is shown once the card has really finished the first picture; until then the plain words stand there */
let seen;
const picture = new Promise((done) => (seen = done));
let asked = false;
function shown() {
  if (asked) return;
  asked = true;
  const mark = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  whileVisible(
    () => {
      if (gl.isContextLost()) return false;
      if (mark && gl.getSyncParameter(mark, gl.SYNC_STATUS) !== gl.SIGNALED) return;
      if (mark) gl.deleteSync(mark);
      root.classList.add('drawn');
      seen();
      return false;
    },
    { signal },
  );
}

/* the size of things */
function fit() {
  now.W = canvas.clientWidth;
  now.H = canvas.clientHeight;
  if (!now.W || !now.H) return false;
  now.A = now.W / now.H;
  const most = Math.max(now.W, now.H),
    dpr = (now.dpr = Math.min(
      devicePixelRatio,
      slowCard && !calm() ? 1 : spare ? 1.35 : 2,
      (spare ? 1152 : 1900) / most,
      Math.sqrt((spare ? 640000 : 1900000) / (now.W * now.H)),
    ));
  town.K = now.A < 1 ? 0.66 : 1;
  const fresh = gx.size(now.W, now.H, dpr);
  street = '';
  if (band) return fresh;
  written.resize(Math.min(dpr, 2048 / most));
  tops = parts.map((p) => p.getBoundingClientRect().top + scrollY);
  if (written.stop >= 0) {
    const { long, total, done } = written;
    open(written.stop, true);
    Object.assign(written, { long: done ? written.total : (long / total) * written.total, done });
    written.draw();
  }
  return fresh;
}
const soak = (much = 1) => {
  water.max = Math.min(spare ? 280 : 920, now.A < 1 ? 200 : Math.round(260 * now.A));
  if (spare) much *= 0.72;
  water.soak(
    now.A,
    Math.round((now.A < 1 ? 130 : 150 * now.A) * much),
    Math.min(8900, Math.round((spare ? 3400 : 6800) * Math.sqrt(now.A))),
  );
};
function start(restore) {
  fit();
  restore?.((i) => go(i, true));
  if (!band) {
    now.u = place();
    open(Math.round(now.u), true);
  }
  soak(mix(0.5, 1, clamp(1.4 - now.u / 5)));
  gx.mist({ to: 1, k: 1, forget: 1, fade: 1, hold: 0 });
  if (!band) return;
  for (let i = 0; i < 26; i++)
    water.drop(dice() * now.A, dice() * 0.5, 0.014 + dice() * 0.006, { run: true });
}
const run = (n) => {
  if (signal.aborted || gl.isContextLost()) return;
  for (let i = 1; i < n; i++) step(0.05, true);
  step(0.016);
};

/* a card that cannot keep up gets a smaller picture */
let late = 0;
function adapt(raw) {
  if (document.hidden || raw > 1.5) return;
  late = raw > 1 / 38 ? late + Math.min(raw, 0.5) : Math.max(0, late - raw * 0.5);
  const low = Math.max(0.4, Math.min(1, 560 / Math.max(now.W, now.H) / now.dpr));
  if (late < 1.3 || gx.scale <= low) return;
  late = -1;
  gx.scale = Math.max(low, gx.scale * 0.8);
  fit();
}
// never more than two pictures on their way to the card: a slow one would fall further and further behind
const onTheWay = [];
let last = 0;
function frame(time) {
  if (gl.isContextLost()) return false;
  while (onTheWay.length && gl.getSyncParameter(onTheWay[0], gl.SYNC_STATUS) === gl.SIGNALED)
    gl.deleteSync(onTheWay.shift());
  if (onTheWay.length > 1) {
    if (time - last < 3000) return;
    gl.deleteSync(onTheWay.shift());
  }
  const raw = Math.max(0, time - last) / 1000;
  last = time;
  if (band && scrollY > now.H + 40) return;
  adapt(raw); // before the picture: a new size empties the canvas
  step(Math.min(0.05, raw));
  const mark = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  if (mark) onTheWay.push(mark);
  gl.flush();
}

if (!band) gx.frame();
await prepared(gl, [...Object.values(gx.P), ...(crew ? [crew.program, crew.copy] : [])]);
w.run = run;
w.go = go;
if (calm()) canvas.style.transition = 'none';
const restore = band || pinned ? null : bookmark('.part');
root.classList.add('lit');
start(restore);
if (!band) {
  fingers(w, acts, idle);
  controls(w, acts, place);
}
addEventListener(
  'resize',
  () => {
    if (canvas.clientWidth === now.W && canvas.clientHeight === now.H) return;
    const at = written?.stop;
    if (fit()) soak();
    if (!pinned && at >= 0) go(at, true);
    if (still) run(2);
  },
  { signal },
);
if (!band && document.fonts?.status === 'loading')
  document.fonts.ready.then(() => !signal.aborted && written.stop >= 0 && fit());
window.world = {
  run,
  go,
  water,
  gx,
  town,
  written,
  sign,
  breath,
  idle,
  acts,
  now,
  boom: () => acts[STUDIO].bang(),
};

if (pinned) {
  await sign.ready;
  if (!band) scrollTo({ top: tops[Math.round(pin)] || 0, behavior: 'instant' });
  run(+(query.get('warm') || 80));
  window.photograph = (u, n = 80) => {
    pin = u;
    arrived = false;
    if (!band) {
      written.fade = 0;
      scrollTo({ top: tops[Math.round(u)] || 0, behavior: 'instant' });
    }
    run(n);
    return [water.a.length, town.nl];
  };
  await picture;
  document.title += ' ready';
} else if (still) {
  await sign.ready;
  run(spare ? 10 : slowCard ? 30 : 90);
  let asked = 0;
  if (!band)
    addEventListener(
      'scroll',
      () => {
        cancelAnimationFrame(asked);
        asked = requestAnimationFrame(() => run(written?.stop === Math.round(place()) ? 2 : spare ? 8 : 26));
      },
      { passive: true, signal },
    );
} else {
  run(spare ? 4 : 12);
  last = performance.now();
  whileVisible(frame, {
    signal,
    target: band ? canvas : null,
    resume(time) {
      last = time;
    },
  });
}
