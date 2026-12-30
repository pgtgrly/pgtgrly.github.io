/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One sheet of squared paper, millions of doodles. The page scrolls; the scroll carries you over the sheet, down among the doodles, and out again.
import { output } from './sound/page.js';
import { whileVisible } from './visible.js';
import { apps } from './apps.js';
import { prepared } from './linking.js';
import { bookmark, readingApp, leaveScene } from './reader.js';
import { lowPower } from './surface.js';
import { open, gl, soft, Program, cover, WHOLE } from './doodles/gl.js';
import { SW, SH, MAIN, turn, at, count, number, flight } from './doodles/sheet.js';
import { VIEW } from './doodles/shade.js';
import { LIST, Page, Patch, hatching, block, bomb, bang, tile, margin } from './doodles/pictures.js';
import { pens, portrait, eyes, nose, mouth, tip } from './doodles/cat.js';
import { nameLines } from './kit/strokes.js';
import { clamp, mix, smooth, TAU } from './kit/shape.js';
import { speller, before, cast, tiles } from './speller.js';

const root = document.documentElement,
  $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  pinned = q.has('u'),
  still = reduced || q.has('still'),
  title = document.title;
const canvas = $('.view');
open(canvas);
const drawing = new AbortController();
const { signal } = drawing;
canvas.addEventListener(
  'webglcontextlost',
  () => {
    const restore = leaveScene();
    drawing.abort();
    release();
    ears?.suspend();
    for (const stop of stops) {
      stop.removeAttribute('style');
      stop.classList.remove('on');
    }
    $('.tail').style.height = '';
    root.classList.remove('deep', 'lit', 'slim');
    root.style.removeProperty('--h');
    restore();
  },
  { once: true },
);
const stops = $$('.stop'),
  N = stops.length,
  quiet = stops.map((s) => [...s.querySelectorAll('[data-calm]')]),
  tag = $('.tag'),
  G = new Program(WHOLE, VIEW),
  touch = matchMedia('(pointer: coarse)').matches;
let W = 0,
  H = 0,
  slim = false,
  dpr = 1,
  V = 1,
  quality = 1,
  views = [],
  roads = [],
  pos = 0,
  aim = 0,
  t = 0,
  last = 0,
  page,
  patch,
  hatch,
  cat,
  soon = 0,
  total = null,
  counted,
  away = null,
  cam = [0, 0, 100],
  calmed = [],
  zoomed = 0;
const pulse = { x: -9999, y: -9999, on: 0, time: -9 },
  boom = { t: -1, x: 0, y: 0, cats: 0, tiles: before.length, spark: 0, drawn: '' },
  pick = { x: -9, y: -9, on: 0, hop: 0, t: 0 };
// An empty page gets its own pen nib. The ink can still change.
const nib = {
  motion: 'pour',
  mark:
    'M8 89L23 40 61 24 76 39 60 77 11 92 37 62A10 10 0 1 0 34 59Z' +
    'M61 16L69 8 92 31 84 39Z' +
    'M73 7Q94 -2 93 27Z',
};
const guest = () => (!apps.app ? nib : apps.app === speller ? null : apps.app);
const ink = { pen: 0, start: -10, dir: 1, fit: 1 };
// Keep even the smallest portrait sketch below the line of links.
const shelf = () => (slim && W <= 384 && H <= 672 ? 45 : 0);
const pocket = () => 1 - smooth(0.36, 0.56, ink.fit);
const inset = () => (0.5 + 0.34 * pocket()) * (1 - ink.fit);
const toons = ['robot', 'robot dog'].map((n) => LIST.findIndex((d) => d.name === n));
function change(d, cycle = false) {
  const app = guest();
  ink.start = t;
  ink.dir = d;
  ink.pen = cycle ? (ink.pen + 1) % 3 : ({ attract: 0, orbit: 1, pour: 2 }[app?.motion] ?? apps.at % 3);
  Object.assign(boom, { t: -1, cats: 0, tiles: before.length, spark: 0 });
  const button = $('[data-light]');
  button.textContent = app ? 'Change the ink' : 'Light the fuse';
  if (!patch) return;
  rub(0.35, 1700, 0.4);
  pictures();
  drawn = '';
  if (cat) draw();
}
const release = apps.onFrame(({ d }) => change(d));
// The line rocks, swings or drops a little, with one larger movement on the first stroke.
function motion() {
  const app = guest();
  if (!app || still) return [0, 0, 0, 1];
  const f = t - ink.start,
    recoil = Math.exp(-f * 3.6) * Math.sin(f * 10) * ink.dir,
    k = t * 2;
  if (app.motion === 'pour')
    return [
      0.006 * Math.sin(k),
      0.011 * Math.sin(k * 2) - 0.063 * recoil,
      0.012 * Math.sin(k),
      1 - 0.1 * recoil,
    ];
  if (app.motion === 'attract')
    return [recoil * 0.08, 0, 0.028 * Math.sin(k * 1.6) + recoil * 0.12, 1 + 0.008 * Math.cos(k * 4)];
  return [Math.cos(k) * 0.012, Math.sin(k) * 0.018, Math.cos(k) * 0.06 + 0.28 * recoil, 1 - 0.09 * recoil];
}
const STEP = 1.18,
  HOLD = 0.3, // seconds with one doodle at the very start,
  PULL = 1.65, // seconds back from it until millions of them are the name,
  RUSH = 5; // and how many times faster for whoever scrolls meanwhile
