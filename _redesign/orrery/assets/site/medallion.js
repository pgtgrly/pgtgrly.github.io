/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The selected enamel casting sits inside a gilded sun. The moon weights below can turn over one by one.

import { PI, TAU, sin, cos, min, max, abs, place, oval, wash, bloom, line } from './paintbox.js';
import { draw } from './marks.js';
import { spelling } from './words.js';
import { counterweights } from './counterweights.js';
import {
  shade,
  ivory,
  bone,
  night,
  velvet,
  gold,
  rose,
  silver,
  garnet,
  lake,
  pearl,
  sphere,
  sheet,
  dash,
  plate,
  turn,
  rim,
  lens,
  bolt,
  gem,
  rosette,
  marks,
  sparkle,
} from './forge.js';

const colours = {
  pop: ['#973412', '#ffab2d', '#f5761c', '#ffec8c'],
  orbit: ['#241460', '#e8bafa', '#8e6ff1', '#ffeacf'],
  pour: ['#01546a', '#89fee3', '#35bcdb', '#cef8ff'],
  attract: ['#650c2c', '#ffac7e', '#d92b3e', '#ffdf9f'],
};
function cast(c, app) {
  let count = 173;
  if (!app.mark || !app.motion) {
    for (const letter of app.slug || app.name || '') count = (count * 3 + letter.codePointAt(0)) % 257;
  }
  const [dark, glaze, mid, high] =
    colours[app.motion] ??
    [
      ['#155461', '#7cdfa2', '#13a184', '#baffcc'],
      colours.pop,
      colours.orbit,
      colours.pour,
      colours.attract,
      ['#814409', '#f7cf62', '#c6882f', '#fff5cc'],
      ['#451d4e', '#e7a6e5', '#a6448b', '#ffdfec'],
    ][count % 7];
  const outline = app.mark && new Path2D(app.mark);
  const size = 306;
  for (let i = 15; i >= 0; i -= 3) {
    c.fillStyle =
      i === 15
        ? shade
        : i > 9
          ? dark
          : i === 0
            ? wash(c, -97, -147, 114, 145, glaze, high, glaze, mid, dark, mid)
            : mid;
    draw(c, app, 0, i, size);
  }
  if (!outline) {
    // An unmarked blank takes a rose cut unique to the app.
    const rays = 6 + (count % 9);
    for (let i = 0; i < rays; i++) {
      const a = TAU * (i / rays + count / 257);
      dash(c, 39 * cos(a), 39 * sin(a), 91 * cos(a), 91 * sin(a), shade, 7);
      lens(c, 91 * cos(a), 91 * sin(a), 9, i % 2 ? garnet : pearl);
    }
    rim(c, 0, 0, 118, 10);
    lens(c, 0, 0, 41, lake);
    return;
  }
  c.save();
  c.translate(-size * 0.5, -size * 0.5);
  c.scale(size / 100, size / 100);
  line(c, outline, turn(c, 50, 50), 3.65);
  line(c, outline, ivory, 1.02);
  c.clip(outline, 'evenodd');
  rosette(c, 50, 50, 23, 148, 0.041, 23, '#fff8d54d', 0.32);
  line(c, outline, '#600f0b60', 5.11);
  line(c, outline, turn(c, 50, 50), 3.7);
  line(c, outline, bone, 0.74);
  c.restore();
}
function chased() {
  // Reuse a small rack of four blanks when more enamels arrive.
  const rack = new Map();
  let current;
  return (c, app) => {
    if (current?.owner === app) return current.print(c);
    let worn = false;
    let slot = rack.get(app);
    if (slot) rack.delete(app);
    else if (rack.size >= 4) {
      slot = rack.values().next().value;
      rack.delete(slot.owner);
      slot.owner = app;
      worn = true;
    } else {
      slot = { owner: app };
      slot.print = sheet(370, 370, (p) => cast(p, slot.owner), 1.08);
    }
    current = slot;
    rack.set(app, slot);
    slot.print(c, 0, worn);
  };
}
function belt(c) {
  plate(c, -454, 147, 908, 57, 17, turn(c, 0, 170), shade, 8);
  plate(
    c,
    -446,
    151,
    892,
    38,
    11,
    wash(c, 0, 151, 0, 191, '#d6942e', ivory, '#d0994a', '#73411f', '#ffc878'),
    shade,
    2,
  );
  plate(c, -396, 158, 792, 23, 7, velvet, shade, 3);
  for (let j = -24; j <= 24; j++) bolt(c, 16 * j, 169, 5.4, j * 0.27);
  lens(c, -421, 170, 19, lake);
  lens(c, 421, 170, 19, lake);
  for (let j = -2; j <= 2; j++) {
    bolt(c, 176 * j, 191, 8, 0.61, rose);
  }
}
function dais(c) {
  sphere(c, 0, 0, 189, bloom(c, -37, -52, 213, '#2d3e61', '#0d1932', '#060f20'), shade, 8);
  rim(c, 0, 0, 190, 25);
  rim(c, 0, 0, 174, 6, silver);
  sphere(c, 0, 0, 162, null, night, 16);
  rosette(c, 0, 0, 112, 81, 0.047, 56, '#a3adcb39', 1.4);
  marks(c, 156, 14, 136, 8, '#f9eebe99');
  for (let j = 0; j < 16; j++) {
    const a = (j * TAU) / 16;
    lens(c, 191 * cos(a), 191 * sin(a), j % 2 ? 7 : 11, j % 2 ? lake : garnet);
  }
}
function pulse(c, t, wind, h) {
  const a = wind * 0.83 + t * 0.51;
  for (let j = 0; j < 9; j++) {
    const q = a + (TAU * j) / 9;
    let r = 173;
    if (h === 'attract') r -= 17 * max(0, cos(4 * q)) ** 2;
    if (h === 'pour') r -= 24 * abs(sin(q * 2.3));
    const y = r * sin(q) + (h === 'pour' ? 13 * sin(q * 7) : 0);
    gem(c, r * cos(q), y, j % 3 ? 4 : 7.32, h === 'attract' ? garnet : h === 'pour' ? lake : pearl);
  }
}
export function medallion() {
  const plate = sheet(432, 432, dais, 1.16);
  const stand = sheet(951, 94, belt, 1, 1, 174);
  const cameo = chased();
  return (c, app, t, wind, surge, lift) => {
    stand(c);
    place(c, 0, -99, 0.034 * sin(0.83 * t) + 0.32 * surge, 1, () => {
      plate(c);
      if (app) {
        const m = app.motion;
        pulse(c, t, wind, m);
        let x = 0,
          y = 0,
          k = 0;
        if (m === 'attract') {
          x = 5 * cos(2.21 * t);
          y = 5.5 * sin(2.21 * t) - 21 * lift;
        } else if (m === 'pour') {
          y = 11 * sin(t * 1.61) + 14 * lift;
          k = 0.08 * sin(t * 1.61);
        } else if (m === 'orbit') {
          const orbit = wind + t;
          x = 12 * cos(orbit);
          y = 12 * sin(orbit);
          k = 0.23 * cos(orbit);
        } else k = 0.035 * sin(t * 2.13) + 0.11 * lift;
        place(c, x, y, k, 1 - 0.08 * abs(surge) + 0.018 * sin(2.33 * t), () => cameo(c, app));
      } else {
        lens(c, 0, 0, 79, lake);
        rosette(c, 0, 0, 112, 14, 0.15, 30, ivory, 2.14);
      }
      const a = -0.91 + 2.14 * wind;
      sparkle(c, 179 * cos(a), 179 * sin(a), 18 + 10 * lift);
    });
  };
}
function weight(c, face, j) {
  rim(c, 0, 0, 44, 12, j % 2 ? gold : rose);
  const f = face
    ? wash(c, -26, -48, 15, 61, ivory, bone, '#f0bf72')
    : bloom(c, -12, -18, 72, '#304965', '#152744', night);
  sphere(c, 0, 0, 40, f, shade, 3.3);
  if (face) {
    c.font = '800 58px Cinzel,serif';
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    c.fillStyle = bone;
    c.fillText(face, 0, 22, 75);
    c.fillStyle = night;
    c.fillText(face, 0, 20, 75);
  } else {
    // Moon phases on one face and ivory type on the reverse.
    sphere(c, 0, 0, 29, bloom(c, -11, -12, 38, bone, ivory, '#e9be7f'));
    c.save();
    c.beginPath();
    c.arc(0, 0, 29, 0, TAU);
    c.clip();
    sphere(c, (j - 3.5) * 14, 0, 29, '#13233b');
    c.restore();
    oval(c, 0, 0, 30, 30, null, 0, '#f5c37a', 1.25);
  }
}
export function weights() {
  const others = counterweights();
  const moon = (g, i) => weight(g, null, i);
  const face = (g, i) => {
    if (after[i]) weight(g, after[i], i);
  };
  let current,
    phases,
    lettering,
    before = '',
    after = '',
    ready = '';
  return (c, app, t, wind, open, lift) => {
    if (current !== app) {
      current = app;
      ({ before, after } = spelling(app));
    }
    if (!after && others(c, app?.motion, t, wind, lift, open)) return;
    phases ??= sheet(105, 105, moon, 1.24, 8);
    if (after && !lettering) {
      lettering = sheet(105, 105, face, 1.24, 8);
      ready = after;
    }
    const n = after.length || 8;
    const gap = min(124, 853 / n);
    const k = min(1.13, gap / 109);
    for (let j = 0; j < n; j++) {
      const x = (j - 0.5 * n + 0.5) * gap;
      const swing = 0.063 * sin(2.04 * t) + 0.058 * lift * sin(j * 0.67 - 0.95 * t);
      const length = 108 + 16 * sin(j * 0.72 + 1.3 * t + wind) + 13 * lift * sin(j * 1.83);
      const revealed = !after ? 0 : j < before.length ? 1 : max(0, min(1, open * 1.94 - (0.94 * j) / n));
      place(c, x, 195, swing, k, () => {
        dash(c, 0, 0, 0, length, shade, 12);
        dash(c, 0, 0, 0, length, ivory, 6);
        for (let y = 4; y < length - 39; y += 14) {
          dash(c, -6, y, 6, y, shade, 8);
          dash(c, -6, y, 6, y, ivory, 3);
        }
        lens(c, 0, 0, 8, garnet);
        c.save();
        c.translate(0, length);
        c.scale(max(0.09, abs(cos(PI * revealed))), 1);
        if (revealed > 0.5) {
          lettering(c, j, ready !== after);
          ready = after;
        } else phases(c, j);
        c.restore();
      });
    }
  };
}
