/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The page. Scrolling walks a recorded run through the level; at a stop the picture holds still in front of a sign. Everything drawn
   is a grid of numbers from 0 to 255 (view.js), turned into colour in one go; the words are real text laid over their boards. */
import { whenVisible, whileVisible } from './visible.js';
import { bookmark } from './reader.js';
import { cast as names } from './words.js';
import { loaded } from './faces.js';
import { View } from './view.js';
import { RGBA, R } from './pal.js';
import { Fire } from './title.js';
import { Front, delays, drip } from './front.js';
import { unpack } from './ground.js';
import { hang, fit, marks as wallmarks } from './stand.js';
import { run } from './run.js';
import { Cast, KIND, build } from './cast.js';
import { Crew } from './crew.js';
import { Arena } from './arena.js';
import { Chart } from './chart.js';
import { Paper } from './paper.js';
import { Press } from './press.js';
import { Sound } from './sound/sound.js';
import { plan as tune, READING } from './tune.js';
import { LOOKS, portrait } from './bar.js';
import { hud } from './hud.js';

const lowPower = document.documentElement.hasAttribute('data-low-power');
const { min, max, abs, exp, round, ceil, floor, sin, cos, PI, hypot, atan2 } = Math,
  clamp = (x, a = 0, b = 1) => min(b, max(a, x)),
  ease = (x) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  },
  near = (a) => a - round(a / PI / 2) * PI * 2;
const D = document,
  root = D.documentElement,
  $ = (s) => D.querySelector(s),
  Q = new URLSearchParams(location.search),
  pin = Q.has('u') ? +Q.get('u') : null,
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches && pin == null,
  posed = calm || pin != null,
  ORDER = ['job', 'talks', 'writing', 'studio'],
  INTRO = 0.85;
const START = performance.now(),
  log = {},
  note = (n) => {
    log[n] ??= round(performance.now() - START);
  };
/* ---- the workshop: a worker for the slow things, or this page itself if there can be none ---- */
const shop = () => {
    let w = null,
      n = 0;
    const wait = new Map(),
      here = (q) => import('./forge.js').then((m) => m.make(q));
    try {
      w = new Worker(new URL('./forge.js', import.meta.url), { type: 'module' });
      w.onmessage = (e) => {
        wait.get(e.data.id)?.ok(e.data.out);
        wait.delete(e.data.id);
      };
      w.onerror = () => {
        w = null;
        for (const j of wait.values()) here(j.q).then(j.ok);
        wait.clear();
      };
    } catch {
      w = null;
    }
    return (q) =>
      w
        ? new Promise((ok) => {
            const id = ++n;
            wait.set(id, { ok, q });
            w.postMessage({ id, ...q });
          })
        : here(q);
  },
  forge = shop();
/* ---- who takes the photographs: the graphics card, or a second worker that makes fewer of them ---- */
let press = null,
  dark = null;
try {
  if (Q.has('nogl')) throw 0;
  press = new Press();
} catch {
  dark = { jobs: [], busy: false, ask: shop() };
}
const byHand = () => {
  if (!dark || dark.busy || !dark.jobs.length || D.hidden) return;
  dark.jobs.sort((a, b) => a.rank - b.rank);
  const j = dark.jobs.shift();
  dark.busy = true;
  const job = lowPower ? { ...j, shot: { ...j.shot, compact: true } } : j;
  dark.ask({ what: 'photo', job }).then((im) => {
    dark.busy = false;
    cast.put(j.name, im);
    byHand();
  });
};
D.addEventListener('visibilitychange', () => {
  if (!D.hidden) byHand();
});
// The album can need a new sprite long after the first six pictures
// have printed, for example when the letter game isn't the first app.
// Let its press sleep between jobs and while the document is hidden.
let scheduled = 0;
function spool() {
  scheduled = 0;
  develop();
  if (press && (press.busy || press.jobs.length)) scheduled = requestAnimationFrame(spool);
}
const cast = new Cast((j) => {
  if (dark) {
    dark.jobs.push(j);
    if (!dark.busy && dark.jobs.length === 1) setTimeout(byHand);
  } else {
    press.order({
      rank: j.rank,
      make: () => build(j),
      shot: j.shot,
      done: (im) => cast.put(j.name, im),
      job: j,
    });
    if (calm && !scheduled) scheduled = requestAnimationFrame(spool);
  }
});
cast.slim = !!dark || lowPower;
function develop() {
  if (!press) return;
  press.step();
  if (!press.dead) return;
  // If the page lost the graphics context, include the uncollected batch when switching to clay.
  const jobs = press.busy?.set.map(({ J }) => J.job) || [];
  for (const { job } of press.jobs) jobs.push(job);
  press.release();
  press = null;
  cast.slim = true;
  dark = { jobs, busy: false, ask: shop() };
  byHand();
}
/* ---- what there is ---- */
let vw,
  vh,
  k,
  W,
  H,
  BAR,
  VH,
  F,
  tall,
  low,
  lip,
  img,
  u32,
  deckArt = null,
  faceAt = 0,
  fire,
  L = null,
  path = null,
  boards = [],
  crew = null,
  arena = null,
  chart = null,
  stops = [],
  ends = 0,
  T = [];
