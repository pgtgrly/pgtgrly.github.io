/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A note you hold. The page scrolls as usual; each stop turns the same sheet to another of its sides, and every side is cut
// in lines as you look. Here is the size of the note, the clock, and what is done for every picture.
import { prepared } from './linking.js';
import words, { cast } from './words.js';
import { apps } from './apps.js';
import { body, font, loaded } from './faces.js';
import { M4, clamp, gl, mix, smooth } from './banknote/gl.js';
import * as cut from './banknote/cut.js';
import {
  HAND,
  PI,
  $,
  lamp,
  lens,
  mode,
  note,
  pinned,
  pose,
  query,
  root,
  still,
  stops,
  tilt,
  toNote,
} from './banknote/note.js';
import { SIDES, cx, lay, live, plans } from './banknote/scenes.js';
import { LETTERS } from './banknote/machine.js';
import { U, I, canvas, draw, inkText, settings } from './banknote/printing.js';
import { acting, crease } from './banknote/folding.js';
import { keep, recall } from './banknote/memory.js';
import { DO } from './banknote/doings.js';
import { tap } from './banknote/hand.js';
import { mood, say, sound } from './banknote/sound.js';

const small = JSON.parse($('#small-print').textContent);
const NAMES = ['front', 'studio', 'light', 'dark', 'small', 'last'];
const [STUDIO, LAMP, UV, SMALL] = [1, 2, 3, 4];

canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit', 'js'));
root.classList.toggle('still', still);

/* ---- how big everything is ---- */
function layout() {
  const [w, h] = [root.clientWidth, innerHeight];
  if (w < 40 || h < 40) return false;
  const tiny = w < h * 0.95;
  Object.assign(note, {
    W: w,
    H: h,
    D: 1.75 * Math.max(w, h),
    tiny,
    NW: Math.round(tiny ? w - 12 : w - Math.max(28, w * 0.022)),
    NH: Math.round(tiny ? h - 84 : h - 30),
    lift: tiny ? 32 : 0,
  });
  root.style.setProperty('--screen', h + 'px');
  root.style.setProperty('--nw', note.NW + 'px');
  root.style.setProperty('--nh', note.NH + 'px');
  cx.far = Math.hypot(note.NW, note.NH);
  const zoom = type(w, h, tiny);
  root.style.fontSize = zoom === 1 ? '' : zoom * 100 + '%';
  const words = fit();
  plans();
  SIDES[3].p.words = words;
  note.textOf = '';
  for (const k in settings) delete settings[k];
  size();
  return true;
}
// Let a long list pass through the glass before the page turns. The same scroll
// moves both, so no link needs its own gesture, and no earlier post is left out.
function fit() {
  const { NH, H } = note;
  const talks = $('.dark .copy'),
    posts = $('.small .copy');
  const radius = lensR() - 18;
  const chord = 2 * Math.sqrt(Math.max(1, radius * radius - (posts.offsetWidth * 0.48) ** 2));
  const room = [NH * 0.58, NH * 0.84, NH * 0.75, NH * 0.77, Math.max(chord, radius * 1.24), NH * 0.82];
  const labels = stops.map((el, i) => el.querySelector(i === STUDIO ? '.studio-page' : '.copy'));
  let top = 0;
  note.path = labels.map((block, i) => {
    block.style.maxHeight = '';
    block.classList.remove('full');
    if ((i === UV || i === SMALL || i === STUDIO) && block.offsetHeight > room[i])
      block.classList.add('full');
    block.style.maxHeight = Math.floor(room[i]) + 'px';
    const extra = Math.max(0, block.scrollHeight - block.clientHeight);
    block.classList.toggle('scroll-copy', extra > 0);
    const entry = { top, block, extra };
    stops[i].style.setProperty('--extra', extra + 'px');
    top += H + extra;
    return entry;
  });
  return NH / 2 - talks.offsetTop;
}
const lensR = () =>
  note.tiny
    ? Math.min(note.NH * 0.465, Math.max(note.NH * 0.36, note.W * 0.75))
    : Math.min(note.NH * 0.475, note.NW * 0.36);

