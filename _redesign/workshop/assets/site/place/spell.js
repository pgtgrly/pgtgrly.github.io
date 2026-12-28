/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The game's word, one block to an islet, floating over the workshop, and the big tube with the picture of whichever app is on.
import { GLYPH, distance } from '../kit/strokes.js';
import { draw } from '../marks.js';
import { P } from '../art/paints.js';
import { Sheet, clamp, hash, mix } from '../art/sheet.js';
import { SCREEN } from './shell.js';
import { crumb } from './tower.js';

const SIDE = 17; // a block is this wide

// one block on its bit of land, on a sheet of its own
function islet(letter, late, seed) {
  const sheet = new Sheet(30, 40);
  crumb(sheet, 15, 23, 12, 13, seed);
  const face = late ? [P.lamp, 5] : [P.cream, 5.4];
  const [wide, strokes] = GLYPH[letter.toUpperCase()] || GLYPH.O;
  const near = distance(strokes);
  for (let j = 0; j < SIDE; j++)
    for (let i = 0; i < SIDE; i++) {
      const corner = (i === 0 || i === SIDE - 1) && (j === 0 || j === SIDE - 1);
      if (corner) continue;
      const edge = i === 0 || j === 0 ? 1.4 : i === SIDE - 1 || j === SIDE - 1 ? -2 : 0;
      const [u, v] = [wide / 2 + (i - (SIDE - 1) / 2) / (SIDE - 8), 1 - (j - 3.5) / (SIDE - 8)];
      const ink = near(u, v) * (SIDE - 8) < 1.15;
      sheet.put(
        7 + i,
        7 + j,
        ink ? P.ink : face[0],
        ink ? 1.4 : face[1] + edge - j * 0.05,
        edge > 0 ? -0.4 : edge ? 0.5 : 0,
        -0.2,
      );
    }
  return sheet;
}

// a small sheet laid on another
export function lay(sheet, from, x, y, { u = 0, v = 0, w = from.w, h = from.h, by = 0 } = {}) {
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const k = ((v + j) * from.w + u + i) * 4;
      if (!from.px[k + 3]) continue;
      const to = sheet.at(x + i, y + j);
      if (to < 0) continue;
      sheet.px[to] = from.px[k];
      sheet.px[to + 1] = clamp(from.px[k + 1] / 32 + by, 0, 7.96) * 32;
      sheet.px[to + 2] = from.px[k + 2];
      sheet.px[to + 3] = 255;
    }
}

export class Word {
  constructor(w, { before, after }) {
    this.w = w;
    const n = after.length;
    const pitch = Math.min(27, (w.W - 20) / Math.max(1, n));
    const mid = w.tall ? w.x[1] + w.W / 2 : w.home.x + 34;
    const top = w.tall ? 30 : Math.max(5, w.home.y - 186 - 0.4 * Math.max(0, w.H - 300));
    this.blocks = [...after].map((letter, i) => {
      const late = i >= before.length;
      const spot = (k, count) => [
        mid + (k - (count - 1) / 2) * pitch - 15,
        top + Math.abs(k - (count - 1) / 2) ** 2 * 1.6,
      ];
      return {
        sheet: islet(letter, late, i + 3),
        late,
        seed: i * 2.1,
        first: spot(i, before.length),
        last: spot(i, n),
        stray: [mid + (hash(i, 4) - 0.5) * w.W * 0.55, top + 10 + hash(i, 9) * 84],
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
      };
    });
    this.reset();
  }

  goal(b, s) {
    const down = this.w.H + 30;
    if (!s.spelled) return [b.first[0], down]; // another app is on: they wait under the clouds
    if (s.bang?.loose) return b.late && s.bang.t < 0.7 ? [b.last[0], down] : b.stray;
    if (s.long) return b.last;
    return b.late ? [b.last[0], down] : b.first;
  }

  reset(s = { spelled: true, long: false }) {
    for (const b of this.blocks) {
      [b.x, b.y] = this.goal(b, s);
      b.vx = b.vy = 0;
    }
  }

  step(dt, s) {
    for (const b of this.blocks) {
      const [x, y] = this.goal(b, s);
      const pull = s.bang?.loose ? 5 : 16;
      b.vx = (b.vx + (x - b.x) * pull * dt) * Math.exp(-dt * (s.bang?.loose ? 2.2 : 4.4));
      b.vy = (b.vy + (y - b.y) * pull * dt) * Math.exp(-dt * (s.bang?.loose ? 2.2 : 4.4));
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }
  }

  draw(sheet, t, by) {
    for (const b of this.blocks)
      lay(sheet, b.sheet, Math.round(b.x), Math.round(b.y + Math.sin(t * 0.9 + b.seed) * 2.2), { by });
  }
}

// ---- the tube ----
export class Tube {
  constructor(w) {
    // the glass, as far as nothing has grown over it
    this.lamp = w.home.screen;
    this.mid = w.tall ? w.x[1] + w.W / 2 : w.home.x + 34;
    this.high = w.tall ? 62 : Math.max(39, w.home.y - 169);
    this.sky = new Map();
    this.glass = [...this.lamp.glass]
      .filter(([i]) => this.lamp.px.has(i))
      .map(([i, uv]) => [(i / 4) % w.sheet.w, Math.floor(i / 4 / w.sheet.w), ...uv]);
    this.pictures = new Map();
    this.roll = 0; // how far the picture has slipped, in screens
    this.fuzz = 0;
  }

