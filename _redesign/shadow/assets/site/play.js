/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The play. A tap moves the lamp; the company does the rest. This file raises the cloth, changes the acts and keeps the pictures coming.
import { whileVisible } from './visible.js';
import { clamp, smooth as ease } from './kit/shape.js';
import { Light } from './light.js';
import { setRes } from './hide.js';
import { Puppet } from './puppet.js';
import { stick, valance } from './cast/frame.js';
import { crowd, moths } from './cast/crowd.js';
import { acts } from './acts.js';
import { stepSparks, litSparks } from './acts/common.js';
import { bookmark } from './reader.js';
import { pageTurns } from './page-turns.js';
import { Boards } from './boards.js';
import { lamp, moveLamp, flame } from './lamp.js';
import { hand, hop, land } from './hand.js';
import { Beat } from './drum.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';
import { apps } from './apps.js';

const lowPower = document.documentElement.hasAttribute('data-low-power');

const root = document.documentElement,
  canvas = document.querySelector('.cloth'),
  Q = new URLSearchParams(location.search),
  PIN = Q.has('u'),
  still = matchMedia('(prefers-reduced-motion: reduce)').matches || Q.has('still'),
  sections = [...document.querySelectorAll('.act')],
  sound = new Sound(plan),
  beat = new Beat(sound);
const PHONE = 832, // pixels: narrower than this, the words stand over the stage and not beside it
  FLOOR = -3.35, // where the company stands
  // an act goes and the next one comes in about a second and a half. A small device draws fewer of the big soft shadows between
  HURRY = lowPower ? 2.5 : 1,
  LEAVE = 1 / HURRY, // seconds to carry the company off
  COME = 1.1 / HURRY, // and to bring the next one on
  ROOM = 0.5, // how far everybody else must have gone before it comes
  LONGEST = 0.05, // no step in time is longer than this
  SLOW = 1 / 36, // seconds: pictures that take longer than this make the picture coarser
  COARSEST = 0.45;

// everything the acts may look at or change
const w = {
  t: 0,
  still,
  lamp: lamp(),
  flash: 0,
  quake: 0,
  hits: beat.hits,
  tap: null,
  hop: null,
  sparks: [],
  phone: false,
  floor: FLOOR,
  vw: 0,
  vh: 0,
  hx: 8, // half the width of the stage, in units. Its height is always 10
  /** A noise from a place on the stage. */
  say: (name, x = 0, o = {}) => !w.placing && sound.play(name, { pan: clamp(x / w.hx, -0.8, 0.8), ...o }),
};
let light, boards, border, flies;
let scale = 1, // how coarse the picture is
  tops = [],
  now = -1,
  onward = 1, // 1 down the page, -1 back up: which side they come from
  pin = +(Q.get('u') || 0);

/* ---------- the stage ---------- */
const put = (p) => {
  if (p && !p.tex && p.cv) light.upload(p);
  return p;
};
w.put = put;
w.need = (P) => {
  for (const n of P.list || []) put(n.piece);
  return P;
};
function view() {
  w.vw = canvas.clientWidth || innerWidth;
  w.vh = canvas.clientHeight || innerHeight;
  const density = Math.min(
    devicePixelRatio || 1,
    lowPower ? 1 : innerWidth < 800 ? 2 : 1.6,
    Math.sqrt((lowPower ? 8.4e5 : 3.2e6) / (w.vw * w.vh)),
  );
  light.size(w.vw, w.vh, density * scale);
  w.hx = light.half[0];
  w.phone = w.vw < PHONE && !matchMedia('(min-width:34rem) and (min-aspect-ratio:6/5)').matches;
}
function measure() {
  view();
  boards.fit(w.vh);
  tops = sections.map((s) => s.getBoundingClientRect().top + scrollY);
}
// the border at the top, behind the menu, and the people in front
function frame() {
  light.drop(border);
  const menu = document.querySelector('.top')?.offsetHeight || 44;
  border = put(valance(2 * w.hx * 100 + 40, Math.max(46, (menu * 1000) / w.vh + 21)));
  w.crowd = crowd(w, put);
}
/** The room an act has beside its board, or under it: from x0 to x1, up to top. k is how big a puppet can be. */
function room(i) {
  const b = boards.all[i],
    r = b.getBoundingClientRect(),
    on = (name) => sections[i].classList.contains(name),
    u = (px) => ((px / w.vw) * 2 - 1) * w.hx;
  if (w.phone || on('wide')) {
    const rest = parseFloat(getComputedStyle(b).top) + b.offsetHeight + 24;
    const lower = sections[i].dataset.act === 'studio' ? -1.8 : -1.35;
    return {
      x0: -w.hx,
      x1: w.hx,
      cx: 0,
      w: w.hx * 2,
      k: clamp((w.hx * 2) / 9.2, 0.5, 1),
      top: on('wide') && !w.phone ? 4.2 : Math.max(lower, 5 - (rest / w.vh) * 10),
      wide: on('wide'),
    };
  }
  const x0 = on('right') ? -w.hx : u(r.right) + 0.1,
    x1 = on('right') ? u(r.left) - 0.1 : w.hx;
  return { x0, x1, cx: (x0 + x1) / 2, w: x1 - x0, k: clamp((x1 - x0) / 9.6, 0.6, 1.08), top: 4.2 };
}

