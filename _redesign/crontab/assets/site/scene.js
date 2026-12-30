/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The painted clock: where it starts, how it fits the window, and how fast it can go.
import { whileVisible } from './visible.js';
import { bang } from './jobs/stage.js';
import './clock/case.js';
import { D } from './clock/dials.js';
import { listen, wind } from './clock/hands.js';
import { it } from './clock/it.js';
import { band, canvas, phone, pinned, q, root, still, tall } from './clock/page.js';
import { rooms } from './clock/rooms.js';
import { step } from './clock/step.js';
import { refire, weld } from './clock/stuffs.js';
import { tell } from './clock/time.js';
import { stand } from './clock/tour.js';
import { sizes } from './clock/words.js';
import { bookmark, onRestart } from './reader.js';
import { reprint, unprint } from './kit/press.js';
import { releaseSigns } from './jobs/signs.js';
import { apps } from './apps.js';
import { outline } from './marks.js';
import { cam, look, scene, soft } from './clock/workshop.js';

let lost = false;
// A quarter turn can clamp the scroll offset before the resize event.
// Save the room the visitor saw, measured against the previous dial.
const restart = !band && !pinned && onRestart(() => it.u);
weld();
const words = () => {
  if (band || lost) return;
  sizes();
  if (pinned) stand(it.pin);
};
function fit() {
  if (lost) return;
  it.W = canvas.clientWidth;
  it.H = canvas.clientHeight;
  if (!it.W || !it.H) return;
  if (!band && innerWidth < innerHeight * 0.95 !== tall) return void startOver();
  look.size(it.W, it.H, Math.min(devicePixelRatio, phone ? 2 : 1.75));
  cam.aspect = it.W / it.H;
  cam.updateProjectionMatrix();
  words();
}
// a machine that can't keep up gets fewer pixels, a little at a time
let slow = 0;
function adapt(raw) {
  if (document.hidden || raw > 1.5 || window.loading?.walking) return;
  slow = raw > 1 / 38 ? slow + Math.min(raw, 0.5) : Math.max(0, slow - raw * 0.5);
  if (slow < 1.3 || look.scale <= 0.42) return;
  slow = -1;
  look.scale = Math.max(0.42, look.scale * 0.8);
  if (look.scale < 0.7) look.samples = Math.min(look.samples, 2);
  fit();
}
let last = 0;
function frame(now) {
  if (lost) return;
  const raw = Math.max(0, now - last) / 1000;
  last = now;
  if (!(band && scrollY > it.H + 40)) {
    adapt(raw); // before the picture: a new size empties the canvas
    step(Math.min(0.05, raw), false, raw);
  }
}
const run = (n) => {
  if (lost) return;
  for (let i = 1; i < n; i++) step(0.05, true);
  step(0.016);
};

if (!band) {
  const stamp = document.querySelector('.pocket path');
  if (stamp) {
    function enamel({ app }) {
      // When there's no catalogue, keep a pair of brass hands in the pocket watch.
      stamp.setAttribute('d', app ? outline(app) : 'M17 31L22 24 50 44 79 19 84 24 57 49 61 54 55 61 49 55Z');
    }
    enamel(apps);
    apps.on(enamel);
  }
  tell();
}
fit();
addEventListener('resize', () => {
  fit();
  if (still) run(2);
});
document.fonts?.ready.then(words);
Object.assign(look.lens, { vignette: 0.85, sat: 1.1, glow: 0.8, grain: 0.02 });
look.lens.ao = soft && !pinned ? [0.5, 0.8, 60] : [0.55, 1.15, 80];
window.world = {
  run,
  get u() {
    return it.u;
  },
  bang: () => bang(true),
  tune: wind,
  rooms,
  D,
  look,
};
if (pinned || still) canvas.style.transition = 'none';
canvas.addEventListener('webglcontextlost', (event) => {
  event.preventDefault();
  const back = bookmark('.job');
  lost = true;
  unprint();
  releaseSigns();
  root.classList.remove('lit', 'away', 'night');
  back();
});
canvas.addEventListener('webglcontextrestored', (event) => {
  // The clock still knows its time. Only its enamel and reflections
  // were in the graphics context and must be made again.
  reprint(look.r);
  refire();
  look.envs.clear();
  it.envKey = '';
  it.night = null;
  it.seen = -9;
  const back = bookmark('.job');
  root.classList.add('lit');
  lost = false;
  fit();
  back((i, _, control) => stand(i, control));
  last = performance.now();
  run(2);
  event.preventDefault(); // The page is whole again. Keep its controls and camera in place.
});

/* held at one place, for photographs */
function pose() {
  root.classList.add('lit');
  words();
  run(+(q.get('warm') || 30));
  window.photograph = (to, n = 20) => {
    const v = Math.min(to, document.querySelectorAll('.job').length - 1);
    Object.assign(it, { pin: v, seen: -9 });
    if (!band) stand(v);
    run(n);
    return [look.tris, look.calls];
  };
  console.info('tris', look.tris, 'calls', look.calls);
  document.title += ' ready';
}
function unfold() {
  const restore = !band && bookmark('.job');
  root.classList.add('lit');
  if (band) return;
  words();
  let reading = false;
  restore((i, _, control) => {
    reading = !!control;
    stand(i, control);
  });
  // The selector on the plain page may have been used before the clock
  // module arrived. In that case the new reading position already wins.
  restart?.((i) => {
    if (!reading) stand(i, Math.round(i) === 2 ? document.querySelector('[data-step="1"]') : null);
  });
  listen();
}
// for a visitor who wants nothing to move: a new picture whenever the page has been scrolled
function rest() {
  unfold();
  run(30);
  let soon = 0;
  const update = () => {
    soon ||= requestAnimationFrame(() => {
      soon = 0;
      run(2);
    });
  };
  if (!band) addEventListener('scroll', update, { passive: true });
  apps.onFrame(() => run(2));
}
function go() {
  unfold();
  step(0.016);
  last = performance.now();
  whileVisible(frame, {
    target: band ? canvas : null,
    resume(time) {
      last = time;
    },
  });
}
if (look.r.getContext().getExtension('KHR_parallel_shader_compile')) await look.warm(scene, cam);
if (pinned) pose();
else if (still) rest();
else go();
