/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where there is to stand, and where every thing hangs for each of those places. hang.js holds the answers that were worked out beforehand; the studio's pictures are rearranged here to suit the app that is being shown.
import { dots } from './marks.js';
import hung from './hang.js';
import { stock } from './things.js';
import { clamp, mix } from './kit/shape.js';
import { BOMB, EYES, FRAME, GUEST, HALL, PENGUIN, TILES, put3 } from './picture.js';
import { guest, tiles } from './speller.js';
import { between, turned } from './turns.js';

export const ITEMS = stock(),
  N = ITEMS.length;
export const STUDIO = 2,
  AFTER = 6, // the studio's stop once the bomb has gone off
  OTHER = 7; // and while another of its apps is being shown
const ROOF = 13.4,
  FLOOR = 0.42; // no lower than this
const DIP = [0.7, 1.9, 1.1, 0.7, 0.5]; // how far you lean in towards the cloud on the way from one place to the next

/* ---------- where you stand ---------- */
/* the eye on its way from place i to place j, side: how far you have walked round. Things are seen at x = cx + right / far * F */
export function pose(layout, i, j, t, o = {}, side = 0) {
  const a = EYES[layout][i],
    b = EYES[layout][j],
    m = i === j ? 0 : Math.sin(t * Math.PI),
    [fw, fh] = FRAME[layout];
  o.phi = between(a.phi, b.phi, t) + side;
  o.R = between(a.R, b.R, t) - m * (DIP[i] || 0);
  o.F = between(a.F, b.F, t) * (1 - (layout === 'wide' ? 0.1 : 0.2) * m);
  o.cx = mix(between(a.cx, b.cx, t), fw / 2, m);
  o.cy = mix(between(a.cy, b.cy, t), fh * (layout === 'wide' ? 0.585 : 0.76), m);
  o.fw = fw;
  o.fh = fh;
  put3(o, o);
  o.x = clamp(o.x, HALL.x0 + 0.7, HALL.x1 - 0.7);
  return o;
}
/* where something is seen from there: across, down, and how far off */
export function seen(e, x, y, z) {
  const S = Math.sin(e.yaw),
    C = Math.cos(e.yaw),
    dx = x - e.x,
    dz = z - e.z,
    d = dx * S - dz * C;
  return [e.cx + ((dx * C + dz * S) / d) * e.F, e.cy - ((y - e.y) / d) * e.F, d];
}
/* and the other way round: the point in the hall that is seen there, d metres off */
export function point(e, X, Y, d) {
  const S = Math.sin(e.yaw),
    C = Math.cos(e.yaw),
    r = ((X - e.cx) / e.F) * d;
  return [e.x + S * d + C * r, e.y + ((e.cy - Y) / e.F) * d, e.z - C * d + S * r];
}

/* ---------- where things hang ---------- */
function unpack() {
  const raw = Uint8Array.from(atob(hung), (c) => c.charCodeAt(0)),
    all = { wide: [], tall: [] };
  let o = 0;
  const next = (a, b) => {
    const v = raw[o] | (raw[o + 1] << 8);
    o += 2;
    return a + ((b - a) * v) / 65535;
  };
  for (const layout of ['wide', 'tall'])
    for (let s = 0; s < 7; s++) {
      const P = new Float32Array(N * 3),
        Q = new Float32Array(N * 4),
        K = new Float32Array(N).fill(1);
      for (let i = 0; i < N; i++) {
        if (layout === 'tall' && i % 4 === 3) continue;
        P[i * 3] = next(HALL.x0, HALL.x1);
        P[i * 3 + 1] = next(0, HALL.y);
        P[i * 3 + 2] = next(HALL.z0, HALL.z1);
        let l = 0;
        for (let k = 0; k < 4; k++) {
          const v = raw[o++] / 127.5 - 1;
          Q[i * 4 + k] = v;
          l += v * v;
        }
        l = 1 / Math.sqrt(l);
        for (let k = 0; k < 4; k++) Q[i * 4 + k] *= l;
      }
      all[layout].push({ P, Q, K });
    }
  return all;
}
/* homes.wide[place]: P where each thing hangs, Q which way round, K how big it is made */
export const homes = unpack();

const inside = (X, Y, [x, y, w, h], more = 0) =>
  X > x - more && Y > y - more && X < x + w + more && Y < y + h + more;
