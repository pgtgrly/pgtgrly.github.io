/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fuse, the bang, and what comes of it.
import { now } from './now.js';
import { apps } from '../apps.js';
import { game, after } from '../speller.js';
import { soft, TAU, hex } from '../spray/gl.js';
import { W, H, small, $, still, any, say } from './room.js';
import { snap, under, known, drawn, hand } from './sheets.js';
import { bomb, bits } from './alive.js';
import { lay, base, forget } from './layers.js';
import { blankSheet, fill } from './stuck.js';
import { waiting } from './time.js';
import { squeeze, printing } from './stencil.js';
import { tear, pasteUp } from './posters.js';
import { crew } from './crew.js';
import { note, chip, dust1 } from './strokes.js';

export const star = () => [
    now.B.disc[0] + (15 / 32) * now.B.disc[2],
    now.B.disc[1] - (16.5 / 32) * now.B.disc[2],
  ],
  button = $('[data-do="bomb"]');
export function fuse(dt) {
  bomb.t += dt;
  const [x, y] = star();
  const e = bomb.t / 1.9;
  for (let i = 0; i < 3 + e * 5; i++) {
    const a = any() * TAU,
      v = (140 + any() * 420) * (small ? 0.55 : 1) * (0.7 + e * 0.6);
    bits.push({
      x,
      y,
      r: small ? 5 : 8,
      vr: -4,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 120,
      g: 620,
      rgb: [1.5, 0.82, 0.28],
      hot: 1,
      a: 1,
      life: 0.25 + any() * 0.45,
    });
  }
  dust1(x, y - 6, 12, 60, [0.75, 0.72, 0.7], 0.35, 1.1);
  now.flashy = (0.16 + 0.22 * any()) * (0.6 + e);
  now.shake = Math.max(now.shake, e * e * 3);
  if (bomb.t > 1.9) bang();
}
function bang() {
  bomb.on = 2;
  bomb.r = still ? 0 : 1;
  bomb.R = now.B.disc[2] * (small ? 1.75 : 1.95);
  now.flashy = still ? 0 : 1.7;
  now.shake = still ? 0 : 20;
  say.bang();
  const [x, y, r] = now.B.disc,
    C = ['#ff5a1f', '#f4f0e6', '#121216', '#9fd3e8', '#16b8b0', '#1c379f', '#d8ccb1'];
  hand.walls[1] = [];
  hand.save();
  blankSheet(1);
  drawn[1] = 1;
  now.all = false;
  crew.since = 0;
  button.textContent = 'Paint it again';
  if (still) {
    bomb.r = bomb.R;
    drawn[1] = null;
    fill(1);
  } else {
    tear(2.5);
    for (let i = 0; i < (soft ? 46 : 110); i++) {
      const a = any() * TAU,
        k = Math.sqrt(any()) * r;
      chip(
        x + Math.cos(a) * k,
        y + Math.sin(a) * k,
        hex(C[Math.floor(any() * C.length)]),
        560,
        8 + any() ** 2 * 44,
      );
    }
    for (let i = 0; i < 16; i++)
      dust1(x + (any() - 0.5) * r, y + (any() - 0.5) * r, r * 0.35, 260, [0.62, 0.55, 0.48], 0.34, 1.8);
    pasteUp(1.5, 0.24, 3);
    note(
      'The wall is back to brick' + (after && apps.app === game ? `, and the letters spell ${after}.` : '.'),
    );
  }
  known[2] = 0;
  now.dirty = true;
}
export function bombs() {
  if (now.piece !== 1 || now.Q < 1) return;
  if (printing()) {
    squeeze(true);
    now.dirty = true;
    forget(1);
    return;
  }
  if (bomb.on === 1) return;
  if (bomb.on === 2) {
    if (waiting('paste')) return;
    base(1);
    if (!still) {
      snap.size(W * now.S, H * now.S);
      lay(snap, under[1], 1, 1.1);
      now.replay = { q: 0 };
    }
    bomb.on = 0;
    bomb.r = 0;
    bomb.t = 0;
    drawn[1] = null;
    known[2] = 0;
    now.dirty = true;
    button.textContent = 'Light the fuse';
    return;
  }
  if (still) bang();
  else {
    bomb.on = 1;
    bomb.t = 0;
  }
}
