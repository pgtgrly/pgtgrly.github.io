/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's other apps. When one of them is on show the bomb sinks into its plinth, and the app's picture goes up there instead,
// out of blocks. Going from one to the next, the blocks fly over and find new places. The bomb is back when its own app is.
import { clamp, mix, smooth, TAU } from '../kit/shape.js';
import { draw } from '../marks.js';
import { decorate, face, casing } from './workshop.js';

const GRID = 23; // blocks to a side
const SIZE = 0.28; // of one block
const FULL = 0.5; // how much of its square the outline must fill for a block to stand there
const FLIGHT = 0.8; // seconds a block is in the air
const LATE = 0.6; // seconds between the first block off and the last
const SINK = 0.5; // seconds the bomb takes to go down

export const newCrest = ([x, y, z]) => ({
  x,
  y,
  z,
  app: null,
  was: [],
  to: [],
  air: [], // where each block is while they fly
  t: 99,
  wave: -9,
  turns: 0,
  still: false,
  clock: 0,
});

// an app's outline, as the squares of a grid that it fills
const kept = new Map();
let ctx;
function squares(app) {
  if (kept.has(app)) return kept.get(app);
  if (!ctx) {
    const c = Object.assign(document.createElement('canvas'), { width: GRID * 8, height: GRID * 8 });
    ctx = c.getContext('2d', { willReadFrequently: true });
  }
  ctx.clearRect(0, 0, GRID * 8, GRID * 8);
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
  const low = Math.min(...out.map((p) => p[1])),
    high = Math.max(1, Math.max(...out.map((p) => p[1])) - low);
  for (const [i, tile] of out.entries()) {
    tile[1] -= low;
    tile.tone = face(app.motion, tile[1] / high, tile[0] / GRID + 0.5, i);
    tile.side = casing(app.motion);
    tile.x = tile[0] * SIZE * Math.SQRT1_2;
    tile.y = tile[1] * SIZE;
    tile.z = -tile.x;
  }
  if (kept.size >= 8) kept.delete(kept.keys().next().value);
  kept.set(app, out);
  return out;
}

export function showApp(life, app, featured) {
  const q = life.crest,
    b = life.bomb,
    w = life.word;
  if (!b.away && featured) return;
  const next = featured || !app ? [] : squares(app);
  // the next ones start from where the blocks are at this moment, also when they were still in the air
  q.was = q.t < FLIGHT + LATE && !q.still ? q.air : q.to;
  q.to = next;
  q.t = 0;
  q.app = featured ? null : app;
  q.clock = performance.now();
  q.wave = -9;
  q.turns = 0;
  if (featured) {
    // Lift it straight back out of the plinth while the blocks scatter.
    // It can take a tap even before the last block has fallen.
    b.away = false;
    b.size = 1;
    b.high = b.fall = 0;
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
  if (q.still) {
    q.was = [];
    q.t = 4;
    b.sunk = w.away = featured ? 0 : 1;
    b.size = featured ? 1 : 0;
    b.high = b.fall = 0;
  }
  life.say('blocks', q.x, q.z);
  life.duo.notice();
}
// a tap sends a wave through the picture
export function ripple(life) {
  life.crest.wave = life.t;
  life.crest.turns++;
  life.say('blocks', life.crest.x, life.crest.z, { gain: 0.6 });
}

// where a block stands: the picture turns its face to you, as the sign behind it does
export function crest(life, dt, t) {
  const q = life.crest,
    b = life.bomb,
    p = life.pen;
  const age = q.live && q.clock ? Math.max(0, (performance.now() - q.clock) / 1000 - q.t) : 0;
  const turn = (b.away ? 1 : -1) * Math.max(dt, age);
  b.sunk = clamp(b.sunk + turn / SINK);
  if (b.away && b.sunk >= 1) b.size = 0;
  life.word.away = clamp(life.word.away + turn);
  if (q.t > FLIGHT + LATE && !q.to.length) return;
  const was = q.t;
  q.t += dt;
  if (age > dt) q.t += age - dt;
  if (q.t >= FLIGHT + LATE && q.was.length) q.was = [];
  if (q.to.length) decorate(p, q, t, smooth(0.4, 1.2, q.t));
  const n = Math.max(q.was.length, q.to.length),
    flying = q.t < FLIGHT + LATE;
  if (flying) q.air = [];
  for (let i = 0; i < n; i++) {
    const h = (i * 0.61803) % 1,
      A = q.was[i],
      B = q.to[i],
      from = LATE * (0.75 * (B ? (B[0] / GRID + 0.5 + B[1] / GRID) / 2 : h) + 0.25 * h),
      k = clamp((q.t - from) / FLIGHT),
      e = smooth(0, 1, k),
      up = k < 1 ? Math.sin(Math.PI * k) : 0;
    if (B && k >= 1 && was - from < FLIGHT && dt && i % 9 === 0) life.say('tile', q.x, q.z, { i, gain: 0.3 });
    let x, y, z, s;
    if (B && k >= 1) {
      x = q.x + B.x;
      y = q.y + B.y;
      z = q.z - B.x;
      s = 1;
    } else if (A && B) {
      x = q.x + mix(A.x, B.x, e) + up * 1.6 * Math.cos(h * TAU);
      y = q.y + mix(A.y, B.y, e) + up * (1 + 2 * h);
      z = q.z + mix(A.z, B.z, e) + up * (2 + 1.4 * Math.sin(h * TAU));
      s = mix(A.s ?? 1, 1, e);
    } else if (B) {
      // up out of the plinth, in a whirl
      const turn = h * TAU + k * 4,
        out = up * 2.2;
      x = q.x + B.x * e + Math.cos(turn) * out;
      y = q.y - 0.6 + (B.y + 0.6) * e + up * 1.2;
      z = q.z - B.x * e + Math.sin(turn) * out;
      s = smooth(0, 0.25, k);
    } else {
      // off, and down onto the ground
      const f = k * 1.15;
      x = q.x + A.x + Math.cos(h * TAU) * 3.4 * k;
      y = Math.max(1, q.y + A.y + 4 * f - 11 * f * f);
      z = q.z + A.z + (1 + Math.sin(h * TAU)) * 2.6 * k;
      s = (A.s ?? 1) * (1 - smooth(0.72, 1, k));
    }
    if (s <= 0.02) continue;
    const { side, tone } = B ?? A;
    if (flying) q.air.push({ x: x - q.x, y: y - q.y, z: z - q.z, s, side, tone });
    const since = q.still || t - q.wave > 1.2 ? -1 : t - q.wave - Math.hypot(x - q.x, y - q.y) * 0.09,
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
      .put('box', 0, 0, 0, S, S, 0.6 * s, side, 22)
      .put('box', 0, 0.04 * S, 0.31 * s, 0.9 * S, 0.9 * S, 0.06, tone, 26)
      .home();
  }
}
