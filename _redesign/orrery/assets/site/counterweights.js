/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Pendulum magnets, miniature astrolabes and turning water clocks for the jewelled rail.
import { sin, cos, PI, place, line, brush, wash, oval, bloom, min, max } from './paintbox.js';
import {
  sphere,
  arm,
  dash,
  bolt,
  gold,
  rose,
  silver,
  garnet,
  lake,
  plate,
  shade,
  rim,
  night,
  ivory,
  bone,
  lens,
  light,
  sparkle,
  sheet,
} from './forge.js';

// Each half of the magnetic escapement chases the other. The
// paired poles meet at the bottom of a swing and part on the rebound.
function rotor(c, i) {
  arm(c, 0, -42, 0, 0, 22, rose);
  rim(c, 0, 0, 40, 11, i ? rose : silver);
  sphere(c, 0, 0, 34, bloom(c, -12, -21, 65, ...(i ? garnet : lake)), shade, 4);
  sphere(c, 0, 0, 29, null, ivory, 1.5);
  dash(c, -16, 0, 16, 0, shade, 10);
  dash(c, -16, -2, 16, -2, bone, 6);
  if (i) {
    dash(c, 0, -17, 0, 17, shade, 10);
    dash(c, 0, -19, 0, 15, bone, 6);
  }
}
function magnets() {
  const poles = sheet(111, 112, rotor, 1.22, 2);
  return (c, t, turns, wind) => {
    for (let j = 0; j < 3; j++) {
      const x = (j - 1) * 296;
      const a = t * 2.39 + j * 1.73 + turns * 0.94;
      const hit = 0.5 - 0.5 * cos(a);
      const angle = -0.139 + 0.475 * hit + 0.177 * wind * (1 - hit);
      for (let i = 0; i < 2; i++) {
        const d = i ? 1 : -1;
        place(c, x + 86 * d, 194, d * angle, 1, () => {
          arm(c, 0, 2, 0, 103, 11, silver);
          for (let y = 25; y < 76; y += 13) dash(c, -7, y, 7, y, ivory, 3.6);
          bolt(c, 0, 0, 9, -angle);
          c.translate(0, 118);
          poles(c, i);
        });
      }
      if (hit > 0.76) sparkle(c, x, 293, 89 * (hit - 0.76), false);
    }
  };
}
function astrolabe(c) {
  rim(c, 0, 0, 67, 10);
  rim(c, 0, 0, 57, 4, silver);
  const face = bloom(c, -32, -36, 113, '#824fd1', '#3c2370', '#161239', night);
  sphere(c, 0, 0, 54, face, shade, 3);
  for (let j = 0; j < 8; j++) {
    const a = (PI * j) / 4;
    light(c, 40 * cos(a), 40 * sin(a), j % 2 ? 4 : 9, ivory);
  }
  for (const d of [-1, 1]) bolt(c, d * 67, 0, 6, 0.62);
}
function orbits() {
  const ring = sheet(158, 158, astrolabe, 1.18);
  return (c, t, wheel, lift) => {
    for (let i = 0; i < 4; i++) {
      const phase = i * 1.26 + t * 0.89 + wheel;
      const a = 0.045 * sin(phase) + lift * 0.078 * cos(i * 2);
      const y = i % 3 ? 102 : 118;
      place(c, (i - 1.5) * 219, 193, a, 1, () => {
        arm(c, 0, 0, 0, y - 61, 14, rose);
        bolt(c, 0, 0, 9, 0.36);
        c.translate(0, y);
        ring(c);
        c.rotate(0.47 * cos(phase));
        oval(c, 0, 0, 77, 27, null, 0, shade, 7.3);
        oval(c, 0, 0, 77, 27, null, 0, ivory, 3.5);
        const x = 77 * cos(phase),
          z = 27 * sin(phase);
        if (z < 0) lens(c, x, z, 10, garnet);
        const stone = i % 2 ? garnet : lake;
        lens(c, 0, 0, 20, stone, silver);
        if (z >= 0) lens(c, x, z, 10, garnet);
        sparkle(c, x, z, 9 + lift * 9);
      });
    }
  };
}
const glass = new Path2D('M-35-50Q-39-27-8-4L-8 4Q-39 25-35 50H35Q39 26 8 4L8-4Q39-28 35-50Z');
function casework(c) {
  for (const side of [-1, 1]) {
    arm(c, side * 45, -52, side * 45, 52, 9, silver);
    sphere(c, side * 45, 0, 6, ivory);
    plate(c, -52, side * 54 - 8, 104, 16, 5, wash(c, -51, 0, 52, 0, ...gold), shade, 3);
    dash(c, -49, side * 54 - 4, 49, side * 54 - 4, ivory, 2);
    bolt(c, side * 39, -54, 6, 0.6);
    bolt(c, -side * 39, 54, 6, 0.29);
  }
  brush(c, glass, wash(c, -38, 0, 38, 1, '#15366b', '#1b5591', '#408daf', '#173d66'), shade, 6);
  line(c, glass, '#a6f2fd', 2);
}
function glasses() {
  const base = sheet(121, 151, casework, 1.26);
  return (c, t, wheel, lift, progress) => {
    for (let j = 0; j < 5; j++) {
      const angle = 0.255 * t + 0.11 * j + 0.083 * wheel;
      // Reversing the key can put this hand behind midnight.
      const phase = angle - Math.floor(angle);
      const flip = max(0, min(1, (phase - 0.8) * 5));
      const a = PI * (progress + flip * flip * (3 - 2 * flip));
      const level = min(1, phase / 0.8);
      const length = 102 + 11 * cos(j * 2.14) + 8 * lift * sin(j);
      place(c, (j - 2) * 180, 195, 0.046 * sin(j * 1.62 + 1.82 * t) + 0.048 * lift, 1, () => {
        arm(c, 0, 0, 0, length - 53, 9, gold);
        bolt(c, 0, 0, 8, j * 0.64);
        c.translate(0, length);
        c.rotate(a);
        base(c);
        c.save();
        c.clip(glass);
        const top = -50 + 43 * level,
          bot = 50 - 43 * level;
        c.fillStyle = '#85f6ec';
        c.fillRect(-36, top, 72, -3 - top);
        c.fillRect(-36, bot, 72, 58 - bot);
        c.fillStyle = '#ecffdf';
        c.fillRect(-36, top, 72, 3.6);
        c.fillRect(-36, bot, 72, 3.6);
        for (let i = 0; i < 3; i++) {
          const p = (phase * 13 + i / 3) % 1;
          if (p * 50 < bot) sphere(c, 2 * sin(j * 3 + i), p * 50, 3.7, bone);
        }
        c.restore();
        line(c, 'M-27 -41Q-27 -24 -6 -9M-24 38L-21 29', '#fffee5ce', 3.1);
      });
    }
  };
}
export function counterweights() {
  const kinds = { attract: magnets, orbit: orbits, pour: glasses };
  const tools = {};
  return (c, kind, t, wheel, lift, progress) => {
    if (!Object.hasOwn(kinds, kind)) return false;
    const draw = (tools[kind] ??= kinds[kind]());
    draw(c, t, wheel, lift, progress);
    return true;
  };
}
