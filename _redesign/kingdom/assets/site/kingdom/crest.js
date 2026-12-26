/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's other apps. When one of them is on show the bomb sinks into its plinth, and the app's picture goes up there instead,
// out of blocks. Going from one to the next, the blocks fly over and find new places. The bomb is back when its own app is.
import { clamp, smooth, rng, TAU } from '../kit/shape.js';
import { draw } from '../marks.js';
import { C, mixc } from './colours.js';

const GRID = 23; // blocks to a side
const SIZE = 0.32; // of one block
const FULL = 0.5; // how much of its square the outline must fill for a block to stand there
const FLIGHT = 0.8; // seconds a block is in the air
const LATE = 0.6; // seconds between the first block off and the last
const SINK = 0.5; // seconds the bomb takes to go down
const BACK = 0.8; // seconds until it is dropped in again

export const newCrest = ([x, y, z]) => ({
  x,
  y,
  z,
  app: null,
  was: [],
  to: [],
  t: 99,
  wave: -9,
  seeds: rng(21),
});

// an app's outline, as the squares of a grid that it fills
const kept = new Map();
function squares(app) {
  const key = app.mark ?? '';
  if (kept.has(key)) return kept.get(key);
  const c = Object.assign(document.createElement('canvas'), { width: GRID * 8, height: GRID * 8 });
  const ctx = c.getContext('2d', { willReadFrequently: true });
  draw(ctx, app, GRID * 4, GRID * 4, GRID * 8.6);
  const px = ctx.getImageData(0, 0, GRID * 8, GRID * 8).data;
  const out = [];
  for (let j = 0; j < GRID; j++)
    for (let i = 0; i < GRID; i++) {
      let n = 0;
      for (let b = 0; b < 8; b++)
        for (let a = 0; a < 8; a++) n += px[((j * 8 + b) * GRID * 8 + i * 8 + a) * 4 + 3] > 127;
      if (n > 64 * FULL) out.push([i - (GRID - 1) / 2, GRID - 1 - j]);
    }
  const low = Math.min(...out.map((p) => p[1]));
  for (const p of out) p[1] -= low; // it stands on the plinth
  kept.set(key, out);
  return out;
}

export function showApp(life, app, featured) {
  const q = life.crest,
    b = life.bomb,
    w = life.word;
  if (!b.away && featured) return;
  const next = featured || !app ? [] : squares(app);
  // whatever is up there now, or was on its way, is where the next ones start from
  q.was = q.to;
  q.to = next;
  q.t = 0;
  q.app = app;
  if (featured) {
    b.away = false;
    b.size = 0;
    b.sunk = 0;
    b.high = 0;
    b.gone = life.t - 1.5 + BACK;
  } else if (!b.away) {
    b.away = true;
    b.lit = false;
    b.high = 0;
    b.fall = 0;
    if (w.state === 'fly') {
      w.state = w.next;
      w.t = 0;
    }
  }
  life.say('blocks', q.x, q.z);
  life.duo.notice();
}
// a tap sends a wave through the picture
export function ripple(life) {
  life.crest.wave = life.t;
  life.say('blocks', life.crest.x, life.crest.z, { gain: 0.6 });
}

// where a block stands: the picture turns its face to you, as the sign behind it does
const spot = (q, [i, j]) => [q.x + i * SIZE * Math.SQRT1_2, q.y + j * SIZE, q.z - i * SIZE * Math.SQRT1_2];
export function crest(life, dt, t) {
  const q = life.crest,
    b = life.bomb,
    p = life.pen;
  b.sunk = clamp(b.sunk + (b.away ? dt : -dt) / SINK);
  if (b.away && b.sunk >= 1) b.size = 0;
  life.word.away = clamp(life.word.away + (b.away ? dt : -dt) / 1);
  if (q.t > FLIGHT + LATE && !q.to.length) return;
  const was = q.t;
  q.t += dt;
  const n = Math.max(q.was.length, q.to.length);
  for (let i = 0; i < n; i++) {
    const h = (i * 0.61803) % 1,
      A = q.was[i],
      B = q.to[i],
      from = LATE * (0.75 * (B ? (B[0] / GRID + 0.5 + B[1] / GRID) / 2 : h) + 0.25 * h),
      k = clamp((q.t - from) / FLIGHT),
      e = smooth(0, 1, k),
      up = Math.sin(Math.PI * k);
    if (B && k >= 1 && was - from < FLIGHT && dt && i % 9 === 0) life.say('tile', q.x, q.z, { i, gain: 0.3 });
    let x, y, z, s;
    if (A && B) {
      const a = spot(q, A),
        c = spot(q, B);
      [x, y, z] = a.map((v, j) => v + (c[j] - v) * e);
      x += up * 1.6 * Math.cos(h * TAU);
      y += up * (1 + 2 * h);
      z += up * (2 + 1.4 * Math.sin(h * TAU));
      s = 1;
    } else if (B) {
      // up out of the plinth, in a whirl
      const c = spot(q, B),
        turn = h * TAU + k * 4,
        out = up * 2.2;
      x = q.x + (c[0] - q.x) * e + Math.cos(turn) * out;
      y = q.y - 0.6 + (c[1] - q.y + 0.6) * e + up * 1.2;
      z = c[2] * e + q.z * (1 - e) + Math.sin(turn) * out;
      s = smooth(0, 0.25, k);
    } else {
      // off, and down onto the ground
      const a = spot(q, A),
        f = k * 1.15;
      x = a[0] + Math.cos(h * TAU) * 3.4 * k;
      y = Math.max(1, a[1] + 4 * f - 11 * f * f);
      z = a[2] + (1 + Math.sin(h * TAU)) * 2.6 * k;
      s = 1 - smooth(0.72, 1, k);
    }
    if (s <= 0.02) continue;
    const since = t - q.wave - Math.hypot(x - q.x, y - q.y) * 0.09,
      hop = since > 0 && since < 0.5 ? Math.sin((since / 0.5) * Math.PI) * 0.55 : 0,
      S = SIZE * s;
    // a dark block with a bright face
    p.at(
      x + hop,
      y,
      z + hop,
      Math.PI / 4 + (k > 0 && k < 1 ? up * Math.PI * (h < 0.5 ? 1 : -1) : 0),
      1,
      up * 1.2 * (h - 0.5),
    )
      .put('box', 0, 0, 0, S, S, 0.6 * s, C.navy, 2)
      .put(
        'box',
        0,
        0.04 * S,
        0.31 * s,
        0.9 * S,
        0.9 * S,
        0.06,
        mixc(C.cream, C.gold, 0.3 * ((i * 0.37) % 1)),
        26,
      )
      .home();
  }
}
