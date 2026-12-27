/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One sheet of squared paper, millions of doodles. The page scrolls; the scroll carries you over the sheet, down among the doodles, and out again.
import { bookmark } from './reader.js';
import { open, gl, soft, Program, cover, WHOLE } from './doodles/gl.js';
import { SW, SH, MAIN, turn, at, count, number, nearest, flight } from './doodles/sheet.js';
import { VIEW } from './doodles/shade.js';
import { LIST, Page, Patch, hatching, block, bomb, bang, tile } from './doodles/pictures.js';
import { portrait, eyes, nose, mouth, tip } from './doodles/cat.js';
import { nameLines } from './kit/strokes.js';
import { clamp, mix, smooth, TAU } from './kit/shape.js';
import { before, cast, tiles } from './words.js';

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
canvas.addEventListener('webglcontextlost', () => root.classList.remove('deep', 'lit'));
const restoreReading = bookmark();
root.classList.add('deep');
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
  away = null,
  cam = [0, 0, 100],
  calmed = [],
  zoomed = 0;
const mouse = { x: -9999, y: -9999, on: 0, seen: false },
  boom = { t: -1, x: 0, y: 0, cats: 0, tiles: before.length, spark: 0, drawn: '' },
  pick = { x: -9, y: -9, on: 0, hop: 0, t: 0 },
  mine = { x: 0, y: 0, r: 0, on: 0, lines: null },
  held = new Map();
const STEP = 1.35,
  spot = (i) => i * STEP * H;

