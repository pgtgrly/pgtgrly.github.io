/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The featured game's own things: its letters in a rack, the late ones on Fetch's back, and its penguin, who sorts them.
// A game without letters has no rack, and one without a penguin has none of him.
import * as T from '../kit/three.min.js';
import { TAU, clamp, mix, smooth } from '../kit/shape.js';
import { printed } from '../kit/press.js';
import { V, at, ball, box, can, join, mesh } from '../kit/geo.js';
import { before, guest, tiles as letters } from '../speller.js';
import { penguin } from '../parts/dolls.js';
import { small } from '../parts/enamel.js';
import { W0 } from '../clock/stuffs.js';
import { phone, r, tall } from '../clock/page.js';
import { playAt } from '../clock/sound.js';
import { AT, R } from './set.js';
import { pt } from './props.js';

const { k } = AT;
const few = Math.min(1, 5 / Math.max(1, letters.length)); // five tiles at full size, or more of them smaller
const q = 0.285 * k * few;
const gap = 0.305 * k * few;
const wide = 1.62 * k;
export const right = AT.rack + wide / 2; // where the rack ends

/* all of it stands on one long tray, so that it can be drawn off to the left */
export const tray = new T.Group();
R.g.add(tray);
const fizz = guest === 'fizz' ? penguin(W0) : null;
if (fizz) {
  fizz.g.position.set(AT.fizz, 0, -0.72);
  fizz.g.scale.setScalar(AT.fs);
  tray.add(fizz.g);
}
const lever = mesh(pt(ball(0.065, 16, 12), '#a3231a', 0.3), W0);
const foot = AT.rack - wide / 2 + 0.06;
lever.position.set(foot - 0.03, 0.74 * k, -0.42);
if (letters.length)
  tray.add(
    lever,
    mesh(
      join([
        pt(at(box(wide, 0.1 * k, 0.46 * k, 0.03), AT.rack, 0.3 * k, -0.72), '#fff'),
        pt(at(box(wide - 0.12, 0.26 * k, 0.36 * k, 0.03), AT.rack, 0.13 * k, -0.72), '#5aa7d8'),
        pt(at(can(0.022, 0.022, 0.5 * k, 10), foot, 0.48 * k, -0.42, 0, 0, 0.12), '#d8a548', 0.3, 1),
      ]),
      W0,
    ),
  );
const face = (letter, paper) =>
  printed(phone ? 128 : 256, phone ? 128 : 256, (x, W) => {
    x.fillStyle = paper;
    x.fillRect(0, 0, W, W);
    small(x, letter, W / 2, W * 0.515, W * 0.56, { width: W * 0.117, color: '#17305f' });
  });
export const tiles = letters.map(({ letter, i, late }) => {
  const color = late ? '#ffcf4d' : '#fffdf6';
  const enamelled = { roughness: 0.3, clearcoat: 0.8 };
  const g = new T.Group();
  g.add(mesh(box(q, q, 0.12 * k, 0.035 * k), new T.MeshPhysicalMaterial({ color, ...enamelled })));
  const front = mesh(
    new T.PlaneGeometry(q * 0.86, q * 0.86),
    new T.MeshPhysicalMaterial({ map: face(letter, color), ...enamelled }),
  );
  front.position.z = 0.0615 * k;
  g.add(front);
  tray.add(g);
  // on: 'rack', 'back' (Fetch has it), 'fly' or 'loose'; slot: its place in the rack
  return {
    g,
    i,
    late,
    on: 'rack',
    slot: i,
    t: 9,
    d: 1,
    up: 0,
    turn: 0,
    a: V(),
    b: V(),
    v: V(),
    w: 0,
    land: 9,
    from: 0,
  };
});

const row = { all: 0, joy: 0, pull: 0, mess: -1, asked: 0 };
const place = (slot, o) =>
  o.set(
    AT.rack + (slot - mix(before.length - 1, letters.length - 1, row.all) / 2) * gap,
    0.35 * k + q / 2,
    -0.66,
  );
const fly = (e, slot, wait, d, up, turn) => {
  e.a.copy(e.g.position);
  e.from = e.g.rotation.z;
  Object.assign(e, { on: 'fly', slot, t: -wait, d, up, turn });
};
const full = () => tiles.length > 0 && tiles.every((e) => e.on === 'rack');
export const busy = () => row.mess >= 0;
export const loaded = () => tiles.some((e) => e.on === 'back');

// each time the front comes down it starts over: the first word in the rack, the rest on their way
export function restart() {
  Object.assign(row, { all: tiles.some((e) => e.late) ? 0 : 1, joy: 0, pull: 0, mess: -1, asked: 0 });
  for (const e of tiles) {
    Object.assign(e, { slot: e.i, on: e.late ? 'back' : 'rack', land: 9 });
    e.g.rotation.z = 0;
  }
}
// the late ones are delivered by the bang; a word that is already whole is blown to bits
export function blow() {
  if (loaded()) {
    for (const e of tiles) if (e.late) fly(e, e.i, (e.i - before.length) * 0.14, 1.25, tall ? 0.3 : 0.7, 2);
  } else if (full()) {
    row.mess = 0;
    for (const e of tiles) {
      e.on = 'loose';
      e.v.set((r() - 0.5) * 3.4 - (tall ? 0 : 0.8), (tall ? 2 : 3.2) + r() * 2, 0.5 + r() * 0.9);
      e.w = (r() - 0.5) * 22;
    }
  }
}
export function tug() {
  row.pull = 1;
  row.joy = Math.max(row.joy, 0.9);
  playAt('latch', R.x);
}
// with everything standing still, a click puts them in their places, or back
export function swap() {
  for (const e of tiles) if (e.late) e.on = e.on === 'back' ? 'rack' : 'back';
  row.all = loaded() ? 0 : 1;
}

