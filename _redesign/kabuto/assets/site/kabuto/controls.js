/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the visitor's hands do: the flame follows them, cords come loose under them, and most things answer when they are touched.
// Scrolling is never held back.
import * as T from '../kit/three.min.js';
import { V } from '../kit/geo.js';
import { clamp } from '../kit/shape.js';
import { cast } from '../words.js';

const BEND = 760; // the skirt with the name goes round a cylinder this size
const PULL = 30; // the most a cord comes out, in mm
const SPELL = 1600; // ms between two letters of a typed word

export function controls({ $$, cam, point, attend, tug, play, wake, blow, stop, points, silk, shop, still }) {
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

  let over = null,
    grab = null;
  const hover = (p) => {
    if (p === over) return;
    over?.near?.(false);
    over = p;
    over?.near?.(true);
    document.documentElement.classList.toggle('touchable', Boolean(p));
  };
  addEventListener('pointermove', (e) => {
    point(e);
    if (grab) {
      const by = clamp(Math.hypot(e.clientX - grab.px, e.clientY - grab.py) * 0.35 + 7, 0, PULL);
      tug(grab.x, grab.y, by);
      if (by > 15 && !grab.told) {
        grab.told = true;
        play('loose');
      }
    } else if (e.pointerType === 'mouse') {
      hover(free(e) ? under(e) : null);
      const s = free(e) && onSilk(e);
      if (s) tug(s.x, s.y, 2.6);
      document.documentElement.classList.toggle('silk', Boolean(s));
    }
    if (still) wake();
  });
  let down = null;
  addEventListener('pointerdown', (e) => {
    point(e);
    if (!free(e) || e.button) return;
    down = { x: e.clientX, y: e.clientY };
    const s = onSilk(e);
    if (s && e.pointerType === 'mouse') {
      grab = { ...s, px: e.clientX, py: e.clientY };
      tug(s.x, s.y, 9);
    }
  });
  const loose = (e) => {
    if (grab) {
      tug(grab.x, grab.y, 0);
      play('draw', { gain: grab.told ? 1 : 0.6 });
      grab = null;
    } else if (down && e.type === 'pointerup' && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 12) {
      const s = onSilk(e),
        p = under(e);
      if (s) pull(s);
      else p?.hit();
      if (still) wake();
    }
    down = null;
  };
  addEventListener('pointerup', loose);
  addEventListener('pointercancel', loose);
  // one cord comes loose by itself and is drawn tight again
  function pull(
    s = {
      x: (Math.random() - 0.5) * 460,
      y: silk() ? -silk().group.position.y + (Math.random() - 0.5) * 380 : -260,
    },
  ) {
    tug(s.x, s.y, PULL * 0.9);
    play('loose');
    setTimeout(() => {
      tug(s.x, s.y, 0);
      play('draw');
      wake();
    }, 620);
  }

  const DO = { pull: () => pull(), blow, light: () => shop()?.light() };
  for (const b of $$('[data-do]'))
    b.addEventListener('click', () => {
      DO[b.dataset.do]?.();
      wake();
    });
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
      li.addEventListener('pointerenter', look(true));
      li.addEventListener('pointerleave', look(false));
      li.addEventListener('focusin', look(true));
      li.addEventListener('focusout', look(false));
    });
  // both of them know their names
  let said = '',
    when = 0;
  addEventListener('keydown', (e) => {
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
    said = (e.timeStamp - when < SPELL ? said : '') + e.key.toLowerCase();
    when = e.timeStamp;
    const s = shop();
    if (!s || stop() !== 4) return;
    if (cast.robot && said.endsWith(cast.robot.toLowerCase())) s.wear();
    if (cast.dog && said.endsWith(cast.dog.toLowerCase())) s.bark();
    if (still) wake();
  });
}