const can = $('#view'),
  ctx = can.getContext('2d', { alpha: false }),
  V = new View(8, 8),
  front = new Front(cast, { still: posed || Q.has('still'), album: calm }),
  paper = new Paper(ORDER),
  sound = new Sound(tune),
  pointer = { x: 0.4, y: 0.5 },
  cam = { x: 0, y: 0, z: 0, a: 0, hz: 0, f: 0, s: null, near: 0 };
/* ---- sizes: one square of the picture is k pixels of the page, always a whole number of real ones ---- */
let sized = 0;
let titleReady;
function size() {
  vw = calm ? paper.box.job.clientWidth : innerWidth;
  vh = calm ? vw * 0.62 : innerHeight;
  tall = !calm && vw < 760 && vh > vw;
  const dpr = devicePixelRatio || 1,
    me = ++sized;
  k = calm ? (vw > 640 ? 2 : 1) : tall ? 2 : max(2, round(vw / 480));
  k = max(1, round(k * dpr)) / dpr;
  W = (calm ? floor : ceil)(vw / k);
  low = !calm && vh < (tall ? 760 : 430); // most phones once the browser's own bars are there, and a phone on its side
  // On a phone keep all three links together, with the controls
  // underneath. A short landscape can use the same well in one row.
  const side = tall || (!calm && W < 274);
  BAR = tall ? (low ? 52 : 72) : side && vw < 500 ? 52 : 42;
  if (side) BAR = max(BAR, ceil((tall || vw < 500 ? 98 : 52) / k));
  root.classList.toggle('one-well', side);
  H = ceil(vh / k) + (calm ? BAR : 0);
  VH = H - BAR;
  F = min(tall ? W * 0.9 : W * 0.5625, VH * (tall ? 9 : 1.55));
  lip = tall ? 46 : 28;
  can.width = W;
  can.height = H;
  can.style.width = W * k + 'px';
  can.style.height = H * k + 'px';
  img = ctx.createImageData(W, H);
  u32 = new Uint32Array(img.data.buffer);
  V.size(W, VH);
  const flame = min(170, (VH * 0.62) | 0);
  fire ||= new Fire(W, flame);
  const css = (n, v) => root.style.setProperty(n, v * k + 'px');
  css('--cell', 1);
  css('--bar', BAR);
  css('--lip', lip);
  root.classList.toggle('tall', tall);
  root.classList.toggle('low', low);
  deckArt = null;
  front.a = null;
  // Leave a dark band above the actors for the exits and the opening
  // instruction. On a short phone the cast can be taller than its name.
  const q = tall
      ? min((0.435 * W) / 195, max(0.18, (VH - lip - 79 / k) / (low ? 451 : 480)))
      : min(W / 480, (VH - lip - 34) / 198),
    at = side ? 34 : W >> 1;
  titleReady = forge({
    what: 'title',
    w: W,
    h: flame,
    a: round((tall && low ? 84 : 80) * q),
    b: round((tall ? 118 : 92) * q),
    oa: { seed: 3, bend: round(9 * q), th: 0.27, gap: 0.05, dp: max(5, round(13 * q)) },
    ob: { seed: 8, dp: max(6, round(15 * q)), th: 0.27, gap: 0.08 },
  }).then((t) => {
    if (me === sized) {
      fire = Fire.from(t.fire);
      front.set(t, q, W, VH, lip, tall, low);
      // A new size replaces unstarted portraits from the old one.
      if (dark) dark.jobs = dark.jobs.filter((j) => cast.asked.has(j.name));
      if (press) press.jobs = press.jobs.filter((j) => cast.asked.has(j.job.name));
      // the first line stands above the letters, or beside them where the window is too low for that
      const above = (VH - lip - t.last.h - t.first.h + 39 * q) * k > 56;
      root.style.setProperty('--tip', above ? '17rem' : max(120, ((W - t.first.w) / 2) * k - 26) + 'px');
      note('letters');
    }
  });
  forge({ what: 'bar', w: W, h: BAR, face: at }).then((b) => {
    if (me !== sized) return;
    deckArt = b;
    faceAt = at;
    css('--lx', b.left[0]);
    css('--lw', max(0, b.left[1]));
    css('--rx', b.right[0]);
    css('--rw', b.right[1]);
  });
  if (L) lay();
}
/* signs, the walk past them, and how far down the page every part of it is */
function lay() {
  hang(L.signs, tall, low);
  if (calm) for (const g of Object.values(L.signs)) g.look = 0.5;
  path = run(L, tall ? 0.9 : 0.5625);
  boards = [
    ...fit(L.signs, {
      W,
      VH,
      F,
      tall,
      low,
      cells: paper.cells.length,
      measure: (n, cols, most, cell, edge) =>
        calm ? most * 0.3 : paper.measure(n, cols, most, cell, k, tall, edge, low),
      keep: (ids) => calm || paper.keep(ids),
    }),
    ...wallmarks(),
  ];
  if (calm) boards = boards.filter((b) => !b.sign);
  for (const b of boards) if (b.sign) b.far = L.signs[b.sign].d;
  arena?.hang(tall, W, VH, low);
  const rate = tall ? 5 : 4.6;
  let y = vh * INTRO,
    s = 0;
  T = [
    [0, 0],
    [y, 0],
  ];
  stops = [0];
  for (const n of ORDER) {
    const to = path.stops[n];
    y += (to - s) / rate;
    T.push([y, to]);
    stops.push(y + vh * 0.5);
    y += vh;
    T.push([y, to]);
    s = to;
  }
  y += (path.length - s) / rate;
  T.push([y, path.length]);
  y += vh * 0.9;
  ends = y;
  T.push([y, path.length]);
  stops.push(y);
  $('.walk').style.height = y + vh + 'px';
}
const place = (y) => {
    for (let i = 1; i < T.length; i++)
      if (y <= T[i][0]) {
        const [a, p] = T[i - 1],
          [b, q] = T[i];
        return p + (q - p) * (b > a ? (y - a) / (b - a) : 1);
      }
    return path.length;
  },
  back = (s) => {
    for (let i = 1; i < T.length; i++)
      if (s <= T[i][1] && T[i][1] > T[i - 1][1])
        return T[i - 1][0] + ((s - T[i - 1][1]) / (T[i][1] - T[i - 1][1])) * (T[i][0] - T[i - 1][0]);
    return ends;
  },
  yOf = (u) => {
    const i = clamp(floor(u), 0, stops.length - 1),
      j = min(stops.length - 1, i + 1);
    return stops[i] + (stops[j] - stops[i]) * (u - i);
  };
