/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way from one place to the next: one camera that only ever moves in, out or along, and never cuts.
//   0  out of the Sun          1  down to the Earth, into a leaf, into a cell
//   2  out of the leaf, under the ground, and in at a window       3  out of the window, and out of everything
import { TAU, between, clamp, dice, disc, ease, line, mix, oval, ring, step, thin } from './draw.js';
import { walkOut, star } from './star.js';
import { SPOT, earth, night, pinwheel } from './space.js';
import { LEAFLET, PANE, PANE_W, POTATO, land } from './land.js';
import { HEAD, HEAD_R } from './room.js';
import { LENS, opening, skinOf } from './cells.js';
import { light, trail } from './light.js';
import { puffs, rocket } from './rocket.js';
import { fetch } from './fetch.js';
import { NEAREST } from './edge.js';
import { dive, grass } from './dive.js';
import { EDGE, HOT, PAGE } from './colours.js';
import { CLOUD, NIGHTLY, cloud, halo, linear, orb, radial, spot } from './finish.js';
import { LIT, blended } from './moods.js';

export const WALK = walkOut();
const LIGHTS = ['lamp', 'hearth', 'flash'];
export const grow = (a, b, k) => a * (b / a) ** clamp(k); // the same share bigger with every step
export const part = (a, b, k) => clamp((k - a) / (b - a));
export const reach = (s) => Math.hypot(s.W, s.H) / 2;

// how fast it gets bigger or smaller is how much everything is drawn out from x, y
let was = [0, 1];
function fall(s, x, y, z) {
  const dt = s.time - was[0],
    fast = dt > 0 && dt < 0.2 ? Math.abs(Math.log(z / was[1])) / dt : 0;
  s.rush = [x / s.W, 1 - y / s.H, clamp((fast - 0.8) * 0.045, 0, 0.11)];
  was = [s.time, z];
}
// draws something see-through on top of what is there
function over(c, s, alpha, paint) {
  if (alpha <= 0.004) return;
  const sheets = new Set([c, s.near, s.fire]);
  for (const q of sheets) {
    q.save();
    q.globalAlpha = clamp(alpha);
  }
  paint();
  for (const q of sheets) q.restore();
}
// draws a whole place in a hole: `hole` makes the path, and the place is `q` times as big, with its middle at x, y. Its
// lights come along
function inset(c, s, hole, [x, y, q], paint) {
  const sheets = new Set([c, s.near, s.fire]);
  for (const k of sheets) {
    k.save();
    hole(k);
    k.clip();
    if (k === s.near && k !== c) {
      // nothing solid is left in front of the hole
      k.globalCompositeOperation = 'destination-out';
      k.fillRect(0, 0, s.W, s.H);
      k.globalCompositeOperation = 'source-over';
    }
    k.translate(x, y);
    k.scale(q, q);
    k.translate(-s.W / 2, -s.H / 2);
  }
  const outside = LIGHTS.map((what) => s[what]);
  for (const what of LIGHTS) s[what] = null;
  paint();
  for (const k of sheets) k.restore();
  for (const [i, what] of LIGHTS.entries()) {
    if (!s[what]) {
      s[what] = outside[i];
      continue;
    }
    const [a, b, power, bare = 0] = s[what];
    s[what] = [x + (a - s.W / 2) * q, y + (b - s.H / 2) * q, power * step(0.12, 0.8, q), bare * q];
  }
}
// a view between two views, so that the place it goes to stays where it is while it grows
export function fly([ax, ay, az], [bx, by, bz], k) {
  const z = grow(az, bz, k),
    w = Math.abs(az - bz) < 1e-6 ? k : (1 / z - 1 / az) / (1 / bz - 1 / az);
  return [mix(ax, bx, w), mix(ay, by, w), z];
}

// the light itself, on its way: it is in front of everything, and it lights everything
function ball(s, x, y, r, power) {
  light(s.near, x, y, r, s.time);
  disc(s.fire, x, y, r * 1.3, '#ffd27a');
  s.lamp = [x, y, power, r * 2.6];
}

