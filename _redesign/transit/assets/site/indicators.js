/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Glazed route lights, a revolving die behind the lenses and hinged destination letters.

import { draw } from './marks.js';
import { departures } from './departures.js';
import { spelling } from './words.js';
import { TAU, PI, sin, cos, abs, max, min, place, wash, ease, paper, oval } from './paintbox.js';
import {
  night,
  black,
  ivory,
  white,
  gold,
  honey,
  copper,
  dark,
  point,
  box,
  rule,
  arrow,
  roundel,
  trainIcon,
  print,
  stamp,
} from './press.js';

// One sign lives on the wall. Four pieces of frosted glass are enough
// to serve the last few trains even on a much longer line.
const enamel = {
  pop: ['#f38d13', '#ffc54b', '#640e28'],
  orbit: ['#6726bf', '#cd91ff', '#d8ed45'],
  attract: ['#ec273c', '#ff6672', '#fff08f'],
  pour: ['#007c9e', '#16dbe7', '#fff0b3'],
};
const branches = [
  ['#0c6452', '#80cd35', '#eeefa3'],
  ['#893951', '#fa8842', '#fbebb1'],
  ['#325989', '#43ced7', '#fff99c'],
  ['#a03082', '#f468b9', '#f9f7a2'],
];
function tint(app) {
  if (Object.hasOwn(enamel, app?.motion)) return enamel[app.motion];
  let h = 0;
  for (const ch of app?.slug ?? '') h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return branches[h % branches.length];
}
const clear = 154;
function mask(c) {
  for (let y = 4.5; y < 36; y += 9)
    for (let x = 4.5; x < 36; x += 9) {
      point(c, x, y, 2.81, '#fff9eba8');
      point(c, x - 0.67, y - 0.97, 1.28, white);
    }
}
function light(c, slot, tile) {
  const [deep, bright] = slot.colours;
  const fill = (y, p) => {
    c.fillStyle = p;
    draw(c, slot.app, 0, y, 287);
  };
  fill(10, '#080815');
  fill(6, deep);
  fill(-4, white);
  fill(0, wash(c, -56, 100, -53, -146, deep, bright, bright, white));
  // Stamp a sheet of lamp lenses into the enamel, clipped by the real
  // apertures, including the small counters in the app's artwork.
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = c.createPattern(tile, 'repeat');
  c.fillRect(-160, -160, 320, 320);
}
function surround(c) {
  point(c, 0, 9, 171, black);
  point(c, 0, 0, 172, dark, black, 8);
  point(c, 0, -4, 166, ivory, night, 3);
  point(c, 0, -4, 154, black, night, 4);
  point(c, 0, -4, 147, night, '#4e5d81', 2.3);
  for (let j = 0; j < 10; j++) {
    const a = (TAU * j) / 10;
    point(c, 160 * cos(a), 160 * sin(a) - 4, 4.11, dark, black, 0.63);
    rule(c, 160 * cos(a) - 2.3, 160 * sin(a) - 5, 160 * cos(a) + 2.7, 160 * sin(a) - 4, silver, 0.91);
  }
}
const silver = '#9cbbc0';
function bulbs(c, app, t, answer, walk, colours) {
  const [deep, bright, cap] = colours;
  const n = 28;
  const cause = app?.motion;
  for (let j = 0; j < n; j++) {
    const u = j / n;
    const a = TAU * u;
    const running = t * (cause === 'orbit' ? 1.74 : 0.97) + answer * 2.15 + walk * 1.87;
    const k =
      cause === 'pour'
        ? sin(a)
        : cause === 'attract'
          ? abs(cos(a))
          : cause === 'pop'
            ? (j % 2) + 0.2 * cos(a)
            : u;
    const amount = cos(2 * running - TAU * k);
    const R = clear - 12.4;
    const x = R * cos(a),
      y = R * sin(a);
    const radius = 3.6 + 2.2 * max(0, amount) + abs(walk);
    const color = amount > 0.4 ? cap : amount > 0 ? bright : deep;
    point(c, x, y, radius, color);
    point(c, x - 0.85, y - 1.15, 1.33, white);
  }
}
export function lamp() {
  const lenses = new Map();
  const sign = print(368, 386, surround, 1.26);
  const tile = paper(36, 36, mask);
  let slot;
  return (c, app, t, reply, wave, walk) => {
    let changed = false;
    if (app !== slot?.app) {
      if (!app) slot = null;
      else {
        slot = lenses.get(app);
        if (slot) lenses.delete(app);
        else if (lenses.size === 4) {
          slot = lenses.values().next().value;
          lenses.delete(slot.app);
          slot.app = app;
          slot.colours = tint(app);
          changed = true;
        } else {
          const current = { app, colours: tint(app) };
          current.paint = print(334, 334, (ctx) => light(ctx, current, tile), 1.19, 1, 2);
          slot = current;
        }
        lenses.set(app, slot);
      }
    }
    place(c, 0, 37 + 4.16 * wave, -0.068 * walk, 1, () => {
      sign(c);
      bulbs(c, app, t, reply, walk, slot?.colours ?? branches[0]);
      const moving = t + reply * 0.56;
      const angle = app?.motion === 'orbit' ? 0.137 * sin(2.1 * moving) : 0.058 * sin(2 * moving);
      const tilt = angle + walk * 0.23 + wave * 0.24;
      const bob = app?.motion === 'pour' ? sin(t * 2.6) * 5.9 : 0;
      const size = 0.819 * (1 + 0.07 * abs(walk) + 0.06 * answerBeat(reply, wave));
      place(c, 0, -4 + bob, tilt, size, () => {
        if (!slot) return trainIcon(c, 0, 0, 137, gold, black);
        slot.paint(c, 0, 0, 0, changed);
      });
      oval(c, 49, -106, 74, 11, '#f6fdff27', 0.41);
      oval(c, -102, 68, 44, 7, '#f6fdff2b', 0.94);
    });
  };
}
function answerBeat(reply, wave) {
  return 0.5 * reply + 0.6 * wave;
}
// A split-flap board. The top leaf falls over the axle and takes the
// front of the blank shutter with it. The back shows the lower half of
// the new letter. Closing the coach plays the same hinge in reverse.
function flap(c, character, late) {
  const base = late ? gold : ivory;
  box(
    c,
    -43,
    -53,
    86,
    106,
    7,
    character ? wash(c, 0, -53, 0, 53, late ? honey : white, base, base, late ? copper : '#c7ccbd') : dark,
    black,
    4.4,
  );
  if (character) stamp(c, character, 1, 6, 89, night, 68);
  else roundel(c, 0, 0, 23, gold, night);
  rule(c, -43, 0, 42, 0, black, 4.12);
  for (const d of [-1, 1]) {
    box(c, d * 36 - 4.5, -9, 9, 18, 3, dark, black, 2.9);
    rule(c, d * 36 - 1.3, -6, d * 36 - 1.3, 3, white, 1);
  }
  rule(c, -38, 5, 38, 5, '#5027134d', 3.26);
}
function arrows(c, app, t, wave) {
  const [deep, bright, cap] = tint(app);
  for (const d of [-1, 1]) {
    place(c, 0, 0, 0, 1, () => {
      c.scale(d, 1);
      for (let j = 0; j < 6; j++) {
        const pulse = cos(t * 5 - j * 1.1 + wave * 6.17);
        arrow(c, 93 + j * 49, 0, 17 + max(0, pulse) * 5, 0, pulse > 0 ? cap : pulse > -0.6 ? bright : deep);
      }
    });
  }
  trainIcon(c, 0, 2, 48, gold, night);
}
function half(c, strip, position, lower, k = 1) {
  const edge = lower ? 0 : -57;
  c.save();
  c.scale(1, k);
  c.beginPath();
  c.rect(-45, edge, 90, 57);
  c.clip();
  strip(c, 0, 0, position);
  if (k < 1) box(c, -43, edge + 1, 86, 55, 4, 'rgba(5,8,29,' + (1 - k) * 0.63 + ')');
  c.restore();
}
export function ceiling() {
  const channel = departures();
  let current,
    first,
    letters = '',
    strip;
  return (c, app, t, opening, wave) => {
    let changed = false;
    if (app !== current) {
      current = app;
      const { before, after } = spelling(app);
      first = before.length;
      letters = after;
      if (letters) {
        // The word data allows up to eight letters, plus one blank
        // to which the shutters return between destinations.
        if (strip) changed = true;
        else strip = print(92, 117, (ctx, i) => flap(ctx, letters[i], i >= first), 1.23, 9, 2);
      }
    }
    if (!letters) {
      if (!channel(c, app?.motion, t, opening, wave)) arrows(c, app, t, wave);
      return;
    }
    const size = min(1.04, 716 / (91 * letters.length));
    place(c, 0, 0, 0, size, () => {
      for (let i = 0; i < letters.length; i++) {
        const late = i >= first;
        const angle = late
          ? ease((opening - 0.12 - (0.31 * (i - first)) / (letters.length - first)) / 0.55)
          : 1;
        const x = 91 * (i - (letters.length - 1) * 0.5);
        // There is always a first letter on the strip. If an app
        // supplies a new word, reprint once before any flap opens.
        if (angle <= 0 || angle >= 1) strip(c, x, 0, angle > 0 ? i : 8, changed && i === 0);
        else
          place(c, x, 0, 0, 1, () => {
            half(c, strip, i, false);
            half(c, strip, 8, true);
            const k = cos(PI * angle);
            if (abs(k) > 0.01) half(c, strip, k < 0 ? i : 8, k < 0, abs(k));
            rule(c, -43, 0, 43, 0, black, 4.2);
          });
      }
    });
  };
}
