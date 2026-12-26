/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the visitor’s hand does to the wall.
import { now } from './now.js';
import { TAU, hex } from '../spray/gl.js';
import { after } from '../words.js';
import { FAT } from '../spray/letters.js';
import { PAINTS } from '../spray/tins.js';
import { W, H, small, $, any, touch, say } from './room.js';
import { drawn, hand } from './sheets.js';
import { bomb, mouse, bits } from './alive.js';
import { get, base, forget } from './layers.js';
import { stick, pour, blankSheet, fill, letter } from './stuck.js';
import { pens } from './time.js';
import { again } from './posters.js';

export const wallOf = () => (hand.walls[now.piece] ||= []),
  ready = () => {
    base(now.piece);
    fill(now.piece);
    if (!drawn[now.piece]) {
      blankSheet(now.piece);
      drawn[now.piece] = 1;
    }
  },
  X = (x) => Math.round((x / W) * 1e4),
  Y = (y) => Math.round((y / now.B.ground) * 1e4),
  note = (s) => {
    $('#say').textContent = s;
  };
export function paint(dt) {
  hand.rain = now.air.rain > 0.5;
  mouse.tilt += ((mouse.x - mouse.lx || 0) * 0.004 - mouse.tilt) * Math.min(1, dt * 10);
  mouse.lx = mouse.x;
  mouse.shake = Math.max(0, (mouse.shake || 0) - dt);
  if (mouse.down && !now.peeling && now.Q >= 1) {
    const s = mouse.stroke;
    if (s) {
      hand.load = Math.max(0, hand.load - (hand.cap < 2 ? dt * 0.055 : 0));
      const weak = hand.load < 0.22 && hand.cap < 2,
        k = weak ? (any() < 0.45 ? 0 : 0.55) : 1;
      mouse.spray = k;
      if (weak && !hand.told) {
        hand.told = 1;
        note('The can is losing pressure. Shake it.');
        $('[data-do="shake"]').classList.add('call');
      }
      if (weak && any() < 0.2) say.spit();
      if (k) {
        ready();
        hand.dab(s, mouse.px, mouse.py, mouse.x, mouse.y, Math.min(dt, 0.12), any, k);
        const n = s.p.length;
        if (n < 3 || Math.hypot(X(mouse.x) - s.p[n - 3], Y(mouse.y) - s.p[n - 2]) > 25 || s.p[n - 1] > 180)
          s.p.push(X(mouse.x), Y(mouse.y), Math.round(dt * 1000));
        else s.p[n - 1] += Math.round(dt * 1000);
      }
    }
    mouse.px = mouse.x;
    mouse.py = mouse.y;
  } else mouse.spray = 0;
  say.spray(mouse.spray, hand.cap, hand.far);
  say.air(now.air.rain, now.lamp * now.air.top);
  if (hand.runs.length) hand.flow(Math.min(dt, 0.06));
  if (hand.out.length) {
    ready();
    pour(now.piece);
    const b = hand.box;
    if (b)
      now.patch = now.patch
        ? [
            Math.min(now.patch[0], b[0]),
            Math.min(now.patch[1], b[1]),
            Math.max(now.patch[2], b[2]),
            Math.max(now.patch[3], b[3]),
          ]
        : [...b];
    hand.box = null;
    forget(now.piece);
  }
}
export function done() {
  if (!mouse.down) return;
  mouse.down = false;
  mouse.stroke = null;
  hand.save();
}
export function flakeOff(x, y) {
  ready();
  const r = (small ? 78 : 130) * hand.k * (0.8 + any() * 0.5),
    s = { k: 9, c: 0, f: 0, p: [X(x), Y(y), Math.round(((r * 2) / W) * 1e4)] };
  stick(now.piece, now.art, [0, 0, 1, 1], x, y, r * 2, r * 2, 0, { kind: 1, seed: (s.p[0] % 97) / 97 });
  wallOf().push(s);
  now.patch = null;
  now.dirty = true;
  forget(now.piece);
  const p = get(now.piece),
    C = [...p.can, '#d8ccb1'];
  for (let i = 0; i < 12; i++)
    chip(
      x + (any() - 0.5) * r,
      y + (any() - 0.5) * r,
      hex(C[Math.floor(any() * C.length)]),
      60,
      9 + any() * 20,
    );
  say.scrape();
  hand.save();
}
export const chip = (x, y, rgb, v, s) => {
  const a = any() * TAU,
    w = v * (0.3 + any());
  bits.push({
    x,
    y,
    vx: Math.cos(a) * w,
    vy: Math.sin(a) * w - v * 0.4,
    a: any() * 6,
    va: (any() - 0.5) * 14,
    f: any() * 6,
    vf: (any() - 0.5) * 22,
    s: s * (small ? 0.7 : 1),
    n: Math.floor(any() * 4),
    rgb,
    life: 9,
    floor: now.B.ground + any() * (H - now.B.ground) * 0.5 + 4,
  });
  if (bits.length > 220) bits.shift();
};
export const dust1 = (x, y, r, v, rgb, a, life = 1.4) => {
  const g = any() * TAU,
    w = v * any();
  bits.push({ x, y, r, vr: r * 1.5, vx: Math.cos(g) * w, vy: Math.sin(g) * w, rgb, a, life });
};
export function type(ch) {
  ready();
  const z = small ? 52 : 92 * now.B.scale,
    p = (pens[now.piece] ||= (() => {
      const on = mouse.seen && !touch && mouse.y < now.B.ground - z * 0.4 && mouse.y > z * 0.5;
      return on
        ? { x0: mouse.x, x: mouse.x, y: mouse.y }
        : { x0: W * 0.06 + z * 0.5, x: W * 0.06 + z * 0.5, y: now.B.ground - z * 0.75 - (small ? 46 : 52) };
    })());
  if (p.x > W - z * 0.6) {
    p.x = p.x0 = Math.min(p.x0, W * 0.5);
    p.y = p.y + z * 1.02 > now.B.ground - z * 0.4 ? z : p.y + z * 1.02;
  }
  const s = { k: 8, c: hand.colour, f: 0, t: ch, p: [X(p.x), Y(p.y), Math.round((z / W) * 1e4)] };
  wallOf().push(s);
  letter(now.piece, s);
  now.dirty = true;
  forget(now.piece);
  for (let i = 0; i < 5; i++) dust1(p.x, p.y, z * 0.5, 60, hex(PAINTS[s.c][1]), 0.35, 0.5);
  p.x += ((z * FAT[ch].w) / 100) * 0.98;
  p.word = ((p.word || '') + ch).slice(-8);
  say.slap();
  // whoever types the whole word gets the late letters without a bang
  if (now.piece === 1 && after && p.word.endsWith(after) && !bomb.r && !now.all) {
    now.all = true;
    again();
  }
  clearTimeout(p.save);
  p.save = setTimeout(() => hand.save(), 400);
}
