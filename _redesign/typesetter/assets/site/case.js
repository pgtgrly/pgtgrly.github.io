/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Walnut drawers and reflected sorts. The loose type pops clear of its slots and bounces on the case.
import words from './words.js';
import {
  place,
  random,
  wash,
  shadow,
  oval,
  line,
  sin,
  cos,
  PI,
  clip,
  ease,
  max,
  abs,
  mix,
} from './paintbox.js';
import { impression, seat, block, rod, nut, screw, gold, black, scratch, NIGHT } from './iron.js';

function walnut(c, w, h, seed) {
  const r = random(seed);
  c.fillStyle = wash(c, 0, 0, 0, h, '#73411e', '#bb773a', '#a15f2c', '#6d3918', '#995b2c', '#4c2712');
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 210; i++) {
    const y = r() * h,
      k = 1 + r() * 14;
    c.beginPath();
    c.moveTo(1, y);
    c.bezierCurveTo(w * 0.28, y + k * 0.42, w * 0.53, y - k * 0.55, w - 1, y + k * 0.03);
    c.strokeStyle = i % 4 ? '#38100342' : '#ffac583e';
    c.lineWidth = 0.4 + 1.3 * r();
    c.stroke();
  }
}
function drawer(row, piece) {
  const r = random(122 + row);
  const widths = [
    [3, 2, 4, 2, 1],
    [1, 3, 2, 1, 3, 2],
    [4, 3, 2, 3],
  ][row];
  return impression(784, 256, (c) => {
    c.translate(21, 16);
    shadow(c, 12, 6, 17, '#140b07ce');
    c.fillStyle = '#190e07';
    c.fillRect(0, 0, 736, 207);
    c.shadowColor = '#0000';
    walnut(c, 736, 193, 434 + row);
    block(c, 8, 7, 720, 135, 3, '#321d10', '#d3904f', 1.8);
    let x = 14;
    for (const [k, cells] of widths.entries()) {
      const w = cells * 59 - 7;
      c.fillStyle = wash(c, x, 12, x + w * 0.11, 103, '#040907', '#23140c', '#4d311b');
      c.fillRect(x, 11, w, 124);
      c.save();
      c.beginPath();
      c.rect(x, 9, w, 130);
      c.clip();
      const n = cells * 2;
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < n; i++) {
          if (r() < (k === 2 ? 0.64 : 0.18)) continue;
          const xx = x + 3 + (i * w) / n + (w / n) * 0.43,
            yy = 32 + j * 40;
          const a = (r() - 0.5) * (k === 2 ? 1.36 : 0.24);
          place(c, xx, yy, a, 0.83 + r() * 0.21, () =>
            piece(c, row * 13 + k * 4 + (i >> 1), 0, 0, 28, 42, true),
          );
        }
      c.restore();
      c.fillStyle = '#edba756b';
      c.fillRect(x - 1, 135, w + 1, 2);
      c.fillStyle = '#371a0b';
      c.fillRect(x + w, 11, 2, 126);
      x += w + 7;
    }
    rod(c, 0, 145, 736, 7, black);
    scratch(c, 5, 151, 720, 39, 354, 195 + row);
    for (const where of [40, 696]) {
      block(c, where - 30, 154, 60, 35, 7, wash(c, 0, 154, 0, 187, ...gold), NIGHT, 2);
      for (const d of [-1, 1]) screw(c, where + d * 20, 171, 4.5, where);
      nut(c, where, 170, 13, gold, where);
    }
    for (let i = 0; i < 2; i++) {
      const x = i ? 432 : 304;
      block(c, x - 13, 155, 26, 34, 5, wash(c, x - 12, 150, x + 11, 151, ...gold), NIGHT, 1.1);
      screw(c, x, 162, 5, 0.3);
    }
    line(c, 'M305 174Q305 204 368 203Q431 204 431 174', '#261305', 14);
    line(c, 'M305 173Q305 202 368 201Q431 202 431 173', wash(c, 306, 175, 431, 204, ...gold), 10);
    line(c, 'M308 175Q313 195 351 197', '#ffd18a', 1.8);
  });
}
const G = 3520,
  RESTITUTION = 0.34;