let route = [];
const spot = (i) => route[i]?.top ?? i * STEP * H;

/* ---- where things are, for this window ---- */
function shape() {
  W = innerWidth;
  H = innerHeight;
  slim = W < H * 0.95;
  root.classList.toggle('slim', slim);
  root.style.setProperty('--h', H + 'px');
  layout();
  turn(slim, H / W);
  const [A, B] = eyes().map((e) => [e[0], e[1] - 46]),
    NOSE = nose(),
    MOUTH = mouth(),
    TIP = tip(),
    wide = (a, b) => Math.min(a, (b * W) / H),
    n = slim ? 72 : wide(132, 83),
    s = slim ? 54 : wide(100, 62);
  views = [
    [A[0], A[1], n],
    [B[0], B[1], s],
    [NOSE[0] - (slim ? 0 : 9), NOSE[1] + (slim ? 5 : 1), slim ? 18 : wide(56, 35)],
    [MOUTH[0] + (slim ? 1 : 2), MOUTH[1] - (slim ? 17 : 7), slim ? 15 : wide(33, 21)],
    [TIP[0], TIP[1], slim ? 7 : wide(19, 12)],
    slim
      ? [SW / 2, SH / 2 - 30, Math.max(SW, (SH * W) / H) * 1.05]
      : [SW / 2, SH / 2, Math.max(SW, (SH * W) / H) * 1.045],
  ];
  const h = (n * H) / W,
    z = W / n,
    low =
      quiet[0]
        .map((e) => e.getBoundingClientRect())
        .filter((r) => r.height > 2)
        .at(-1)?.top || H * 0.75,
    room = (low - 30) / z,
    nb = slim
      ? [A[0] - 34, A[1] - h / 2 + 8, 68, Math.min(72, room - 11)]
      : [A[0] - n * 0.456, A[1] - h / 2 + 5, n * 0.912, Math.min(h * 0.69, room - 4)],
    sh = (s * H) / W,
    sb = slim
      ? [B[0] - 27, B[1] - sh / 2 + 1, 54, 55]
      : // With the phone on its side the words occupy almost half
        // the paper. Keep both spectators beside the drawing.
        [B[0] - s * 0.5, B[1] - sh / 2 + 0.6, s * (W <= 1000 && H <= 550 ? 0.5 : 0.65), sh * 0.98],
    r = (b) => [Math.floor(b[0]), Math.floor(b[1]), Math.ceil(b[0] + b[2]), Math.ceil(b[1] + b[3])];
  const rects = [r(nb), r(sb)],
    key = rects.flat().join() + SW + SH;
  roads = views.slice(1).map((v, i) => flight(views[i], v));
  if (patch && patch.key !== key) {
    patch.key = key;
    patch.shape(
      rects,
      Math.min(slim ? 13 : 12, 2048 / Math.max(...rects.map((b) => Math.max(b[2] - b[0], b[3] - b[1])))),
    );
    pictures(true);
    cat && gl.deleteTexture(cat.t);
    cat = portrait(
      [Math.max(n, s) * 0.6, Math.max(h, sh) * 0.6].map((v, i) => Math.min(v, i ? 178 : 176)),
      !slim,
    );
    const size = SW + ':' + SH;
    if (size !== counted) {
      counted = size;
      total = null;
      count().then((c) => {
        if (!c || size !== counted) return;
        total = c;
        tell();
      });
    }
  }
}
const tell = () => {
  const s = total.n.toLocaleString('en');
  $$('[data-total]').forEach((e) => {
    e.textContent = s;
  });
};
function pictures(all) {
  // the name and the studio, in the margins
  if (all)
    patch.put(0, (x) => {
      const r = patch.r[0],
        w = r[2] - r[0],
        h = r[3] - r[1],
        k = w / 132;
      block(x, nameLines({ narrow: true }), [1, 1, w - 2, h - 2], {
        bare: slim,
        gap: slim ? 1.32 : 1.42,
        fat: slim ? 0.33 : 0.235,
        side: slim ? [2, 2.4] : [3.4 * k * 1.1, 3 * k * 1.1],
        tilt: slim ? 0.02 : 0.035,
        lead: slim ? 1.5 : 1.36,
      });
    });
  patch.put(1, (x) => {
    const r = patch.r[1],
      ox = slim ? 2 : (r[2] - r[0]) * 0.05,
      oy = slim ? 5 : 6,
      w = r[2] - r[0] - ox * 2,
      h = r[3] - r[1] - oy - (slim ? 0 : 5),
      T = slim ? w / 5.6 : w / 5.7,
      B = Math.min(w * (slim ? 0.66 : 0.74), h - T * 1.45),
      ty = h - T * 0.66;
    if (ink.fit < 1) {
      // A short phone still has room to the right of the navigation.
      x.translate((r[2] - r[0]) * inset(), (shelf() * 54) / W);
      x.scale(ink.fit, ink.fit);
    }
    x.translate(ox, oy);
    if (guest()) {
      const short = !slim && H <= 550;
      const size = Math.min(w, h) * (short ? 0.79 : 0.93);
      return margin(x, guest(), w * 0.46, h * (short ? 0.46 : 0.424), size, ink.pen);
    }
    bomb(x, slim ? w * 0.5 : w * 0.43, B / 2, B, { spark: boom.spark, gone: boom.t > 1 && boom.t < 5 });
    const few = Math.min(1, 5 / Math.max(1, tiles.length)), // five at full size, or more of them smaller
      z = T * few,
      n = Math.min(tiles.length, Math.ceil(boom.tiles));
    for (let i = 0; i < n; i++) {
      const f = clamp(boom.tiles - i),
        { letter, late } = tiles[i],
        y = !late ? 0 : (1 - f) * (1 - f) * -h * 0.5 + Math.abs(Math.sin(f * 9)) * (1 - f) * -3;
      const kick = !late && boom.t > 1 && boom.t < 1.8 ? Math.sin(((boom.t - 1) / 0.8) * Math.PI) : 0;
      tile(
        x,
        letter,
        w * 0.5 + z * 1.09 * (i - 0.5 * (boom.tiles - 1)),
        ty + y - kick * 6 * (1 + (i % 2)),
        z,
        [-0.05, 0.06, -0.03, 0.07][i % 4] + kick * (i - 1) * 0.3 + (1 - f) * 0.8,
        late,
      );
    }
    if (boom.t > 1 && boom.t < 1.75)
      bang(x, slim ? w * 0.5 : w * 0.43, B * 0.54, B * (slim ? 0.62 : 0.64), (boom.t - 1) / 0.75);
  });
  patch.look(all);
}
function resize() {
  const fit = ink.fit,
    key = patch.key;
  shape();
  if (key === patch.key && fit !== ink.fit) pictures();
  dpr = Math.min(devicePixelRatio || 1, 2.5);
  fine();
  measure();
}
function fine() {
  const most = lowPower && !pinned ? 960000 : soft ? (pinned || still ? 4e6 : 1e6) : slim ? 2.6e6 : 5e6;
  V = Math.min(dpr, Math.sqrt(most / (W * H))) * quality;
  const w = Math.max(2, Math.round(W * V)),
    h = Math.max(2, Math.round(H * V));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
}
const rect = (e, m) => {
  const r = e.getBoundingClientRect();
  return [r.left - m, r.top - m, r.right + m, r.bottom + m];
};
// At ordinary sizes most of the page simply holds each stop steady. Taller
// labels also get the exact distance needed to read down to the final line.
function layout() {
  let top = 0;
  const talks = $('.talks');
  talks.classList.remove('stack');
  const boxes = quiet[3].map((el) => el.getBoundingClientRect());
  const crowd = boxes.some((b, i) =>
    boxes
      .slice(i + 1)
      .some(
        (r) =>
          r.left < b.right + 28 && b.left < r.right + 28 && r.top < b.bottom + 28 && b.top < r.bottom + 28,
      ),
  );
  talks.classList.toggle('stack', crowd);
  for (const s of stops) s.style.top = '';
  route = quiet.map((list, i) => {
    const rects = list.map((el) => el.getBoundingClientRect());
    const a = Math.min(...rects.map((r) => r.top));
    const b = Math.max(...rects.map((r) => r.bottom));
    const head = i === 1 && slim ? Math.max(58, Math.min(H * 0.23, W * 0.67)) : 58,
      foot = slim ? (shelf() ? 68 : 82) : 74;
    const start = Math.max(head - a, Math.min(0, H - foot - b));
    const extra = Math.max(0, Math.ceil(b + start - H + foot));
    // The drawing and its two spectators fit in the gap above the copy.
    // On short phones the rest of the sheet then slides up over it.
    if (i === 1) ink.fit = slim ? clamp((a + start - 24 - shelf()) / W, 0.2, 1) : 1;
    const mark = { top, start, extra };
    top += extra + STEP * H;
    return mark;
  });
  $('.tail').style.height = Math.round(spot(N - 1) + route.at(-1).extra + H) + 'px';
  travel();
}
function travel() {
  let place = 0;
  for (const [i, m] of route.entries()) {
    const y = scrollY - m.top;
    const lift = Math.round(m.start - clamp(y, 0, m.extra));
    if (lift !== m.lift) {
      stops[i].style.top = lift + 'px';
      m.lift = lift;
    }
    if (y >= 0) place = i + clamp((y - m.extra) / (STEP * H));
  }
  return Math.min(place, N - 1);
}
function measure() {
  const m = slim ? 10 : 16;
  calmed = quiet.map((l) => l.map((e) => rect(e, m + (e.dataset.calm === 'say' ? 7 : 0))));
}

