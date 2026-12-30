/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The ways from one place to the next, at the light level. A fall into something is a handful of pictures of the same spot,
// each a little more than twice as close as the one before. The full level's own painters make them here on the phone, in
// small pieces while nothing else goes on, so there is nothing to download. Shown one inside the other, and growing, they are
// one long fall. Whatever moves on top is a cut-out: the light, Fetch, clouds, planets, everybody's lamps.
//
// Only the pictures of this way and the next are kept. When somebody is faster than the painting, the nearest place is shown.
import { TAU, between, clamp, dice, disc, ease, glow, line, mix, oval, ring, step, thin } from '../draw.js';
import {
  AIR,
  BOWL,
  FAMILY,
  GRASS,
  INSIDE,
  NEAR,
  SIZES,
  SKIN,
  WALK,
  atHome,
  fly,
  following,
  globeAt,
  grow,
  headZoom,
  low,
  part,
  reach,
  wide,
} from '../ways.js';
import { SPOT, earth, pinwheel } from '../space.js';
import { LEAFLET, PANE_W, POTATO, land } from '../land.js';
import { HEAD_R } from '../room.js';
import { LENS, skinOf } from '../cells.js';
import { CLOUDS, HIGH, dive, grass } from '../dive.js';
import { star } from '../star.js';
import { light, trail } from '../light.js';
import { puffs } from '../rocket.js';
import { TONES } from '../edge.js';
import { CLOUD, NIGHTLY, cloud, linear, radial } from '../finish.js';
import { HOT, PAGE } from '../colours.js';
import { LIT, blended } from '../moods.js';

const MORE = 1.24; // a picture shows this much more than the window
const CLOSER = 2.35; // and the next one is so many times as close
const FINE = 0.8; // dots for each px of the page
const KEPT = 1.45; // stops from here that a picture is kept for
const ROUGH = 0.5; // of the dots: for the way back, which goes by at speed
const SOFT = 0.07; // of its width: the edge where one picture goes over into the next
const HOVER = 45; // metres above the ground when the grass comes up
const WALKED = WALK.filter((_, i) => i % 3 === 0 || i > WALK.length - 11);