/* ---- 0: a hundred thousand years, then nothing in the way ---- */
function outOfTheSun(c, s, k, { sun, space }) {
  const BIG = 2.7 * Math.max(s.W, s.H), // the Sun's size while its middle fills the window
    seen = Math.min(s.H, s.W) * (s.phone ? 0.43 : 0.37),
    high = s.H * (s.phone ? 0.42 : 0.47),
    out = part(0, 0.5, k),
    off = ease(part(0.58, 0.84, k)), // it is out of the way before there is anything to read
    r = off ? mix(seen, space.sun[2], off) : grow(BIG, seen, ease(out) * 0.6 + out * 0.4),
    x = off ? mix(s.W / 2, space.sun[0], off) : mix(sun.x, s.W / 2, ease(out)),
    y = off ? mix(high, space.sun[1], off) : mix(sun.y, high, ease(out)),
    z = r / BIG;
  if (k > 0.57) {
    // the Sun rolls aside, and brings the way out round to where the light sets off
    const [ox, oy] = WALK.at(-1),
      [bx, by] = space.leave(),
      turn = off * (Math.atan2(by - space.sun[1], bx - space.sun[0]) - Math.atan2(oy, ox));
    space.wait(x, y, r, Math.atan2(oy, ox) + turn, off);
    space.draw(c, s, { sun: [x, y, r], earth: off });
    over(c, s, 1 - step(0.7, 1, off), () => walked(c, s, x, y, r, 1, turn));
    return;
  }
  night(c, s, 0);
  star(c, x, y, r, s.time, 1);
  disc(s.fire, x, y, r * 0.97, thin('#a85a28', step(1.2, 0.5, z * 4)));
  // the place we were in is the core of it
  const heat = part(0.14, 0.33, k);
  if (heat < 1) {
    for (const q of new Set([c, s.near, s.fire])) {
      q.save();
      q.beginPath();
      q.arc(x, y, r * 0.3, 0, TAU);
      q.clip();
    }
    c.fillStyle = PAGE;
    c.fillRect(0, 0, s.W, s.H);
    sun.inside(c, s, [x, y, z]);
    for (const q of new Set([c, s.near, s.fire])) q.restore();
    // and from here all of it is one white heat
    const white = r * 0.31 * ease(heat);
    if (white > 0.5)
      disc(
        s.near,
        x,
        y,
        white,
        radial(
          s.near,
          x,
          y,
          0,
          white,
          [0, '#ffffff'],
          [0.3, '#fff6cf'],
          [0.62, '#ffd95e'],
          [0.9, '#ff9f3a'],
          [1, '#ff7a3c'],
        ),
      );
    disc(s.fire, x, y, r * 0.31 * ease(heat), '#ffc06a');
  }
  s.mood = blended(LIT.sun, LIT.space, part(0.1, 0.4, k));
  s.hearth = [x, y, mix(0.9, 1.25, part(0, 0.4, k)), r * 1.02 * part(0.1, 0.35, k)];
  s.lamp = null;
  fall(s, x, y, z);
  over(c, s, step(0.27, 0.33, k), () => walked(c, s, x, y, r, part(0.3, 0.6, k)));
}
function walked(c, s, x, y, r, k, turn = 0) {
  const n = Math.max(2, Math.floor(ease(k) * 0.35 * WALK.length + k * 0.65 * WALK.length)),
    [u, v] = [Math.cos(turn) * r, Math.sin(turn) * r],
    at = ([a, b]) => [x + a * u - b * v, y + a * v + b * u],
    way = WALK.slice(0, n).map(at);
  line(c, way, r * 0.017, thin(HOT[7], 0.55));
  line(c, way, r * 0.0085, '#fffdf0');
  line(s.fire, way, r * 0.012, '#ffb05a');
  if (k < 1) light(c, ...way.at(-1), clamp(r * 0.034, 9, 22), s.time);
}

