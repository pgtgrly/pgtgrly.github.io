/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One moment after the other: where the page is, what moves because of it, and the picture that comes of it.
import { early } from '../linking.js';
import { clamp } from '../kit/shape.js';
import words from '../words.js';
import {
  LAST,
  NAME,
  STUDIO,
  arrived,
  calm,
  canvas,
  now,
  phone,
  pin,
  query,
  root,
  settled,
  state,
  still,
  stop,
  time,
} from './now.js';
import { cam, look, scene, turnPlate } from './room.js';
import { N, P, box, current, kinds, sets, touch, unpack } from './set.js';
import { errands, pose, poseDog, rings, send, hops, carried } from './flight.js';
import { bookmark, readingApp } from '../reader.js';
import { apps } from '../apps.js';
import { bang, showApp, headRises, tip, tumble } from './falling.js';
import { sortAway, sortOut } from './sorting.js';
import { fit, pinTo, shoot, sway, topOf, where } from './view.js';
import { layPages, pages } from './booklet.js';
import { tiles, turnTiles } from './tiles.js';
import { act, landNow } from './doings.js';
import { minds } from './botch.js';
import { busy, enter, mind, there } from './dog.js';
import { loose, tidy } from './loose.js';
import { hands, pick, plateTurns, turnRound, whenMoved } from './hand.js';
import { paper } from './typing.js';
import { sound } from './sounds.js';
import { buttons } from './buttons.js';

let was = -1, // the stop a moment ago
  turn = 0,
  left = 0; // the stop whose builds have been tidied

// follow the page, not too fast: the bricks need their time in the air
function goOn(dt) {
  const go = where(),
    before = now.u,
    most = dt * Math.max(2.9, Math.abs(go - now.u) * 6);
  now.u = still || pin != null ? go : now.u + clamp((go - now.u) * (1 - Math.exp(-dt * 18)), -most, most);
  if (Math.abs(go - now.u) < 3e-4) now.u = go;
  if (now.u !== before) now.moved = true;
  if (arrived(0.04)) return;
  // the visitor has moved on: whatever was going on is over
  if (now.alt || now.fall) {
    if (now.fall) state.lit = 0;
    now.fall = null;
    state.head = null;
    sortAway();
    send(1.4, 0.5);
  }
  if (now.launch != null) landNow();
  const at = stop();
  if (at !== left) {
    for (let i = loose.length - 1; i >= 0; i--) loose.pop();
    tidy(sets[left]);
    left = at;
  }
}
const ease = (dt) => {
  now.hush = clamp(now.hush + (now.fall && !now.fall.only && now.fall.t > 0.5 ? 5 : -0.7) * dt);
  const k = now.alt ? 1 : 0;
  if (now.farK !== k) {
    now.farK = still ? k : clamp(now.farK + (Math.sign(k - now.farK) * dt) / 1.8);
    now.moved = true;
  }
  for (const a of ['x', 'y']) {
    const d = sway['t' + a] - sway[a];
    sway[a] = Math.abs(d) < 0.004 ? sway['t' + a] : sway[a] + d * (1 - Math.exp(-dt * 3));
  }
};
function place(dt) {
  if (now.fall) {
    tumble(dt);
    if (now.fall) poseDog();
  } else {
    const quiet =
        now.live && !now.moved && !now.trip && !now.held && !now.land && !hops.size && now.u === was,
      clicks = pose(quiet);
    if (clicks && (now.u !== was || now.trip)) sound.clicks(clicks);
  }
  was = now.u;
  turnTiles();
  errands(dt);
  touch();
}
export function tick(dt, show = true) {
  time.value += dt;
  goOn(dt);
  kinds(now.alt ? sets[LAST] : sets[now.u % 1 > 0.5 ? Math.ceil(now.u) : Math.floor(now.u)]);
  ease(dt);
  if (now.live) {
    act(dt);
    mind(dt);
    plateTurns(dt);
  } else there();
  minds(dt, [clamp(sway.x * 1.4 + (stop() === STUDIO ? -0.35 : 0), -1, 1), sway.y]);
  tiles(dt);
  if (now.trip) {
    now.trip.t += dt / now.trip.dur;
    now.moved = true;
  }
  headRises();
  if (now.trip?.t >= 1.05) now.trip = null;
  if (now.live || now.moved) {
    const all = now.moved || now.trip || now.fall || now.held || now.land || hops.size;
    place(dt);
    if (all || !(turn++ % (phone ? 3 : 2))) look.r.shadowMap.needsUpdate = true;
    now.fresh = true;
  }
  if (!show || !now.fresh || !now.W) return false;
  now.moved = now.fresh = false;
  turnPlate();
  shoot(clamp(now.u, 0, LAST));
  layPages();
  const s = stop();
  if (root.dataset.stop !== '' + s) {
    root.dataset.stop = s;
    sound.mood(s);
  }
  scene.updateMatrixWorld();
  look.render(scene, cam);
  return true;
}
export const redraw = () => {
  now.moved = true;
  tick(0.016);
};

/* frames. A slow machine gets a coarser picture, not a slower one */
let last = 0,
  slow = 0;
