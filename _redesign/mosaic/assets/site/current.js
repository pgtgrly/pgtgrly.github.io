/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Five accents in the water, and the way each gesture comes to rest.
import { PI, TAU, max, mix, clip } from './paintbox.js';
import { surface } from './ripples.js';

const notes = ['splash', 'shell', 'bronze', 'swallow', 'harbour'];
export function current() {
  return {
    t: 1.6,
    hero: { rise: 0, turn: 0, right: true },
    horn: { breath: 0.19 },
    games: { bot: 0, dog: 0, dir: 1, long: false, flash: 0 },
    pen: { stroke: 0, pour: 0 },
    gate: { dir: 1, evening: 0.08, target: 0.08, course: 0.28 },
    waves: surface(),
  };
}

// Landscape slips may run taller than one screen.
export function centre(s, r) {
  // Below a deep top menu, lower the whole medallion a little.
  const limit = r.name === 'name' ? max(s.H * 0.5, r.y - r.h * 0.5 + s.H * 0.22) : s.H * 0.5;
  return Math.min(r.y, limit);
}

export function choose(d, s, dir) {
  const a = d.games;
  a.long = false;
  a.dir = dir > 0 ? 1 : -1;
  a.flash = s.calm ? 0 : 1;
  a.bot = dir > 0 ? 0.88 : 0.21;
  a.dog = dir > 0 ? 0.21 : 0.88;
  if (!s.calm) {
    const r = s.frame(2);
    const k = Math.min(r.w / 1112, r.h / 799);
    d.waves.drop(r.x, centre(s, r) - 22 * k, 192 * k);
  }
}

export function dip(d, s, x, y, i) {
  const side = x < s.frame(i).x ? -1 : 1;
  const { hero, horn, games, pen, gate } = d;
  if (i === 0) {
    // Retain the well's exact angle even on a second tap mid-turn.
    // The pool and rim meet again every hundred revolutions (11:100).
    hero.turn = (hero.turn + (hero.rise - 1) * PI) % (100 * TAU);
    hero.rise = s.calm ? 0 : 1;
    if (s.calm) hero.right = !hero.right;
  }
  if (i === 1) horn.breath = s.calm && horn.breath > 0.6 ? 0.14 : 1;
  if (i === 2) {
    games.long = !games.long;
    games.dir = side;
    games.flash = s.calm ? 0.16 : 1;
    games.bot = side < 0 ? 1 : 0.19;
    games.dog = side > 0 ? 1 : 0.19;
  }
  if (i === 3) {
    pen.stroke = (pen.stroke + 1) % 3;
    pen.pour = s.calm ? 0 : 1;
  }
  if (i === 4) {
    gate.target = gate.target > 0.5 ? 0.08 : 1;
    if (s.calm) {
      gate.evening = gate.target;
      gate.course = gate.dir > 0 ? 0.92 : 0.05;
      gate.dir *= -1;
    }
  }
  if (!s.calm) d.waves.drop(x, y);
  document.dispatchEvent(new CustomEvent('noise', { detail: notes[i] }));
}

export function tide(d, s, dt) {
  if (s.calm) return;
  const { hero, horn, games, pen, gate } = d;
  d.t += dt;
  hero.rise = max(0, hero.rise - dt / 1.4);
  horn.breath = max(0.1, horn.breath - dt * 0.59);
  games.flash = max(0, games.flash - dt * 1.37);
  games.bot = max(0, games.bot - dt * 0.62);
  games.dog = max(0, games.dog - dt * 0.62);
  pen.pour = max(0, pen.pour - dt * 0.81);
  gate.evening = mix(gate.evening, gate.target, 1 - Math.exp(-dt * 2.4));
  gate.course += gate.dir * dt * (0.067 + 0.8 * Math.abs(gate.evening - gate.target));
  if (gate.course > 1 || gate.course < 0) {
    gate.course = clip(gate.course);
    gate.dir *= -1;
  }
  d.waves.ebb(dt);
}
