/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A five-deck ascent from the port to the last lit window in the sky.
import { journey } from './journey.js';
import { min, max, sin, place, clip, cos } from './paintbox.js';
import { moor } from './lines.js';
import { gauge } from './foundry.js';
import { whenVisible } from './visible.js';
import { sky } from './sky.js';
import { port } from './port.js';
import { airship, biplane } from './vessel.js';
import { cargo } from './cargo.js';
import { wheelhouse } from './wheelhouse.js';
import { post } from './post.js';
import { beacon } from './beacon.js';

const arrivals = { attract: 'latch', orbit: 'gyro', pour: 'ballast' };
const noise = (detail) => document.dispatchEvent(new CustomEvent('noise', { detail }));
const letters = Promise.allSettled([
  document.fonts.load('400 128px Rye'),
  document.fonts.load('400 18px Lora'),
]);
await whenVisible();
const day = sky();
await letters;
await whenVisible();
const sheds = port();

// A single plate for the current cut of the airship. The other cabins are
// printed at the first glimpse through a gap in the cloud.
let ship, short, ink;
const plans = [null, wheelhouse, cargo, post, beacon];
const built = [];
function make(i) {
  return (built[i] ??= plans[i]());
}
function fly(s) {
  const f = s.frame(0);
  const y = f.y + f.top - s.scroll;
  if (y + f.h * 0.55 < 0) return;
  const compact = f.w < 720 && f.h > f.w * 0.63;
  const density = min(1.42, max(1, (s.sharp * f.w) / (compact ? 864 : 1260)));
  // Keep one resolution across small changes as the URL bar comes and goes.
  if (!ship || short !== compact || Math.abs(ink - density) > 0.21) {
    short = compact;
    ink = density;
    ship = airship(short, ink);
  }
  const [w, h] = ship.bounds;
  const rise = clip(s.scroll / max(1, s.H));
  const drift = s.calm ? 0 : rise;
  const k = min((f.w / w) * (compact ? 1.044 : 1.001), (f.h * 0.997) / h);
  const gap = (f.h - h * k) / 2;
  if (compact) biplane(s, y + f.h / 2 - gap * 0.6, gap);
  place(s.c, f.x + drift * s.W * 0.15, y + drift * 23, -0.09 * drift, k * (1 - 0.26 * drift), () =>
    ship.draw(s),
  );
}

function cabin(s, i) {
  const f = s.frame(i);
  // Long lists have room for the art to stay aloft at their side.
  // On a single column its position follows the reserved space exactly.
  const stacked = Math.abs(f.x - 0.5 * s.W) < s.W * 0.09;
  const held = stacked ? f.top : min(f.end, max(f.top, s.scroll));
  const centre = stacked ? f.y : f.y - (f.end - f.top) * 0.5;
  const y = centre + held - s.scroll;
  const k = min(f.w / 1000, f.h / (i === 2 ? 656 : 680));
  const radius = (i === 4 ? 490 : 390) * k;
  if (y + max(radius, f.h * 0.5 + 40) < 0 || y - radius > s.H) return;
  const drift = s.calm ? 0 : sin(s.t * 0.93 + i);
  const tilt = s.calm ? 0 : 0.019 * cos(s.t * 0.77 + i) + 0.044 * (s.u - i);
  const u = clip(1 - Math.abs(s.u - i));
  const scale = stacked || s.calm ? 1 : 0.88 + 0.12 * u;
  const cabinY = y + drift * 6 * k;
  moor(s, i, f, stacked, y, f.x, cabinY, tilt, k * scale);
  place(s.c, f.x, cabinY, tilt, k * scale, () => make(i).draw(s));
}
function haul(s) {
  make(2).haul(s);
  noise('haul');
}
const ascent = journey({
  pixels: 3000000,
  settle: 0,
  size: gauge,
  // The next machine goes to the same press whether first seen
  // through the cloud or printed during a pause between stops.
  prepare(_, next) {
    make(next);
    if (next === 3) day.night();
  },
  change(s, d) {
    built[2]?.change(s, d);
    noise(arrivals[s.app?.motion] ?? 'turn');
  },
  tap(s, x, y, i) {
    if (i === 0) ship?.start(s);
    if (i === 1) make(1).toot(s);
    if (i === 2) return haul(s);
    if (i === 3) make(3).send(s);
    if (i === 4) make(4).call(s);
    noise(['engine', 'horn', 'haul', 'post', 'light'][i]);
  },
  draw(s) {
    s.c.lineJoin = s.c.lineCap = 'round';
    day.draw(s);
    day.clouds(s, true);
    sheds(s);
    fly(s);
    for (let i = 1; i < 5; i++) cabin(s, i);
    day.passing(s);
    day.print(s);
  },
});
document.querySelector('[data-haul]')?.addEventListener('click', () => ascent?.act(haul));