function position() {
  const y = scrollY;
  let u = 0;
  for (const [i, { top, extra, block }] of note.path.entries()) {
    if (extra) {
      const rise = Math.round(clamp(y - top, 0, extra));
      if (block.scrollTop !== rise) {
        block.scrollTop = rise;
        note.textOf = '';
        for (const k in settings) if (k.startsWith(i + '/')) delete settings[k];
      }
    }
    if (y >= top) u = i + clamp((y - top - extra) / note.H);
  }
  return Math.min(stops.length - 1, u);
}
// the words grow with the note
function type(w, h, tiny) {
  if (tiny) return w > 600 ? clamp(h / 800, 1, 1.35) : clamp(Math.min(h / 760, w / 378), 0.9, 1);
  const big = Math.min(h / 860, w / 1400);
  return big > 1.12 ? Math.min(1.7, big / 1.1) : clamp(h / 660, 0.8, 1);
}
function size() {
  note.pr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (note.W * note.H))) * note.scale;
  canvas.width = Math.round(note.W * note.pr);
  canvas.height = Math.round(note.H * note.pr);
  // Four samples per engraving plus its ink and depth buffers. Limit area before
  // a very large screen or a zoomed browser can exhaust the graphics card.
  const k = Math.min(note.pr * 1.18, Math.sqrt(2.5e6 / (note.NW * note.NH)));
  U.size(note.NW * k, note.NH * k);
  I.size(note.NW * k, note.NH * k);
  note.stale = -1;
}

/* ---- one step of the clock ---- */
function tick(dt, real = dt) {
  note.t += dt;
  const n = stops.length - 1;
  if (!pinned) note.uAim = position();
  note.uNow = still || pinned ? note.uAim : mix(note.uNow, note.uAim, 1 - Math.exp(-real * 9));
  if (Math.abs(note.uNow - note.uAim) < 0.0008) note.uNow = note.uAim;
  if (still && !pinned) note.uNow = Math.round(note.uNow);
  const a = Math.min(n, Math.floor(note.uNow));
  const f = smooth(0.27, 0.73, note.uNow - a);
  const turn = smooth(0.06, 0.94, f) * PI;
  const on = f < 0.5 ? a : a + 1;
  const ang = f < 0.5 ? turn : turn - PI;
  if (on !== note.shown) {
    note.shown = on;
    mood(on);
    if (Math.abs(ang) > 1) say.paper(0.5);
  }
  const far = (stop) => Math.abs(a + f - stop);
  mode.back = 1 - smooth(0.12, 0.46, far(LAMP));
  mode.uv = 1 - smooth(0.1, 0.46, far(UV));
  lens.big = 1 - smooth(0.1, 0.5, far(SMALL));
  lean(on, real);
  hold({ f, a, turn, ang, real });
  // a bent note carries its words in the ink
  note.inked = !!note.act || (Math.abs(ang) > 0.09 && on !== SMALL);
  root.classList.toggle('loose', note.inked);
  if (note.inked) inkText(on);
  const v = live(on);
  reprint(dt);
  lace(v, on, dt);
  const away = !mode.back;
  v.step(note.t, dt, {
    x: away ? null : HAND.x,
    y: away ? null : HAND.y,
    here: far(on) < 0.1 && !note.act,
    lit: mode.back,
  });
  for (const p of note.spills) p.t += dt;
  loupe(real);
}

// The note sways by itself, and the lamp goes along.
function lean(on, real) {
  const x = Math.sin(note.t * 0.31) * (on ? 0.24 : 0.42);
  const y = Math.cos(note.t * 0.23) * (on ? 0.2 : 0.34);
  const k = 1 - Math.exp(-real * 5);
  const calm = still ? 0.4 : 1;
  tilt[0] = mix(tilt[0], x * 0.13 * calm, k);
  tilt[1] = mix(tilt[1], y * 0.1 * calm, k);
  lamp[0] = mix(lamp[0], -0.42 + x * 0.75, k);
  lamp[1] = mix(lamp[1], 0.52 + y * 0.5, k);
}

