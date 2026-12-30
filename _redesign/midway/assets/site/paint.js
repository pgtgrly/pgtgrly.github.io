/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The painter of the fair. One sheet holds all the ornament: the boards round the crowns of the rides, the front of the organ,
// the panels round the engine, the fronts of the stalls. Gold leaf is painted in three strokes: its shadow, itself, and the
// light on its upper edge. The shader knows gold by its colour and makes it shine.
import { sin, cos, PI, TAU, random } from './paintbox.js';

const { exp } = Math;

// where a thing is on the sheet: [u0, v0, u1, v1], with v0 its lower edge
const at = (x0, y0, x1, y1) => [x0, y1, x1, y0];
export const PLACES = {
  crown: at(0, 0.002, 1, 0.108),
  round: at(0, 0.112, 1, 0.198),
  organ: at(0.002, 0.204, 0.62, 0.7),
  glass: at(0.626, 0.204, 0.81, 0.45),
  view: at(0.814, 0.204, 0.998, 0.45),
  sun: at(0.626, 0.454, 0.998, 0.7),
  counter: at(0, 0.706, 1, 0.79),
  cabin: at(0.002, 0.796, 0.25, 0.998),
  star: at(0.254, 0.796, 0.46, 0.998),
  floor: at(0.464, 0.796, 0.998, 0.998),
};
const GOLD = ['#4a1f08', '#b86a14', '#eeb040', '#fff0b0'];

