/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Freight for the studio. The travelling crew fasten an enamel seal to
// each box before the wagon can go. On every change the new cargo is
// already here; only the movement of the hoist has to catch up.
import { spelling } from './words.js';
import { outline } from './marks.js';
import { paper, place, min, clip, sin, cos, PI, oval, wash } from './paintbox.js';
import { bar, rect, block, paint, ink, ice, crate, axle, stencil, stripe } from './steel.js';
import { ropes, lock, bogie, portal } from './crane.js';
import { team } from './dockcrew.js';
const freight = {
  pop: [paint.orange, ice, '#feeda5'],
  orbit: [paint.blue, '#ffe26b', '#ff954a'],
  attract: [paint.yellow, '#bf3027', '#ff5e36'],
  pour: [paint.teal, '#f4f3d9', '#b7eabd'],
};
const unknown = [paint.dark, ice, '#96ffd1'];
function rail(c) {
  c.translate(456, 347);
  c.lineJoin = c.lineCap = 'round';
  oval(c, 19, 273, 375, 51, '#15597780');
  block(c, -407, 277, 790, 50, 150, ['#194b5f', '#72919c', '#163546', '#447287'], 4);
  for (let i = 0; i < 18; i++) {
    rect(c, i * 44 - 394, 203, 16, 39, '#142f4288');
    rect(c, i * 44 - 401, 233, 16, 44, '#102837');
  }
  for (const y of [185, 244]) {
    rect(c, -409, y, 808, 12, ink);
    rect(c, -406, y, 799, 3, '#cec5a9');
  }
  portal(c, -342, 183, 289, -253);
  for (let i = -1; i <= 1; i += 2) {
    axle(c, i * 302, 218, 31);
    axle(c, i * 244, 218, 31);
    axle(c, i * 180, 218, 31);
    rect(c, i * 245 - 66, 211, 132, 11, '#ad4b2b', ink, 3);
    rect(c, i * 245 - 44, 200, 98, 10, '#af7450', ink, 2);
  }
  block(c, -379, 208, 743, 50, 71, paint.dark, 4);
  stripe(c, -348, 171, 100, 24);
  stripe(c, 234, 171, 100, 24);
  rect(c, -232, 168, 449, 6, '#ee8042');
  rect(c, -162, 195, 310, 8, '#0e2235');
  bogie(c, -8, -216, 288);
}
// An anchor stands in for the sign if the catalogue is empty.
const anchor =
  'M45 34A15 15 0 1 1 55 34V40H72V50H55V78Q67 75 75 63L68 62L89 48L91 72L85 68Q73 87 50 92Q27 87 15 68L9 72L11 48L32 62L25 63Q33 75 45 78V50H28V40H45Z M50 12A7 7 0 1 0 50 26A7 7 0 1 0 50 12Z';
function manifest(app) {
  const [color, front, shine] = freight[app?.motion] ?? unknown;
  return { app, color, front, shine, sign: new Path2D(app ? outline(app) : anchor), ...spelling(app) };
}
function brand(c, state) {
  const { sign, front, shine } = state;
  c.save();
  c.translate(-117, -236);
  c.scale(2.34, 2.34);
  c.fillStyle = '#0e284478';
  c.translate(1.8, 2.4);
  c.fill(sign, 'evenodd');
  c.translate(-1.8, -2.4);
  c.strokeStyle = ink;
  c.lineWidth = 4.6;
  c.stroke(sign);
  c.strokeStyle = shine;
  c.lineWidth = 1.8;
  c.stroke(sign);
  c.fillStyle = wash(c, 0, 0, 79, 93, front, front, shine);
  c.fill(sign, 'evenodd');
  c.clip(sign, 'evenodd');
  rect(c, -18, 0, 143, 6, '#f5fffa6a');
  for (let i = 0; i < 8; i++) rect(c, 2 + i * 13, -5, 1.6, 109, '#0f315024');
  c.restore();
}
function delivery(c, s) {
  const { color } = s;
  block(c, -140, 2, 284, 245, 65, color, 5);
  rect(c, -126, -228, 254, 213, color[4], ink, 4);
  for (let i = 0; i < 17; i++) {
    const x = -119 + i * 14;
    rect(c, x, -226, 8, 208, color[0]);
    rect(c, x, -226, 2, 207, color[3] + '88');
    bar(c, x, -246, x + 29, -271, 2.8, color[2]);
  }
  for (const x of [-130, 130]) {
    bar(c, x, -237, x, -4, 11, ink);
    bar(c, x, -237, x, -4, 6, '#91a8a1');
    bar(c, x, -236, x, -6, 2, ice);
    for (let i = 0; i < 3; i++) {
      rect(c, x - 9, -194 + 76 * i, 18, 13, ink, ink);
      rect(c, x - 7, -191 + 76 * i, 14, 6, color[3]);
    }
  }
  lockAt(c);
}
function lockAt(c) {
  c.save();
  c.translate(0, -242);
  lock(c, 226);
  c.restore();
}
// Repaint only on a change of seal. Reuse the same two small sheets
// for the next load, however many apps there are in the manifest.
let container, glyphs;
const tile = 88,
  base = 64;
