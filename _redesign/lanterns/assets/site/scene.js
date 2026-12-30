/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Inside a paper lantern: one flame, a wheel that its hot air turns, and the shadows of what hangs on that wheel.
import { card } from './stage/card.js';
import { ahead } from './stage/ahead.js';
import { flight } from './stage/flight.js';
import { level } from './stage/levels.js';
import { surface } from './surface.js';
import { nameRows } from './words.js';
import { clip, ease, mix, min, max } from './paintbox.js';
import { drive } from './drive.js';
import { way, eyeOf, onWall } from './path.js';
import { wall, WICK } from './size.js';
import { room } from './room.js';
import { cuts } from './cuts.js';
import { cloudTile, paperTile } from './grain.js';
import { flame } from './flame.js';
import { wheel } from './wheel.js';

const OPENING = 3.2; // seconds, until the name has burnt through
const noise = (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name }));
const canvas = document.querySelector('canvas.world');
const held = new URLSearchParams(location.search).has('u');
if (await surface(canvas, { colour: false, preserveDrawingBuffer: held }))
  start().catch((error) => {
    document.documentElement.classList.remove('lit', 'developing');
    console.error(error);
  });

async function start() {
  const gl = canvas.getContext('webgl2'),
    kit = card(gl),
    how = level.now === 'full' ? 'full' : 'light';
  const shell = room(kit, how),
    map = cuts(kit, how),
    fire = flame(kit),
    ring = wheel(kit, how),
    clouds = cloudTile(kit);
  await kit.ready();
  const next = ahead();
  const made = next.add(() => paperTile(kit), { at: 0 });
  await next.hurry();
  const paper = await made,
    cloud = clouds();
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
      pad = min(W * 0.045, 40),
      wide = f.w > f.h * 2.6,
      rows = wide ? [nameRows.filter(Boolean).join(' ')] : nameRows.filter(Boolean);
    const edge = (x) => {
      let a = 0,
        b = 1.5;
      for (let i = 0; i < 30; i++) {
        const m = (a + b) / 2;
        if (e.dot(wall(m, 0.5))[0] < x) a = m;
        else b = m;
      }
      return a;
    };
    const reach = edge(f.x + f.w - pad),
      top = onWall(e, W / 2, f.y + f.h * 0.06)[1],
      foot = onWall(e, W / 2, f.y + f.h)[1];
    const width = rows.map((row) => [...row].length);
    const most = Math.max(...width);
    const box = (top - foot) / (rows.length + (rows.length - 1) * 0.2);
    map.name(rows, (i, x, y) => {
      const size = min((reach * 2) / (most * 0.98), box);
      const long = rowsWide[i] * size;
      return [x * size - long / 2, top - (i * 1.2 + y) * box, size];
    });
  }
  let rowsWide = [];

  const plan = {
    size(s) {
      rowsWide = [4.9, 3.75, 9];
      if (s.W > s.H) rowsWide = [9];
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
      fire.hot += (min(1, Math.abs(s.speed) * 0.5) - fire.hot) * (1 - Math.exp(-dt * 3));
      fire.step(dt);
      ring.step(dt);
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
  function pages(s) {
    const out = [];
    for (const e of document.querySelectorAll('.words, .way .aside')) {
      const r = e.getBoundingClientRect();
      if (r.bottom < 0 || r.top > s.H) continue;
      const dark = e.closest('.flame, .tray, .night, .longer');
      out.push([r.left, r.top, r.right, r.bottom, dark ? -1 : 1]);
    }
    const list = out.slice(0, 2);
    while (list.length < 2) list.push([0, 0, 1, 1, 0]);
    return { page: list.flatMap((p) => p.slice(0, 4)), plain: list.map((p) => p[4]) };
  }
  function draw(s) {
    const { W, H, t } = s;
    ring.draw();
    kit.onto(null);
    gl.disable(gl.BLEND);
    const values = {
      eye: eye.at,
      front: eye.front,
      right: eye.right.map((v) => v * eye.across),
      up: eye.up.map((v) => v * eye.high),
      flame: fire.middle,
      fire: [fire.light, 0.045 * (0.7 + 0.5 * fire.power), 9, fire.hot],
      spin: [t * 0.05, ring.fine, s.u > 3.4 ? 1 : 0, 0],
      burn: [1, 0, 1, 0],
      seen: [W, H, (2 * eye.across) / W, t],
      ring: ring.ring,
      stand: ring.stand,
      cuts: map.map,
      paper,
      cloud,
      ...pages(s),
    };
    shell.draw(values);
    const [x, y, d] = eye.dot(WICK);
    if (d > 0) {
      const k = s.sharp,
        px = (W / 2 / (eye.across * d)) * k;
      const side = fire.lean[0] * eye.right[0] + fire.lean[1] * eye.right[2];
      kit.onto(null);
      fire.draw(x * k, (H - y) * k, px, cloud, side, s.calm);
    }
    if (h1) h1.style.setProperty('--ink-left', 0);
  }
  await drive(gl, canvas, plan);
}
