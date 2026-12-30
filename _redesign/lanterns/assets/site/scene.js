/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Inside a paper lantern: one flame, a wheel that its hot air turns, and the shadows of what hangs on that wheel.
import { card } from './stage/card.js';
import { sheets } from './stage/sheets.js';
import { ahead } from './stage/ahead.js';
import { flight } from './stage/flight.js';
import { level } from './stage/levels.js';
import { apps } from './apps.js';
import { surface } from './surface.js';
import { nameRows } from './words.js';
import { clip, ease, max, min, mix, sin } from './paintbox.js';
import { drive, settled } from './drive.js';
import { eyeOf, onWall, way } from './path.js';
import { FOOT, HEAD, RING, TAU, UNITS, WICK, wall } from './size.js';
import { room } from './room.js';
import { cuts } from './cuts.js';
import { cloudTile, paperTile } from './grain.js';
import { flame } from './flame.js';
import { wheel } from './wheel.js';
import { stand } from './stand.js';
import { front } from './front.js';
import { crew } from './crew.js';
import { theatre } from './theatre.js';
import { scraps } from './scraps.js';
import { sky } from './sky.js';
import { PAPER, SHADE, veil } from './veil.js';
import { write } from './hand.js';

const DAWN = { strike: 0.45, wick: 1.4, name: 1.9, wheel: 2.5, over: 5 }; // seconds after the first picture
const HOLE = 17, // px: how large a hole a finger makes
  MOST = 60; // holes
const CLOUDS = 14; // how far away the clouds are, as room.js has it
const [LONG, TALL] = UNITS,
  Q = TAU / 4;
const noise = (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name }));
const canvas = document.querySelector('canvas.world');
const held = new URLSearchParams(location.search).has('u');

// The flame lights whoever stands beside it: bright near it, dark red further off. Before it there is a match
const LAMP = {
  glsl: `uniform vec4 lamp; // where it is in the window, how far it reaches, how strong it is
vec3 shine(vec3 c, vec2 p, float front) {
  if (lamp.w < 0.0) return c;
  float l = lamp.w / (0.55 + dot(p - lamp.xy, p - lamp.xy) / (lamp.z * lamp.z));
  return c * mix(vec3(0.2, 0.07, 0.09) * min(1.0, lamp.w * 2.0), vec3(1.1, 0.98, 0.86), min(1.15, l));
}`,
  values: { lamp: [0, 0, 1, 1] },
};

if (await surface(canvas, { colour: false, preserveDrawingBuffer: held }))
  start().catch((error) => {
    document.documentElement.classList.remove('lit', 'developing');
    console.error(error);
  });