/* nearer to the eye, and smaller to match: from there it looks the same, but it may be higher off the floor or out of sight */
function closer(home, i, e, f) {
  const { P, K } = home;
  P[i * 3] = e.x + (P[i * 3] - e.x) * f;
  P[i * 3 + 1] = e.y + (P[i * 3 + 1] - e.y) * f;
  P[i * 3 + 2] = e.z + (P[i * 3 + 2] - e.z) * f;
  K[i] *= f;
}
/* up under the roof, and near enough to be above the top of the picture */
function putAway({ P }, i, e, d) {
  const f = Math.min(1, ((ROOF - e.y) * e.F) / (e.cy + 90) / d);
  P[i * 3] = e.x + (P[i * 3] - e.x) * f;
  P[i * 3 + 1] = ROOF;
  P[i * 3 + 2] = e.z + (P[i * 3 + 2] - e.z) * f;
}
const offTheFloor = (home, i, e) => {
  const y = home.P[i * 3 + 1];
  if (y < FLOOR) closer(home, i, e, (e.y - FLOOR) / (e.y - y));
};
/* all that is seen in part of a picture goes somewhere else in it. `to` says where and how big; without it, out of the picture */
function rehang(layout, place, rect, to) {
  const home = homes[layout][place],
    { P, K } = home,
    e = pose(layout, STUDIO, STUDIO, 0),
    S = Math.sin(e.yaw),
    C = Math.cos(e.yaw);
  for (let i = 0; i < N; i++) {
    const [X, Y, d] = seen(e, P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
    if (!inside(X, Y, rect, 9)) continue;
    if (!to) {
      putAway(home, i, e, d);
      continue;
    }
    const [x, y, k = 1] = to(X, Y),
      right = ((x - X) * d) / e.F;
    P[i * 3] += C * right;
    P[i * 3 + 1] -= ((y - Y) * d) / e.F;
    P[i * 3 + 2] += S * right;
    K[i] = k;
    offTheFloor(home, i, e);
  }
}
const about = (x, y, s) => [x - s * 0.5, y - s * 0.55, s, s * 1.1];
const moved =
  ([x, y], [X, Y, k]) =>
  (a, b) => [X + (a - x) * k, Y + (b - y) * k, k];

for (const layout of ['wide', 'tall']) {
  const all = homes[layout],
    { at, to } = BOMB[layout],
    him = about(...PENGUIN[layout]),
    [strip, after, card] = TILES[layout];
  if (to) for (const place of [STUDIO, AFTER]) rehang(layout, place, about(...at), moved(at, to));
  all[OTHER] = { P: all[STUDIO].P.slice(), Q: all[STUDIO].Q.slice(), K: all[STUDIO].K.slice() };
  // another app: its picture needs a square, so half of the letters' board goes on top of the other half
  rehang(layout, OTHER, him);
  if (card[3] > strip[3])
    rehang(layout, OTHER, strip, (X, Y) =>
      X < strip[0] + strip[2] / 2
        ? [X + card[0] - strip[0], Y + card[1] - strip[1]]
        : [X + card[0] - strip[0] - strip[2] / 2, Y + card[1] - strip[1] + card[3] / 2],
    );
  for (const [place, rect] of [
    [STUDIO, strip],
    [AFTER, after],
  ]) {
    // no game to show, or one with nothing to spell: what would have been its penguin or its boards waits under the roof
    const spot = guest === 'fizz' && GUEST[layout][place];
    rehang(layout, place, him, spot && moved(PENGUIN[layout], spot));
    if (!tiles.length) rehang(layout, place, rect);
  }
}

/* the square for another app was made of two halves of a strip: whatever sticks out of it now is pushed in. half: how big each thing is */
export function tuckIn(half) {
  const home = homes.wide[OTHER],
    { P, Q, K } = home,
    card = TILES.wide[2],
    [x, y, w, h] = card,
    e = pose('wide', STUDIO, STUDIO, 0),
    right = [Math.cos(e.yaw), 0, Math.sin(e.yaw)],
    SPARE = 8;
  for (let i = 0; i < N; i++) {
    const [X, Y, d] = seen(e, P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
    if (!inside(X, Y, card)) continue;
    const q = Q.subarray(i * 4, i * 4 + 4),
      reach = (way) =>
        [0, 1, 2].reduce((sum, k) => {
          const v = turned(
            q,
            [0, 1, 2].map((j) => (j === k ? half[i * 3 + k] : 0)),
          );
          return sum + Math.abs(v[0] * way[0] + v[1] * way[1] + v[2] * way[2]);
        }, 0) *
        K[i] *
        (e.F / d),
      a = reach(right),
      b = reach([0, 1, 0]),
      k = Math.min(1, (w / 2 + SPARE) / a, (h / 2 + SPARE) / b),
      to = (v, from, size, r) => clamp(v, from + r * k - SPARE, from + size - r * k + SPARE),
      go = ((to(X, x, w, a) - X) * d) / e.F;
    K[i] *= k;
    P[i * 3] += right[0] * go;
    P[i * 3 + 1] -= ((to(Y, y, h, b) - Y) * d) / e.F;
    P[i * 3 + 2] += right[2] * go;
    offTheFloor(home, i, e);
  }
}
// Take the objects that made the fuse and disc and rehang just those.
// Keep the old depth of each piece. Step off the viewing mark and the
// emblem will break apart into ladders, fish and spoons like the words.
const rigging = {};
export function sign(layout) {
  const { at, to } = BOMB[layout],
    [x, y] = to || at;
  return [layout === 'wide' ? x - 24 : x, y, at[2] * (to?.[2] ?? 1) * 0.985];
}
export function fly(layout, app) {
  let rig = rigging[layout];
  if (!rig) {
    const { at, to } = BOMB[layout],
      [cx, cy] = to || at,
      side = at[2] * (to?.[2] ?? 1);
    const e = pose(layout, STUDIO, STUDIO, 0),
      home = homes[layout][OTHER],
      { P, K } = home;
    const pieces = [],
      mask = new Uint8Array(N),
      area = about(cx, cy, side);
    for (let i = 0; i < N; i++) {
      if (layout === 'tall' && i % 4 === 3) continue;
      const [X, Y, d] = seen(e, P[3 * i], P[3 * i + 1], P[3 * i + 2]);
      if (!inside(X, Y, area, 4) || d <= 0) continue;
      pieces.push({ i, Y, d, k: K[i] });
      mask[i] = 1;
    }
    pieces.sort((a, b) => a.Y - b.Y);
    rig = rigging[layout] = { pieces, mask, e, home };
  }
  if (!app || rig.app === app) return rig.mask;
  rig.app = app;
  const { e, home, pieces } = rig,
    [cx, cy, side] = sign(layout);
  const points = dots(app, pieces.length)
    .slice()
    .sort((a, b) => b[1] - a[1]);
  if (points.length)
    pieces.forEach(({ i, d, k }, n) => {
      const [x, y] = points[n % points.length];
      home.P.set(point(e, cx + x * side, cy - y * side, d), i * 3);
      home.K[i] = k * 0.88;
      offTheFloor(home, i, e);
    });
  return rig.mask;
}