/* ---- the eye over the sheet ---- */
const base = () => {
  const i = clamp(Math.floor(pos), 0, N - 2),
    f = pos - i,
    k = smooth(0.265, 0.735, f);
  return roads[i](k);
};
function go(to, secs) {
  const f = flight(cam, to);
  $('[data-back]').hidden = false;
  away = { f, t: 0, d: secs || clamp(0.5 + f.far * 0.32, 0.7, 3.4), to, home: false };
  if (still) away.t = away.d;
}
function home() {
  if (!away || away.home) return;
  if (away.first) {
    away.rush = RUSH;
    return;
  }
  pick.on = 0;
  tag.hidden = true;
  $('[data-back]').hidden = true;
  away = { from: cam.slice(), t: 0, d: still ? 0.001 : 1.1, home: true };
}
function look() {
  if (!away) {
    cam = base();
    return;
  }
  if (away.first) {
    // The end is wherever the page is by now, so whoever scrolls lands in the right place.
    const a = away.first,
      b = base(),
      e = smooth(0, away.d, away.t),
      w = a[2] * (b[2] / a[2]) ** e,
      j = Math.abs(b[2] - a[2]) < 1 ? e : (w - a[2]) / (b[2] - a[2]);
    cam = [mix(a[0], b[0], j), mix(a[1], b[1], j), w];
    if (e >= 1) away = null;
    return;
  }
  const k = clamp(away.t / away.d),
    e = k < 0.5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2;
  if (away.home) {
    const b = base();
    cam = flight(away.from, b)(e);
    if (k >= 1) away = null;
  } else cam = away.f(e);
}
const under = (x, y) => [cam[0] + ((x - W / 2) * cam[2]) / W, cam[1] + ((y - H / 2) * cam[2]) / W]; // the place on the sheet under a point of the window
function visit(d, secs) {
  const s = d[2],
    side = Math.min(W, H) * (slim ? 0.56 : 0.46);
  go([d[0] + s / 2, d[1] + s / 2 + s * 0.1, (s * W) / side], secs);
  Object.assign(pick, { x: d[0], y: d[1], on: 1, t: 0 });
  const name = d[3] >= MAIN ? '' : LIST[d[3]].name;
  tag.textContent =
    (total
      ? `Doodle ${number(total, d[0], d[1]).toLocaleString('en')} of ${total.n.toLocaleString('en')}. `
      : '') +
    (/^(alien|umbrella|eye|octopus|ice|odd|elephant)/.test(name)
      ? 'An '
      : name === 'music'
        ? 'Some '
        : /^robot/.test(name)
          ? (/^robot dog/.test(name) ? cast.dog : cast.robot) + ', a '
          : 'A ') +
    name +
    '.';
  tag.hidden = false;
  pop(420 + ((d[3] * 37) % 300));
}

