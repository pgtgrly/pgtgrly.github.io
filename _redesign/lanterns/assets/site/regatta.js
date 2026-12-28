/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The central lantern is block-printed with the active app's own cut. The tackle lifts it to reveal the word.
import { list } from './words.js';
import { draw as mark } from './marks.js';
import { robot, fetch, fizz } from './boatmen.js';
import { cabin, deck, prepareBoat } from './barque.js';
import { light, hang, tassel } from './silk.js';
import { place, oval, line, brush, wash, bloom, ease, sin, cos, TAU } from './paintbox.js';
const gold = '#ffde69';
const colours = { pop: 0, attract: 2, orbit: 4, pour: 3 };
const unsigned = list.filter((entry) => !entry.mark);
// An unprinted lantern takes its silk and petal count from the game.
const silks = [4, 2, 0, 3, 1];
const flower = (app) => silks[unsigned.indexOf(app) % silks.length] ?? 0;
function emblem(c, app, t) {
  if (!app?.mark) {
    // In the absence of a cut, use the flower from the last crossing.
    const petals = 6 + flower(app);
    oval(c, 0, 0, 33, 33, '#601429', 0, gold, 1.57);
    for (let i = 0; i < petals; i++)
      place(c, 0, 0, (i * TAU) / petals, 1, () => {
        brush(c, 'M0 -7Q-11 -16 0 -28Q11 -16 0 -7Z', gold);
      });
    oval(c, 0, 0, 6, 6, '#fff4a2');
    return;
  }
  // Cut from dark foil, with a narrow bevel that catches the light as the lamp swings.
  const x = 22 * sin(t * 1.13),
    y = 13 * cos(t * 1.61);
  const colour = wash(
    c,
    x - 29,
    y - 18,
    x + 32,
    y + 14,
    '#2f0f2d',
    '#551536',
    '#89203a',
    '#470d29',
    '#281431',
  );
  c.fillStyle = '#fff8a6';
  mark(c, app, 0, 1.7, 85);
  c.fillStyle = '#be4b1e';
  mark(c, app, 0, -1, 86);
  c.fillStyle = colour;
  mark(c, app, 0, 0, 85);
}
function star(c, x, y, k, a) {
  light(c, x, y, 29 * k, 1, 0.78);
  place(c, x, y, a, k, () => {
    brush(c, 'M0 -15Q1 -2 11 0Q1 2 0 15Q-1 2 -11 0Q-1 -2 0 -15', '#fffda8', gold, 0.94);
  });
}
// Two inclined orbits, one on each side of the globe. The near half of each arc
// crosses the lantern, low enough to leave the stamp clear.
function comets(c, t, front, amount) {
  for (let j = -1; j <= 1; j += 2) {
    const a = t * 1.52 + j * 1.56;
    for (let i = 18; i >= 0; i--) {
      const v = a - 0.056 * i;
      const x = 204 * cos(v),
        y = 156 * sin(v) + j * 0.22 * x;
      if (sin(v) > 0 !== front) continue;
      const k = amount * (1 - i / 19);
      if (i) oval(c, x, y, 3.9 * k, 3.9 * k, '#fff19c');
      else {
        light(c, x, y, 37 * k, 4, 0.83);
        oval(
          c,
          x,
          y,
          11 * k,
          11 * k,
          bloom(c, x - 3, y - 4, 16 * k, '#fffced', '#bdefff', '#6823b2'),
          0,
          gold,
          2.1,
        );
      }
    }
  }
}
function loose(c, t, open, motion, lean) {
  const amount = 0.84 + open * 0.34 + Math.abs(lean) * 0.42;
  if (motion === 'orbit') return comets(c, t, false, amount);
  for (let i = 0; i < 18; i++) {
    const phase = (i * 0.671 + t * 0.59) % 1;
    const angle = (i / 18) * TAU + t * 0.78;
    const d = i % 2 ? -1 : 1;
    const k = amount * (0.94 + 0.21 * cos(t * 2.1 + i)) * sin(TAU * 0.5 * phase);
    if (k < 0.053) continue;
    if (motion === 'attract') {
      const radius = 144 * (1 - phase);
      const x = d * (69 + radius * cos(phase * 1.58 + sin(i * 2.1)));
      const y = -102 - radius * (0.49 + 0.49 * sin(i * 3.6 + 0.58 * phase));
      star(c, x, y, k * 0.87, angle);
    } else if (motion === 'pour') {
      const y = 371 * phase * phase - 179;
      const x = d * (172 + 15 * sin(t + i * 1.3));
      light(c, x, y, 28 * k, 3, 0.68);
      place(c, x, y, 0.043 * sin(i + t), k, () => {
        brush(
          c,
          'M0 -19Q3 -10 8 -2A9 9 0 1 1 -8 -2Q-3 -10 0 -19',
          bloom(c, -3, 0, 15, '#fffceb', '#88ffe7', '#156a92'),
          gold,
          1.77,
        );
      });
    } else {
      const r = 156 + 48 * phase;
      star(c, cos(angle) * r, sin(angle) * (r + 12), k, angle);
    }
  }
}
function flag(c, t, app, open, lean, tone) {
  const motion = app?.motion;
  const a = sin(t * 1.48) * 0.054 + lean * 0.21;
  const x = sin(a) * -152;
  const y = -53 - 55 * open + cos(t * 1.37) * 4;
  const cord = new Path2D();
  cord.moveTo(0, -296);
  cord.lineTo(x, y);
  line(c, cord, '#411332', 7);
  line(c, cord, gold, 2.41);
  place(c, x, y, a, 1, () => {
    light(c, 0, 0, 316, tone, 0.69);
    light(c, 0, 0, 228, 1, 0.49 + open * 0.21);
    if (motion !== 'attract') loose(c, t, open, motion, lean);
    const pulse = 0.024 * cos(t * 2.62);
    const squash = motion === 'pop' ? 1 + pulse + 0.078 * lean : 1;
    c.scale(squash, 1 / squash);
    hang(c, 0, 0, 178, 0, (screen) => emblem(screen, app, t), 0, tone, false);
    if (motion === 'attract') loose(c, t, open, motion, lean);
    if (motion === 'orbit') comets(c, t, true, 0.84 + open * 0.34 + Math.abs(lean) * 0.42);
    if (open > 0) tassel(c, 0, 173, sin(t * 3.7) * 0.19, open * 0.92);
  });
}
export function regatta() {
  const button = document.querySelector('[data-launch]');
  let hoisted = false,
    raised = -9,
    previous = 0,
    turned = -9,
    direction = 1;
  function high(s) {
    if (s.calm) return hoisted ? 1 : 0;
    return previous + ((hoisted ? 1 : 0) - previous) * ease((s.t - raised) / 0.42);
  }
  function set(state) {
    hoisted = state;
    const label = state ? 'Lower the lantern' : 'Raise the lantern';
    if (button) {
      if (button.textContent !== label) button.textContent = label;
      button.toggleAttribute('data-raised', state);
    }
  }
  return {
    prepare: prepareBoat,
    tap(s) {
      previous = high(s);
      raised = s.t;
      set(!hoisted);
    },
    change(s, d) {
      direction = d;
      previous = high(s);
      raised = turned = s.t;
      set(false);
    },
    draw(s, t) {
      const open = high(s);
      const since = s.t - turned;
      const lean = s.calm ? 0 : direction * cos(since * 9.1) * ease(1 - since / 0.74);
      const { c, app } = s;
      place(c, 0, cos(t * 1.43) * 6, 0.018 * sin(t * 1.34), 1, () => {
        deck(c, t);
        robot(c, t, open, lean);
        fetch(c, t, open, lean);
        const tone = colours[app?.motion] ?? flower(app);
        flag(c, t, app, open, lean, tone);
        if (app?.guest === 'fizz' && open > 0.06) fizz(c, t, open);
        cabin(c, t, app, open, tone);
      });
    },
  };
}