function flight(t, p) {
  if (t < 0) return p.z;
  let h = p.z,
    v = p.speed;
  // Solve for each landing. Retaining height between shakes avoids
  // snapping an airborne sort back to the wood under a second tap.
  for (let j = 0; j < 3; j++) {
    const fall = Math.sqrt(v * v + 2 * G * h);
    const end = (v + fall) / G;
    if (t < end) return max(0, h + t * (v - 0.5 * G * t));
    t -= end;
    h = 0;
    v = fall * RESTITUTION;
  }
  return 0;
}
function point(p, time) {
  return clip((time - p.launch) / p.arc);
}
function direction(p, q) {
  return mix(p.angle, p.target, ease(q)) + p.spin * sin(q * PI) * 0.53;
}
export function cabinet(wheel, cases) {
  const { piece, type } = cases();
  const drawers = [0, 1, 2].map((i) => drawer(i, piece));
  const r = random(37);
  const text = [...words.name.toUpperCase()].filter((ch) => type.includes(ch)).slice(0, 11);
  const chunks = Array.from({ length: 16 }, (_, i) => ({
    letter: text[i] ?? i + 7,
    x: -301 + 599 * r(),
    y: 32 - 155 * r(),
    h: 93 + 117 * r(),
    delay: 0.28 * r(),
    spin: (r() - 0.5) * 10,
    a: (r() - 0.5) * 1.2,
    start: 0,
    end: 0,
    z: 0,
    speed: 0,
    launch: -8,
    arc: 0.6,
    b: (r() - 0.5) * 2.2,
    side: r() > 0.52 ? -1 : 1,
  }));
  for (const p of chunks) p.angle = p.target = p.a;
  let at = -9,
    up = false;
  const previous = [0, 0, 0];
  const slide = (i, t) => mix(previous[i], +up, ease((t - at - i * 0.1) / 0.48));
  function tap(s) {
    const t = s.calm ? at + 3 : s.t;
    for (let i = 0; i < 3; i++) previous[i] = slide(i, t);
    at = s.t;
    up = !up;
    for (const p of chunks) {
      const part = point(p, t);
      p.start = mix(p.start, p.end, part);
      p.angle = direction(p, part);
      p.end = +up;
      p.target = up ? p.b : p.a;
      p.z = flight(t - p.launch, p);
      p.launch = at + (p.z > 0 ? 0 : p.delay);
      p.speed = Math.sqrt(2 * G * max(3, p.h - p.z));
      p.arc = (p.speed + Math.sqrt(p.speed * p.speed + 2 * G * p.z)) / G;
    }
  }
  function draw(s) {
    const { c } = s,
      t = s.calm ? 0 : s.t,
      age = s.calm ? 4 : t - at;
    const time = s.calm ? at + 3 : t;
    const beat = sin(PI * clip(age / 0.91));
    c.save();
    c.rotate(-0.056 + 0.014 * beat * sin(42 * age));
    c.scale(0.99, 0.85);
    wheel(c, 1, -288, -235, 122, -t * 0.093);
    wheel(c, 0, 286, -226, 134, t * 0.072);
    seat(c, -378, -299, 756, 593, 12, '#aa6130', '#48200c', 15);
    for (let i = 0; i < 3; i++) {
      const offset = slide(i, time) * (i === 2 ? 42 : i === 1 ? -21 : 7);
      c.drawImage(drawers[i], -389, -297 + 174 * i + offset, 784, 256);
    }
    for (let i = 0; i < chunks.length; i++) {
      const p = chunks[i];
      const k = point(p, time);
      const z = flight(time - p.launch, p);
      const shifted = mix(p.start, p.end, k);
      const x = p.x + shifted * p.side * 32,
        y = p.y + shifted * 49;
      c.save();
      c.globalAlpha = 0.74 - z * 0.002;
      oval(c, x + z * 0.17, y + 24 + z * 0.19, 29 + z * 0.04, 22 + z * 0.073, '#130903ba', p.a);
      c.restore();
      const turn = direction(p, k);
      const face = i % 5 === 1 ? cos(PI * shifted) : 1;
      place(c, x, y - z, turn, 1 + z * 0.0015, () => {
        if (abs(face) < 0.86) block(c, -14, -38, 28, 76, 3, '#6a5842', NIGHT, 3);
        piece(c, p.letter, 0, 0, 56 * max(0.035, abs(face)), 81, face < 0);
      });
    }
    c.restore();
  }
  return { tap, draw };
}
