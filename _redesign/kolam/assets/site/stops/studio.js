/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio: its bomb, the picture of one of its apps, its robot and its dog, and what happens when somebody lights the fuse. The blast
// takes the flour with it, and what comes back is longer than it was: the word, and the dog.
import { apps } from '../apps.js';
import { speller, tiles } from '../speller.js';
import { $, $$, still, raw, POWDER, WHITE, mix } from '../page.js';
import { every, flour, F, air, puff, time, phone } from '../stage.js';
import { live } from '../live.js';
import { on } from '../line/place.js';
import { letters, line1, figure, radial } from '../line/pour.js';
import * as K from '../line/knot.js';
import { Line } from '../floor/flour.js';
import { T, V } from '../floor/things.js';
import { lamp } from '../floor/lamps.js';
import { scare } from '../animals/sparrows.js';
import { sound } from '../voice.js';
import { poke } from '../tick.js';
import { bomb, ring, pourPicture, sweep } from './picture.js';
import { mark, yard } from './clean.js';
import { layBoard, board, boardBox, clearBoard } from './board.js';
import { beams } from '../floor/pools.js';
import { crew, gather } from '../duo/crew.js';
import { work } from '../duo/work.js';
import { lengthen, scatter, say } from '../duo/stand.js';
import { jumpTo, land } from '../duo/leap.js';

const BURN = 1.9, // seconds from the lamp to the bomb
  WAVE = 0.42; // and from the bomb to the edge of the yard
const LATE = Math.min(5, tiles.filter((t) => t.late).length || 2); // how much longer the dog gets
const fire = { state: 'ready', s: 0, t: 0, wave: 0, lamps: [], n: 0 };
let button, row;

export function studio(p) {
  const o = live.plan.o,
    U = live.U,
    r = phone() ? 0.03 : 0.044,
    box = { x: p.x + o.mark.x * U, z: p.y + o.mark.z * U, w: o.mark.r * 2 * U };
  fire.p = p;
  const [x0, x1] = [p.x + o.yard.x0 * U, p.x + o.yard.x1 * U],
    [z0, z1] = [p.y + o.yard.z0 * U, p.y + o.yard.z1 * U];
  // The sideways screen is just tall enough for the heading.
  // Keep real type there so the site links can see it and move aside.
  if (!phone() && !o.flat) letters(p, $('h2', p.el), { wait: 0.1 });
  Object.assign(bomb, { x: box.x, z: box.z, r: box.w / 2 });
  // on a phone the lamp stands where it covers nobody: between the robot and the picture, or above the picture
  fire.home = o.beside
    ? [x1 - U * 0.4, z0 + U * 0.3]
    : o.tall
      ? [mix(x0, x1, 0.55), z0 + U * 0.5]
      : [x0 + U * 0.45, z0 + U * 0.35];
  fire.lamps = [lamp(...fire.home, { turn: 0.9, r })];
  if (!phone())
    for (const s of [-1, 1])
      fire.lamps.push(
        lamp(p.x + live.plan.X * U * 0.99, p.y + live.plan.Z * U * 0.94 * s, {
          turn: s < 0 ? -0.7 : -2.4,
          r,
        }),
      );
  // the two of them are lit as well as the words are. On a phone the lamp is near enough
  if (!o.tall) beams.add({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0 - U, h: z1 - z0 - U, el: 'yard' });
  fire.state = 'ready';
  yard.clear = null;
  layBoard(p);
  setOut(p, box);
}
function setOut(p, box = { x: bomb.x, z: bomb.z, w: bomb.r * 2 }) {
  land();
  ring(p, box);
  gather(p);
  work.job = null;
  pourPicture(p, apps.app, { wait: 0.3 });
  if (speller && apps.app === speller) fuse(p);
  row = apps.app === speller && speller ? boardBox() : null;
  if (row) board(p, false, { wait: 0.2 });
  if (button) button.textContent = 'Light the fuse';
}
// a trail of powder from the cap of the bomb to a lamp
function fuse(p) {
  const [cx, cz] = bomb.cap,
    [lx, lz] = fire.home,
    U = live.U * Math.min(1, Math.abs(cx - lx) / live.U / 3), // the bends get smaller when there is little room
    s = Math.sign(cx - lx) || 1,
    P = [
      [cx, cz],
      [cx - s * U * 0.35, cz - U * 0.5],
      [mix(cx, lx, 0.3), lz + U * 0.25],
      [mix(cx, lx, 0.5), lz + U * 0.75],
      [mix(cx, lx, 0.72), lz - U * 0.05],
      [lx + s * U * 0.75, lz + U * 0.3],
      [lx + s * U * 0.3, lz + U * 0.05],
    ],
    C = new T.CatmullRomCurve3(P.map((q) => V(q[0], 0, q[1]))),
    q = [];
  for (let i = 0; i <= 160; i++) {
    const v = C.getPointAt(i / 160);
    q.push(v.x, v.z);
  }
  fire.fuse = new Line(q, { closed: false, w: live.U * 0.15, c: raw(POWDER.yellow), seed: 6 });
  p.start(line1(fire.fuse, { kind: 'fuse', wait: 0.48, time: 0.73 }));
}

