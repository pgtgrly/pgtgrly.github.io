/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the faint stars and the dust between them write in the sky: the name, the studio's mark with the tiles of its game, and the marks of its other apps.
// Every picture is laid out on the sheet the sky is unrolled on (dust.js paints it), and some of the faint stars leave their places to stand in it.
import { TAU, clamp, mix, rng, smooth } from './kit/shape.js';
import { STARS } from './sky.js';
import { turned, flip, mul, looking, toDir } from './turns.js';
import { gl, make, use, buf, vao, show, smoothTex } from './gl.js';
import { HEAD } from './light.js';
import { DUST_V, DUST_F, letters, picture, PICTURES, SPARK, markOf } from './dust.js';
import { lay, fill, joints } from './letters.js';
import { game, before, after } from './speller.js';
import { apps } from './apps.js';
import { dots } from './marks.js';
import { canvas, pic, tall, fovAt, still, pinned, query, signal } from './stage.js';
import { FREE, aim, aimed } from './stars.js';
import { S } from './views.js';
import { live } from './moment.js';

const tray = apps.list.indexOf(game);
const NET = 16, // pieces of dust across each picture
  MARK = 1.72, // half the studio's mark, for a ball of size 1
  BANG = 4, // seconds from the spark until everything stands again
  FUSE = 6, // seconds until the bomb goes off by itself
  TURN = 0.44; // seconds from one app's mark to the next

export const sign = {
  shape: null, // 'name' or 'studio'
  mixed: 0, // how much of it is there
  nova: -9, // when the bomb went off
  blast: 0, // seconds since then
  more: query.has('two') ? 1 : 0, // whether the long word stands there
  app: 0,
  get bomb() {
    return this.app === tray && !!before;
  },
  turning: 1, // how far one app's mark has become the next one's
  here: [1], // how much of each app's mark is there
  spark: null, // directions: the spark, and the middle of the mark
  middle: null,
};
let held = 0;
let went = false;
let dust, net;
let sprites = [];
let turnBack; // from the sheet to the sky, for the view the picture was laid out in
let grains; // where the stars go: [before, after] the bang
let textures = {};

// The dog leaves a print among the stars when there are no apps to show.
const marks = apps.list.length
  ? apps.list
  : [
      {
        mark:
          'M22 75C20 68 29 60 33 53C39 42 44 39 50 39C56 39 61 42 67 53C71 60 80 68 78 75C75 89 61 84 50 82C39 84 25 89 22 75Z' +
          'M10 52A9 14 -27 1 0 26 44A9 14 -27 1 0 10 52Z' +
          'M27 24A10 14 -13 1 0 47 20A10 14 -13 1 0 27 24Z' +
          'M53 20A10 14 13 1 0 73 24A10 14 13 1 0 53 20Z' +
          'M74 44A9 14 27 1 0 90 52A9 14 27 1 0 74 44Z',
      },
    ];

export function begin() {
  dust = make(HEAD + DUST_V, HEAD + DUST_F, ['q']);
  const p = [];
  for (let j = 0; j < NET; j++)
    for (let i = 0; i < NET; i++)
      for (const [a, b] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 0],
        [1, 1],
        [0, 1],
      ])
        p.push((i + a) / NET, (j + b) / NET);
  net = vao([[0, buf(new Float32Array(p)), 2, 2, 0]]);
  sign.app = apps.at;
  const note = document.querySelector('[data-burst]');
  const say = () => {
    if (note)
      note.textContent = sign.bomb
        ? 'the bomb for a shower.'
        : apps.list.length
          ? 'the crest for a flare.'
          : 'the paw for a flare.';
  };
  say();
  signal.addEventListener(
    'abort',
    apps.onFrame(() => {
      turnTo(apps.at);
      say();
    }),
    { once: true },
  );
}

const toTexture = (paper) =>
  smoothTex(4, null, () => {
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, paper);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    paper.width = paper.height = 0;
  });
const sized = (px) => clamp(px * 1.25, 24, 420); // small pixels to a unit of a picture

