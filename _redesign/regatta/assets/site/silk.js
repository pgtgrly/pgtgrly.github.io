/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The mainsail carries an embroidered mark. Nautical signal flags unfold along the rail.
import { draw } from './marks.js';
import { spelling } from './words.js';
import { embroidery, bearingRose } from './trims.js';
import { place, line, brush, oval, wash, sin, cos, min, ease, mix, TAU } from './paintbox.js';
import {
  print,
  ink,
  dark,
  blue,
  sail,
  sea,
  wake,
  vermillion,
  scarlet,
  sun,
  gold,
  lemon,
  patch,
  knot,
  dash,
} from './ink.js';

// The clew swings down as wind fills the sail. Everything bears away
// from the luff at the mast, including the appliqué and needle holes.
const cloth = new Path2D('M0 -358C285 -406 491 -167 510 53Q336 156 0 89Z');
const arc = new Path2D('M9 -337C257 -380 462 -169 487 43Q311 130 9 76Z');
const scheme = {
  attract: [vermillion, scarlet, lemon, ink],
  orbit: [ink, dark, sun, wake],
  pour: [blue, dark, wake, sail],
  pop: [sun, gold, scarlet, ink],
};
const salt = [sea, ink, sail, ink];
function spars(c, high, low, edge) {
  brush(c, cloth, high, ink, 5.5);
  c.save();
  c.clip(cloth);
  brush(c, 'M-7 -339C229 -377 435 -183 475 41L437 37C393 -161 228 -320 -14 -307Z', edge);
  brush(c, 'M35 115Q315 148 527 8L510 109L28 160Z', low);
  for (let i = 1; i <= 5; i++) {
    const x = i * 76;
    line(c, 'M0 -358Q' + x * 1.08 + ' -216 ' + x + ' 105', '#fff8bd96', 1.9);
  }
  const light = wash(c, 0, 0, 484, -147, '#00004235', '#fffcdb10', '#fffbe838', '#f4ebbd00', '#14043928');
  c.fillStyle = light;
  c.fillRect(-5, -373, 553, 540);
  brush(c, 'M-3 80Q235 87 427 -12Q222 101 -2 94Z', '#fffadc69');
  c.restore();
  for (const [dy, colour] of [
    [0, ink],
    [4, sail],
  ]) {
    c.save();
    c.translate(0, dy);
    c.setLineDash([4, 7]);
    line(c, arc, colour, 2.4);
    c.restore();
  }
  for (let i = 0; i < 11; i++) knot(c, 0, 76 - 42 * i, 6);
  knot(c, 500, 45, 7);
}
function badge(c, app, t, pulse, k, colour, hem) {
  const flow = app?.motion;
  const dx = flow === 'orbit' ? 7 * cos(1.42 * t) : 0;
  const dy = flow === 'pour' ? 9 * sin(t * 2) : flow === 'orbit' ? 7 * sin(1.42 * t) : 0;
  const a = 0.023 * sin(t * 1.67) + 0.17 * pulse + (flow === 'attract' ? 0.053 * sin(3.6 * t) : 0);
  place(c, 210 + dx, -97 + dy, a, k, () => {
    const wide = 1 + 0.024 * sin(t * 2) + (flow === 'attract' ? 0.058 * sin(3.6 * t) : 0);
    const high = 1 + 0.019 * cos(t * 2) + (flow === 'pop' ? 0.032 * cos(t * 3.78) : 0);
    c.scale(wide, high);
    if (!app) {
      line(c, 'M0 -118V114M-110 -6Q-26 142 0 119Q24 142 110 -6M-53 -53H53', hem, 18);
      oval(c, 0, -102, 26, 26, sail, 0, hem, 15);
      return;
    }
    embroidery(c, app, t, pulse);
    c.fillStyle = '#142d4666';
    draw(c, app, 4, 10, 292);
    c.fillStyle = colour;
    draw(c, app, 0, 0, 292);
    c.save();
    c.translate(-146, -146);
    c.scale(2.92, 2.92);
    line(c, badgeOutline(app), hem, 1.52);
    c.setLineDash([0.75, 1.31]);
    line(c, badgeOutline(app), colour, 0.72);
    c.restore();
    if (!app.mark) bearingRose(c, app, t);
  });
}
let last, outline;
function badgeOutline(app) {
  if (!outline || last !== app) {
    last = app;
    outline = new Path2D(app?.mark || 'M50 10A40 40 0 1 0 50 90A40 40 0 1 0 50 10Z');
  }
  return outline;
}

