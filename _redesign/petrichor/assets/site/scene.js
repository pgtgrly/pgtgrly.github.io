/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One storm over one stone court. Scrolling is the storm's time and the walk across the floor; a tap can pour or turn a stone.
import words from './words.js';
import { apps } from './apps.js';
import { clamp, mix, smooth, rng } from './kit/shape.js';
import { plan, views, FALL } from './plan.js';
import { Court } from './court.js';
import { Drawings } from './drawings.js';
import { Hands } from './hands.js';
import { Sound } from './sound/sound.js';
import { plan as tune } from './tune.js';

const query = new URLSearchParams(location.search);
const STILL = query.has('still'),
  CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FIRST_DROP = 1.3; // seconds of dry stone before the rain
const GUST = 2.7; // seconds the first gust takes to cross the name
// Whoever opens the page at the top sees the stone dry, and a squall that crosses it and brings up the name
const DRY = 0.3; // seconds of it before the first drop
const SQUALL = 1.6; // seconds this gust takes: it has less time, and more of its drops fall where it has just arrived
const DRIES = 10; // seconds at the end before the animal dries and wakes
const DENSITY = 330; // drops to a square metre in a second of steady rain
// the storm, stop by stop. It begins as a shower with a low sun still behind it, so all that is wet shines; then the cloud closes
const STORM = {
  rain: [0.55, 0.85, 1.25, 0.75, 0.2, 0],
  storm: [0.5, 0.95, 1, 0.82, 0.45, 0],
  sunny: [0.9, 0.12, 0.05, 0.62, 0.95, 1],
  side: [-0.14, -0.45, -0.58, -0.58, -0.58, -0.58], // where the sun stands: how far to the left
  gleam: [0.42, 0.15, 0, 0, 0, 0], // how much of it every wet grain throws back
  high: [0.27, 0.45, 0.45, 0.4, 0.27, 0.5], // and how high
  thirst: [0.4, 0.42, 0.5, 0.5, 0.55, 0.75], // how much of the floor stays pale
  mirror: [0.45, 0.5, 0.6, 0.6, 0.7, 0.82], // how much sky lies in the channels
  front: [0.95, 1.65, 2.12, 3.1, 4.0, 5],
  shade: [0.97, 0.97, 0.98, 0.98, 0.98, 0.97],
  dark: [0.105, 0.115, 0.08, 0.075, 0.062, 0.062], // how dark that shade is: deeper where the sun is out
  exposure: [0.8, 1.12, 1.14, 0.95, 0.72, 0.62],
};
const LAST = STORM.rain.length - 1;
const along = (list, u) => {
  const i = clamp(Math.floor(u), 0, LAST - 1);
  return mix(list[i], list[i + 1], smooth(0, 1, u - i));
};
const toward = (now, goal, rate, dt) => now + (goal - now) * (1 - Math.exp(-rate * dt));

const $ = (q) => document.querySelector(q),
  stops = [...document.querySelectorAll('[data-stop]')],
  canvas = $('canvas.court'),
  page = document.documentElement;
const titles = (stop) =>
  [...document.querySelectorAll(`[data-stop=${stop}] .list a`)].map((a) => a.textContent.trim());
const dice = rng(11);
let court,
  floor,
  drawn,
  cams,
  wide,
  scale = 1;
const s = {
  u: 0,
  t: FIRST_DROP + GUST,
  rain: 0.42,
  storm: 0,
  sunny: 1,
  front: 0,
  dry: 0,
  wetness: 0.88,
  mirror: 0,
  thirst: 0.4,
  loyal: 0.17,
  drink: 0,
  lid: 0,
  gaze: [0, 0],
  flash: 0,
  dripping: 0,
  keep: [0, 0, 0, 0],
  blast: [0, 0, 0, 0],
  spark: [0, 0, 0, 0],
  steam: [0, 0, 1, 0],
  leaves: [0, 0.2, 0.86, 0],
  words: [0.2, 0.2, 0.2, 0.2],
  shade: 0,
  note: [0.8, 0.1, 0.1, 0.1],
  dim: 0,
  exposure: 0.62,
  top: 0.085,
  dark: 0.1,
  menu: [0.4, 0.1],
  fade: 1,
  blur: 9,
  sunAt: [-0.5, 0.6, 0.62],
  gleam: 0,
  over: 0,
  opening: false,
  gust: GUST,
  letters: 0,
  swap: -99,
  needle: 3.68,
  quiet: 6,
  lit: 0,
  poked: -1,
  bang: -1,
  fuse: -1,
  search: 0,
};
const cam = { eye: [0, 0, 1], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, -1], tan: 0.4, focus: 5 };
// Keep one ring of airborne drops and one landing buffer. A storm
// used to allocate thousands of short-lived arrays per frame.
const flying = 1400,
  waiting = new Float32Array(flying * 5);