/* ---------- the two pictures, laid out ---------- */
const heading = () => {
  const words = (document.querySelector('h1')?.textContent || '').trim().toUpperCase().split(/\s+/);
  return words.length > 3 ? [words[0], words.slice(1, -1).join(' '), words.at(-1)] : words;
};
// On a short, wide window the two columns form an open meridian.
const folded = () => matchMedia('(max-height: 31rem) and (min-width: 34rem)').matches;
// K: half the height of the picture. n: how many stars may come
function name(K, n, chance) {
  const up = tall(),
    low = folded(),
    L = lay(heading(), { lead: up ? 1.24 : 1.22, tall: up ? 1.62 : 1 }),
    q = pic.boxes[0] || [0, -0.5, 0, 0.2],
    hi = 1 - (up ? 184 : low ? 196 : 128) / canvas.clientHeight, // clear of the links at the top
    // On the right the old tree leans over the camp. Keep the last
    // letters above the branch, with the name nearer the centre.
    lo = low
      ? pic.asp > 1.95
        ? 0
        : -0.18
      : Math.max(q[1] + q[3] / 0.8 + (up ? 0.09 : 0.06), up ? 0.02 : -0.5),
    k = Math.min((K * pic.asp * 2 * (up ? 0.9 : low ? 0.37 : 0.86)) / L.w, (K * (hi - lo)) / L.h),
    x = low ? K * pic.asp * (pic.asp > 1.95 ? 0.2 : 0.32) : 0,
    y = K * (up ? Math.max((hi + lo) / 2, hi - (L.h * k) / K / 2 - 0.03) : (hi + lo) / 2),
    pad = 0.3,
    px = pic.H / 2 / K;
  textures.name ||= toTexture(letters(L, Math.min(px * k * 1.3, 4000 / (L.w + 1)), pad));
  const put = (p) => [x + p[0] * k, y + p[1] * k],
    to = fill(L.strokes, n, chance).map(put);
  return {
    sprites: [
      { id: 'name', app: 0, at: [x, y], half: [(L.w / 2 + pad) * k, (L.h / 2 + pad) * k], pale: true },
    ],
    grains: [to, to],
    bright: joints(L.strokes).map(put), // the ends of the strokes get a bright star each
    share: 0.3,
    dense: 3,
  };
}
// The studio's own mark, and the short word on tiles. When the bomb goes off, its dust comes down as the letters that make it the long one.
// No word, no tiles; no game, no Fizz. The other apps have their own mark in the same place
function studio(K, n, chance, stop) {
  const up = tall(),
    low = folded(),
    q = pic.boxes[stop],
    hw = K * pic.asp,
    lo = up && q ? q[1] + q[3] / 0.8 + 0.035 : 0.24,
    // Leave the heading a clear half of the sky on a square display.
    fit = low
      ? Math.min(0.8, pic.asp * 0.29)
      : up
        ? clamp((0.955 - lo) / 0.7, 0.32, 1)
        : Math.min(1, pic.asp / 1.37),
    b = (K * fit * (up ? 0.275 : 0.37)) / MARK,
    x = low ? 0 : up ? -hw * 0.14 : hw * 0.4,
    y = K * (low ? 0.35 : up ? lo + 0.42 * fit : 0.4),
    rowX = up || low ? 0 : x + b * 0.5,
    room = low ? hw * 0.48 : Math.min(rowX - (up ? -hw * 0.94 : hw * 0.03), hw * 0.94 - rowX) * 2,
    tile = Math.min(K * fit * (up ? 0.068 : 0.082), room / 2.16 / Math.max(1, after.length)),
    rowY = y - MARK * b - tile * 1.06,
    row = (word, i) => rowX + (i - (word.length - 1) / 2) * tile * 2.16,
    fizz = K * fit * (up ? 0.155 : 0.2),
    had = before.length,
    late = after.length - had,
    px = pic.H / 2 / K;
  const all = [...after].map((c, i) => ({
    id: c,
    app: tray,
    tile: i,
    late: i >= had,
    half: PICTURES[c].slice(0, 2).map((v) => v * tile),
    at: i < had ? [row(before, i), rowY] : [x + ((i - had + 0.5) / late - 0.5) * 2 * b, y],
    then: [row(after, i), rowY],
  }));
  if (before && game?.guest === 'fizz')
    all.push({
      id: 'fizz',
      app: tray,
      at: [up ? hw * 0.66 : x + MARK * b + fizz * 0.72, rowY + tile * 1.06 + fizz * 1.02],
      half: PICTURES.fizz.slice(0, 2).map((v) => v * fizz),
    });
  if (before)
    all.push({ id: 'bomb', app: tray, at: [x, y], half: PICTURES.bomb.slice(0, 2).map((v) => v * b) });
  for (const s of all)
    textures[s.id] ||= toTexture(picture(s.id, sized((px * s.half[1]) / PICTURES[s.id][1])));
  const big = MARK * b * (up ? 1.17 : 1.26),
    mid = [x, y - tile];
  marks.forEach((app, i) => {
    if (i === tray && before) return;
    const id = 'app ' + i;
    all.push({
      id,
      app: i,
      at: mid,
      half: [big * 1.2, big * 1.2],
      pale: true,
      seed: i * 17,
      // A mask stays soft even on a big screen. The sharp stars come from
      // the sky and the dust shader. Keep only masks actually visited.
      px: Math.min(232, sized(px * big)),
      colour: { attract: 1, orbit: 2, pour: 3 }[app.motion] ?? 4,
    });
  });
  const inBall = () => {
      const a = chance() * TAU,
        d = Math.sqrt(chance()) * 1.6 * b;
      return [x + Math.cos(a) * d, y + Math.sin(a) * d];
    },
    inTile = (word, i) => [
      row(word, i) + (chance() - 0.5) * tile * 1.8,
      rowY + (chance() - 0.5) * tile * 1.8,
    ];
  const locations = new Map();
  const first = Array.from({ length: n }, (_, i) => (i % 5 || !had ? inBall() : inTile(before, i % had))),
    second = had
      ? first.map((p, i) => {
          if (i % 5 === 0) return inTile(after, i % had);
          return i % 2 && late ? inTile(after, had + ((i >> 1) % late)) : p;
        })
      : first;
  return {
    sprites: all,
    grains: [first, second],
    ofApp(i) {
      if (!locations.has(i)) {
        if (locations.size >= 5) locations.delete(locations.keys().next().value);
        const grains = dots(marks[i], 800).map(([u, v]) => [mid[0] + u * 2 * big, mid[1] + v * 2 * big]);
        locations.set(i, grains.length ? grains : [mid]);
      }
      return locations.get(i);
    },
    bright: [[x + SPARK[0] * b, y + SPARK[1] * b]],
    middle: [x, y],
    crest: mid,
    share: 0.34,
    dense: 3.6,
  };
}