function print(s) {
  const d = s.low ? 1 : 1.5;
  container ??= paper(364, 315, () => {}, d);
  const c = container.getContext('2d');
  c.clearRect(0, 0, 364, 315);
  c.save();
  c.translate(160, 298);
  delivery(c, state);
  brand(c, state);
  c.restore();
  if (!state.after) return;
  glyphs ??= paper(tile * 8, tile, () => {}, d);
  const row = glyphs.getContext('2d');
  row.clearRect(0, 0, tile * 8, tile);
  for (let i = 0; i < state.after.length; i++) {
    const x = i * tile + 4;
    crate(row, x, 80, base, base, 19, paint.yellow, true);
    stencil(row, x + base * 0.15, 80 - base * 0.86, base * 0.67, base * 0.73, state.after[i], false);
  }
}
function pallets(c, rise) {
  const word = raised ? state.after : state.before;
  if (!word) return;
  const step = min(70, 433 / word.length);
  const k = (step * 0.91) / base,
    px = glyphs.height;
  for (let i = 0; i < word.length; i++) {
    const x = (i - word.length * 0.5) * step;
    const y = 229 - rise * (17 + 13 * sin(i * 1.87));
    c.drawImage(glyphs, px * i, 0, px, px, x - 4 * k, y - 80 * k, tile * k, tile * k);
  }
}
// Nuts roll downhill, race in a ring or fly to the poles of the magnet.
function fittings(c, t, pulse, kind) {
  if (!kind || kind === 'pop') return;
  const n = 19;
  for (let i = 0; i < n; i++) {
    const p = (i / n + t * 0.24) % 1;
    let x, y;
    if (kind === 'orbit') {
      const a = t * 1.1 + (i * 2 * PI) / n + pulse;
      x = 159 * cos(a);
      y = 54 * sin(a) - 117 - 0.34 * x;
      if (sin(a) < 0 && Math.abs(x) < 127) continue;
    } else if (kind === 'attract') {
      x = (i % 2 ? 1 : -1) * (73 + (1 - p) * (63 + 28 * pulse));
      y = -234 - 43 * (1 - p) * sin(i * 6.3 + 2.5 * p);
    } else {
      x = (i % 2 ? 1 : -1) * (160 + 8 * sin(i * 12.1));
      y = -255 + 262 * p;
    }
    const r = 4 + 2 * sin(i * 3.19) + pulse * 2;
    oval(c, x, y, r, r, state.shine, 0, ink, 1.7);
    if (kind === 'attract') oval(c, x, y, r * 0.41, r * 0.41, ink);
  }
}
let track,
  state,
  last = -90,
  raised = 0,
  sign = 1;
function prepare(s) {
  track ??= paper(912, 684, rail, s.low ? 0.72 : 1.23);
  if (!state || state.app !== s.app) {
    state = manifest(s.app);
    print(s);
  }
}
function draw(s) {
  prepare(s);
  const { c, t } = s;
  const u = clip((t - last) * 0.68);
  const kick = sin(u * PI);
  const lift = raised ? 42 : 0;
  const angle = sign * 0.059 * sin(u * 9.42) * (1 - u);
  const x = sign * (11 * kick + 2 * sin(t * 1.7));
  const y = 142 - (raised ? 27 : 54) * kick - lift;
  c.drawImage(track, -456, -347, 912, 684);
  ropes(c, -8, -209, x, y - 254, 269, angle);
  oval(c, 13, 137, 148 - lift * 0.42, 18, '#0419328b');
  place(c, x, y, angle, 1, () => {
    c.drawImage(container, -160, -298, 364, 315);
    if (kick > 0.002) {
      c.save();
      c.translate(-117, -236);
      c.scale(2.34, 2.34);
      c.clip(state.sign, 'evenodd');
      rect(c, -18, 66 * kick, 143, 6, '#fffef373');
      c.restore();
    }
    fittings(c, t, kick, s.app?.motion);
  });
  team(s, kick, raised);
  pallets(c, kick);
}
function tap(s) {
  raised = 1 - raised;
  last = s.t;
}
function change(s, d) {
  raised = 0;
  last = s.t;
  sign = d;
}
export const loading = { draw, tap, change, prepare };