const fallen = new Float32Array((Math.ceil(6000 * 1.35) + flying + 1) * 4);
let head = 0,
  airborne = 0;
const sound = new Sound(tune);
const side = (x, y) => {
  const d = [x - cam.eye[0], y - cam.eye[1], -cam.eye[2]],
    dot = (a) => d[0] * a[0] + d[1] * a[1] + d[2] * a[2];
  return clamp(dot(cam.x) / Math.max(0.5, dot(cam.z)) / cam.tan / 1.8, -0.8, 0.8);
}; // left or right of the picture

// ---- the page and the storm
function readScroll() {
  const h = innerHeight;
  let u = 0;
  stops.forEach((el, i) => {
    const r = el.getBoundingClientRect(),
      pinned = Math.max(1, r.height - h);
    if (r.top <= 0) u = i + clamp(-r.top / pinned) * 0.06;
    if (r.top > 0 && r.top < h && i) u = Math.max(u, i - 1 + 0.06 + 0.94 * (1 - r.top / h));
  });
  return clamp(u, 0, LAST);
}
function goTo(u) {
  const i = Math.floor(u),
    el = stops[Math.min(i, LAST)],
    r = el.getBoundingClientRect(),
    next = stops[i + 1]?.getBoundingClientRect(),
    f = u - i,
    y = f < 0.001 || !next ? r.top + 1 : next.top - innerHeight * (1 - (f - 0.06) / 0.94);
  scrollTo({ top: scrollY + y, behavior: 'instant' });
}
// the picture goes into shade behind the words that are on the screen, and behind the note in the corner
function shadeWords(dt) {
  for (const [what, box, dark] of [
    ['.words', 'words', 'shade'],
    ['.aside', 'note', 'dim'],
  ]) {
    let best = null,
      much = 0;
    for (const el of stops) {
      const q = el.querySelector(what);
      if (!q) continue;
      const r = q.getBoundingClientRect(),
        seen = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / Math.max(1, r.height);
      if (seen > much) {
        much = seen;
        best = r;
      }
    }
    if (best)
      s[box] = [
        (best.left + best.width / 2) / innerWidth,
        1 - (best.top + best.height / 2) / innerHeight,
        (best.width / 2 / innerWidth) * 1.14 + 0.03,
        (best.height / 2 / innerHeight) * 1.12 + 0.05,
      ];
    s[dark] = toward(s[dark], along(STORM.shade, s.u) * smooth(0.05, 0.6, much), dt ? 6 : 1e3, dt || 1);
  }
}

function aim(u) {
  const at = (key) => {
    const i = clamp(Math.floor(u), 0, LAST - 1),
      f = smooth(0, 1, u - i),
      a = cams[i][key],
      b = cams[i + 1][key];
    return Array.isArray(a) ? a.map((v, k) => mix(v, b[k], f)) : mix(a, b, f);
  };
  const on = at('on'),
    back = at('back'),
    high = at('high'),
    yaw = at('yaw') + (CALM ? 0 : (hand.sx - 0.5) * 0.05),
    lift = Math.sin(clamp(u % 1) * Math.PI) * 0.5,
    sway = CALM || STILL ? 0 : 1;
  const eye = [
      on[0] - Math.sin(yaw) * back + Math.sin(court.time * 0.21) * 0.03 * sway,
      on[1] - Math.cos(yaw) * back,
      high + lift - FALL * on[1] + Math.sin(court.time * 0.17) * 0.02 * sway,
    ],
    f = [on[0] - eye[0], on[1] - eye[1], -FALL * on[1] - eye[2]],
    l = Math.hypot(...f),
    z = f.map((v) => v / l),
    r = Math.hypot(z[0], z[1]),
    x = [z[1] / r, -z[0] / r, 0];
  Object.assign(cam, {
    eye,
    z,
    x,
    y: [x[1] * z[2] - x[2] * z[1], x[2] * z[0] - x[0] * z[2], x[0] * z[1] - x[1] * z[0]],
    tan: Math.tan((at('fov') * Math.PI) / 360),
    focus: l,
  });
}
// the place on the floor under a point of the screen (0 to 1, from the top left)
function ground(sx, sy) {
  const a = innerWidth / innerHeight,
    u = (sx * 2 - 1) * a * cam.tan,
    v = (1 - sy * 2) * cam.tan,
    d = [0, 1, 2].map((i) => cam.z[i] + cam.x[i] * u + cam.y[i] * v),
    t = (cam.eye[2] + FALL * cam.eye[1]) / -(d[2] + FALL * d[1]);
  return t > 0 ? [cam.eye[0] + d[0] * t, cam.eye[1] + d[1] * t] : null;
}