/* ---- the Earth as something to fall into or out of ---- */
export function globeAt(s, from, k) {
  const r = grow(from[2], reach(s) * 6, k),
    w = ease(clamp(k * 1.5)),
    x = mix(from[0], s.W / 2, w) - SPOT[0] * r * ease(part(0.15, 0.75, k)),
    y = mix(from[1], s.H / 2, w) - SPOT[1] * r * ease(part(0.15, 0.75, k));
  return [x, y, r];
}
function clouds(c, s, k, tones = CLOUD) {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < 22; i++) {
    const a = dice(i * 3) * TAU,
      f = (k * 1.5 + dice(i * 5) * 0.5) % 1.5,
      far = f * f * reach(s) * 1.5 + 30,
      w = far * between(i, 0.5, 0.9);
    cloud(c, s.W / 2 + Math.cos(a) * far, s.H / 2 + Math.sin(a) * far, w, i, {
      tones,
      above: true,
      alpha: 0.96 * clamp(2.6 * Math.sin(k * Math.PI)),
    });
  }
}

/* ---- the works, seen through the lens they are in. `r` is the lens on the screen ---- */
function throughLens(c, s, z, leaf) {
  skinOf(c, s, z, s.time);
  s.mood = LIT.cells;
  s.hearth = null;
  const r = LENS * z;
  if (r < 14) return;
  const q = Math.min(1, Math.max((r * 2.86) / s.W, (r * 2.12) / s.H)); // it fills the opening, and never more than the window
  inset(
    c,
    s,
    (k) => opening(k, s.W / 2, s.H / 2, r),
    [s.W / 2, s.H / 2, q],
    () => leaf.draw(c, s),
  );
  s.mood = blended(LIT.cells, s.mood, step(0.3, 1, q));
}

/* ---- 1: down ---- */
export const wide = (s) => [-40, 10, 0.86 * Math.max(s.H / 900, 0.62)];
export const low = (s) => [-130, -120, 1.9 * Math.max(s.H / 900, 0.62)]; // the garden, by somebody lying in the grass
export const NEAR = 26; // the garden's largest: the leaf fills the window
export const [AIR, GRASS, SKIN] = [0.17, 0.6, 0.77]; // where the air, the garden and the leaf begin
function intoTheLeaf(c, s, k, { space, leaf }) {
  const lens = (reach(s) * 1.03) / LENS;
  if (k < AIR + 0.06) {
    const f = part(0, AIR + 0.06, k),
      home = globeAt(s, space.home, ease(f) * 0.7 + f * 0.3);
    space.draw(c, s, { gone: ease(clamp(f * 2)), home });
    if (f > 0.35) {
      s.mood = blended(LIT.space, LIT.plain, part(0.35, 0.8, f));
      s.hearth = null;
    }
    fall(s, s.W / 2, s.H / 2, home[2]);
  }
  if (k > AIR && k < GRASS + 0.03)
    over(c, s, part(AIR, AIR + 0.05, k), () => {
      const f = part(AIR, GRASS + 0.02, k),
        { sun, open, across } = dive(c, s, f);
      s.mood = blended(LIT.plain, LIT.day, open);
      s.hearth = [...sun, open, s.H * 0.09];
      fall(s, s.W / 2, s.H / 2, 1 / across);
    });
  clouds(c, s, part(AIR - 0.05, AIR + 0.11, k));
  if (k >= GRASS + 0.03 && k < SKIN + 0.05) {
    const view = fly(low(s), [...LEAFLET, NEAR], ease(part(GRASS + 0.04, SKIN + 0.05, k)));
    land(c, s, view, 0, s.time);
    fall(s, s.W / 2, s.H / 2, view[2]);
  }
  if (k > SKIN)
    over(c, s, part(SKIN, SKIN + 0.05, k), () => {
      const z = grow(0.9, lens, part(SKIN, 1, k));
      throughLens(c, s, z, leaf);
      fall(s, s.W / 2, s.H / 2, z);
    });
  grass(s.near, s, part(GRASS - 0.02, GRASS + 0.08, k));
  grass(s.fire, s, part(GRASS - 0.02, GRASS + 0.08, k), true); // it is in front of the Sun
  if (k > 0.05 && k < 0.95) chase(c, s, 1 - step(0.85, 0.95, k), k < GRASS + 0.03);
}

