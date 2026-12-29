/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The terminal. Two rows of freight under the bridge, or one long
// train on a shallow screen. The last box is still on the spreader.
import words, { nameRows } from './words.js';
import { min, sin, cos, clip, random, oval, paper, ease } from './paintbox.js';
import { ink, ice, paint, rect, bar, face, block, crate, letter, stripe, axle } from './steel.js';
import { portal, ropes, bogie, lock } from './crane.js';
import { buoy } from './water.js';
import { sailing } from './tug.js';

function wharf(c, y) {
  const x = -811,
    span = 1440;
  face(
    c,
    [
      x + 26,
      y + 19,
      x + span,
      y + 20,
      x + span + 354,
      y - 201,
      x + span + 389,
      y - 108,
      x + span + 290,
      y + 115,
      x + 248,
      y + 130,
    ],
    '#005e74a3',
  );
  block(c, x, y + 66, span, 81, 492, ['#39616a', '#d7d0ab', '#1e4a5b', '#63818a']);
  for (let i = 0; i < 21; i++) {
    const X = x + i * 68;
    bar(c, X, y - 18, X + 262, y - 249, 1, '#847656');
    rect(c, X + 3, y - 16, 58, 9, i % 2 ? '#fca33d' : ink);
    rect(c, X + 4, y + 20, 10, 42, ink);
    rect(c, X + 6, y + 19, 8, 28, '#41686e');
    if (i % 2) continue;
    axle(c, X + 24, y + 29, 16);
    block(c, X + 17, y - 22, 18, 19, 12, paint.dark);
    rect(c, X + 13, y - 44, 26, 7, ice, ink);
  }
  for (let i = 0; i < 17; i++) {
    rect(c, x + 38 + i * 77, y - 57, 42, 9, ice);
    rect(c, x + 86 + i * 77, y - 242, 37, 7, ice);
  }
  const tint = ['#815342', '#856255', '#353840', '#b58656'];
  block(c, -757, y - 90, 1408, 22, 63, tint);
  for (let i = 0; i < 38; i++) rect(c, -729 + i * 36, y - 112, 6, 21, ink);
  for (const offset of [-131, -82]) {
    rect(c, -746, y + offset, 1391, 12, ink);
    rect(c, -746, y + offset, 1391, 3, '#b6c5bc');
  }
  for (let i = 0; i < 8; i++) {
    const X = -746 + i * 172;
    for (const shift of [25, 57, 130]) axle(c, X + shift, y - 104, 20);
    block(c, X, y - 121, 167, 26, 92, paint.dark);
    stripe(c, X + 17, y - 143, 47, 12);
    rect(c, X + 68, y - 139, 89, 5, '#38858c');
  }
}
function yard(c, base, low) {
  const p = [paint.red, paint.moss, paint.blue, paint.pearl, paint.teal, paint.yellow];
  const r = random(375);
  for (let row = 0; row < 2; row++) {
    const y = base - 218 + 61 * row;
    for (let i = 0; i < 9; i++) {
      const x = -654 + 167 * i + row * 27;
      for (let j = 0, n = 1 + Math.floor(r() * 2.7); j < n; j++) {
        crate(c, x, y - 57 * j, 154, 57, 87, p[Math.floor(r() * p.length)], true);
        if (!low) {
          rect(c, x + 9, y - 57 * j - 18, 16, 8, ice);
          rect(c, x + 27, y - 57 * j - 14, 23, 4, ink);
        }
      }
    }
  }
}
function print(c, row, x, y, w, h, d, active) {
  const paintJob = row.tone;
  let start = x;
  const dx = w / (row.txt.length + 0.02);
  for (let i = 0; i < row.txt.length - (active ? 1 : 0); i++) {
    const symbol = row.txt[i];
    if (symbol !== ' ') letter(c, start, y, dx - 2, h, d, paintJob, symbol);
    start += dx;
  }
  return { x: start, y, width: dx - 2, h, d, col: paintJob, text: row.txt.at(-1) };
}
function build(kind, low, density) {
  const tall = kind === 'tower',
    one = kind === 'line';
  const H = tall ? 256 : one ? 124 : 147;
  const D = tall ? 141 : 78;
  const y = one ? 61 : H;
  const floor = y + 148;
  const top = tall ? -572 : one ? -201 : -304;
  const all = nameRows.filter(Boolean);
  const lower = { txt: all[1], tone: paint.blue };
  const upper = { txt: (one ? all.join(' ') : all[0]) || words.name, tone: paint.orange };
  const end = tall ? 846 : one ? 446 : 561;
  const span = 1820;
  let hook;
  const dock = paper(
    span,
    end + floor + 164,
    (c) => {
      c.translate(815, end);
      wharf(c, floor);
      yard(c, floor - 41, low);
      portal(c, -627, floor - 130, 609, top);
      // The wagon is out of the sun. Leave the vertical side in shadow,
      // including the break where a crane wheel crosses the track.
      rect(c, -561, y - 23, 1109, 25, '#151d33da');
      if (!one && lower.txt) {
        print(c, lower, -541, y, 1004, H, D, false);
        face(c, [-539, y - H, 384, y - H, 422, y - H + 19, -541, y - H + 26], '#0f223764');
      }
      hook = print(c, upper, -541, one ? y : 0, 1004, H, D, true);
      // An oblique shadow under the bridge and along the nearest rail.
      face(c, [-534, hook.y - H + 7, -484, hook.y - H + 7, -343, hook.y - 4, -388, hook.y - 4], '#40193523');
      face(c, [-492, hook.y - H + 7, -478, hook.y - H + 7, -336, hook.y - 4, -343, hook.y - 4], '#4019351b');
    },
    density,
  );
  const { width, h, d, col, text } = hook;
  const load = paper(
    width + 128,
    h + 174,
    (c) => {
      c.translate(22, h + 152);
      letter(c, 0, 0, width, h, d, col, text);
      c.translate(width * 0.5, -h);
      lock(c, width * 0.93);
    },
    low ? 0.89 : 1.32,
  );
  return { dock, load, hook, kind, span, top, end, floor, y, density };
}
function cargo(s, k) {
  const { c, t } = s;
  const { hook, top, load, kind } = rack;
  const { x, y, width, h } = hook;
  const high = kind === 'tower';
  const pressure = s.calm ? raised : level(t);
  const a = clip(1 - (t - start) / 2.75);
  const w = s.calm ? 0 : sin(t * 1.27) * 0.28 + a * sin((1 - a) * 15.7);
  const swing = w * width * 0.109;
  const X = x + width * 0.5 + swing;
  const lift = high ? 88 : kind === 'line' ? 24 : 43;
  const height = y - 8 - lift * (0.21 + 0.79 * pressure) - h;
  const angle = 0.037 * w;
  const axis = x + width * 0.56;
  const fix = top + 49;
  rect(c, x + 17, y - 8, width - 27, 8, '#0f2438a4');
  ropes(c, axis, fix, X, height - 16, width, angle);
  bogie(c, axis, fix, width + 7);
  c.save();
  c.translate(X, height);
  c.rotate(angle);
  c.drawImage(load, -width * 0.5 - 22, -152, width + 128, h + 174);
  c.restore();
  const blink = sin(t * 6.9) > 0.14 && !s.calm;
  if (blink) oval(c, axis + 11, fix - 28, 8 * k, 8 * k, '#fff0a15c');
}
let rack,
  start = -20,
  raised = 1,
  from = 1;
