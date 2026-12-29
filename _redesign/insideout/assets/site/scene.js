/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A cloth ball that turns inside out as you read: the bomb’s stitches, the clock, and how the page keeps up with it.
import { bookmark, readingApp } from './reader.js';
import { whileVisible } from './visible.js';
import { state } from './state.js';
import { point, shapeAt } from './turn.js';
import { min, max, floor, round, root, $, q, still, pin, clamp, LAST, tipAt } from './insideout.js';
import {
  canvas,
  readAt,
  lift,
  measure,
  short,
  leaves,
  sewn,
  stitch,
  band,
  soft,
  S,
  live,
  sound,
  W,
  H,
  R,
  tops,
  paint,
  fit,
  spin,
  dspin,
  dent,
  hand,
  at_,
  lean,
  drive,
} from './ball.js';
import { setBlown, clothOf, sparks } from './blast.js';
import { apps } from './apps.js';
import { step_, act } from './step.js';
import { show } from './draw.js';
import { say } from './hands.js';

if (!band) {
  $('[data-sew]').addEventListener('click', (e) => {
    state.sewTo = state.sewTo ? 0 : 1;
    e.currentTarget.setAttribute('aria-pressed', !!state.sewTo);
    e.currentTarget.textContent = state.sewTo ? 'Pull the thread out' : 'Check it';
    say(state.sewTo ? 'Sewing one thread right round the ball.' : '');
    if (!live) {
      state.sew = state.sewTo;
      say(state.sew ? 'One thread, sewn all the way round.' : '');
      tick(0);
    }
  });
  $('[data-inside]').addEventListener('click', (e) => {
    const i = min(LAST, floor(state.u + 0.02)),
      was = act();
    state.insideTo = state.insideTo ? 0 : 1;
    e.currentTarget.setAttribute('aria-pressed', !!state.insideTo);
    e.currentTarget.textContent = state.insideTo ? 'Come out' : 'Go inside';
    if (state.insideTo) {
      const a = i === LAST ? 5 : clothOf(i),
        b = i === LAST ? 5 : clothOf(i + 1);
      hand.ease = null;
      drive(a, b, was.a === a ? was.t : 0, 0.3, live ? 2.6 : 0.01);
      state.look = [0, 0];
      say('This is the inside, partway through the turn. Tap Come out to return.');
    } else {
      hand.ease = null;
      say('');
      drive(hand.a, hand.b, hand.t, 0, live ? -3 * -1 : 0.01);
      hand.v = -hand.t / (live ? 3 : 0.01);
    }
    if (!live) {
      state.inside = state.insideTo;
      hand.t = hand.to;
      tick(0);
    }
  });
  $('[data-turn]')?.addEventListener('click', () => {
    hand.ease = null;
    if (!live) {
      hand.on = !hand.on;
      Object.assign(hand, { a: 5, b: 5, t: 0.5, v: 0, from: state.u });
      tick(0);
      return;
    }
    drive(5, 5, 0.001, 1, 3.4);
  });
  $('[data-bang]').addEventListener('click', () => {
    if (state.bang || hand.on) return;
    if (!live) {
      setBlown(!state.blown);
      tick(0);
      return;
    }
    if (state.blown) {
      hand.ease = null;
      drive('boom', 2, 0.001, 1, 3, () => setBlown(false));
      return;
    }
    if (sewn()) {
      hand.ease = null;
      drive(2, 'boom', 0.001, 1, 2.45, () => setBlown(true));
      return;
    }
    state.bang = { t: 0 };
    sound.fuse();
  });
}
export let den = 0.45,
  pinned = pin,
  last = 0,
  lag = 0,
  good = 0;