/* ---- 2: out again, down to where it is kept, and in at the window ---- */
export const INSIDE = [PANE[0] + HEAD[0] * PANE_W, PANE[1] + HEAD[1] * PANE_W];
export const BOWL = [PANE[0] + 0.24 * PANE_W, PANE[1] + 0.17 * PANE_W];
export const atHome = (s) => [s.phone ? 350 : 170, -110, 1.05 * Math.max(s.H / 900, 0.7)]; // the house, from outside
export const headZoom = (s) => (reach(s) * 1.03) / (HEAD_R * 0.74 * PANE_W);
function throughHead(c, s, view, mind, n = 1) {
  land(c, s, view, n, s.time);
  const r = HEAD_R * 0.74 * PANE_W * view[2];
  if (r < 14) return;
  const x = s.W / 2 + (INSIDE[0] - view[0]) * view[2],
    y = s.H / 2 + (INSIDE[1] - view[1]) * view[2],
    q = Math.min(1, (r * 2.04) / Math.min(s.W, s.H)), // it fills the head, and never more than the window
    home = step(0.6, 1, q),
    mood = s.mood;
  over(c, s, (r - 14) / 30, () =>
    inset(
      c,
      s,
      (h) => {
        h.beginPath();
        h.arc(x, y, r, 0, TAU);
      },
      [mix(x, s.W / 2, home), mix(y, s.H / 2, home), q],
      () => mind.draw(c, s),
    ),
  );
  s.mood = blended(mood, s.mood, step(0.2, 0.9, q));
  ring(s.near, x, y, r, 3, thin('#ffd9f3', 0.8 * (1 - q * q)));
}
function toTheWindow(c, s, k, { leaf, mind }) {
  const lens = (reach(s) * 1.03) / LENS,
    low = [...POTATO, (s.phone ? 1.7 : 2.5) * Math.max(s.H / 900, 0.8)],
    home = atHome(s);
  if (k < 0.24) {
    if (k > 0.19) land(c, s, [...LEAFLET, NEAR], 0, s.time);
    over(c, s, 1 - part(0.19, 0.24, k), () => throughLens(c, s, grow(lens, 0.9, part(0, 0.24, k)), leaf));
    return;
  }
  const n = step(0.6, 0.75, k);
  if (k < 0.76) {
    const view =
      k < 0.4
        ? fly([...LEAFLET, NEAR], wide(s), ease(part(0.22, 0.4, k)))
        : k < 0.62
          ? fly(wide(s), low, 0.86 * ease(part(0.4, 0.51, k)) + 0.14 * part(0.4, 0.62, k)) // it never quite stands still
          : fly(low, home, ease(part(0.62, 0.76, k)));
    land(c, s, view, n, s.time, step(0.42, 0.5, k) * (1 - step(0.63, 0.66, k)));
    const put = (x, y) => [s.W / 2 + (x - view[0]) * view[2], s.H / 2 + (y - view[1]) * view[2]];
    if (k < 0.46) {
      // from the leaf it goes down the stem
      const f = ease(part(0.26, 0.45, k)),
        at =
          f < 0.4
            ? [mix(LEAFLET[0], -150, f / 0.4), mix(LEAFLET[1], -60, f / 0.4)]
            : [-150, mix(-60, POTATO[1], (f - 0.4) / 0.6)];
      ball(s, ...put(...at), clamp(5 * view[2], 9, 17), 0.9 * (1 - part(0.43, 0.46, k)));
    }
    if (k > 0.64) {
      const f = ease(part(0.64, 0.75, k)),
        at = [mix(POTATO[0], BOWL[0], f), mix(POTATO[1], BOWL[1], f) - Math.sin(f * Math.PI) * 190];
      ball(s, ...put(...at), clamp(9 * view[2] * (1 - f * 0.6), 5, 17), 1);
      const g = ease(part(0.625, 0.735, k)),
        d = [mix(POTATO[0], BOWL[0], g), mix(POTATO[1], BOWL[1], g) - Math.sin(g * Math.PI) * 160];
      if (g < 0.93)
        fetch(s.near, {
          x: put(...d)[0] - 46 * s.e,
          y: put(...d)[1] + 40 * s.e,
          size: 96 * s.e,
          pose: 'leap',
          time: s.time,
          glad: true,
          turn: mix(-0.5, 0.5, g),
        });
    } else if (k > 0.5) digger(s.near, s, put(POTATO[0] + 92, 6), view[2]);
    return;
  }
  throughHead(c, s, fly(home, [...INSIDE, headZoom(s)], part(0.76, 1, k) ** 1.1), mind);
}
// Fetch has worked out where it went
function digger(c, s, [x, y], z) {
  const t = s.time;
  oval(c, x, y + 4 * z, 38 * z, 17 * z, '#8a4a3f');
  oval(c, x, y + 5 * z, 32 * z, 13 * z, '#3a1640');
  for (let i = 0; i < 9; i++) {
    const k = (t * 1.6 + i / 9) % 1;
    disc(
      c,
      x + (14 + k * 74) * z,
      y - (Math.sin(k * 2.6) * 48 - 6) * z,
      between(i, 2.4, 5.4) * z,
      ['#9a5a3f', '#7f4539'][i % 2],
    );
  }
  c.save();
  c.beginPath();
  c.rect(x - 200 * z, y - 260 * z, 400 * z, 268 * z);
  c.clip();
  fetch(c, {
    x: x - 4 * z,
    y: y + 26 * z,
    size: 92 * z,
    pose: 'run',
    time: t,
    glad: true,
    flip: true,
    turn: -0.95,
  });
  c.restore();
}

