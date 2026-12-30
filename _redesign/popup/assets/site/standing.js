/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The other apps: each one's own picture cut out of card, standing where the ice was.
import { join } from './kit/geo.js';
import { still } from './page.js';
import { TAU, clamp, mix } from './kit/shape.js';
import { PI, put, sp, spring } from './pop.js';
import { card, circle } from './paper.js';
import { picture } from './cut.js';

// the card behind it, the disc, the picture, and the pleats at its foot: one set after another, for as many apps as there are
const SETS = [
  ['#1f7a63', '#f4f0e6', '#d9402f', '#2f9c7c'],
  ['#d9402f', '#ffcb3d', '#14234a', '#ef6a4f'],
  ['#2f7fe0', '#fff8ea', '#ff5a1f', '#6aa9d6'],
  ['#ffcb3d', '#14234a', '#fff8ea', '#ffe08a'],
  ['#8a3f8f', '#ffd465', '#1f4d42', '#b56bb8'],
];
const scallop = (x, y, r, n, deep) =>
  Array.from({ length: n * 8 }, (_, i) => {
    const a = (i / (n * 8)) * TAU,
      q = r + deep * Math.abs(Math.sin((a * n) / 2));
    return [x + q * Math.cos(a), y + q * Math.sin(a)];
  });

export function standing(p, { x, z, high, lean }) {
  const made = new Map(),
    R = high / 2;
  const make = (app, i) => {
    const [back, disc, mark, foot] = SETS[(i + SETS.length - 1) % SETS.length],
      // A fluted paper wheel and separate feet. The eyelet stays fixed while
      // the wheel turns on it, and the little folded diamonds follow a beat behind.
      sheet = join([
        card(scallop(0, 0, R * 0.93, 16, R * 0.13), back, { z: -0.12, t: 0.08 }),
        card(circle(0, 0, R * 0.86, 72), disc, { z: 0.02, t: 0.07 }),
        picture(app, R * 1.52, '#120d0a', { x: 0.06, y: -0.07, z: 0.1, t: 0.05, edge: '#120d0a' }),
        picture(app, R * 1.52, mark, { z: 0.2, t: 0.2 }),
        Array.from({ length: 16 }, (_, j) => {
          const a = ((j + 0.5) * TAU) / 16;
          return card(
            circle(R * 0.948 * Math.cos(a), R * 0.948 * Math.sin(a), R * 0.039, 9),
            j % 2 ? disc : '#ffd465',
            { z: 0.04, t: 0.04 },
          );
        }),
      ]),
      feet = join(
        Array.from({ length: 9 }, (_, k) => {
          const q = k - 4,
            A = q * R * 0.239,
            H = R * (0.32 - Math.abs(q) * 0.043);
          return card(
            [
              [A - 0.44, 0],
              [A - 0.33, H * 0.58],
              [A, H],
              [A + 0.33, H * 0.58],
              [A + 0.44, 0],
            ].reverse(),
            k % 2 ? foot : back,
            { z: 0.31 + (k % 2) * 0.09, t: 0.09 },
          );
        }),
      );
    return { sheet, feet };
  };

  // One axle, one pair of meshes and one hit target whatever the length of
  // the catalogue. Retain a few recently cut sheets for the return trip.
  let selected = null,
    next = null, // the one that waits until the old one is through its slit
    wait = 0,
    wheel,
    stand,
    alternate = false;
  const down = sp(),
    twirl = sp();
  p.each((f, dt) => {
    if (next && (wait -= dt) <= 0 && (!selected || down.x > 0.97)) raise(...next);
    if (!selected) return;
    spring(down, next ? 1 : 0, dt, next ? 120 : 62, next ? 21 : 8.5);
    const lie = mix(PI / 2 - 0.02, lean, p.flat),
      low = down.x * high * 1.17,
      wobble = still ? 0 : Math.sin(p.t * 1.6),
      wind = selected.motion === 'orbit' ? 0.17 : selected.motion === 'pour' ? 0.082 : 0.044,
      swivel = still ? (alternate ? -0.16 : 0) : spring(twirl, 0, dt, 66, 9) + wind * wobble;
    p.ground(x, z + (1 - p.flat) * 1.5, stand.matrix);
    stand.matrix.multiply(put(0, 0.02 - low, 0, -lie, 0, clamp(down.v * -0.012, -0.12, 0.12)));
    wheel.matrix.copy(stand.matrix).multiply(put(0, R * 1.06, 0, 0, wobble * 0.066, swivel));
  });
  const raise = (app, i) => {
    selected = app;
    next = null;
    if (!app) {
      if (wheel) wheel.visible = stand.visible = false;
      return;
    }
    const pair = made.get(app) ?? make(app, i);
    made.delete(app);
    made.set(app, pair);
    if (!wheel) {
      wheel = p.mesh(pair.sheet);
      stand = p.mesh(pair.feet);
      p.handle(wheel, { kind: 'press', tile: 'mark' });
    } else {
      wheel.geometry = pair.sheet;
      stand.geometry = pair.feet;
    }
    if (made.size > 4) {
      const [key, old] = made.entries().next().value;
      made.delete(key);
      old.sheet.dispose();
      old.feet.dispose();
    }
    wheel.visible = stand.visible = true;
    alternate = false;
    down.x = still ? 0 : 1;
    down.v = 0;
    twirl.x = 0.78;
    twirl.v = -3.6;
  };
  return {
    // The old one goes down through its slit first, or the ice does; then the
    // new one comes up. Only the last choice is cut out of its card.
    show(app, i) {
      if (still) raise(app, i);
      else if (app === selected) next = null;
      else {
        if (!next) wait = 0.4;
        next = [app, i];
      }
    },
    nudge() {
      if (!selected) return;
      alternate = !alternate;
      if (!still) {
        twirl.x = (alternate ? -1 : 1) * TAU;
        twirl.v = 0;
        down.v = 2.8;
      }
    },
  };
}
