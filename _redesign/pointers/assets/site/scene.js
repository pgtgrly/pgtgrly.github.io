/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { whileVisible } from './visible.js';
import { prepared } from './linking.js';
// A tidal flat and one day on it. Scrolling walks you along the shore from a storm to the next sunrise.
import { gl, open, soft, clamp, mix, smooth, rng, picture, Sheet, cover, TAU } from './wild/gl.js';
import { Shore } from './wild/shore.js';
import { Beasts, KIND } from './wild/beasts.js';
import { Flock, LEAN, SIDE, seats } from './wild/flock.js';
import { DAY, grade } from './wild/day.js';
import { write, nameLines } from './kit/strokes.js';
import { before, game, tiles as spelt } from './speller.js';
import { apps } from './apps.js';
import { bookmark, readingApp } from './reader.js';
import { draw as emblem } from './marks.js';
import { font, loaded } from './faces.js';
await loaded;
const root = document.documentElement,
  $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  q = new URLSearchParams(location.search),
  pinned = q.has('u'),
  still = matchMedia('(prefers-reduced-motion: reduce)').matches || q.has('still'),
  title = document.title,
  FAR = 50,
  R = rng(7);
const canvas = $('.view');
open(canvas);
canvas.addEventListener('webglcontextlost', () => root.classList.remove('deep', 'lit'));
root.classList.toggle('calm', still);
const shore = new Shore(),
  B = new Beasts(4200),
  stops = $$('.stop'),
  texts = stops.map((s) => s.querySelector('.text')),
  N = stops.length;
const sceneA = new Sheet('four'),
  sceneB = new Sheet('four'),
  GRADE = grade();
await prepared(gl);
shore.prepare();
const restore = bookmark('.stop');
root.classList.add('deep');
const glyphs = (() => {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 128;
  const g = c.getContext('2d');
  g.font = font(104, 700);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  spelt.forEach(({ letter, i }) => g.fillText(letter, i * 128 + 64, 70));
  return picture(c);
})();
let W = 0,
  H = 0,
  K = 1,
  res = 1,
  slim = false,
  sideways = false,
  stale = true,
  reading = 0,
  viewport = innerWidth,
  tops = [],
  pos = 0,
  t = 0,
  last = 0,
  pending = 0,
  pace = 16,
  settle = 0,
  now = -1;
const cam = { x: 0, h: 10, f: 1, y: 0 };

/* ---- the light of the day ---- */
const VIEWS = () =>
  slim
    ? [
        { h: 10, f: 1.9, y: 0.1, z: 60, b: 0.4 },
        { h: 9, f: 1.02, y: -0.35, z: 15, b: 1.6 },
        { h: 2.4, f: 1.15, y: 0.2, z: 10, b: 3 },
        { h: 3, f: 1.2, y: 0.5, z: 9, b: 2.6 },
        { h: 3.4, f: 1.35, y: 0.2, z: 9, b: 2.4 },
        { h: 5, f: 1.3, y: 0.6, z: 90, b: 0.4 },
      ]
    : [
        { h: 10, f: 2.2, y: 0.17, z: 60, b: 0.9 },
        { h: 9, f: 1.5, y: -0.36, z: 14.5, b: 2.6 },
        { h: 2.2, f: 1.7, y: 0.3, z: 10, b: 5 },
        { h: 3, f: 1.6, y: 0.64, z: 8.5, b: 5 },
        { h: 3.4, f: 1.8, y: 0.32, z: 9, b: 4 },
        { h: 5, f: 1.6, y: 0.8, z: 90, b: 0.8 },
      ];
let views = [],
  ringAt = 0;
const rings = new Float32Array(40),
  ring = (x, z, amp = 1) => {
    const i = (ringAt++ % 10) * 4;
    rings[i] = x;
    rings[i + 1] = z;
    rings[i + 2] = 0;
    rings[i + 3] = amp;
  };

/* ---- who lives here ---- */
const LINES = nameLines({ narrow: false }),
  MANY = 2100,
  flock = new Flock(MANY + (soft ? 260 : 430), R),
  SKY = MANY;
let named = 0;
const back = (sx, sy) => {
  const v = views[0],
    F = v.f * H,
    z = (v.h * F) / Math.max(6, sy - v.y * H);
  return [((sx - W / 2) * z) / F, z, F];
};
function roost() {
  // the name, laid out on the picture and then found again on the sand
  const bird = sideways ? clamp(H / 34, 9, 15) : slim ? 12 : clamp(H / 38, 18, 25),
    T = write(LINES, { height: 1, gap: slim ? 0.4 : 0.3, lead: slim ? 1.32 : 1.28 }),
    top = H * (slim ? 0.165 : 0.235),
    w = W * (sideways ? 0.53 : slim ? 0.92 : 0.9),
    s = Math.min(w / (T.box.w + 0.1), (H * (slim ? 0.4 : 0.735)) / T.box.h),
    tall = slim ? Math.min(2, (H * 0.36) / (T.box.h * s)) : 1, // a phone has room for longer letters
    x0 = slim ? W / 2 : W * (sideways ? 0.028 : 0.05) + (T.box.w * s) / 2,
    y0 = top + (T.box.h * s * tall) / 2,
    thick = s * (slim ? 0.11 : 0.1),
    gap = bird * (slim ? 0.42 : 0.4),
    seg = [],
    low = Math.min(
      ...T.strokes
        .filter((_, i) => T.of[i] >= LINES[0].length)
        .flat()
        .map((p) => p[0]),
    ),
    shift = (-T.box.w / 2 - low + 0.02) * s;
  for (const [si, S] of T.strokes.entries())
    for (let i = 1; i < S.length; i++) {
      const a = S[i - 1],
        b = S[i];
      const dx = slim || T.of[si] < LINES[0].length ? 0 : shift;
      seg.push([x0 + a[0] * s + dx, y0 - a[1] * s * tall, x0 + b[0] * s + dx, y0 - b[1] * s * tall]);
    }
  const out = seats(seg, thick, gap, MANY);
  named = out.length;
  const spare = rng(3),
    box = texts[0].getBoundingClientRect();
  for (let i = 0; i < MANY; i++) {
    let px,
      py,
      k = 1;
    if (i < named) [px, py] = out[i];
    else {
      px = W * (spare() * 1.5 - 0.25);
      py = H * (0.19 + 0.8 * spare() ** 1.6);
      k = 0.8 + 0.3 * spare();
      if (slim) {
        py = H * (0.58 + 0.23 * (((i - named) * 0.618) % 1));
        k = 1.1 + ((3.4 * Math.max(0, py / H - 0.58)) / 0.23) * (0.75 + 0.5 * spare());
      }
      let near = i > named + (slim ? 26 : 34);
      if (!near)
        for (const o of out)
          if (Math.abs(o[0] - px) < bird * 1.5 && Math.abs(o[1] - py) < bird * 1.5) {
            near = true;
            break;
          }
      if (near || (px > box.left - 30 && px < box.right + 30 && py > box.top - (scrollY % 1) - 30)) {
        flock.home(i, -400, 60, 0.7, 0);
        flock.settle(i);
        continue;
      }
    }
    const [x, z, F] = back(px, py + bird * 0.5);
    flock.home(i, x, z, (bird * k * (0.94 + 0.12 * spare()) * z) / F, i % 3);
    if (flock.mode[i] === 0) flock.settle(i);
  }
  for (let i = SKY; i < flock.n; i++) {
    flock.home(i, 0, 60, 0.8, 0);
    if (flock.mode[i] !== 1) flock.air(i);
  }
  flock.started = 1;
}
const wrap = (v, n) => ((v % n) + n) % n,
  scatter = (n, r, f) => Array.from({ length: n }, (_, i) => f(i, r));