function level(t) {
  const a = clip((t - start) * 0.79);
  return from + (raised - from) * ease(a) + 0.038 * sin(a * 12.566) * (1 - a);
}
function tap(s) {
  from = level(s.t);
  start = s.t;
  raised = 1 - raised;
}
function drop() {
  if (!rack) return;
  rack.dock.width = rack.dock.height = rack.load.width = rack.load.height = 1;
  rack = null;
}
function draw(s, x, y, b) {
  const { c, W, H, t } = s;
  const ratio = b.w / b.h;
  const kind = ratio < 1.26 ? 'tower' : ratio > 2.56 ? 'line' : 'train';
  const k = min(b.w / 1130, b.h / (kind === 'line' ? 289 : kind === 'tower' ? 1050 : 607));
  // On a small phone the dock can cost 5 MiB at the default
  // density. Leave enough samples to shear the ribs of the freight,
  // and reuse the denser copy if the browser bars come back.
  const density = s.low ? (k * s.sharp < 0.48 ? 0.56 : 0.72) : 1.05;
  if (!rack || rack.kind !== kind || rack.density < density) {
    drop();
    rack = build(kind, s.low, density);
  }
  c.save();
  c.translate(x + 27 * k, y + 11 * k);
  c.scale(k, k);
  c.transform(1, -0.088, 0, 1, 0, 0);
  const { end, span, floor, dock } = rack;
  c.drawImage(dock, -815, -end, span, end + floor + 164);
  cargo(s, min(1 / k, 1.34));
  const n = (W * 0.5) / k;
  if (H > 490)
    buoy(c, min(n * 0.66, 488), floor + 218 + 7 * sin(t * 1.04), 0.13 * cos(t * 2), sin(t * 4) > 0.38);
  if (b.h / k > 1400) {
    const direction = sin(t * 0.18 + 0.51);
    c.save();
    c.translate(-215 + direction * 126, 739);
    c.scale(0.61, 0.61);
    sailing(s, true);
    c.restore();
  }
  c.restore();
}
export const quay = { draw, tap, drop };
