/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A night village on floating islands, where the houses are the letters of a name. This starts it and keeps it going.
import { bookmark } from './reader.js';
import { whileVisible } from './visible.js';
import { apps } from './apps.js';
import { painter } from './run/gl.js';
import { PIN, START, WARM, calm, canvas, root, stops, $ } from './run/page.js';
import { plainPainter } from './run/plain.js';
import { fade, mark, measure, read, where } from './run/road.js';
import { Scene } from './run/scene.js';
import { touch } from './run/touch.js';

const say = JSON.parse($('#say').textContent);
const paint =
  (new URLSearchParams(location.search).has('nogl') ? null : await painter(canvas, { keep: PIN })) ||
  plainPainter(canvas);
const restore = bookmark();
const scene = new Scene(canvas, paint, say, apps.app);
const TICK = 1 / 30;

// the words' place, in the picture's own pixels, so that no islet floats behind them
const words = () => {
  const copy = document.querySelector('.seek .copy');
  if (scene.f.tall || !copy) return scene.search.keep(null);
  const { k, side } = scene.f;
  const box = copy.getBoundingClientRect();
  const x = scene.w.x[2] - side;
  scene.search.keep([
    x + box.left / k,
    (innerHeight - box.height) / 2 / k,
    x + box.right / k,
    (innerHeight + box.height) / 2 / k,
  ]);
};
const settle = () => {
  root.style.setProperty('--ground', `${Math.round((scene.w.ground + 92) * scene.f.k)}px`);
  const village = scene.w.village;
  root.style.setProperty('--street', `${Math.round((village.ground[0] + 32) * scene.f.k)}px`);
  root.style.setProperty('--village', `${Math.round((village.walk + 48) * scene.f.k)}px`);
  measure();
  words();
  fade();
};
// the words fade as the view moves on, and the stars behind them come back
const hush = () => {
  const { v, copy } = fade();
  if (!copy) return (scene.quiet = [0, 0, 0, 0, 0]);
  const box = copy.getBoundingClientRect();
  const { k } = scene.f;
  scene.quiet = [box.left / k, box.top / k, box.right / k, box.bottom / k, v];
};
const redraw = () => {
  if (calm) scene.lamps.step(1, true);
  hush();
  scene.draw();
};

root.classList.toggle('software', Boolean(paint.slow));
root.classList.add('lit', 'developing');
if (PIN) root.classList.add('now');
touch(scene, { redraw });
settle();
restore(read);

const go = (u) => {
  scrollTo({ top: mark(u), behavior: 'instant' });
  scene.jump(where(mark(u)));
  fade(mark(u));
};
const run = (n) => {
  for (let i = 0; i < n; i++) scene.step(TICK, where());
  hush();
  scene.draw();
};
window.world = { run, scene };
window.photograph = async (u, warm = WARM) => {
  go(u);
  await new Promise(requestAnimationFrame);
  run(warm);
  return `stop ${u}`;
};

// The small-screen island travels with the words. A wide one stands still
// while its caption scrolls. Keep the same switch in hand across the turn.
const row = $('#studio .apps-nav');
let resizing,
  turning = false,
  atStudio = false;
if (row && !PIN)
  new IntersectionObserver(([entry]) => {
    if (!turning) atStudio = entry.isIntersecting;
  }).observe(row);
addEventListener('resize', () => {
  turning = true;
  clearTimeout(resizing);
  resizing = setTimeout(() => {
    const turned = scene.f.vw !== canvas.clientWidth;
    if (!scene.f.same({ vw: canvas.clientWidth, vh: canvas.clientHeight })) scene.build();
    settle();
    if (turned && atStudio) {
      read(1, stops[1], row);
      scene.jump(1);
    }
    turning = false;
    redraw();
  }, 140);
});
document.fonts?.ready.then(() => (settle(), redraw()));

if (PIN) {
  go(START);
  run(WARM);
  await document.fonts?.ready;
  settle();
  go(START);
  run(WARM);
  root.classList.remove('developing');
  document.title += ' ready';
} else if (calm) {
  // no motion: the view goes straight to the nearest place, and changes only when that does
  let at = -1;
  const still = () => {
    hush();
    const to = Math.round(where());
    if (to === at) return;
    scene.jump((at = to));
    redraw();
  };
  addEventListener('scroll', still, { passive: true });
  still();
  root.classList.remove('developing');
  root.classList.add('ready');
} else {
  let last = 0;
  const every = paint.slow ? 90 : 0;
  scene.jump(where());
  // the lamps come on one after another when you arrive
  for (const lamp of scene.w.lamps.all) scene.lamps.turn(lamp, false);
  scene.lamps.step(1, true);
  scene.s.awake = 0;
  scene.sleep(false, { x: scene.cam });
  const loop = (now) => {
    if (now - last < every || document.hidden) return;
    const dt = Math.min(0.1, Math.max(0, now - last) / 1000);
    last = now;
    scene.step(dt, where());
    hush();
    scene.draw();
  };
  redraw();
  root.classList.remove('developing');
  whileVisible(loop, {
    resume(time) {
      last = time;
    },
  });
  root.classList.add('ready');
}