const stars = scatter(9, rng(5), (i, r) => ({
    x: FAR + [0.4, 6.6, 7.6, 3.4, -1.0, 9.4, 2.3, 8.6, -1.2][i],
    z: [18.6, 17.6, 12.6, 19.8, 20.5, 14.5, 10.35, 15.2, 17.2][i],
    a: r() * TAU,
    s: 0.8 + r() * 0.7,
    w: r() * TAU,
    tint: 0,
  })),
  jelly = { x: FAR + 6.2, z: 16.0 };
const eggs = spelt.map(({ letter, i, late }) => ({
    l: letter,
    i,
    x: 0,
    z: 0,
    at: late ? 0 : 1,
    roll: 0,
    crack: 0,
    open: 0,
    t: 0,
  })),
  bomb = { fuse: 1, lit: false, t: -1, tick: 0, y: 0 };
// The next clutch raises a nacre shell from the tide. Repaint the same texture
// on selection so the shore gets real reflections, sun and cast shadows.
const clutch = { on: false, age: 9, turn: 1, beat: 0, high: false };
let outline, shell;
function choose(app, dir = 1) {
  clutch.on = !!app && app !== game;
  bomb.t = -1;
  bomb.fuse = 1;
  bomb.rise = 1;
  bomb.lit = false;
  bomb.hop = 0;
  drops.length = 0;
  wake();
  const button = $('[data-light]');
  button?.toggleAttribute('data-pattern', clutch.on);
  if (button) button.textContent = clutch.on ? 'Startle the flock' : 'Light the fuse';
  if (!clutch.on) {
    eggs.forEach((o) => {
      o.open = o.t = o.crack = 0;
    });
    return;
  }
  clutch.motion = app.motion;
  clutch.high = false;
  clutch.age = still ? 9 : 0;
  clutch.turn = dir;
  if (!outline) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 256;
    outline = tile.getContext('2d');
  }
  outline.clearRect(0, 0, 256, 256);
  outline.fillStyle = '#000';
  for (let n = 0; n < 12; n++) {
    const a = (n * TAU) / 12;
    emblem(outline, app, 128 + 5 * Math.cos(a), 128 + 5 * Math.sin(a), 232);
  }
  outline.fillStyle = '#fff';
  emblem(outline, app, 128, 128, 232);
  if (!shell) shell = picture(outline.canvas, { mip: false });
  else {
    gl.bindTexture(gl.TEXTURE_2D, shell);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, outline.canvas);
  }
}
function startle() {
  clutch.age = 0;
  clutch.turn = -clutch.turn;
  clutch.high = !clutch.high;
  const b = BOMB();
  ring(FAR + b.x, b.z, 1.9);
  wake();
}
const hands = scatter(38, rng(9), (i, r) => {
  const z = 6.4 + 58 * (i / 38) ** 1.7 + r() * 1.5,
    side = r();
  return {
    x: 0,
    side,
    z,
    k: r(),
    up: 1,
    sink: 0,
    dir: 1,
    clock: r() * 5,
    walk: 0,
    wave: 0,
    s: 1.05 + r() * 0.35,
    leg: r() * 9,
  };
});
const posts = scatter(8, rng(4), (i, r) => {
    const z = [8.2, 11.5, 15.4, 20.5, 27, 36, 48, 64][i];
    return {
      x: FAR * 3 + 2.6 - i * 0.15 - (z - 8.2) * 0.115,
      z,
      h: 3.1 + r() * 0.7 - i * 0.05,
      yaw: 1,
      to: 1,
      clock: 1 + r() * 4,
      lid: 0,
      look: [-0.6, 0.95],
      aim: [-0.7 + r() * 0.5, 0.7 + r() * 0.5],
      k: r() * 9,
      s: 1.55 + r() * 0.2,
    };
  }),
  quiet = scatter(26, rng(14), (i, r) => {
    const z = 12 + r() * 45;
    return { x: FAR * 3 + (r() * 2 - 1) * z * 0.5, z, d: r() * 9 };
  });
const beams = scatter(24, rng(21), (i, r) => {
  const z = i === 0 ? 7.6 : 10.5 + 50 * (i / 24) ** 1.4 + r() * 2;
  return {
    x: 0,
    z,
    h: 2.5 + r() * 0.6,
    ph: i ? r() : 0.02,
    clock: 2 + r() * 7,
    step: 0,
    to: 0,
    dir: 1,
    bend: 0,
  };
});
const weeds = scatter(30, rng(33), (i, r) => {
  const k = Math.floor(r() * 6);
  return { x: FAR * k + (r() * 2 - 1) * 26, z: 26 + r() * 60, s: 1 + r() * 2.2, k: r() * 9, a: r() };
});
const flies = scatter(3, rng(41), (i, r) => ({
    x: FAR + r() * 9 - 0.5,
    y: 1 + r() * 2,
    z: 12 + r() * 6,
    u: 0,
    v: 0,
    w: 0,
    tx: 0,
    ty: 0,
    tz: 0,
    c: 0,
  })),
  pulls = scatter(4, rng(43), (i, r) => ({
    x: FAR * (i < 2 ? 1 : 2) + (i < 2 ? [-5, 4.4][i] : r() * 10 - 2),
    z: i < 2 ? [16.4, 10.6][i] : 9 + r() * 9,
    t: r() * 9,
  })),
  drops = [];