// every other side is reached by turning it over sideways, the rest by turning it head over heels
function hold({ f, a, turn, ang, real }) {
  const flip = a % 2;
  const s = Math.sin(turn);
  const jog = note.sweep && note.sweep.t < 1.6 ? Math.sin(note.t * 46) * 1.4 : 0;
  pose.bend = [flip ? 0 : s * 0.00042 * (f < 0.5 ? 1 : -1), flip ? s * 0.0006 * (f < 0.5 ? -1 : 1) : 0];
  const own = acting(Math.min(real, 0.1));
  const m = M4.all(
    M4.move(jog, note.lift + mode.back * 4, -s * 60),
    M4.ry(tilt[0] + (flip ? 0 : ang)),
    M4.rx(-tilt[1] - (flip ? -ang : 0) - mode.back * 0.05),
  );
  pose.m = m;
  const at = [
    note.W / 2 + Math.sin(note.t * 0.4) * note.W * 0.24,
    note.H / 2 - note.lift - Math.cos(note.t * 0.53) * note.NH * 0.22,
  ];
  [HAND.x, HAND.y] = Math.abs(ang) < 1 ? toNote(...at) : [0, 0];
  if (own) pose.m = M4.mul(m, own);
  pose.lift = 22 + s * 90 + mode.back * 60 + (own ? 60 : 0);
  pose.ang = ang;
}

// a new note is printed over the old one, from left to right
function reprint(dt) {
  const { sweep } = note;
  if (!sweep) return;
  sweep.t += dt;
  if (sweep.t > 1 && !sweep.on) {
    sweep.on = true;
    const v = live(note.shown);
    SIDES.forEach((side, i) => {
      const fresh = lay(side, note.seed + i * 31);
      side.p.sets = [
        side.p.sets[(side.live?.set || 0) % side.p.sets.length],
        ...(fresh.sets || [fresh.lace]),
      ];
      if (side.live) side.live.set = 0;
    });
    v.shock = { x: -6000, y: 0, r: 6000 - note.NW / 2, next: 1, v: note.NW / 1.5, amp: 30 };
  }
  if (sweep.on) {
    note.worn = Math.max(0, note.worn - dt / 1.2);
    note.spills.forEach((q) => (q.R *= Math.exp(-dt * 3.2)));
    if (sweep.t > 2.2) note.creases = [];
  }
  if (sweep.t < 3.4) return;
  Object.assign(note, { sweep: null, spills: [], worn: 0, creases: [] });
  for (const side of SIDES) if (side.live && !side.live.shock) side.live.set = 1;
  keep(true);
}

// now and then the lace on a side finds another shape, from one point outwards
function lace(v, on, dt) {
  v.age = (v.age || 0) + dt;
  if (on !== STUDIO && !v.shock && !note.sweep && v.age > 24 && !still && !pinned) {
    v.age = 0;
    const [x, y] = on === 0 ? SIDES[0].p.octo.at : [0, 0];
    v.shock = { x, y, r: 10, next: (v.set + 1) % SIDES[on].p.sets.length, v: 210, amp: 24 };
  }
  if (v.shock) {
    const h = v.shock;
    h.r += dt * h.v;
    note.stale = -1;
    if (h.r > (h.x < -5000 ? 6000 + note.NW / 2 + 90 : cx.far)) {
      v.set = h.next;
      v.shock = null;
    }
  }
  if (v.fresh || v.wave) note.stale = -1;
  v.fresh = false;
}

// A fixed reading glass for the small print.
function loupe(real) {
  const big = lens.big > 0.02;
  if (big) {
    const away = 1 - lens.big;
    Object.assign(lens, {
      R: lensR(),
      x: away * note.W,
      y: note.lift - away * note.H * 0.9,
      zoom: note.tiny ? 6 : 7,
      calm: 1,
      seen: 1,
    });
  } else lens.seen = clamp(lens.seen - real * 8);
}