/* ---- doodles that get up and walk about ---- */
const LEGS =
    /^(cat|octopus|robot|alien|round|hairy|dinosaur|crab|bird|hedgehog|elephant|rabbit|bear|stick man|ladybird|snail|frog)/,
  free = Array.from({ length: 6 }, () => ({ on: false, wait: 1 + Math.random() * 3 }));
function stroll(dt) {
  const px = W / cam[2];
  if (px < 26 || still || boom.cats > 0) {
    free.forEach((w) => {
      if (w.on && px < 14) w.on = false;
    });
    return;
  }
  for (const w of free) {
    if (!w.on) {
      w.wait -= dt;
      if (w.wait > 0) continue;
      w.wait = 1.2;
      const x = (0.06 + Math.random() * 0.88) * W,
        y = (0.08 + Math.random() * 0.84) * H,
        i = Math.round(pos);
      if (!away && calmed[i]?.some((r) => x > r[0] - 40 && x < r[2] + 40 && y > r[1] - 40 && y < r[3] + 40))
        continue;
      const p = under(x, y);
      if (p[0] < 8 || p[1] < 8 || p[0] > SW - 8 || p[1] > SH - 8) continue;
      const d = at(Math.floor(p[0]), Math.floor(p[1]));
      if (
        d[2] === 4 ||
        !LEGS.test(LIST[d[3]].name) ||
        free.some((o) => o.on && o.hx === d[0] && o.hy === d[1])
      )
        continue;
      Object.assign(w, {
        on: true,
        hx: d[0],
        hy: d[1],
        s: d[2] * 0.94,
        who: d[3],
        x: d[0] + d[2] / 2,
        y: d[1] + d[2] / 2,
        pen: Math.random() < 0.5 ? 0 : 1 + Math.floor(Math.random() * 3),
        t: 0,
        face: 1,
        pause: 0.6,
        legs: 3 + Math.floor(Math.random() * 4),
        turn: 0,
      });
      w.tx = w.x;
      w.ty = w.y;
      continue;
    }
    w.t += dt;
    if (w.pause > 0) {
      w.pause -= dt;
      w.turn = Math.sin(w.t * 7) * 0.05;
      w.f = Math.floor(w.t * 2.4) & 1;
      if (w.pause <= 0) {
        if (w.legs-- > 0) {
          const m = under(pulse.x, pulse.y),
            near = pulse.on > 0.5 && Math.hypot(m[0] - w.x, m[1] - w.y) < 9,
            a = near ? Math.atan2(m[1] - w.y, m[0] - w.x) : Math.random() * TAU,
            l = near ? Math.max(0, Math.hypot(m[0] - w.x, m[1] - w.y) - w.s) : 1.2 + Math.random() * 2.6;
          w.tx = w.x + Math.cos(a) * l;
          w.ty = w.y + Math.sin(a) * l * 0.7;
        } else {
          w.tx = w.hx + w.s / 1.88;
          w.ty = w.hy + w.s / 1.88;
          w.back = true;
        }
      }
    } else {
      const dx = w.tx - w.x,
        dy = w.ty - w.y,
        l = Math.hypot(dx, dy),
        v = dt * 1.5 * Math.sqrt(w.s);
      if (Math.abs(dx) > 0.05) w.face = dx > 0 ? 1 : -1;
      w.turn = Math.sin(w.t * 13) * 0.13;
      w.f = Math.floor(w.t * 7) & 1;
      if (l < v) {
        w.x = w.tx;
        w.y = w.ty;
        w.pause = 0.7 + Math.random() * 1.8;
        if (w.back) {
          w.on = w.back = false;
          w.wait = 2 + Math.random() * 5;
        }
      } else {
        w.x += (dx / l) * v;
        w.y += (dy / l) * v;
      }
    }
  }
}
function walkers(cx, cy) {
  free.forEach((w, i) => {
    walkTo[i * 4 + 3] = w.on ? w.s : 0;
    if (!w.on) return;
    walk.set(
      [
        w.x - cx,
        w.y - cy - (w.pause > 0 ? 0 : Math.abs(Math.sin(w.t * 13)) * 0.07 * w.s),
        w.turn,
        w.face * (w.who * 2 + w.f + 1),
      ],
      i * 4,
    );
    walkTo.set([w.hx, w.hy, w.pen], i * 4);
  });
  // The two studio drawings come out of their squares to see the fresh ink.
  if (!away && Math.abs(pos - 1) < 0.34) {
    const box = patch.r[1],
      side = Math.min(box[2] - box[0], box[3] - box[1]) * ink.fit;
    for (let j = 0; j < 2; ++j) {
      const who = toons[j];
      if (who < 0) continue;
      const k = (4 + j) * 4,
        b = still ? 0 : Math.sin(3.1 * t + j),
        x = box[0] + (box[2] - box[0]) * (j ? 0.84 - pocket() * 0.5 : 0.14),
        y = box[1] + (shelf() * 54) / W + side * (guest() ? 0.71 : 0.61) - Math.abs(b) * side * 0.023;
      walk.set([x - cx, y - cy, b * 0.07, (j ? 1 : -1) * (who * 2 + (b > 0 ? 1 : 0) + 1)], k);
      // The page can slide over the drawing on a short portrait screen.
      // Keep both spectators on the paper and out of the lines of type.
      const baseline = calmed[1]?.[0]?.[1] ?? H;
      const top = H / 2 + ((y - cam[1]) * W) / cam[2];
      const scale = slim ? smooth(0, (side * W * 0.14) / cam[2], baseline - top) : 1;
      walkTo.set([-10, -10, j ? 0 : 1, side * (j ? 0.222 : 0.238) * scale], k);
    }
  }
  return walk;
}