/* ---- ripples and startled birds ---- */
const me = {};
const ground = (sx, sy) => {
    const d = sy - cam.y;
    if (d < 4) return null;
    const z = (cam.h * cam.f) / d;
    return [cam.x + ((sx - W / 2) * z) / cam.f, z];
  },
  scare = (sx, sy, r, hard = 1) => {
    const g = ground(sx, sy);
    if (!g) return;
    const f = cam.f;
    for (let i = 0; i < SKY; i++) {
      if (flock.mode[i]) continue;
      const px = W / 2 + ((flock.x[i] - cam.x) * f) / flock.z[i],
        py = cam.y + (cam.h * f) / flock.z[i],
        d = Math.hypot(px - sx, py - sy);
      if (d < r * (0.8 + 0.4 * R())) flock.up(i, g, hard, d / 900 + R() * 0.05);
    }
  };
const near = (i) => Math.abs(i - pos) < 0.98;
function click(sx, sy) {
  const g = ground(sx, sy);
  if (g) ring(g[0], g[1], 1.1);
  if (near(0)) scare(sx, sy, slim ? 1200 : 2400, 1.2);
  if (near(2))
    for (const o of hands) {
      const d = Math.hypot(
        W / 2 + ((o.x - cam.x) * cam.f) / o.z - sx,
        cam.y + ((cam.h - 0.5) * cam.f) / o.z - sy,
      );
      if (d < H * 0.6) {
        o.down = 0.02 + d / 1400;
        o.hide = 1.6 + R() * 2;
      }
    }
  if (near(1) && clutch.on) startle();
  if (near(1) && game && !clutch.on) {
    eggs.forEach((o) => {
      const px = W / 2 + ((o.x - cam.x) * cam.f) / o.z,
        py = cam.y + ((cam.h - 0.5) * cam.f) / o.z;
      if (o.at >= 1 && Math.hypot(px - sx, py - sy) < 60 && !o.t) o.t = 0.01;
    });
    const px = W / 2 + ((FAR + BOMB().x - cam.x) * cam.f) / BOMB().z,
      py = cam.y + ((cam.h - 1.2) * cam.f) / BOMB().z;
    if (Math.hypot(px - sx, py - sy) < ((BOMB().s * cam.f) / BOMB().z) * 0.5) light();
  }
  if (near(3))
    posts.forEach((o) => {
      o.clock = R() * 0.3;
    });
}
// Project the available width onto the water at the depth of each
// character. A short word sits in the middle of the clutch. Every
// egg in a long one must still fit between the hand and the breakers.
const nest = {};
function pack() {
  const span = W / (views[1].f * H);
  const scale = Math.min(1.08, span / (slim ? 0.46 : 1.04));
  nest.z = slim ? 14.4 : 14.9;
  nest.x = span * nest.z * (slim ? -0.157 : 0.18);
  nest.s = scale * (slim ? 2.93 : 3.26);
  nest.scale = scale;
  nest.bx = span * (slim ? 14.6 * 0.177 : 13.8 * 0.361);
  nest.fx = span * (slim ? 14.3 * 0.369 : 13.4 * 0.438);
  const z = slim ? 12.1 : 11.5;
  const gap = Math.min(slim ? 0.94 : 1.28, (span * z * (slim ? 0.959 : 0.427)) / Math.max(1, eggs.length));
  nest.egg = gap * (slim ? 0.975 : 0.91);
  eggs.forEach((o, i) => {
    o.hx = FAR + (slim ? 0 : span * z * 0.254) + (i - (eggs.length - 1) / 2) * gap;
    o.hz = z + 0.12 * Math.sin(i * 2.4);
    if (still) {
      o.at = 1;
      o.x = o.hx;
      o.z = o.hz;
      o.roll = 0;
    }
  });
}
const BOMB = () => nest,
  light = () => {
    if (!bomb.lit && bomb.t < 0) bomb.lit = true;
  };
function bang() {
  bomb.lit = false;
  bomb.t = 0;
  const b = BOMB(),
    x = FAR + b.x;
  for (let i = 0; i < 4; i++) ring(x + R() - 0.5, b.z + R() - 0.5, 3 - i * 0.4);
  for (let i = 0; i < 240; i++) {
    const a = R() * TAU,
      v = 2 + 9 * R() ** 1.5,
      col = i < 130;
    drops.push({
      x: x + Math.cos(a) * (col ? 0.9 : 0.3),
      y: 0.3,
      z: b.z + Math.sin(a) * 0.4,
      u: Math.cos(a) * v * (col ? 0.22 : 0.7),
      v: col ? 9 + 9 * R() : 4 + 8 * R(),
      w: Math.sin(a) * v * 0.3,
      s: 0.1 + 0.42 * R() ** 2.4,
      c: i % 6 ? 0 : 1,
    });
  }
  flock.boom = { t: 0, x, z: b.z };
  eggs.forEach((o) => {
    if (o.at >= 1) o.t ||= 0.01 + 0.1 * o.i;
  });
}