/* ---------- the stars that stand in a picture ---------- */
const toSky = (p) => turned(turnBack, toDir(...p));
let places = null; // for each faint star, the number of the grain it is, -1 for none, or a place of its own
function choosePlaces(plan, n) {
  // the brightest places go to stars with some colour to them
  const colour = (i) => Math.abs(STARS[FREE + i][3] - 0.45),
    pick = rng(3);
  places = Array(n).fill(-1);
  Array.from({ length: 900 }, (_, i) => i)
    .sort((a, b) => colour(b) - colour(a))
    .slice(0, plan.bright.length)
    .forEach((star, i) => (places[star] = plan.bright[i]));
  let c = 0;
  for (let i = 0; i < n; i++)
    if (!Array.isArray(places[i]) && pick() <= plan.share) places[i] = (c++ * 7919) % n;
}
// Invert the stereographic projection directly into the moving stars'
// shared attribute. A change of picture needs no per-star vector storage.
function writeAim(j, p) {
  const x = p[0],
    y = p[1],
    r = x * x + y * y,
    k = 1 / (4 + r);
  for (let i = 0, m = 0; i < 3; i++, m += 3) {
    aim[j + i] = (turnBack[m] * 4 * x + turnBack[m + 1] * 4 * y + turnBack[m + 2] * (4 - r)) * k;
  }
}
const send = (from, to) => {
  places.forEach((p, i) => {
    const j = (FREE + i) * 8;
    const fixed = Array.isArray(p);
    if (!fixed && p < 0) return void aim.fill(0, j, j + 8);
    writeAim(j, fixed ? p : from[p % from.length]);
    writeAim(j + 3, fixed ? p : to[p % to.length]);
    aim[j + 6] = 1;
    aim[j + 7] = fixed ? 2 : 0;
  });
  aimed();
};
// how far the stars are from their first place to their second
export const between = () => {
  if (sign.turning < 1) return sign.turning;
  if (!sign.bomb) return 1;
  return sign.blast && sign.blast < 1.3 ? 1 - sign.more : sign.more;
};
// from wherever they are to a new place, when another app is shown
function sendOn(to) {
  const k = smooth(0, 1, clamp(between() * 1.6));
  places.forEach((p, i) => {
    const j = (FREE + i) * 8;
    if (Array.isArray(p) || p < 0) return;
    for (let c = 0; c < 3; c++) aim[j + c] = mix(aim[j + c], aim[j + 3 + c], k);
    writeAim(j + 3, to[p % to.length]);
  });
  aimed();
}
let ofApp = null;
function turnTo(i) {
  if (sign.shape === 'studio') {
    sendOn(i !== tray || !before ? ofApp(i) : grains[0]);
    sign.turning = 0;
  }
  sign.app = i;
  sign.more = 0;
  sign.nova = -9;
  sign.blaze = -9;
  held = 0;
}
// the marks stand there at once when a visitor comes back to the stop
const settleApp = () => {
  sign.turning = 1;
  sign.here = marks.map((_, i) => Number(i === sign.app));
};