// he puts the letters back in a muddle, looks at them, and pulls his lever
function tidy(dt) {
  row.mess += dt;
  const n = tiles.length;
  const half = Math.ceil(n / 2);
  if (row.mess > 1.9 && !row.asked) {
    row.asked = 1;
    tiles.forEach((e, i) => fly(e, i % 2 ? i >> 1 : n - half + (i >> 1), i * 0.12, 0.6, 0.5, 0));
  }
  if (row.mess > 3.7 && row.asked === 1) {
    row.asked = 2;
    row.pull = 1;
    playAt('latch', R.x);
    tiles.forEach((e, i) => fly(e, i, 0.25 + i * 0.05, 0.55, 0.42, i % 2 ? 1 : 0));
  }
  if (row.mess > 4.6) Object.assign(row, { mess: -1, asked: 0, joy: 1.5 });
}
function tumble(e, dt) {
  const p = e.g.position;
  const lim = R.w / 2 - q * 0.6;
  e.v.y -= 9 * dt;
  p.addScaledVector(e.v, dt);
  e.g.rotation.z += e.w * dt;
  if (Math.abs(p.x) > lim) {
    p.x = clamp(p.x, -lim, lim);
    e.v.x *= -0.5;
  }
  if (p.y < q / 2 + 0.02 && e.v.y < 0) {
    p.y = q / 2 + 0.02;
    if (e.v.y < -1) playAt('tap', R.x + p.x);
    e.v.set(e.v.x * 0.6, Math.abs(e.v.y) * 0.42 < 0.7 ? 0 : -e.v.y * 0.42, e.v.z);
    e.w *= e.v.y ? 0.45 : 0;
  }
  p.z = Math.min(p.z, 0);
  if (p.z >= 0) e.v.z *= -0.3;
}
function sail(e, dt) {
  e.t += dt;
  const f = clamp(e.t / e.d);
  const s = f * f * (3 - 2 * f);
  e.g.position.lerpVectors(e.a, e.b, s);
  e.g.position.y += Math.sin(f * Math.PI) * e.up;
  e.g.position.z += Math.sin(f * Math.PI) * 0.5;
  e.g.rotation.z = mix(e.from, Math.round(e.from / TAU) * TAU + e.turn * TAU, s);
  if (f < 1) return;
  Object.assign(e, { on: 'rack', land: 0 });
  e.g.rotation.z = 0;
  playAt('tap', R.x + e.b.x);
  if (full() && row.mess < 0) row.joy = 1.6;
}
// back: where Fetch carries them, or null; t: his step, for the wobble
export function sort(dt, back, t, frozen) {
  row.all += ((loaded() ? 0 : 1) - row.all) * (frozen ? 1 : Math.min(1, dt * 4));
  if (row.mess >= 0) tidy(dt);
  let pile = 0;
  for (const e of tiles) {
    if (e.on === 'back') {
      e.g.position.set(
        back.x + Math.sin(t * 9 + pile) * 0.01 * pile,
        back.y + q * (0.52 + pile * 1.02),
        back.z,
      );
      e.g.rotation.z = Math.sin(t * 9 + pile * 0.7) * 0.05 + (pile % 2 ? 0.05 : -0.04);
      pile++;
    } else if (e.on === 'loose') tumble(e, dt);
    else {
      place(e.slot, e.b);
      if (e.on === 'fly') sail(e, dt);
      else {
        e.land += dt;
        e.g.position.copy(e.b);
        e.g.position.y +=
          Math.abs(Math.sin(e.land * 11)) * Math.exp(-e.land * 6) * 0.1 +
          (row.joy > 0 ? Math.max(0, Math.sin((1.6 - row.joy) * 9 - e.slot * 0.7)) * 0.1 : 0);
      }
    }
  }
  row.joy = Math.max(0, row.joy - dt);
  row.pull = Math.max(0, row.pull - dt * 1.4);
  lever.position.y = 0.74 * k - smooth(0, 0.6, row.pull) * 0.14;
}
// what the penguin makes of it. oh: he has just been startled; look: something is coming
export function watch(t, oh, look) {
  if (!fizz) return;
  const { joy, pull, mess, asked } = row;
  const glad = joy > 0;
  const up = oh || (mess >= 0 && mess < 3.6);
  fizz.R.rotation.z = 0.5 + smooth(0, 0.5, pull) * 1.2 + (glad ? Math.sin(t * 16) * 0.5 : 0) + (up ? 1.5 : 0);
  fizz.L.rotation.z = -0.35 - (glad ? 0.7 + Math.sin(t * 16) * 0.5 : 0) - (up ? 1.6 : 0);
  fizz.g.position.y = glad ? Math.abs(Math.sin(t * 8)) * 0.12 : 0;
  fizz.g.rotation.z = Math.sin(t * 1.7) * 0.03 + (asked === 1 ? 0.22 * smooth(2.6, 3, mess) : 0);
  fizz.g.rotation.y = 0.35 + (look ? 0.35 : 0);
}
