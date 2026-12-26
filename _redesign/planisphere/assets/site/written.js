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
import { game, before, after } from './words.js';
import { apps } from './apps.js';
import { dots } from './marks.js';
import { canvas, pic, tall, fovAt, still, pinned, query } from './stage.js';
import { FREE, aim, aimed } from './stars.js';
import { S } from './views.js';
import { live } from './moment.js';

const NET = 16, // pieces of dust across each picture
  MARK = 1.72, // half the studio's mark, for a ball of size 1
  BANG = 4, // seconds from the spark until everything stands again
  FUSE = 6, // seconds until the bomb goes off by itself
  TURN = 1.5; // seconds from one app's mark to the next

export const sign = {
  shape: null, // 'name' or 'studio'
  mixed: 0, // how much of it is there
  nova: -9, // when the bomb went off
  blast: 0, // seconds since then
  more: query.has('two') ? 1 : 0, // whether the long word stands there
  app: 0,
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
  apps.on(({ app }) => turnTo(apps.list.indexOf(app)));
}

const toTexture = (paper) =>
  smoothTex(4, null, () => {
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, paper);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  });
const sized = (px) => clamp(px * 1.25, 24, 420); // small pixels to a unit of a picture

/* ---------- the two pictures, laid out ---------- */
const heading = () => {
  const words = (document.querySelector('h1')?.textContent || '').trim().toUpperCase().split(/\s+/);
  return words.length > 3 ? [words[0], words.slice(1, -1).join(' '), words.at(-1)] : words;
};
// K: half the height of the picture. n: how many stars may come
function name(K, n, chance) {
  const up = tall(),
    L = lay(heading(), { lead: up ? 1.24 : 1.22, tall: up ? 1.62 : 1 }),
    q = pic.boxes[0] || [0, -0.5, 0, 0.2],
    hi = 1 - (up ? 158 : 128) / canvas.clientHeight, // clear of the links at the top
    lo = Math.max(q[1] + q[3] / 0.8 + (up ? 0.09 : 0.06), up ? 0.02 : -0.5),
    k = Math.min((K * pic.asp * 2 * (up ? 0.9 : 0.86)) / L.w, (K * (hi - lo)) / L.h),
    y = K * (up ? Math.max((hi + lo) / 2, hi - (L.h * k) / K / 2 - 0.03) : (hi + lo) / 2),
    pad = 0.3,
    px = pic.H / 2 / K;
  textures.name ||= toTexture(letters(L, Math.min(px * k * 1.3, 4000 / (L.w + 1)), pad));
  const put = (p) => [p[0] * k, y + p[1] * k],
    to = fill(L.strokes, n, chance).map(put);
  return {
    sprites: [
      { id: 'name', app: 0, at: [0, y], half: [(L.w / 2 + pad) * k, (L.h / 2 + pad) * k], pale: true },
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
    q = pic.boxes[stop],
    hw = K * pic.asp,
    lo = up && q ? q[1] + q[3] / 0.8 + 0.035 : 0.24,
    fit = up ? clamp((0.955 - lo) / 0.7, 0.5, 1) : 1,
    b = (K * fit * (up ? 0.275 : 0.37)) / MARK,
    x = up ? -hw * 0.14 : hw * 0.36,
    y = K * (up ? lo + 0.42 * fit : 0.4),
    rowX = up ? 0 : x + b * 0.5,
    room = Math.min(rowX - (up ? -hw * 0.94 : hw * 0.03), hw * 0.94 - rowX) * 2,
    tile = Math.min(K * fit * (up ? 0.068 : 0.082), room / 2.16 / Math.max(1, after.length)),
    rowY = y - MARK * b - tile * 1.06,
    row = (word, i) => rowX + (i - (word.length - 1) / 2) * tile * 2.16,
    fizz = K * fit * (up ? 0.155 : 0.2),
    had = before.length,
    late = after.length - had,
    px = pic.H / 2 / K;
  const all = [...after].map((c, i) => ({
    id: c,
    app: 0,
    tile: i,
    late: i >= had,
    half: PICTURES[c].slice(0, 2).map((v) => v * tile),
    at: i < had ? [row(before, i), rowY] : [x + ((i - had + 0.5) / late - 0.5) * 2 * b, y],
    then: [row(after, i), rowY],
  }));
  if (game?.guest === 'fizz')
    all.push({
      id: 'fizz',
      app: 0,
      at: [up ? hw * 0.66 : x + MARK * b + fizz * 0.72, rowY + tile * 1.06 + fizz * 1.02],
      half: PICTURES.fizz.slice(0, 2).map((v) => v * fizz),
    });
  all.push({ id: 'bomb', app: 0, at: [x, y], half: PICTURES.bomb.slice(0, 2).map((v) => v * b) });
  for (const s of all)
    textures[s.id] ||= toTexture(picture(s.id, sized((px * s.half[1]) / PICTURES[s.id][1])));
  const big = MARK * b * 1.08,
    mid = [x, y - tile];
  apps.list.slice(1).forEach((app, i) => {
    const id = `app ${i + 1}`;
    textures[id] ||= toTexture(markOf(app, sized(px * big)));
    all.push({ id, app: i + 1, at: mid, half: [big * 1.2, big * 1.2], pale: true, seed: i * 17 });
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
    ofApp: (i) => dots(apps.list[i], 1200).map(([u, v]) => [mid[0] + u * 2 * big, mid[1] + v * 2 * big]),
    bright: [[x + SPARK[0] * b, y + SPARK[1] * b]],
    middle: [x, y],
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
const send = (from, to) => {
  places.forEach((p, i) => {
    const j = (FREE + i) * 8;
    if (Array.isArray(p)) aim.set([...toSky(p), ...toSky(p), 1, 2], j);
    else if (p < 0) aim.fill(0, j, j + 8);
    else aim.set([...toSky(from[p % from.length]), ...toSky(to[p % to.length]), 1, 0], j);
  });
  aimed();
};
// how far the stars are from their first place to their second
export const between = () => {
  if (sign.turning < 1) return sign.turning;
  if (sign.app) return 1;
  return sign.blast && sign.blast < 1.3 ? 1 - sign.more : sign.more;
};
// from wherever they are to a new place, when another app is shown
function sendOn(to) {
  const k = smooth(0, 1, clamp(between() * 1.6));
  places.forEach((p, i) => {
    const j = (FREE + i) * 8;
    if (Array.isArray(p) || p < 0) return;
    for (let c = 0; c < 3; c++) aim[j + c] = mix(aim[j + c], aim[j + 3 + c], k);
    aim.set(toSky(to[p % to.length]), j + 3);
  });
  aimed();
}
let ofApp = null;
function turnTo(i) {
  if (sign.shape === 'studio') {
    sendOn(i ? ofApp(i) : grains[0]);
    sign.turning = 0;
  }
  sign.app = i;
  sign.more = 0;
  sign.nova = -9;
  held = 0;
}
// the marks stand there at once when a visitor comes back to the stop
const settleApp = () => {
  sign.turning = 1;
  sign.here = apps.list.map((_, i) => Number(i === sign.app));
  if (!sign.here.length) sign.here = [1];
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
  choosePlaces(plan, n);
  settleApp();
  if (sign.app && ofApp) send(grains[0], ofApp(sign.app));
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
  if (sign.app || !game) return false;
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
  if (want && want !== sign.shape && sign.mixed < 0.02) dress(want, m.near);
  if (want && want !== sign.shape) sign.mixed = Math.max(0, sign.mixed - dt * 2);
  else if (atOnce) sign.mixed = goal;
  else if (goal > sign.mixed)
    sign.mixed = Math.min(goal, sign.mixed + dt / (sign.shape === 'name' ? 1.4 : 1.3));
  else sign.mixed += (goal - sign.mixed) * Math.min(1, dt * 5);
  held = sign.shape === 'studio' && !sign.app && sign.mixed > 0.9 ? held + dt : 0;
  if (held > FUSE && !went && !atOnce) boom();
  if (!held) went = false;
  sign.blast = sign.nova >= 0 && live.t - sign.nova < BANG ? live.t - sign.nova : 0;
  if (sign.turning < 1) {
    sign.turning = still ? 1 : Math.min(1, sign.turning + dt / TURN);
    if (sign.turning === 1 && !sign.app) send(...grains);
  }
  const others = Math.max(0, ...sign.here.filter((_, i) => i !== sign.app));
  sign.here = sign.here.map((v, i) => {
    if (still) return Number(i === sign.app);
    if (i !== sign.app) return Math.max(0, v - (dt / TURN) * 1.9);
    return others < 0.5 ? Math.min(1, v + (dt / TURN) * 1.4) : v;
  });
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
    const here = sign.here[q.app] ?? 0,
      now =
        q.tile != null
          ? tileNow(q)
          : q.id === 'bomb'
            ? bombNow(q)
            : q.id === 'fizz'
              ? fizzNow(q)
              : { at: q.at };
    if (!here || !now) continue;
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
      uHot: now.hot ?? 0.05,
    });
    gl.drawArrays(gl.TRIANGLES, 0, NET * NET * 6);
  }
}