/* ---- a moment ---- */
function move(dt) {
  flock.form = null;
  flock.keep = false;
  const sun = pos;
  if (sun > 4.02) {
    const k = smooth(4.02, 4.7, pos),
      tall = H * (slim ? 0.4 : 0.56),
      z = 70,
      F = cam.f,
      k_ = (tall * z) / F;
    const tx = W * (slim ? 0.3 : 0.52) + Math.sin(t * 0.4) * W * 0.015,
      ty = H * (slim ? 0.1 : 0.12) + Math.sin(t * 0.53) * H * 0.012;
    me.fx = mix(me.fx ?? tx, tx, 1 - Math.exp(-dt * 3.4));
    me.fy = mix(me.fy ?? ty, ty, 1 - Math.exp(-dt * 3.4));
    flock.form = {
      x: cam.x + ((me.fx - W / 2) * z) / F,
      y: cam.h - ((me.fy - cam.y) * z) / F,
      z,
      k: k_,
      size: ((slim ? 13 : 23) * z) / F,
    };
    flock.keep = true;
    if (k > 0.02 && !flock.gone) {
      flock.gone = true;
      for (let i = 0; i < flock.n; i++) {
        if (flock.mode[i] !== 1 || i < SKY) {
          flock.x[i] = cam.x - 50 - R() * 30;
          flock.y[i] = 4 + R() * 24;
          flock.z[i] = 50 + R() * 40;
        }
        flock.mode[i] = 1;
        flock.g[i] = 1;
        flock.s[i] = flock.form.size;
      }
    }
  } else if (flock.gone) {
    flock.gone = false;
    for (let i = 0; i < SKY; i++) flock.settle(i);
  }
  const v = views[Math.round(pos)],
    cx = cam.x;
  flock.step(dt, {
    x: cx,
    wide: v.f * H > 0 ? (W * 0.36 * 95) / cam.f : 20,
    far: 95,
    high: cam.h + (cam.y * (slim && pos < 1 ? 0.06 : 0.5) * 95) / cam.f, // on a phone the first screen has its links up there
    rise: (cam.y * (slim && pos < 1 ? 0.1 : 0.22) * 95) / cam.f,
    size: clamp((17 * 95) / cam.f, 0.4, 1.6),
    near: pos < 0.8 ? 17 : 8,
  });
  if (near(1)) pool(dt);
  if (near(2)) crabs(dt);
  if (near(3)) owls(dt);
  if (near(4)) wade(dt);
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i];
    d.v -= 15 * dt;
    d.x += d.u * dt;
    d.y += d.v * dt;
    d.z += d.w * dt;
    if (d.y < 0) {
      if (d.s > 0.16 && R() < 0.3) ring(d.x, d.z, 0.35);
      drops.splice(i, 1);
    }
  }
  for (let i = 0; i < 10; i++) {
    rings[i * 4 + 2] += dt;
    if (rings[i * 4 + 2] > 5) rings[i * 4 + 3] = 0;
  }
}
function pool(dt) {
  const b = BOMB();
  if (clutch.on) {
    clutch.age += dt;
    clutch.beat += dt;
    if (clutch.beat > 1.34) {
      clutch.beat -= 1.34;
      ring(FAR + b.x, b.z, 0.62);
    }
  } else if (game) {
    bomb.tick += dt;
    if (bomb.t < 0 && bomb.tick > 1) {
      bomb.tick -= 1;
      bomb.hop = 1;
      ring(FAR + b.x, b.z, bomb.lit ? 0.8 : 0.42);
    }
    bomb.hop = Math.max(0, (bomb.hop || 0) - dt * 6);
    if (bomb.lit) {
      bomb.fuse -= dt / 2.3;
      if (bomb.fuse <= 0) bang();
    }
    if (bomb.t >= 0) {
      bomb.t += dt;
      if (bomb.t > 5) {
        bomb.t = -1;
        bomb.fuse = 1;
        bomb.rise = 0;
      }
    }
    bomb.rise = Math.min(1, (bomb.rise ?? 1) + dt * 0.8);
    eggs.forEach((o, i) => {
      if (o.at < 1) {
        if (Math.abs(pos - 1) < 0.25) o.wait = (o.wait ?? (i - before.length) * 0.9 + 1.3) - dt;
        if (o.wait <= 0) o.at = Math.min(1, o.at + dt / 2.6);
      }
      const k = smooth(0, 1, o.at);
      o.x = mix(o.hx + 7, o.hx, k);
      o.z = o.hz;
      o.roll = -(o.x - o.hx) / 0.36;
      if (o.t > 0) {
        o.t += dt;
        o.crack = clamp(o.t / 0.7);
        o.open = smooth(0.75, 1.15, o.t);
        if (o.t > 7) {
          o.t = 0;
          o.crack = 0;
          o.open = 0;
          o.at = 0;
          o.wait = 0.2 + i * 0.3;
        }
      }
    });
  }
  for (const f of flies) {
    f.c -= dt;
    if (f.c <= 0) {
      f.c = 0.5 + R() * 1.8;
      f.tx = FAR + (slim ? R() * 6.8 - 3.4 : R() * 9 - 0.6);
      f.ty = 0.7 + R() * 2.4;
      f.tz = 11.5 + R() * 7;
      if (R() < 0.5) f.tx = f.x;
      else f.tz = f.z;
    }
    for (const [a, b] of [
      ['x', 'tx'],
      ['y', 'ty'],
      ['z', 'tz'],
    ])
      f[a] = mix(f[a], f[b], 1 - Math.exp(-dt * 9));
  }
}
const place = () => {
  for (const o of hands) {
    const w = ((W / 2) * o.z) / (views[2].f * H);
    o.lo = FAR * 2 + (slim ? -w * 1.05 : (o.z > 40 ? -1 : -0.22) * w);
    o.hi = FAR * 2 + w * 1.08;
    const seat = o.z;
    let best = o.side,
      far = -1;
    for (let j = 0; j < 14; j++) {
      const s = wrap(o.side + j * 0.618, 1),
        sx = mix(o.lo, o.hi, s) * 0 + s;
      let d = 9;
      for (const p of hands) {
        if (p === o) break;
        if (p.z / seat > 0.6) d = Math.min(d, Math.abs(p.at - sx) * seat + Math.abs(p.z - seat) * 0.3);
      }
      if (d > far) {
        far = d;
        best = s;
      }
    }
    o.at = best;
    o.x = mix(o.lo, o.hi, best);
  }
  for (const [i, o] of beams.entries()) {
    const w = ((W / 2) * o.z) / (views[4].f * H);
    o.lo = FAR * 4 + (slim ? -w : -0.2 * w);
    o.hi = FAR * 4 + w;
    o.x = i === 0 ? FAR * 4 + (slim ? 0.1 : 0.3) * w : mix(o.lo, o.hi, o.ph);
  }
};
function crabs(dt) {
  for (const o of hands) {
    o.clock -= dt;
    if (o.down > 0) {
      o.down -= dt;
      if (o.down <= 0) {
        o.sink = 1;
        o.under = o.hide;
      }
    }
    if (o.sink && (o.under -= dt) <= 0) {
      o.sink = 0;
      o.clock = 0.6 + R();
    }
    o.up = mix(o.up, o.sink ? 0 : 1, 1 - Math.exp(-dt * (o.sink ? 16 : 3)));
    if (o.clock <= 0 && !o.sink) {
      const d = R();
      if (d < 0.5) {
        o.walk = 0.5 + R() * 1.1;
        o.dir = o.x > mix(o.lo, o.hi, 0.9) ? -1 : o.x < mix(o.lo, o.hi, 0.12) ? 1 : R() < 0.5 ? -1 : 1;
      } else o.greet = 1.6;
      o.clock = 2 + R() * 6;
    }
    if (o.walk > 0) {
      o.walk -= dt;
      o.x += o.dir * dt * 1.5;
      o.leg += dt * 24;
    }
    o.greet = Math.max(0, (o.greet || 0) - dt);
    const w = smooth(0, 0.3, o.greet);
    o.wave = mix(
      o.wave,
      w * 0.62 * Math.sin(t * 8.5 + o.k * 5) + 0.07 * Math.sin(t * 1.1 + o.k * 20),
      1 - Math.exp(-dt * 14),
    );
  }
}
function owls(dt) {
  for (const o of posts) {
    o.clock -= dt;
    if (o.clock <= 0) {
      const d = R();
      if (d < 0.25) o.to = -o.to;
      if (d > 0.2) o.aim = [R() * 2 - 1, R() - 0.15];
      if (d > 0.7) o.blink = 0.3;
      o.clock = 1.2 + R() * 4;
    }
    o.yaw = mix(o.yaw, o.to, 1 - Math.exp(-dt * 7));
    o.look[0] = mix(o.look[0], o.aim[0], 1 - Math.exp(-dt * 6));
    o.look[1] = mix(o.look[1], o.aim[1], 1 - Math.exp(-dt * 6));
    o.blink = Math.max(0, (o.blink || 0) - dt);
    o.lid = mix(o.lid, o.blink > 0 ? 1 : 0, 1 - Math.exp(-dt * 26));
  }
}
function wade(dt) {
  for (const o of beams) {
    o.clock -= dt;
    if (o.clock <= 0) {
      o.dir = o.x > mix(o.lo, o.hi, 0.9) ? -1 : o.x < mix(o.lo, o.hi, 0.12) ? 1 : R() < 0.5 ? -1 : 1;
      o.step = 1;
      o.clock = 3 + R() * 9;
    }
    if (o.step > 0) {
      const w = o.step;
      o.step = Math.max(0, o.step - dt / 0.9);
      o.x += o.dir * dt * 0.75 * Math.sin(Math.PI * o.step);
      o.bend = Math.sin(Math.PI * o.step) * 0.2 * o.dir;
      if (w > 0.5 && o.step <= 0.5 && o.z < 30) ring(o.x, o.z, 0.5);
    }
  }
}

