/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How much is drawn: full, light or still. _includes/level.html makes the first guess in the page's head. This corrects it by
// how the pictures really come, and only ever downwards.
//
//   import { level, watch } from './stage/levels.js';
//   level.now                          'full', 'light' or 'still'
//   level.on((now, was) => …)          told once for each step down, the moment it happens
//   const drawn = watch(gl);           call drawn(t) after each picture that shows movement, or drawn(t, true) when a
//                                      picture had to be skipped because the card was still busy
//
// A world that calls neither has only two levels and can't change in the middle. It is still looked at while somebody scrolls:
// when two such worlds were too slow here, the next one starts light. One heavy world alone says nothing about the device.
//
// It costs nothing to speak of: a subtraction for each picture, and one sort of thirty numbers twice a second.
const WINDOW = 500, // ms that are looked at together
  FEWEST = 4, // pictures in a window that says anything
  TOO_LONG = { full: 24, light: 45 }, // ms between two pictures, in the middle of a window
  SKIPPED = 1 / 3, // of a window's pictures
  FAIL = 3, // failures
  OF = 4, // in so many windows, for one step down
  PAUSE = 260, // a gap longer than this is a loading hitch or a rest, not a slow picture. Two in a row are slow
  CAPPED = 34; // ms: a browser that saves power gives 30 pictures a second to a strong machine as well
const STEP = { full: 'light', light: 'still' };

// The arithmetic alone, so that it can be tried with a made-up clock.
export function judge(now, step) {
  let last = null,
    long = 0,
    from = null,
    gaps = [],
    skipped = 0,
    fastest = CAPPED,
    windows = [];
  const clear = () => {
    from = null;
    gaps = [];
    skipped = 0;
  };
  function close() {
    const middle = [...gaps].sort((a, b) => a - b)[gaps.length >> 1];
    const most = Math.max(TOO_LONG[now], fastest * 1.45);
    if (gaps.length + skipped >= FEWEST || middle > WINDOW / FEWEST) {
      windows.push(middle > most || skipped > (gaps.length + skipped) * SKIPPED);
      if (windows.length > OF) windows.shift();
    }
    clear();
    if (windows.filter(Boolean).length < FAIL || !STEP[now]) return;
    windows = [];
    now = STEP[now];
    step(now);
  }
  // `t` in ms. After a rest the first gap doesn't count
  function drawn(t, skip = false) {
    if (skip) {
      skipped++;
      return;
    }
    if (last === null || t <= last) {
      last = t;
      from ??= t;
      return;
    }
    const gap = t - last;
    last = t;
    from ??= t - gap;
    if (gap > PAUSE && ++long < 2) return clear();
    if (gap <= PAUSE) long = 0;
    gaps.push(gap);
    if (gap > 4 && gap < fastest) fastest = gap;
    if (t - from >= WINDOW) close();
  }
  drawn.rest = () => {
    last = null;
    long = 0;
    clear();
  };
  return drawn;
}

const root = globalThis.document?.documentElement;
const asked = globalThis.location ? /[?&](quality|u)=/.test(location.search) : true; // a level asked for stays, and a held picture has no clock
const told = new Set();
let mine = false;

function remember(is, slow) {
  try {
    localStorage.setItem('level', JSON.stringify({ is, at: Date.now(), slow }));
  } catch {
    // no storage here: then the next world finds out by itself
  }
}
function kept() {
  try {
    return JSON.parse(localStorage.getItem('level')) ?? {};
  } catch {
    return {};
  }
}

export const level = {
  now: root?.getAttribute('data-level') ?? 'full',
  on(f) {
    mine = true;
    told.add(f);
    return () => told.delete(f);
  },
  // also for a world that knows by itself that it can't go on, say when the card gives up
  down(to = STEP[level.now]) {
    if (!to || to === level.now) return;
    const was = level.now;
    level.now = to;
    root?.setAttribute('data-level', to);
    root?.setAttribute('data-low-power', '');
    if (!asked) remember(to, []);
    for (const f of told) f(to, was);
  },
};

export function watch() {
  mine = true;
  if (asked || level.now === 'still') return Object.assign(() => {}, { rest() {} });
  return judge(level.now, (to) => level.down(to));
}

/* ---- the worlds with only two levels ---- */
// While the page moves, their pictures come as the browser gives them out. Nothing is kept running at rest.
if (root && !asked && level.now === 'full') {
  let going = false,
    until = 0;
  const look = judge('full', () => {
    removeEventListener('scroll', moved);
    until = 0;
    if (mine) return;
    const { is, at, slow = [] } = kept();
    const old = Date.now() - at > 2592e6;
    const names = [...new Set([...(old ? [] : slow), root.dataset.look ?? location.pathname])];
    remember(names.length > 1 ? 'light' : is === 'light' && !old ? is : 'full', names);
  });
  const tick = (t) => {
    if (document.hidden || mine || t > until) {
      going = false;
      look.rest();
      return;
    }
    look(t);
    requestAnimationFrame(tick);
  };
  function moved() {
    until = performance.now() + 150;
    if (going || mine) return;
    going = true;
    requestAnimationFrame(tick);
  }
  addEventListener('scroll', moved, { passive: true });
}