/* ---- where things are, for this window ---- */
function shape() {
  W = innerWidth;
  H = innerHeight;
  slim = W < H * 0.95;
  root.classList.toggle('slim', slim);
  root.style.setProperty('--h', H + 'px');
  $('.tail').style.height = Math.round(spot(N - 1) + H) + 'px';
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
      : [B[0] - s * 0.5, B[1] - sh / 2 + 0.6, s * 0.65, sh * 0.98],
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
    mine.x = Math.round(nose()[0]) + (slim ? -60 : -1300);
    mine.y = Math.round(nose()[1]) + (slim ? -1900 : -700);
    while (at(mine.x, mine.y)[2] !== 1) mine.x++;
    total = null;
    count().then((c) => {
      total = c;
      tell();
    });
  }
}
const tell = () => {
  const s = total.n.toLocaleString('en');
  $$('[data-total]').forEach((e) => {
    e.textContent = s;
  });
};
function pictures(all) {
  // the name, and the studio's bomb and tiles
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
    x.translate(ox, oy);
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
        z * (0.62 + i * 1.09),
        ty + y - kick * 6 * (1 + (i % 2)),
        z,
        [-0.05, 0.06, -0.03, 0.07][i % 4] + kick * (i - 1) * 0.3 + (1 - f) * 0.8,
        late,
      );
    }
    if (boom.t > 1 && boom.t < 1.75)
      bang(x, slim ? w * 0.5 : w * 0.43, B * 0.54, B * (slim ? 0.62 : 0.64), (boom.t - 1) / 0.75);
  });
  patch.look();
}
function resize() {
  shape();
  dpr = Math.min(devicePixelRatio || 1, 2.5);
  fine();
  measure();
}
function fine() {
  const most = soft ? (pinned || still ? 4e6 : 1e6) : slim ? 2.6e6 : 5e6;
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
function measure() {
  const m = slim ? 10 : 16;
  calmed = quiet.map((l) => l.map((e) => rect(e, m + (e.dataset.calm === 'say' ? 7 : 0))));
}

/* ---- the eye over the sheet ---- */
const base = () => {
  const i = clamp(Math.floor(pos), 0, N - 2),
    f = pos - i,
    k = smooth(0.13, 0.87, f);
  return roads[i](k);
};
function go(to, secs) {
  const f = flight(cam, to);
  away = { f, t: 0, d: secs || clamp(0.5 + f.far * 0.32, 0.7, 3.4), to, home: false };
  if (still) away.t = away.d;
}
function home() {
  if (!away || away.home) return;
  pick.on = 0;
  tag.hidden = true;
  away = { from: cam.slice(), t: 0, d: still ? 0.001 : 1.1, home: true };
}
function look() {
  if (!away) {
    cam = base();
    return;
  }
  if (away.first) {
    cam = away.f(clamp(away.t / away.d));
    if (away.t >= away.d) away = null;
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
  const name = d[3] >= MAIN ? '' : LIST[d[3]].name,
    own = mine.on && d[0] === mine.x && d[1] === mine.y;
  tag.textContent = own
    ? 'This one is yours.'
    : (total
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
          const m = under(mouse.x, mouse.y),
            near = mouse.on > 0.5 && Math.hypot(m[0] - w.x, m[1] - w.y) < 9,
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
  return walk;
}

/* ---- one picture ---- */
const calmList = new Float32Array(48),
  calmHow = new Float32Array(12),
  calmSay = new Float32Array(12),
  walk = new Float32Array(24),
  walkTo = new Float32Array(24);
function draw() {
  const tick = draw.k || 0,
    fresh = draw.k === undefined || draw.jump;
  draw.k = 0;
  draw.jump = false;
  look();
  const z = (W / cam[2]) * V,
    cx = Math.floor(cam[0]),
    cy = Math.floor(cam[1]);
  let n = 0;
  calmHow.fill(0);
  const out = away
      ? away.first
        ? 1
        : away.home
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
    const to = Math.abs(pos - i) < 0.27 && Math.abs(aim - i) < 0.5 && out > 0.4 ? 1 : 0,
      a =
        fresh || still
          ? to
          : clamp((s.a || 0) + Math.sign(to - (s.a || 0)) * Math.min(Math.abs(to - (s.a || 0)), tick * 4.5));
    if (Math.abs((s.b ?? -1) - a) > 0.002) {
      s.a = s.b = a;
      s.style.opacity = a.toFixed(3);
      s.style.visibility = a < 0.01 ? 'hidden' : 'visible';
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
    uPatch: patch.t,
    uRect: new Float32Array(patch.r.flat()),
    uCalm: calmList,
    uQuiet: calmHow,
    uSay: calmSay,
    uWalk: walkers(cx, cy),
    uWalkTo: walkTo,
    uMouse: [mouse.x * V, mouse.y * V, mouse.on],
    uRing: [boom.x * V, boom.y * V, boom.t > 1 ? (boom.t - 1) * 760 : 0, clamp(1.6 - (boom.t - 1) * 0.5)],
    uCats: boom.cats,
    uMine: [mine.x, mine.y, mine.r, mine.on],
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
    ears = new AudioContext();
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
  draw.k = (draw.k || 0) + real;
  if (ears) {
    const v = Math.abs(cam[2] - zoomed) / Math.max(1, cam[2]);
    zoomed = cam[2];
    if ((scratch -= dt) < 0 && v > 0.004) {
      scratch = 0.05 + Math.random() * 0.06;
      rub(0.09, 1700 + Math.random() * 1900, clamp(v * 5, 0.04, 0.3));
    }
  }
  t += dt;
  const f = 1 - Math.exp(-dt * 7);
  pos = still || pinned ? aim : mix(pos, aim, f);
  if (Math.abs(pos - aim) < 2e-4) pos = aim;
  if (away) away.t += dt;
  mouse.on = mix(mouse.on, mouse.seen && !still ? 1 : 0, 1 - Math.exp(-dt * 6));
  pick.t += dt;
  pick.hop =
    pick.on && !still ? Math.abs(Math.sin(pick.t * 5)) * Math.exp(-(((pick.t % 4.2) - 0.8) ** 2) * 1.4) : 0;
  if (boom.t >= 0) {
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
  if (mine.on && !still) mine.r = Math.min(64, mine.r + dt * 1.1);
  stroll(dt);
}
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) {
    last = now;
    return;
  }
  const gap = Math.max(0, now - last),
    busy =
      (away && away.t < away.d) ||
      Math.abs(pos - aim) > 1e-4 ||
      (boom.t >= 0 && boom.t < 3) ||
      (mouse.on > 0.02 && mouse.moved > now - 900);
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
const scrolled = () => {
  const v = scrollY / (STEP * H);
  if (!pinned) aim = clamp(v, 0, N - 1);
  if (away && !away.home && Math.abs(scrollY - away.at) > 30) home();
};
addEventListener('scroll', scrolled, { passive: true });
addEventListener('pointermove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  mouse.moved = performance.now();
  mouse.seen = e.pointerType === 'mouse';
  const h = held.get(e.pointerId);
  if (!h) return;
  const before = [...held.values()].map((v) => [v.x, v.y]);
  h.x = e.clientX;
  h.y = e.clientY;
  h.far += Math.hypot(e.movementX || 0, e.movementY || 0) || 1;
  if (h.far < 6 && held.size < 2) return;
  const after = [...held.values()],
    a = under(...mid(before));
  let k = 1;
  if (after.length > 1) k = dist(before) / Math.max(20, dist(after.map((v) => [v.x, v.y])));
  loose(cam[2] * k, a, mid(after.map((v) => [v.x, v.y])));
  root.classList.add('held');
});
const mid = (p) => [p.reduce((s, v) => s + v[0], 0) / p.length, p.reduce((s, v) => s + v[1], 0) / p.length],
  dist = (p) => Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]);
// hold the sheet so that place a lies under point p of the window
function loose(w, a, p) {
  w = clamp(w, 1.6, SW * 1.5);
  cam = [clamp(a[0] - ((p[0] - W / 2) * w) / W, 0, SW), clamp(a[1] - ((p[1] - H / 2) * w) / W, 0, SH), w];
  pick.on = 0;
  tag.hidden = true;
  const c = cam.slice();
  away = { f: () => c, t: 9, d: 1, to: c, home: false, at: scrollY };
}
canvas.addEventListener('pointerdown', (e) => {
  if (e.button) return;
  held.set(e.pointerId, { x: e.clientX, y: e.clientY, far: 0 });
  canvas.setPointerCapture(e.pointerId);
});
const up = (e) => {
  const h = held.get(e.pointerId);
  held.delete(e.pointerId);
  if (!held.size) root.classList.remove('held');
  if (!h || e.type !== 'pointerup' || h.far > 8) return;
  const p = under(e.clientX, e.clientY);
  if (p[0] < 0 || p[1] < 0 || p[0] >= SW || p[1] >= SH) return;
  const d = at(Math.floor(p[0]), Math.floor(p[1]));
  if (pick.on && d[0] === pick.x && d[1] === pick.y) {
    pick.t = 0;
    return home();
  }
  visit(d);
  away.at = scrollY;
};
canvas.addEventListener('pointerup', up);
canvas.addEventListener('pointercancel', up);
document.addEventListener('pointerleave', () => {
  mouse.seen = false;
});
addEventListener(
  'wheel',
  (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    loose(cam[2] * Math.exp(clamp(e.deltaY, -60, 60) * 0.01), under(e.clientX, e.clientY), [
      e.clientX,
      e.clientY,
    ]);
  },
  { passive: false },
);
const zoom = (k) => {
  go([cam[0], cam[1], clamp((away && !away.home ? away.to[2] : cam[2]) * k, 1.6, SW * 1.2)], 0.8);
  away.at = scrollY;
  pick.on = 0;
  tag.hidden = true;
};
$('[data-near]').onclick = () => zoom(0.4);
$('[data-far]').onclick = () => zoom(2.5);
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') home();
  if (/input|textarea/i.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === '+' || e.key === '=') zoom(0.4);
  if (e.key === '-') zoom(2.5);
});
for (const a of $$('a[href^="#"]'))
  a.addEventListener('click', (e) => {
    const i = stops.findIndex((s) => '#' + s.id === a.getAttribute('href'));
    if (i < 0) return;
    e.preventDefault();
    home();
    scrollTo({ top: spot(i), behavior: still ? 'instant' : 'smooth' });
    stops[i].tabIndex = -1;
    stops[i].focus({ preventScroll: true });
  });