/* ---- setting the picture ---- */
const flat = (o, a, k, ...r) => {
    const c = Math.cos(a),
      s = Math.sin(a);
    B.put(o.x, 0.02, o.z, o.s, -s, 0, c, 0, c, 0, s, k, ...r);
  },
  upright = (x, y, z, size, kind, tilt = 0, ...r) => {
    const c = Math.cos(tilt),
      s = Math.sin(tilt);
    B.put(x, y, z, size, -s, c, 0, 0, c, s, 0, kind, ...r);
  };
function shellDance(b) {
  const magnet = clutch.motion === 'attract',
    rain = clutch.motion === 'pour',
    spin = clutch.motion === 'orbit',
    kick = still ? (clutch.high ? 0.65 : 0) : Math.max(0, 1 - clutch.age / 1.15) ** 2,
    pulse = still ? 0 : Math.sin(t * 2.5),
    x = FAR + b.x,
    y = b.s * ((slim ? 0.552 : 0.593) + 0.017 * pulse + 0.075 * kick),
    turn = clutch.turn * (0.29 * kick + (spin ? 0.16 : 0.055) * pulse),
    size = b.s * (slim ? 1.14 : 1.22);
  upright(
    x,
    y,
    b.z,
    size,
    KIND.shell,
    turn,
    t,
    magnet ? 1 : spin ? 0.31 : 0.03,
    rain ? 0.79 : spin ? 0.25 : 0.29,
    spin ? 1 : rain ? 0.67 : 0.12,
  );
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1,
      p = (i >> 1) / 6,
      rate = (p + t * 0.52) % 1,
      a = (TAU * i) / 12 + clutch.turn * t * 0.85,
      u = 0.2 * Math.sin(t * 4 + i * 0.68),
      wing = 0.68 * Math.sin(11 * t + i),
      dx = magnet ? side * (0.52 - 0.31 * rate) : rain ? side * (0.49 + 0.053 * u) : Math.cos(a) * 0.48,
      dy = magnet ? 0.3 * (1 - rate) + 0.025 * u : rain ? 0.48 - 0.82 * rate : Math.sin(a) * 0.4,
      h = magnet ? side * 0.85 : rain ? side * 0.29 + Math.PI : a + (clutch.turn === 1 ? 0 : Math.PI),
      c = Math.cos(h),
      s = Math.sin(h),
      rise = kick * (0.15 + 0.12 * Math.cos(i * 2.38)),
      length = size * (0.091 + 0.021 * Math.sin(i * 4.5) + kick * 0.031);
    B.put(
      x + size * (dx + rise * side),
      Math.max(0.08, y + size * (dy + 0.08 * u + rise)),
      b.z - 0.32 + u,
      length,
      -s,
      c,
      0,
      wing,
      c,
      s,
      0,
      KIND.arrow,
    );
  }
}
function set() {
  B.clear();
  const half = W / 2 / cam.f;
  for (const w of weeds)
    if (Math.abs(w.x - cam.x) < w.z * half + 3 && Math.abs(pos - 4) > 0.3 && pos > 0.4)
      upright(w.x, 0, w.z, w.s, KIND.weed, 0, 0.1 * Math.sin(t * 0.8 + w.k), w.a);
  flock.show(B, cam.x - 30 * half * 2, cam.x + 30 * half * 2);
  if (near(1)) {
    const b = BOMB();
    for (const o of stars)
      flat(o, o.a + t * 0.02 * (o.w > 3 ? 1 : -1), KIND.star, 0.35 * Math.sin(t * 0.5 + o.w));
    if (!slim)
      B.put(
        jelly.x,
        0.05,
        jelly.z,
        1.5 + 0.08 * Math.sin(t * 2.2),
        0,
        0.1,
        0.995,
        0,
        1,
        0,
        0,
        KIND.wait,
        (t * 0.75) % 1,
        0.02 * Math.sin(t * 2.2),
      );
    if (clutch.on) shellDance(b);
    else if (game) {
      if (bomb.t < 0)
        upright(
          FAR + b.x,
          -0.42 - 2.6 * (1 - smooth(0, 1, bomb.rise ?? 1)) + 0.03 * Math.sin(t * 1.3),
          b.z,
          b.s * (1 + 0.025 * bomb.hop),
          KIND.bomb,
          0.05 * Math.sin(t * 0.9),
          bomb.fuse,
          bomb.lit ? 1 : 0,
          t,
        );
      eggs.forEach((o, i) => {
        if (o.at <= 0) return;
        const s = nest.egg,
          tilt =
            o.roll + (o.crack > 0 && o.open < 0.01 ? 0.09 * Math.sin(t * 34) : 0.02 * Math.sin(t * 1.7 + i));
        const cy = 0.44 * s,
          put = (part, dx, dy, turn) => {
            const a = tilt + turn;
            upright(
              o.x + dx + Math.sin(a) * cy,
              cy - Math.cos(a) * cy + dy,
              o.z,
              s,
              KIND.egg,
              a,
              i,
              part,
              o.crack,
              0,
            );
          };
        if (o.open <= 0) put(0, 0, 0, 0);
        else {
          put(1, 0, 0, 0);
          const h = o.open;
          const j = clamp((o.t - 0.8) * 1.6),
            hop = Math.max(0, Math.sin(j * Math.PI)) * 0.5;
          upright(
            o.x + 0.1 * j,
            0.3 * s + hop + 0.06 * Math.abs(Math.sin(o.t * 7)),
            o.z - 0.01,
            0.78 * s,
            KIND.arrow,
            0.12 * Math.sin(o.t * 5),
          );
          void h;
          B.put(
            o.x - 0.02 + 0.55 * h,
            -0.35 * h + 0.55 * Math.sin(h * 3.14),
            o.z - 0.02,
            s,
            Math.sin(1.9 * h),
            Math.cos(1.9 * h),
            0,
            0,
            Math.cos(1.9 * h),
            -Math.sin(1.9 * h),
            0,
            KIND.egg,
            i,
            2,
            o.crack,
            0,
          );
        }
        if (i > 2 && o.at < 1)
          upright(o.x + 0.85, 0, o.z + 0.02, 1.25, KIND.hand, 0.12, -0.9, 0, t * 24, 0.1);
      });
    }
    if (!slim) {
      upright(FAR + 0.02, 0, 12.0, 1.55 * nest.scale, KIND.hand, 0.04, 0.5 * Math.sin(t * 0.7), 0, 0, 0);
    }
    // Botch and Fetch, drawn the way a pointer is drawn: white, with a black edge
    const { bx, fx, scale } = nest,
      bz = slim ? 14.6 : 13.8,
      fz = slim ? 14.3 : 13.4,
      wink = (k) => (Math.sin(t * 0.83 + k) > 0.985 ? 0.12 : 1),
      jump = bomb.t >= 0 && bomb.t < 2.4 ? Math.abs(Math.sin(bomb.t * 7)) * 0.28 : 0; // they enjoy a bang
    upright(
      FAR + bx,
      jump,
      bz,
      1.35 * scale,
      KIND.robot,
      0.02 * Math.sin(t * 1.9),
      t * (jump ? 16 : 6),
      wink(0),
    );
    upright(FAR + fx, jump * 0.7, fz, 1.2 * scale, KIND.dog, 0, Math.sin(t * (jump ? 22 : 9)), wink(2));
    for (const f of flies) upright(f.x, f.y, f.z, 0.55, KIND.cross, 0);
    pulls.slice(0, 2).forEach((o) => {
      const L = 0.62 + 0.32 * Math.sin(t * 1.6 + o.t);
      B.put(
        o.x + 0.1 * Math.sin(t * 1.6 + o.t),
        0.03,
        o.z,
        1,
        0,
        0.25,
        0.97,
        0,
        1,
        0,
        0,
        KIND.stretch,
        L,
        0.16 * (1 - L),
      );
    });
  }
  if (near(2))
    for (const o of hands) {
      if (o.up < 0.02) continue;
      upright(
        o.x,
        -(1 - o.up) * 1.15 * o.s - 0.02,
        o.z,
        o.s,
        KIND.hand,
        o.walk > 0 ? 0.1 * Math.sin(o.leg * 0.5) : 0,
        o.wave,
        0,
        o.leg,
        0,
      );
    }
  if (near(3)) {
    for (const o of quiet) B.put(o.x, 0, o.z, 0.85, LEAN[0], LEAN[1], 0, 0, SIDE[0], SIDE[1], 0, 0);
    for (const o of posts) {
      upright(o.x, -0.05, o.z, o.h + 0.05, KIND.post, 0.02 * Math.sin(o.k), o.k);
      upright(
        o.x + 0.02,
        o.h - 0.06,
        o.z - 0.02,
        o.s,
        KIND.glass,
        0.035 * o.look[0],
        o.yaw,
        (o.look[0] * 0.55 * cam.f * o.s) / o.z,
        (o.look[1] * 0.5 * cam.f * o.s) / o.z,
        (cam.f * o.s) / o.z,
        1,
        0,
        0,
        o.lid,
      );
    }
  }
  if (near(4))
    for (const o of beams) {
      const c = wrap(t / 2.6 + o.ph * 7.3, 1),
        on = still ? 1 : smooth(0, 0.07, c) * smooth(0.62, 0.55, c);
      if (on > 0.01) upright(o.x, -0.03, o.z, o.h, KIND.beam, 0, on, o.bend);
    }
  for (const d of drops)
    upright(d.x, d.y, d.z, d.s, KIND.dot, 0, ...(d.c ? [0.05, 0.05, 0.06, 0] : [0.8, 0.95, 0.96, 0]), 1);
  if (bomb.t >= 0 && bomb.t < 0.55) {
    const b = BOMB(),
      k = bomb.t / 0.55;
    upright(
      FAR + b.x,
      1.5,
      b.z - 0.1,
      b.s * 2.7 * smooth(0, 0.35, k) * (1 - 0.25 * k),
      KIND.burst,
      0,
      Math.floor(t * 9) * 0.7,
      0,
      0,
      0,
      1 - smooth(0.7, 1, k),
    );
  }
}
function lens() {
  const a = Math.floor(pos),
    b = Math.min(N - 1, a + 1),
    k = smooth(0, 1, pos - a),
    A = views[a],
    C = views[b];
  cam.x = mix(a, b, k) * FAR;
  cam.h = mix(A.h, C.h, k);
  cam.f = Math.exp(mix(Math.log(A.f), Math.log(C.f), k)) * H;
  cam.y = mix(A.y, C.y, k) * H;
  cam.z = mix(A.z, C.z, k);
  cam.b = mix(A.b, C.b, k);
  return [a, b, k];
}
function draw() {
  const [a, b, k] = lens(),
    D = DAY[a],
    E = DAY[b],
    m = (n) => D[n].map((v, i) => mix(v, E[n][i], k)),
    bb = BOMB(),
    dir = m('dir'),
    g = m('gnd');
  set();
  const spot = pos < 1 ? [0, 160, 150, 170] : [cam.x, 40, 60, 90];
  const u = {
    uCam: [cam.x, cam.h, cam.f, cam.y],
    uRes: [W, H],
    uT: t,
    uK: canvas.width / W,
    uGnd: g,
    uSpot: spot,
    uFog: m('fog'),
    uTop: m('top'),
    uMid: m('mid'),
    uHor: m('hor'),
    uSun: m('sun'),
    uSand: m('sand'),
    uSky: m('sky'),
    uOrb: m('orb'),
    uCalm: m('calm'),
    uRip: mix([1, 1.5, 2.1, 1.5, 1, 1.2][a], [1, 1.5, 2.1, 1.5, 1, 1.2][b], k),
    uSunDir: [...dir, 0],
    uFocus: [cam.z, cam.b],
    uNoise: shore.noise,
    uGlyph: glyphs,
    uShell: shell || glyphs,
    uRing: rings,
    uPool: [FAR + bb.x + (slim ? 0 : 0.3), bb.z + 0.6, slim ? 4.4 : 6.6, slim ? 3.0 : 3.4],
  };
  B.before(u);
  sceneA.begin();
  shore.draw({ ...u, uMir: B.mirror, uSha: B.shade });
  B.draw(u);
  if (B.lenses) {
    sceneB.size(sceneA.w, sceneA.h);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, sceneA.f);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, sceneB.f);
    gl.blitFramebuffer(0, 0, sceneA.w, sceneA.h, 0, 0, sceneB.w, sceneB.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    sceneA.begin();
    B.glasses(u, sceneB);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, canvas.width, canvas.height);
  GRADE.use({ uSee: sceneA, uRes: [W, H], uT: still ? 0.3 : t });
  cover();
  stale = false;
  labels(mix(a, b, k));
}
function labels(chapter) {
  texts.forEach((x, i) => {
    const d = Math.abs(i - chapter);
    const alpha = still ? +(i === Math.round(chapter)) : 1 - smooth(0.13, 0.49, d);
    if (x._alpha !== alpha) {
      x.style.opacity = alpha.toFixed(3);
      x.classList.toggle('out', alpha < 0.5);
      x._alpha = alpha;
    }
    const extra = x._extra;
    if (extra > 0 && alpha > 0) {
      const f = (scrollY + H * 0.5 - tops[i]) / (tops[i + 1] - tops[i]);
      const roll = clamp((f - 0.16) / 0.68);
      x.style.top = x._head - extra * roll + 'px';
    }
  });
}
function step(dt) {
  t += dt;
  const mid = scrollY + H * 0.5;
  let i = 0;
  while (i < N - 1 && tops[i + 1] <= mid) i++;
  const f = (mid - tops[i]) / (tops[i + 1] - tops[i]),
    to = i + (i < N - 1 ? 0.5 * smooth(0.81, 1, f) : 0) - (i > 0 ? 0.5 * (1 - smooth(0, 0.19, f)) : 0);
  // On rotation mobile browsers can adjust scrollY to a new anchor
  // before our resize callback. That offset belongs to the next map.
  if (innerWidth === viewport) reading = i + clamp(f);
  pos = pinned || still ? to : mix(pos, to, 1 - Math.exp(-dt * 15));
  if (Math.abs(pos - to) < 4e-4) pos = to;
  now = Math.round(pos);
  lens();
  if (!still || step.force) move(dt);
}

