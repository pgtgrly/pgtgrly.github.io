/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's robot and dog, in the wall's own paint. They are painted afresh twelve times a second, bricks and all,
// go under the roller like everything else, and open their eyes in the fresh coat at the next stop.
import { now } from './now.js';
import { gl, clamp, smooth, hex } from '../spray/gl.js';
import { PAINTS } from '../spray/tins.js';
import { CAPS } from '../spray/can.js';
import { still, any } from './room.js';
import { hand } from './sheets.js';
import { bomb, mouse } from './alive.js';
import { spots } from './spots.js';
import { Painter, blend } from '../crew/can.js';
import { botch, COAT } from '../crew/botch.js';
import { fetch, TEAL } from '../crew/fetch.js';
import { ACTS } from '../crew/acts.js';

const CELL = 512,
  SPAN = 150, // units across a cell
  FEET = [75, 128], // where his feet are in it
  ROUND = ['#ff2f86', '#ffc814', '#1a49c8', '#e62a1c', TEAL]; // what the robot tries on the dog
const sheet = document.createElement('canvas');
sheet.width = CELL * 2;
sheet.height = CELL;
const x = sheet.getContext('2d');
const tex = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, tex);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, CELL * 2, CELL, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
for (const [k, v] of [
  [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
  [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
  [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
])
  gl.texParameteri(gl.TEXTURE_2D, k, v);

export const crew = {
  tex,
  at: null, // where they are now
  fit: 1, // how much of a cell is used
  past: 0, // how far the roller has come over them, 0 when it isn't on its way
  hung: 9, // seconds since the posters changed
  wet: 0, // the dog shakes for so long
  since: 9, // seconds since the bang
  coat: { bot: null, dog: null }, // what the visitor has sprayed them with
  hit: { who: '', for: 0 }, // who is being sprayed
};
let found = [],
  turn = -1;
export const settle = () => {
  found = [];
  turn = -1;
};
const place = (n) => (found[n] === undefined ? (found[n] = spots(n)) : found[n]);

// what is there to be seen of them: 0 nothing, up to 1
const coming = (q) => ({
  face: clamp((q - 0.52) / 0.05),
  lines: smooth(0.6, 0.76, q),
  full: smooth(0.74, 0.96, q),
});
const looking = ([px, py, u, way], up) =>
  mouse.seen
    ? [clamp((mouse.x - px) / 260, -1, 1) * way, clamp((mouse.y - (py - up * u)) / 220, -1, 1)]
    : [Math.sin(now.t * 0.6) * 0.5, Math.sin(now.t * 0.43) * 0.3];

export function step(dt) {
  crew.hung += dt;
  crew.since = bomb.on === 2 ? crew.since + dt : 9;
  if (mouse.shake > 0 || now.shook) crew.wet = 0.9;
  now.shook = false;
  crew.wet = Math.max(0, crew.wet - dt);
  crew.hit.for -= dt;
  if (mouse.down && !now.peeling && mouse.spray > 0.1 && now.Q >= 1) dye(mouse.x, mouse.y, 0.22);
}
// spray one of them and he has that colour from then on, and screws his eyes up while it lasts
export function dye(x, y, much) {
  if (!crew.at || hand.cap > 1) return;
  const near = CAPS[hand.cap][1] * hand.k * 0.6,
    on = (at, w, h) =>
      at && Math.abs(x - at[0]) < w * at[2] + near && y < at[1] + near && y > at[1] - h * at[2] - near;
  const who = on(crew.at.dog, 30, 60) ? 'dog' : on(crew.at.bot, 27, 105) ? 'bot' : '';
  if (!who) return;
  crew.coat[who] = blend(crew.coat[who] || (who === 'bot' ? COAT : TEAL), PAINTS[hand.colour][1], much);
  crew.hit = { who, for: 0.5 };
}

export function look() {
  const n = now.piece,
    q = now.Q,
    leaving = n > 0 && q < 0.5,
    who = leaving ? n - 1 : n,
    at = place(who);
  crew.at = at;
  crew.past = leaving ? q : 0;
  if (!at) return;
  // on twos, as a cartoon is
  const beat = Math.floor(now.t * 12),
    key = beat + (who + q * 400) * 1e6;
  if (key === turn) return;
  turn = key;
  const t = still ? 1.5 + who * 0.4 : beat / 12,
    show = leaving
      ? { face: 1, lines: 1, full: 1 }
      : who === 0 || q >= 1
        ? { face: 1, lines: 1, full: 1 }
        : coming(q);
  if (who === 0 && !leaving && q < 1) Object.assign(show, coming(0.52 + smooth(0.78, 1, q) * 0.48));
  if (who === 1 && bomb.on === 2) show.full = still ? 1 : smooth(1.4, 3, crew.since);
  const pose = ACTS[who]({
    t,
    lit: who === 1 && bomb.on === 1,
    hung: crew.hung,
    busy: who === 5 && (mouse.down || (hand.walls[5] || []).length > 0),
    look: looking(at.bot, 77),
    dogLook: at.dog ? looking(at.dog, 50) : [0, 0],
    wet: smooth(0, 0.25, crew.wet),
  });
  if (crew.hit.for > 0) {
    const one = crew.hit.who === 'bot' ? pose.botch : pose.fetch;
    one.eyes = 'tight';
    one.bob = (one.bob || 0) + Math.sin(t * 40) * 0.9;
  }
  crew.pose = pose;
  const u = Math.max(at.bot[2], at.dog?.[2] || 0),
    size = Math.round(clamp(SPAN * u * now.V, 96, CELL));
  crew.fit = size / CELL;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, CELL * 2, CELL);
  const one = (i, who, f, o) => {
    if (!who) return;
    x.save();
    x.beginPath();
    x.rect(i * CELL, 0, size, size);
    x.clip();
    x.translate(i * CELL + (FEET[0] / SPAN) * size, (FEET[1] / SPAN) * size);
    x.scale((size / SPAN) * who[3], size / SPAN);
    const P = new Painter(x, { ...show, way: who[3] });
    f(P, o);
    P.paint();
    x.restore();
  };
  one(0, at.bot, (P) => botch(P, pose.botch, { coat: crew.coat.bot || COAT, t }));
  const round = Math.floor(pose.coat || 0),
    dog =
      crew.coat.dog ||
      (pose.coat == null ? TEAL : blend(ROUND[(round + 4) % 5], ROUND[round % 5], pose.coat - round));
  one(1, at.dog, (P) =>
    fetch(P, pose.fetch, {
      coat: dog,
      brush: PAINTS[hand.colour][1] === '#121216' ? '#ff2f86' : PAINTS[hand.colour][1],
      t,
    }),
  );
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
}
// paint in the air in front of his can: where, how wide, what colour
export function mist() {
  const p = crew.pose,
    at = crew.at?.bot;
  if (!at || still || now.Q < 1 || !p?.botch.mist) return null;
  const [hx, hy] = p.botch.right,
    a = p.botch.hold.a;
  return {
    x: at[0] + (hx + Math.sin(a) * 17 + any() * 16) * at[2] * at[3],
    y: at[1] + (hy - Math.cos(a) * 13 + 4 + any() * 14) * at[2],
    r: 13 * at[2],
    rgb: hex(p.botch.hold.colour),
  };
}
