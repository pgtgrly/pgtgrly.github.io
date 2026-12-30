/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The tour follows the scroll, with a tap to make the little runner jump.
import { early } from './linking.js';
import { state } from './state.js';
import { setStyle } from './pen.js';
import { root, band, q, still, pinned } from './page.js';
import { loaded } from './faces.js';
import { look, tall, Z, hero, dog, D, plan, G, scene, cam, ink } from './stage.js';
import { W, fit } from './view.js';
import { bookmark, onRestart } from './reader.js';
import { measureBoxes, write, wrap } from './writing.js';
import { where, glide, stepOf } from './scrolling.js';
import { A } from './runner.js';
import { tick } from './moment.js';
import { pointer, page } from './pointer.js';
import { liveClock, run, later } from './clocks.js';

Object.assign(look.lens, {
  blur: 0.95,
  exposure: 0.98,
  vignette: 0.55,
  ao: [1.1, 0.85, 90],
  sat: 1.1,
  glow: 0.5,
  grain: 0.022,
  warm: 0.0,
  high: [1.015, 1, 0.985],
  low: [0.98, 1, 1.03],
});
G.style = () => state.style;
G.setStyle = (i) => {
  state.style = i;
  setStyle(0, i);
};

G.glide = glide;
G.step = (dt) => tick(dt, false);
const restoreTurn = onRestart(() => state.fc);
await loaded;
if (band) root.classList.add('js', 'set');
fit();
if (early(look.r.getContext())) {
  await Promise.all([
    look.warm(scene, cam, [D.cookie]),
    look.warm(ink, cam),
    look.warm(hero.scene, hero.cam),
    look.warm(dog.scene, dog.cam),
  ]);
}
const scrollDesk = (i) => scrollTo({ top: i * stepOf(), behavior: 'instant' });
// The words become part of the drawing only after the shaders are
// ready. Keep a link usable while they compile and restore its zone.
if (!band) {
  const restore = bookmark('#desk > section');
  root.classList.add('js', 'set');
  fit();
  measureBoxes();
  write();
  wrap();
  restore(scrollDesk);
  restoreTurn(scrollDesk);
  for (const listen of [pointer, page]) listen();
}
// The route follows the baselines of the newly laid-out lettering.
plan();
if (still && pinned.at == null) for (const z of Z) z.settle?.(G);
// he stands at the place of a part that shows it best
const place = (i) => {
  const z = Z[i];
  A.i = i;
  A.t = z.route.marks?.pose ?? z.marks.go;
  A.hop = A.run = null;
  hero.J = null;
  hero.shown = 1;
};
const lit = (more) => {
  root.classList.add('lit');
  window.world = { run, G, A, hero, ...more };
};
// for pictures: ?u=2 is the third part, as it looks after `warm` steps
const pictures = () => {
  const go = (u, n) => {
    pinned.at = state.fc = state.f = u;
    place(Math.round(u));
    // The opening tabs live in the document. Hold them at the same stop as the camera.
    if (!band) scrollDesk(u);
    if (q.has('early')) A.t = 0;
    for (const z of Z) if (Math.abs(z.i - u) < 1.1) z.settle?.(G);
    run(n);
    return [look.tris, look.calls];
  };
  go(pinned.at, +(q.get('warm') || 40));
  lit({ bang: () => G.bang(hero.x, hero.y) });
  window.photograph = (u, n = 20) => go(u, n);
  document.title += ' ready';
};
// reduced motion: a still picture of every part
const stills = () => {
  const show = () => {
    const i = Math.round(where());
    if (i !== A.i || !hero.J) place(i);
    run(3);
  };
  state.fc = where();
  place(band ? 0 : Math.round(state.fc));
  run(3);
  lit();
  const soon = () => {
    cancelAnimationFrame(state.queued);
    state.queued = requestAnimationFrame(show);
  };
  addEventListener('scroll', soon, { passive: true });
};
const live = () => {
  state.fc = where();
  const i = Math.round(state.fc);
  if (i) place(i);
  tick(0.016);
  lit();
  state.last = performance.now();
  liveClock();
};
if (pinned.at != null) pictures();
else if (still) stills();
else live();

addEventListener('resize', () => {
  if (!band && innerWidth < innerHeight * 0.92 !== tall) return startOver();
  fit();
  if (still || pinned.at != null) later();
  else if (W) tick(0.001);
});