/* ---- running ---- */
function lay() {
  viewport = innerWidth;
  W = root.clientWidth;
  H = innerHeight;
  sideways = W >= 496 && H <= 520 && W / H >= 1.2;
  slim = !sideways && (W < 760 || W < H * 0.85);
  views = VIEWS();
  pack();
  const head = Math.max(64, (document.querySelector('.exits')?.getBoundingClientRect().bottom || 0) + 12);
  texts.forEach((x, i) => {
    x.style.top = '';
    const h = x.offsetHeight;
    x.style.setProperty('--h', h + 'px');
    x._head = head;
    x._extra = Math.max(0, head + h + 24 - H);
    stops[i].style.setProperty('--spill', x._extra * 1.5 + 'px');
  });
  tops = stops.map((s) => s.offsetTop).concat(root.scrollHeight);
  const budget = soft && !pinned ? (still ? 460000 : 900000) : slim ? 1500000 : 2050000;
  K = Math.min(devicePixelRatio || 1, 2, Math.sqrt(budget / (W * H)));
  lens();
  if (!flock.slot) shape();
  roost();
  place();
  size();
}
function shape() {
  const n = flock.n,
    slot = (flock.slot = new Float32Array(n * 2)),
    r = rng(17),
    P = [
      [0, 0],
      [0, -0.8],
      [0.185, -0.625],
      [0.325, -0.945],
      [0.445, -0.895],
      [0.305, -0.575],
      [0.565, -0.565],
    ],
    inside = (x, y) => {
      let c = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const a = P[i],
          b = P[j];
        if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
      }
      return c;
    };
  const pts = [];
  let gap = 0.0245;
  for (let tries = 0; pts.length < n && tries < 60000; tries++) {
    const x = r() * 0.57,
      y = -r() * 0.95;
    if (!inside(x, y)) continue;
    let ok = true;
    for (let i = pts.length - 1; i >= 0; i--)
      if (Math.abs(pts[i][0] - x) < gap && Math.hypot(pts[i][0] - x, pts[i][1] - y) < gap) {
        ok = false;
        break;
      }
    if (ok) pts.push([x, y]);
    if (tries % 3000 === 2999) gap *= 0.86;
  }
  const rim = (p) => {
    let m = 9;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const a = P[j],
        b = P[i],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        u = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy));
      m = Math.min(m, Math.hypot(p[0] - a[0] - dx * u, p[1] - a[1] - dy * u));
    }
    return m;
  };
  flock.edge = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const p = pts[i % pts.length];
    slot[i * 2] = p[0];
    slot[i * 2 + 1] = p[1];
    flock.edge[i] = rim(p) < 0.031 ? 1 : 0;
  }
}
function size() {
  const k = K * res,
    w = Math.round(W * k),
    h = Math.round(H * k);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  sceneA.size(w, h);
  // Magnifiers borrow the second sheet only when they enter the picture.
  if (sceneB.w !== w || sceneB.h !== h) sceneB.free();
  B.size(w, h, soft ? 0.46 : 0.5);
  stale = true;
}
// A still beach only needs a frame after interaction or layout.
function wake(changed = true) {
  if (changed) stale = true;
  if (still && !pinned && !pending) pending = requestAnimationFrame(tick);
}
function tick(n) {
  pending = 0;
  if (document.hidden) {
    last = n;
    return;
  }
  const gone = Math.max(0, n - last);
  last = n;
  if (still) {
    const lastPos = pos;
    step(0);
    if (stale || lastPos !== pos) draw();
    else labels(now);
    return;
  }
  if (gone < 250) {
    pace = mix(pace, gone, 0.06);
    if (++settle > 60) {
      if (pace > 25 && res > 0.4) {
        res *= 0.85;
        settle = 0;
        size();
      } else if (pace < 12.5 && res < 1) {
        res = Math.min(1, res * 1.12);
        settle = 0;
        size();
      }
    }
  }
  step(Math.min(0.05, gone / 1000));
  draw();
  root.classList.add('lit');
}
const go = (u) => {
  const i = Math.min(N - 1, Math.floor(u));
  scrollTo({
    top:
      tops[i] +
      (Math.min(tops[i + 1], root.scrollHeight) - tops[i]) * (u - i + (Number.isInteger(u) && i ? 0.32 : 0)),
    behavior: 'instant',
  });
};
res = soft ? (pinned || still ? +(q.get('res') || 1) : 0.42) : 1;
function reveal(i, target, fraction = 0.45) {
  const x = texts[i];
  if (target && x._extra > 0) {
    const card = target.closest('.apps');
    const group = card && card.offsetHeight <= H - x._head - 24 ? card : target;
    const r = group.getBoundingClientRect();
    const rel = r.top + r.height / 2 - x.getBoundingClientRect().top;
    const room = H - x._head - 24;
    fraction = 0.16 + 0.68 * clamp((rel - room * 0.5) / x._extra);
  }
  scrollTo({ top: tops[i] + (tops[i + 1] - tops[i]) * fraction - H * 0.5, behavior: 'instant' });
  pos = i;
  reading = i + fraction;
  wake();
}
lay();
restore((i, section, target) => reveal(i, target));
let hold;
const again = () => {
  clearTimeout(hold);
  hold = setTimeout(() => {
    const i = Math.min(N - 1, Math.floor(reading)),
      selected = readingApp(false, stops[i]);
    const width = W;
    lay();
    if (width !== W && !pinned) reveal(i, selected, reading - i);
    wake();
  }, 90);
};
addEventListener('resize', () => {
  if (root.clientWidth === W && Math.abs(innerHeight - H) < 130 && matchMedia('(pointer: coarse)').matches)
    return;
  again();
});
new ResizeObserver(() => {
  if (Math.abs(root.scrollHeight - tops[N]) > 1) again();
}).observe(document.body);
addEventListener(
  'scroll',
  () => {
    wake(false);
  },
  { passive: true },
);
addEventListener('click', (e) => {
  if (still || e.target.closest('a, button')) return;
  if (e.target.closest('.text') && String(getSelection())) return;
  click(e.clientX, e.clientY);
});
choose(apps.app);
apps.onFrame(({ app, d }) => choose(app, d));
$('[data-light]')?.addEventListener('click', () => {
  if (clutch.on) {
    startle();
    return;
  }
  if (still) {
    if (bomb.t < 0) {
      step.force = 1;
      bang();
      for (let i = 0; i < 9; i++) step(0.05);
      step.force = 0;
    } else {
      bomb.t = -1;
      bomb.fuse = 1;
      bomb.rise = 1;
      drops.length = 0;
    }
    wake();
  } else light();
});
for (const a of $$('a[href^="#"]'))
  a.addEventListener('click', (e) => {
    const s = $(a.getAttribute('href'));
    if (!s) return;
    e.preventDefault();
    const i = stops.indexOf(s);
    scrollTo({
      top: tops[i] + (i > 0 ? (tops[i + 1] - tops[i]) * 0.32 : 0),
      behavior: still ? 'instant' : 'smooth',
    });
    s.tabIndex = -1;
    s.focus({ preventScroll: true });
  });