/* ---- one picture ---- */
const calmList = new Float32Array(48),
  calmHow = new Float32Array(12),
  calmSay = new Float32Array(12),
  walk = new Float32Array(24),
  walkTo = new Float32Array(24);
function draw() {
  look();
  const z = (W / cam[2]) * V,
    cx = Math.floor(cam[0]),
    cy = Math.floor(cam[1]);
  let n = 0;
  calmHow.fill(0);
  const out =
      away && !away.first
        ? away.home
          ? clamp((away.t / away.d) * 2 - 1)
          : 1 - clamp((away.t / away.d) * 3)
        : 1,
    put = (r, a, say = 0) => {
      if (a <= 0.001 || n > 11) return;
      calmSay[n] = say;
      r.forEach((v, i) => {
        calmList[n * 4 + i] = v * V;
      });
      calmHow[n++] = a;
    };
  stops.forEach((s, i) => {
    const a = (1 - smooth(0.44, 0.493, Math.abs(pos - i))) * out;
    if (Math.abs((s.b ?? -1) - a) > 0.002) {
      s.b = a;
      s.style.opacity = a.toFixed(3);
      s.classList.toggle('on', a > 0.5);
    }
    if (calmed[i])
      calmed[i].forEach((r, j) => put(r, smooth(0, 0.75, a), quiet[i][j].dataset.calm === 'say' ? 1 : 0));
  });
  if (!tag.hidden) put(rect(tag, 12), smooth(0.5, 0.9, away ? away.t / away.d : 0));
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.disable(gl.BLEND);

  G.use({
    uSize: [SW, SH],
    uC: [cx, cy],
    uF: [cam[0] - cx, cam[1] - cy],
    uRes: [canvas.width, canvas.height],
    uZ: z,
    uT: t,
    uCell: page.cell,
    uBoil: 2.6,
    uLife: still ? 0 : 1,
    uGrid: 1,
    uFar: smooth(3.4, 1.5, z),
    uDpr: V,
    uAtlas: page.t,
    uHatch: hatch.t,
    uTone: cat.t,
    uMargin: motion(),
    uPatch: patch.t,
    uRect: patch.rects,
    uCalm: calmList,
    uQuiet: calmHow,
    uSay: calmSay,
    uWalk: walkers(cx, cy),
    uWalkTo: walkTo,
    uTap: [pulse.x * V, pulse.y * V, pulse.on],
    uRing: [boom.x * V, boom.y * V, boom.t > 1 ? (boom.t - 1) * 760 : 0, clamp(1.6 - (boom.t - 1) * 0.5)],
    uCats: boom.cats,
    uPick: [pick.x, pick.y, pick.hop, pick.on],
  });
  cover();
}