export function flights(places, views, { s, S, pen, next, cast, ships, dogs }) {
  const { W, H, e } = s,
    far = reach(s),
    lost = document.createElement('canvas').getContext('2d'), // where painters put what burns
    { space, edge } = places;

  /* ---- pictures ---- */
  const all = [];
  // one picture of a place in its own measure, with x, y in the middle and `z` px to a unit. `use` says on which ways it is seen
  function still(
    use,
    [x, y, z],
    paint,
    { w = (W * MORE) / z, h = (H * MORE) / z, fine = FINE, solid = true } = {},
  ) {
    // `has` and `busy` say how fine: 0 not at all, 1 as it should be
    const f = { use, x, y, z, w, h, q: null, has: 0, busy: 0 };
    f.make = (much) =>
      function* () {
        const q = yield* S.canvas(
          w * z,
          h * z,
          (c, from, to) => {
            const stage = {
              ...s,
              W: w * z,
              H: h * z,
              near: c,
              fire: lost,
              time: 4,
              light: false,
              sharp: fine * much,
              band: [from, to], // the strip that is painted now
            };
            paint(c, stage, [x, y, z]);
          },
          { scale: fine * much, solid },
        );
        if (f.busy !== much) return S.drop(q); // nobody is waiting for it any more
        S.drop(f.q);
        f.q = q;
        f.has = much;
      };
    all.push(f);
    return f;
  }
  const fall = (use, from, to, n, view, paint, how) =>
    Array.from({ length: n }, (_, i) => still(use, view(from * (to / from) ** (i / (n - 1))), paint, how));
  const steps = (from, to) => Math.max(2, Math.ceil(Math.log(to / from) / Math.log(CLOSER)) + 1);
  // What is near gets painted, what is far is given back. At the last place all of it is wanted once more, for the way back
  function keep(u) {
    let more = false;
    for (const f of all) {
      const off = Math.min(...f.use.map((at) => Math.abs(at - u))),
        much = off <= KEPT ? 1 : u > 3.99 || f.has === ROUGH ? ROUGH : 0;
      if (!much) {
        if (f.q) S.drop(f.q);
        f.q = null;
        f.has = f.busy = 0;
      } else if (f.busy < much) {
        f.busy = much;
        more = true;
        next.add(f.make(much), { at: f.use.reduce((a, b) => (Math.abs(b - u) < Math.abs(a - u) ? b : a)) });
      }
    }
    return more;
  }
  const boxOf = (f, [vx, vy, z]) => {
    const [x, y, w, h] = [W / 2 + (f.x - vx) * z, H / 2 + (f.y - vy) * z, f.w * z, f.h * z];
    return [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
  };
  const covers = ([x0, y0, x1, y1], soft = 0) => {
    const [a, b] = [(x1 - x0) * soft, (y1 - y0) * soft];
    return x0 + a <= 0.5 && y0 + b <= 0.5 && x1 - a >= W - 0.5 && y1 - b >= H - 0.5;
  };
  // shows a set of pictures from `view`. False when there is a gap that nothing covers
  function show(set, view, { alpha = 1, tint = null, lit = 1, bare = false } = {}) {
    const there = set
      .filter((f) => f.q)
      .map((f) => ({ f, box: boxOf(f, view) }))
      .filter(({ box: [x0, y0, x1, y1] }) => x1 > 0 && y1 > 0 && x0 < W && y0 < H)
      .sort((a, b) => a.f.z - b.f.z);
    if (!there.length) return false;
    // the closest one that isn't much too fine for this view, and under it the closest that covers what it leaves free
    let i = there.findIndex(({ f }) => f.z >= view[2] * 0.98);
    if (i < 0) i = there.length - 1;
    const top = there[i],
      put = ({ f, box: [x0, y0, x1, y1] }, o) =>
        S.plate(f.q, x0, y0, x1 - x0, y1 - y0, { alpha, tint, lit, solid: 0, ...o });
    if (covers(top.box)) {
      put(top);
      return true;
    }
    let under;
    for (let j = i; j-- > 0 && !under;) if (covers(there[j].box)) under = there[j];
    under ??= there.slice(0, i).at(-1); // or whatever there is
    const [x0, y0, x1, y1] = top.box,
      [a, b] = [(x1 - x0) * SOFT, (y1 - y0) * SOFT];
    if (under) {
      put(under, { cut: alpha === 1 ? [x0 + a, y0 + b, x1 - a, y1 - b] : undefined });
      put(top, { soft: SOFT });
    } else put(top);
    return bare || (!!under && covers(under.box));
  }

  /* ---- what they are of ---- */
  const D = Math.max(W, H),
    SUN = 2.7 * D; // the Sun's size while its middle fills the window
  const suns = [SUN * 0.8, SUN * 0.8 * 0.42, SUN * 0.8 * 0.42 * 0.42].map((r, i) =>
    still([0.02 + i * 0.1], [0, 0, r], (c, q) => star(c, q.W / 2, q.H / 2, r, 4, 1), { solid: i === 0 }),
  );
  const around = Math.min(300, 0.36 * D),
    ball = still([1.03, 3.4], [-SPOT[0], -SPOT[1], around], (c, q) => earth(c, q.W / 2, q.H / 2, around, 4), {
      w: 2.86,
      h: 2.86,
      fine: Math.min(1, 640 / (around * 2.86)),
      solid: false,
    }),
    globes = [ball].concat(
      [1.15, 2.7].map((r, i) =>
        still([1.08 + i * 0.05, 3.36 - i * 0.04], [0, 0, r * D], (c, q) =>
          earth(c, q.W / 2 - SPOT[0] * r * D, q.H / 2 - SPOT[1] * r * D, r * D, 4),
        ),
      ),
    );
  const F = Math.max(H * 0.95, W * 0.6), // of dive.js: px to a metre, from a metre away
    airs = steps(F / HIGH, F / HOVER),
    air = fall(
      [1],
      F / HIGH,
      F / HOVER,
      airs,
      (z) => [0, 0, z],
      (c, q, [, , z]) => dive(c, q, 0, { z }),
    );
  air.forEach((f, i) => (f.use = [1.12 + (i / airs) * 0.42]));
  const lawn = still(
    [1.55],
    [0, 0, 1],
    (c, q) => {
      grass(c, { ...q, W, H: H * 0.8 }, 0.2);
      // its lower end goes by unseen
      c.globalCompositeOperation = 'destination-out';
      c.fillStyle = linear(c, 0, H * 1.2, 0, H * 1.68, [0, '#000000', 0], [1, '#000000', 1]);
      c.fillRect(0, H * 1.2, W, H);
    },
    { w: W, h: H * 1.7, fine: 0.6, solid: false },
  );
  // the garden by day, on the way into the leaf and on the way out of it
  const day = (c, q, view) => land(c, q, view, 0, 4),
    LOW = low(s),
    WIDE = wide(s),
    down = [...POTATO, (s.phone ? 1.7 : 2.5) * Math.max(H / 900, 0.8)],
    HOME = atHome(s),
    between_ = steps(LOW[2], NEAR),
    garden = [still([2.4], WIDE, day), still([1.62, 2.36], LOW, day)].concat(
      Array.from({ length: between_ - 1 }, (_, i) => {
        const k = (i + 1) / (between_ - 1),
          [x, y, z] = fly(LOW, [...LEAFLET, NEAR], k);
        return still(
          [1.64 + k * 0.12, 2.36 - k * 0.12],
          [x, mix(y, fly(WIDE, [...LEAFLET, NEAR], k)[1], 0.4), z],
          day,
        );
      }),
    ),
    kept = still([2.5], down, (c, q, view) => land(c, q, view, 0, 4, 1));
  // and at night, from the garden into somebody's head
  const night = (c, q, view) => land(c, q, view, 1, 4),
    x0 = Math.min(POTATO[0], HOME[0]) - W / 2 / HOME[2],
    x1 = Math.max(HOME[0], 170) + W / 2 / HOME[2],
    inside = headZoom(s),
    heads = steps(HOME[2], inside * 0.6),
    dark = [
      still([2.68, 3.3], [170, -300, HOME[2] * 0.62], night),
      still([2.68, 3.27], [(x0 + x1) / 2, 40, HOME[2]], night, {
        w: x1 - x0 + 40,
        h: (H * 1.4) / HOME[2],
        fine: 0.64,
      }),
    ].concat(
      Array.from({ length: heads - 1 }, (_, i) => {
        const k = (i + 1) / (heads - 1);
        return still(
          [2.76 + k * 0.2, 3.24 - k * 0.2],
          fly(
            HOME,
            [...INSIDE, inside],
            (k * Math.log((inside * 0.6) / HOME[2])) / Math.log(inside / HOME[2]),
          ),
          night,
        );
      }),
    );
  const LENSED = (far * 1.03) / LENS,
    skins = fall(
      [1.8],
      0.9,
      LENSED * 0.62,
      steps(0.9, LENSED * 0.62),
      (z) => [0, 0, z],
      (c, q, [, , z]) => skinOf(c, q, z, 4),
    );
  skins.forEach((f, i) => (f.use = [1.78 + i * 0.04, 2.2 - i * 0.04]));
  const { q: ours } = edge.ours(s, 1),
    town = still(
      [3.6],
      [0, 0, 300],
      (c, q) => pinwheel(c, q.W / 2, q.H / 2, 300, ours.i, 0, TONES[ours.i % 3]),
      {
        w: 2.4,
        h: 2.4,
        fine: 0.88,
        solid: false,
      },
    );

  /* ---- cut-outs ---- */
  const heaps = (tones, at) =>
      cast.film(
        { w: 264, h: 264, n: 3, fine: 1, draw: (c, i) => cloud(c, 0, 0, 114, i, { tones, above: true }) },
        at,
      ),
    white = heaps(CLOUD, 1),
    violet = heaps(NIGHTLY, 3.1),
    heat = cast.film(
      {
        w: 240,
        h: 240,
        fine: 1,
        draw: (c) =>
          disc(
            c,
            0,
            0,
            118,
            radial(
              c,
              0,
              0,
              0,
              118,
              [0, '#ffffff'],
              [0.3, '#fff6cf'],
              [0.62, '#ffd95e'],
              [0.9, '#ff9f3a'],
              [1, '#ff7a3c'],
            ),
          ),
      },
      0.1,
    );
  const swarm = (film, k, much = 11) => {
    if (k <= 0 || k >= 1) return;
    pen.how({ lit: 0.4 });
    for (let i = 0; i < much; i++) {
      const a = dice(i * 3) * TAU,
        f = (k * 1.5 + dice(i * 5) * 0.5) % 1.5,
        out = f * f * far * 1.5 + 30,
        w = out * between(i, 0.55, 0.95);
      pen.show(film, i, W / 2 + Math.cos(a) * out, H / 2 + Math.sin(a) * out, {
        size: w / 114,
        turn: i,
        alpha: 0.96 * clamp(2.6 * Math.sin(k * Math.PI)),
      });
    }
  };
  function chase(size, flying, d = 1) {
    const { x, y, gx, gy, way, far: tail, smoke } = following(s, flying, d);
    pen.how({ lit: 0 });
    trail(pen, tail, 11 * e * size);
    if (flying) puffs(pen, smoke);
    pen.how({ lit: 1, solid: 1, front: 60 * e });
    if (flying) ships.fly(gx, gy, way, s.time, size);
    else pen.show(dogs.space, dogs.space.pose(s.time), gx, gy + 40 * e, { turn: 0.35, size });
    shine(x, y, 13 * e * size, (flying ? 0.45 : 0.9) * size);
  }
  function shine(x, y, r, power) {
    pen.how({ lit: 0 });
    light(pen, x, y, r, s.time);
    s.lamp = [x, y, power, r * 2.6];
  }
  // a place seen through a hole, `q` times as big, with its middle at x, y
  function peep([x, y, r, w = 1], [px, py, q], back) {
    S.clip(x, y, r, w);
    S.look(px - (W / 2) * q, py - (H / 2) * q, q);
    back();
    S.look();
    S.clip();
  }

  /* ---- 0: a hundred thousand years, then nothing in the way ---- */
  function outOfTheSun(k) {
    const { sun } = places,
      seen = Math.min(H, W) * (s.phone ? 0.43 : 0.37),
      high = H * (s.phone ? 0.42 : 0.47),
      out = part(0, 0.5, k),
      off = ease(part(0.58, 0.84, k)),
      r = off ? mix(seen, space.sun[2], off) : grow(SUN, seen, ease(out) * 0.6 + out * 0.4),
      x = off ? mix(W / 2, space.sun[0], off) : mix(sun.x, W / 2, ease(out)),
      y = off ? mix(high, space.sun[1], off) : mix(sun.y, high, ease(out));
    const walked = (share, turn = 0, alpha = 1) => {
      const n = Math.max(2, Math.floor((ease(share) * 0.35 + share * 0.65) * WALKED.length)),
        [u, v] = [Math.cos(turn) * r, Math.sin(turn) * r],
        way = WALKED.slice(0, n).map(([a, b]) => [x + a * u - b * v, y + a * v + b * u]);
      pen.how({ lit: 0 });
      pen.save();
      pen.globalAlpha = alpha;
      line(pen, way, r * 0.017, thin(HOT[7], 0.55));
      line(pen, way, r * 0.0085, '#fffdf0');
      if (share < 1) light(pen, ...way.at(-1), clamp(r * 0.034, 9, 22), s.time);
      pen.restore();
    };
    if (k > 0.57) {
      const [ox, oy] = WALK.at(-1),
        [bx, by] = space.leave(),
        turn = off * (Math.atan2(by - space.sun[1], bx - space.sun[0]) - Math.atan2(oy, ox));
      space.wait(x, y, r, Math.atan2(oy, ox) + turn, off);
      views.space.draw({ sun: [x, y, r], earth: off });
      if (off < 1) walked(1, turn, 1 - step(0.7, 1, off));
      return true;
    }
    const view = [(W / 2 - x) / r, (H / 2 - y) / r, r],
      whole = suns[0].q && covers(boxOf(suns[0], view));
    if (!whole) views.space.sky();
    if (r < suns[2].z * 1.1 || !show(suns, view, { lit: 0, bare: !whole })) views.space.star(x, y, r, 0);
    const hot = part(0.14, 0.33, k);
    if (hot < 1) {
      if (hot < 0.9) {
        S.clip(x, y, r * 0.3);
        pen.how({ lit: 0 });
        disc(pen, x, y, r * 0.302, PAGE);
        glow(pen, x, y, r * 0.1, '#c2205a', { steps: 4, strength: 0.24, far: 3 });
        views.sun.draw([x, y, r / SUN]);
        S.clip();
      }
      pen.how({ lit: 0 });
      if (hot > 0) pen.show(heat, 0, x, y, { size: (r * 0.31 * ease(hot)) / 118 });
    } else pen.show(heat, 0, x, y, { size: (r * 0.31) / 118 });
    s.mood = blended(LIT.sun, LIT.space, part(0.1, 0.4, k));
    s.lamp = s.flash = null;
    s.hearth = [x, y, mix(0.9, 1.25, part(0, 0.4, k)), r * 1.02 * part(0.1, 0.35, k)];
    if (k > 0.27) walked(part(0.3, 0.6, k), 0, step(0.27, 0.33, k));
    return true;
  }

  /* ---- the Earth, however big it is ---- */
  const globeView = ([x, y, r]) => [(W / 2 - x) / r - SPOT[0], (H / 2 - y) / r - SPOT[1], r];
  function world([x, y, r], how) {
    if (r < 150 || !globes.some((f) => f.q)) {
      pen.how({ lit: how?.lit ?? 1 });
      views.space.earth(x, y, r, 1, how?.tint);
    } else show(globes, globeView([x, y, r]), { bare: true, ...how });
  }
  const overAll = (home) => globes.some((f) => f.q && f !== ball && covers(boxOf(f, globeView(home))));

  /* ---- the works, through the lens they are in ---- */
  function throughLens(z) {
    if (!show(skins, [0, 0, z])) return false;
    s.mood = LIT.cells;
    s.hearth = null;
    const r = LENS * z;
    if (r < 14) return true;
    const q = Math.min(1, Math.max((r * 2.86) / W, (r * 2.12) / H)),
      hole = [W / 2, H / 2, r * 1.02, 1.39];
    if (q < 1) peep(hole, [W / 2, H / 2, q], views.leaf.back);
    else {
      S.clip(...hole);
      views.leaf.draw();
      S.clip();
    }
    s.mood = blended(LIT.cells, q < 1 ? LIT.works : s.mood, step(0.3, 1, q));
    return true;
  }
  const over = (alpha, set, view, how) => alpha > 0.004 && show(set, view, { ...how, alpha: clamp(alpha) });

  /* ---- 1: down ---- */
  function intoTheLeaf(k) {
    if (k < AIR + 0.06) {
      const f = part(0, AIR + 0.06, k),
        home = globeAt(s, space.home, ease(f) * 0.7 + f * 0.3);
      if (!overAll(home)) views.space.draw({ gone: ease(clamp(f * 2)), earth: 0 });
      world(home, { lit: 0.2 });
      if (f > 0.35) {
        s.mood = blended(LIT.space, LIT.plain, part(0.35, 0.8, f));
        s.hearth = null;
      }
    }
    if (k > AIR && k < GRASS + 0.03) {
      const f = part(AIR, GRASS, k),
        up = HIGH * (HOVER / HIGH) ** (ease(f) * 0.35 + f * 0.65),
        z = F / up;
      if (!over(part(AIR, AIR + 0.05, k), air, [0, 0, z], { lit: 0.6 }) && k > AIR + 0.05) return false;
      s.mood = LIT.plain;
      s.hearth = null;
      // clouds, from the lowest up, each with its shade on the ground
      for (const [x, y, away, r, i] of CLOUDS) {
        const close = clamp((up - y) / y / 0.25);
        if (y > up || close <= 0) continue;
        const px = F / (up - y),
          size = (r * 1.7 * px) / 114,
          [cx, cy] = [W / 2 + (x + s.time * 3) * px, H / 2 - away * px],
          big = size * 130;
        if (size < 0.03 || cx < -big || cx > W + big || cy < -big || cy > H + big) continue;
        pen.how({ lit: 0.4 });
        if (size < 3)
          pen.show(white, i, W / 2 + (x + y * 0.3) * z, H / 2 - (away - y * 0.12) * z, {
            size: size * (z / px),
            turn: i,
            tint: [0.06, 0.25, 0.47],
            alpha: 0.22 * close,
          });
        pen.show(white, i, cx, cy, { size, turn: i, alpha: close });
      }
    }
    swarm(white, part(AIR - 0.05, AIR + 0.11, k));
    if (k >= GRASS + 0.03 && k < SKIN + 0.05) {
      if (!show(garden, fly(LOW, [...LEAFLET, NEAR], ease(part(GRASS + 0.04, SKIN + 0.05, k)))) && k < SKIN)
        return false;
      s.mood = LIT.day;
      s.hearth = null;
    }
    if (k > SKIN) {
      const alpha = part(SKIN, SKIN + 0.05, k),
        z = grow(0.9, LENSED, part(SKIN, 1, k));
      if (alpha < 1) over(alpha, skins, [0, 0, z]);
      else if (!throughLens(z)) return false;
    }
    const g = part(GRASS - 0.02, GRASS + 0.09, k);
    if (g > 0 && g < 1 && lawn.q)
      S.plate(lawn.q, 0, mix(H * 1.05, -H * 1.72, g), W, H * 1.7, { solid: 0, lit: 0.6 });
    if (k > 0.05 && k < 0.95) chase(1 - step(0.85, 0.95, k), k < GRASS + 0.03);
    return true;
  }

  /* ---- 2: out again, down to where it is kept, and in at the window ---- */
  function throughHead(view) {
    if (!show(dark, view)) return false;
    s.mood = LIT.night;
    const [px, py] = [W / 2 + (INSIDE[0] - view[0]) * view[2], H / 2 + (INSIDE[1] - view[1]) * view[2]];
    s.hearth = null;
    s.lamp = [px + 0.36 * PANE_W * view[2], py + 0.05 * PANE_W * view[2], 0.6, 46 * view[2]];
    const r = HEAD_R * 0.74 * PANE_W * view[2];
    if (r < 14) return true;
    const q = Math.min(1, (r * 2.04) / Math.min(W, H)),
      home = step(0.6, 1, q);
    if (q < 1) peep([px, py, r], [mix(px, W / 2, home), mix(py, H / 2, home), q], views.mind.back);
    else {
      S.clip(px, py, r);
      views.mind.draw();
      S.clip();
    }
    s.mood = blended(LIT.night, LIT.mind, step(0.2, 0.9, q));
    pen.how({ lit: 0 });
    if (q < 1) ring(pen, px, py, r, 3, thin('#ffd9f3', 0.8 * (1 - q * q)));
    return true;
  }
  function toTheWindow(k) {
    if (k < 0.24) {
      const z = grow(LENSED, 0.9, part(0, 0.24, k)),
        alpha = 1 - part(0.19, 0.24, k);
      if (alpha === 1) return throughLens(z);
      show(garden, [...LEAFLET, NEAR]);
      over(alpha, skins, [0, 0, z]);
      s.mood = blended(LIT.day, LIT.cells, alpha);
      shine(W / 2, H / 2, 17, 0.9 * (1 - alpha));
      return true;
    }
    if (k >= 0.76) return throughHead(fly(HOME, [...INSIDE, inside], part(0.76, 1, k) ** 1.1));
    const view =
      k < 0.4
        ? fly([...LEAFLET, NEAR], WIDE, ease(part(0.22, 0.4, k)))
        : k < 0.62
          ? fly(WIDE, down, 0.86 * ease(part(0.4, 0.51, k)) + 0.14 * part(0.4, 0.62, k))
          : fly(down, HOME, ease(part(0.62, 0.76, k)));
    const put = (x, y) => [W / 2 + (x - view[0]) * view[2], H / 2 + (y - view[1]) * view[2]],
      late = step(0.61, 0.68, k),
      lit = step(0.42, 0.5, k) * (1 - step(0.63, 0.66, k));
    if (late < 1 && !show([...garden, ...(k > 0.43 ? [kept] : [])], view)) return false;
    if (late > 0 && !show(dark, view, { alpha: late }) && late === 1) return false;
    s.mood = blended(blended(LIT.day, LIT.night, late), LIT.ground, lit);
    if (lit > 0) {
      pen.how({ lit: 0 });
      glow(pen, ...put(...POTATO), 44 * 1.5 * view[2], '#ffd24a', {
        steps: 4,
        strength: 0.13 * lit,
        far: 2.2,
      });
      s.lamp = [...put(...POTATO), 1.25 * lit, 62 * view[2]];
    }
    if (k < 0.46) {
      const f = ease(part(0.26, 0.45, k)),
        at =
          f < 0.4
            ? [mix(LEAFLET[0], -150, f / 0.4), mix(LEAFLET[1], -60, f / 0.4)]
            : [-150, mix(-60, POTATO[1], (f - 0.4) / 0.6)];
      shine(...put(...at), clamp(5 * view[2], 9, 17), 0.9 * (1 - part(0.43, 0.46, k)));
    }
    if (k > 0.64) {
      const f = ease(part(0.64, 0.75, k)),
        g = ease(part(0.625, 0.735, k)),
        hop = (u, high) =>
          put(mix(POTATO[0], BOWL[0], u), mix(POTATO[1], BOWL[1], u) - Math.sin(u * Math.PI) * high),
        [dx, dy] = hop(g, 160);
      pen.how({ lit: 1, solid: 1, front: 50 * e });
      if (g < 0.93)
        pen.show(dogs.space, dogs.space.pose(s.time), dx - 46 * e, dy + 40 * e, {
          turn: mix(-0.5, 0.5, g),
          size: (96 * e) / dogs.space.size,
        });
      shine(...hop(f, 190), clamp(9 * view[2] * (1 - f * 0.6), 5, 17), 1);
    }
    return true;
  }

  /* ---- 3: and out ---- */
  const LAMPS = [
    [-0.42, -0.34, 0.36],
    [0.42, -0.2, 0.32],
    [0.1, 0.52, 0.3],
  ].flatMap(([a, b, w]) =>
    Array.from({ length: 26 }, (_, i) => {
      const q = dice(i * 3 + a) * TAU,
        out = Math.sqrt(dice(i * 7 + b)) * w;
      return [a + Math.cos(q) * out, b + Math.sin(q) * out];
    }),
  );
  function outOfEverything(k) {
    if (k < 0.3) return throughHead(fly([...INSIDE, inside], HOME, part(0, 0.28, k)));
    if (k < 0.5) {
      const f = part(0.33, 0.52, k),
        home = globeAt(s, [W / 2, H / 2, H * 0.012], 1 - (ease(f) * 0.5 + f * 0.5)),
        [x, y, r] = home,
        near = 1 - part(0.34, 0.39, k);
      if (near < 1) {
        if (!overAll(home)) views.space.sky();
        world(home, { tint: [0.36, 0.36, 0.62], lit: 0.2 });
        pen.how({ lit: 0 });
        for (const [a, b] of LAMPS) {
          const [px, py] = [x + a * r, y + b * r];
          if (px < -9 || px > W + 9 || py < -9 || py > H + 9) continue;
          const q = clamp(r * 0.011, 0.6, 7);
          if (q > 1.5) glow(pen, px, py, q, '#ffb04a', { steps: 2, strength: 0.3, far: 2.6 });
          disc(pen, px, py, q, '#ffe08a');
        }
      }
      if (near > 0) {
        const view = fly(HOME, [170, -300, HOME[2] * 0.62], ease(part(0.28, 0.4, k)));
        if (!over(near, dark, view) && near === 1) return false;
      }
      s.mood = LIT.night;
      s.hearth = null;
      swarm(violet, 1 - part(0.29, 0.42, k));
    } else if (k < 0.74) {
      const late = part(0.58, 0.71, k);
      if (late < 1) views.space.sky();
      views.edge.sky(late);
    }
    if (k > 0.44 && k < 0.74) {
      const f = part(0.44, 0.7, k),
        { x, y, r } = edge.ours(s, 7);
      s.mood = blended(LIT.night, LIT.edge, f);
      const seen = step(0.36, 0.6, f);
      if (seen > 0 && town.q) {
        const size = (grow(far * 5, r, part(0.3, 1, part(0.44, 0.74, k))) * 720) / 300;
        S.plate(town.q, x - size / 2, y - size / 2, size, size, { alpha: seen, lit: 0, solid: 0 });
      }
      family(grow(1.4, 0.02, f / 0.72), part(0, 0.12, f) * (1 - step(0.5, 0.72, f)));
    }
    if (k >= 0.74) {
      const f = part(0.74, 1, k);
      views.edge.draw({
        zoom: grow(7, 1, ease(f) * 0.6 + f * 0.4),
        rise: s.phone ? edge.below / (H * 0.9) : 1 - ease(part(0.35, 0.95, f)),
        threads: part(0, 0.3, f),
      });
    }
    if (k > 0.33 && k < 0.93) chase(1 - step(0.85, 0.93, k), true, -1);
    return true;
  }
  function family(z, alpha) {
    if (alpha <= 0.01) return;
    const R = D * 0.62 * z * 2.6,
      y = H / 2,
      x = W / 2 - R * 0.4 * clamp(z * 1.4);
    pen.how({ lit: 0 });
    pen.save();
    pen.globalAlpha = alpha;
    for (let i = 0; i < 8; i++) {
      const out = R * (0.16 + i * 0.12);
      if (out > 6 && out < D * 2.2)
        line(
          pen,
          Array.from({ length: 33 }, (_, n) => [
            x + Math.cos((n / 32) * TAU) * out,
            y + Math.sin((n / 32) * TAU) * out * 0.42,
          ]),
          1.3,
          'rgba(216,190,255,.4)',
        );
      const a = i === 2 ? 0 : s.time * (0.5 / (i + 1)) + i * 2.4,
        r = R * SIZES[i],
        [px, py] = [x + Math.cos(a) * out, y + Math.sin(a) * out * 0.42];
      if (px < -r * 3 || px > W + r * 3) continue;
      glow(pen, px, py, r, FAMILY[i][0], { steps: 2, strength: 0.16, far: 2 });
      if (i === 5) oval(pen, px, py, r * 1.9, r * 0.5, '#e8c09a', -0.3);
      disc(pen, px, py, r, FAMILY[i][1]);
      const [ux, uy] = [(x - px) / (out || 1), (y - py) / (out || 1)];
      disc(pen, px + ux * r * 0.16, py + uy * r * 0.16, r * 0.84, FAMILY[i][0]);
    }
    glow(pen, x, y, R * 0.055, '#ff9d3c', { steps: 4, strength: 0.18, far: 4 });
    disc(pen, x, y, R * 0.055, '#ffb52e');
    disc(pen, x, y, R * 0.044, '#ffe9a0');
    pen.restore();
    s.hearth = [x, y, 1.1 * clamp(z * 3) * alpha, R * 0.06];
  }

  const WAYS = [outOfTheSun, intoTheLeaf, toTheWindow, outOfEverything];
  return {
    keep,
    draw: (i, k) => WAYS[i](k),
    putAway() {
      for (const f of all) {
        if (f.q) S.drop(f.q);
        f.q = null;
        f.has = f.busy = 0;
      }
    },
  };
}
