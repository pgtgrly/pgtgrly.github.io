/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A solar projector on a geared pedestal. The lens holds only the
// current stencil. Changing an app retires the previous die immediately.
import { experiment } from './experiments.js';
import { spelling } from './words.js';
import { loops } from './marks.js';
import { min, PI, TAU, sin, cos, ease, clip, abs } from './paintbox.js';
import { mount, place, stay } from './rig.js';
import { cast } from './mill.js';
import { letter } from './alphabet.js';
import { mechanic, hound } from './crew.js';
import { bronze, shadow, steel, ceramic, ember, sky, flare, beam } from './valley.js';

function platform(d, root) {
  place(d.cube, root, shadow, 0, -59, -5, 975, 87, 295);
  place(d.bar, root, steel, 0, -78, 0, 877, 61, 290);
  place(d.bar, root, ceramic, 0, -19, -5, 921, 34, 313);
  place(d.bar, root, bronze, 0, -45, 145, 868, 16, 14);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 12; j++)
      place(d.bar, root, shadow, side * (147 + j * 22), -78, 147, 13, 26, 11, 0, 0, -0.31 * side);
    place(d.bar, root, steel, side * 280, -262, 4, 68, 374, 118);
    place(d.hub, root, shadow, side * 230, 0, 0, 331, 211, 4, -PI / 2);
    place(d.bar, root, ember, side * 402, -72, 151, 38, 36, 14, 0, 0, 0, 2);
    place(d.bar, root, steel, side * 421, 74, -136, 27, 143, 20);
    place(d.ball, root, bronze, side * 421, 143, -136, 46, 47, 37, 0, 0, 0, 4);
  }
}
function receiver(d, p, t, a) {
  place(d.hub, p, shadow, 0, 29, -87, 250, 250, 86, -PI / 2);
  place(d.hub, p, ceramic, 0, 77, -87, 198, 198, 27, -PI / 2);
  place(d.hub, p, steel, 0, 288, -99, 81, 81, 438, -PI / 2);
  for (const j of [-1, 1]) {
    stay(d.peg, p, bronze, 0, 80, -95, 157 * j, 440, -92, 23);
    place(d.hub, p, bronze, 0, 117 + j * 22, -91, 118, 118, 29, -PI / 2, 0, 0, 4);
  }
  const focus = mount(p, 0, 209, -25, 1, 0, 0, t * 0.21 + a * 1.7);
  place(d.hub, focus, steel, 0, 0, 0, 126, 126, 81);
  place(d.hub, focus, ember, 0, 0, 43, 115, 115, 31);
  place(d.dial, focus, ceramic, 0, 0, 64, 97, 97, 15);
  place(d.hub, focus, teal, 0, 0, 62, 82, 82, 14);
  for (let i = 0; i < 8; i++) {
    const turn = (TAU * i) / 8;
    place(d.bar, focus, bronze, 75 * cos(turn), 75 * sin(turn), 13, 48, 21, 25, 0, 0, turn, 4);
  }
  place(d.ball, focus, sky, 0, 0, 73, 59, 59, 31, 0, 0, 0, 2);
  beam(d, p, 0xffc144, 0, 231, 0, 556, -14, 108, 0.47 + 0.49 * a);
  flare(d, focus, 0, 0, 105, 281, sky, 0.46 + 0.91 * a);
}
const teal = 0x083557;
function mechanism(d, cradle, t, a, yaw) {
  const q = mount(cradle, 0, 0, -31, 1, 0, 0, 0.19 * sin(t * 0.3) + a * 0.18);
  for (let j = 0; j < 12; j++) {
    const b = (j * TAU) / 12;
    const x = cos(b),
      y = sin(b);
    const k = 1 + sin(t * 1.3 + b) * 0.12 + 2.5 * a;
    place(d.bar, q, bronze, 188 * x, 188 * y, 0, 52, 17, 26, 0, 0, b, 4);
    place(d.hub, q, shadow, 175 * x, 175 * y, 20, 22, 22, 21);
    if (j % 3) place(d.bar, q, ceramic, (206 + 5 * k) * x, (206 + 5 * k) * y, 8, 18 * k, 6, 9, 0, 0, b, 2);
  }
  place(d.dial, q, bronze, 0, 0, 1, 378, 378, 24, 0, 0, 0, 4);
  const mirror = mount(cradle, 0, 0, 0, 1, 0.032 * sin(t * 2), yaw);
  place(d.lens, mirror, shadow, 0, 0, -8, 337, 337, 43);
  place(d.dial, mirror, ceramic, 0, 0, 14, 334, 334, 26, 0, 0, 0, 4);
  place(d.lens, mirror, teal, 0, 0, 23, 303, 303, 25, 0, 0, 0, 6);
  place(d.dial, mirror, bronze, 0, 0, 36, 294, 294, 4, 0, 0, 0, 4);
  return mirror;
}