/* ---- lighting it ---- */
function light() {
  if (fire.state === 'burning' || fire.state === 'blast') return;
  if (fire.state !== 'ready') return again();
  if (!speller || apps.app !== speller) return;
  fire.state = 'burning';
  fire.s = fire.fuse.len;
  fire.t = 0;
  if (still) blast();
  else sound.play('fuse', { len: BURN });
}
// wash the yard and draw all of it once more
function again() {
  const { p } = fire;
  yard.clear();
  clearBoard(p, row);
  for (const job of p.jobs) if (!job.over) job.drop?.();
  p.jobs = [];
  for (const l of fire.lamps) l.want = 1;
  fire.state = 'ready';
  sound.play('splash');
  setOut(p);
}
function burn(dt) {
  const from = fire.s,
    t = time.value;
  fire.s = Math.max(0, fire.s - (fire.fuse.len * dt) / BURN);
  flour.to(true);
  for (let i = 0; i < 260; i++) {
    const q = fire.fuse.at(mix(fire.s, from, Math.random())),
      a = Math.random() * 6.28,
      d = Math.random() * live.U * 0.16;
    flour.add(q[0] + Math.cos(a) * d, q[1] + Math.sin(a) * d, 6, 0.8, 1, 1, 1);
  }
  flour.send();
  // the fuse is laid from the bomb to the lamp, so the flame runs back along it
  const [x, z] = fire.fuse.at(fire.s);
  live.spark = [x, 0.035, z, 0.16 + 0.1 * Math.random()];
  for (let i = 0; i < 22; i++) {
    const a = Math.random() * 6.28,
      v = 0.15 + Math.random() * 0.7;
    air.add(
      t,
      0.12 + Math.random() * 0.3,
      x,
      0.012,
      z,
      Math.cos(a) * v,
      0.3 + Math.random() * 0.9,
      Math.sin(a) * v,
      14,
      6 + Math.random() * 5,
      1.6,
    );
  }
  puff.add(t, 1.1, x, 0.02, z, 0, 0.12, -0.02, 0.6, 0.6, 0.62, 0);
  if (fire.s <= 0) blast();
}
function blast() {
  const { x, z, r } = bomb,
    t = time.value;
  if (!yard.clear) mark(fire.p);
  fire.state = 'blast';
  fire.wave = fire.t = 0;
  fire.n = 1 + Math.floor(Math.random() * 900);
  if (still) return after(0);
  F.uBang.value.set(x, z, 0, 9);
  for (const l of fire.lamps) {
    l.want = 0;
    l.told = 1;
  }
  for (let i = 0; i < 2600; i++) {
    const a = Math.random() * 6.28,
      d = Math.sqrt(Math.random()) * r,
      v = 0.4 + Math.random() * 2.6,
      c = Math.random(),
      col = c < 0.16 ? [16, 7, 1.5] : c < 0.55 ? [1, 0.34, 0.05] : [1, 0.97, 0.9];
    air.add(
      t,
      0.5 + Math.random() * 0.5,
      x + Math.cos(a) * d,
      0.01,
      z + Math.sin(a) * d,
      Math.cos(a) * v,
      0.7 + Math.random() * 2.2,
      Math.sin(a) * v,
      ...col,
    );
  }
  for (let i = 0; i < 60; i++) {
    const a = Math.random() * 6.28,
      v = 0.1 + Math.random() * 0.5;
    puff.add(
      t + Math.random() * 0.2,
      1.6 + Math.random(),
      x + Math.cos(a) * 0.05,
      0.05,
      z + Math.sin(a) * 0.05,
      Math.cos(a) * v,
      0.2 + Math.random() * 0.4,
      Math.sin(a) * v,
      0.9,
      0.86,
      0.8,
      0,
    );
  }
  sound.play('bang');
  scare(x, z, 9);
  live.jolt = 1;
  scatter();
}
// it goes out across the yard and takes the flour with it
function wave(dt) {
  const [x0, z0, x1, z1] = yard.box,
    far = Math.hypot(x1 - x0, z1 - z0),
    a = fire.wave * far,
    b = Math.min(1, fire.wave + dt / WAVE) * far;
  fire.wave = b / far;
  flour.to(true);
  const n = Math.min(26000, (((b * b - a * a) / (0.011 * 0.011)) * 4) | 0);
  for (let i = 0; i < n; i++) {
    const q = Math.random() * 6.28,
      d = Math.sqrt(mix(a * a, b * b, Math.random())),
      x = bomb.x + Math.cos(q) * d,
      z = bomb.z + Math.sin(q) * d;
    if (yard.free(x, z)) flour.add(x, z, 22, 0.92, 1, 1, 1);
  }
  flour.send();
  if (fire.wave >= 1) after(1);
}
// what is there afterwards: a pattern nobody asked for, the longer word, the longer dog
function after(slow) {
  if (!speller || apps.app !== speller) return again(); // somebody went on to another app while it burnt
  const p = fire.p,
    k = [5, 6, 7, 8, 9, 10, 12][fire.n % 7],
    g = K.wheel(k, k > 8 ? 4 : 5, fire.n * 5 + 1),
    ext = Math.max(...g.dots.map((d) => Math.hypot(...d))) + 0.6,
    colours = [
      ['yellow', 'orange', 'red'],
      ['sky', 'blue', 'violet'],
      ['yellow', 'green', 'blue'],
      ['yellow', 'pink', 'violet'],
    ][fire.n % 4];
  for (const job of p.jobs) if (!job.over) job.drop?.();
  p.jobs = [];
  yard.clear();
  clearBoard(p, row);
  flour.to();
  for (let i = 0; i < 2600; i++) {
    const a = Math.random() * 6.28,
      d = bomb.r * (1.02 + Math.abs(Math.random() + Math.random() + Math.random() - 1.5) * 1.1),
      x = bomb.x + Math.cos(a) * d,
      z = bomb.z + Math.sin(a) * d;
    if (yard.free(x, z))
      flour.add(x, z, 2.4 + Math.random() * 1.4, 0.35, ...(Math.random() < 0.45 ? [1, 0.33, 0.06] : WHITE));
  }
  flour.send();
  figure(p, g, bomb.x, bomb.z, (bomb.r * 1.02) / ext, {
    fill: radial(...colours),
    time: slow * 3 || 0.1,
    wait: slow * 0.9,
    seed: fire.n,
  });
  board(p, true, { wait: slow * 0.5, slow: slow * 2.4 });
  lengthen(LATE);
  fire.state = slow ? 'after' : 'gone';
  if (button) button.textContent = 'Draw it again';
}
every.push((dt) => {
  F.uBang.value.w *= Math.exp(-dt * 5.5);
  live.spark = null;
  if (fire.state === 'burning') burn(dt);
  else if (fire.state === 'blast') wave(dt);
  else if (fire.state === 'after') {
    fire.t += dt;
    if (fire.t > 3.4) {
      fire.state = 'gone';
      for (const l of fire.lamps) l.want = 1;
    }
  }
});