  // which of the glass is lit for this app: its outline, small and square
  picture(app) {
    const key = app?.mark ?? app?.slug ?? '';
    if (!this.pictures.has(key)) {
      const c = Object.assign(document.createElement('canvas'), { width: SCREEN.w, height: SCREEN.h });
      const x = c.getContext('2d', { willReadFrequently: true });
      x.fillStyle = '#fff';
      if (app) draw(x, app, SCREEN.w / 2, SCREEN.h / 2, 42);
      else for (const u of [20, 34]) x.fillRect(u, 11, 8, 18); // nothing to show: the old computer just looks at you
      const px = x.getImageData(0, 0, SCREEN.w, SCREEN.h).data;
      c.width = c.height = 0;
      if (this.pictures.size >= 5) this.pictures.delete(this.pictures.keys().next().value);
      this.pictures.set(key, (u, v) =>
        u < 0 || u >= SCREEN.w ? 0 : px[((v % SCREEN.h) * SCREEN.w + u) * 4 + 3] / 255,
      );
    }
    return this.pictures.get(key);
  }

  // A second moon made of glowing pixels. Build the silhouette only once.
  moon(app) {
    if (this.sky.has(app)) return this.sky.get(app);
    const n = 82;
    const c = Object.assign(document.createElement('canvas'), { width: n, height: n });
    const x = c.getContext('2d', { willReadFrequently: true });
    draw(x, app, n / 2, n / 2, n - 6);
    const px = x.getImageData(0, 0, n, n).data;
    const lit = (u, v) => px[(v * n + u) * 4 + 3] > 112;
    const frame = new Sheet(n, n);
    const tone = app.motion === 'attract' ? P.lamp : app.motion === 'orbit' ? P.rose : P.glow;
    for (let y = 1; y < n - 1; y++)
      for (let u = 1; u < n - 1; u++) {
        const inside = lit(u, y),
          top = lit(u, y - 1) && lit(u - 1, y),
          bottom = lit(u, y + 1) && lit(u + 1, y);
        if (inside)
          frame.put(u, y, tone, !top ? 7 : !bottom ? 2.4 : 5.2 - y / n + hash(u, y) * 1.6, -0.6, -0.8);
        else if (lit(u, y - 1) || lit(u - 1, y)) frame.put(u, y, P.ink, 3);
      }
    c.width = c.height = 0;
    if (this.sky.size >= 5) this.sky.delete(this.sky.keys().next().value);
    this.sky.set(app, frame);
    return frame;
  }

  flare(sheet, t, app, since) {
    const fall = app.motion === 'pour',
      arc = app.motion === 'orbit',
      pull = app.motion === 'attract';
    const a = (1 - clamp(since / 0.48)) ** 3;
    const x = this.mid + (pull ? 43 * a : arc ? 25 * Math.sin(3 * a) : 0);
    const y = this.high + Math.sin(t * 1.3) * 2 - (fall ? 40 * a : 10 * a);
    lay(sheet, this.moon(app), Math.round(x - 41), Math.round(y - 41), { by: a * 2 });
    // Meteor tails run along the pull of the cartridge or tumble under gravity.
    for (let i = 0; i < 13; i++) {
      const f = (t * 0.4 + hash(i, 9)) % 1,
        side = i % 2 === 0 ? -1 : 1;
      const angle = f * Math.PI * 2;
      const u = arc ? 55 * Math.cos(angle) : side * (40 + (pull ? (1 - f) * 47 : hash(i, 3) * 39));
      const v = arc ? 41 * Math.sin(angle) : fall ? (f * f - 0.37) * 79 : (hash(i, 1) - 0.5) * 62;
      const ink = i % 3 ? P.glow : P.lamp;
      const light = 2 + 5 * Math.sin(Math.PI * f);
      sheet.put(x + u, y + v, ink, light);
      if (fall) sheet.line(x + u, y + v - 6 * f, x + u, y + v - 1, ink, light * 0.45);
      else if (pull) sheet.line(x + u + side, y + v, x + u + side * 6 * (1 - f), y + v, ink, light * 0.45);
      else if (arc)
        sheet.put(x + u + Math.sin(angle) * 1.4, y + v - Math.cos(angle) * 1.4, ink, light * 0.45);
    }
  }

  draw(sheet, t, { app, was }) {
    if (!this.lamp.on) return;
    const [now, old] = [this.picture(app), this.picture(was)];
    const slip = Math.round(this.roll * SCREEN.h);
    const frame = Math.floor(t * 14);
    const ink = app?.motion === 'attract' ? P.lamp : P.glow;
    for (const [x, y, u, v] of this.glass) {
      const at = v + slip;
      const shake = this.fuzz > 0 ? Math.round((hash(v, frame) - 0.5) * 9 * this.fuzz) : 0;
      const on = at < SCREEN.h && slip ? old(u + shake, at) : now(u + shake, slip ? at - SCREEN.h : at);
      const near = Math.hypot(u / SCREEN.w - 0.5, v / SCREEN.h - 0.5);
      const line = ((v + Math.floor(t * 6)) % 23 === 0 ? 0.6 : 0) + (v % 2 ? 0 : 0.4);
      const snow = this.fuzz > 0 && hash(u, v, frame) < this.fuzz * 0.6 ? 2.6 : 0;
      const bar = slip && Math.abs(at - SCREEN.h) < 2 ? -3 : 0;
      sheet.put(x, y, ink, clamp(mix(0.5, 5.8, on) + line + snow + bar - near * 1.4, 0, 7));
    }
  }
}
