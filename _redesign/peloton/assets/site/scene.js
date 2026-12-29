/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// From the finish line up the pass, into the workshop and back through
// the velodrome. Distances on the road are expressed in wheel radii.
import { journey } from './journey.js';
import { whenVisible } from './visible.js';
import { min, max, abs, ease } from './paintbox.js';
import { press, rect } from './paint.js';
import { sprint } from './sprint.js';
import { summit } from './summit.js';
import { wind } from './wind.js';
import { velodrome } from './velodrome.js';
import { podium } from './podium.js';

await Promise.allSettled([
  document.fonts.load('400 224px "Racing Sans One"'),
  document.fonts.load('700 72px "Encode Sans Semi Condensed"'),
]);
await whenVisible();
const plans = [sprint, summit, wind, velodrome, podium];
const extents = [
  [1130, 1056],
  [1210, 926],
  [1192, 933],
  [1200, 920],
  [1081, 985],
];
const noise = ['jump', 'rail', 'shift', 'gun', 'win'];
const pursuit = document.querySelector?.('.track [data-tap]');
const raise = document.querySelector?.('.podium [data-tap]');
const sprintTap = document.querySelector?.('.sprint [data-tap]');
const gears = { attract: 'pull', pop: 'spoke', pour: 'slip', orbit: 'free' };
// Keep the race clock separate from the last tap. A quick second tap
// reverses the cable cars, rider or medal from the position already on
// screen. Pedals and wheels continue forwards from their current angle.
const moves = [1.27, 2.409, 0.79, 1.06, 0.71].map((duration) => ({
  duration,
  count: 0,
  start: 0,
  at: 0,
  base: 0,
  launch: 0,
}));
function lap(s, m) {
  return m.count === 0 ? 0 : s.calm ? 1 : ease((s.t - m.at) / m.duration);
}
function mark(s, i) {
  const m = moves[i];
  const back = m.count && !s.calm ? max(0, m.duration - (s.t - m.start)) : 0;
  m.base += lap(s, m);
  m.start = s.t - back;
  m.at = s.t;
  m.count++;
  if (m.count === 1 || (i === 4 && m.count % 2)) m.launch = s.t;
  return m.count;
}
function pose(s, i) {
  const m = moves[i];
  m.age = m.count ? s.t - m.at : -1;
  m.flight = m.count ? s.t - m.launch : -1;
  const u = !m.count || s.calm ? 1 : ease((s.t - m.start) / m.duration);
  m.position = m.count % 2 ? u : 1 - u;
  m.phase = m.base + lap(s, m);
  return m;
}
const say = (detail) => document.dispatchEvent(new CustomEvent('noise', { detail }));
const cache = new Map();
let direction = 0;
const side = (s, f) => s.W >= 528 && abs(f.x - s.W * 0.5) > s.W * 0.101;
function forget(i) {
  cache.get(i)?.release();
  cache.delete(i);
}
function print(s, i) {
  const { W, H, sharp, low } = s;
  const f = s.frame(i);
  const across = side(s, f);
  const excess = f.end - f.top;
  const visible = across ? max(1, f.h - excess) : min(f.h, H);
  const [w, h] = extents[i];
  const k = min(f.w / w, visible / h);
  if (!(k > 0)) return;
  const x = f.x,
    y = f.y - (across ? excess * 0.5 : 0);
  const old = cache.get(i);
  if (old && old.x === x && old.y === y && old.k === k) return old;
  if (old) forget(i);
  if (cache.size >= 2) {
    let far = i;
    for (const j of cache.keys()) if (abs(j - i) > abs(far - i)) far = j;
    forget(far);
  }
  const d = min(low ? 0.695 : 1.19, max(0.289, Math.ceil(k * sharp * 8.79) / 8));
  const view = {
    W,
    H,
    k,
    x,
    y,
    across,
    height: visible / k,
    left: -x / k,
    right: (W - x) / k,
    top: -y / k,
    bottom: (H - y) / k,
    hold(sheets, paint, precise = false) {
      // A background never needs the same density as spokes or lettering.
      const grade = min(
        sharp,
        low ? 0.74 : precise ? 1.26 : 0.96,
        Math.sqrt((low ? 590000 : 1490000) / (W * H)),
      );
      return sheets(
        W + 3,
        H + 3,
        (c) => {
          c.translate(x, y);
          c.scale(k, k);
          paint(c);
        },
        1,
        1,
        grade,
      );
    },
  };
  const made = press((stock, d, low) => plans[i](stock, d, low, view), d, low);
  const stored = { ...made, ...view };
  cache.set(i, stored);
  return stored;
}
function draw(s, i) {
  const { W, H, c, calm } = s;
  const f = s.frame(i),
    start = f.top - s.scroll;
  const end = i + 1 === plans.length ? H : s.frame(i + 1).top - s.scroll;
  if (end <= 0 || start >= H) return;
  const q = print(s, i);
  if (!q) return;
  const rest = min(f.end - s.scroll, max(start, 0));
  const t = calm ? 0 : s.t;
  c.save();
  c.beginPath();
  c.rect(0, Math.floor(start), W, Math.ceil(end) - Math.floor(start));
  c.clip();
  c.translate(0, rest);
  const lift = q.across ? 0 : start - rest;
  if (lift < 0 && q.play.floor) rect(c, 0, H + lift - 3, W, -lift + 6, q.play.floor);
  q.play.back(c, 0, q.play.floor ? lift : 0);
  const y = q.y + lift;
  if (y + rest + extents[i][1] * 0.67 * q.k > 0 && y + rest - extents[i][1] * 0.67 * q.k < H) {
    c.translate(q.x, y);
    c.scale(q.k, q.k);
    q.play.live(c, t, pose(s, i), calm, s.app, direction);
  }
  c.restore();
}
journey({
  settle: 0,
  pixels: 2180000,
  topInset: 56,
  size() {
    for (const i of cache.keys()) forget(i);
  },
  prepare(s, i) {
    print(s, i);
  },
  tap(s, x, y, i) {
    const n = mark(s, i);
    if (i === 0 && sprintTap)
      sprintTap.textContent = n % 2 ? 'Tap to rejoin the pack.' : 'Tap to break away.';
    if (i === 3 && pursuit && n === 1) pursuit.textContent = 'Tap for a burst of speed.';
    if (i === 4 && raise) raise.textContent = n % 2 ? 'Tap to lower the medal.' : 'Tap to raise the medal.';
    say(noise[i]);
  },
  change(s, d) {
    direction = d;
    const m = moves[2];
    m.base += lap(s, m);
    m.count = 0;
    say(gears[s.app?.motion] || 'spoke');
  },
  draw(s) {
    s.c.lineJoin = s.c.lineCap = 'round';
    for (let i = 0; i < plans.length; i++) draw(s, i);
  },
});
