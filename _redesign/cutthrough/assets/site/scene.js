/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Nothing here has a surface. Every thing is a flat opening cut in the page, and behind each opening there is a place. The places hold still; only the openings move.
import { whileVisible } from './visible.js';
import { apps } from './apps.js';
import { Opening } from './cut/emblem.js';
import { bookmark, afterTurn } from './reader.js';
import { open, gl, soft } from './cut/gl.js';
import * as C from './cut/crew.js';
import { Paper } from './cut/paper.js';
import * as S from './cut/shapes.js';
import { write, nameLines } from './kit/strokes.js';
import { before, tiles as spelt, game } from './speller.js';
const { clamp, mix, smooth } = S,
  root = document.documentElement,
  $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  q = new URLSearchParams(location.search),
  pinned = q.has('u'),
  still = matchMedia('(prefers-reduced-motion: reduce)').matches || q.has('still'),
  title = document.title;
const canvas = $('.view');
open(canvas, { antialias: !root.hasAttribute('data-low-power'), stencil: true });
canvas.addEventListener('webglcontextlost', () => root.classList.remove('deep', 'lit'));
const paper = new Paper(),
  stops = $$('.stop'),
  N = stops.length,
  spots = Object.fromEntries($$('[data-spot]').map((e) => [e.dataset.spot, e])),
  cards = $$('[data-card]');
await Promise.all([
  document.fonts.ready,
  paper.prepare('valley', 'poppies', 'balloons', 'sun', 'forest', 'reef', 'dunes', 'storm', 'clouds'),
]);
const restoreReading = bookmark();
root.classList.add('deep');
restoreReading();
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255),
  SHEET = stops.map((s) => hex(getComputedStyle(s).getPropertyValue('--paper').trim())),
  dark = (c, k = 0.7) => c.map((v) => v * k),
  IVORY = hex('#f7f1e6');
let W = 0,
  H = 0,
  K = 1,
  slim = false,
  t = 0,
  last = 0,
  res = 1,
  pace = 16,
  box = {},
  tops = [],
  card = [],
  font,
  tiles,
  opening;
const lean = { x: 0, y: 0, tx: 0, ty: 0 },
  hand = { x: -1, y: -1, live: false },
  // Open every letter on the first frame. The last paper scraps are still falling.
  name = { t: still || pinned ? 9 : 2.22, in: 0, want: 0 },
  dog = { x: -1, step: 0, v: 0, face: 1, turn: 1, go: 0 },
  blast = { t: -1, fuse: -1 },
  word = { t: -1 },
  talk = { k: 0, want: 0 },
  tea = { t: -1 },
  door = { k: 0.5, want: 0.5 },
  coat = { arm: 0 };

