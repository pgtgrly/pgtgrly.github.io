/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Walk along the midway in front of the distant tents. Each attraction
// stays beside its own ticket while the text goes by.
import { journey } from './journey.js';
import { min, max, mix, ease } from './paintbox.js';
import words from './words.js';
import { distance, twilight } from './fairground.js';
import { carousel, pavilion } from './round.js';
import { orchestra, play } from './concert.js';
import { buildCoach, carriage } from './coach.js';
import { machine, print } from './press.js';
import { wheel, turn } from './wheel.js';
import { drives, tick, tap, change, glitter } from './rides.js';

const store = [
  { w: 967, h: 767, make: pavilion },
  { w: 831, h: 690, make: orchestra },
  { w: 915, h: 672, make: buildCoach },
  { w: 842, h: 693, make: machine },
  { w: 742, h: 786, make: wheel },
];

function clear(b) {
  if (b instanceof HTMLCanvasElement) {
    if (b.width > 1) b.width = b.height = 1;
  } else if (b && typeof b === 'object') Object.values(b).forEach(clear);
}

// Carvings and brasswork are painted once, as the ride comes into view.
// A small change in the available space need not recut the whole set.
function carvings(ride, sharp) {
  const res = min(1.25, max(0.55, Math.ceil(sharp * 8 - 0.33) / 8));
  if (!ride.cast || Math.abs(res - ride.res) > 0.21) {
    clear(ride.cast);
    ride.cast = ride.make(res, words.name);
    ride.res = res;
  }
  return ride.cast;
}

function centre(s, i) {
  const r = s.frame(i);
  // On a short screen with larger text the two rows of links can
  // reach well into the poster. Keep the canopy beneath them.
  const limit = i ? s.H * 0.5 : max(s.H * 0.5, r.y - r.h * 0.5 + s.H * 0.22);
  return min(r.y, limit);
}
function site(s, i) {
  const { w, h, x } = s.frame(i);
  // The column of text can be several screens tall in landscape.
  const y = centre(s, i);
  const q = store[i];
  const width = i === 0 && s.W < 560 ? w * 1.208 : w;
  const k = min(width / q.w, h / q.h);
  return { x, y, k, r: (q.w * k) / 2, ground: y + q.h * k * 0.304 };
}
function ride(s, d, i, place, x) {
  const { c, app, sharp } = s;
  const { y, k } = place;
  if (k <= 0 || x + place.r <= 0 || x - place.r >= s.W) return;
  const b = carvings(store[i], k * sharp);
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  if (i === 0) carousel(c, b, d.angle, d.t * 2.7, d.kick);
  if (i === 1) play(c, b, d.key, d.reed);
  if (i === 2) carriage(c, b, d.t, app, d.coach);
  if (i === 3) print(c, b, d.t, d.spun);
  if (i === 4) turn(c, b, d.cabins, d.wheel, d.throttle, d.t);
  c.restore();
}

function draw(s, street, d) {
  const { c, W, H, u } = s;
  const i = Math.floor(u),
    j = Math.ceil(u);
  const a = site(s, i),
    b = j === i ? a : site(s, j);
  // On a phone the next ride enters the opening between two tickets.
  // Tilt the boardwalk down to meet the opening as it rises into view.
  const portrait = !s.calm && s.frame(1).x < W * 0.55;
  const f = u - i;
  const q = portrait ? f + 0.65 * f * (1 - f) : f;
  const lift = portrait ? max(0, s.frame(j).top - s.scroll) * (f ? ease(f * 2.78) : 1) : 0;
  const level = min(0.89 * H, mix(a.ground, b.ground, q) + lift);
  const floor = min(0.87 * H, max(H * 0.27, level));
  a.y += level - a.ground;
  if (q) b.y += level - b.ground;
  c.lineJoin = c.lineCap = 'round';
  twilight(c, street, W, H, floor, u, d.t);
  const x = mix(a.x, b.x, q);
  const stride = max(b.x + a.r, W - a.x + b.r, a.r + b.r) + 0.07 * W;
  ride(s, d, i, a, x - q * stride);
  if (q) ride(s, d, i + 1, b, x + (1 - q) * stride);
  if (!s.calm) glitter(d, c);
}

async function open() {
  await document.fonts?.load('900 80px Fraunces').catch(() => {});
  const d = drives();
  let street;
  const s = journey({
    settle: 3,
    pixels: 2190000,
    fixed: true,
    topInset: 56,
    size: (q) => {
      street ??= distance(min(q.W, q.H) < 580);
    },
    prepare: (q, next) => carvings(store[next], site(q, next).k * q.sharp),
    draw: (a) => draw(a, street, d),
    tick: (a, dt) => tick(d, a, dt),
    tap: (a, x, y, i) => tap(d, a, x, y, i),
    change: (a, dir) => change(d, a, dir),
  });
  if (!s) return;
  for (const button of document.querySelectorAll('[data-ride]')) {
    let side = -1;
    const i = s.frames.findIndex((r) => r.name === button.dataset.ride);
    if (i < 0) continue;
    button.addEventListener('click', () => {
      const { x, w } = s.frame(i);
      side *= -1;
      s.act(() => tap(d, s, x + side * w * 0.24, centre(s, i), i));
    });
  }
}
open();