/* ---- 3: and out ---- */
function outOfEverything(c, s, k, { mind, edge }) {
  const home = atHome(s);
  if (k < 0.3) return throughHead(c, s, fly([...INSIDE, headZoom(s)], home, part(0, 0.28, k)), mind);
  if (k < 0.5) {
    // up through the clouds, and the Earth is a ball again
    const f = part(0.33, 0.52, k),
      ball = globeAt(s, [s.W * 0.5, s.H * 0.5, s.H * 0.012], 1 - (ease(f) * 0.5 + f * 0.5));
    night(c, s, 0);
    earthAtNight(c, s, ball);
    fall(s, s.W / 2, s.H / 2, ball[2]);
    over(c, s, 1 - part(0.34, 0.39, k), () =>
      land(c, s, fly(home, [170, -300, home[2] * 0.62], ease(part(0.28, 0.4, k))), 1, s.time),
    );
    s.mood = blended(s.mood, LIT.night, part(0.34, 0.39, k));
    if (s.hearth) s.hearth[2] *= 1 - part(0.32, 0.38, k);
    clouds(s.near, s, 1 - part(0.29, 0.42, k), NIGHTLY);
  } else if (k < 0.74) {
    // one dark turns into the other
    night(c, s, 0);
    c.save();
    c.globalAlpha = part(0.58, 0.71, k);
    if (c.globalAlpha > 0) night(c, s, 0, EDGE);
    c.restore();
  }
  if (k > 0.44 && k < 0.74) {
    // the Sun's own family, then its street, then its town
    const f = part(0.44, 0.7, k),
      z = grow(1.4, 0.02, f / 0.72),
      { q, x, y, r, tones } = edge.ours(s, NEAREST); // the same one that the next place begins with
    s.mood = blended(LIT.night, LIT.edge, f);
    over(c, s, step(0.36, 0.6, f), () => {
      const size = grow(reach(s) * 5, r, part(0.3, 1, part(0.44, 0.74, k)));
      pinwheel(c, x, y, size, q.i, s.time, tones);
      spot(s.fire, x, y, size * 0.26, '#b0a0c0');
      fall(s, x, y, size);
    });
    over(c, s, part(0, 0.12, f) * (1 - step(0.5, 0.72, f)), () => family(c, s, z));
    if (f < 0.4) fall(s, s.W / 2, s.H / 2, z);
  }
  if (k >= 0.74) {
    const f = part(0.74, 1, k),
      zoom = grow(NEAREST, 1, ease(f) * 0.6 + f * 0.4);
    edge.draw(c, s, {
      zoom,
      rise: s.phone ? edge.below / (s.H * 0.9) : 1 - ease(part(0.35, 0.95, f)),
      threads: part(0, 0.3, f),
    });
    if (f < 0.95) fall(s, s.W / 2, s.H / 2, zoom);
  }
  if (k > 0.33 && k < 0.93) chase(c, s, 1 - step(0.85, 0.93, k), true, -1);
}
// the dark gets darker on the way
function earthAtNight(c, s, [x, y, r]) {
  earth(c, x, y, r, s.time);
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.clip();
  c.fillStyle = 'rgba(16,14,70,.66)';
  c.fillRect(x - r, y - r, r * 2, r * 2);
  // everybody who is still up
  for (const [a, b, w] of [
    [-0.42, -0.34, 0.36],
    [0.42, -0.2, 0.32],
    [0.1, 0.52, 0.3],
  ])
    for (let i = 0; i < 26; i++) {
      const q = dice(i * 3 + a) * TAU,
        far = Math.sqrt(dice(i * 7 + b)) * w,
        px = x + (a + Math.cos(q) * far) * r,
        py = y + (b + Math.sin(q) * far) * r;
      if (px < -9 || px > s.W + 9 || py < -9 || py > s.H + 9) continue;
      disc(c, px, py, clamp(r * 0.011, 0.6, 7), '#ffe08a');
      disc(s.fire, px, py, clamp(r * 0.013, 1.4, 10), '#c98a3c');
    }
  c.restore();
}
// the Sun's family: colours, sizes, and how far out, in shares of the window
export const FAMILY = [
  ['#e0b08f', '#8a4a6a', '#fff0d8'],
  ['#ffcf8a', '#c9603f', '#fff6d0'],
  ['#3fa8ff', '#1f3fb8', '#c8f4ff'],
  ['#ff7a5c', '#a82a5c', '#ffd0a8'],
  ['#ffb98a', '#b0507a', '#fff0d0'],
  ['#ffe08a', '#c9783f', '#fffbe0'],
  ['#8fe6ea', '#3a6fc4', '#f0ffff'],
  ['#6f94ff', '#3a2fb8', '#d0e4ff'],
];
export const SIZES = [0.012, 0.018, 0.02, 0.015, 0.042, 0.036, 0.026, 0.025];
function family(c, s, z) {
  const R = Math.max(s.W, s.H) * 0.62,
    y = s.H / 2,
    // the Earth is in the middle to begin with, and the Sun is by the end
    x = s.W / 2 - R * 0.4 * z * 2.6 * clamp(z * 1.4);
  for (const q of new Set([c, s.near, s.fire])) {
    q.save();
    q.translate(x, y);
    q.scale(z * 2.6, z * 2.6);
  }
  for (let i = 0; i < 8; i++) {
    const far = R * (0.16 + i * 0.12);
    c.strokeStyle = linear(
      c,
      -far,
      0,
      far,
      0,
      [0, '#c98bff', 0.1],
      [0.5, '#e8d8ff', 0.6],
      [1, '#7fb4ff', 0.1],
    );
    c.lineWidth = Math.max(1.4, 0.9 / z);
    c.beginPath();
    c.ellipse(0, 0, far, far * 0.42, 0, 0, TAU);
    c.stroke();
    const a = i === 2 ? 0 : s.time * (0.5 / (i + 1)) + i * 2.4,
      r = R * SIZES[i];
    if (i === 5) oval(s.near, Math.cos(a) * far, Math.sin(a) * far * 0.42, r * 1.9, r * 0.5, '#e8c09a', -0.3);
    const [px, py] = [Math.cos(a) * far, Math.sin(a) * far * 0.42];
    halo(c, px, py, r * 0.9, r * 2.2, FAMILY[i][0], 0.3);
    orb(s.near, px, py, r, FAMILY[i], { way: Math.atan2(-py, -px), shine: 0 }); // the Sun is in the middle
  }
  halo(c, 0, 0, R * 0.05, R * 0.3, '#ffb04a', 0.7, '#ff5a9a');
  disc(c, 0, 0, R * 0.055, radial(c, 0, 0, 0, R * 0.055, [0, '#fffbe0'], [0.55, '#ffe08a'], [1, '#ff9a34']));
  disc(s.fire, 0, 0, R * 0.055, '#ffb52e');
  for (const q of new Set([c, s.near, s.fire])) q.restore();
  s.hearth = [x, y, 1.1 * clamp(z * 3), R * 0.06 * z * 2.6];
}