// The dye changes across the whole mainsail at once, even if the
// visitor has already passed several destinations before this frame.
export function mainsail() {
  let coat = salt;
  let dressed;
  function paint(c) {
    c.translate(-252, 0);
    spars(c, coat[0], coat[1], coat[2]);
  }
  return (c, app, t, tack, wind) => {
    const inks = scheme[app?.motion] ?? salt;
    const [high, , thread, hem] = inks;
    const changed = dressed && inks !== coat;
    coat = inks;
    dressed ??= print(546, 532, paint, 1.19, -117);
    const side = 0.95 + 0.038 * cos(1.78 * t) - 0.102 * tack - 0.12 * wind;
    place(c, -179, 0, -0.079 * tack + 0.014 * sin(1.45 * t), 1, () => {
      c.scale(side, 1);
      c.translate(252, 0);
      dressed(c, changed);
      c.translate(-252, 0);
      c.save();
      c.clip(cloth);
      badge(c, app, t, wind, 1 - 0.099 * Math.abs(wind), thread, hem);
      c.restore();
    });
    // Wind vane repeats the stripe woven through the mainsail.
    place(c, -175, -365, 0.069 * cos(t * 3.42), 1, () => {
      brush(
        c,
        'M0 0Q-45 -27 -85 -7Q-114 6 -153 -16L-120 13L-147 40Q-108 57 -77 37Q-47 20 0 50Z',
        thread,
        ink,
        4.4,
      );
      line(c, 'M-13 16Q-50 4 -85 17Q-101 24 -115 20', high, 13);
    });
  };
}
function pennant(c, x, y, a, k, i, letter, palette) {
  const pair = i % 2 ? [palette[0], palette[2]] : [sail, ink];
  place(c, x, y, a, k, () => {
    const edge = pair[0] === sun ? ink : pair[1];
    brush(c, 'M-38 -18H38V60L0 49L-38 60Z', pair[0], ink, 4);
    patch(c, -37, -17, 74, 9, 1, sun);
    knot(c, -30, -13, 5);
    knot(c, 30, -13, 5);
    if (letter) {
      c.textAlign = 'center';
      c.textBaseline = 'alphabetic';
      c.font = '900 56px Anybody, sans-serif';
      c.fillStyle = edge;
      c.fillText(letter, 0, 40, 65);
    } else {
      for (let j = 0; j < 3; j++) {
        place(c, 0, 18, ((i % 3) * TAU) / 8, 0.94, () => {
          dash(c, -22, -13 + 16 * j, 22, -13 + 16 * j, edge, 9);
        });
      }
    }
  });
}
export function signals() {
  let data, values, palette, flags;
  // Eight positions on one strip fit every spelling. Re-ink the same
  // flags on a change of sail, without creating new backing canvases.
  function rig(c, i) {
    if (i < (values.after.length || 6)) pennant(c, 0, 0, 0, 1, i, values.after[i], palette);
  }
  return (c, app, t, progress) => {
    const changed = flags && data !== app;
    if (!values || changed) {
      data = app;
      values = spelling(app);
      palette = scheme[app?.motion] ?? salt;
      flags ??= print(92, 92, rig, 1.24, 18, 8);
    }
    const n = values.after.length || 6;
    const count = values.after.length ? mix(values.before.length, n, ease(progress)) : n;
    const step = min(89, 618 / n);
    line(c, 'M-316 153Q0 190 316 153', ink, 8);
    line(c, 'M-316 153Q0 190 316 153', lemon, 3);
    for (let i = 0; i < n; i++) {
      const late = i >= values.before.length;
      const visible =
        late && values.after.length ? ease(progress * 1.5 - (i - values.before.length) * 0.068) : 1;
      if (visible <= 0) continue;
      const x = step * (i - (count - 1) * 0.5);
      const y = 185 - 0.00018 * x * x;
      const a = 0.068 * cos(t * 4 + i) - 0.0003 * x + 0.76 * (1 - visible);
      const pulling = !values.after.length;
      const unfurl = pulling ? 0.84 * (0.79 + 0.21 * cos(t * 2.87 - 0.58 * i) + 0.28 * progress) : visible;
      place(c, x, y, a + (pulling ? 0.21 * progress : 0), (step / 86) * unfurl, () =>
        flags(c, i === 0 && changed, i),
      );
    }
  };
}