/* ---- the state of the visit ---- */
let s = 0,
  melt = 0,
  out = 0,
  speed = 0,
  clock = 0,
  kick = 9,
  wait = 0,
  pace = 0, // how fast the walk is going, and where it was a frame ago
  trod = [0, 0],
  wipe = 0,
  old = null,
  late = null,
  first = null,
  mapOn = false,
  showMap = 0,
  mood = ['ahead', 0],
  cracks = 0,
  hurt = 0,
  lit = 0,
  fired = 0,
  last = 0,
  been = new Set(),
  noteTill = 0;

/* the line at the top of the screen: the level's words, never the owner's. An eye for a thing to notice, a hand for a thing to do */
const line = $('.note'),
  TIP = line.textContent,
  message = (text, secs = 4, look = false) => {
    line.textContent = text;
    line.classList.toggle('look', look);
    line.classList.add('on');
    line.classList.remove('tip');
    tipped = false;
    noteTill = performance.now() + secs * 1000;
  };
let tipped = false;
if (posed) line.style.transition = 'none';
const SECRET = {
  coffee: () => `A secret: ${names.robot}’s coffee break.`,
  init: () => 'A secret: init, who takes in every orphan.',
  null: () => 'A secret: that was /dev/null. Nothing comes back.',
};

/* what is under the finger: Fetch likes it, the bomb does not, and the microphone is on */
const under = (X, Y) =>
    things
      .filter((o) => o.kind && o.t > 20)
      .sort((a, b) => a.t - b.t)
      .find((o) => {
        const q = (cam.f / o.t) * (o.size || 1),
          x = X - W / 2 - (o.k * cam.f) / o.t,
          y = Y - cam.hz + ((o.z - cam.z) * cam.f) / o.t;
        return abs(x) < o.img.w * q * 0.32 && y < 4 && y > -o.img.oy * q * 0.86;
      }),
  poke = (what) => {
    if (what === 'fetch') {
      crew.dog.happy = 2.4;
      sound.play('bark');
      mood = ['glad', 1.4];
    } else if (what === 'mic') {
      sound.play('squeal');
      mood = ['wince', 1];
    } else if (what === 'boss' && abs(s - path.stops.studio) < 200) arena.light();
    else if (what === 'init' || what === 'resting' || what === 'orphan') sound.play('hello');
    else return false;
    return true;
  };
