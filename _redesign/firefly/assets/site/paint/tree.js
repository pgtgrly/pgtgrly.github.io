/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A very old tree at the water, a bough full of fireflies, and a boat with its oar
import { random, sin, cos, PI, TAU, mix, wash } from '../paintbox.js';

const BARK = ['#4a3642', '#7c6458', '#b08f70'];

// a bough: from a over b to d, w px thick where it begins and v where it ends
function bough(c, a, b, d, w, v, r) {
  const left = [],
    right = [],
    middle = [];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18,
      s = 1 - t,
      x = s * s * a[0] + 2 * s * t * b[0] + t * t * d[0],
      y = s * s * a[1] + 2 * s * t * b[1] + t * t * d[1],
      dx = s * (b[0] - a[0]) + t * (d[0] - b[0]),
      dy = s * (b[1] - a[1]) + t * (d[1] - b[1]),
      n = Math.hypot(dx, dy) || 1,
      half = (mix(w, v, t ** 0.7) / 2) * (1 + 0.07 * sin(t * 17 + a[0]));
    left.push([x - (dy / n) * half, y + (dx / n) * half]);
    right.unshift([x + (dy / n) * half, y - (dx / n) * half]);
    middle.push([x, y, dx / n, dy / n, half]);
  }
  c.beginPath();
  for (const p of [...left, ...right]) c.lineTo(...p);
  c.closePath();
  c.fillStyle = BARK[1];
  c.fill();
  // folds that run along it: dark on one side, light on the other
  for (let k = 0; k < Math.max(2, w / 5); k++) {
    const at = r() * 1.7 - 0.85,
      from = Math.floor(r() * 7),
      to = 11 + Math.floor(r() * 8);
    c.strokeStyle = at > 0.25 ? BARK[0] : r() < 0.6 ? BARK[2] : BARK[0];
    c.globalAlpha = 0.6;
    c.lineWidth = mix(0.7, 2.4, r()) * Math.min(1, w / 26);
    c.beginPath();
    for (let i = from; i <= Math.min(18, to); i++) {
      const [x, y, dx, dy, half] = middle[i];
      c.lineTo(x - dy * half * at, y + dx * half * at);
    }
    c.stroke();
  }
  c.globalAlpha = 1;
}

// w by h, its foot at the lower edge. The leaves are not on it: those are things of their own
export function giant(c, w, h) {
  const r = random(17),
    x = w / 2,
    foot = h * 0.95,
    fork = h * 0.56;
  // air roots, long since pillars
  for (let i = 0; i < 26; i++) {
    const a = mix(-0.42, 0.42, r()) * w,
      top = h * (0.3 + 0.55 * Math.abs(a / w)),
      low = r() < 0.45 ? foot + 4 : mix(top + 60, foot - 40, r());
    bough(c, [x + a, top], [x + a + mix(-8, 8, r()), (top + low) / 2], [x + a + mix(-6, 6, r()), low], mix(2, 6, r()), mix(1, 7, r()), r); // prettier-ignore
  }
  // roots that stand up like walls
  for (let i = -5; i <= 5; i++) {
    const s = Math.sign(i) || 1,
      n = Math.abs(i);
    bough(c, [x + i * 7, foot - 150 + n * 14], [x + i * 13, foot - 26], [x + s * (n * n * 5 + n * 22), foot + mix(2, 12, r())], 30 - n * 2, 5, r); // prettier-ignore
  }
  for (const [a, k] of [[-20, 40], [18, 44], [-2, 58]]) bough(c, [x + a, foot], [x + a * 0.7, mix(foot, fork, 0.5)], [x + a * 1.4, fork - 20], k, k * 0.8, r); // prettier-ignore
  // boughs, and what they part into
  for (let i = 0; i < 9; i++) {
    const a = mix(-1.28, 1.28, i / 8) + (r() - 0.5) * 0.12,
      long = mix(0.5, 0.42, Math.abs(a) / 1.3) * h,
      ex = x + sin(a) * w * 0.4,
      ey = fork - 14 - cos(a) * long,
      thick = mix(34, 24, Math.abs(a));
    const mid = [x + sin(a) * w * 0.13, fork - long * 0.42 - 10];
    bough(c, [x + sin(a) * 26, fork + 12], mid, [ex, ey], thick, 6, r);
    for (let k = 0; k < 4; k++) {
      const t = 0.42 + k * 0.15,
        s = 1 - t,
        px = s * s * (x + sin(a) * 26) + 2 * s * t * mid[0] + t * t * ex,
        py = s * s * (fork + 12) + 2 * s * t * mid[1] + t * t * ey,
        b = a + (k % 2 ? 0.8 : -0.8) + (r() - 0.5) * 0.4,
        n = mix(50, 104, r());
      bough(c, [px, py], [px + sin(b) * n * 0.5, py - cos(b) * n * 0.7], [px + sin(b) * n, py - cos(b) * n * 0.8], 9, 2, r); // prettier-ignore
    }
  }
}