/* ---- sound: a biro on paper, all made here ---- */
let ears = null,
  hush = null,
  scratch = 0;
$('[data-sound]').onclick = (e) => {
  const b = e.currentTarget,
    on = b.getAttribute('aria-pressed') !== 'true';
  b.setAttribute('aria-pressed', on);
  b.textContent = on ? 'Sound off' : 'Sound on';
  if (on && !ears) {
    ears = output();
    const n = ears.createBuffer(1, ears.sampleRate, ears.sampleRate),
      d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    ears.noise = n;
    hush = ears.createGain();
    hush.gain.value = 0.5;
    hush.connect(ears.destination);
  }
  on ? ears.resume() : ears.suspend();
};
function rub(len, hz, loud, bend = 1.6) {
  if (!ears || ears.state !== 'running') return;
  const s = ears.createBufferSource(),
    f = ears.createBiquadFilter(),
    g = ears.createGain(),
    a = ears.currentTime;
  s.buffer = ears.noise;
  s.loop = true;
  f.type = 'bandpass';
  f.Q.value = 1.4;
  f.frequency.setValueAtTime(hz, a);
  f.frequency.linearRampToValueAtTime(hz * bend, a + len);
  g.gain.setValueAtTime(0, a);
  g.gain.linearRampToValueAtTime(loud, a + len * 0.3);
  g.gain.linearRampToValueAtTime(0, a + len);
  s.connect(f).connect(g).connect(hush);
  s.start(a, Math.random());
  s.stop(a + len);
}
function pop(hz, loud = 0.2) {
  if (!ears || ears.state !== 'running') return;
  const o = ears.createOscillator(),
    g = ears.createGain(),
    a = ears.currentTime;
  o.frequency.setValueAtTime(hz, a);
  o.frequency.exponentialRampToValueAtTime(hz * 1.9, a + 0.07);
  g.gain.setValueAtTime(loud, a);
  g.gain.exponentialRampToValueAtTime(0.001, a + 0.13);
  o.connect(g).connect(hush);
  o.start(a);
  o.stop(a + 0.14);
}

/* ---- time ---- */
function step(dt, real = dt) {
  if (ears) {
    const v = Math.abs(cam[2] - zoomed) / Math.max(1, cam[2]);
    zoomed = cam[2];
    if ((scratch -= dt) < 0 && v > 0.004) {
      scratch = 0.05 + Math.random() * 0.06;
      rub(0.09, 1700 + Math.random() * 1900, clamp(v * 5, 0.04, 0.3));
    }
  }
  t += dt;
  const f = 1 - Math.exp(-real * 12);
  pos = still || pinned ? aim : mix(pos, aim, f);
  if (Math.abs(pos - aim) < 2e-4) pos = aim;
  // The opening keeps to the clock on the wall, however long a frame takes.
  if (away) away.t += away.first ? real * away.rush : dt;
  pulse.on = still ? 0 : 1 - smooth(0.1, 0.82, t - pulse.time);
  pick.t += dt;
  pick.hop =
    pick.on && !still ? Math.abs(Math.sin(pick.t * 5)) * Math.exp(-(((pick.t % 4.2) - 0.8) ** 2) * 1.4) : 0;
  if (!still && boom.t >= 0) {
    const was = boom.t;
    boom.t += dt;
    if (boom.t < 1) boom.spark += dt * 14;
    if (was < 1 && boom.t >= 1) {
      rub(0.9, 260, 1.3, 0.3);
      rub(0.3, 1200, 0.8, 0.4);
    }
    if ((was < 2.3 && boom.t >= 2.3) || (was < 2.9 && boom.t >= 2.9)) pop(300);
    if (boom.t > 1) {
      boom.cats = Math.max(0, boom.t < 16 ? (boom.t - 1) * 760 : 11400 - (boom.t - 16) * 9000);
      boom.tiles = mix(
        before.length,
        tiles.length,
        (smooth(1.3, 2.3, boom.t) + smooth(1.7, 2.9, boom.t)) / 2,
      );
    }
    if (boom.t < 3.2 || (was < 5 && boom.t >= 5)) pictures();
    if (boom.t > 18) {
      boom.t = -1;
      boom.cats = 0;
    }
  }
  stroll(dt);
}
function frame(now) {
  const gap = Math.max(0, now - last),
    busy =
      (away && away.t < away.d) ||
      Math.abs(pos - aim) > 1e-4 ||
      (boom.t >= 0 && boom.t < 3) ||
      pulse.on > 0.02;
  if (!busy && gap < 40) return;
  last = now;
  if (gap < 1500 && !soon && busy) {
    slow = mix(slow, gap, 0.06);
    if (slow > 30 && quality > 0.55) {
      quality *= 0.88;
      slow = 20;
      fine();
    }
  }
  step(Math.min(gap / 1000, 0.05), Math.min(gap / 1000, 0.5));
  if (still && !busy && drawn === aim + '' + W + H + (away ? away.t : '')) return;
  drawn = aim + '' + W + H + (away ? away.t : '');
  draw();
}
let slow = 16,
  drawn = '';