/* something happened in the level: a noise, and a face for it */
const tell = (what, o) => {
  const X = o ? o.x - cam.x : 0,
    Y = o ? o.y - cam.y : 0;
  if (what !== 'null')
    sound.play(what, {
      pan: o ? clamp(sin(near(atan2(Y, X) - cam.a)) * 1.2, -0.9, 0.9) : 0,
      gain: o ? clamp(1.05 - hypot(X, Y) / 900, 0.04, 1) : 1,
    });
  const pull = {
    gone: ['glad', 1.2],
    bump: ['wince', 0.7],
    split: ['wince', 0.5],
    fuse: ['wince', 2],
    boom: ['glad', 2.5],
    secret: ['glad', 3],
  }[what];
  if (pull) mood = [...pull];
  if ((what === 'gone' || what === 'boom') && crew.dog) crew.dog.happy = 1.9;
  if (what === 'boom') sound.play('bark', { wait: 0.9 });
  if (what === 'bump') {
    hurt = 1;
    cracks = min(3, cracks + 1);
  }
  if (what === 'secret') {
    message(SECRET[o.what](), 5, true);
    if (crew.dog) crew.dog.happy = 3;
    sound.play('bark', { wait: 0.5 });
  }
};
const cut = () => {
  old = V.px.slice();
  wipe = 1;
  late = delays(W);
  sound.play('melt');
};
const toss = (a, up) => {
  crew.throw(cam, a, up, true);
  kick = 0;
  sound.play('throw');
};
/* ---- one moment ---- */
function step(dt, now, elapsed = dt) {
  clock += dt;
  const y = posed ? yOf(photo.u) : scrollY;
  melt = clamp(y / (vh * INTRO));
  if (melt < 1 && (fired += dt) > 0.045) {
    fired = 0;
    fire.step(1);
  }
  if (noteTill && now > noteTill) {
    noteTill = 0;
    line.classList.remove('on');
  }
  if (!noteTill && tipped !== melt < 0.05) {
    tipped = !tipped;
    if (tipped) {
      line.textContent = TIP;
      line.classList.remove('look');
      line.classList.add('tip');
    }
    line.classList.toggle('on', tipped);
  }
  if (!L) return;
  const signs = L.signs;
  let still = false;
  {
    const to = place(y),
      d = to - s,
      was = s;
    if (abs(d) > 3400 && !posed) {
      cut();
      s = to - Math.sign(d) * 420;
    }
    // The simulation takes small steps, but the camera follows the
    // reader in real time even on a device drawing a handful of frames.
    s += (to - s) * (posed ? 1 : 1 - exp(-elapsed * 10.5));
    if (abs(to - s) < 0.05) s = to;
    speed += (abs(s - was) / max(elapsed, 0.001) - speed) * min(1, elapsed * 8);
    still = speed < 3;
    const p = path.at(s),
      base = VH * 0.47;
    out = clamp((y - (ends - vh * 0.9)) / (vh * 0.75));
    Object.assign(cam, {
      x: p.x,
      y: p.y,
      a: p.a,
      z: p.z + sin(s / 26) * 1.7 * min(1, speed / 260),
      near: p.near,
      f: F,
      hz: base,
      ink: posed ? 1 : 1 - exp(-elapsed * 17),
    });
    for (const n of ORDER) if (abs(s - path.stops[n]) < 330) cam.hz += (signs[n].hz - base) * p.near;
  }
  // the screens in the terminal room go up on their cables to let you through
  for (const b of signs.writing.lift || []) {
    const q = hypot((b.x1 + b.x2) / 2 - cam.x, (b.y1 + b.y2) / 2 - cam.y);
    b.z = b.z0 + ease((signs.writing.d * 0.74 - q) / (signs.writing.d * 0.28)) * 230;
  }
  const ahead = path.at(clamp(s + (cam.near > 0.5 ? 116 : 150), 0, path.length)),
    side = cam.near > 0.5 ? (tall ? 30 : 66) : 40,
    dog = ahead || { x: cam.x + cos(cam.a) * 140, y: cam.y + sin(cam.a) * 140, a: cam.a };
  const locks = L.doors.filter((d) => d.lock),
    studio = abs(s - path.stops.studio) < 90;
  const lead = studio ? arena.spot() : { x: dog.x - sin(dog.a) * side, y: dog.y + cos(dog.a) * side };
  crew.lead(dt, lead, cam, speed < 30);
  // One door for each talk. Each gets a turn while its sign is in view.
  locks.forEach((d, i) => {
    d.want = abs(s - path.stops.talks) < 60 && ((clock * 0.45) | 0) % (locks.length + 2) === i;
  });
  const here = ORDER.find((n) => abs(s - path.stops[n]) < 200);
  if (wipe <= 0 && dt > 0)
    pace += (min(1400, hypot(cam.x - trod[0], cam.y - trod[1]) / dt) - pace) * min(1, dt * 12);
  else pace = 0;
  trod = [cam.x, cam.y];
  cam.reading = cam.near > 0.4 ? here : undefined;
  crew.clear = cam.reading ? signs[here].d * 1.02 : 44;
  crew.step(dt, cam, {
    calm: cam.near > 0.3 || melt < 1,

    clear: here && cam.near > 0.3 ? signs[here].d + 46 : 120,
  });
  arena.step(dt);
  {
    if (s > path.stops.studio + 60 && !arena.sprung) {
      arena.sprung = true;
      arena.light();
    } else if (s < path.stops.studio - 200) arena.sprung = false;
  }
  wait -= dt;
  kick += dt;
  if (melt >= 0.9 && cam.near < 0.35 && wait <= 0 && out <= 0) {
    const t = crew.all
      .filter(
        (o) =>
          o.on &&
          !o.K.gentle &&
          o.K.hp < 1e8 &&
          o.D < 560 + pace * 0.4 &&
          o.D > 40 &&
          o.see &&
          abs(near(atan2(o.y - cam.y, o.x - cam.x) - cam.a)) < 0.6,
      )
      .sort((a, b) => a.D - b.D)[0];
    if (t) {
      const a = atan2(t.y - cam.y, t.x - cam.x);
      crew.throw(cam, a, (t.z + t.K.tall * 0.55 - cam.z + 13) / t.D, false, pace * cos(a - cam.a));
      kick = 0;
      sound.play('throw', { gain: 0.7 });
      wait = pace > 300 ? 0.18 : 0.3;
    }
  }
  if (cam.s) been.add(cam.s);
  mood[1] -= dt;
  hurt = max(0, hurt - dt * 1.6);
  cracks = max(0, cracks - dt * 0.07);
  wipe = max(0, wipe - elapsed * 1.25);
  showMap += ((mapOn ? 1 : 0) - showMap) * min(1, dt * 9);
  if (showMap < 0.01) showMap = 0;
  const at =
      melt < 0.5
        ? 0
        : out > 0.3
          ? 5
          : 1 +
            max(
              0,
              ORDER.findIndex((n) => s < path.stops[n] + 300),
            ),
    m = at === 5 ? 5 : s > path.stops.studio + 300 ? 4 : at,
    hush = m && m < 5 && cam.near > 0.6 && still ? READING : 0;
  if (sound.at !== m + hush) sound.mood(m + hush);
}
/* ---- one picture ---- */
const things = [];
function draw(now) {
  const px = V.px;
  if (melt < 1 || !L) {
    if (front.a) {
      front.draw(V, fire, now, pointer);
      note('picture');
    } else {
      px.fill(R.violet + 1);
      fire.paint(px, W, VH, VH - fire.h);
    }
    if (melt > 0 && L) first = px.slice();
  }
  if (melt > 0 && L) {
    const warm = arena.glow * 5;
    V.draw(L.map, cam, warm);
    V.boards(boards, L.map, cam, warm);
    if (s > path.stops.writing) V.boards(arena.boards(), L.map, cam, 5 + warm);
    const all = crew.show(cam, things.splice(0));
    V.things(all, L.map, cam);
    lens(all);
    hands(px);
    if (hurt > 0) edge(px, hurt);
    if (wipe > 0 && old?.length === px.length) drip(px, old, 1 - wipe, W, VH, late);
    if (melt < 1) {
      first.late ??= draw.late?.length > W / 2 ? draw.late : (draw.late = delays(W));
      drip(px, first, melt, W, VH, first.late);
    }
    note('level');
  }
  const m = max(showMap, ease(out * 1.25));
  if (m > 0 && chart) map(px, m, now);
  deck(now);
  const n = W * VH;
  for (let i = 0; i < n; i++) u32[i] = RGBA[px[i]];
  ctx.putImageData(img, 0, 0);
}
function map(px, m, now) {
  const top = (VH * (tall ? 0.56 : 0.68)) | 0,
    h = out > 0 ? round(VH - (VH - top) * ease(out * 1.6)) : VH,
    all = chart.fit(W, h, tall ? 8 : 16),
    z = out > 0 ? ease((out - 0.12) / 0.7) : 0,
    sc = out > 0 ? 0.34 * (all.s / 0.34) ** z : tall ? 0.11 : 0.16;
  if (out < 1) lit = 0;
  else lit ||= now;
  chart.draw(
    px,
    W,
    VH,
    0,
    0,
    W,
    VH,
    {
      x: cam.x + (all.x - cam.x) * z,
      y: cam.y + (all.y - cam.y) * z + ((VH - h) / 2 - (tall && low ? 14 * z : 0)) / sc,
      s: sc,
    },
    {
      me: cam,
      dog: crew.dog,
      dim: m,
      t: now / 1000,
      floors: out >= 1 ? (posed ? 9 : (now - lit) / 700) : 0,
      seen: out > 0 ? null : been,
    },
  );
}
/* the reading glass in the index hall: what is behind it is larger */
function lens(all) {
  const o = all.find((q) => q.kind === 'glass');
  if (!o || o.t < 30) return;
  const q = (cam.f / o.t) * KIND.glass.size,
    x0 = round(W / 2 + (o.k * cam.f) / o.t),
    y0 = round(cam.hz - ((o.z - cam.z) * cam.f) / o.t - 34 * q),
    r = 25 * q;
  if (r < 3 || r > 120 || V.z[clamp(y0 + round(r) + 2, 0, VH - 1) * W + clamp(x0, 0, W - 1)] < o.t - 20)
    return;
  const px = V.px,
    c = lens.px?.length === px.length ? (lens.px.set(px), lens.px) : (lens.px = px.slice());
  for (let y = -r | 0; y <= r; y++)
    for (let x = -r | 0; x <= r; x++) {
      const d = hypot(x, y);
      if (d > r) continue;
      const X = x0 + x,
        Y = y0 + y;
      if (X < 0 || Y < 0 || X >= W || Y >= VH) continue;
      const e = 0.5 + (d / r) ** 4 * 0.4,
        u = clamp((x0 + x * e) | 0, 0, W - 1),
        v = clamp((y0 + y * e) | 0, 0, VH - 1);
      px[Y * W + X] = x + y < -r * 0.9 && x + y > -r * 1.1 && (x ^ y) & 1 ? R.ice + 13 : c[v * W + u];
    }
}
function hands(px) {
  const i = kick < 0.07 ? 1 : kick < 0.16 ? 2 : kick < 0.27 ? 3 : 0,
    h = cast.one('hands' + i) || cast.one('hands0');
  if (!h) return;
  const w = min(1, speed / 260),
    low = ease(cam.near * 1.3) * h.h * 1.1,
    g = s;
  V.blit(
    h,
    W / 2 - h.ox + sin(g / 52) * 5 * w,
    VH - h.h + 6 + abs(cos(g / 52)) * 4 * w + low + (kick < 0.16 ? 5 : 0),
    false,
    min(31, (cam.s?.light ?? 16) + 9),
    cam.s?.tint ?? 0,
  );
}
// a knock warms the edge of the picture for a moment. No flashes
function edge(px, a) {
  const m = 9 * a;
  for (let y = 0; y < VH; y++)
    for (let x = 0; x < W; x++) {
      const d = min(x, y, W - 1 - x, VH - 1 - y);
      if (d < m) {
        if ((x + y) & 1) px[y * W + x] = R.fire + 6;
      } else x = max(x, W - 1 - ceil(m));
    }
}
function deck(now) {
  const base = W * VH;
  if (!deckArt) {
    u32.fill(RGBA[R.violet + 2], base);
    return;
  }
  const { h, d } = deckArt;
  for (let x = 0; x < W; x++) for (let y = 0; y < h; y++) u32[base + y * W + x] = RGBA[d[x * h + y]];
  const c = min(3, floor(cracks + 0.3)),
    look =
      mood[1] > 0
        ? mood[0]
        : now % 3900 < 130
          ? 'blink'
          : pointer.x < 0.34
            ? 'left'
            : pointer.x > 0.66
              ? 'right'
              : 'ahead',
    f = cast.one('face/' + look + c) || cast.one('face/' + look + '0') || cast.one('face/ahead0');
  if (!f) return;
  for (let u = 0, x0 = faceAt - f.ox, y0 = h + 2 - f.oy; u < f.w; u++)
    for (let v = 0; v < f.h; v++) {
      const q = f.d[u * f.h + v],
        X = x0 + u,
        Y = y0 + v;
      if (q && X >= 0 && X < W && Y > -12 && Y < h) u32[base + Y * W + X] = RGBA[q];
    }
}
function words() {
  if (calm) return;
  // The title melts into a long walk before the first sign. Carry its
  // one-line introduction on the phone's lower panel until the camera
  // turns towards the sign. Leave the map and the sign itself unobstructed.
  const walking = tall && melt > 0 && !mapOn;
  const approaching = cam.near < 1;
  const crossing = walking && !out && (melt < 1 || !path || (s < path.stops.job && approaching));
  paper.top.classList.toggle('crossing', crossing);
  paper.see(paper.top, melt === 0 || crossing ? 1 : 0);
  if (!L) return;
  // While the camera is turning in a corridor, borrow the first
  // line from the next room. At a sign run.js locks the gaze on
  // the board (near === 1). Keep the entire board clear then.
  const ahead = walking && melt === 1 && !crossing && approaching && out < 0.7;
  paper.destination(ahead ? ORDER.find((room) => s < path.stops[room]) || 'end' : undefined);
  const veil = melt < 1 ? 1 : max(showMap, wipe, ease(out * 3));
  paper.lay(boards, cam, {
    W,
    k,
    dim: veil,
    sight: (b) => {
      const x = (b.x1 + b.x2) / 2 - cam.x,
        y = (b.y1 + b.y2) / 2 - cam.y,
        d = hypot(x, y) || 1;
      return crew.map.reach(cam.x, cam.y, x / d, y / d, d, cam.z) > d - 24;
    },
  });
  paper.see(paper.end, ease((out - 0.7) / 0.25));
}
/* ---- which photographs come first: hands and face, everybody from the front in the order you meet them, then all the rest ---- */
function wants() {
  const h = { yaw: PI, up: 0.52, size: 1.18, w: 190, h: 150, ox: 95, oy: 86, key: [0.4, -0.5, 0.8] };
  // Fixed prints never use the walking, blinking or striking poses.
  const hands = calm ? [{}] : [{}, { kick: 1 }, { kick: 0.5, turn: 0.4 }, { feed: 0.6, turn: 0.8 }];
  hands.forEach((p, i) => cast.want('hands' + i, 'punch', p, h, i ? 58 + i : 8));
  for (const [n, p] of LOOKS) {
    if (calm && n !== 'ahead0') continue;
    cast.want(
      'face/' + n,
      'botch',
      p,
      portrait(BAR < 60 ? BAR : 58),
      n === 'ahead0' ? 6 : n.endsWith('0') ? 50 : 400,
    );
  }
}
/* less movement asked for: the plain page, with the same places as photographs above the words */
async function album() {
  const restore = bookmark();
  root.classList.add('calm');
  size();
  // All six prints have known dimensions. Reserve their sheets before
  // the press starts so a later picture cannot shift the visitor’s place.
  const boxes = [paper.top, ...ORDER.map((n) => paper.box[n]), paper.end];
  boxes.forEach((box, i) => {
    const shot = Object.assign(D.createElement('canvas'), {
      className: 'shot',
      width: W,
      height: i === 5 ? Math.floor(VH * 0.6) : VH,
    });
    shot.setAttribute('aria-hidden', 'true');
    box.prepend(shot);
  });
  // The first sheet already holds live type and working links.
  root.classList.add('flat');
  restore((_, section, control) => {
    const pos = (control?.closest('.apps') || section).getBoundingClientRect();
    const bottom = $('.deck').getBoundingClientRect().top;
    const delta = control ? pos.bottom - bottom + 8 : pos.top;
    scrollTo({ top: scrollY + delta, behavior: 'instant' });
  });
  // The type and the first glow are ready well before the full cast.
  // Show them on the same reserved canvas while the level is assembled.
  titleReady.then(() => {
    if (!front.a || L || !calm) return;
    draw(1000);
    const cover = paper.top.querySelector('.shot');
    cover.getContext('2d').drawImage(can, 0, 0);
    cover.classList.add('printed');
  });
  wants();
  L = unpack(await forge({ what: 'level' }));
  await loaded;
  crew = new Crew(L, cast, () => {});
  let pending = false,
    studio = false;
  arena = new Arena(L, crew, {
    tell: (what) => {
      if (what !== 'lift') return;
      if (!pending && studio) requestAnimationFrame(() => void refresh());
      pending = true;
    },
  });
  lay();
  chart = new Chart(L.map);
  s = 0;
  meet();
  const print = async (u, box, frames = 20) => {
    if (D.hidden) await whenVisible();
    await window.photograph(u, frames);
    const rows = u === 5 ? (VH * 0.6) | 0 : VH,
      c = box.querySelector('.shot');
    if (c.width !== W || c.height !== rows) {
      c.width = W;
      c.height = rows;
    }
    c.setAttribute('aria-hidden', true);
    c.getContext('2d').drawImage(can, 0, 0);
    c.classList.add('printed');
  };
  // Keep the album press serial. A quick trip through the dots requires one new print.
  let printing = false;
  async function refresh() {
    if (printing) return;
    printing = true;
    try {
      while (pending) {
        pending = false;
        // A photograph has no intermediate states. Set the lamps and
        // panel directly instead of running the entire scene for a second.
        arena.pose();
        await print(4, paper.box.studio, 2);
      }
    } finally {
      printing = false;
    }
  }
  await print(0, paper.top);
  for (let i = 0; i < ORDER.length; i++) await print(i + 1, paper.box[ORDER[i]]);
  await print(5, paper.end);
  studio = true;
  if (pending) await refresh();
  D.title += pin != null ? ' ready' : '';
}
let queue = null;
function meet() {
  const at = new Map([['fetch', 60]]);
  for (const o of [...crew.all, ...crew.props]) {
    const q = path.nearest(o.x, o.y),
      d = q > s - 200 ? q - s : 9000 - q;
    at.set(o.kind, min(at.get(o.kind) ?? 1e9, d));
  }
  queue = [...at].sort((a, b) => a[1] - b[1]).map((q) => q[0]);
  queue.forEach((n, i) => {
    const K = KIND[n];
    cast.want(`${n}/0/0`, K.fig || n, { ...K.pose, step: 0 }, { ...K.shot, yaw: 0 }, 9 + i * 0.5);
  });
}
let ordered = false;
function rest() {
  if (calm || ordered || !queue || cast.count < min(16, cast.asked.size)) return;
  ordered = true;
  if (press && press.SS === 1 && press.batch === 1) cast.slim = true;
  note('first');
  queue.forEach((n, i) => cast.kind(n, 100 + i * 60));
}
/* ---- go ---- */
const photo = { u: pin ?? 0 };
function frame(now) {
  develop();
  if (pin != null || !root.classList.contains('ready')) return;
  const elapsed = max(0, (now - last) / 1000) || 0.016;
  last = now;
  rest();
  step(min(0.05, elapsed), now, elapsed);
  draw(now);
  words();
}
async function begin() {
  size();
  wants();
  whileVisible(frame, {
    resume(time) {
      last = time;
    },
  });
  const [lv] = await Promise.all([forge({ what: 'level' }), loaded, titleReady]);
  const restoreReading = bookmark();
  root.classList.add('ready');
  L = unpack(lv);
  note('built');
  crew = new Crew(L, cast, tell);
  arena = new Arena(L, crew, { tell });
  lay();
  chart = new Chart(L.map);
  restoreReading((i, section, control) => {
    scrollTo({ top: yOf(i), behavior: 'instant' });
    const row = control?.closest('.apps');
    if (row && section.classList.contains('long'))
      section.scrollTop = row.offsetTop + row.offsetHeight - section.clientHeight + 6;
  });
  s = place(pin != null ? yOf(pin) : scrollY);
  meet();
  if (pin != null) {
    await window.photograph(pin, +(Q.get('warm') || 20));
    D.title += ' ready';
  } else if (location.hash.length > 1) {
    const i = ['top', ...ORDER, 'end'].indexOf(location.hash.slice(1));
    if (i > 0) scrollTo({ top: stops[i], behavior: 'instant' });
  }
}
/* for whoever photographs the page: hold it at stop u, let it run `warm` steps, wait for the pictures it needs */
const settled = () =>
  press ? !press.busy && !press.jobs.some((j) => j.rank < 100) : !dark.busy && !dark.jobs.length;