document.addEventListener('focusin', (e) => {
  const i = stops.findIndex((s) => s.contains(e.target));
  if (i < 0 || pinned || !e.target.matches(':focus-visible') || Math.abs(aim - i) < 0.3) return;
  home();
  scrollTo({ top: spot(i), behavior: 'instant' });
});
$('[data-light]').onclick = () => {
  if (boom.t >= 0 && boom.t < 16) return;
  const r = patch.r[1],
    k = W / views[1][2];
  boom.x = W / 2 + ((r[0] + r[2]) / 2 - views[1][0]) * k;
  boom.y = H / 2 + (r[1] + (r[3] - r[1]) * 0.38 - views[1][1]) * k;
  boom.t = still ? 2.9 : 0;
  boom.tiles = still ? tiles.length : before.length;
  if (still) {
    boom.cats = 4000;
    pictures();
    drawn = '';
  }
};

/* ---- looking for one ---- */
{
  const d = LIST.find((d) => /^snail.*(crown|hat)/.test(d.name)) || LIST.find((d) => d.wear >= 0);
  $('#want').placeholder = d.name;
}
$('#kinds').innerHTML = [...new Set(LIST.map((d) => d.name))]
  .sort()
  .map((n) => `<option value="${n}">`)
  .join('');
$('[data-find]').addEventListener('submit', async (e) => {
  e.preventDefault();
  const say = $('[data-found]'),
    ask =
      $('#want')
        .value.trim()
        .toLowerCase()
        .replace(/^(an?|the|some)\s+/, '') || $('#want').placeholder;
  if (!total) {
    say.textContent = 'Still counting them.';
    total = await count();
    tell();
  }
  const parts = ask
      .split(/\s+/)
      .filter((w) => !/^(an?|the|in|with|of)$/.test(w))
      .map((w) => (w.length > 3 ? w.replace(/(es|s)$/, '') : w)),
    want = new Uint8Array(MAIN);
  let n = 0;
  LIST.forEach((d, i) => {
    if (parts.length && parts.every((p) => d.name.includes(p))) {
      want[i] = 1;
      n += total.each[i];
    }
  });
  if (!n) {
    say.textContent = `Nobody has drawn a ${ask} yet. You could.`;
    return;
  }
  say.textContent = `${n.toLocaleString('en')} of them. This is the nearest.`;
  const d = nearest(want, Math.floor(cam[0]), Math.floor(cam[1]), 14, [0, 0, SW, SH]);
  if (d)
    setTimeout(
      () => {
        visit(d);
        away.at = scrollY;
      },
      still ? 0 : 700,
    );
});

