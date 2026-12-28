/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Opening night. An iris wipe replaces the sunset print by a hand-tinted
// night print. The mechanism advances both reels and takes up the slack.
import { min, max, sin, cos, TAU, place, ease, wash, bloom, oval } from './paintbox.js';
import { soot, gleam, stamp, pair, rod, sheen, shine, panel, gold, nickel, enamel } from './prop.js';
import { title } from './title.js';
import { drapes, part } from './velvet.js';
import { house, aisle, dark } from './auditorium.js';
import { projector, wind } from './projector.js';

export function palace(rate, name) {
  return {
    plate: [title(name, rate, false), title(name, rate, true)],
    curtain: drapes(rate),
    hall: house(rate),
    motor: projector(rate),
  };
}

function screen(c, b, t, show) {
  const { late, wipe } = show;
  const open = 1 - ease(wipe);
  const j = 0.63 * sin(t * 37) * sin(7 * t);
  c.save();
  c.beginPath();
  c.roundRect(-478, -276, 956, 552, 6);
  c.clip();
  stamp(c, b.plate[late ? 1 : 0], j, j * 0.56);
  if (open < 1) {
    c.save();
    c.beginPath();
    c.rect(-484, -278, 968, 556);
    c.moveTo(open * 573, 0);
    c.arc(0, 0, open * 573, 0, TAU);
    c.clip('evenodd');
    stamp(c, b.plate[late ? 0 : 1], -j, -j * 0.7);
    c.restore();
    oval(c, 0, 0, open * 573, open * 573, null, 0, '#31201aa3', 12);
    oval(c, 0, 0, open * 573 + 4, open * 573 + 4, null, 0, '#e6d5b289', 2.9);
  }
  // Slight weave in the gate and pinpricks in the emulsion.
  const frame = Math.floor(t * 11);
  const x = 342 + 23 * cos(t * 0.48);
  if (frame % 49 < 10) rod(c, x, -274, x - j, 277, '#fde5bd2e', 1.1);
  if (frame % 17 === 0) rod(c, -319 + j * 18, -279, -319 + j * 17, 277, '#f3cda325', 2);
  for (let i = 0; i < 16; i++) {
    const dx = 461 * cos(i * 7.7 + frame * 0.71);
    const dy = 252 * sin(i * 0.8 + frame * 0.4);
    oval(c, dx, dy, 0.95, 1.23, i % 3 ? '#ffebce47' : '#170a1b38');
  }
  for (const side of [-1, 1]) shine(c, side * 401, -196, 7 + 5 * sin(t * 3 + side));
  shine(c, 0, -229, 13 + 6 * sin(t * 3.7), 1.16);
  c.fillStyle = bloom(c, -88, -66, 645, '#ffebe318', '#ffefd504', '#17132e7d');
  c.fillRect(-480, -277, 960, 554);
  c.restore();
}

function beam(c, x, y, u, v, w, h, t, k, dusk) {
  const dx = x - u,
    dy = y - v;
  c.save();
  // A broad, diffuse cone with a narrow core. The far edge stops at
  // the silver screen, the near edge is just the width of the lens.
  const path = new Path2D();
  path.moveTo(x + 7 * k, y - 11 * k);
  path.lineTo(u + w, v + h);
  path.lineTo(u + w, v - h);
  path.lineTo(u - w, v - h);
  path.lineTo(u - w, v + h);
  path.lineTo(x - 9 * k, y + 12 * k);
  path.closePath();
  c.clip(path);
  const shade = dusk ? '#cbf3fb' : '#fff2bc';
  c.fillStyle = wash(c, x, y, u, v, shade + 'ce', shade + '34', shade + '13', shade + '05', shade + '00');
  c.fill(path);
  for (let i = 0; i < 12; i++) {
    const j = i * 2.39;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u + w * cos(j), v + h * sin(j));
    c.lineTo(u + w * cos(j + 0.13), v + h * sin(j + 0.13));
    c.fillStyle = shade + '0b';
    c.fill();
  }
  for (let i = 0; i < 88; i++) {
    const q = (i * 0.0771 + t * 0.011) % 1;
    const a = i * 12.39 + t * 0.067;
    const bx = x - q * (dx + w * sin(a)) + 0.092 * q * w * sin(i + t);
    const by = y - q * (dy + h * cos(a)) + 0.05 * q * h * cos(2 * i + t * 0.7);
    const r = k * (0.9 + 1.9 * (1 - q));
    oval(c, bx, by, r, r, i % 3 ? '#fff1d876' : '#fff9e7c9');
  }
  c.restore();
  sheen(c, x, y, 104 * k, dusk ? '#8be9ff' : '#ffcf6e');
  oval(c, x, y, 9 * k, 35 * k, gleam);
  shine(c, x - 3 * k, y, k * (48 + 3 * sin(t * 31)), 1.4);
}

function stand(c, x, y, k, h) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  const tall = max(h / k + 12, 30);
  panel(c, -181, -5, 366, tall + 4, 11, enamel(c, -181, 0, 173, 0), soot, 3);
  panel(c, -199, -9, 397, 19, 5, nickel(c, 0, -10, 0, 8), soot, 3.6);
  panel(c, -176, 8, 356, 21, 3, gold(c, 0, 8, 0, 29), soot, 2.2);
  for (let j = 0; j < 13; j++) rod(c, -136 + j * 22, 42, -136 + j * 22, tall - 1, '#090712', 12);
  c.restore();
}

export function houseLights(c, b, W, H, t, show, narrow, swing, y, k) {
  const side = narrow ? 0.5 : 0.472;
  const x = W * side;
  const m = min((W * (narrow ? 0.473 : 0.294)) / 459, (H * 0.458) / 439);
  const px = W - 219 * m,
    py = H * (narrow ? 0.653 : 0.745);
  dark(c, W, H, x, y, k);
  place(c, x, y, 0, k, () => pair(c, b.hall.stage));
  place(c, x, y, 0, k, () => screen(c, b, t, show));
  const rise = y + 371 * k;
  part(c, b.curtain, W, H, t, narrow, swing);
  aisle(c, b.hall, W, H, rise);
  const low = py + 178 * m;
  stand(c, px, low, m, H - low);
  place(c, px, py, 0, m, () => wind(c, b.motor, t, show.turn));
  beam(c, px - 247 * m, py + 25 * m, x, y, k * 472, k * 270, t, m, show.late);
  c.fillStyle = wash(c, 0, H * 0.678, 0, H, '#08030e00', '#0905101a', '#090611d1');
  c.fillRect(0, 0.677 * H, W, 0.324 * H);
}