/* ---------- the acts ---------- */
const cast = (A) => A?.made?.all ?? [];
function rehearse(A) {
  if (A.made) return;
  A.made = A.make(w);
  cast(A).forEach(w.need);
}
function where() {
  if (PIN) return pin;
  const y = scrollY + innerHeight * 0.72;
  return Math.max(
    0,
    tops.findLastIndex((top) => y >= top),
  );
}
function go(i) {
  if (i === now) return;
  land(w);
  w.tap = null;
  w.lamp.until = 0;
  acts[now]?.leave?.(w);
  onward = i > now ? 1 : -1;
  const A = acts[i];
  if (now < 0 || still || PIN) for (const B of acts) B.on = B === A ? 1 : 0;
  now = i;
  w.side = sections[i].classList.contains('right') ? 1 : 0;
  w.S = room(i);
  rehearse(A);
  A.lay?.(w, A.made, w.S);
  A.t = 0;
  A.enter?.(w, A.made, w.S);
  sound.mood(i);
}
// Whoever is not wanted goes, from wherever they are. Whoever is wanted comes as soon as there is room, so a fast scroll leaves no queue behind it
function turn(dt, A) {
  let most = 0;
  for (const O of acts) {
    if (O === A || !O.on) continue;
    O.on = Math.max(0, O.on - dt / LEAVE);
    most = Math.max(most, O.on);
  }
  if (most < ROOM) A.on = Math.min(1, (A.on || 0) + dt / COME);
}
function advance(dt) {
  w.t += dt;
  const A = acts[now];
  beat.step(dt);
  moveLamp(w, dt, A);
  w.flash = Math.max(0, w.flash - dt * 2.6);
  w.quake = Math.max(0, w.quake - dt * 1.8);
  turn(dt, A);
  A.t += dt;
  A.play(w, A.made, dt, A.t, w.S);
  hop(w);
  for (const B of cast(A)) B.step?.(dt, w.t);
  for (const O of acts) if (O !== A && O.on > 0) for (const B of cast(O)) B.step?.(dt, w.t);
  boards.step(dt);
  w.crowd.step(w, dt);
  for (const m of flies) m.step(w, dt);
  stepSparks(w, dt);
}

/* ---------- one picture ---------- */
// Off the cloth an act is bigger, softer and fainter, and further to the side it goes to or comes from
function company(A) {
  if (!A.made || !A.on) return;
  const on = ease(0, 1, A.on),
    lift = (1 - on) * 4.2,
    aside = (1 - on) * w.hx * 0.8 * (A === acts[now] ? onward : -onward),
    fade = ease(0.02, 0.35, on);
  A.scene?.(w, A.made, fade, lift);
  for (const B of cast(A)) {
    const was = [B.lift, B.fade, B.x];
    B.lift += lift;
    B.fade *= fade;
    B.x += aside;
    B.draw(light);
    [B.lift, B.fade, B.x] = was;
  }
}
function paint(dt) {
  if (dt) advance(dt);
  light.lamp = flame(w.lamp);
  light.begin();
  for (const O of acts) if (O !== acts[now]) company(O);
  company(acts[now]);
  for (const m of flies) m.draw(light);
  boards.draw(w);
  light.draw(border, [0.01, 0, 0, -0.01, -w.hx - 0.2, 5], [0.05, 0, 0]);
  light.show(w.t, w.lamp.flicker, w.flash, -4.2);
  light.sparks(litSparks(w));
  light.front();
  w.crowd.draw(light, w);
  light.end(w.t, 0);
}

