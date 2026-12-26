/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One moment of the sky: where on the page we are, what time and place that is between two stops, and how far the visitor has turned it.
import { clamp, mix, smooth } from './kit/shape.js';
import { mod } from './sky.js';
import { turned, unitv, local, looking, about, precess, sn, cs } from './turns.js';
import { band, canvas, pinned, query, still, pic, fovAt, tall } from './stage.js';
import { U3 } from './stars.js';
import { S } from './views.js';

const FAR = 9e7, // milliseconds between two stops from which on the sky makes a whole turn more
  STAYS = [0.42, 0.97], // the part of the way from one stop to the next in which the view moves
  IDLE = 6; // seconds until a turned sky goes back

export const live = {
  t: 0,
  u: -9, // where we are, in stops
  pin: pinned ? +query.get('u') : null,
  hand: 0, // degrees the visitor has turned the sky
  vel: 0,
  tilt: 0,
  tiltTo: 0,
  idle: 0,
  turn: null, // another moment, shown while a post is pointed at
  turnK: 0,
  trail: 0,
  dim: 0, // seconds since the daylight began to be turned off
  last: {},
  pt: { x: 0, y: 0, on: 0, at: 0, down: null },
};

const place = () => {
  if (band) return 0;
  if (pinned) return live.pin;
  const y = scrollY + 1,
    tops = pic.tops;
  let i = 0;
  while (i < tops.length - 1 && y >= tops[i + 1]) i++;
  const a = tops[i],
    b = i < tops.length - 1 ? tops[i + 1] : a + 1,
    k = clamp((y - a) / (b - a));
  return i + (still ? Math.round(k) : k);
};
// scrolling, the hand on the sky, and how it comes back
function move(dt) {
  live.t += dt;
  live.idle += dt;
  const to = place();
  live.u = live.u < -1 || still || pinned ? to : live.u + (to - live.u) * Math.min(1, dt * 7);
  const going = Math.abs(to - live.u) > 0.01;
  if (!live.pt.down) {
    live.hand += live.vel * dt;
    live.vel *= Math.exp(-dt * 2.2);
    if ((live.idle > IDLE && Math.abs(live.vel) < 0.5) || going)
      live.hand *= Math.exp(-dt * (going ? 3 : 0.9));
    if (Math.abs(live.hand) < 0.15) live.hand = 0;
    live.tiltTo *= live.idle > IDLE ? Math.exp(-dt * 0.8) : 1;
  }
  live.tilt += (live.tiltTo - live.tilt) * Math.min(1, dt * 8);
  live.turnK = clamp(live.turnK + (live.turn?.on ? dt : -dt) * 1.5);
  if (live.turn && !live.turn.on && !live.turnK) live.turn = null;
}
// the moment itself: between stop i and the next, f of the way, of which the view has made k
function now() {
  const { u, turn, turnK, hand, tilt } = live,
    i = clamp(Math.floor(u), 0, S.length - 1),
    a = S[i],
    b = S[Math.min(S.length - 1, i + 1)],
    f = clamp(u - i),
    k = smooth(...STAYS, f),
    far = Math.abs(b.ms - a.ms) > FAR || a.place !== b.place,
    lst1 = a.lst + mod(b.lst - a.lst, 360) + (far ? 360 : 0),
    seen = turn && turnK > 0.5 ? turn : k < 0.5 ? a : b,
    m = {
      i,
      f,
      k,
      a,
      b,
      near: k < 0.5 ? a : b,
      src: seen,
      lat: mix(a.lat, b.lat, k),
      lst: mix(a.lst, lst1, far ? mix(k, k * k * (3 - 2 * k), 0.6) : k),
      az: a.az + (mod(b.az - a.az + 180, 360) - 180) * k,
      alt: mix(a.alt, b.alt, k),
      fov: mix(a.fov, b.fov, k),
      lines: mix(a.lines, b.lines, k),
      trail: mix(a.trail, b.trail, k),
      year: a.year ? a.year * smooth(0.06, 0.5, f) * (1 - smooth(0.62, 0.98, f)) : 0,
      land: [a.land, b.land],
      swap: a.land === b.land ? 0 : smooth(0.35, 0.65, k),
      fade: turn ? Math.abs(turnK - 0.5) * 2 : far ? clamp(Math.abs(k - 0.5) * 2.6 - 0.1) : 1,
    };
  if (turn) m.lst += (mod(turn.lst - m.lst + 180, 360) - 180) * smooth(0, 1, turnK);
  m.hand = about([0, cs(m.lat), sn(m.lat)], -hand);
  m.lst += hand;
  const other = turn && turnK > 0.5 ? turn.sun : null;
  let sun = unitv((other ?? a.sun).map((v, j) => mix(v, other ? v : b.sun[j], k)));
  if (far && !(a.sun[2] > 0 || b.sun[2] > 0)) sun = [sun[0], sun[1], Math.min(sun[2], -0.32)];
  m.sun = turned(m.hand, unitv(sun));
  m.moon = turned(m.hand, seen.moon.v);
  m.lit = seen.moon.lit;
  m.cam = looking(m.az, clamp(m.alt + tilt, 4, 86));
  m.P = precess(m.year);
  return m;
}
// how far the daylight is turned off. Where the Sun is up, that happens a moment after one has arrived
function veil(m, dt) {
  const day = m.sun[2] > -0.2 && !m.src.dawn && (Math.abs(m.k - 0.5) > 0.44 || live.turn);
  live.dim = day ? live.dim + dt : Math.max(0, Math.min(live.dim, 6) - dt * 5);
  if (m.src.dawn || query.has('day')) return 0;
  return pinned || still || band ? Number(live.dim > 0) : smooth(1.4, 5.4, live.dim);
}
let before = null;
// how much the sky moved since the last picture becomes the length of the trails
function trails(m) {
  const moved = before == null ? 0 : m.lst - before;
  before = m.lst;
  live.trail += (clamp((Math.abs(moved) > 90 ? 0 : moved) * 2.4, -26, 26) - live.trail) * 0.45;
  if (pinned || still) live.trail = 0;
  const long = m.trail > 1 ? Math.max(Math.abs(live.trail), m.trail) : live.trail;
  return Math.abs(long) < 0.12 ? 0 : long;
}
export function advance(dt) {
  move(dt);
  const m = (live.last = now());
  m.veil = veil(m, dt);
  m.long = trails(m);
  return m;
}

// where the words are: the sky goes quiet round them
export const calm = (m) => {
  if (band) return tall() ? [0, 0.05, 0.85, 0.34] : [0, 0.05, 0.42, 0.3];
  return pic.boxes[m.f < 0.5 ? m.i : Math.min(S.length - 1, m.i + 1)] || [0, -3, 0.1, 0.1];
};
// where a direction is in the window, or null behind us
export const project = (m, v) => {
  const c = turned(m.cam, v),
    K = fovAt(m.fov),
    z = 2 / Math.max(0.05, 1 + c[2]);
  if (c[2] < -0.6) return null;
  return [
    (((c[0] * z) / K / pic.asp) * 0.5 + 0.5) * canvas.clientWidth,
    (0.5 - ((c[1] * z) / K) * 0.5) * canvas.clientHeight,
  ];
};
export const starAt = (m, i) => turned(local(m.lst, m.lat), turned(m.P, U3[i]));