/* ---- drawing one ---- */
const pad = $('.pad'),
  px = pad.querySelector('canvas').getContext('2d');
let lines = [],
  line = null;
const paper = () => {
  px.fillStyle = '#fbfaf4';
  px.fillRect(0, 0, 640, 640);
  px.strokeStyle = '#bcd6e8';
  px.lineWidth = 1.5;
  for (let i = 0; i <= 640; i += 80) {
    px.beginPath();
    px.moveTo(i, 0);
    px.lineTo(i, 640);
    px.moveTo(0, i);
    px.lineTo(640, i);
    px.stroke();
  }
  px.strokeStyle = '#1a2f98';
  px.lineWidth = 20;
  px.lineCap = px.lineJoin = 'round';
  for (const l of lines) {
    px.beginPath();
    l.forEach((p, i) => px[i ? 'lineTo' : 'moveTo'](320 + p[0] * 300, 320 + p[1] * 300));
    if (l.length < 2) px.lineTo(320 + l[0][0] * 300 + 0.1, 320 + l[0][1] * 300);
    px.stroke();
  }
};
const spotOn = (e) => {
  const r = px.canvas.getBoundingClientRect();
  return [
    clamp((((e.clientX - r.left) / r.width) * 640 - 320) / 300, -1, 1),
    clamp((((e.clientY - r.top) / r.height) * 640 - 320) / 300, -1, 1),
  ];
};
px.canvas.addEventListener('pointerdown', (e) => {
  line = [spotOn(e)];
  lines.push(line);
  px.canvas.setPointerCapture(e.pointerId);
  paper();
});
px.canvas.addEventListener('pointermove', (e) => {
  if (!line) return;
  const p = spotOn(e),
    l = line.at(-1);
  if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 0.035 && lines.flat().length < 900) {
    line.push(p);
    paper();
    rub(0.05, 2400, 0.16);
  }
});
for (const n of ['pointerup', 'pointercancel'])
  px.canvas.addEventListener(n, () => {
    line = null;
  });
for (const b of $$('[data-draw]'))
  b.onclick = () => {
    lines = mine.lines ? structuredClone(mine.lines) : [];
    paper();
    pad.showModal();
  };
