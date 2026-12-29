/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One moment of the desk, and one picture of it.
import { state } from './state.js';
import { clamp, mix } from './kit/shape.js';
import { U, STYLES } from './pen.js';
import { band, q, reduced, still, pinned } from './page.js';
import { look, scene, ink, cam, D, L, Z, hero, dog, marks, G } from './stage.js';
import { eye, inkRT, aim, frameAt } from './view.js';
import { boxes, over, turnPage } from './writing.js';
import { where, goal } from './scrolling.js';
import { A } from './runner.js';
import { heroAuto } from './auto.js';
import { eraser } from './eraser.js';
import { blast, blasting } from './blast.js';
import { hand, net } from './pencil.js';
import { doing } from './dog.js';
import { listen } from './listen.js';
const { sin, cos, abs, max, min } = Math;

export const tick = (dt, show = true) => {
  if (show) turnPage();
  G.time += dt;
  D.t = still ? 3 : G.time;
  D.dt = dt;
  const t = G.time;
  look.time = t;
  U.uTime.value = still ? 3 : t;
  state.f = pinned.at ?? where();
  if (reduced) state.f = Math.round(state.f);
  const to = still || pinned.at != null || band ? state.f : goal();
  state.fc =
    still || pinned.at != null
      ? state.f
      : state.fc + (to - state.fc) * (1 - Math.exp(-dt * (to === state.f ? 9 : 4)));
  if (abs(to - state.fc) < 0.0004) state.fc = to;
  if (G.dirty || !G.ledges || G.at !== A.i) {
    G.dirty = false;
    G.at = A.i;
    G.ledges = Z.filter((z) => abs(z.i - A.i) <= 1).flatMap((z) => z.ledges);
  }
  for (const z of Z) {
    const on = abs(z.i - state.fc) < 1.05 || abs(z.i - A.i) < 1;
    z.seen ??= -1;
    if (abs(z.i - state.fc) < 0.62 && z.seen < 0) z.seen = 0;
    if (z.seen >= 0) z.seen += dt;
    if (on) z.tick?.(dt, G);
    if (show && abs(z.i - state.fc) < 1.05) z.picture?.();
    for (const d of z.art) {
      d.m.visible = on && !d.covered;
      // A held photograph can run for just two frames. Only an early
      // shot asks to see the pencil partway through the name.
      d.t = d.t0 != null ? d.t0 : still || (pinned.at != null && !q.has('early')) ? 1e6 : z.seen;
    }
  }
  if (A.gone) {
    hero.v = 0;
  } else if (hero.act?.stay && !still) hero.v = 0;
  else heroAuto(dt);
  if (hero.act) {
    // something he does for a moment, whatever else is going on
    Object.assign(hero, { pose: hero.act.pose, face: hero.act.f });
    if ((hero.act.t -= dt) < 0) hero.act = null;
  }
  state.lastF = state.f;
  const z = Z[A.i];
  hero.tear = z.tear?.(hero.x) ?? (z.i === 0 ? 0 : 1);
  {
    const h = z.height ? z.height(hero.x, hero.y) : hero.x < Z[0].right || z.i > 0 ? z.z : 0.02;
    hero.z += (h - hero.z) * (still || !hero.J ? 1 : min(1, dt * 14));
  }
  hero.lift = hero.pose === 'up' || hero.pose === 'down' ? 1 : 0;
  hero.look2 = [hero.face, 0];
  hero.step(dt);
  for (const r of L.ropes)
    if (A.rope !== r && hero.pose !== 'swing') {
      r.w += ((-30 / r.L) * sin(r.a) - r.w * 0.9) * dt;
      r.a += r.w * dt;
    }
  eraser(dt);
  blasting(dt);
  hand(dt);
  net(dt);
  doing(dt);
  listen(dt);
  if (show) {
    marks.send();
    draw(t);
  }
};
const draw = (t) => {
  const e = frameAt(state.fc),
    s = (G.shake = max(0, (G.shake || 0) - 0.04)) * 0.22;
  eye.x = e.x + sin(t * 71) * s;
  eye.y = e.y + cos(t * 63) * s;
  eye.w = e.w;
  if (band) {
    const m = max(0, 13.2 - eye.w / 2);
    eye.x = clamp((G.bx = mix(G.bx ?? hero.x, hero.x, still ? 1 : 0.03)), -m, m);
  }
  aim();
  D.light(eye.x, eye.y, t, max(eye.w, eye.w / cam.aspect) * 0.6);
  for (const f of [hero, dog]) {
    f.draw(still);
    f.place();
  }
  const r = look.r;
  const need = !!(STYLES[state.style].a[3] > 0 || STYLES[state.style].b[0] > 0 || blast);
  // Allocate the full chain on a fresh target. Pixel and wash styles also need it on the first frame of a change.
  if (need) inkRT.texture.generateMipmaps = true;
  r.setRenderTarget(inkRT);
  r.setClearColor(0, 0);
  r.clear();
  r.render(ink, cam);
  r.setClearColor(0, 1);
  r.setRenderTarget(null);
  if (!need) inkRT.texture.generateMipmaps = false;
  look.render(scene, cam);
  if (!band) {
    const here = Math.round(state.fc);
    for (const b of boxes) {
      over(b, abs(b.zone.i - state.fc) < 0.62);
      if (b.here !== (b.zone.i === here)) {
        b.here = b.zone.i === here;
        b.el.classList.toggle('here', b.here);
      }
    }
  }
};