/* ---------- keeping going ---------- */
let turns;
function resized() {
  if (!innerWidth || !innerHeight) return;
  const { hx, phone } = w;
  measure();
  turns?.fit();
  if (Math.abs(hx - w.hx) > 0.01) frame();
  acts.forEach((A, i) => A.made && A.lay?.(w, A.made, room(i)));
  w.S = room(now);
  // In the still performance there is no next frame to carry a puppet
  // from its old position to the new mark. Pose the company once without
  // moving the clock, triggering sound or replaying the entrance.
  if (still && (phone !== w.phone || Math.abs(hx - w.hx) > 0.01)) {
    const A = acts[now];
    w.placing = true;
    try {
      A.play(w, A.made, 0, A.t, w.S);
    } finally {
      w.placing = false;
    }
  }
  paint(still ? 0 : 0.001);
}
function forTests() {
  const run = (n) => {
    for (let i = 1; i < n; i++) advance(LONGEST);
    paint(0.016);
  };
  Object.assign(w, { run, acts, apps });
  window.world = w;
  window.photograph = (u, n = 30) => {
    pin = clamp(Math.floor(u), 0, acts.length - 1);
    scrollTo({ top: tops[pin], behavior: 'instant' });
    go(pin);
    w.S = room(now);
    acts[now].lay?.(w, acts[now].made, w.S);
    run(n);
    return [0, 0];
  };
  const warm = +(Q.get('warm') || 30);
  if (pin) window.photograph(pin, warm);
  else run(warm);
  document.title += ' ready';
}
// a slide show for whoever asked for no movement: one picture for each act
function slides() {
  let asked = 0;
  addEventListener(
    'scroll',
    () => {
      cancelAnimationFrame(asked);
      asked = requestAnimationFrame(() => {
        const i = where();
        if (i !== now) {
          go(i);
          for (let k = 0; k < 60; k++) advance(LONGEST);
        }
        paint(0);
      });
    },
    { passive: true },
  );
}
function perform() {
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
  let prepared = -1,
    pending = false;
  const prepare = () => {
    pending = false;
    if (document.hidden) return;
    prepared = now;
    const next = acts[now + 1];
    if (next && !next.made) rehearse(next);
  };
  let last = performance.now(),
    late = 0; // how long the pictures have been too slow
  const next = (t) => {
    const took = Math.max(0, t - last) / 1000;
    last = t;

    go(where());
    // Behind the loader nobody sees it, and the figures of the other acts are being cut
    (window.loading?.busy ? advance : paint)(clamp(took, 0.001, LONGEST));
    // Cut only the next cast during a quiet moment at this act.
    if (acts[now].on >= 1 && prepared !== now && !pending && acts[now].t > 0.8) {
      pending = true;
      idle(prepare);
    }
    if (took > 1.5 || window.loading?.busy) return;
    late = took > SLOW ? late + took : Math.max(0, late - took * 0.5);
    if (late > 1.5 && scale > COARSEST) {
      scale = Math.max(COARSEST, scale * 0.8);
      late = -1;
      view();
      paint(0); // a new size empties the canvas
    }
  };
  whileVisible(next, {
    resume(time) {
      last = time;
    },
  });
}

async function begin() {
  light = w.light = new Light(canvas, { keep: PIN });
  await light.ready;
  const { gl } = light,
    card = gl.getExtension('WEBGL_debug_renderer_info'),
    name = gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  if (/swiftshader|llvmpipe|software|basic render/i.test(name) && !still && !PIN) scale = 0.6;
  const dpr = Math.min(devicePixelRatio || 1, lowPower ? 1 : innerWidth < 800 ? 2 : 1.6);
  setRes(clamp(((innerHeight * dpr * scale) / 1000) * 1.08, 0.5, lowPower ? 1 : 1.7));
  Puppet.stick = put(stick());
  boards = new Boards(sections, light, put);
  w.shake = (by) => boards.shake(by);
  const restore = bookmark('.act');
  root.classList.add('lit', 'developing');
  measure();
  const reveal = (i, el, control) => {
    let y = tops[i];
    if (control) {
      const panel = boards.all[i];
      const bottom = control.getBoundingClientRect().bottom - panel.getBoundingClientRect().top;
      const margin = parseFloat(getComputedStyle(panel).marginTop);
      // Stop with the active arrow and the preceding link above the audience.
      y += Math.max(0, margin + bottom - innerHeight * 0.85);
    }
    scrollTo({ top: y, behavior: 'instant' });
  };
  restore(reveal);
  turns = pageTurns('.act', { reveal });
  frame();
  flies = moths(w, put);
  go(where());
  for (let i = 0; i < 60; i++) advance(LONGEST);
  paint(0.016);
  // The curtain is still down: cut the figures of every act. A weak phone cuts them one act ahead.
  if (window.loading?.on && !PIN && !lowPower)
    window.loading.wait(
      (async () => {
        for (let i = 0; i < acts.length; i++) {
          await new Promise((go_) => requestAnimationFrame(go_));
          if (!acts[i].made) rehearse(acts[i]);
          window.loading.to((i + 1) / acts.length);
        }
      })(),
    );
  if (PIN || still) root.classList.add('now');
  root.classList.remove('developing');
  hand(w, {
    act: () => acts[now],
    wake: () => still && requestAnimationFrame(() => paint(0.03)),
  });
  apps.onFrame((news) => {
    const act = acts[now];
    if (!act?.show || !act.made) return;
    // The cards are stacked in a common slot. Only the cast changes.
    act.show(w, act.made, news);
    if (still || PIN) paint(0.02);
  });
  addEventListener('resize', resized);
  canvas.addEventListener('webglcontextlost', () => {
    turns.dispose();
    root.classList.remove('lit');
  });
  document.fonts?.ready.then(resized);
  if (PIN) return forTests();
  if (still) return slides();
  perform();
}
const start = async () => {
  if (!innerWidth || !innerHeight) return addEventListener('resize', start, { once: true });
  try {
    await begin();
  } catch (e) {
    console.info(
      'The lamp would not light, so the page is showing its words alone.',
      String(e?.stack || e).slice(0, 1200),
    );
    if (PIN) document.title += ' ready';
    root.classList.remove('lit', 'developing');
    root.classList.add('flat');
  }
};
start();