/* ---- the page ---- */
button = $('[data-do=bang]');
button?.addEventListener('click', () => {
  light();
  poke();
});
for (const b of $$('[data-who]'))
  b.addEventListener('click', () => {
    say(b.dataset.who);
    poke();
  });
apps.onFrame(({ app, d }) => {
  const p = on('studio');
  if (!fire.p || !live.after) return;
  if (!yard.clear) mark(p);
  // A new motif also replaces the wick, any burning sparks and the word.
  // Nothing queued by the previous motif can drop powder on this one.
  if (fire.state !== 'ready') {
    F.uBang.value.w = 0;
    again();
    poke();
    return;
  }
  clearBoard(p, row);
  p.drop('picture');
  p.drop('fuse');
  row = null;
  yard.clear();
  ring(p, { x: bomb.x, z: bomb.z, w: bomb.r * 2 });
  flour.copy(crew.sheet, crew.copy);
  crew.robot.sketch.box = crew.dog.sketch.box = null;
  if (speller && apps.app === speller) {
    fuse(p);
    row = boardBox();
    board(p, false);
  }
  if (still || Math.abs(live.us - 4) > 0.45) {
    land();
    sweep(-bomb.r, bomb.r);
    pourPicture(p, app, { time: 0.1 });
  } else jumpTo(app, d);
  poke();
});