document.addEventListener('focusin', (e) => {
  const i = texts.findIndex((x) => x.contains(e.target));
  if (i < 0) return;
  const x = texts[i];
  const b = e.target.getBoundingClientRect();
  if (Math.abs(pos - i) < 0.22 && b.top > x._head - 1 && b.bottom < H - 12) return;
  reveal(i, e.target);
});
window.world = {
  run: (n) => {
    for (let i = 0; i < n; i++) step(0.05);
    draw();
    gl.finish();
    return n;
  },
  at: () => [pos, now, named, B.n],
  cam: () => ({ ...cam }),
  flock,
  click,
  eggs,
  bomb,
  res: () => res,
};
window.photograph = (u, warm = 0) => {
  go(u);
  return world.run(warm);
};
const ready = () => {
  root.classList.add('lit');
  document.title = title + ' ready';
};
if (still) {
  step.force = 1;
  for (let i = 0; i < 6; i++) step(0.05);
  step.force = 0;
  eggs.forEach((o) => {
    o.at = 1;
  });
}
if (pinned) {
  go(+q.get('u') || 0);
  if (still) {
    step.force = 1;
    for (let i = 0; i < 120; i++) step(0.05);
    step.force = 0;
    draw();
  } else world.run(+(q.get('warm') || 60));
  ready();
} else if (still) {
  step(0);
  draw();
  ready();
}
if (!pinned) {
  if (still)
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) wake();
    });
  else
    whileVisible(tick, {
      resume(time) {
        last = time;
      },
    });
}