/* ---- where things are ---- */
function lay() {
  W = root.clientWidth;
  H = innerHeight;
  slim = W < 760;
  const y = scrollY;
  for (const k in spots) {
    const r = spots[k].getBoundingClientRect();
    box[k] = {
      x: r.left,
      y: r.top + y,
      w: r.width,
      h: r.height,
      cx: r.left + r.width / 2,
      cy: r.top + y + r.height / 2,
    };
  }
  tops = stops.map((s) => s.offsetTop).concat(root.scrollHeight);
  card = cards.map((e) => {
    const r = e.getBoundingClientRect();
    return [r.left, r.top + y, r.width, r.height];
  });
  const b = box.name,
    T = write(nameLines({ narrow: slim }), { height: 1, gap: slim ? 0.46 : 0.47, lead: slim ? 1.44 : 1.4 }),
    fat = slim ? 0.32 : 0.335,
    w = T.box.w + fat,
    h = T.box.h + fat;
  let sx = b.w / w,
    sy = b.h / h;
  sy = Math.min(sy, sx * (slim ? 2.05 : 1.3));
  sx = Math.min(sx, sy * 1.15);
  const f = fat * (slim ? sx * 1.08 : (sx + sy) / 2);
  font = {
    T,
    sx,
    sy,
    f,
    cx: b.cx,
    cy: b.cy,
    of: T.letters.map((_, i) => T.strokes.filter((_, j) => T.of[j] === i)),
    floor: b.cy + (T.box.h / 2) * sy + f / 2,
  };
  font.wide = 0;
  const c = box.tiles,
    n = Math.max(5, spelt.length), // five balloons at full size, or more of them smaller
    s = Math.min(c.w / (n * 1.0), c.h);
  tiles = spelt.map(({ letter: l, i, late }) => {
    const g = write([l], { height: 1 });
    return { l, late, cx: c.x + (slim ? (c.w - s * n) / 2 : 0) + (i + 0.5) * s, cy: c.cy, s, st: g.strokes };
  });
  const area = Math.max(1, W * H);
  K = Math.min(devicePixelRatio || 1, 2, Math.sqrt((soft && !pinned ? 940000 : 4e6) / area));
  res = Math.min(res, Math.sqrt((soft && !pinned ? 380000 : 1.8e6) / area));
  const cw = Math.round(W * K),
    ch = Math.round(H * K);
  if (canvas.width !== cw || canvas.height !== ch) {
    canvas.width = cw;
    canvas.height = ch;
  }
  if (dog.x < 0) dog.x = b.x + b.w * (slim ? 0.8 : 0.895);
}
const at = (shape, x, y) => S.put(shape, x, y);
// a place is hung behind the page so that it looks right through its own opening when that opening is at rest
const hang = (b, i, size, dx = 0, dy = 0) => {
  let y = b.cy - tops[i];
  if (tops[i + 1] - tops[i] > H * 1.12) y = Math.min(y, H * 0.55);
  y += (b.cy - scrollY - y) * 0.45;
  return { mid: [b.cx + dx * b.w, y + dy * b.h], size };
};

