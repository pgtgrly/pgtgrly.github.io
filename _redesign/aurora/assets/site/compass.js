/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Follow a shooting star, call a whale or turn the lamp toward the
// open sea. Each action has a finished pose for a still photograph.
import { sin, cos, PI, TAU, max, min, clip, wash } from './paintbox.js';

const sounds = ['winter', 'echo', 'polar', 'page', 'horn'];
export function state() {
  return {
    t: 1.57,
    phase: 0,
    flare: 0,
    shoot: 0,
    side: 1,
    whale: { leap: 0, v: 0 },
    crew: { bot: 0, dog: 0, long: false, flash: 0, dir: 1 },
    fox: { leap: 0, blink: 0, sheet: 0, turn: 0 },
    port: { bearing: 0.27, call: 0, side: 1 },
  };
}
export function greet(d, s, dir) {
  d.crew.long = false;
  d.crew.dir = dir > 0 ? 1 : -1;
  d.crew.flash = s.calm ? 0.19 : 1;
  d.crew.bot = dir > 0 ? 1 : 0.27;
  d.crew.dog = dir > 0 ? 0.32 : 1;
  if (!s.calm) d.flare = 0.61;
}
export function tap(d, s, x, i) {
  const side = x > s.frame(i).x ? 1 : -1;
  d.flare = s.calm ? 0.23 : 0.58;
  if (i === 0) {
    d.phase = (d.phase + (side > 0 ? 1 : 2)) % 3;
    d.flare = s.calm ? 0.27 : 1;
    d.side = side;
    d.shoot = s.calm ? 0.47 : 1;
  }
  if (i === 1) {
    const whale = d.whale;
    if (!s.calm) whale.v = 6.7;
    else whale.leap = whale.leap > 0.5 ? 0.1 : 0.98;
  }
  if (i === 2) {
    const crew = d.crew;
    crew.long = !crew.long;
    crew.bot = side < 0 ? 1 : 0.31;
    crew.dog = side > 0 ? 1 : 0.21;
    crew.flash = s.calm ? 0.26 : 0.9;
    crew.dir = side;
  }
  if (i === 3) {
    d.fox.sheet = (d.fox.sheet + 1) % 3;
    d.fox.turn = s.calm ? 0 : 1;
    d.fox.leap = s.calm ? 0.64 : 1;
    d.fox.blink = 0;
  }
  if (i === 4) {
    d.port.side = side;
    d.port.call = s.calm ? 0.53 : 1;
    if (s.calm) d.port.bearing = (d.port.bearing + PI) % TAU;
  }
  if (s.calm) d.t += 0.238;
  document.dispatchEvent(new CustomEvent('noise', { detail: sounds[i] }));
}
export function tick(d, s, dt) {
  if (s.calm) return;
  d.t += dt;
  d.flare *= Math.exp(-1.67 * dt);
  d.shoot = max(0, d.shoot - dt * 0.627);
  const a = d.whale;
  a.v -= dt * (13 * a.leap + 4.18 * a.v);
  a.leap = clip(a.leap + dt * a.v);
  if (a.leap === 0 || a.leap === 1) a.v = 0;
  const b = d.crew;
  b.bot *= Math.exp(-3.16 * dt);
  b.dog *= Math.exp(-2.63 * dt);
  b.flash *= Math.exp(-3.21 * dt);
  const f = d.fox;
  f.blink = clip(1 - 7 * Math.abs((d.t % 4.83) - 0.17));
  f.leap *= Math.exp(-2.2 * dt);
  f.turn = max(0, f.turn - dt * 1.45);
  const p = d.port;
  p.call *= Math.exp(-1.37 * dt);
  p.bearing = (p.bearing + TAU + 2 * TAU * p.call * p.side * dt) % TAU;
}
export function meteor(c, b, W, H, d) {
  const q = d.shoot;
  if (!q) return;
  c.save();
  c.translate(W * 0.52, H * 0.11);
  c.scale(d.side, 1);
  const x = W * (0.48 - q),
    y = H * (0.27 * (1 - q) ** 2 - 0.047);
  const bright = clip(min(1 - q, q) * 4.92);
  c.globalAlpha *= bright;
  c.globalCompositeOperation = 'lighter';
  const span = W * 0.33;
  c.translate(x, y);
  c.rotate(Math.atan2(0.49 * H * (1 - q), W));
  c.fillStyle = wash(c, -span, 0, 0, 0, '#38f9ff00', '#76e2ff63', '#e6ffffb2', '#fffcdf');
  c.beginPath();
  c.moveTo(-span, 0);
  c.lineTo(0, -1.76);
  c.lineTo(0, 1.76);
  c.fill();
  for (let i = 0; i < 19; i++) {
    const k = i / 19;
    const r = 1.75 + 2.97 * cos(d.t * 8 + i * 0.6) ** 2;
    c.drawImage(b.star, -k * span - r, 11 * k * sin(i * 2.64) - r, 2 * r, 2 * r);
  }
  c.drawImage(b.star, -23, -23, 46, 46);
  c.restore();
}
