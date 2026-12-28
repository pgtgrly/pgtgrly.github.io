/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Ratchets for the ticket press, flywheels for the two rides and the
// escapement of the organ. Units below are seconds and radians.
import { TAU, min, max, sin, cos, random } from './paintbox.js';
import { pendulums, swing } from './wheel.js';

const CANTER = 0.267,
  CRUISE = 0.127,
  BPM = 104;
const bells = ['canter', 'cuckoo', 'fanfare', 'punch', 'ride'];
const tape = random(53512);
const stock = ['#ffc546', '#ff507a', '#38edec', '#fff4cc', '#f495fc'];

export function drives() {
  return {
    t: 0,
    angle: 0.084,
    kick: 0,
    key: 1.24,
    reed: 0,
    spun: 0,
    crank: 0,
    wheel: 0.21,
    disk: CRUISE,
    throttle: 0,
    cabins: pendulums(),
    coach: { flash: 0, bot: 0, dog: 0, late: false },
    paper: Array.from({ length: 60 }, () => ({ life: 0 })),
    head: 0,
  };
}

function flutter(d, x, y, k) {
  for (let i = 0; i < 21; i++) {
    const p = d.paper[d.head++ % d.paper.length];
    p.x = x;
    p.y = y;
    p.vx = (tape() - 0.5) * 520 * k;
    p.vy = -k * (tape() * 226 + 190);
    p.turn = tape() * TAU;
    p.spin = 18 * tape() - 9;
    p.size = k * (4 + tape() * 3);
    p.k = k;
    p.dye = stock[i % stock.length];
    p.life = 1 + 0.48 * tape();
  }
}

export function glitter(d, c) {
  for (const p of d.paper) {
    if (p.life <= 0) continue;
    const r = p.size * min(1, p.life * 2);
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.turn);
    c.fillStyle = p.dye;
    c.fillRect(-r, -r * 0.67, r * 2, r * 1.34 * cos(p.turn * 1.5));
    c.restore();
  }
}

export function change(d, s, dir) {
  const a = d.coach;
  a.late = false;
  a.flash = s.calm ? 0.44 : 1;
  a.bot = dir > 0 ? 0.89 : 0.49;
  a.dog = dir > 0 ? 0.55 : 0.97;
  if (s.calm) d.t += 0.34;
}

export function tap(d, s, x, y, i) {
  const frame = s.frame(i),
    left = x < frame.x;
  if (i === 0) {
    if (s.calm) d.angle += TAU / 6;
    else d.kick = min(1.95, d.kick + 1.11);
  }
  if (i === 1) {
    d.reed = 1;
    d.key += left ? 0.87 : 1.39;
  }
  if (i === 2) {
    const a = d.coach;
    a.late = !a.late;
    a.flash = s.calm ? 0.45 : 1;
    a.bot = left ? 1 : 0.26;
    a.dog = left ? 0.24 : 1;
  }
  if (i === 3) {
    if (s.calm) d.spun = d.crank = Math.floor(d.spun) + 1;
    else d.crank = min(Math.floor(d.spun) + 2, d.crank + 1);
  }
  if (i === 4) {
    if (s.calm) d.wheel += TAU / 11;
    else d.throttle = 1;
  }
  if (s.calm) d.t += 0.52;
  else flutter(d, x, y, min(1, max(0.65, frame.w / 720)));
  document.dispatchEvent(new CustomEvent('noise', { detail: bells[i] }));
}

export function tick(d, s, dt) {
  if (s.calm) return;
  d.t += dt;
  d.kick *= Math.exp(-1.37 * dt);
  d.angle = (d.angle + (CANTER + d.kick) * dt) % TAU;
  d.key += dt * (BPM / 30 + d.reed * 2.4);
  d.reed *= Math.exp(-3.5 * dt);
  const a = d.coach;
  a.flash *= Math.exp(-4.4 * dt);
  a.bot *= Math.exp(-2.9 * dt);
  a.dog *= Math.exp(-2.31 * dt);
  d.spun = min(d.crank, d.spun + dt * 1.36);

  // A cabin has a free pivot. Use the acceleration of its seat,
  // including centripetal acceleration, to find its restoring torque.
  d.throttle *= Math.exp(-0.67 * dt);
  const alpha = (CRUISE + 0.77 * d.throttle - d.disk) * 2.2;
  d.disk += dt * alpha;
  d.wheel = (d.wheel + d.disk * dt) % TAU;
  swing(d.cabins, d.wheel, d.disk, alpha, dt);
  for (const p of d.paper) {
    if (p.life <= 0) continue;
    p.life -= dt;
    p.vy = min(p.vy + 665 * p.k * dt, 221 * p.k);
    p.vx *= 1 - dt * 0.96;
    p.x += (p.vx + sin(p.turn) * 46) * dt;
    p.y += p.vy * dt;
    p.turn += dt * p.spin;
  }
}