/* ---- hands ---- */
// Keep the control nearest the reader while the drawing is prepared
// and after a change of orientation, even if the old page has shrunk.
let priorY = 0;
function show(i, control, along = 0) {
  const mark = route[i];
  let lift = along * mark.extra;
  if (control && mark.extra) {
    const box = control.getBoundingClientRect();
    const app = control.closest('.apps');
    const link = app?.querySelector('.app[data-on] a')?.getBoundingClientRect();
    const start = Math.min(box.top, link?.top ?? box.top);
    const end = Math.max(box.bottom, link?.bottom ?? box.bottom);
    const centre = end - start <= H - 148 ? (end + start) / 2 : box.top + box.height / 2;
    lift = clamp(centre + mark.start - mark.lift - H * 0.48, 0, mark.extra);
  }
  scrollTo({ top: mark.top + lift, behavior: 'instant' });
  aim = pos = i;
  scrolled();
}
const scrolled = () => {
  if (!route.length || innerWidth !== W) return;
  priorY = scrollY;
  const v = travel();
  if (route.some((m) => m.extra)) {
    measure();
    drawn = '';
  }
  if (!pinned) aim = clamp(v, 0, N - 1);
  if (away && !away.home && Math.abs(scrollY - away.at) > 30) home();
};
addEventListener('scroll', scrolled, { passive: true, signal });
canvas.addEventListener('click', (e) => {
  if (!page || !cat) return;
  Object.assign(pulse, { x: e.clientX, y: e.clientY, time: t });
  const p = under(e.clientX, e.clientY);
  if (p[0] < 0 || p[1] < 0 || p[0] >= SW || p[1] >= SH) return;
  const d = at(Math.floor(p[0]), Math.floor(p[1]));
  if (pick.on && d[0] === pick.x && d[1] === pick.y) {
    pick.t = 0;
    return home();
  }
  visit(d);
  away.at = scrollY;
});
const zoom = (k) => {
  go([cam[0], cam[1], clamp((away && !away.home ? away.to[2] : cam[2]) * k, 1.6, SW * 1.2)], 0.8);
  away.at = scrollY;
  pick.on = 0;
  tag.hidden = true;
};
$('[data-near]').onclick = () => zoom(0.4);
$('[data-far]').onclick = () => zoom(2.5);
$('[data-back]').onclick = home;
for (const a of $$('a[href^="#"]'))
  a.addEventListener('click', (e) => {
    const i = stops.findIndex((s) => '#' + s.id === a.getAttribute('href'));
    if (i < 0 || signal.aborted || !route.length) return;
    e.preventDefault();
    home();
    scrollTo({ top: spot(i), behavior: still ? 'instant' : 'smooth' });
    stops[i].tabIndex = -1;
    stops[i].focus({ preventScroll: true });
  });
document.addEventListener(
  'focusin',
  (e) => {
    const i = stops.findIndex((s) => s.contains(e.target));
    if (i < 0 || !route.length || pinned || !e.target.matches(':focus-visible')) return;
    home();
    away = null;
    show(i, e.target);
    // A Tab must expose the ink even before its illustration is ready.
    stops.forEach((s, k) => {
      s.b = Number(i === k);
      s.style.opacity = String(s.b);
      s.classList.toggle('on', i === k);
    });
    drawn = '';
  },
  { signal },
);
$('[data-light]').onclick = () => {
  if (!patch) return;
  const page = apps.app;
  if (guest()) {
    requestAnimationFrame(() => {
      if (apps.app === page) change(1, true);
    });
    return;
  }
  if (still) {
    const open = boom.t < 0;
    boom.t = open ? 5.5 : -1;
    boom.tiles = open ? tiles.length : before.length;
    boom.cats = open ? 4000 : 0;
    $('[data-light]').textContent = open ? 'Start again' : 'Light the fuse';
    pop(open ? 300 : 225);
    requestAnimationFrame(() => {
      if (page === apps.app) {
        pictures();
        drawn = '';
      }
    });
    return;
  }
  if (boom.t >= 0 && boom.t < 16) return;
  const r = patch.r[1],
    k = W / views[1][2];
  boom.x = W / 2 + (r[0] + (r[2] - r[0]) * (inset() + ink.fit * 0.5) - views[1][0]) * k;
  boom.y = H / 2 + shelf() + (r[1] + (r[3] - r[1]) * 0.38 * ink.fit - views[1][1]) * k;
  boom.t = 0;
  boom.tiles = before.length;
};