/* ---- one moment ---- */
function move(dt) {
  t += dt;
  const ease = (a, b, r) => mix(b, a, Math.exp(-dt * r));
  lean.x = ease(lean.x, lean.tx + (still ? 0 : 0.16 * Math.sin(t * 0.31)), 3.2);
  lean.y = ease(lean.y, lean.ty + (still ? 0 : 0.1 * Math.sin(t * 0.23 + 1)), 3.2);
  const y = scrollY,
    on = (i) => tops[i] < y + H * 0.72 && tops[i + 1] > y + H * 0.28;
  if (on(0) || name.t > 0) name.t += dt;
  name.in = clamp(name.in + (Math.sign(name.want - name.in) * dt) / 1.7);
  {
    const s = dogs(),
      home = box.name.x + box.name.w * (slim ? 0.8 : 0.895),
      goal = clamp(hand.live && on(0) ? hand.x : home, s, W - s),
      d = goal - dog.x,
      far = Math.abs(d) > s * (dog.go > 0.1 ? 0.12 : 0.75),
      v = far ? Math.sign(d) * Math.min(1.25, 0.35 + Math.abs(d) / s / 3) : 0;
    dog.v = ease(dog.v, v, 4);
    dog.x += dog.v * s * dt;
    dog.step += (Math.abs(dog.v) * dt) / 0.97;
    dog.go = ease(dog.go, clamp(Math.abs(dog.v) * 2.2), 6);
    if (Math.abs(d) > s * 0.5 && far) dog.face = Math.sign(d);
    dog.turn = ease(dog.turn, dog.face, 7);
  }
  if (blast.fuse >= 0) {
    blast.fuse += dt;
    if (blast.fuse > 1.7) {
      blast.fuse = -1;
      blast.t = 0;
    }
  }
  if (blast.t >= 0) {
    blast.t += dt;
    if (blast.t > 8) blast.t = -1;
  }
  if (on(1)) word.t = Math.max(0, word.t) + dt;
  else if (tops[1] > y + H || tops[2] < y) word.t = -1;
  talk.k = ease(talk.k, talk.want, 2.4);
  if (tea.t >= 0) {
    tea.t += dt;
    if (tea.t > 7) tea.t = -1;
  }
  door.k = ease(door.k, on(5) || pinned ? door.want : 0.1, 2.2);
  coat.arm = ease(coat.arm, hand.live ? clamp((H * 0.5 - hand.y) / H, -0.5, 0.5) * 0.22 : 0, 3);
}
const dogs = () => (slim ? 0.3 : 0.36) * (font.sy + font.f) * 0.82;
function draw() {
  const y = scrollY,
    items = [],
    frames = {},
    eye = [lean.x * 0.42, lean.y * 0.24],
    base = [-lean.x * 7, 3 + lean.y * 6],
    seen = (i) => tops[i] < y + H && tops[i + 1] > y,
    rims = SHEET.map((c) => dark(c)),
    add = (i, shape, world, more = {}) => {
      const s = more.deep ?? 1;
      items.push({ shape, world, rim: rims[i], shift: [base[0] * s, base[1] * s], ...more });
    },
    flat = (shape, c, more = {}) => items.push({ shape, flat: c, ...more }),
    end = (i, from) => {
      for (let k = from; k < items.length; k++) items[k].within ||= [tops[i] - y, tops[i + 1] - y];
    };
  if (seen(0)) {
    const from0 = items.length;
    const L = [],
      k = smooth(0, 1, name.in),
      grow = font.f * (1 + 11 * k * k),
      w = [tops[0] - y, tops[1] - y],
      fell = [];
    font.T.letters.forEach((l, i) => {
      const a = name.t - 0.55 - i * 0.115,
        x = font.cx + l.x * font.sx,
        Y = font.cy - l.y * font.sy - y;
      if (a < 0) return;
      L.push(...at(S.letter(font.of[i], font.cx, font.cy, font.sx, font.sy, grow), 0, -y));
      if (a < 1.6) fell.push([i, a, x, Y]);
    });
    if (k > 0.985) L.splice(0, L.length, S.rect(-9, w[0], W + 18, w[1] - w[0]));
    if (L.length) add(0, L, 'valley', { within: w });
    frames.valley = hang(
      box.name,
      0,
      mix((font.T.box.h * font.sy + font.f) * (slim ? 0.6 : 0.53), H * 0.56, k),
    );
    frames.valley.mid[0] = mix(frames.valley.mid[0], W / 2, k);
    frames.valley.mid[1] = mix(frames.valley.mid[1], H * 0.5, k);
    for (const [i, a, x, Y] of fell) {
      const r = (i % 2 ? 1 : -1) * (0.25 + ((i * 37) % 10) / 14),
        g = 1500 * a * a * 0.5 - 90 * a,
        sh = S.put(
          S.letter(
            font.of[i],
            -font.T.letters[i].x * font.sx,
            font.T.letters[i].y * font.sy,
            font.sx,
            font.sy,
            font.f,
          ),
          x + r * 60 * a,
          Y + g,
          1 + a * 0.12,
          r * a * 1.5,
        );
      flat(S.put(sh, 10 + 30 * a, 16 + 44 * a), [0.1, 0.06, 0.12, 0.2 * (1 - a / 1.7)], { within: w });
      flat(sh, dark(SHEET[0], 0.93), { within: w });
    }
    const s = dogs();
    add(
      0,
      S.put(C.fetch({ step: dog.step, go: dog.go, t }), dog.x, font.floor - y + 3, s, 0, dog.turn, s),
      'poppies',
      { within: w, deep: 0.8 },
    );
    const r = hang({ ...box.name, cy: font.floor - s * 0.78 }, 0, s * 1.02);
    r.mid[0] = W * 0.5;
    frames.poppies = r;
    r.eye = eye;
    end(0, from0);
  }
  if (seen(1) && opening) {
    const from = items.length;
    opening.draw({ box, scroll: y, t, still, add, flat, frames, hang });
    end(1, from);
  } else if (seen(1)) {
    const from1 = items.length;
    const b = box.bomb,
      s = Math.min(b.w / 44, b.h / 49),
      hot = blast.fuse >= 0 ? blast.fuse / 1.7 : 0,
      B = S.bomb(
        blast.fuse >= 0 ? blast.fuse * 7 : 0.1 * Math.sin(t * 0.8),
        1 + 0.25 * hot * Math.abs(Math.sin(t * 13)),
      ),
      sw = 1 + 0.05 * hot * hot,
      cx = b.cx - 2 * s,
      cy = b.cy + 4 * s - y,
      body = S.put(B.body, cx, cy, s * sw),
      spark = S.put(B.spark, cx, cy, s * sw),
      w = [tops[1] - y, tops[2] - y];
    add(1, [...body, ...spark], 'sun', { deep: 1.5, within: w });
    // Botch stands on it, and waves for as long as the fuse burns
    const bs = s * 7.6,
      bx = cx - 6.5 * s,
      by = cy - 12.9 * s * sw,
      rider = S.put(C.botch({ t, arm: smooth(0, 0.25, hot) }), bx, by, bs);
    add(1, rider, 'poppies', { deep: 0.8, within: w });
    // Fetch sits just outside the edge that crumbles away.
    const paw = cy + s * 18,
      ds = s * 7.1;
    const dog = S.put(C.sitting({ t }), cx + s * 18, paw, ds, 0, -1);
    add(1, dog, 'poppies', { deep: 0.8, within: w });
    // Give both cutouts their own horizon in the meadow. At the foot
    // of the page the dog would otherwise sit deep below the grass.
    const horizon = by - bs * 0.9,
      span = bs * 1.05;
    if (!frames.poppies || y > tops[1] - H * 0.32)
      frames.poppies = { mid: [bx, horizon], size: span, hot: [0, (paw - ds * 0.93 - horizon) / span] };
    const e = blast.t < 0 ? 0 : smooth(0, 1.1, blast.t),
      out = blast.t < 0 ? 0 : smooth(5.6, 7.4, blast.t),
      far = Math.hypot(W, H) * 1.05,
      r1 = far * e * e,
      r0 = far * out * out;
    frames.sun = hang(b, 1, s * 26, 0, 0.06);
    const f = frames.sun,
      z = e * (1 - out);
    f.size = mix(f.size, H * 0.52, z);
    f.mid = [mix(f.mid[0], W * 0.5, z), mix(f.mid[1], H * 0.5, z)];
    const T = [],
      falls = [];
    tiles.forEach((g, i) => {
      const h = g.s * 0.74,
        fat = g.s * 0.205,
        a = word.t - (g.late ? 2.6 + (i - before.length) * 0.75 : 0);
      const c = S.letter(g.st, g.cx, g.cy - y, h, h, fat);
      if (!g.late || a > 0 || still) T.push(...c);
      else if (a > -0.8) flat(c, dark(SHEET[1], mix(1, 0.72, smooth(-0.8, -0.1, a))));
      if (g.late && a > 0 && a < 1.3 && !still) falls.push([g, a, i]);
    });
    add(1, T, 'balloons', { deep: 0.7 });
    frames.balloons = hang(box.tiles, 1, (tiles[0]?.s ?? box.tiles.h) * 0.82, slim ? 0 : -0.02);
    for (const [g, a, i] of falls) {
      const r = i % 2 ? 0.7 : -0.5,
        p = S.put(
          S.letter(g.st, 0, 0, g.s * 0.74, g.s * 0.74, g.s * 0.205),
          g.cx + r * 40 * a,
          g.cy - y + 700 * a * a - 60 * a,
          1,
          r * a * 2,
        );
      flat(S.put(p, 6 + 12 * a, 9 + 20 * a), [0, 0, 0, 0.22 * (1 - a / 1.3)]);
      flat(p, dark(SHEET[1], 1.25));
    }
    if (blast.t >= 0 && r1 > 2) {
      const ring = [S.solid(S.oval(cx, cy, r1, r1, 0, 90))];
      if (r0 > 2) ring.push(S.gap(S.oval(cx, cy, r0, r0, 0, 90)));
      items.push({ shape: ring, world: 'sun', within: w });
      const clip = [cx, cy, r0, r1],
        c = { clip, within: w };
      flat([...body, ...spark, ...rider, ...dog], IVORY, c);
      flat(T, IVORY, c);
      for (const [x, Y, a, h] of card) {
        const p = slim ? 12 : 22;
        flat([S.rect(x - p, Y - y - p, a + p * 2, h + p * 2, p * 0.9)], SHEET[1], c);
      }
    }
    end(1, from1);
  }
  if (seen(2)) {
    const from2 = items.length;
    const b = box.coat,
      s = Math.min(b.h / 1.06, b.w / 0.8),
      c = S.coat(t, 1 + Math.abs(lean.x), coat.arm),
      x = b.cx + (slim ? 0.045 : 0.02) * s,
      fy = b.y + b.h - y;
    add(2, S.put(c, x, fy, s), 'forest', { deep: 1.4 });
    const f = (frames.forest = hang(b, 2, s * 0.47, 0, 0.02));
    f.hot = [(x + c.lamp[0] * s - f.mid[0]) / f.size, (f.mid[1] - fy - c.lamp[1] * s) / f.size];
    end(2, from2);
  }
  if (seen(3)) {
    const from3 = items.length;
    const b = box.heads,
      s = Math.min(b.h / 142, b.w / (slim ? 206 : 290)),
      foot = b.y + b.h - y + 8,
      hw = 50 * s,
      gapW = b.w - 4 * hw,
      near = clamp(talk.k),
      in_ = (gapW / 2) * near,
      beat = (t * 0.5) % 2,
      loud = still ? 0.4 : Math.max(0, Math.sin(t * 9)) * 0.7 + 0.3,
      lx = b.x + hw + in_ - 1.5 * s * near,
      rx = b.x + b.w - hw - in_ + 1.5 * s * near,
      top = foot - 146 * s;
    add(3, S.put(S.head(beat < 1 ? loud : 0.1), lx, top, s), 'reef', { deep: 1.4 });
    add(3, S.put(S.head(beat < 1 ? 0.1 : loud), rx, top, s, 0, -1, s), 'dunes', { deep: 1.4 });
    const w = slim ? b.w * 0.56 : b.w * 0.42;
    frames.reef = hang({ ...b, cx: b.x + hw * 1.04, w }, 3, 71 * s);
    frames.dunes = hang({ ...b, cx: b.x + b.w - hw * 1.04, w }, 3, 71 * s);
    for (let i = 0; i < 7; i++) {
      const u = ((still ? 4.4 : t) * 0.085 + i / 7) % 1,
        r = i * 2.4,
        m = top + 80 * s,
        x = mix(lx - hw * 0.35, rx + hw * 0.5, u),
        wob = Math.sin(u * 9 + r) * 9 * s * Math.sin(u * Math.PI),
        rise = -(26 + (i % 3) * 9) * s * Math.sin(u * Math.PI) ** 2 * (1 - near * 0.8),
        z = (8.6 + 3.2 * (i % 3)) * s * smooth(0, 0.1, u) * smooth(1, 0.86, u);
      if (z < 2) continue;
      const dy = Math.cos(u * 9 + r) * 0.22 - Math.cos(u * Math.PI) * 0.3 * (1 - near);
      items.push({
        shape: S.put(S.fish(t, r), x, m + wob + rise, z, dy * 0.6),
        world: 'reef',
        rim: x - z * 1.5 > lx + hw * 0.95 && rims[3],
        shift: [base[0] * 0.5, base[1] * 0.5],
      });
    }
    for (let i = 0; i < 4; i++) {
      const u = ((still ? 2.7 : t) * 0.07 + i / 4 + 0.1) % 1,
        r = i * 1.9,
        x = mix(rx + hw * 0.1, lx - hw * 0.4, u),
        Y = top + (74 - 58 * Math.sin(u * Math.PI) - 7 * (i % 2) + 4 * Math.sin(t * 0.9 + r)) * s,
        z = (6.4 + 2 * (i % 2)) * s * smooth(0, 0.1, u) * smooth(1, 0.88, u);
      if (z > 2)
        items.push({
          shape: S.put(S.bird(t + r), x, Y, z, -0.12, -1),
          world: 'dunes',
          rim: x + z * 1.3 < rx - hw * 0.95 && rims[3],
          shift: [base[0] * 0.5, base[1] * 0.5],
        });
    }
    end(3, from3);
  }
  if (seen(4)) {
    const from4 = items.length;
    const b = box.tea,
      s = Math.min(b.w / 3.55, b.h / 1.95),
      foot = b.cy - y + s * 0.88,
      p = tea.t < 0 ? 0 : smooth(0, 1.1, tea.t) * (1 - smooth(5, 6.2, tea.t)),
      left = b.cx - 1.78 * s,
      cx = left + 0.76 * s,
      cu = 0.98 * s,
      a = -0.6 * p,
      px = left + 2.42 * s - 0.06 * s * p,
      py = foot - (0.1 + 0.82 * p) * s;
    const tilt = S.put(S.pot(), 0, 0.45 * s, s, 0),
      P = S.put(tilt, px, py - 0.45 * s, 1, a);
    add(4, P, 'storm', { deep: 1.4 });
    add(4, S.put(S.cup(), cx, foot, cu), 'storm');
    const tip = S.put([[[-1.27, -0.82]]], 0, 0.45 * s, s, 0),
      [ux, uy] = S.put(tip, px, py - 0.45 * s, 1, a)[0][0];
    const fl = tea.t < 0 ? 0 : smooth(1.0, 1.35, tea.t),
      dn = tea.t < 0 ? 0 : smooth(4.7, 5.1, tea.t);
    if (fl > 0 && dn < 1) {
      const ey = foot - cu * 0.55,
        Q = [];
      for (let i = 0; i <= 16; i++) {
        const k = mix(dn, fl, i / 16);
        Q.push([
          ux + (cx + 0.06 * s - ux) * (1 - (1 - k) ** 2) + Math.sin(k * 14 - t * 11) * 0.006 * s,
          uy + (ey - uy) * k ** 1.5,
        ]);
      }
      items.push({ shape: S.limb(Q, (k) => s * mix(0.115, 0.075, k)), world: 'storm' });
    }
    for (let i = 0; i < 3; i++)
      items.push({
        shape: S.put(
          S.steam(t, 1.02 + 0.14 * i, i * 2.1),
          cx + (i - 1) * 0.22 * s,
          foot - cu * 0.7,
          s * (0.66 + 0.28 * (tea.t > 4 ? 1 : 0) * smooth(4, 5.5, tea.t) * (1 - smooth(6, 7, tea.t))),
        ),
        world: 'storm',
      });
    frames.storm = hang(b, 4, b.h * 0.5, 0.1, 0.06);
    end(4, from4);
  }
  if (seen(5)) {
    const from5 = items.length;
    const b = box.door,
      w = Math.min(b.w * 0.6, b.h * 0.5),
      h = Math.min(b.h, w * 2.0),
      foot = b.y + b.h - y,
      x = slim ? b.cx - w * 0.42 : b.x + b.w * 0.24,
      r = w / 2,
      arch = (x, w, f, up, sx = 1) => {
        const P = [[x, foot + f]];
        for (let i = 0; i <= 28; i++) {
          const g = Math.PI - (i / 28) * Math.PI,
            X = 0.5 + 0.5 * Math.cos(g);
          P.push([x + X * w * sx, foot - (h - r) * 1 - Math.sin(g) * r + 0 * up]);
        }
        P.push([x + w * sx, foot + f]);
        return P;
      };
    add(5, [arch(x, w, 0, 0)], 'clouds', { deep: 2.4 });
    frames.clouds = hang(b, 5, h * 0.52, 0, 0.02);
    frames.clouds.mid[0] = x + w / 2;
    const an = mix(0.0, 2.5, door.k),
      c = Math.cos(an),
      z = Math.sin(an),
      P = arch(x, w, 0, 0).map(([X, Y]) => {
        const k = (X - x) / w,
          q = 1 + 0.26 * z * k;
        return [x + k * w * c * q, foot - h * 0.52 + (Y - foot + h * 0.52) * q];
      });
    const leaf = hex(c > 0 ? '#e9583a' : '#c9452b');
    flat(P.map((p) => p) && [P], leaf);
    const inner = (u0, u1, v0, v1) =>
      S.rect(0, 0, 1, 1).map(([a, d]) => {
        const k = mix(u0, u1, a),
          q = 1 + 0.26 * z * k;
        return [x + k * w * c * q, foot - h * 0.52 + (-h * mix(v0, v1, d) + h * 0.52) * q];
      });
    for (const [a, d, e, g] of [
      [0.16, 0.84, 0.1, 0.38],
      [0.16, 0.84, 0.46, 0.72],
    ])
      flat([S.solid(inner(a, d, e, g))], dark(leaf, 0.86));
    const kn = inner(0.88, 0.95, 0.4, 0.435);
    flat([S.solid(kn)], hex('#ffd9a0'));
    const s = Math.min(h * 0.25, W * 0.2),
      room = W - (x + w), // to the right of the door
      cx = Math.min(x + w + s * 0.4, W - s * 0.5);
    if (room > s * 2.1)
      add(5, S.put(C.botch({ t, arm: door.k }), x + w + s * 1.5, foot + 2, s, 0, -1, s), 'poppies', {
        deep: 0.8,
      });
    add(5, S.put(C.sitting({ t }), cx, foot + 2, s, 0, -1, s), 'poppies', { deep: 0.8 });
    if (!frames.poppies) {
      frames.poppies = hang({ ...b, cy: foot + y - s * 0.74 }, 5, s * 0.88);
      frames.poppies.mid[0] = cx + s * 0.3;
    }
    end(5, from5);
  }
  for (const k in frames) frames[k].eye = eye;
  paper.draw(
    W,
    H,
    K,
    res,
    t + 8,
    SHEET.map((c, i) => [tops[i] - y, tops[i + 1] - y, c]),
    items,
    frames,
  );
}

