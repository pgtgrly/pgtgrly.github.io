/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A dig as long as the page, seen from straight above. One pixel of the page is one unit; the ground, the finds and the paper tags all share it.
import { compileScene } from './linking.js';
import * as T from './kit/three.min.js';
import { clamp, mix } from './kit/shape.js';
import { loaded } from './faces.js';
import {
  $$,
  air,
  cam,
  mTall,
  mCast,
  mReach,
  mHeights,
  mLight,
  land,
  lite,
  pinned,
  q,
  r,
  root,
  scene,
  still,
  u,
} from './fossil/stage.js';
import { DO } from './fossil/doings.js';
import { dig } from './fossil/state.js';
import { draw, parts, size, tick } from './fossil/frame.js';
import { hand, strike, tap } from './fossil/hands.js';
import { hop, later } from './fossil/moves.js';
import { layout, bake } from './fossil/plan.js';
import { noisePicture } from './fossil/ground.js';
import { rise } from './fossil/beasts.js';
import { mood, sound } from './fossil/sound.js';

for (const b of $$('[data-do]'))
  b.addEventListener('click', () => {
    if (!dig.ready) return;
    DO[b.dataset.do]?.();
    // The enamel find is already posed. A full simulation here used to
    // run sixty extra sand passes before the button could be painted.
    if (still && !(b.dataset.do === 'bomb' && dig.word?.mark)) {
      for (let i = 0; i < 60; i++) tick(0.03);
      draw();
    } else wake();
  });
/* ---- running ---- */
dig.last = 0;
dig.slow = 0;
dig.fast = 0;
dig.asleep = true;
function loop(now) {
  if (document.hidden) {
    dig.asleep = true;
    return;
  }
  requestAnimationFrame(loop);
  const gap = Math.max(0, now - dig.last);
  dig.last = now;
  const dt = clamp(gap / 1000, 0.001, 0.034);
  if (gap < 1500 && dig.ready) {
    if (gap > 40) {
      dig.slow++;
      dig.fast = 0;
    } else {
      dig.fast++;
      if (dig.fast > 90) dig.slow = Math.max(0, dig.slow - 1);
    }
    if (dig.slow > 24 && dig.scale > 0.42) {
      dig.scale *= 0.84;
      dig.slow = 0;
      size();
    }
  }
  tick(dt, clamp(gap / 1000, 0.001, 0.13));
  draw();
  mood(Math.round(looking()));
  done();
}
function wake() {
  if (!dig.ready) return;
  if (still) {
    for (let i = 0; i < 2; i++) tick(0.03);
    draw();
    return;
  }
  if (dig.asleep && !pinned) {
    dig.asleep = false;
    dig.last = performance.now();
    requestAnimationFrame(loop);
  }
}
dig.wake = wake;
dig.show = () => {
  for (let i = 0; i < 30; i++) tick(0.03);
  draw();
};
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) wake();
});
dig.wait = 0;
const again = () => {
  if (!dig.ready) return;
  clearTimeout(dig.wait);
  dig.wait = setTimeout(() => {
    if (
      Math.abs(document.body.scrollHeight - dig.D) < 2 &&
      root.clientWidth === dig.W &&
      (dig.small || innerHeight === dig.H)
    )
      return;
    if (layout()) {
      if (still || pinned) for (let i = 0; i < 40; i++) tick(0.03);
      draw();
    }
  }, 160);
};
addEventListener('resize', again);
addEventListener(
  'scroll',
  () => {
    if (still && !pinned) wake();
  },
  { passive: true },
);
const done = () => {
  if (!dig.ready) {
    dig.ready = true;
    if (pinned) document.title += ' ready';
  }
};
const stops = $$('.stop');
// what the page is looking at, as a number: 0 is the first stop, 1.5 lies between the second and the third
const looking = () => {
  const m = stops.map((e, i) => {
    const b = e.getBoundingClientRect();
    return i ? b.top + b.height / 2 - dig.H / 2 : -scrollY;
  });
  const i = Math.max(
    0,
    m.findLastIndex((v) => v <= 0),
  );
  return i + (m[i + 1] ? clamp(-m[i] / (m[i + 1] - m[i])) : 0);
};
window.world = {
  r,
  parts,
  T,
  fit() {
    layout();
    dig.G.begin();
    this.run(40);
  },
  scene,
  u,
  hand,
  DO,
  strike,
  tap,
  rise,
  later,
  dig,
  hop,
  step(n, s = 0.034) {
    for (let i = 0; i < n; i++) tick(s);
  },
  run(n) {
    this.step(n);
    draw();
  },
  // where things are, for the tests
  state: () => ({
    u: looking(),
    stops: stops.length,
    word: dig.word && {
      out: dig.word.out,
      whole: dig.word.whole,
      order: dig.word.order,
      mark: !!dig.word.mark,
    },
    crew: { x: dig.crew.at.x, y: dig.crew.at.y, busy: !!dig.crew.at.work, burst: dig.crew.him.burst },
    bomb: { t: dig.bom.t, gone: dig.bom.gone, n: dig.bom.n },
    big: dig.big.state,
    sound: sound.on,
  }),
};
window.photograph = (v, warm = 40) => {
  const i = Math.floor(v),
    a = stops[Math.min(i, stops.length - 1)],
    b = stops[Math.min(i + 1, stops.length - 1)],
    m = (e) => {
      const c = e.getBoundingClientRect();
      return e === stops[0] ? 0 : c.top + scrollY + c.height / 2 - dig.H / 2;
    };
  scrollTo({ top: mix(m(a), m(b), v - i), behavior: 'instant' });
  window.world.step(warm);
  r.info.autoReset = false;
  r.info.reset();
  draw();
  const n = r.info.render.triangles + ' tris ' + r.info.render.calls + ' calls';
  r.info.autoReset = true;
  return n;
};
await loaded; // the letters on the tiles are cut from the page's own type
root.classList.add('lit', 'developing');
root.classList.toggle('still', still);
layout(true);
const { mBed, mInit, mSettle, mHand, mCopy } = dig.G;
const [texture] = await Promise.all([
  noisePicture(r, [mBed, mInit, mSettle, mHand, mCopy, mTall, mCast, mHeights, mReach, mLight]),
  compileScene(r, scene, cam),
  compileScene(r, air, cam),
]);
land.uNz.value = texture;
bake();
dig.G.begin();
if (still) {
  dig.opens = dig.opens.map(() => 1e6);
  land.u_cover.value.fill(0);
  dig.G.begin();
  for (let i = 0; i < (lite ? 6 : 40); i++) dig.G.settle(0.001, 0, dig.D, 2);
  tick(0.02);
  draw();
} else {
  tick(0.016);
  draw();
}
root.classList.remove('developing');
done();
if (pinned) {
  photograph(+q.get('u'), +(q.get('warm') || 45));
} else wake();
again();
addEventListener('load', again);