/* ---- running, waiting, and staying quick enough ---- */
const run = { roomy: true, last: 0, asleep: true, slow: 0, quick: 0 };
function loop(now) {
  if (document.hidden || !run.roomy) {
    run.asleep = true;
    return;
  }
  requestAnimationFrame(loop);
  const gap = Math.max(0, now - run.last);
  run.last = now;
  if (gap < 1500 && note.ready) lighten(gap);
  tick(clamp(gap / 1000, 0.001, 0.05), clamp(gap / 1000, 0.001, 0.25));
  draw();
  done();
}
// a slow machine gets a picture with fewer dots
function lighten(gap) {
  if (gap > 36) {
    run.slow++;
    run.quick = 0;
  } else if (++run.quick > 90) run.slow = Math.max(0, run.slow - 1);
  if (run.slow <= 24 || note.scale <= 0.5) return;
  note.scale *= 0.84;
  run.slow = 0;
  size();
}
function wake() {
  if (!cx.print) return;
  if (still) {
    tick(0.02);
    draw();
  } else if (run.asleep && !pinned && run.roomy) {
    run.asleep = false;
    run.last = performance.now();
    requestAnimationFrame(loop);
  }
}
note.again = (frames = 12) => {
  if (!still || !note.ready) return;
  note.stale = -1;
  for (let i = 0; i < frames; i++) tick(0.05);
  draw();
};
function done() {
  if (note.ready) return;
  note.ready = true;
  if (pinned) document.title += ' ready';
}
document.addEventListener('visibilitychange', () => !document.hidden && wake());
let was = 0;
addEventListener(
  'scroll',
  () => {
    if (!still) return;
    cancelAnimationFrame(was);
    was = requestAnimationFrame(wake);
  },
  { passive: true },
);
addEventListener('resize', () => {
  if (!room() || !cx.print) return;
  if (
    root.clientWidth === note.W &&
    (innerHeight === note.H || (note.tiny && Math.abs(innerHeight - note.H) < 130))
  )
    return;
  const i = Math.round(note.uAim);
  if (!layout()) return;
  if (!pinned) scrollTo({ top: note.path[i].top, behavior: 'instant' });
  tick(0.016);
  draw();
});
// a phone on its side is too short for the note, so it gets the plain page until it is turned back
function room() {
  const r = innerHeight >= 480 || innerWidth < innerHeight;
  if (r === run.roomy) return r;
  run.roomy = r;
  root.classList.toggle('js', r);
  root.classList.toggle('lit', r);
  if (!r) root.style.fontSize = '';
  else {
    note.W = 0;
    setTimeout(wake);
  }
  return r;
}

// The medal changes on its own plate. No need to recut the rest of the note.
apps.onFrame(({ app }) => {
  if (!note.ready) return;
  const studio = live(STUDIO);
  studio.show(app, still);
  note.textOf = '';
  note.again(1);
});

/* ---- for whoever takes its picture ---- */
window.world = {
  gl,
  lens,
  DO,
  tap,
  live,
  run(n, dt = 0.034) {
    for (let i = 0; i < n; i++) tick(dt);
    draw();
  },
  state() {
    const s = SIDES[STUDIO].live;
    return {
      u: +note.uNow.toFixed(3),
      side: NAMES[note.shown],
      cast: Object.values(cast),
      machine: s && { says: s.machine.wheels.map((w) => w.shows), state: s.machine.state },
      bomb: s && { t: +s.b.t.toFixed(2), gone: +s.b.gone.toFixed(2), n: s.b.n },
      robot: s?.botch.mode,
      dog: s?.dog.mode,
      medal: s?.coin.out,
      off: s?.slip.map((v) => +v.toFixed(1)),
      act: note.act?.name ?? null,
      worn: +note.worn.toFixed(2),
      spills: note.spills.length,
      sound: sound.on ?? false,
    };
  },
};
window.photograph = (v, warm = 40) => {
  note.uAim = note.uNow = v;
  window.world.run(warm);
  return '';
};

/* ---- the first picture ---- */
await Promise.all([loaded, prepared(gl)]);
root.classList.add('lit');
if (!room())
  await new Promise((go) => {
    const f = () => {
      if (!run.roomy) return;
      removeEventListener('resize', f);
      go();
    };
    addEventListener('resize', f);
  });
cx.tiles = cut.tiles(LETTERS, (px) => font(px, 700, body));
cx.cols = LETTERS.length + 1;
const row = (list) => [words.name, ...list].join('  ·  ');
cx.print = cut.print([row(small.posts), row(small.talks), row([])], body);
layout();
if (!still && !pinned) recall(crease);
note.uAim = note.uNow = pinned ? clamp(+query.get('u') || 0, 0, stops.length - 1) : position();
tick(0.016);
if (pinned) {
  window.photograph(note.uNow, +(query.get('warm') || 40));
  done();
} else if (still) {
  window.world.run(40, 0.03);
  done();
} else {
  draw();
  wake();
  // the other sides are cut while nobody is waiting for them
  setTimeout(() => SIDES.forEach((_, i) => setTimeout(() => live(i), 200 * i)), 1500);
}
