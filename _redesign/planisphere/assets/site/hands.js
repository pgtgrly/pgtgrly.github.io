/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a visitor does with the sky: turn it, join two stars, set off the bomb, call Botch or Fetch, move the clock, point at a post.
import { clamp, TAU } from './kit/shape.js';
import { rad, mod, STARS } from './sky.js';
import { turned, flip, toDir } from './turns.js';
import { skyAt } from './when.js';
import { Lines, GR, put } from './lines.js';
import { $$, root, canvas, band, stops, still, fovAt, onSheet } from './stage.js';
import { U3 } from './stars.js';
import { S } from './views.js';
import { live, project, starAt } from './moment.js';
import { sign, boom } from './written.js';
import { shoot } from './crossing.js';
import { dial, clockOf, minutesOf, turnFor } from './tell.js';

const KEY = 'planisphere-lines', // where a visitor's own lines are kept
  MOST = 80, // of them
  REACH = 26, // pixels from a finger to a star
  JOINS = 900, // the brightest stars can be joined
  DRAG = 6; // pixels from which on a press is a drag

export const joined = [];
let from = null; // the star that waits for another one
let mine, wake, sound, crew;

const keep = () => {
  try {
    if (joined.length) localStorage.setItem(KEY, JSON.stringify(joined));
    else localStorage.removeItem(KEY);
  } catch {} // a visitor may not allow it
};
const kept = () => {
  try {
    return (JSON.parse(localStorage.getItem(KEY)) || []).slice(0, MOST);
  } catch {
    return [];
  }
};
export function redraw() {
  const o = [];
  for (const [a, b] of joined) put(o, U3[a], U3[b], [0, 0, 0, 0], GR.mine, 0, 1.15);
  if (from != null)
    for (let i = 0; i < 16; i++) {
      const p = (i / 16) * TAU,
        q = ((i + 1) / 16) * TAU;
      put(o, U3[from], U3[from], [Math.cos(p), Math.sin(p), Math.cos(q), Math.sin(q)], GR.mine, 0, 1.3);
    }
  mine.set(o);
}
export const drawMine = () => mine.draw();

/* ---------- a tap ---------- */
function onBomb(x, y) {
  if (sign.shape !== 'studio' || sign.app || sign.mixed < 0.8) return false;
  const [p, c] = [sign.spark, sign.middle].map((d) => project(live.last, turned(live.last.hand, d)));
  if (!p || !c) return false;
  const far = Math.hypot(x - (p[0] + c[0]) / 2, y - (p[1] + c[1]) / 2);
  return far < Math.hypot(p[0] - c[0], p[1] - c[1]) * 1.05;
}
function starNear(x, y) {
  let best = null,
    least = REACH;
  if (live.last.sun[2] > -0.1) return null;
  for (let i = 0; i < JOINS; i++) {
    const p = project(live.last, starAt(live.last, i));
    if (!p) continue;
    const d = Math.hypot(p[0] - x, p[1] - y) + STARS[i][2] * 1.5;
    if (d < least) {
      least = d;
      best = i;
    }
  }
  return best;
}
function join(star) {
  if (from === star) from = null;
  else {
    if (from != null) {
      const at = joined.findIndex((l) => l.includes(from) && l.includes(star));
      if (at < 0) joined.push([from, star]);
      else joined.splice(at, 1);
      keep();
    }
    from = star;
  }
  sound.play('star');
}
export function bang() {
  if (sign.blast || !boom()) return;
  sound.play('rocket');
  crew()?.startle();
  wake();
}
function tap(x, y) {
  const m = live.last,
    who = crew()?.at(m, x, y);
  if (who) {
    crew().call(who);
    sound.play(who === 'fetch' ? 'bark' : 'hello');
    return wake();
  }
  if (onBomb(x, y)) return bang();
  const star = starNear(x, y);
  if (star != null) join(star);
  else {
    from = null;
    const v = turned(flip(m.cam), toDir(...onSheet(x, y, fovAt(m.fov))));
    if (v[2] > 0.1 && shoot(v)) sound.play('sweep');
  }
  redraw();
  wake();
}