window.photograph = async (u, warm = 20) => {
  photo.u = u;
  // In the album the page itself stays put while this camera travels.
  if (!calm) $('.exits').style.visibility = u > 0.3 ? 'hidden' : '';
  while (!front.a || !deckArt || !arena) {
    if (calm && D.hidden) await whenVisible();
    else await new Promise((r) => setTimeout(r, 30));
  }
  s = place(yOf(u));
  rest();
  for (let i = 0; i < warm; i++) step(0.05, i * 50);
  const t = performance.now();
  while (!settled() && performance.now() - t < 60000)
    await new Promise((r) => (calm ? requestAnimationFrame(r) : setTimeout(r, 12)));
  rest();
  step(0.001, 1000);
  draw(1000);
  words();
  return JSON.stringify(log);
};
window.world = {
  run(n) {
    for (let i = 0; i < n; i++) step(0.05, i * 50);
    draw(performance.now());
    words();
  },
  get log() {
    return {
      ...log,
      s,
      melt,
      out,
      made: cast.count,
      asked: cast.asked.size,
      batch: press?.batch,
      SS: press?.SS,
      slim: cast.slim,
      W,
      H,
      k,
      sent: crew?.sent,
    };
  },
  get level() {
    return L;
  },
  get crew() {
    return crew;
  },
  get arena() {
    return arena;
  },
  get stops() {
    return stops;
  },
  cam,
  cast,
};
// In the album the words are ordinary links and controls. Scrolling
// to a level marker on focus would move them between touch and click.
if (!calm)
  hud({
    fuse: () => arena?.light(),
    go: (y) => scrollTo({ top: y, behavior: 'smooth' }),
    marks: () => stops,
    order: ORDER,
    pointer,
    map: (on) => {
      mapOn = on;
      sound.play('map');
    },
    toss(x, y) {
      const X = (x * innerWidth) / k,
        Y = (y * innerHeight) / k;
      if (melt < 1) {
        const who = front.a && front.hit(X, Y, performance.now());
        if (who) sound.play(who === 'dog' ? 'bark' : 'hello');
        return;
      }
      if (!L || out > 0) return;
      const o = under(X, Y);
      if (o && poke(o.kind)) return;
      toss(cam.a + atan2(X - W / 2, cam.f), clamp((cam.hz - Y) / cam.f + 0.02, -0.8, 0.8));
    },
  });
let rw = innerWidth,
  rh = innerHeight;
addEventListener('resize', () => {
  if (innerWidth === rw && abs(innerHeight - rh) < 130) return;
  rw = innerWidth;
  rh = innerHeight;
  const at = s,
    y = scrollY > vh;
  size();
  if (!calm && path && y) scrollTo({ top: back(at), behavior: 'instant' });
});
(calm ? album : begin)();