function show(d) {
  const pieces = new Map();
  let last, icon;
  function set(app) {
    if (app === last) return;
    last = app;
    icon?.dispose();
    icon = null;
    for (const die of pieces.values()) die.dispose();
    pieces.clear();
    if (!app) return;
    const { after } = spelling(app);
    if (after) {
      for (const l of new Set(after)) pieces.set(l, d.solid(letter(l), 3));
    } else icon = d.solid(cast(loops(app, 1.53), 0, 0.034), 1);
  }
  function draw(p, app, t, focused, a) {
    set(app);
    if (!app) {
      place(d.ball, p, 0xffe276, 0, 0, 57, 125, 125, 81, 0, 0, 0, 2);
      for (let i = 0; i < 9; i++) {
        const b = t + (i * TAU) / 9;
        place(d.bar, p, ceramic, 88 * cos(b), 88 * sin(b), 63, 31, 9, 9, 0, 0, b, 2);
      }
      return;
    }
    const { before, after } = spelling(app);
    if (after) {
      const word = focused ? after : before;
      const k = min(72, 239 / (0.886 * word.length));
      for (let i = 0; i < word.length; i++) {
        const u = (i - 0.5 * (word.length - 1)) * k * 0.89;
        place(
          pieces.get(word[i]),
          p,
          i < before.length ? 0xffefad : sky,
          u,
          6 * sin(t * 2 + i * 0.36),
          61,
          k,
          k,
          k,
          0,
          0,
          0,
          2,
        );
      }
      for (let i = 0; i < 5; i++) {
        const x = 43 * (i - 2),
          y = 63 - abs(2 - i) * 6;
        place(d.ball, p, 0xffc252, x, y, 67, 7, 7, 7, 0, 0, 0, 2);
        place(d.ball, p, 0xffc252, x, -y, 67, 7, 7, 7, 0, 0, 0, 2);
      }
    } else {
      const hue = { attract: 0xff9b69, orbit: 0x94ffff, pour: 0x6edde5 }[app.motion] || 0xffd766;
      const k = 186 + 9 * sin(t * 2.3) + 24 * a;
      place(icon, p, hue, 0, 0, 65, k, k, k, 0, 0, focused ? 0.13 : -0.054, 2);
      for (let i = 0; i < 14; i++) {
        const m = i / 14,
          r = 111 + 5 * sin(4 * t + i),
          b = t * 0.91 + m * TAU;
        let x = r * cos(b),
          y = r * sin(b);
        if (app.motion === 'attract') {
          const q = (m + 0.37 * t) % 1;
          x = (115 - 66 * q * q) * (i % 2 ? -1 : 1);
          y = 55 - 98 * q;
        }
        if (app.motion === 'pour') {
          x = (i % 2 ? -1 : 1) * (73 + i * 2);
          y = 65 - 139 * ((t * 0.42 + m) % 1);
        }
        place(d.ball, p, i % 3 ? hue : ceramic, x, y, 83, 6 + 5 * (i % 3 === 0), 8, 7, 0, 0, 0, 2);
      }
    }
  }
  return { draw };
}
export function workshop(d) {
  const image = show(d);
  let at = -3,
    focused = false,
    changed = -9,
    direction = 1;
  function tap(s) {
    focused = !focused;
    at = s.t;
  }
  function change(s, sign) {
    focused = false;
    changed = s.t;
    direction = sign;
  }
  function draw(s, f, y) {
    const h = s.narrow ? f.h : s.H;
    const scale = min(f.w / 1106, h / 913);
    const root = mount(null, f.x - s.W / 2, s.H / 2 - y - scale * 298, 0, scale, 0.046, -0.04);
    const cycle = clip((s.t - at) / 1.26);
    const flash = s.calm ? 0 : sin(PI * cycle);
    const a = s.calm ? (focused ? 0.69 : 0) : 0.65 * flash + 0.35 * (focused ? ease(cycle) : 1 - ease(cycle));
    const swivel = s.calm ? 0 : direction * (1 - ease((s.t - changed) / 0.51)) * 0.82;
    platform(d, root);
    receiver(d, root, s.t, a);
    mechanic(d, root, s.t, a);
    hound(d, root, s.t, a);
    const cradle = mount(root, 0, 513 + 6 * sin(s.t * 1.24), -49, 1, -0.075);
    experiment(d, cradle, s.app, s.t, a);
    const disc = mechanism(d, cradle, s.t, a, swivel + 0.11 * sin(s.t));
    image.draw(disc, s.app, s.t, focused, a);
    flare(d, disc, -91, 119, 47, 158, 0xffeebc, 0.91 + 0.48 * flash);
    if (flash > 0.04) flare(d, disc, 0, 0, 67, 738, sky, 0.32 * flash, -0.08);
    return s.t - at;
  }
  return { draw, tap, change };
}
