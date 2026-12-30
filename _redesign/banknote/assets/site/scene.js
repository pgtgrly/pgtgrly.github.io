/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A note you hold. The page scrolls as usual; each stop turns the same sheet to another of its sides, and every side is cut
// in lines as you look. Here is the size of the note, the clock, and what is done for every picture.
import { afterTurn, bookmark, leaveScene, readingApp } from './reader.js';
import { whileVisible, whenIdle } from './visible.js';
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
  sparse,
  prints,
  visit,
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

const { signal } = visit;
canvas.addEventListener(
  'webglcontextlost',
  () => {
    const restore = leaveScene('.stop');
    visit.abort();
    note.ready = false;
    sound.set(false, { save: false });
    root.style.fontSize = '';
    root.classList.remove('lit', 'js', 'steady', 'ledger', 'loose');
    for (const el of prints) {
      el.removeAttribute('style');
      const block = el.querySelector('.studio-page, .copy');
      block?.style.removeProperty('max-height');
    }
    restore();
  },
  { once: true },
);
root.classList.toggle('still', still);

/* ---- how big everything is ---- */
function layout() {
  const width = root.clientWidth,
    // The previous ledger can make innerHeight temporarily report
    // the size of a zoomed-out page on the first frame of a turn.
    height = root.clientHeight || innerHeight;
  if (width < 40 || height < 40) return false;
  // Sideways, place the turning proof beside its engraved caption.
  // Give the copper plate its own working size, so an ultra-wide
  // phone can still hold a full octopus, press and bank of wheels.
  const ledger = height < 575 && width >= height * 0.95;
  const region = ledger ? Math.min(Math.floor(width * 0.45), Math.round((height - 64) * 1.32)) : width;
  const h = ledger ? 722 : height;
  const paperScale = ledger ? Math.max(100, height - 65) / h : 1;
  const w = ledger ? Math.round(region / paperScale) : width;
  const tiny = ledger || w < h * 0.95;
  const stillInk =
    !ledger && (tiny || width <= 1055 || height < 700 || sparse || matchMedia('(pointer:coarse)').matches);
  Object.assign(note, {
    W: w,
    H: h,
    windowWidth: width,
    windowHeight: height,
    ledger,
    paperScale,
    stillInk,
    D: 1.75 * Math.max(w, h),
    tiny,
    NW: Math.round(ledger ? w - 38 : tiny ? w - 12 : w - Math.max(28, w * 0.022)),
    NH: Math.round(ledger ? h - 38 : tiny ? h - 84 : h - 30),
    lift: tiny && !ledger ? 32 : 0,
    under: -1,
  });
  root.classList.toggle('ledger', ledger);
  root.classList.toggle('steady', stillInk);
  root.style.setProperty('--proof', region + 'px');
  root.style.setProperty('--screen', height + 'px');
  root.style.setProperty('--left', Math.round((w - note.NW) / 2) + 'px');
  root.style.setProperty('--rest', Math.round((h - note.NH) / 2 - note.lift) + 'px');
  for (const print of prints) print.style.transform = '';
  root.style.setProperty('--nw', note.NW + 'px');
  root.style.setProperty('--nh', note.NH + 'px');
  cx.far = Math.hypot(note.NW, note.NH);
  const zoom = ledger ? 1 : type(w, h, tiny);
  root.style.fontSize = zoom === 1 ? '' : zoom * 100 + '%';
  note.copyTop = fit();
  plans();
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
  if (note.ledger) {
    for (const el of prints) {
      const block = el.querySelector('.studio-page, .copy');
      block.style.maxHeight = '';
      block.classList.remove('scroll-copy', 'full');
      block.scrollTop = 0;
    }
    note.path = stops.map((el) => ({
      top: el.offsetTop,
      extra: Math.max(0, el.offsetHeight - note.windowHeight),
    }));
    return -NH / 2;
  }
  const radius = lensR() - 18;
  const chord = 2 * Math.sqrt(Math.max(1, radius * radius - (posts.offsetWidth * 0.48) ** 2));
  const room = [
    NH * 0.58,
    note.tiny && note.H <= 680 ? NH * 0.566 : NH * 0.84,
    NH * 0.75,
    NH * 0.77,
    Math.max(chord, radius * 1.24),
    NH * 0.82,
  ];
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
  // Reserve the measured block below the press. The navigation
  // may gain a row when it wraps or the reader enlarges their type.
  note.pressRoom = labels.at(-1).offsetTop;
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
    if (extra && block) {
      const rise = Math.round(clamp(y - top, 0, extra));
      if (block.scrollTop !== rise) {
        block.scrollTop = rise;
        note.textOf = '';
        for (const k in settings) if (k.startsWith(i + '/')) delete settings[k];
      }
    }
    if (y >= top) u = i + clamp((y - top - extra) / note.windowHeight);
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
  note.pr =
    Math.min(
      note.paperScale * (devicePixelRatio || 1),
      sparse ? 1.5 : 2,
      Math.sqrt((sparse ? 880000 : 2.7e6) / (note.W * note.H)),
    ) * note.scale;
  canvas.width = Math.round(note.W * note.pr);
  canvas.height = Math.round(note.H * note.pr);
  // Four samples per engraving plus its ink and depth buffers. Limit area before
  // a very large screen or a zoomed browser can exhaust the graphics card.
  const k = Math.min(
    note.pr * (sparse ? 1.34 : 1.16),
    Math.sqrt((sparse ? 930000 : 1.72e6) / (note.NW * note.NH)),
  );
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
  note.inked = !note.ledger && (!!note.act || (Math.abs(ang) > 0.09 && on !== SMALL));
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
  const calm = note.stillInk ? 0 : still ? 0.4 : 1;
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
      if (!side.p) return;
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
  } else lens.seen = still || pinned ? 0 : clamp(lens.seen - real * 8);
}