const tick = (dt, see = true) => {
  step_(dt);
  if (see) {
    paint();
    show();
  }
};
const frame = (now) => {
  const raw = max(0, now - last) / 1000;
  last = now;
  if ((band && scrollY > canvas.offsetTop + H + 60) || !W) return;
  tick(clamp(raw, 0.001, soft ? 0.2 : 0.06));
  if (raw < 1.5) {
    if (raw > 0.028) {
      lag++;
      good = 0;
    } else {
      good++;
      lag = max(0, lag - 0.5);
    }
    if (lag > 16 && state.scale > (soft ? 0.3 : 0.5)) {
      state.scale = max(soft ? 0.3 : 0.5, state.scale * 0.82);
      lag = 0;
      fit();
      show(); // a new size empties the canvas
    } else if (good > 700 && state.scale < 1 && !soft) {
      state.scale = min(1, state.scale * 1.12);
      good = 0;
      fit();
      show();
    }
  }
};
await S.ready();
await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 400))]);
const restore = band ? null : bookmark('.act');
if (!band) root.classList.add('js');
if (!fit())
  await new Promise((go) => {
    const o = new ResizeObserver(() => {
      if (fit()) {
        o.disconnect();
        go();
      }
    });
    o.observe(canvas);
  });
restore?.((i, _act, target) => scrollTo({ top: readAt(i, target), behavior: 'instant' }));
if (!band) {
  lift();
  addEventListener('scroll', lift, { passive: true });
}
addEventListener('resize', () => {
  const i = Math.round(state.u);
  if (!fit()) return;
  if (!band && pin == null && leaves[i]) {
    scrollTo({ top: readAt(i, readingApp(false) ?? document.activeElement), behavior: 'instant' });
    lift();
  }
  if (!live || pin != null) tick(0);
});
if (!live)
  addEventListener(
    'scroll',
    () => {
      if (pin == null) requestAnimationFrame(() => tick(0));
    },
    { passive: true },
  );
if (!band) {
  setBlown(false);
  apps.onFrame(({ d }) => {
    state.bang = null;
    sparks.length = 0;
    setBlown(false);
    if (live) state.dwob = 5 * d;
    // The new words go to the page in this turn of the event loop.
    // Reprint just this leaf, including the words it shows in a fold.
    if (short) {
      measure(2);
      if (leaves[2].contains(document.activeElement))
        scrollTo({ top: readAt(2, document.activeElement), behavior: 'instant' });
    }
    stitch();
    if (!live || pin != null) tick(0);
  });
}
root.classList.add('lit');
tick(0.001);
if (pin == null) {
  if (live) {
    last = performance.now();
    whileVisible(frame, {
      target: band ? canvas : null,
      resume(time) {
        last = time;
      },
    });
  }
  if (still) document.title += ' ready';
} else {
  const run = (n = 1) => {
    for (let i = 0; i < n; i++) tick(0.05, i === n - 1);
    return S.tris();
  };
  window.world = {
    run,
    tick,
    S,
    hand,
    get u() {
      return state.u;
    },
    set u(v) {
      pinned = v;
    },
    spin,
    dent,
    get blown() {
      return state.blown;
    },
    setBlown,
    sewn(v) {
      state.sew = state.sewTo = v;
    },
    enter(v, a = 0, b = 1, t = 0.3, z = 0.45, y = 0, p = 0) {
      state.inside = state.insideTo = v;
      Object.assign(hand, { on: false, a, b, t });
      den = z;
      state.look = [p, y];
    },
    drive,
    bangNow() {
      state.bang = { t: 0 };
    },
    R: () => R,
    point,
    tipAt,
    shapeAt,
    lamp(x, y) {
      at_[0] = lean[0] = x;
      at_[1] = lean[1] = y;
    },
  };
  window.photograph = (v, warm = 8) => {
    pinned = v;
    hand.on = false;
    spin[0] = spin[1] = dspin[0] = dspin[1] = 0;
    const i = min(LAST, round(v));
    scrollTo({ top: tops[i] + (i ? 1 : 0), behavior: 'instant' });
    return run(max(1, warm));
  };
  photograph(pin, +(q.get('warm') || 6));
  setTimeout(() => {
    document.title += ' ready';
  }, 60);
}