async function start() {
  const gl = canvas.getContext('webgl2'),
    kit = card(gl),
    how = level.now === 'full' ? 'full' : 'light';
  const S = sheets(kit, {
    light: LAMP,
    pages: how === 'full' ? 7 : 5,
    most: 1300,
    fine: how === 'full' ? 1.45 : 1,
  });
  const shell = room(kit, how),
    map = cuts(kit, how),
    fire = flame(kit),
    ring = wheel(kit, S, how),
    tray = stand(S, ring),
    before = front(kit),
    two = crew(),
    bits = scraps(S),
    play = theatre(kit, S, how, said),
    others = sky(kit, how),
    under = veil(kit),
    clouds = cloudTile(kit);
  await kit.ready();
  const next = ahead();
  let paper;
  next.add(function* () {
    paper = yield* paperTile(kit);
    yield* ring.cut();
    yield* tray.cut();
    yield;
    yield* play.cut();
    bits.cut();
    yield;
    others.make();
  }, { at: 0 }); // prettier-ignore
  await next.hurry();
  const cloud = clouds();
  // The first drawing with a large program is where some drivers build it. That happens on four dots, while the page can answer
  {
    const small = kit.target(4, 4);
    kit.onto(small);
    shell.draw({ paper, cloud, ring: ring.ring, stand: ring.stand, cuts: map.map });
    kit.onto(null);
    await settled(gl);
    kit.drop(small);
  }
  const h1 = document.querySelector('.flame h1 span'),
    spots = [...document.querySelectorAll('.spot')];

  let path, stops, eye, pose, ends;
  let close = 2.3; // how much of the wire is painted for the shadow play
  let dawn = scrollY > innerHeight * 0.3 || held ? DAWN.over : 0, // seconds since the page is there
    ink = dawn ? 0 : 1;
  let fanned = 0, // what the button adds
    leap = 0, // the tiger's jump, from 1 down
    shake = 0, // the phoenix's tail
    glance = [0, 0], // where the animals look, and
    towards = [0, 0]; // where they want to
  let turn = 0; // of the holes that the button makes

  /* ---- between the window, the wall and the wire ---- */
  // the place on the wire whose shadow falls there: [units from its middle, units down]
  function onWire(a, y) {
    const f = fire.middle[1],
      h = (f + (y - f) * RING[0] - RING[1]) / RING[2];
    return [(a / TAU) * LONG, (1 - h) * TALL];
  }

  function layout(s) {
    const { W, H } = s;
    path = flight(way(W, H));
    stops = s.frames.map((f, k) => ({ ...f, eye: eyeOf(path.path(k), W, H) }));
    name(W, H);
    // the shadow play has the wall beside the flame
    const f = stops[1],
      e = f.eye,
      lamp = e.dot(WICK),
      px = W / 2 / (e.across * lamp[2]);
    // all of the wall above the flame
    const left = f.x + 8,
      right = f.x + f.w - 8,
      top = f.y + (W > H ? H * 0.12 : 62),
      foot = min(f.y + f.h * 0.72, lamp[1] - px * 0.4);
    const high = onWall(e, (left + right) / 2, (top + foot) / 2)[1],
      l = onWall(e, left, (top + foot) / 2)[0],
      r = onWall(e, right, (top + foot) / 2)[0],
      t = onWall(e, (left + right) / 2, top)[1],
      b = onWall(e, (left + right) / 2, foot)[1];
    const [x, y] = onWire((l + r) / 2 - Q, high),
      w = ((r - l) / TAU) * LONG,
      h = onWire(0, b)[1] - onWire(0, t)[1];
    close = max(1.6, min(4, LONG / (w * 1.5)));
    play.fit({ x, y, w: min(w, h * 2.4), h: min(h, w * 1.25) });
    // her feathers: where each ends, and its lane beside the words. The longest has the outer lane
    const above = document.querySelector('.phoenix .words').getBoundingClientRect().top + scrollY;
    ends = spots.map((e, i) => {
      const r = e.getBoundingClientRect(),
        x = r.left + r.width / 2;
      return {
        x,
        y: r.top + scrollY,
        lane: W > H ? x + 4 + i * 9 : x - (i - 1.6) * 5.5,
        from: above - (W > H ? 0 : 14),
      };
    });
  }
  // the name: as wide as its box, and once round the wall as it bends
  function name(W, H) {
    const f = stops[0],
      e = f.eye,
      pad = min(W * 0.05, 48),
      wide = f.w > f.h * 2.6,
      rows = (wide ? [nameRows.filter(Boolean).join(' ')] : nameRows.filter(Boolean)).map((r) => [
        ...r.toUpperCase(),
      ]);
    // A line on the wall bends upwards at both ends, so those decide where the first row may be
    let top = onWall(e, W / 2, f.y)[1],
      reach = 0;
    for (let i = 0; i < 6; i++) {
      reach = 0;
      while (reach < 1.4 && e.dot(wall(reach + 0.01, top))[0] < f.x + f.w - pad) reach += 0.01;
      while (e.dot(wall(reach, top))[1] < f.y) top -= 0.01;
    }
    const foot = onWall(e, W / 2, f.y + f.h)[1],
      high = (top - foot) / (rows.length + (rows.length - 1) * 0.16),
      long = rows.map((r) => write(r).w),
      most = Math.max(...long);
    map.name(rows, (i, x, y) => {
      const fits = min((reach * 2) / most, high * 1.15);
      return [(x - long[i] / 2) * fits, top - (i * 1.16 + y) * high, min(fits, high)];
    });
    const last = Math.max(...long.map((l) => l * min((reach * 2) / most, high * 1.15))) / 2;
    above(W, H, last, top, foot);
  }

  // At the end the same letters are light on the clouds: over the lantern, whole, and as large as the window allows
  let over = [1, 1.5, 0, 0],
    named = [0, 0, 0, 0];
  function above(W, H, wide, top, foot) {
    const f = stops[4],
      e = f.eye,
      x0 = W > H ? W * (H < 480 ? 0.3 : 0.24) : 16;
    const at = (x, y) => {
      const d = e.ray(x, y),
        n = Math.hypot(...d),
        o1 = e.at.map((v, i) => v - fire.middle[i]),
        B = o1.reduce((k, v, i) => k + (v * d[i]) / n, 0),
        t = -B + Math.sqrt(B * B - o1.reduce((k, v) => k + v * v, 0) + CLOUDS ** 2),
        p = o1.map((v, i) => v + (d[i] / n) * t);
      return [Math.atan2(p[0], -p[2]), p[1] / Math.hypot(p[0], p[2])];
    };
    const y0 = W > H ? H * 0.065 : 66,
      y1 = f.y + f.h * (W > H ? 0.4 : 0.45),
      a = at(x0, (y0 + y1) / 2)[0],
      s0 = at(x0, y0)[1],
      s1 = at(W / 2, y1)[1],
      k = (top - foot) / (s0 - s1);
    over = [wide / Math.abs(a), k, top - k * s0, foot - 0.06];
    // nobody else flies through it: its box, from -1 to 1
    const m = 14;
    named = [0, 1 - (y0 + y1) / H, 1 - (2 * (x0 - m)) / W, (y1 - y0 + 2 * m) / H];
  }

  const plan = {
    // what comes later on the way is drawn once now, on four dots, so that nobody waits for it while the page moves
    warm() {
      const small = kit.target(4, 4);
      kit.onto(small);
      before.draw(eye, { ring: ring.ring, paper, part: ring.part, flame: fire.middle, how: [0, 0] });
      others.draw(stops[4].eye, 4, 4, 0, 0.01, [0, 0, 9, 9], named);
      kit.onto(null);
      kit.drop(small);
    },
    size(s) {
      layout(s);
      look(s, 0);
    },
    level() {},
    jump(s) {
      dawn = DAWN.over;
      ink = 0;
      look(s, 0);
      fire.settle();
      ring.rest();
      play.settle();
    },
    step(s, dt) {
      look(s, dt);
      if (dawn < DAWN.over) begin(dt, s.u);
      const heat = min(1, Math.abs(s.speed) * 0.55 + fanned);
      fanned = max(0, fanned - dt * 0.8);
      fire.hot += (heat - fire.hot) * (1 - Math.exp(-dt * (heat > fire.hot ? 5 : 1.4)));
      fire.step(dt);
      if (dawn > DAWN.wheel) ring.step(dt, fire.hot);
      map.step(dt);
      two.step(dt, s.u, eye.a);
      bits.step(dt);
      leap = max(0, leap - dt / 1.15);
      shake = max(0, shake - dt / 2.4);
      for (const k of [0, 1]) glance[k] += (towards[k] - glance[k]) * (1 - Math.exp(-dt * 6));
      towards = towards.map((v) => v * Math.exp(-dt * 0.35));
      if (Math.abs(s.u - 1) < 0.7) {
        const f = s.frames[1];
        play.step(
          dt,
          clip(0.2 + (s.u - 1) * 0.9 + (f.end > f.top ? (0.6 * s.inside) / (f.end - f.top) : 0)),
          s.speed,
        );
        // everything bends to the magnet, the flame too
        const p = play.pull;
        if (p) fire.gust(eye.right[0], eye.right[2], (p.x > 0 ? 1 : -1) * p.power * dt * 9);
      }
      others.step(dt);
    },
    draw,
    tap(s, x, y) {
      towards = [(x / s.W) * 2 - 1, (y / s.H) * 2 - 1];
      if (s.u > 3.55) return let_go(s, x, y);
      const who = tray.spots.find(
        ([a, b, k]) => Math.abs(x - a) < 70 * k + 12 && y < b + 12 && y > b - 200 * k - 12,
      );
      if (who) {
        two.heed(0, -1, 0.6);
        return noise(who[3] === 'fetch' ? 'bark' : 'chirp');
      }
      const [fx, fy, fd] = eye.dot(WICK),
        px = s.W / 2 / (eye.across * max(0.05, fd));
      if (fd > 0 && Math.abs(x - fx) < px * 0.09 + 8 && y < fy + px * 0.14 && y > fy - px * 0.34) {
        fire.leap(1.1);
        ring.rush(2.4);
        return noise('flare');
      }
      const p = onWall(eye, x, y);
      if (!p || p[1] < FOOT + 0.12 || p[1] > HEAD - 0.12) return;
      if (Math.abs(s.u - 1) < 0.5) {
        const [X, Y] = onWire(near(p[0], Q) - Q, p[1]);
        if (play.inside(X, Y)) return play.tap(X, Y);
      }
      tear(s, x, y, p);
    },
    press(s, k) {
      if (k === 1) {
        fanned = 1.9;
        fire.leap(1.2);
        two.heed(-1, -0.4, 0.8);
        return noise('flare');
      }
      if (k === 2) {
        leap = 1;
        fire.gust(eye.front[0], eye.front[2], -5);
        two.heed(0, -1);
        return noise('roar');
      }
      if (k === 3) {
        shake = 1;
        fire.leap(0.8);
        bits.add('feather', s.W * 0.55, s.H * 0.3, 14, s.W > s.H ? 1.1 : 0.8);
        return noise('feathers');
      }
      const f = stops[k];
      if (k === 4)
        return let_go(s, f.x + f.w * (0.2 + 0.6 * ((turn++ * 0.618) % 1)), f.top - scrollY + f.y + f.h * 0.8);
      // the button makes its holes beside the dragon, where the name isn't
      const [u, v] = [[0.16, 0.34], [0.84, 0.3], [0.3, 0.62], [0.72, 0.6], [0.1, 0.72], [0.9, 0.68]][turn++ % 6]; // prettier-ignore
      const y = f.y + f.h + (H0(s) - f.y - f.h) * v,
        x = s.W * u;
      const p = onWall(eye, x, y);
      if (p) tear(s, x, y, p);
    },
    change() {
      play.change(apps.app);
      two.heed(-0.6, -0.8, 0.5);
    },
  };
  // where the tray begins in the window, more or less
  const H0 = (s) => min(s.H, eye.dot(wall(eye.a, -0.5, 0.66))[1]);
  // an angle as near to another one as it can be told
  const near = (a, b) => b + Math.atan2(Math.sin(a - b), Math.cos(a - b));

  // A finger goes through the paper: a hole for good, cold air, and the flame leans away from it
  function tear(s, x, y, [a, high, far]) {
    if (map.holes.length >= MOST) return;
    const r = clip(HOLE / (s.W / 2 / (eye.across * far)) / 0.13) * 0.13;
    map.tear(a, high, max(0.045, r));
    const [nx, , nz] = wall(a, 0);
    fire.gust(-nx, -nz, 4.6);
    // each hole lets a little air in for ever
    for (const [k, n] of [[0, nx], [1, nz]]) fire.drawn[k] = max(-0.12, min(0.12, fire.drawn[k] - n * 0.02)); // prettier-ignore
    const seat = eye.dot([0, -0.4, 0]);
    two.heed((x - seat[0]) / (s.W * 0.4), (y - seat[1]) / (s.H * 0.4));
    bits.add('paper', x, y, how === 'full' ? 12 : 8, s.W > s.H ? 1 : 0.72, [(s.W / 2 - x) / s.W, 0]);
    noise('tear');
  }
  // out in the night a tap lets another one go
  function let_go(s, x, y) {
    others.rise(eye, eye.ray(x, y));
    fire.leap(0.5);
    noise('rise');
  }
  // what the play on the wall does to the flame and the dog
  function said(what, x, y, power, kind) {
    two.heed(clip((x + 200) / 400) * 2 - 1, -0.6, what === 'land' || what === 'pour' ? 0 : 0.4);
    if (what === 'pop') {
      fire.leap(power > 1 ? 1.5 : 0.5);
      if (power > 1) ring.rush(4);
    }
    if (what === 'fling' || what === 'shatter') fire.leap(0.4);
    noise(`${kind}-${what}`);
  }

  /* ---- the first seconds: black, a match, the wick, the wall, the name, the wheel ---- */
  function begin(dt, u) {
    const was = dawn;
    // whoever goes on at once has light at once
    dawn += dt * (1 + 4 * clip(u * 5));
    const passes = (t) => was < t && dawn >= t;
    if (was === 0) fire.lit = 0;
    if (passes(DAWN.strike)) noise('match');
    if (passes(DAWN.wick)) {
      fire.lit = 1;
      fire.light();
    }
    if (passes(DAWN.name)) noise('burn');
    if (passes(DAWN.wheel)) {
      noise('creak');
      ring.rush(2.6);
    }
    ink = 1 - ease((dawn - DAWN.name + 0.15) / 0.35);
  }

  function look(s, dt) {
    pose = path.at(s.u, s.calm ? 0 : dt);
    // for a moment it shakes when the ground lets go
    const shudder = s.calm ? 0 : 0.012 * max(0, 1 - Math.abs(s.u - 3.24) * 9);
    pose.look[2] += shudder * sin(s.t * 31);
    pose.at[2] += shudder * 0.6 * sin(s.t * 23);
    eye = eyeOf(pose, s.W, s.H);
  }
  // Two lines have a moment of their own: the first is gone before the name comes round again, the second waits until the
  // eye is outside, and is gone before the name stands in the sky
  const [first, second] = document.querySelectorAll('.longer .aside'),
    moments = new Map([
      [first, (y) => ease((y - 0.38) / 0.1)],
      [second, (y) => ease((0.97 - y) / 0.1) * ease((y - 0.4) / 0.08) * ease((pose.at[1] - 1.2) / 0.3)],
    ]);
  // how much of the name stands there: all of it is in the window by then
  const inTheSky = () => {
    const last = stops[4].eye.at,
      far = Math.hypot(last[0], last[2]);
    return ease(((pose.at[1] - 2.7) / (far - 2.7) - 0.58) / 0.26);
  };
  // in a wide window the light words have a plate of their own: see site.css
  const plates = matchMedia('(min-aspect-ratio: 1/1) and (min-width: 47rem)');
  // what is written where, and what has to lie under it
  const written = [...document.querySelectorAll('.front .stop .words')].map((e) => {
    const k = [...document.querySelectorAll('.stop')].indexOf(e.closest('.stop')),
      dark = !!e.closest('.flame, .tray, .night');
    return {
      e,
      colour: dark ? SHADE : null,
      k,
      hides: !dark ? 0.76 : k === 4 ? 0.62 : 0.8,
      list: e.querySelector('.feathers'),
    };
  });
  function pages(s) {
    const list = [];
    // the rim of the lamp shades the links over the name. A wide window doesn't see that far up
    if (s.W > s.H && scrollY < 90) list.push([-60, -70 - scrollY, s.W + 60, 34 - scrollY, SHADE, 0.86]);
    for (const [e, moment] of moments) {
      const r = e.getBoundingClientRect(),
        said = Math.round(moment((r.top + r.height / 2) / s.H) * 50) / 50;
      if (e.said === said) continue;
      e.style.opacity = e.said = said;
      e.style.visibility = said ? '' : 'hidden';
    }
    for (const { e, colour, k, hides } of written) {
      if (plates.matches && k < 2) continue;
      const r = e.getBoundingClientRect();
      if (r.bottom < -40 || r.top > s.H + 40 || !r.width) continue;
      list.push([r.left, r.top, r.right, r.bottom, colour ?? PAPER[k], dawn < DAWN.wick ? 0 : hides]);
    }
    return list;
  }

  function draw(s) {
    const { W, H, t, u } = s;
    const middle = fire.middle,
      lit = fire.shine,
      dark = dawn < DAWN.over ? dawn : null;
    LAMP.values.lamp = [0, 0, 1, -1];
    ring.draw({
      u,
      time: t,
      look: glance,
      blink: t % 5.3 > 5.12 ? 1 : 0,
      tiger: { leap },
      shake: sin(Math.PI * shake),
      close,
      play: (at) => Math.abs(u - 1) < 0.36 && at(1, (u - 1) * -260, 0, 1, () => play.draw(t)),
    });
    const [wx, wy, wd] = eye.dot(WICK),
      px = W / 2 / (eye.across * max(0.02, wd)),
      cast = two.list({ t, u, heat: fire.hot, dawn: dark });
    const match = dark !== null && dark < 2.2 ? ease((dark - DAWN.strike) / 0.12) * (1 - ease((dark - 1.7) / 0.5)) : 0;
    tray.draw(eye, W, H, cast, { tall: clip(1.4 - Math.abs(u - 1) * 2.4) });
    bits.draw();
    kit.onto(null);
    gl.disable(gl.BLEND);
    const burnt = dark === null ? 1 : ease((dark - DAWN.name) / 1.25);
    shell.draw({
      eye: eye.at,
      front: eye.front,
      right: eye.right.map((v) => v * eye.across),
      up: eye.up.map((v) => v * eye.high),
      flame: middle,
      fire: [lit, 0.0062 * (how === 'full' ? 0.7 + 0.5 * fire.power : 1) * (1 - 0.6 * clip(1.5 - Math.abs(u - 1) * 4)), dark === null ? 9 : 0.2 + 5 * ease((dark - DAWN.wick) / 1.3), fire.hot],
      spin: [ring.run * 0.0052, ring.fine, 0.5 * ease((u - 3.2) / 0.22) + 0.1 * ease((u - 3.6) / 0.3), clip(u - 3.4) * 0.2],
      deep: [3 + 70 * ease((u - 3.45) / 0.5), inTheSky() * mix(1, 1.5, clip(fire.power - 1)), ease((u - 3.4) / 0.2), 0],
      burn: [burnt, dark === null ? 0 : ease((dark - DAWN.name) / 0.3) * (1 - ease((dark - DAWN.name - 1) / 1.6)), dark === null ? 1 : ease((dark - DAWN.name + 0.3) / 0.4), 0],
      sky: over,
      cards: 1 - clip(1.6 - Math.abs(u - 1) * 5) - clip(1.6 - Math.abs(u - 2) * 4) - clip(1.6 - Math.abs(u - 3) * 4),
      seen: [W, H, (2 * eye.across) / W, t],
      ring: ring.ring,
      stand: ring.stand,
      cuts: map.map,
      paper,
      cloud,
      part: ring.part,
    }); // prettier-ignore
    kit.onto(null);
    if (u > 3.4) others.draw(eye, W, H, t, ease((u - 3.45) / 0.3), mine(), named);
    if (wd > 0) {
      const hand = tray.match,
        flares = match * (1 + 1.5 * Math.exp(-6 * max(0, (dark ?? 9) - DAWN.strike)));
      LAMP.values.lamp = match > 0.02 && lit < 0.4 && hand ? [...hand, px * 0.13 * (0.6 + 0.4 * flares), match * 1.5] : [wx, wy - px * 0.1, px * 0.3, lit * 1.1];
      S.draw(W, H);
      const k = s.sharp,
        side = fire.lean[0] * eye.right[0] + fire.lean[1] * eye.right[2];
      kit.onto(null);
      fire.draw(wx * k, (H - wy) * k, px * k, cloud, side, s.calm);
      if (match > 0.02 && hand) fire.draw(hand[0] * k, (H - hand[1]) * k, px * k * 0.42 * (0.7 + 0.3 * flares), cloud, 0.2, s.calm, match);
    } else S.draw(W, H);
    kit.onto(null);
    const facing = ease((u - 1.14) / 0.16) * ease((1.9 - u) / 0.1);
    if (facing > 0) before.draw(eye, { ring: ring.ring, paper, part: ring.part, flame: middle, how: [lit, facing] });
    under.draw(pages(s), W, H, s.sharp);
    bird(s);
    if (h1 && h1.ink !== ink) h1.style.setProperty('--ink-left', (h1.ink = ink));
  } // prettier-ignore
  // The phoenix herself, in front of her shadow. She flies up into the empty part of her place with the page, holds the ends
  // of her five feathers to the five posts, and is gone before anything else that is written
  function bird({ t, W, H, calm }) {
    const f = stops[3],
      wide = W > H,
      top = f.top + f.y - scrollY;
    if (top > H || top + f.h * (wide ? 2 : 6) < 0) return;
    const came = ease((H * 0.92 - top) / (H * 0.8)),
      shakes = sin(Math.PI * shake),
      size = (wide ? min(1.3, f.w / 700) : min(0.55, W / 660)) * mix(0.6, 1, came),
      x = f.x + f.w * (wide ? mix(0.9, 0.6, came) : mix(1, 0.57, came)),
      y = top + f.h * (wide ? 0.36 : 0.68),
      hold = ease((came - 0.75) / 0.25) * (1 - 0.92 * shakes);
    S.look(x, y, size);
    ring.who.phoenix.draw({
      time: calm ? 2.2 : t,
      flap: max(0.2, 0.9 * shakes, 0.8 * (1 - came)),
      open: 1 + 0.6 * shakes,
      ends: ends.map((e) => ({
        x: (e.x - x) / size,
        y: (e.y - scrollY - y) / size,
        lane: (e.lane - x) / size,
        from: (e.from - scrollY - y) / size,
      })),
      hold,
      lean: mix(-0.4, -0.1, came),
      eyes: 0.4 / size,
    });
    S.look();
    LAMP.values.lamp = [0, 0, 1, -1];
    kit.onto(null);
    S.draw(W, H);
  }
  // the box of this lantern in the window, for what is behind it
  function mine() {
    if (pose.at[1] < 1.3) return [0, 0, 9, 9];
    const seen = (p) => {
      const [x, y] = eye.dot(p);
      return [(x / canvas.clientWidth) * 2 - 1, 1 - (y / canvas.clientHeight) * 2];
    };
    const [, low] = seen([0, FOOT, pose.at[1] < 2 ? 0 : 1]),
      [, high] = seen([0, HEAD, 0]);
    return [0, (low + high) / 2, Math.tan(Math.asin(1 / pose.at[1])) / eye.across, Math.abs(high - low) / 2];
  }

  play.change(apps.app);
  await drive(gl, canvas, plan);
}
