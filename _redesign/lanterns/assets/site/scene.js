/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Inside a paper lantern: one flame, a wheel that its hot air turns, and the shadows of what hangs on that wheel.
import { card } from './stage/card.js';
import { sheets } from './stage/sheets.js';
import { ahead } from './stage/ahead.js';
import { flight } from './stage/flight.js';
import { level } from './stage/levels.js';
import { surface } from './surface.js';
import { nameRows } from './words.js';
import { clip, ease, max, min, mix } from './paintbox.js';
import { drive } from './drive.js';
import { eyeOf, onWall, way } from './path.js';
import { FOOT, HEAD, WICK, wall } from './size.js';
import { room } from './room.js';
import { cuts } from './cuts.js';
import { cloudTile, paperTile } from './grain.js';
import { flame } from './flame.js';
import { wheel } from './wheel.js';
import { stand } from './stand.js';
import { sky } from './sky.js';
import { PAPER, SHADE, veil } from './veil.js';
import { write } from './hand.js';

const OPENING = 4.6; // seconds, until the name has burnt through and the wheel goes
const noise = (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name }));
const canvas = document.querySelector('canvas.world');
const held = new URLSearchParams(location.search).has('u');

// the flame lights whoever stands beside it: bright near it, dark red further off
const LAMP = {
  glsl: `uniform vec4 lamp; // where it is in the window, how far it reaches, how strong it is
vec3 shine(vec3 c, vec2 p, float front) {
  if (lamp.w < 0.0) return c;
  float l = lamp.w / (0.55 + dot(p - lamp.xy, p - lamp.xy) / (lamp.z * lamp.z));
  return c * mix(vec3(0.2, 0.07, 0.09), vec3(1.1, 0.98, 0.86), min(1.15, l));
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
  const S = sheets(kit, { light: LAMP, pages: how === 'full' ? 6 : 4, most: 1100, fine: how === 'full' ? 1.45 : 1 });
  const shell = room(kit, how),
    map = cuts(kit, how),
    fire = flame(kit),
    ring = wheel(kit, S, how),
    tray = stand(S, ring),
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
    others.make();
  }, { at: 0 }); // prettier-ignore
  await next.hurry();
  const cloud = clouds();
  const h1 = document.querySelector('.flame h1 span');

  let path, stops, eye, pose;
  let age = 0;

  function layout(s) {
    const { W, H } = s;
    path = flight(way(W, H));
    stops = s.frames.map((f, k) => ({ ...f, eye: eyeOf(path.path(k), W, H) }));
    // the name: as wide as its box, and once round the wall as it bends
    const f = stops[0],
      e = f.eye,
      pad = min(W * 0.05, 48),
      wide = f.w > f.h * 2.6,
      rows = (wide ? [nameRows.filter(Boolean).join(' ')] : nameRows.filter(Boolean)).map((r) => [...r.toUpperCase()]);
    // A line on the wall bends upwards at both ends, so those decide where the first row may be
    let top = onWall(e, W / 2, f.y)[1],
      reach = 0;
    for (let i = 0; i < 6; i++) {
      reach = 0;
      while (reach < 1.4 && e.dot(wall(reach + 0.01, top))[0] < f.x + f.w - pad) reach += 0.01;
      while (e.dot(wall(reach, top))[1] < f.y) top -= 0.01;
    }
    const foot = onWall(e, W / 2, f.y + f.h)[1],
      high = (top - foot) / (rows.length + (rows.length - 1) * 0.16);
    const long = rows.map((r) => write(r).w),
      most = Math.max(...long);
    map.name(rows, (i, x, y) => {
      const size = (reach * 2) / most,
        fits = min(size, high * 1.15);
      return [(x - long[i] / 2) * fits, top - (i * 1.16 + y) * high, min(fits, high)];
    });
  }

  const plan = {
    size(s) {
      layout(s);
      look(s, 0);
    },
    level() {},
    jump(s) {
      look(s, 0);
      age = max(age, OPENING + 1);
      fire.lit = 1;
      fire.settle();
    },
    step(s, dt) {
      age += dt;
      look(s, dt);
      const fanned = min(1, Math.abs(s.speed) * 0.55);
      fire.hot += (fanned - fire.hot) * (1 - Math.exp(-dt * (fanned > fire.hot ? 5 : 1.4)));
      fire.step(dt);
      ring.step(dt, fire.hot);
      map.step(dt);
    },
    draw,
    tap(s, x, y) {
      const p = onWall(eye, x, y);
      if (!p) return;
      map.tear(p[0], p[1], 0.05);
      const q = wall(p[0], 0);
      fire.gust(-q[0], -q[2], 3);
      noise('tear');
    },
    press(s, k) {
      const f = stops[k];
      plan.tap(s, f.x + f.w / 2, f.top - scrollY + f.y + f.h * 0.4, k);
    },
    change() {},
  };
  function look(s, dt) {
    pose = path.at(s.u, s.calm ? 0 : dt);
    eye = eyeOf(pose, s.W, s.H);
  }
  // what is written where, and what has to lie under it
  const said = [...document.querySelectorAll('.front .stop .words, .way .aside')].map((e) => {
    const stop = e.closest('.stop'),
      k = stop ? [...document.querySelectorAll('.stop')].indexOf(stop) : -1,
      dark = !!e.closest('.flame, .tray, .night, .longer');
    return { e, colour: dark ? SHADE : null, k, hides: !dark ? 0.76 : k === 4 ? 0.62 : 0.8 };
  });
  function pages(s) {
    const list = [];
    for (const { e, colour, k, hides } of said) {
      const r = e.getBoundingClientRect();
      if (r.bottom < -40 || r.top > s.H + 40 || !r.width) continue;
      list.push([r.left, r.top, r.right, r.bottom, colour ?? PAPER[k < 0 ? Math.min(3, Math.round(s.u)) : k], hides]);
    }
    return list;
  }
  function draw(s) {
    const { W, H, t, u } = s;
    const middle = fire.middle;
    LAMP.values.lamp = [0, 0, 1, -1];
    ring.draw({ u, time: t, look: [0, 0], blink: 0 });
    const [wx, wy, wd] = eye.dot(WICK),
      px = W / 2 / (eye.across * Math.max(0.02, wd));
    const crew = crewOf(s);
    tray.draw(eye, W, H, crew, { tall: clip(1 - Math.abs(u - 1) * 1.6) });
    kit.onto(null);
    gl.disable(gl.BLEND);
    shell.draw({
      eye: eye.at,
      front: eye.front,
      right: eye.right.map((v) => v * eye.across),
      up: eye.up.map((v) => v * eye.high),
      flame: middle,
      fire: [fire.light, 0.0062 * (0.7 + 0.5 * fire.power), 9, fire.hot],
      spin: [ring.run * 0.0052, ring.fine, 0.5 * ease((u - 3.2) / 0.22), clip(u - 3.4) * 0.2],
      deep: [3 + 70 * ease((u - 3.45) / 0.5), ease((u - 3.72) / 0.24), ease((u - 3.4) / 0.2), 0],
      burn: [1, 0, 1, 0],
      seen: [W, H, (2 * eye.across) / W, t],
      cards: 1 - clip(1.6 - Math.abs(u - 2) * 4) - clip(1.6 - Math.abs(u - 3) * 4),
      ring: ring.ring,
      stand: ring.stand,
      cuts: map.map,
      paper,
      cloud,
      part: ring.part,
    });
    kit.onto(null);
    if (u > 3.4) others.draw(eye, W, H, t, ease((u - 3.45) / 0.3), mine(W, H));
    if (wd > 0) {
      LAMP.values.lamp = [wx, wy - px * 0.1, px * 0.3, fire.light * 1.1];
      S.draw(W, H);
      const k = s.sharp,
        side = fire.lean[0] * eye.right[0] + fire.lean[1] * eye.right[2];
      kit.onto(null);
      fire.draw(wx * k, (H - wy) * k, px * k, cloud, side, s.calm);
    }
    kit.onto(null);
    under.draw(pages(s), W, H, s.sharp);
    if (h1) h1.style.setProperty('--ink-left', 0);
  }
  // the box of this lantern in the window, for what is behind it
  function mine() {
    if (pose.at[1] < 1.3) return [0, 0, 9, 9];
    const n = eye.rows.map((r) => (p) => r[0] * p[0] + r[1] * p[1] + r[2] * p[2] + r[3]),
      seen = (p) => [n[0](p) / n[3](p), n[1](p) / n[3](p)];
    const front = pose.at[1] - 1,
      side = Math.asin(1 / pose.at[1]),
      [, low] = seen([0, FOOT, front < 2 ? 0 : 1]),
      [, high] = seen([0, HEAD, 0]);
    const wide = Math.tan(side) / eye.across;
    return [0, (low + high) / 2, wide, Math.abs(high - low) / 2];
  }
  function crewOf(s) {
    const { t, u } = s;
    return [
      { name: 'botch', side: -0.25, deep: 0.16, size: 1.4, time: t, arms: [[0.4, 0.5], [1.1, 0.8]], hold: { what: 'fan', turn: 1.1 + 0.3 * Math.sin(t * 5) }, look: [0.8, 0] },
      { name: 'fetch', side: 0.27, deep: 0.1, size: 1.4, time: t, look: [0.4, -0.6], sit: 1 },
    ]; // prettier-ignore
  }
  await drive(gl, canvas, plan);
}
