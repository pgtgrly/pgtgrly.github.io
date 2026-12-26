/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a hand does: turn the minute hand, wind the key, pull a rope, poke a letter, or one of the two on the roof.
import * as T from '../kit/three.min.js';
import { TAU } from '../kit/shape.js';
import { V } from '../kit/geo.js';
import { D } from './dials.js';
import { it } from './it.js';
import { nameL } from './name.js';
import { $, $$, HOUR, band, canvas, r, root, still } from './page.js';
import { L } from './places.js';
import { poke } from './roof.js';
import { rooms } from './rooms.js';
import { play, playAt } from './sound.js';
import { step } from './step.js';
import { clock, hm, tell } from './time.js';
import { go, place } from './tour.js';
import { cam } from './workshop.js';

const ray = new T.Raycaster();
const nd = new T.Vector2();
const plane = new T.Plane(V(0, 0, 1), 0);
const hit = V();
const spot = (x, y, z = 0.2) => {
  nd.set((x / it.W) * 2 - 1, 1 - (y / it.H) * 2);
  ray.setFromCamera(nd, cam);
  plane.constant = -z;
  return ray.ray.intersectPlane(plane, hit);
};
const over = (p, [x, y, R]) => Math.hypot(p.x - x, p.y - y) < R;
const minuteDial = [D[0].x, D[0].y, L.R * 1.1];
const winder = [L.key[0], L.key[1], L.key[2] * 1.15];
const inside = (p, R) => Math.abs(p.x - R.x) < R.w / 2 && Math.abs(p.y - R.y) < R.h / 2;

// what is under the finger
function zone(p) {
  if (!p) return null;
  if (it.u > 0.35 || band) {
    const R = it.u > 0.5 && rooms[Math.round(it.u) - 1];
    return R && inside(p, R) ? { room: R, x: p.x - R.x, y: p.y - R.y + R.h / 2 } : null;
  }
  if (over(p, minuteDial)) return { turns: 'minute', at: minuteDial };
  if (over(p, winder)) return { turns: 'key', at: winder };
  if (p.y > L.top) return { roof: true };
  const door = rooms.find((R) => inside(p, R));
  if (door) return { door };
  const letter = nameL.find((l) => Math.abs(p.x - l.position.x) < 0.8 && Math.abs(p.y - l.position.y) < 1.2);
  return letter ? { letter } : null;
}

/* ---- what happens then ---- */
const live = (s) => {
  const e = $('[data-live]');
  if (e) e.textContent = s;
};
const tug = (k) => {
  if (k) {
    rooms[k - 1].pv = -5;
    playAt('rope', rooms[k - 1].x);
  }
  go(k);
};
// the key winds the spring, and the clock plays its tune for it
export const wind = (a) => {
  it.power = Math.min(1, it.power + a);
  it.parade = Math.max(it.parade, 3 + it.power * 6);
  play('wind', { gap: 4 });
};
function turned(p) {
  const { drag } = it;
  const a = Math.atan2(p.x - drag.at[0], p.y - drag.at[1]);
  const by = a - drag.a - Math.round((a - drag.a) / TAU) * TAU;
  drag.a = a;
  if (drag.turns === 'minute') {
    it.offset += (by / TAU) * HOUR;
    root.classList.add('moved');
  } else if (by > 0) {
    it.keyTo -= by;
    drag.sum += by;
    if (drag.sum > 0.5) {
      drag.sum = 0;
      play('ratchet', { gap: 0.05 });
      wind(0.08);
    }
  }
}
function press(e) {
  if (e.target.closest?.('a,button,.on')) return;
  const p = spot(e.clientX, e.clientY);
  const z = zone(p);
  if (!z) return;
  if (z.turns)
    it.drag = { ...z, a: Math.atan2(p.x - z.at[0], p.y - z.at[1]), x: e.clientX, y: e.clientY, sum: 0 };
  if (z.roof) poke(p);
  if (z.door) tug(z.door.i + 1);
  z.room?.tap?.(z.x, z.y);
  if (z.letter) {
    z.letter.userData.vz += 5 * (r() < 0.5 ? -1 : 1);
    z.letter.userData.vy += 3;
    playAt('tap', p.x);
  }
  if (still) requestAnimationFrame(() => step(0.016));
}
function letGo(e) {
  const { drag } = it;
  it.drag = null;
  if (drag?.turns === 'key' && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) {
    it.keyTo -= Math.PI;
    play('ratchet');
    wind(0.3);
  }
  if (drag?.turns === 'minute') {
    tell();
    live(`The clock now says ${hm(clock())}.`);
  }
}
const backToNow = () => {
  it.offset = 0;
  root.classList.remove('moved');
  tell();
};
function follow(e) {
  it.mx = (e.clientX / innerWidth) * 2 - 1;
  it.my = (e.clientY / innerHeight) * 2 - 1;
  if (it.drag) turned(spot(e.clientX, e.clientY));
  else if (e.pointerType === 'mouse' && it.W) {
    const z = zone(spot(e.clientX, e.clientY));
    root.style.cursor = z ? (z.turns ? 'grab' : 'pointer') : '';
  }
}
export function listen() {
  addEventListener('pointermove', follow, { passive: true });
  addEventListener('pointerdown', press);
  addEventListener('pointerup', letGo);
  addEventListener('pointercancel', () => (it.drag = null));
  // a finger that turns something does not scroll the page
  canvas.addEventListener(
    'touchstart',
    (e) => {
      if (zone(spot(e.touches[0].clientX, e.touches[0].clientY))?.turns) e.preventDefault();
    },
    { passive: false },
  );
  addEventListener('focusin', (e) => {
    const job = e.target.closest?.('.job');
    const k = job ? +job.dataset.job : -1;
    const leaf = e.target.closest?.('.leaf');
    if (k < 1 || !leaf || !e.target.matches(':focus-visible')) return;
    const { top } = e.target.getBoundingClientRect();
    if (Math.abs(place() - k) > 0.3 || top < 60 || top > innerHeight - 90)
      go(k, e.target.offsetTop > innerHeight * 0.3 ? 1e4 : 0);
  });
  for (const a of $$('[data-rope], a[href="#top"], .skip'))
    a.addEventListener('click', (e) => {
      const skip = a.className === 'skip';
      const k = skip ? 1 : +(a.dataset.rope ?? 0);
      e.preventDefault();
      if (!k) backToNow();
      if (skip) {
        const h = $('.job[data-job="1"] h2');
        h.tabIndex = -1;
        h.focus({ preventScroll: true });
      }
      tug(k);
    });
  $('[data-now]').addEventListener('click', backToNow);
}
