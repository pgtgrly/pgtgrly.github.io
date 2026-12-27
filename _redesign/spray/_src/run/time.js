/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One step of time.
import { now } from './now.js';
import { clamp, hex } from '../spray/gl.js';
import { PAINTS } from '../spray/tins.js';
import { CAPS } from '../spray/can.js';
import { W, H, root, q, still, pinned, stops, signs, N } from './room.js';
import { known, hand } from './sheets.js';
import { bomb, mouse, bits, papers, snail } from './alive.js';
import { get } from './layers.js';
import { mixAir } from './air.js';
import { paint, done } from './strokes.js';
import { fuse } from './bang.js';
import { step as crewStep } from './crew.js';

export const tall = () => stops[1].offsetTop - stops[0].offsetTop || H,
  goal = () => (pinned ? clamp(+q.get('u') || 0, 0, N - 1) : clamp(scrollY / tall(), 0, N - 1)),
  SHOW = [0.38, 0.4, 0.4, 0.4, 0.4, 0.93];
export let intro = still || pinned ? 1.1 : 0.78,
  shown = -2;
// what is to happen a little later, each thing under a name so that it can be called off
let queue = [];
export const later = (name, at, f) => queue.push({ name, at, f }),
  waiting = (name) => queue.some((j) => j.name === name),
  cancel = (name) => {
    queue = queue.filter((j) => j.name !== name);
  };
export const pens = {};
export function place() {
  const p0 = now.piece,
    q0 = now.Q;
  const i = Math.max(0, Math.ceil(now.pos - 1e-5));
  now.piece = i;
  const f = i ? now.pos - i + 1 : 1;
  now.Q = now.replay && i === 1 ? now.replay.q : i ? (f >= 0.9999 ? 1.1 : f) : intro;
  if (now.piece !== p0) {
    hand.runs.length = hand.out.length = 0;
    done();
  }
  if (now.piece !== p0 || now.Q !== q0) now.dirty = true;
  const s = now.Q >= SHOW[i] ? i : now.Q < 0.05 && i ? i - 1 : -1;
  if (s !== shown && !now.plain) {
    shown = s;
    signs.forEach((e, k) => e.classList.toggle('on', k === s));
    const day = [0, 1, 5].includes(s) || (s < 0 && [0, 1, 5].includes(i));
    root.style.setProperty('--top', day ? '#17161c' : '#f7efdf');
    root.style.setProperty('--top-glow', day ? '#f3eee2' : '#2b2338');
  }
}
export function step(dt, real = dt) {
  now.t += still ? 0 : dt;
  const g = goal(),
    d = g - now.pos,
    far = Math.abs(d);
  if (still || pinned) {
    now.pos = g;
  } else {
    const r = (d > 0 ? (far > 1.15 ? 1.5 : 0.4) : far > 1.15 ? 2 : 0.95) * real;
    now.pos = far <= r ? g : now.pos + Math.sign(d) * r;
    if (d) now.replay = null;
  }
  if (intro < 1.1) intro = Math.min(1.1, intro + dt * 0.12);
  if (now.replay) {
    now.replay.q += dt * 0.42;
    if (now.replay.q >= 1) {
      now.replay = null;
      known[2] = 0;
    }
  }
  place();
  now.air = mixAir(now.pos);
  now.flick =
    now.air.top > 0.15 && now.air.top < 0.97 && !still
      ? Math.sin(now.t * 47) * Math.sin(now.t * 31) > 0.15
        ? 0.85
        : 0.1
      : !still && now.air.top > 0.9 && Math.sin(now.t * 0.37) > 0.994
        ? 0.5
        : 0;
  for (const j of queue) j.at -= dt;
  const due = queue.filter((j) => j.at <= 0);
  queue = queue.filter((j) => j.at > 0);
  due.forEach((j) => j.f());
  if (bomb.on === 1) fuse(dt);
  if (bomb.on === 2 && bomb.r < bomb.R) {
    bomb.r = Math.min(bomb.R, bomb.r + (dt * bomb.R) / 0.13);
    now.dirty = true;
  }
  now.shake *= Math.exp(-dt * 7);
  now.flashy *= Math.exp(-dt * 5.5);
  if (now.shake < 0.1) now.shake = 0;
  if (!still) {
    snail.x += dt * 0.0021;
    if (snail.x > 1.04) snail.x = -0.04;
    const x = snail.x * W;
    if (now.piece && now.Q > 0.12 && now.Q < 0.34 && d > 0 && snail.by !== now.piece) {
      snail.by = now.piece;
      dye(get(now.piece).A.ways[0].rgb);
    }
    if (
      mouse.down &&
      !now.peeling &&
      mouse.spray > 0.1 &&
      Math.hypot(mouse.x - x, mouse.y - now.B.ground + 16) < CAPS[hand.cap][1] * hand.k * 0.8 &&
      hand.cap < 2
    )
      dye(hex(PAINTS[hand.colour][1]));
  }
  for (const b of bits) {
    b.life -= dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.r) {
      b.r += b.vr * dt;
      b.vx *= 1 - dt * 1.6;
      b.vy = b.vy * (1 - dt * 1.6) + (b.g || 0) * dt;
    } else if (!b.rest) {
      b.vy += 1250 * dt;
      b.a += b.va * dt;
      b.f += b.vf * dt;
      if (b.y > b.floor) {
        b.y = b.floor;
        b.rest = 1;
        b.vx = b.vy = 0;
        b.f = 0;
        b.life = Math.min(b.life, 5);
      }
    }
  }
  for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life <= 0) bits.splice(i, 1);
  for (const p of papers) {
    p.vy += (p.vy < 260 ? 900 : 0) * dt;
    p.x += p.vx * dt + Math.sin(now.t * 5 + p.w) * 60 * dt;
    p.y += p.vy * dt;
    p.a += p.va * dt;
    p.f = (p.f || 0) + p.vf * dt;
  }
  for (let i = papers.length - 1; i >= 0; i--) if (papers[i].y > H + 200) papers.splice(i, 1);
  paint(dt);
  crewStep(dt);
  if (Math.abs(d) < 1e-4) now.idle += dt;
  else now.idle = 0;
}
const dye = (c) => {
  const h =
    '#' +
    c
      .map((v) =>
        Math.round(clamp(v) * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('');
  if (h === snail.c) return;
  snail.c = h;
  try {
    localStorage.setItem('spray-snail', h);
  } catch {}
};