/* ---------- a pointer ---------- */
let hovered = 0;
function hover(e) {
  if (e.pointerType !== 'mouse' || live.t - hovered < 0.08) return;
  hovered = live.t;
  root.classList.toggle(
    'over',
    !!crew()?.at(live.last, e.clientX, e.clientY) || onBomb(e.clientX, e.clientY),
  );
}
function moved(e) {
  const { pt } = live;
  pt.x = e.clientX;
  pt.y = e.clientY;
  pt.on = 1;
  pt.at = live.t;
  const d = pt.down;
  if (!d) return hover(e);
  const dx = e.clientX - d.x,
    dy = e.clientY - d.y;
  d.far += Math.abs(dx) + Math.abs(dy);
  d.x = e.clientX;
  d.y = e.clientY;
  if (d.far < DRAG) return;
  root.classList.add('turning');
  live.idle = 0;
  const k = (2 * fovAt(live.last.fov)) / canvas.clientHeight / rad, // degrees to a pixel
    az = mod(live.last.az, 360),
    by = dx * k * (az > 90 && az < 270 ? 1 : -1) * 1.15;
  live.hand += by;
  live.vel = clamp(live.vel * 0.6 + by * 9, -40, 40);
  if (e.pointerType === 'mouse') live.tiltTo = clamp(live.tiltTo + dy * k, -26, 44);
  wake();
}
function pressed(e) {
  const mouse = e.pointerType === 'mouse',
    not = 'a, button, input, label' + (mouse ? ', p, li, h2, h3' : '');
  if (band || e.button || e.target.closest?.(not)) return;
  live.pt.down = { x: e.clientX, y: e.clientY, far: 0, words: !!e.target.closest?.('p, li, h2, h3') };
  live.vel = 0;
  live.pt.x = e.clientX;
  live.pt.y = e.clientY;
}
function released(e) {
  const d = live.pt.down;
  live.pt.down = null;
  root.classList.remove('turning');
  if (d && !d.words && d.far < DRAG && e.type === 'pointerup') tap(e.clientX, e.clientY);
  if (e.pointerType !== 'mouse') live.pt.at = live.t - 2;
}

/* ---------- the clock, and the posts ---------- */
function clock() {
  live.hand = turnFor(+dial.value - mod(minutesOf(clockOf(live.last.src)) - 720, 1440));
  live.vel = 0;
  live.idle = 0;
  wake();
}
// while a post is pointed at, the sky is the one it went up under
function goesBack(e) {
  const to = () => {
      const s = S[stops.indexOf(e.closest('[data-at]'))];
      live.turn = { ...skyAt(e.dataset.turn, s.lat, s.lon), place: s.place, on: true };
      if (still) live.turnK = 1;
      sound.play('sweep');
      wake();
    },
    off = () => {
      if (live.turn) live.turn.on = false;
      if (still) {
        live.turnK = 0;
        live.turn = null;
      }
      wake();
    };
  e.addEventListener('pointerenter', to);
  e.addEventListener('focusin', to);
  e.addEventListener('pointerleave', off);
  e.addEventListener('focusout', off);
}

// what: { wake: draw once more when nothing moves, sound, crew: gives Botch and Fetch once they are there }
export function begin(what) {
  ({ wake, sound, crew } = what);
  mine = new Lines();
  joined.push(...kept());
  redraw();
}
export function listen() {
  const quiet = { passive: true };
  addEventListener('pointermove', moved, quiet);
  addEventListener('pointerdown', pressed, quiet);
  addEventListener('pointerup', released);
  addEventListener('pointercancel', released);
  document.addEventListener('pointerleave', () => (live.pt.on = 0));
  dial?.addEventListener('input', clock);
  $$('[data-turn]').forEach(goesBack);
  $$('[data-boom]').forEach((b) => b.addEventListener('click', bang));
  $$('[data-clear]').forEach((b) =>
    b.addEventListener('click', () => {
      joined.length = 0;
      from = null;
      keep();
      sound.play('sweep');
      redraw();
      wake();
    }),
  );
}
