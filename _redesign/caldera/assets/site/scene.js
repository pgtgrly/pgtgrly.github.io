/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { storm } from './storm.js';
import { foundry } from './foundry.js';
import { geode } from './geode.js';
import { rollers } from './rollers.js';
import { journey } from './journey.js';
import { island } from './island.js';
import { min, max, sin, clip, random } from './paintbox.js';
import { letters } from './basalt.js';

let rock,
  stacked,
  basin,
  last = -100,
  surge = 0;
const spew = (() => {
  const r = random(656);
  return Array.from({ length: 88 }, (_, i) => ({
    age: r(),
    x: (r() - 0.5) * 0.14,
    lift: 0.047 + 0.14 * r(),
    speed: 0.19 + r() * 0.38,
    side: (r() - 0.5) * 0.51,
    r: 0.0019 + 0.0052 * r() * (i % 4 ? 0.52 : 1),
  }));
})();
function fountain(s, basin) {
  const { c, t } = s,
    { X, Y, S } = basin;
  const fade = c.globalAlpha;
  const e = t - last;
  const pressure = surge * 0.33 + 0.05 * sin(t * 0.88) + 1.6 * clip(1 - e / 2);
  c.save();
  c.translate(X, Y - 2);
  c.scale(S, S);
  c.globalCompositeOperation = 'lighter';
  c.lineCap = 'round';
  const flame = c.createLinearGradient(0, 0, 0, -0.23 * (1 + pressure));
  flame.addColorStop(0, '#fffdbf8f');
  flame.addColorStop(0.44, '#ffa43367');
  flame.addColorStop(1, '#ff2b0600');
  for (let i = 0; i < 12; i++) {
    const j = (i / 11 - 0.5) * 0.22;
    const peak = (0.105 + 0.04 * sin(i * 14 + t * 2.18)) * (1 + pressure);
    c.beginPath();
    c.moveTo(j - 0.016, 0);
    c.bezierCurveTo(j + 0.008, -0.081, j - 0.012, -peak * 0.54, j * 1.24 + 0.015 * sin(i * 12 + t), -peak);
    c.quadraticCurveTo(j - 0.006, -peak * 0.29, j + 0.026, 0);
    c.fillStyle = flame;
    c.fill();
  }
  const n = s.low ? 42 : spew.length;
  for (let i = 0; i < n; i++) {
    const p = spew[i];
    const u = (p.age + p.speed * t) % 1;
    const x = p.x + p.side * u * (1 + 0.46 * pressure),
      height = p.lift * (1 + pressure),
      v = u * 1.33;
    const y = 4 * height * v * (v - 1);
    // Slag brightens on the way up and falls dark on the far slope.
    const a = p.r * (0.93 + 0.57 * pressure);
    c.strokeStyle = i % 7 ? '#ff8525' : '#fff2af';
    c.globalAlpha = fade * (1 - clip((u - 0.51) * 2.1));
    c.lineWidth = a;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x - p.side * 0.011, y - 0.046 * height * (v * 2 - 1));
    c.stroke();
  }
  c.restore();
}
function cover(s) {
  const { c, W, H } = s;
  const plate = s.frame(0);
  const stack = plate.w < plate.h * 1.72;
  if (stack !== stacked) {
    rock?.dispose();
    rock = letters(stack, s.low);
    stacked = stack;
  }
  const { slab, light, wall } = rock;
  const k = min(plate.w / slab.width, (plate.h * (stack ? 0.76 : 0.66)) / slab.height);
  const x = plate.x - (slab.width * k) / 2,
    y = plate.y - (slab.height * k) / 2 + plate.h * 0.065;
  const apex = max(H * 0.132, y - plate.h * 0.083);
  const water = min(H * 0.73, y + slab.height * k + plate.h * 0.065);
  if (!basin || basin.Y !== apex || basin.seaLevel !== water) {
    if (basin) basin.tile.width = basin.tile.height = 1;
    basin = island(s, apex, water);
  }
  c.drawImage(basin.tile, 0, 0, W, H);
  fountain(s, basin);
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  const hit = clip(1 - (s.t - last) / 1.16);
  c.translate(0, -12 * hit * sin(hit * 3.14));
  c.drawImage(slab, 0, 0);
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha *= clip(0.31 + 0.21 * sin(s.t * 1.6) + hit + 0.15 * surge);
  c.drawImage(light, wall * 0.5, 0);
  c.restore();
}
const stops = [null, storm, foundry, geode, rollers];
function draw(s) {
  const { c, W, H, scroll } = s;
  c.lineJoin = c.lineCap = 'round';
  const a = clip((scroll - s.frame(0).end) / (H * 0.86));
  if (a !== 0) {
    c.fillStyle = '#100e15';
    c.fillRect(0, 0, W, H);
  }
  if (a < 1) {
    c.save();
    c.globalAlpha = 1 - a;
    c.translate(0, -a * H * 0.46);
    cover(s);
    c.restore();
  }
  // Keep a reversal near the rim cheap, but the two large sheets
  // otherwise compete with the glass figures on high density screens.
  if (!s.low && s.u > 1.76 && rock) {
    if (basin) basin.tile.width = basin.tile.height = 1;
    basin = null;
    rock.dispose();
    rock = stacked = undefined;
  }
  for (let i = 1; i < stops.length; i++) {
    const b = s.frame(i);
    const k = min(b.w / 808, b.h / 622);
    const step = b.top > scroll ? b.top - scroll : min(0, b.end - scroll);
    const y = b.w > W * 0.73 ? b.y + b.top - scroll : min(H * 0.54, b.y) + step;
    if (y + 347 * k < 0 || y - 347 * k > H) continue;
    c.save();
    c.translate(b.x, y);
    c.scale(k, k);
    stops[i].draw(s);
    c.restore();
  }
}
await document.fonts.load('164px Anton');
journey({
  topInset: 56,
  pixels: 2260000,
  size() {
    if (basin) basin.tile.width = basin.tile.height = 1;
    basin = null;
  },
  prepare(s, i) {
    stops[i]?.prepare?.(s);
  },
  tap(s, x, y, i) {
    document.dispatchEvent(
      new CustomEvent('noise', { detail: ['vent', 'strike', 'pour', 'break', 'wave'][i] }),
    );
    if (!i) {
      last = s.t;
      surge = 1 - surge;
    } else stops[i]?.tap(s, x, y);
  },
  change: foundry.change,
  draw,
});