function gilt(c, path, w) {
  c.lineCap = c.lineJoin = 'round';
  for (const [k, ink, dx] of [
    [1.7, GOLD[0], 0.32],
    [1, GOLD[1], 0.08],
    [0.66, GOLD[2], -0.06],
    [0.2, GOLD[3], -0.24],
  ]) {
    c.save();
    c.translate(w * dx, w * dx);
    c.lineWidth = w * k;
    c.strokeStyle = ink;
    c.stroke(path);
    c.restore();
  }
}
function solidGold(c, path, w) {
  c.save();
  c.translate(w * 0.5, w * 0.5);
  c.fillStyle = GOLD[0];
  c.fill(path);
  c.restore();
  c.fillStyle = GOLD[1];
  c.fill(path);
  c.save();
  c.clip(path);
  c.translate(-w * 0.35, -w * 0.35);
  c.fillStyle = GOLD[2];
  c.fill(path);
  c.lineWidth = w * 0.3;
  c.strokeStyle = GOLD[3];
  c.stroke(path);
  c.restore();
}
// a leaf of acanthus: fat where it grows out, pointed where it curls
function leaf(x, y, a, long, curl) {
  const p = new Path2D(),
    q = (t, side) => {
      const b = a + curl * t * t,
        w = side * long * 0.24 * sin(PI * Math.min(1, t * 0.92 + 0.12)) * (1 - 0.4 * t);
      return [x + cos(b) * long * t - sin(b) * w, y + sin(b) * long * t + cos(b) * w];
    };
  p.moveTo(...q(0, 0));
  for (let i = 1; i <= 8; i++) p.lineTo(...q(i / 8, 1));
  for (let i = 8; i >= 0; i--) p.lineTo(...q(i / 8, -1));
  p.closePath();
  return p;
}
// one scroll with leaves: it starts at x, y, runs along `a` and rolls itself up. turn: 1 or -1
export function scroll(c, x, y, size, a, turn, w = size * 0.13) {
  const n = 34,
    all = [];
  let px = x,
    py = y,
    b = a;
  for (let i = 0; i <= n; i++) {
    all.push([px, py, b]);
    const k = i / n,
      step = (size * 3.1 * exp(-2.1 * k)) / n;
    b += turn * (0.05 + 0.36 * k);
    px += cos(b) * step;
    py += sin(b) * step;
  }
  for (const [i, long] of [[3, 0.55], [8, 0.62], [13, 0.5], [18, 0.36]]) {
    const [lx, ly, lb] = all[i];
    solidGold(c, leaf(lx, ly, lb - turn * 0.75, size * long, -turn * 0.7), w * 0.3);
  } // prettier-ignore
  const line = new Path2D();
  all.forEach(([p, q], i) => (i ? line.lineTo(p, q) : line.moveTo(p, q)));
  gilt(c, line, w);
  const [ex, ey] = all[n],
    knob = new Path2D();
  knob.arc(ex, ey, w * 0.95, 0, TAU);
  solidGold(c, knob, w * 0.4);
}
function shade(c, x, y, w, h, ...inks) {
  const g = c.createLinearGradient(x, y, x, y + h);
  inks.forEach((ink, i) => g.addColorStop(i / (inks.length - 1), ink));
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}
function rule(c, x0, y0, x1, y1, w) {
  const p = new Path2D();
  p.moveTo(x0, y0);
  p.lineTo(x1, y1);
  gilt(c, p, w);
}
function frame(c, x, y, w, h, line, round = 0) {
  const p = new Path2D();
  if (round) p.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, TAU);
  else p.rect(x, y, w, h);
  gilt(c, p, line);
}
// a small country in an oval or a panel, as painters of fairs did them: evening, a river, some poplars
function country(c, x, y, w, h, dice) {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  shade(c, x, y, w, h, '#1f4f7c', '#d98a5a', '#ffd98a', '#5c8a6a', '#1d4a40');
  c.fillStyle = '#fff3c4';
  c.beginPath();
  c.arc(x + w * (0.3 + 0.4 * dice()), y + h * 0.42, h * 0.07, 0, TAU);
  c.fill();
  for (let k = 0; k < 3; k++) {
    c.fillStyle = ['#6a5c86', '#3f5f74', '#22493f'][k];
    c.beginPath();
    c.moveTo(x, y + h);
    const p = dice() * 9;
    for (let i = 0; i <= 24; i++)
      c.lineTo(
        x + (w * i) / 24,
        y + h * (0.5 + 0.13 * k + 0.07 * sin(i * (0.3 + 0.1 * k) + p) + 0.02 * sin(i * 1.7 + p)),
      );
    c.lineTo(x + w, y + h);
    c.fill();
  }
  c.fillStyle = '#ffdc9a';
  c.beginPath();
  c.moveTo(x + w * 0.46, y + h * 0.72);
  c.quadraticCurveTo(x + w * 0.62, y + h * 0.82, x + w * 0.4, y + h);
  c.lineTo(x + w * 0.66, y + h);
  c.quadraticCurveTo(x + w * 0.72, y + h * 0.82, x + w * 0.5, y + h * 0.72);
  c.fill();
  for (let i = 0; i < 7; i++) {
    const tx = x + w * (i < 4 ? 0.06 + 0.09 * i : 0.62 + 0.09 * i - 0.28),
      th = h * (0.2 + 0.16 * dice());
    c.fillStyle = i % 2 ? '#123a30' : '#1b4d38';
    c.beginPath();
    c.ellipse(tx, y + h * 0.86 - th / 2, w * 0.018 + 1, th / 2, 0, 0, TAU);
    c.fill();
  }
  c.restore();
}
function star(c, x, y, r, points = 8, deep = 0.42, ink) {
  const p = new Path2D();
  for (let i = 0; i < points * 2; i++) {
    const a = (i / points) * PI - PI / 2,
      q = i % 2 ? r * deep : r;
    p.lineTo(x + cos(a) * q, y + sin(a) * q);
  }
  p.closePath();
  if (ink) {
    c.fillStyle = ink;
    c.fill(p);
  } else solidGold(c, p, r * 0.12);
}
function rose(c, x, y, r) {
  for (const [k, ink] of [[1, '#4d0614'], [0.92, '#a3122e'], [0.66, '#d3354e'], [0.36, '#f58a92']]) {
    c.fillStyle = ink;
    c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * TAU,
        q = r * k * (0.9 + 0.12 * sin(a * 5 + k * 9));
      c.lineTo(x + cos(a) * q - r * 0.05, y + sin(a) * q - r * 0.05);
    }
    c.fill();
  } // prettier-ignore
}
// what was varnished every spring for fifty years: a little darker at the edges, with fine cracks
function aged(c, x, y, w, h, dice) {
  c.save();
  c.globalAlpha = 0.09;
  c.strokeStyle = '#1a0805';
  c.lineWidth = Math.max(1, w * 0.0006);
  for (let i = 0; i < 40; i++) {
    let px = x + w * dice(),
      py = y + h * dice();
    c.beginPath();
    c.moveTo(px, py);
    for (let k = 0; k < 6; k++) c.lineTo((px += (dice() - 0.5) * h * 0.2), (py += (dice() - 0.3) * h * 0.14));
    c.stroke();
  }
  c.restore();
}