/* ---- begin ---- */
async function start() {
  change(1);
  pens();
  page = new Page(innerWidth < innerHeight * 0.95 ? 96 : 112);
  await Promise.all([prepared(gl), document.fonts.ready]);
  if (signal.aborted) return;
  const restoreReading = bookmark();
  root.classList.add('deep');
  shape();
  restoreReading((i, part, control) => show(i, control));
  hatch = hatching();
  patch = new Patch();
  resize();
  if (pinned) {
    aim = pos = clamp(+q.get('u') || 0, 0, N - 1);
  } else {
    scrolled();
    pos = aim;
  }
  const all = pinned || still,
    fill = () => {
      if (signal.aborted) return;
      const end = page.more(all ? 1e9 : 14);
      if (end || !(page.n = ((page.n || 0) + 1) & 7)) page.look();
      if (end) {
        soon = 0;
        begin();
      } else setTimeout(fill, 0);
    };
  soon = 1;
  if (!all && scrollY < 40) opening();
  const complete = page.more(all ? 1e9 : 60);
  page.look();
  draw();
  root.classList.add('lit');
  if (complete) {
    soon = 0;
    begin();
  } else {
    // The view already moves back while the rest of the doodles are drawn.
    if (away) begin();
    fill();
  }
}
// Close on one doodle in the ink of the name. From there the view goes back.
function opening() {
  const [x, y, w] = views[0],
    mid = y - ((w * H) / W) * 0.1;
  let d = null,
    least = 1e9;
  for (let j = Math.floor(y) - 20; j < y + 14; j++)
    for (let i = Math.floor(x) - 30; i < x + 30; i++) {
      const o = at(i, j),
        far = Math.hypot(i + o[2] / 2 - x, j + o[2] / 2 - mid),
        { name, wear } = LIST[o[3]];
      if (o[0] !== i || o[1] !== j || far >= least || wear < 0) continue;
      if (!/^(cat|round fellow|snail|robot dog)/.test(name)) continue;
      d = o;
      least = far;
    }
  if (!d) return;
  const s = d[2],
    side = Math.min(W, H) * (slim ? 0.56 : 0.46);
  away = {
    first: [d[0] + s / 2, d[1] + s * 0.82, (s * W) / side],
    t: -HOLD,
    d: PULL,
    to: views[0],
    home: false,
    at: scrollY,
    rush: 1,
  };
  cam = away.first;
  // It is drawn before all others, and then the rows its neighbours are in.
  const need = new Array(16).fill(0);
  for (let j = -6; j < 7; j++) for (let i = -8; i < 9; i++) need[at(d[0] + i, d[1] + j)[3] >> 5]++;
  need[d[3] >> 5] = 1e9;
  need[MAIN >> 5] = 1e8;
  page.order.sort((a, b) => (b === d[3]) - (a === d[3]) || need[b >> 5] - need[a >> 5] || a - b);
}
let going = false;
function begin() {
  if (going) return;
  going = true;
  last = performance.now();
  if (!pinned)
    whileVisible(frame, {
      signal,
      resume(time) {
        last = time;
      },
    });
  else done();
}
const done = () => {
  document.title = title + ' ready';
};
window.world = {
  run(n) {
    for (let i = 0; i < n; i++) step(0.05);
    draw();
  },
};
window.photograph = (u, warm = 0) => {
  aim = pos = clamp(u, 0, N - 1);
  away = null;
  for (let i = 0; i < warm; i++) step(0.05);
  draw();
};
async function wait() {
  while (innerWidth < 2 || innerHeight < 2) await new Promise(requestAnimationFrame);
  await start();
  if (signal.aborted) return;
  let timer;
  addEventListener(
    'resize',
    () => {
      if (innerWidth < 2) return;
      const w = W,
        h = H;
      if (innerWidth === w && Math.abs(innerHeight - h) < 130 && touch) return;
      const i = clamp(Math.round(aim), 0, N - 1),
        mark = route[i];
      const along = mark.extra ? clamp((priorY - mark.top) / mark.extra) : 0;
      const control = readingApp(false, stops[i]);
      resize();
      if (!pinned) show(i, control, along);
      drawn = '';
      draw();
      clearTimeout(timer);
      timer = setTimeout(() => {
        measure();
        draw();
      }, 200);
    },
    { signal },
  );
  const observer = new ResizeObserver(() => {
    if (!W || !H) return;
    const fit = ink.fit;
    layout();
    if (fit !== ink.fit) pictures();
    measure();
    drawn = '';
    if (pinned) draw();
  });
  for (const el of quiet.flat()) observer.observe(el);
  signal.addEventListener(
    'abort',
    () => {
      clearTimeout(timer);
      observer.disconnect();
    },
    { once: true },
  );
  if (still && !pinned) done();
}
await wait();