/* ---- running ---- */
const quality = () => {
  res = soft ? (pinned || still ? +q.get('res') || 0.62 : 0.34) : Math.min(K, 1);
};
let settle = 0;
let pending = 0;
function wake() {
  if (!still || pinned || pending || document.hidden) return;
  pending = requestAnimationFrame(() => {
    pending = 0;
    if (!document.hidden) draw();
  });
}
function tick(now) {
  const gone = Math.max(0, now - last);
  last = now;
  if (gone < 200) {
    pace = mix(pace, gone, 0.06);
    if (++settle > 50) {
      if (pace > 24 && res > 0.3) {
        res *= 0.84;
        settle = 0;
      } else if (pace < 13 && !soft && res < Math.min(K, 1.25, Math.sqrt(1.8e6 / (W * H)))) {
        res = Math.min(res * 1.1, K, 1.25, Math.sqrt(1.8e6 / (W * H)));
        settle = 0;
      }
    }
  }
  move(Math.min(0.05, gone / 1000));
  draw();
  if (!root.classList.contains('lit')) root.classList.add('lit');
}
const run = (n) => {
  for (let i = 0; i < n; i++) move(0.05);
  draw();
  gl.finish();
  return n;
};
const show = (u) => {
  const i = Math.min(N - 2, Math.floor(u));
  scrollTo({ top: tops[i] + (tops[i + 1] - tops[i]) * (u - i), behavior: 'instant' });
};
quality();
lay();
let hold,
  readY = scrollY;
