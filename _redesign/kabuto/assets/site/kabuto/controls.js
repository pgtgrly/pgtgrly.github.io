/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Tap a cord to loosen it or a mask to hear it speak.
import * as T from '../kit/three.min.js';
import { V } from '../kit/geo.js';

const BEND = 760; // the skirt with the name goes round a cylinder this size
const PULL = 30; // the most a cord comes out, in mm

export function controls({
  signal,
  $$,
  cam,
  attend,
  tug,
  play,
  wake,
  blow,
  stop,
  points,
  silk,
  shop,
  still,
}) {
  const ray = new T.Raycaster(),
    mouse = new T.Vector2(),
    c = V();
  const free = (e) => !e.target.closest?.('a, button, input, label, p, h1, h2, h3, li, nav');
  // the thing under the pointer: the nearest one whose ball it is over
  function under(e) {
    mouse.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
    ray.setFromCamera(mouse, cam);
    let best = null,
      far = Infinity;
    for (const p of points()) {
      if (p.active && !p.active()) continue;
      c.copy(p.where());
      const d = ray.ray.distanceToPoint(c),
        way = c.distanceTo(cam.position);
      if (d < p.radius && way + d < far) [best, far] = [p, way + d];
    }
    return best;
  }
  // where on the laced skirt the pointer is, in its own mm
  function onSilk(e) {
    const s = silk();
    if (!s) return null;
    mouse.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
    ray.setFromCamera(mouse, cam);
    const { origin: o, direction: d } = ray.ray,
      z = o.z + BEND,
      a = d.x * d.x + d.z * d.z,
      b = o.x * d.x + z * d.z,
      q = b * b - a * (o.x * o.x + z * z - BEND * BEND);
    if (q < 0) return null;
    const k = (-b - Math.sqrt(q)) / a,
      x = Math.atan2(o.x + d.x * k, z + d.z * k) * BEND,
      y = o.y + d.y * k - s.group.position.y;
    return y < 0 ? { x, y } : null;
  }

  addEventListener(
    'click',
    (e) => {
      if (!free(e)) return;
      const s = onSilk(e);
      if (s) pull(s);
      else under(e)?.hit();
      if (still) wake();
    },
    { signal },
  );
  let rethread;
  function release() {
    if (!rethread) return;
    clearTimeout(rethread);
    rethread = 0;
    tug(0, 0, 0);
  }
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) release();
    },
    { signal },
  );
  signal.addEventListener('abort', release, { once: true });
  // one cord comes loose by itself and is drawn tight again
  function pull(
    s = {
      x: (Math.random() - 0.5) * 460,
      y: silk() ? -silk().group.position.y + (Math.random() - 0.5) * 380 : -260,
    },
  ) {
    tug(s.x, s.y, PULL * 0.9);
    play('loose');
    clearTimeout(rethread);
    rethread = setTimeout(() => {
      rethread = 0;
      tug(s.x, s.y, 0);
      play('draw');
      wake();
    }, 620);
  }

  const DO = { pull: () => pull(), blow, light: () => shop()?.light() };
  for (const b of $$('[data-do]'))
    b.addEventListener(
      'click',
      () => {
        DO[b.dataset.do]?.();
        wake();
      },
      { signal },
    );
  // a talk or a post that is being read lights up its mask or its helmet
  for (const [n, list] of [
    [2, '.talks li'],
    [3, '.posts-list li'],
  ])
    $$(list).forEach((li, i) => {
      const look = (on) => () => {
        if (stop() === n) attend(on ? i : -1);
        if (on && n === 2) play('breath');
        if (still) wake();
      };
      li.addEventListener('focusin', look(true), { signal });
      li.addEventListener('focusout', look(false), { signal });
    });
}