// Paints it in steps, so that a weak phone can answer between them
export function* ornament(size) {
  const e = document.createElement('canvas');
  e.width = e.height = size;
  const c = e.getContext('2d'),
    dice = random(41),
    box = (name) => {
      const [u0, v1, u1, v0] = PLACES[name];
      return [u0 * size, v0 * size, (u1 - u0) * size, (v1 - v0) * size];
    };
  c.fillStyle = '#5a1018';
  c.fillRect(0, 0, size, size);
  {
    // the crown of a ride: eight crimson boards, each with an oval and four scrolls
    const [x, y, w, h] = box('crown'),
      n = 8,
      b = w / n;
    for (let i = 0; i < n; i++) {
      const l = x + b * i,
        mid = l + b / 2;
      shade(
        c,
        l,
        y,
        b,
        h,
        ...(i % 2 ? ['#1c3f8f', '#0f2360', '#0a163f'] : ['#b01a2e', '#7c0c1e', '#4d0713']),
      );
      for (const s of [-1, 1]) {
        scroll(c, mid + s * b * 0.2, y + h * 0.5, h * 0.3, s > 0 ? -0.5 : PI + 0.5, s, h * 0.034);
        scroll(c, mid + s * b * 0.2, y + h * 0.5, h * 0.3, s > 0 ? 0.5 : PI - 0.5, -s, h * 0.034);
      }
      c.save();
      c.beginPath();
      c.ellipse(mid, y + h * 0.5, b * 0.17, h * 0.33, 0, 0, TAU);
      c.clip();
      if (i % 2) {
        shade(c, mid - b * 0.2, y, b * 0.4, h, '#f7dfa8', '#d99a4a');
        rose(c, mid, y + h * 0.5, h * 0.2);
        for (const [dx, dy] of [[-0.2, 0.12], [0.2, 0.12], [-0.17, -0.16], [0.17, -0.16]]) rose(c, mid + dx * h * 1.2, y + h * (0.5 + dy), h * 0.09); // prettier-ignore
      } else country(c, mid - b * 0.2, y + h * 0.12, b * 0.4, h * 0.76, dice);
      c.restore();
      frame(c, mid - b * 0.17, y + h * 0.17, b * 0.34, h * 0.66, h * 0.035, 1);
      rule(c, l, y, l, y + h, h * 0.05);
      if (i % 3 === 2) yield;
    }
    rule(c, x, y + h * 0.045, x + w, y + h * 0.045, h * 0.05);
    rule(c, x, y + h * 0.955, x + w, y + h * 0.955, h * 0.05);
    aged(c, x, y, w, h, dice);
  }
  yield;
  {
    // the lower boards: cream, with a garland that hangs from star to star
    const [x, y, w, h] = box('round'),
      n = 12,
      b = w / n;
    shade(c, x, y, w, h, '#fff0cc', '#eacb93', '#b98d55');
    for (let i = 0; i < n; i++) {
      const l = x + b * i;
      for (let k = 0; k <= 9; k++) {
        const t = k / 9,
          gx = l + b * t,
          gy = y + h * (0.26 + 1.5 * t * (1 - t));
        c.fillStyle = k % 2 ? '#1d5a3c' : '#2f7a4c';
        c.beginPath();
        c.ellipse(gx, gy, h * 0.085, h * 0.045, cos(PI * t) * 0.9, 0, TAU);
        c.fill();
        if (k % 3 === 1) rose(c, gx, gy + h * 0.02, h * 0.075);
      }
      star(c, l, y + h * 0.26, h * 0.17, 8);
    }
    star(c, x + w, y + h * 0.26, h * 0.17, 8);
    c.fillStyle = '#a3122e';
    c.fillRect(x, y + h * 0.88, w, h * 0.12);
    rule(c, x, y + h * 0.05, x + w, y + h * 0.05, h * 0.05);
    rule(c, x, y + h * 0.88, x + w, y + h * 0.88, h * 0.05);
    aged(c, x, y, w, h, dice);
  }
  yield;
  {
    // the front of the organ: three bays, shells over them, scrolls wherever there is room
    const [x, y, w, h] = box('organ');
    shade(c, x, y, w, h, '#f6e2b4', '#e9c98e', '#cfa164');
    const u = w / 12;
    for (const [a, b, top, ink] of [
      [0.5, 3.1, 0.3, ['#1d5f58', '#0d3a3c']],
      [4.1, 3.8, 0.12, ['#a81a30', '#5a0a18']],
      [8.4, 3.1, 0.3, ['#1d5f58', '#0d3a3c']],
    ]) {
      const l = x + a * u,
        bw = b * u,
        t = y + h * top;
      const arch = new Path2D();
      arch.moveTo(l, y + h * 0.8);
      arch.lineTo(l, t + bw / 2);
      arch.arc(l + bw / 2, t + bw / 2, bw / 2, PI, 0);
      arch.lineTo(l + bw, y + h * 0.8);
      arch.closePath();
      c.save();
      c.clip(arch);
      shade(c, l, t, bw, h * 0.8 - (t - y), ...ink);
      // rays behind the pipes
      c.globalAlpha = 0.3;
      for (let i = 0; i < 13; i++) {
        const q = PI + (i / 12) * PI;
        c.fillStyle = '#ffcf6a';
        c.beginPath();
        c.moveTo(l + bw / 2, t + bw * 0.62);
        c.lineTo(l + bw / 2 + cos(q - 0.05) * bw, t + bw * 0.62 + sin(q - 0.05) * bw);
        c.lineTo(l + bw / 2 + cos(q + 0.05) * bw, t + bw * 0.62 + sin(q + 0.05) * bw);
        c.fill();
      }
      c.restore();
      gilt(c, arch, u * 0.13);
      star(c, l + bw / 2, t - u * 0.15, u * 0.42, 9, 0.6);
      yield;
    }
    for (const s of [-1, 1]) {
      const m = x + w / 2;
      scroll(c, m + s * u * 2.2, y + h * 0.16, u * 1.25, s > 0 ? -0.2 : PI + 0.2, s, u * 0.13);
      scroll(c, m + s * u * 5.5, y + h * 0.24, u * 1.1, s > 0 ? PI + 0.7 : -0.7, s, u * 0.12);
      scroll(c, m + s * u * 2.3, y + h * 0.3, u * 0.7, s > 0 ? 0.9 : PI - 0.9, -s, u * 0.09);
    }
    yield;
    // the foot: a row of panels
    shade(c, x, y + h * 0.82, w, h * 0.18, '#a01a2e', '#5b0b19');
    for (let i = 0; i < 6; i++) {
      const l = x + (i + 0.12) * 2 * u;
      c.fillStyle = i % 2 ? '#14306f' : '#f0d6a0';
      c.fillRect(l, y + h * 0.855, u * 1.52, h * 0.105);
      frame(c, l, y + h * 0.855, u * 1.52, h * 0.105, u * 0.07);
      if (i % 2) star(c, l + u * 0.76, y + h * 0.907, u * 0.3, 8);
      else rose(c, l + u * 0.76, y + h * 0.907, u * 0.26);
    }
    rule(c, x, y + h * 0.82, x + w, y + h * 0.82, u * 0.16);
    rule(c, x, y + h * 0.99, x + w, y + h * 0.99, u * 0.12);
    aged(c, x, y, w, h, dice);
  }
  yield;
  {
    // a cut mirror in a frame, and a painted panel for between two mirrors
    const [x, y, w, h] = box('glass');
    c.fillStyle = '#7c0c1e';
    c.fillRect(x, y, w, h);
    const g = c.createLinearGradient(x, y, x + w, y + h);
    for (const [k, ink] of [[0, '#dfe9ee'], [0.3, '#8fa3b5'], [0.42, '#f4fbff'], [0.55, '#6d8096'], [0.8, '#c9d6de'], [1, '#8296a6']]) g.addColorStop(k, ink); // prettier-ignore
    c.fillStyle = g;
    c.fillRect(x + w * 0.16, y + h * 0.1, w * 0.68, h * 0.8);
    frame(c, x + w * 0.16, y + h * 0.1, w * 0.68, h * 0.8, w * 0.05);
    star(c, x + w * 0.5, y + h * 0.5, w * 0.16, 8, 0.3, '#f8fdff');
    for (const s of [-1, 1]) for (const t of [-1, 1]) scroll(c, x + w * (0.5 + s * 0.16), y + h * (0.5 + t * 0.47), w * 0.2, s > 0 ? 0 : PI, s * t * -1, w * 0.026); // prettier-ignore
  }
  {
    const [x, y, w, h] = box('view');
    c.fillStyle = '#123f3c';
    c.fillRect(x, y, w, h);
    country(c, x + w * 0.14, y + h * 0.09, w * 0.72, h * 0.82, dice);
    frame(c, x + w * 0.14, y + h * 0.09, w * 0.72, h * 0.82, w * 0.05);
    for (const s of [-1, 1]) for (const t of [-1, 1]) scroll(c, x + w * (0.5 + s * 0.16), y + h * (0.5 + t * 0.47), w * 0.2, s > 0 ? 0 : PI, s * t * -1, w * 0.026); // prettier-ignore
  }
  yield;
  {
    // a sun with a hundred rays, for the back of a stall
    const [x, y, w, h] = box('sun');
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    for (let i = 0; i < 28; i++) {
      c.fillStyle = i % 2 ? '#e9c27a' : ['#a3162c', '#174a86'][(i >> 1) % 2];
      c.beginPath();
      c.moveTo(x + w / 2, y + h * 0.72);
      for (const k of [i, i + 1]) {
        const a = PI + (k / 28) * PI * 1.24 - 0.12 * PI;
        c.lineTo(x + w / 2 + cos(a) * w, y + h * 0.72 + sin(a) * w);
      }
      c.fill();
    }
    c.fillStyle = '#6b0d1c';
    c.fillRect(x, y + h * 0.86, w, h * 0.14);
    for (let i = 0; i < 9; i++) star(c, x + w * ((i + 0.5) / 9), y + h * 0.93, h * 0.035, 5, 0.42);
    const q = new Path2D();
    q.arc(x + w / 2, y + h * 0.72, h * 0.2, PI, 0);
    solidGold(c, q, h * 0.03);
    c.restore();
    frame(c, x, y, w, h, h * 0.03);
  }
  yield;
  {
    // the front of a counter: lozenges in two colours
    const [x, y, w, h] = box('counter'),
      n = 16;
    shade(c, x, y, w, h, '#14306f', '#0b1c47');
    for (let i = 0; i < n; i++) {
      const mx = x + (w * (i + 0.5)) / n,
        r = (w / n) * 0.47,
        p = new Path2D();
      p.moveTo(mx, y + h * 0.12);
      p.lineTo(mx + r, y + h * 0.5);
      p.lineTo(mx, y + h * 0.88);
      p.lineTo(mx - r, y + h * 0.5);
      p.closePath();
      c.fillStyle = i % 2 ? '#a3162c' : '#e7c37d';
      c.fill(p);
      gilt(c, p, h * 0.03);
      star(c, mx, y + h * 0.5, h * 0.14, 6, 0.5, i % 2 ? '#ffe2a0' : '#8c1024');
    }
    rule(c, x, y + h * 0.05, x + w, y + h * 0.05, h * 0.07);
    rule(c, x, y + h * 0.95, x + w, y + h * 0.95, h * 0.07);
  }
  yield;
  {
    const [x, y, w, h] = box('cabin');
    shade(c, x, y, w, h, '#fff0cc', '#e6c489');
    shade(c, x, y + h * 0.56, w, h * 0.44, '#b01a2e', '#6a0c1c');
    scroll(c, x + w * 0.5, y + h * 0.76, w * 0.24, -0.35, 1, w * 0.03);
    scroll(c, x + w * 0.5, y + h * 0.76, w * 0.24, PI + 0.35, -1, w * 0.03);
    star(c, x + w * 0.5, y + h * 0.75, w * 0.11, 8);
    rule(c, x, y + h * 0.56, x + w, y + h * 0.56, w * 0.035);
    rule(c, x, y + h * 0.97, x + w, y + h * 0.97, w * 0.035);
  }
  {
    const [x, y, w, h] = box('star');
    shade(c, x, y, w, h, '#1c3f8f', '#0a1a4a');
    star(c, x + w / 2, y + h / 2, w * 0.4, 5, 0.42);
    frame(c, x + w * 0.05, y + h * 0.05, w * 0.9, h * 0.9, w * 0.04);
  }
  yield;
  {
    // the boards of a ride's floor, seen from above: rings of planks in two woods, painted once and walked on since
    const [x, y, w, h] = box('floor'),
      n = 26;
    for (let i = 0; i < n; i++) {
      const k = 0.55 + 0.5 * dice();
      c.fillStyle = `rgb(${(i % 2 ? 150 : 118) * k + 20},${(i % 2 ? 92 : 66) * k + 12},${(i % 2 ? 54 : 40) * k + 8})`;
      c.fillRect(x + (w * i) / n, y, w / n, h);
      c.fillStyle = '#160a06';
      c.fillRect(x + (w * i) / n, y, w / n / 14, h);
      c.globalAlpha = 0.2;
      for (let g = 0; g < 9; g++) {
        c.fillStyle = g % 2 ? '#1a0a05' : '#e8b87a';
        c.fillRect(x + (w * (i + dice())) / n, y + h * dice() * 0.6, Math.max(1, w * 0.0012), h * (0.2 + 0.4 * dice()));
      }
      c.globalAlpha = 1;
    } // prettier-ignore
  }
  return e;
}