export function dress(shape, s = S.find((q) => q.shape === shape) || S[0]) {
  if (sign.shape === shape) return;
  sign.shape = shape;
  turnBack = flip(looking(s.az, s.alt));
  const n = STARS.length - FREE,
    plan = (shape === 'name' ? name : studio)(fovAt(s.fov), n, rng(5), S.indexOf(s));
  ({ sprites, grains, ofApp } = plan);
  sign.dense = plan.dense;
  sign.spark = shape === 'studio' ? toSky(plan.bright[0]) : null;
  sign.middle = shape === 'studio' ? toSky(plan.middle) : null;
  sign.crest = shape === 'studio' ? toSky(plan.crest) : null;
  choosePlaces(plan, n);
  settleApp();
  if (!sign.bomb && ofApp) send(grains[0], ofApp(sign.app));
  else send(...grains);
}
// the window has another size: everything is laid out again
export function relay() {
  const was = sign.shape;
  if (!was) return;
  for (const k in textures) gl.deleteTexture(textures[k]);
  textures = {};
  sign.shape = null;
  dress(was);
}

/* ---------- as time goes by ---------- */
export const boom = () => {
  if (!sign.bomb) return false;
  sign.nova = still ? live.t - BANG : live.t;
  sign.more = 1 - sign.more;
  went = true;
  return true;
};
export function step(m, dt) {
  const want = m.near.shape,
    leaving = m.a.shape ? 1 - smooth(0.16, 0.42, m.f) : 0,
    coming = m.b.shape && live.u > m.i ? smooth(0.74, 1, m.f) : 0,
    goal = m.f < 0.5 ? leaving : coming,
    atOnce = pinned || still;
  if (want && want !== sign.shape && (atOnce || sign.mixed < 0.02)) dress(want, m.near);
  if (want && want !== sign.shape) sign.mixed = Math.max(0, sign.mixed - dt * 2);
  else if (atOnce) sign.mixed = goal;
  else if (goal > sign.mixed)
    sign.mixed = Math.min(goal, sign.mixed + dt / (sign.shape === 'name' ? 1.4 : 1.3));
  else sign.mixed += (goal - sign.mixed) * Math.min(1, dt * 5);
  held = sign.shape === 'studio' && sign.bomb && sign.mixed > 0.9 ? held + dt : 0;
  if (held > FUSE && !went && !atOnce) boom();
  if (!held) went = false;
  sign.blast = sign.nova >= 0 && live.t - sign.nova < BANG ? live.t - sign.nova : 0;
  if (sign.turning < 1) {
    sign.turning = still ? 1 : Math.min(1, sign.turning + dt / TURN);
    if (sign.turning === 1 && sign.bomb) send(...grains);
  }
  for (let i = 0; i < sign.here.length; i++) {
    const here = sign.here[i],
      selected = i === sign.app;
    sign.here[i] = still
      ? Number(selected)
      : selected
        ? Math.min(1, here + (dt * 2) / TURN)
        : Math.max(0, here - (dt * 2.9) / TURN);
  }
}
// while the bomb bursts the stars are let go
export const burst = () =>
  sign.shape === 'studio' && sign.blast
    ? 1 - 0.97 * smooth(0.1, 0.75, sign.blast) * (1 - smooth(1.9, 3.6, sign.blast))
    : 1;