/* ---- running, waiting, and staying quick enough ---- */
const run = { last: 0, slow: 0, quick: 0 };
function loop(now) {
  const gap = Math.max(0, now - run.last);
  run.last = now;
  if (gap < 1500 && note.ready && !window.loading?.busy) lighten(gap);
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
  if (!cx.print || signal.aborted || document.hidden || pinned) return;
  tick(0.02);
  draw();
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
// A physical turn or a keyboard jump keeps the visitor at the same
// side. The engraved caption travels with the page in landscape.
function land(i, el, control) {
  const frame = note.path[i];
  let top = frame.top;
  if (note.ledger && i === STUDIO) {
    top = afterTurn(top, el, null, () => ({ top: 8, bottom: innerHeight - 8 }), control);
  } else if (control && frame.extra && frame.block) {
    const b = frame.block;
    const y = control.getBoundingClientRect().bottom - b.getBoundingClientRect().top + b.scrollTop;
    top += clamp(y - b.clientHeight + 5, 0, frame.extra);
  }
  scrollTo({ top, behavior: 'instant' });
}
let was = 0;
if (still && !pinned) {
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) cancelAnimationFrame(was);
      else wake();
    },
    { signal },
  );
  addEventListener(
    'scroll',
    () => {
      if (!note.ready || document.hidden) return;
      cancelAnimationFrame(was);
      was = requestAnimationFrame(wake);
    },
    { passive: true, signal },
  );
  signal.addEventListener('abort', () => cancelAnimationFrame(was), { once: true });
}
addEventListener(
  'resize',
  () => {
    if (
      !cx.print ||
      (root.clientWidth === note.windowWidth && (root.clientHeight || innerHeight) === note.windowHeight)
    )
      return;
    const i = Math.round(note.uAim),
      control = i === STUDIO && readingApp(false, stops[i]);
    if (!layout()) return;
    if (!pinned) {
      land(i, stops[i], control);
      note.uNow = note.uAim = position();
    }
    tick(0.016);
    draw();
  },
  { signal },
);
// A book rolling through several apps before one frame has only
// one new plate to fit. Its metal stays on the same machine.
const off = apps.onFrame(({ app }) => {
  if (!note.ready) return;
  const studio = SIDES[STUDIO].live;
  if (studio) studio.show(app, still);
  note.textOf = '';
  if (note.ledger) fit();
  if (note.shown === STUDIO) note.again(1);
});
signal.addEventListener('abort', off, { once: true });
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
if (signal.aborted) throw signal.reason;
cx.tiles = cut.tiles(LETTERS, (px) => font(px, 700, body));
cx.cols = LETTERS.length + 1;
const row = (list) => [words.name, ...list].join('  ·  ');
cx.print = cut.print([row(small.posts), row(small.talks), row([])], body);
const restore = bookmark('.stop');
root.classList.add('js', 'lit');
layout();
restore(land);
if (!still && !pinned) recall(crease);
note.uAim = note.uNow = pinned ? clamp(+query.get('u') || 0, 0, stops.length - 1) : position();
tick(0.016);
if (pinned) {
  window.photograph(note.uNow, +(query.get('warm') || 40));
  done();
} else if (still) {
  window.world.run(2, 0.03);
  done();
} else {
  draw();
  done();
  whileVisible(loop, {
    signal,
    resume(now) {
      run.last = now;
    },
  });
  if (!sparse && note.shown === 0 && window.loading?.on)
    window.loading.wait(new Promise((r) => setTimeout(r, 30)).then(() => live(STUDIO)));
  else if (!sparse && note.shown === 0)
    whenIdle(
      () => {
        if (note.shown === 0) live(STUDIO);
      },
      { signal, fallback: 850 },
    );
}