const again = () => {
  clearTimeout(hold);
  hold = setTimeout(() => {
    const turn = !pinned && root.clientWidth !== W;
    const old = readY + H / 3;
    const i = turn
      ? Math.max(
          0,
          Math.min(
            N - 1,
            tops.findLastIndex((top) => top <= old),
          ),
        )
      : 0;
    const part = turn ? clamp((old - tops[i]) / Math.max(1, tops[i + 1] - tops[i])) : 0;
    if (turn) quality();
    lay();
    if (turn) {
      const target = tops[i] + part * (tops[i + 1] - tops[i]) - H / 3;
      scrollTo({ top: afterTurn(target, stops[i]), behavior: 'instant' });
      readY = scrollY;
    }
    wake();
    if (pinned) draw();
  }, 80);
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
    if (root.clientWidth === W) readY = scrollY;
    wake();
  },
  { passive: true },
);
let home;
addEventListener('click', (e) => {
  if (still || e.target.closest('a,button,.copy')) return;
  hand.x = e.clientX;
  hand.y = e.clientY;
  hand.live = true;
  lean.tx = clamp((hand.x / W - 0.5) * 2, -1, 1);
  lean.ty = clamp((0.5 - hand.y / H) * 2, -1, 1);
  clearTimeout(home);
  home = setTimeout(() => {
    hand.live = false;
    lean.tx = lean.ty = 0;
  }, 4000);
});
const flip = (sel, f, on, off) => {
  const b = $(sel);
  b.onclick = () => {
    const v = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', v);
    b.textContent = v ? on : off;
    f(v);
    wake();
  };
};
flip(
  '[data-through]',
  (v) => {
    name.want = +v;
    name.t = Math.max(name.t, 5);
    root.classList.toggle('through', v);
    if (v) scrollTo({ top: 0, behavior: still ? 'instant' : 'smooth' });
    if (still) name.in = +v;
  },
  'Come back',
  'Put your head through',
);
flip(
  '[data-together]',
  (v) => {
    talk.want = +v;
    if (still) talk.k = +v;
  },
  'Let them be',
  'Put their heads together',
);
flip(
  '[data-door]',
  (v) => {
    door.want = v ? 1 : 0.5;
    if (still) door.k = door.want;
  },
  'Close it a little',
  'Open the door',
);
const light = $('[data-light]');
const fuse = light.textContent;
function select({ app, d }) {
  blast.t = blast.fuse = word.t = -1;
  opening = app && app !== game ? new Opening(app, apps.at, t, d) : null;
  light.toggleAttribute('data-pattern', !!opening);
  light.textContent = opening ? 'Change the view' : fuse;
  if (d) {
    if (pinned) draw();
    else wake();
  }
}
apps.onFrame(select);
select({ app: apps.app });
light.onclick = () => {
  if (opening) {
    opening.turn(t);
    wake();
    if (pinned) draw();
    return;
  }
  if (still) {
    blast.t = blast.t < 0 ? 3 : -1;
    wake();
    return;
  }
  if (blast.fuse < 0 && blast.t < 0) blast.fuse = 0;
};
$('[data-pour]').onclick = () => {
  if (still) {
    tea.t = tea.t < 0 ? 3 : -1;
    wake();
    return;
  }
  if (tea.t < 0) tea.t = 0;
};
for (const a of $$('a[href^="#"]'))
  a.addEventListener('click', (e) => {
    const s = $(a.getAttribute('href'));
    if (!s) return;
    e.preventDefault();
    scrollTo({ top: s.offsetTop, behavior: still ? 'instant' : 'smooth' });
    s.tabIndex = -1;
    s.focus({ preventScroll: true });
  });
window.world = { run };
window.photograph = (u, warm = 0) => {
  show(u);
  return run(warm);
};
const ready = () => {
  root.classList.add('lit');
  document.title = title + ' ready';
};
if (pinned) {
  show(+q.get('u') || 0);
  run(+(q.get('warm') || 40));
  ready();
} else if (still) {
  t = 4;
  draw();
  ready();
  document.addEventListener('visibilitychange', wake);
} else
  whileVisible(tick, {
    resume(time) {
      last = time;
    },
  });
