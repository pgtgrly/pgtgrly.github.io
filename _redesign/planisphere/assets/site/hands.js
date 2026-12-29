/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tap can join two stars, light a fuse or call one of the studio pair.
import { TAU } from './kit/shape.js';
import { STARS } from './sky.js';
import { turned, flip, toDir } from './turns.js';

import { Lines, GR, put } from './lines.js';
import { $$, band, fovAt, onSheet } from './stage.js';
import { U3 } from './stars.js';

import { live, project, starAt } from './moment.js';
import { sign, boom } from './written.js';
import { shoot } from './crossing.js';
const KEY = 'planisphere-lines', // where a visitor's own lines are kept
  MOST = 80, // of them
  REACH = 26, // pixels from a finger to a star
  JOINS = 900; // only the brightest stars can be joined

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
function onMark(x, y) {
  if (sign.shape !== 'studio' || sign.mixed < 0.8) return false;
  const [p, c] = [sign.spark, sign.middle].map((d) => project(live.last, turned(live.last.hand, d)));
  if (!p || !c) return false;
  const scale = Math.hypot(p[0] - c[0], p[1] - c[1]);
  if (!sign.bomb) {
    const mid = project(live.last, turned(live.last.hand, sign.crest));
    return mid && Math.hypot(x - mid[0], y - mid[1]) < scale * 1.64;
  }
  const far = Math.hypot(x - (p[0] + c[0]) / 2, y - (p[1] + c[1]) / 2);
  return far < scale * 1.05;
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
      if (at < 0) {
        if (joined.length >= MOST) joined.shift();
        joined.push([from, star]);
      } else joined.splice(at, 1);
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
  if (onMark(x, y)) {
    if (sign.bomb) return bang();
    sign.blaze = live.t;
    sound.play('star');
    crew()?.glance();
    return wake();
  }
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

export function begin(what) {
  ({ wake, sound, crew } = what);
  mine = new Lines();
  joined.push(...kept());
  redraw();
}
export function listen(signal) {
  if (!band)
    addEventListener(
      'click',
      (e) => {
        if (!e.target.closest('a,button,p,li,h1,h2,h3,.now') && live.last.cam) tap(e.clientX, e.clientY);
      },
      { signal },
    );
  $$('[data-boom]').forEach((b) => b.addEventListener('click', bang, { signal }));
  $$('[data-clear]').forEach((b) =>
    b.addEventListener(
      'click',
      () => {
        joined.length = 0;
        from = null;
        keep();
        sound.play('sweep');
        redraw();
        wake();
      },
      { signal },
    ),
  );
}
