/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A dig as long as the page, seen from straight above. One pixel of the page is one unit; the ground, the finds and the paper tags all share it.
import { compileScene } from './linking.js';
import * as T from './kit/three.min.js';
import { clamp, mix } from './kit/shape.js';
import { loaded } from './faces.js';
import { bookmark, afterTurn, readingApp } from './reader.js';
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
    const act = b.dataset.do;
    DO[act]?.();
    // The recovered enamel, brush sweep and dinosaur have a still pose.
    // Only a live fuse has to advance to the aftermath of the explosion.
    if (still && act === 'bomb' && !dig.word?.mark && dig.bom.gone > 1) burst = true;
    wake();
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
let burst = false,
  repaint = 0;
const stillFrame = () => {
  repaint = 0;
  if (!dig.ready || document.hidden) return;
  if (burst) {
    burst = false;
    // Advance the cast and scattered letters, leaving the expensive
    // height map and lighting until the last frame.
    for (let i = 0; i < 29; i++) tick(0.06, 0.06, false);
  }
  tick(0.03);
  draw();
};
function wake() {
  if (!dig.ready || document.hidden) return;
  if (still) {
    if (!repaint) repaint = requestAnimationFrame(stillFrame);
    return;
  }
  if (dig.asleep && !pinned) {
    dig.asleep = false;
    dig.last = performance.now();
    requestAnimationFrame(loop);
  }
}
dig.wake = wake;
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) wake();
});
// Dig and text use the same page coordinates. Save the old stop before
// the browser clamps its scroll offset to the much shorter landscape page.
let map = [],
  readY = 0;
const remember = () => {
  const y = scrollY;
  map = stops.map((s) => {
    const b = s.getBoundingClientRect();
    return { top: y + b.top, height: b.height };
  });
  readY = y;
};
const refit = () => {
  const line = readY + dig.H / 3;
  let i = Math.max(
    0,
    map.findLastIndex((s) => s.top <= line),
  );
  const tag = dig.tagged.find((g) => g.el.classList.contains('next'));
  if (tag && readingApp(false) && tag.y + tag.h / 2 > readY && tag.y - tag.h / 2 < readY + dig.H)
    i = stops.findIndex((s) => s.contains(tag.el));
  if (i < 0 || !map[i]) return;
  const box = stops[i].getBoundingClientRect(),
    f = clamp((line - map[i].top) / Math.max(1, map[i].height));
  const target = scrollY + box.top + f * box.height - innerHeight / 3;
  scrollTo({ top: afterTurn(target, stops[i]), behavior: 'instant' });
};
const settle = () => {
  if (still) {
    dig.opens.fill(1e6);
    land.u_cover.value.fill(0);
    const count = lite ? (pinned ? 6 : 3) : 12;
    for (let i = 0; i < count; i++) dig.G.settle(0.001, 0, dig.D, 2);
  }
  tick(0.02);
  draw();
};
dig.wait = 0;
const again = () => {
  if (!dig.ready || !root.clientWidth || !innerHeight) return;
  clearTimeout(dig.wait);
  if (!pinned && dig.W !== root.clientWidth) refit();
  dig.wait = setTimeout(() => {
    if (root.clientWidth === dig.W && Math.abs(document.body.scrollHeight - dig.D) < 2) {
      // Only the browser bars moved. Keep the excavation, its finds
      // and its textures. Resize the view if the buffer no longer covers it.
      if (innerHeight === dig.H) return;
      dig.H = innerHeight;
      if (dig.H > dig.CH || dig.H < dig.CH * 0.68) size();
      wake();
      return;
    }
    if (layout()) {
      remember();
      settle();
    }
  }, 160);
};
addEventListener('resize', again);
addEventListener(
  'scroll',
  () => {
    if (root.clientWidth === dig.W) readY = scrollY;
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
const restore = pinned ? null : bookmark();
root.classList.add('js', 'lit', 'developing');
root.classList.toggle('still', still);
layout(true);
restore?.();
remember();
const { mBed, mInit, mSettle, mHand, mCopy } = dig.G;
const [texture] = await Promise.all([
  noisePicture(r, [mBed, mInit, mSettle, mHand, mCopy, mTall, mCast, mHeights, mReach, mLight]),
  compileScene(r, scene, cam),
  compileScene(r, air, cam),
]);
land.uNz.value = texture;
if (still) land.u_cover.value.fill(0);
bake();
dig.G.begin();
settle();
root.classList.remove('developing');
done();
if (pinned) {
  photograph(+q.get('u'), +(q.get('warm') || 45));
} else if (!still) wake();
again();
addEventListener('load', again);