/* ---------- on the screen ---------- */
const ease = (k) => k * k * (3 - 2 * k);
const hop = (k) => Math.sin(clamp(k) * Math.PI);
// where a piece is during the bang: { at, there: how much of it, out: how far it has flown apart, hot }, or null when it is not to be seen
function tileNow(q) {
  const { blast, more } = sign,
    wait = blast && more ? (blast - 0.5 - q.tile * 0.06) / 1.1 : blast ? 1 - (blast - 0.3) / 0.8 : more,
    k = ease(clamp(wait)),
    at = [mix(q.at[0], q.then[0], k), mix(q.at[1], q.then[1], q.late ? k * k : k)];
  if (q.late) return k < 0.01 ? null : { at, there: k, hot: 0.05 + 0.5 * (1 - k) };
  if (blast) at[1] += hop((blast - 0.08 - q.tile * 0.05) / 0.5) * q.half[1] * 0.8;
  return { at };
}
function bombNow(q) {
  const { blast } = sign;
  if (!blast) return { at: q.at, hot: 0.16 + 0.03 * Math.sin(live.t * 1.3) };
  const out = blast < 2.6 ? smooth(0, 0.75, blast) : 0;
  return out > 0.995 ? null : { at: q.at, out, there: blast < 2.6 ? 1 : smooth(2.6, 3.9, blast), hot: 0.16 };
}
function fizzNow(q) {
  const { blast } = sign,
    jump = blast
      ? Math.abs(Math.sin(clamp((blast - 0.1) / 1.5) * TAU)) * 0.55 * (1 - clamp((blast - 0.1) / 1.9))
      : still || pinned
        ? 0
        : Math.max(0, Math.sin(live.t * 1.1)) ** 24 * 0.16;
  return { at: [q.at[0], q.at[1] + jump * q.half[1]] };
}
export function draw(m, all) {
  if (sign.mixed <= 0.004 || !sprites.length) return;
  gl.bindVertexArray(net);
  use(dust, { ...all, uArt: 4, uTo: mul(m.cam, mul(m.hand, turnBack)) });
  for (const q of sprites) {
    const here = q.id === 'name' ? 1 : (sign.here[q.app] ?? 0),
      now =
        q.tile != null
          ? tileNow(q)
          : q.id === 'bomb'
            ? bombNow(q)
            : q.id === 'fizz'
              ? fizzNow(q)
              : { at: q.at };
    if (!here || !now) continue;
    if (!textures[q.id] && q.colour) {
      const badges = Object.keys(textures).filter((id) => id.startsWith('app '));
      if (badges.length >= 5) {
        gl.deleteTexture(textures[badges[0]]);
        delete textures[badges[0]];
      }
      textures[q.id] = toTexture(markOf(marks[q.app], q.px));
    }
    show(4, textures[q.id]);
    use(dust, {
      uAt: now.at,
      uHalf: q.half,
      uM: sign.mixed * (now.there ?? 1) * here,
      uOut: now.out ?? 0,
      uSeed: (q.tile ?? 7) * 13 + 3 + (q.seed ?? 0),
      uPxU: (q.half[1] * pic.H) / 2 / all.uK,
      uWave: q.pale ? 0.55 : 0.25,
      uName: Number(!!q.pale),
      uCrest: q.colour || 0,
      uPulse: q.colour && sign.blaze >= 0 ? Math.exp(-Math.max(0, live.t - sign.blaze) * 1.6) : 0,
      uHot: now.hot ?? 0.05,
    });
    gl.drawArrays(gl.TRIANGLES, 0, NET * NET * 6);
  }
}