// a younger one: it stands on its roots over the water
export function stilts(c, w, h) {
  const r = random(5),
    x = w / 2,
    foot = h * 0.95,
    knee = h * 0.74;
  for (let i = -5; i <= 5; i++) {
    const s = Math.sign(i) || 1,
      n = Math.abs(i),
      out = x + s * (n * 15 + 4 * r());
    bough(c, [x + i * 1.6, knee - 26 + n * 7], [out, knee - 14 + n * 7], [out + s * 5, foot + mix(0, 9, r())], 9 - n, 3.4, r); // prettier-ignore
  }
  bough(c, [x, knee + 6], [x - 7, h * 0.6], [x + 5, h * 0.44], 24, 15, r);
  for (let i = 0; i < 7; i++) {
    const a = mix(-1.15, 1.15, i / 6) + (r() - 0.5) * 0.2,
      long = h * mix(0.36, 0.42, r());
    bough(c, [x + 4 + sin(a) * 5, h * 0.47], [x + sin(a) * w * 0.12, h * 0.36], [x + sin(a) * w * 0.4, h * 0.44 - cos(a) * long], 11, 2.4, r); // prettier-ignore
  }
}

// a bough full of them: one sheet with many lights, that goes on and off as a whole
export function glitter(c, w, h, seed, many) {
  const r = random(seed);
  for (let i = 0; i < many; i++) {
    const a = r() * TAU,
      d = Math.sqrt(r()),
      x = w * (0.5 + 0.46 * d * cos(a)),
      y = h * (0.5 + 0.44 * d * sin(a)),
      k = mix(0.8, 2.3, r() ** 2.4),
      halo = c.createRadialGradient(x, y, 0, x, y, k * 5);
    halo.addColorStop(0, 'rgba(214,255,96,.62)');
    halo.addColorStop(0.35, 'rgba(180,250,80,.2)');
    halo.addColorStop(1, 'rgba(160,240,70,0)');
    c.fillStyle = halo;
    c.fillRect(x - k * 5, y - k * 5, k * 10, k * 10);
    c.fillStyle = '#fdffd2';
    c.beginPath();
    c.arc(x, y, k, 0, TAU);
    c.fill();
  }
}

// seen from behind: the stern, and the inside of the bow beyond it
export function boat(c) {
  c.beginPath();
  c.moveTo(-74, -46);
  c.quadraticCurveTo(0, -80, 74, -46);
  c.quadraticCurveTo(0, -30, -74, -46);
  c.fillStyle = '#4b3340';
  c.fill();
  c.beginPath();
  c.moveTo(-80, -48);
  c.quadraticCurveTo(0, -27, 80, -48);
  c.quadraticCurveTo(76, -8, 46, 6);
  c.quadraticCurveTo(0, 15, -46, 6);
  c.quadraticCurveTo(-76, -8, -80, -48);
  c.fillStyle = wash(c, 0, -48, 0, 12, '#c98a54', '#8a5440', '#4a3040');
  c.fill();
  c.lineWidth = 1.6;
  for (let i = 1; i < 4; i++) {
    c.strokeStyle = i % 2 ? '#5c3a38' : '#dba56a';
    c.beginPath();
    c.moveTo(-80 + i * 6, -48 + i * 13);
    c.quadraticCurveTo(0, -27 + i * 11, 80 - i * 6, -48 + i * 13);
    c.stroke();
  }
  c.strokeStyle = '#f0bd7c';
  c.lineWidth = 4.4;
  c.beginPath();
  c.moveTo(-81, -48);
  c.quadraticCurveTo(0, -27, 81, -48);
  c.stroke();
}
// along x from the hand
export function oar(c) {
  c.fillStyle = wash(c, 0, -4, 0, 4, '#e3b077', '#8f5f48');
  c.beginPath();
  c.roundRect(-14, -2.6, 104, 5.2, 2.6);
  c.fill();
  c.beginPath();
  c.ellipse(108, 0, 26, 8.5, 0, 0, TAU);
  c.fill();
  c.strokeStyle = '#6b4238';
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(88, 0);
  c.lineTo(130, 0);
  c.arc(0, 0, 0, 0, PI);
  c.stroke();
}