/* ---- the light goes ahead, and he comes after it ---- */
const smoke = [];
// where the light is, who comes after it, and what they leave behind. `d` is 1 on the way down and -1 on the way out
export function following(s, flying, d = 1) {
  const t = s.time,
    x = s.W / 2 + Math.sin(t * 1.3) * 26 * s.e,
    y = s.H / 2 + Math.cos(t * 1.7) * 16 * s.e - (d < 0 ? s.H * 0.16 : 0),
    from = d < 0 ? [s.W * 0.4, s.H * 0.78] : [s.W * 0.3, s.H * 0.3],
    far = Array.from({ length: 12 }, (_, i) => [
      mix(x, from[0], (1 - i / 11) * 0.5),
      mix(y, from[1], (1 - i / 11) * 0.5),
    ]),
    gx = mix(x, from[0], 0.62) + Math.sin(t * 2.1) * 12 * s.e,
    gy = mix(y, from[1], 0.62) + Math.cos(t * 1.6) * 12 * s.e,
    way = Math.atan2(y - gy, x - gx);
  if (flying) {
    if (!smoke.length || smoke.at(-1).k > 0.08)
      smoke.push({ x: gx - Math.cos(way) * 50 * s.e, y: gy - Math.sin(way) * 50 * s.e, r: 10 * s.e, k: 0 });
    for (const p of smoke) {
      p.k += 0.02;
      p.x -= Math.cos(way) * 2.4 * s.e;
      p.y -= Math.sin(way) * 2.4 * s.e;
    }
    while (smoke[0]?.k >= 1) smoke.shift();
  }
  return { x, y, gx, gy, way, far, smoke };
}
function chase(c, s, size, flying, d = 1) {
  const { x, y, gx, gy, way, far } = following(s, flying, d);
  trail(c, far, 11 * s.e * size);
  trail(s.fire, far, 11 * s.e * size);
  if (flying) {
    puffs(c, smoke);
    rocket(s.near, { x: gx, y: gy, size: (s.phone ? 88 : 116) * s.e * size, way, time: s.time });
  } else
    fetch(s.near, {
      x: gx,
      y: gy + 40 * s.e,
      size: (s.phone ? 84 : 112) * s.e * size,
      pose: 'leap',
      time: s.time,
      glad: true,
      glass: true,
      boots: true,
      turn: 0.35,
    });
  ball(s, x, y, 13 * s.e * size, (flying ? 0.45 : 0.9) * size);
}

export const WAYS = [outOfTheSun, intoTheLeaf, toTheWindow, outOfEverything];
// how many metres the window is wide, so far along each of them
export const WIDE = [
  [
    [0, 2.6e8],
    [0.5, 2.2e9],
    [1, 3.1e9],
  ],
  [
    [0, 3e9],
    [0.1, 1.2e8],
    [AIR, 6e6],
    [AIR + 0.05, 6e4],
    [GRASS, 14],
    [GRASS + 0.05, 1.9],
    [SKIN, 0.12],
    [SKIN + 0.05, 6e-4],
    [1, 1.6e-5],
  ],
  [
    [0, 1.6e-5],
    [0.19, 6e-4],
    [0.24, 0.12],
    [0.4, 6],
    [0.52, 0.7],
    [0.62, 0.7],
    [0.76, 14],
    [0.93, 0.6],
    [1, 4e-4],
  ],
  [
    [0, 4e-4],
    [0.07, 0.6],
    [0.28, 14],
    [0.36, 3e5],
    [0.42, 1.3e7],
    [0.48, 4e11],
    [0.58, 2e13],
    [0.66, 9.46e20],
    [0.74, 2e22],
    [1, 9.46e24],
  ],
];