let pending = 0;
function schedule() {
  if (!pending && !document.hidden && pin == null && now.live) pending = requestAnimationFrame(frame);
}
function frame(t) {
  pending = 0;
  schedule();
  const raw = Math.max(0, t - last) / 1000;
  last = t;
  if (document.hidden) return;
  let rest = Math.min(raw, 0.25);
  for (; rest > 0.05; rest -= 0.05) tick(0.05, false);
  if (!tick(rest) || raw > 1.5) return;
  slow = raw > 1 / 38 ? slow + Math.min(raw, 0.5) : Math.max(0, slow - raw * 0.5);
  if (slow < 1.3 || look.scale <= 0.42) return;
  slow = -0.8;
  look.scale = Math.max(0.42, look.scale * 0.8);
  if (look.scale < 0.7) look.samples = Math.min(look.samples, 2);
  look.size(now.W, now.H, Math.min(devicePixelRatio, phone ? 2 : 1.75));
  redraw(); // a new size empties the canvas
}
const run = (n) => {
  for (let i = 0; i < n; i++) {
    now.moved = true;
    tick(0.05, n - i < 2);
  }
};
let measured = false;
const measure = (fonts = false) => {
  if (!canvas.clientWidth || !canvas.clientHeight) return;
  if (
    !fonts &&
    measured &&
    box &&
    canvas.clientWidth === now.W &&
    canvas.clientHeight === now.H &&
    innerWidth / innerHeight < 0.9 === now.tall
  )
    return;
  const at = Math.round(now.u);
  const keep = measured && pin == null && Math.abs(now.u - at) < 0.2;
  const appsInView = keep && at === STUDIO && readingApp(false);
  measured = true;
  if (innerWidth / innerHeight < 0.9 !== now.tall || !box) {
    unpack();
    showApp(apps.at, true);
    rings();
  }
  if (fit()) {
    pages();
    if (keep) scrollTo({ top: topOf(at, appsInView), behavior: 'instant' });
  }
};

/* the page opens: the name comes down brick by brick onto the plate, all but one */
function open() {
  const S = sets[NAME],
    b = S.hole;
  if (b < 0) return;
  state.opened = false;
  enter(b);
  pose();
  // whatever is above the first few rows is still up in the air
  for (let i = 0; i < N; i++)
    if (!S.spare[i] && !box.mine[i] && S.up[i] > S.box[3] * 0.3)
      P[i * 4 + 1] += 26 + S.up[i] * 0.9 + ((i * 7919) % 97) * 0.24;
  send(2.3);
}
async function start() {
  // The loose bricks can warm up while all the links are still on
  // paper. The text and its destination switch over in the same frame.
  if (early(look.r.getContext())) {
    unpack();
    showApp(apps.at, true);
    rings();
    look.size(innerWidth, innerHeight, Math.min(devicePixelRatio, phone ? 2 : 1.75));
    await look.warm(scene, cam);
  }
  const restore = bookmark('.act');
  root.classList.add('js');
  measure();
  restore((i, section, control) => scrollTo({ top: topOf(i, !!control), behavior: 'instant' }));
  now.u = where();
  whenMoved(redraw);
  hands();
  buttons(redraw);
  addEventListener('resize', () => {
    measure();
    if (!now.live) redraw();
  });
  if (document.fonts?.status === 'loading')
    document.fonts.ready.then(() => {
      if (!now.W) return;
      measure(true);
      if (!now.live) redraw();
    });
  document.addEventListener('visibilitychange', () => {
    last = performance.now();
    if (document.hidden) {
      cancelAnimationFrame(pending);
      pending = 0;
    } else schedule();
  });
  if (still)
    paper(
      calm
        ? [
            String(words.name || '')
              .split(' ')[0]
              .slice(0, 6)
              .toUpperCase(),
            '',
          ]
        : ['HELLO', 'WORLD'],
    );
  there();
  if (pin != null) return photo();
  if (now.live && now.u < 0.3) open();
  redraw();
  root.classList.add('lit');
  if (now.live) {
    last = performance.now();
    schedule();
  } else {
    let asked = 0;
    addEventListener(
      'scroll',
      () => {
        cancelAnimationFrame(asked);
        asked = requestAnimationFrame(redraw);
      },
      { passive: true },
    );
  }
}
/* for whoever takes pictures of this page, and for its tests */
function photo() {
  root.classList.add('lit');
  measure();
  canvas.style.transition = 'none';
  window.world = {
    run,
    look,
    state: () => ({
      u: now.u,
      turn: now.turn,
      falling: !!now.fall,
      flying: !!now.trip,
      loose: loose.length,
      busy: busy(),
      dog: { ...state.dog },
      settled: settled(),
    }),
    parts: state,
    now,
    bang,
    tip,
    turnRound,
    open,
    sort: sortOut,
    launch: () => (now.launch = 0),
    pick,
    current,
    carried,
    get n() {
      return N;
    },
    cam,
    scene,
  };
  window.photograph = (at, n = 20) => {
    pinTo(at);
    now.u = at;
    scrollTo({ top: topOf(Math.min(LAST, Math.round(at))), behavior: 'instant' });
    run(n);
    return [look.tris, look.calls];
  };
  run(+(query.get('warm') || 24));
  document.title += ' ready';
}
await start();