// ---- rain
function rainOn(dt) {
  const [W, H] = floor.size,
    corners = [
      [0, 0.02],
      [1, 0.02],
      [0, 1],
      [1, 1],
    ]
      .map(([a, b]) => ground(a, b))
      .filter(Boolean),
    x0 = clamp(Math.min(...corners.map((c) => c[0])), 0, W),
    x1 = clamp(Math.max(...corners.map((c) => c[0])), 0, W),
    y0 = clamp(Math.min(...corners.map((c) => c[1])), 0, H),
    y1 = clamp(Math.max(...corners.map((c) => c[1])), 0, H),
    area = (x1 - x0) * (y1 - y0),
    land = (x, y, r, w) => {
      fallen[count++] = x;
      fallen[count++] = y;
      fallen[count++] = r;
      fallen[count++] = w;
    };
  let count = 0;
  while (airborne && waiting[head * 5] <= court.time) {
    const a = head * 5;
    land(waiting[a + 1], waiting[a + 2], waiting[a + 3], waiting[a + 4]);
    head = (head + 1) % flying;
    airborne--;
  }

  const since = s.t - FIRST_DROP,
    gust = clamp(since / s.gust),
    // whoever scrolls on during the opening has the rain everywhere at once
    first = s.over || (s.opening && s.u > 0.08) ? 1 : gust,
    eager = s.over && !s.opening ? 1 : mix(3.4, 1, smooth(0.8, 2, since / s.gust)),
    front = () => gust * 1.5 - 0.25 + (dice() - 0.5) * 0.5,
    n = Math.min(6000, s.rain * dt * DENSITY * eager * area),
    show = Math.min(1, (1100 * dt) / Math.max(1, n));
  const drop = (x, y, seen) => {
    // the first gust comes from the left, and crosses the name in a ragged line
    if (first < 1) {
      const f = (x - floor.text.x) / floor.text.w + 0.5;
      if (f > front() && dice() > 0.02 * gust) return;
    }
    if (s.keep[2] > 0 && Math.hypot(x - s.keep[0], y - s.keep[1]) < s.keep[2] * 0.92) return;
    const r = 0.011 + dice() ** 2 * 0.021,
      wet = 0.85 + dice() * 0.25;
    if (seen && airborne < flying) {
      const when = court.time + 0.4 + dice() * dt;
      court.show(x, y, r, when);
      const at = ((head + airborne++) % flying) * 5;
      waiting[at] = when;
      waiting[at + 1] = x;
      waiting[at + 2] = y;
      waiting[at + 3] = r;
      waiting[at + 4] = wet;
      if (dice() < 0.12) sound.play('drop', { pan: side(x, y), gain: 0.4 + r * 26, wait: 0.4, gap: 0.045 });
    } else land(x, y, r, wet);
  };
  for (let i = 0; i < n; i++) {
    const here = s.opening && first < 1 && i % 2, // in the squall every second drop falls just behind its edge
      x = here ? floor.text.x + (front() - dice() * 0.3 - 0.5) * floor.text.w : mix(x0, x1, dice());
    drop(clamp(x, 0, W), mix(y0, y1, dice()), dice() < show);
  }
  for (let i = 0, m = n * 0.35; i < m; i++) drop(dice() * W, dice() * H, false);
  return fallen.subarray(0, count);
}
const splash = (x, y, size = 0.16, n = 26) => {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = dice() * 7,
      r = dice() ** 1.6 * size,
      d = [x + Math.cos(a) * r, y + Math.sin(a) * r, 0.01 + dice() ** 2 * 0.028, 1.1];
    out.push(...d);
    if (i % 2) court.show(d[0], d[1], d[2], court.time + 0.02 + r * 0.3);
  }
  court.land(out);
};
// Fetch crossed the floor before the rain. His feet are plus signs
function pawPrints() {
  const { text, den, wide: w } = floor,
    route = w
      ? [
          [0.4, 3.2],
          [2.4, 4.8],
          [text.x - 3.2, text.y - 1.15],
          [text.x + 1, text.y - 0.98],
          [text.x + 3.7, text.y - 1.35],
          [12.6, 4.6],
          [den.bomb[0] + 1.2, den.bomb[1] - 0.45],
        ]
      : [
          [0.4, 4.4],
          [2.2, 5.6],
          [text.x - 2.6, text.y - 2.15],
          [text.x + 2.4, text.y - 1.95],
          [text.x + 3.6, text.y + 1.6],
          [8.6, den.y - 4.5],
          [den.bomb[0] + 1.3, den.bomb[1] - 0.4],
        ],
    out = [];
  const path = [];
  for (let i = 0; i < route.length - 1; i++)
    for (let k = 0; k < 24; k++) {
      const f = k / 24,
        [a, b, c, d] = [
          route[Math.max(0, i - 1)],
          route[i],
          route[i + 1],
          route[Math.min(route.length - 1, i + 2)],
        ];
      path.push(
        [0, 1].map(
          (j) =>
            0.5 *
            (2 * b[j] +
              (c[j] - a[j]) * f +
              (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f +
              (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3),
        ),
      );
    }
  let gone = 0,
    side = 1;
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    gone += l;
    if (gone < 0.36) continue;
    gone = 0;
    side = -side;
    const n = [(-(b[1] - a[1]) / l) * 0.085 * side, ((b[0] - a[0]) / l) * 0.085 * side],
      t = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (const [p, q] of [
      [0, 0],
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const c = Math.cos(t),
        v = Math.sin(t),
        k = 0.047;
      out.push(b[0] + n[0] + (p * c - q * v) * k, b[1] + n[1] + (p * v + q * c) * k, 0.0245, 1.2);
    }
  }
  court.land(out);
}

// A gust crosses the paving while the fresh design is already in place.
const WIND = 0.21,
  fire = $('.fire');
let refresh = null;
function caption() {
  if (fire)
    fire.textContent = drawn.gauge ? (drawn.full ? 'Tip it out' : 'Fill the gauge') : 'Light the fuse';
}
function select(app) {
  if (!drawn || drawn.app === app) return;
  s.bang = s.fuse = -1;
  s.spark = s.keep = s.blast = s.steam = [0, 0, 0, 0];
  drawn.turnTo(app);
  s.letters = drawn.before;
  s.needle = 3.68;
  caption();
  s.swap = CALM ? -99 : s.t;
  sound.play('wind');
  refresh?.();
}
apps.onFrame(({ app }) => select(app));
function wind() {
  const f = s.t - s.swap,
    [x, y] = floor.den.word;
  if (f > 2.4) return false;
  if (f < WIND) s.blast = [x - (1 - f / WIND) * 2.6, y, 2.7 * smooth(0, WIND, f), 0];
  else {
    s.blast = [0, 0, 0, 0];
  }
  s.keep = f < WIND ? [x, y, 1.9, 0] : [0, 0, 0, 0];
  s.steam = [x, y + 0.4, 1.5, 0.4 * smooth(0.1, 0.5, f) * (1 - smooth(0.7, 2, f))];
  if (f > WIND + 0.1 && f < 1.9) {
    const out = [];
    for (let i = 0; i < 26; i++)
      out.push(x + (dice() - 0.5) * 5.4, y + (dice() - 0.5) * 2.3, 0.014 + dice() ** 2 * 0.024, 1);
    court.land(out);
  }
  return true;
}

// ---- the bang: the fuse boils dry, one circle of the court dries in a breath, and the rain starts to give it all back
export function light() {
  if (!drawn) return;
  select(apps.app);
  s.swap = -99;
  s.keep = s.steam = s.blast = [0, 0, 0, 0];
  if (drawn.gauge) {
    drawn.fill(!drawn.full);
    caption();
    sound.play(drawn.full ? 'splash' : 'wind', { pitch: drawn.full ? 1.33 : 0.87 });
    const [x, y] = floor.den.bomb;
    splash(x, y, drawn.full ? 0.27 : 1.14, 66);
    drawn.joy = 1.6;
  } else if (CALM) {
    s.t = Math.max(s.t, 12);
    explode();
    s.bang = s.t - 9;
  } else if (s.fuse < 0 && (s.bang < 0 || s.t - s.bang >= 4)) {
    s.fuse = s.t;
    sound.play('fuse');
  }
  refresh?.();
}
function explode() {
  sound.play('bang');
  s.bang = s.t;
  s.fuse = -1;
  s.spark = [0, 0, 0, 0];
  drawn.at++;
  drawn.joy = 0;
  s.letters = 0;
}
function story(dt) {
  if (drawn.gauge) {
    const target = drawn.full ? -0.53 : 3.68;
    s.needle = CALM ? target : toward(s.needle, target, 4.8, dt);
  }
  if (wind()) {
    weather(dt);
    return;
  }
  const { den } = floor,
    fuse = floor.cuts.find((c) => c.fuse).points;
  if (s.fuse >= 0) {
    const f = (s.t - s.fuse) / 1.5;
    if (f >= 1) explode();
    else {
      const p = fuse[Math.min(fuse.length - 1, Math.floor(f * fuse.length))];
      s.spark = [p[0], p[1], 0.05, 0.8 + 0.4 * dice()];
      s.steam = [p[0], p[1], 0.12, 0.35];
    }
  }
  const b = s.bang < 0 ? 99 : s.t - s.bang;
  s.blast = b < 0.5 ? [...den.bomb, 3.0 * smooth(0, 0.42, b), 0] : [0, 0, 0, 0];
  if (b < 9) {
    s.steam = [...den.bomb, 2.6, 0.75 * smooth(0, 0.3, b) * (1 - smooth(1.2, 6, b))];
    if (b < 2) s.keep = [...den.bomb, 3.0 * (1 - smooth(1.4, 2, b)), 0];
  } else if (s.fuse < 0)
    s.steam = [
      cam.eye[0],
      cam.eye[1] + cams[LAST].back,
      7,
      0.22 * smooth(2, 8, s.over > 1 ? s.end : 0) * (1 - smooth(20, 34, s.end)),
    ];
  const had = s.letters;
  s.letters =
    s.bang < 0
      ? drawn.before
      : b < 2
        ? 0
        : b < 6
          ? drawn.before
          : Math.min(drawn.tiles.length, drawn.before + 1 + Math.floor((b - 6) / 1.1));
  if (s.letters > had && had >= drawn.before)
    sound.play('letter', {
      pitch: [1, 1.125, 1.25, 1.5, 1.6875, 2, 2.25, 2.5][s.letters - drawn.before] ?? 1,
    });
  weather(dt);
  drawn.joy = toward(drawn.joy, b > 3.4 && b < 7 ? 1 : 0, 6, dt);
}

// one soft flash now and then while the storm is overhead, and thunder as many seconds later as it is far away
function weather(dt) {
  const over = STILL ? 0 : s.storm * smooth(1.05, 1.5, s.u) * (1 - smooth(2.5, 3, s.u));
  s.quiet -= dt * over;
  s.flash = toward(s.flash, 0, 2.4, dt);
  if (s.quiet <= 0) {
    const far = 1.5 + dice() * 3.5;
    s.quiet = 22 + dice() * 14;
    if (!CALM) s.lit = 0.4;
    sound.play('thunder', { gain: 1.2 - far * 0.13, pan: dice() - 0.5, wait: far });
  }
  if (s.lit > 0) {
    s.lit -= dt;
    s.flash = toward(s.flash, 0.5, 5, dt);
  }
}

const things = () => {
  const { den, wide: w } = floor,
    list = [
      drawn.gauge
        ? {
            kind: 'gauge',
            x: den.bomb[0],
            y: den.bomb[1],
            z: 0.03,
            move: s.needle,
            size: 0.85,
            reach: 0.96,
            shade: 0.79,
            tall: 0.14,
            sunk: 0.03,
            wet: 0.36,
          }
        : {
            kind: 'bomb',
            x: den.bomb[0],
            y: den.bomb[1],
            z: 0,
            size: 1,
            reach: 0.62,
            shade: 0.42,
            tall: 0.19,
            sunk: 0.06,
            wet: clamp(s.wetness * (s.bang >= 0 ? smooth(1.4, 4, s.t - s.bang) : 1)),
          },
    ];
  for (const [x, y, r] of w
    ? [
        [2.0, 4.3, 0.07],
        [2.17, 4.36, 0.045],
        [11.4, 5.4, 0.06],
        [5.2, 11.0, 0.08],
        [12.9, 10.7, 0.07],
      ]
    : [
        [1.0, 6.2, 0.07],
        [9.9, 9.4, 0.06],
        [9.3, 17.0, 0.08],
        [1.3, 2.4, 0.07],
      ])
    list.push({ kind: 'pebble', x, y, z: 0, size: r, reach: r * 1.3, turn: x * 7, shade: r, tall: r * 0.6 });
  // a leaf goes down the gutter, a second one rests in it, and after the rain a snail comes out
  const boat = floor.gutter,
    at = ((s.t * 0.045) % 1) * (boat.length - 1),
    i = Math.floor(at),
    [a, z] = [boat[i], boat[i + 1] ?? boat[i]],
    f = at - i;
  if (s.front > 1.3 && s.dry < 0.1)
    list.push({
      kind: 'leaf',
      x: mix(a[0], z[0], f),
      y: mix(a[1], z[1], f),
      z: -0.012,
      size: 0.085,
      reach: 0.12,
      turn: Math.atan2(z[1] - a[1], z[0] - a[0]) + Math.sin(s.t * 0.9) * 0.5,
      shade: 0.05,
      tall: 0.02,
    });
  if (s.end > 1)
    list.push({
      kind: 'snail',
      x: floor.trail[0] + s.end * 0.022,
      y: floor.trail[1],
      z: 0,
      size: 0.2,
      reach: 0.3,
      turn: 0.1 + Math.sin(s.end * 0.3) * 0.12,
      move: s.end * 1.4,
      shade: 0.12,
      tall: 0.09,
    });
  const run = smooth(FIRST_DROP + 0.1, FIRST_DROP + 1.5, s.t);
  if (run < 1 && !s.over && s.u < 1)
    list.push({
      kind: 'lizard',
      x: (w ? 11.1 : 7.4) + run * 5,
      y: (w ? 5.85 : 14.6) + run * 0.8 + Math.sin(run * 9) * 0.1,
      z: 0.0,
      size: 0.34,
      reach: 0.62,
      turn: 0.35 + Math.sin(run * 14) * 0.15,
      move: run * 42,
      shade: 0.1,
      tall: 0.05,
      wet: 0,
    });
  return list;
};

// ---- one moment
function advance(dt, more = false) {
  // the first drop waits until somebody can see it
  if (!s.opening || !window.loading?.on) s.t += dt;
  const u = s.u,
    wet = s.t > FIRST_DROP || s.over,
    ease = (key, goal, rate) => (s[key] = CALM ? goal : toward(s[key], goal, rate, dt));
  if (u > 0.4) s.over = Math.max(s.over, 1);
  s.opening &&= s.t - FIRST_DROP < 2 * s.gust;
  ease('rain', wet ? along(STORM.rain, u) : 0, s.opening ? 6 : 1.6);
  ease('storm', wet ? along(STORM.storm, u) : 0.05, 0.75);
  ease('sunny', wet ? along(STORM.sunny, u) : 1, 1.0);
  s.dark = along(STORM.dark, u);
  ease('top', u < 0.35 ? 0.085 : 0.6, 5);
  ease('exposure', along(STORM.exposure, wet ? u : LAST), 0.9);
  s.end = u > LAST - 0.4 ? (s.end ?? 0) + dt : 0;
  s.over = u > LAST - 0.4 ? 2 : Math.min(s.over, 1);
  const goal = wet ? along(STORM.front, u) : 0,
    drying = s.end > DRIES ? clamp((s.end - DRIES) / 11) : 0,
    front = drying ? 5 * (1 - drying) : goal;
  s.front = CALM
    ? front
    : s.front + clamp(front - s.front, -dt * 0.6, dt * (0.42 + Math.max(0, front - s.front) * 0.9));
  s.dry = s.end > DRIES ? 1.8 * smooth(DRIES, DRIES + 5, s.end) : !wet ? 0.04 : 0;
  s.dryPaving = s.end > 0.5 ? 1.7 : s.dry;
  ease('mirror', along(STORM.mirror, u), 1.2);
  ease('thirst', wet ? along(STORM.thirst, u) : 0.4, 0.5);
  ease('loyal', u > LAST - 0.6 ? 1.2 : 0.17 + 0.12 * smooth(2.4, 3.4, u), 4);
  s.drink = u > LAST - 0.4 && s.end < DRIES ? 1 : 0;
  const sun = [along(STORM.side, u), 0.6, along(STORM.high, u)];
  s.sunAt = sun.map((v) => v / Math.hypot(...sun));
  s.gleam = along(STORM.gleam, u);
  ease('wetness', wet && !s.dry ? 1 : 0, s.dry ? 0.12 : 0.8);
  if (u > 3.3) {
    const pits = court.sand.fall(dt, 0.34);
    court.dent(pits);
    if (pits.length) sound.play('crater', { pan: side(pits[0][0], pits[0][1]), gap: 0.06 });
  }
  const stop = Math.round(u);
  if (stop !== s.stop) sound.mood((s.stop = stop));
  const awake = s.end > DRIES + 9 || s.t < s.poked,
    blink = s.t % 6.3 < 0.16 ? 0.1 : 1;
  s.lid = CALM ? (awake ? 0.5 : 0) : toward(s.lid, awake ? 0.5 * blink : 0, awake ? 5 : 3, dt);
  const [lx, ly] = floor.eye;
  s.gaze = [clamp((hand.x - lx) * 0.4, -1, 1), clamp((hand.y - ly) * 0.4, -1, 1)];
  s.leaves = [
    floor.mid[1] - (wide ? 2.1 : 3.4) - (wide ? 7 * smooth(2.6, 3.8, u) : 14 * smooth(1.6, 3, u)),
    0.16,
    0.88,
    0,
  ];
  aim(u);
  story(dt);
  // the stones turn themselves home if nobody does
  floor.dials.forEach((d, i) => {
    const help =
      u > 2.6
        ? 3
        : u > 1.5
          ? smooth(4 + i * 2.5, 6 + i * 2.5, (s.onDials = u > 1.5 ? (s.onDials ?? 0) + dt / 3 : 0))
          : 0;
    d.angle =
      (CALM && u > 2.6) || Math.abs(d.angle) < 0.004 ? 0 : d.angle - clamp(d.angle, -1, 1) * help * dt * 1.1;
    court.dials[i * 4 + 3] = d.angle;
  });
  const stuck = floor.dials.findIndex((d) => Math.abs(d.angle) > 0.09);
  if (stuck >= 0) s.front = Math.min(s.front, floor.gates[stuck]);
  // the search in the marks
  if (u > 0.55) {
    const f = floor.field;
    if (!s.search) {
      s.search = 1;
      court.seek.set([f.x - 0.2, f.y + f.h / 2, 0.01, 2]);
    }
    for (const i of [0, 1])
      if (court.seek[i * 4 + 2] > 0)
        court.seek[i * 4 + 2] = CALM ? 12 : Math.min(12, court.seek[i * 4 + 2] + dt * 1.5);
  }
  drawn.look = [
    clamp((hand.x - floor.den.bomb[0]) * 0.4, -1, 1),
    clamp((hand.y - floor.den.bomb[1] - 0.4) * 0.5, -1, 1),
  ];
  if (u > 1.6 && u < 4.3 && drawn.draw(court.time, { letters: s.letters })) drawn.changed = true;
  court.pour.fill(0);
  if (s.bang < 0 || s.t - s.bang > 2)
    s.keep = [s.keep[0], s.keep[1], s.keep[2] < 0.05 ? 0 : toward(s.keep[2], 0, 5, dt), 0];
  if (s.rain > 0.003) court.land(rainOn(dt));
  court.step(dt, s, more);
  if (!more) shadeWords(CALM ? 0 : dt);
}
const paint = () => court.draw(cam, s, things());

// ---- the hand on the floor
const near = (p, x, y, r) => Math.hypot(x - p[0], y - p[1]) < r;
const hand = new Hands(canvas, {
  ground,
  pick(x, y) {
    const i = floor.dials.findIndex((d) => near([d.x, d.y], x, y, d.r)),
      { den, field: f } = floor;
    if (i >= 0) return `dial${i}`;
    if (near(den.bomb, x, y, drawn.gauge ? 0.89 : 0.5)) return 'bomb';
    if (near(floor.eye, x, y, 0.9)) return 'eye';
    if (x > f.x && y > f.y && x < f.x + f.w && y < f.y + f.h) return 'mark';
    return drawn.under(x, y);
  },
  turn(i) {
    const d = floor.dials[i];
    const next = Math.abs(d.angle) < 0.01 ? Math.PI / 2 : Math.max(0, Math.abs(d.angle) - Math.PI / 6);
    d.angle = next * (Math.sign(d.angle) || 1);
    sound.play(next ? 'grind' : 'home', { gap: 0.12, pan: side(d.x, d.y) });
  },
  splash(x, y) {
    splash(x, y, 0.2, 34);
    sound.play('splash', { pan: side(x, y) });
  },
  tap(what, x, y) {
    if (what === 'bomb') light();
    if (what === 'eye') {
      s.poked = s.t + 5;
      sound.play('lid');
    }
    if (what === 'mark') search(x, y);
    if (what === 'robot' || what === 'dog') {
      drawn.joy = 1.6;
      sound.play(what === 'dog' ? 'bark' : 'hello', { pan: side(x, y) });
    }
  },
});
// a new search starts under the hand, for the kind of mark that is there; the last one stays until it is overtaken
export function search(x, y) {
  const { field: f } = floor;
  x ??= mix(f.x, f.x + f.w, dice());
  y ??= mix(f.y, f.y + f.h, dice());
  court.seek.copyWithin(4, 0, 4);
  court.seek.set([x, y, 0.01, court.kindAt(x, y)]);
  court.seek[6] = 0;
  sound.play('search', { pan: side(x, y) });
}
fire?.addEventListener('click', () => light());
$('.seek')?.addEventListener('click', () => search());
$('.turn')?.addEventListener('click', () => floor.dials.forEach((d) => (d.angle = 0)));

// ---- size, start, loop
function measure() {
  const w = innerWidth,
    h = innerHeight;
  wide = w / h > 0.9;
  const pixels = court.g.weak ? 600000 : wide ? 2560000 : 1840000;
  const dense = Math.min(
    Math.min(devicePixelRatio || 1, wide ? 1.5 : 2) * scale,
    Math.sqrt(pixels / (w * h)),
    court.g.max / Math.max(w, h),
  );
  const width = Math.max(1, Math.round(w * dense)),
    height = Math.max(1, Math.round(h * dense));
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  if (floor?.wide !== wide) {
    floor = plan(wide, { name: words.name.toUpperCase(), posts: titles('writing'), talks: titles('talks') });
    floor.dials.forEach((d, i) => (d.angle = [0.85, -1.1, 0.7][i]));
    const full = drawn?.gauge && drawn.full;
    drawn = new Drawings(floor.den, apps.app);
    if (full && drawn.gauge) drawn.fill(true);
    caption();
    airborne = 0;
    court.lay(floor, drawn);
    drawn.draw(0, { letters: drawn.before });
    drawn.changed = true;
    pawPrints();
  }
  cams = views(floor, w / h);
  const links = [...document.querySelectorAll('.top a, .exits a')]
    .map((a) => a.getBoundingClientRect())
    .filter((r) => r.width);
  s.menu = [
    Math.max(...links.map((r) => r.right)) / w + 0.12,
    (Math.max(...links.map((r) => r.bottom)) + scrollY + 14) / h,
  ];
}
// how much work this machine can do: fewer pixels first, then coarser maps
const pace = { slow: 0, seen: 0, last: 0 };
function judge(gap) {
  if (++pace.seen < 4) return;
  pace.slow = pace.slow * 0.8 + (gap > 27 ? 0.2 : 0) + (gap > 90 ? 0.2 : 0);
  if (pace.slow < 0.75 || s.t - pace.last < 0.25) return; // one long gap (a sleeping laptop) is forgiven, a row of them is not
  pace.slow = 0;
  pace.last = s.t;
  if (scale > 0.42) {
    scale = Math.max(0.42, scale * (gap > 90 ? 0.6 : 0.82));
    measure();
  } else if (gap > 60 && court.detail > 0.5) court.coarser(Math.max(0.42, court.detail * 0.6));
  else if (gap > 60 && scale > 0.3) {
    scale = 0.3;
    measure();
  }
}
// Compose a single still on demand. A tap should not have to wait for
// hundreds of frames of the water simulation to catch up.
function stills() {
  let pending = 0,
    stop = -1;
  const render = () => {
    pending = 0;
    if (document.hidden) return;
    const now = Math.round(readScroll());
    if (now !== stop) {
      s.u = stop = now;
      s.end = stop === LAST ? DRIES + 10 : 0;
    }
    advance(0.053);
    paint();
  };
  const request = () => {
    if (!pending && !document.hidden) pending = requestAnimationFrame(render);
  };
  addEventListener(
    'scroll',
    () => {
      if (Math.round(readScroll()) !== stop) request();
    },
    { passive: true },
  );
  addEventListener('resize', request);
  addEventListener('click', request);
  document.addEventListener('visibilitychange', request);
  s.t = FIRST_DROP + GUST;
  render();
  return request;
}
async function start() {
  const pinned = query.get('u'),
    live = pinned === null && !STILL;
  court = new Court(canvas, {
    keep: !live,
    detail: +(query.get('maps') || 1) * (innerWidth < 700 ? 0.8 : 1),
  });
  if (live && court.g.weak) {
    scale = CALM ? 1 : 0.58;
    court.detail = 0.42;
  }
  await court.ready();
  measure();
  const run = (n, dt = 0.05) => {
    for (let i = 0; i < n; i++) {
      advance(dt, i < n - 1);
    }
    paint();
  };
  window.world = {
    run,
    s,
    court,
    get floor() {
      return floor;
    },
    get drawn() {
      return drawn;
    },
    light,
    cam,
    splash,
    get scale() {
      return scale;
    },
  };
  window.photograph = (u, warm = 40) => {
    goTo(u);
    s.u = u;
    shadeWords(0);
    run(Math.max(1, warm));
    return [s.front.toFixed(2), s.rain.toFixed(2)].join();
  };
  if (!live) {
    canvas.style.transition = 'none';
    page.classList.add('lit');
    photograph(+(pinned ?? 0), +(query.get('warm') || (STILL ? 160 : 60)));
    document.title += ' ready';
    return;
  }
  if (CALM) {
    refresh = stills();
    page.classList.add('lit');
    return;
  }
  // a slow machine takes more steps for each picture, so that the storm keeps its own time
  let last = 0;
  const frame = (now) => {
    if (document.hidden) {
      last = 0;
      return;
    }
    const gap = now - (last || now - 36);
    last = now;
    judge(gap);
    let left = clamp(gap / 1000, 0.001, 0.24);
    const target = readScroll();
    s.u = toward(s.u, target, Math.abs(target - s.u) > 0.65 ? 21 : 12, left);
    if (Math.abs(s.u - target) < 0.001) s.u = target;
    while (left > 0) {
      advance(Math.min(left, 0.08), left > 0.08);
      left -= 0.08;
    }
    paint();
    if (pace.seen === 1) page.classList.add('lit');
    pending = requestAnimationFrame(frame);
  };
  if (scrollY < 10) {
    Object.assign(s, { opening: true, gust: SQUALL, t: FIRST_DROP - DRY, rain: 0, wetness: 0 });
    court.time = 1; // the patch that is wet from the start is only for a court nobody has seen dry (see water.js)
  }
  s.u = readScroll();
  shadeWords(0);
  let pending = requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(pending);
    last = 0;
    if (!document.hidden) pending = requestAnimationFrame(frame);
  });
}
addEventListener('resize', () => {
  if (court?.grain && innerWidth) measure();
});
await start();