$('[data-wipe]').onclick = () => {
  lines = [];
  paper();
};
$('[data-shut]').onclick = () => pad.close();
$('[data-put]').onclick = () => {
  if (!lines.length) return;
  mine.lines = lines;
  mine.on = 1;
  mine.r = still ? 40 : 1;
  page.own(lines);
  try {
    localStorage.setItem(
      'doodles-mine',
      JSON.stringify(lines.map((l) => l.map((p) => p.map((v) => +v.toFixed(3))))),
    );
  } catch {}
  pad.close();
  visit([mine.x, mine.y, 1, 511]);
  away.at = scrollY;
  clearTimeout(soon2);
  soon2 = setTimeout(
    () => {
      if (pick.on && pick.x === mine.x) {
        tag.textContent = 'Look, the others are copying it.';
        go([mine.x + 0.5, mine.y + 1.5, slim ? 13 : 30], 3);
        away.at = scrollY;
      }
    },
    still ? 0 : 3200,
  );
};
let soon2 = 0;

/* ---- begin ---- */
function start() {
  shape();
  restoreReading((i) => scrollTo({ top: spot(i), behavior: 'instant' }));
  page = new Page(slim ? 96 : 112);
  hatch = hatching();
  patch = new Patch();
  shape();
  resize();
  try {
    const l = JSON.parse(localStorage.getItem('doodles-mine') || 'null');
    if (
      Array.isArray(l) &&
      l.length &&
      l.every(
        (s) => Array.isArray(s) && s.length && s.every((p) => p.length === 2 && p.every(Number.isFinite)),
      )
    ) {
      mine.lines = l.slice(0, 200);
      mine.on = 1;
      mine.r = 40;
    }
  } catch {}
  if (pinned) {
    aim = pos = clamp(+q.get('u') || 0, 0, N - 1);
  } else {
    scrolled();
    pos = aim;
  }
  if (!pinned && !still && scrollY < 40) opening();
  draw.jump = true;
  const all = pinned || still,
    fill = () => {
      const end = page.more(all ? 1e9 : 14);
      if (end || !(page.n = ((page.n || 0) + 1) & 7)) page.look();
      if (end) {
        if (mine.on) page.own(mine.lines);
        soon = 0;
        begin();
      } else setTimeout(fill, 0);
    };
  soon = 1;
  page.more(all ? 1e9 : 60);
  page.look();
  draw();
  root.classList.add('lit');
  fill();
}
function begin() {
  last = performance.now();
  if (!pinned) requestAnimationFrame(frame);
  else done();
}
function opening() {
  // from one doodle to the name
  const v = views[0],
    want = new Uint8Array(MAIN);
  LIST.forEach((d, i) => {
    if (/^(cat|round fellow|snail|robot dog)/.test(d.name) && d.wear >= 0) want[i] = 1;
  });
  const d = nearest(want, Math.round(v[0]), Math.round(v[1] - ((v[2] * H) / W) * 0.1), 0, [
    v[0] - 30,
    v[1] - 20,
    v[0] + 30,
    v[1] + 14,
  ]);
  if (!d) return;
  const s = d[2],
    side = Math.min(W, H) * 0.44,
    a = [d[0] + s / 2, d[1] + s / 2 + s * 0.32, (s * W) / side],
    f = (k) => {
      const e = k * k * (3 - 2 * k),
        w = a[2] * (v[2] / a[2]) ** e,
        j = (w - a[2]) / (v[2] - a[2]);
      return [mix(a[0], v[0], j), mix(a[1], v[1], j), w];
    };
  away = { f, t: -0.35, d: 2.5, to: v, home: false, at: scrollY, first: true };
  cam = a;
  const near = new Set();
  for (let y = -5; y < 6; y++) for (let x = -8; x < 9; x++) near.add(at(d[0] + x, d[1] + y)[3]);
  page.order = [d[3], ...[...near, ...page.order.filter((k) => !near.has(k))].filter((k) => k !== d[3])];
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
  draw.jump = true;
  aim = pos = clamp(u, 0, N - 1);
  away = null;
  for (let i = 0; i < warm; i++) step(0.05);
  draw();
};
const wait = () => {
  if (innerWidth < 2 || innerHeight < 2) return setTimeout(wait, 60);
  start();
  let timer;
  addEventListener('resize', () => {
    if (innerWidth < 2) return;
    const w = W,
      h = H;
    if (innerWidth === w && Math.abs(innerHeight - h) < 130 && touch) return;
    resize();
    drawn = '';
    draw();
    clearTimeout(timer);
    timer = setTimeout(() => {
      measure();
      draw();
    }, 200);
  });
  document.fonts?.ready.then(() => {
    measure();
    drawn = '';
  });
  if (still && !pinned) done();
};
wait();
