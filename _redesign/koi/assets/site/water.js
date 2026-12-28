/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A bed of river stones, light broken by the moving surface, and capillary rings around each tap.
import { sin, cos, TAU, clip, bloom, wash, random, paper, spray, oval, max, min } from './paintbox.js';

const PERIOD = 456;
function stones(c, W, H) {
  const r = random(28);
  c.fillStyle = wash(c, 0, 0, W, H, '#124346', '#127878', '#0b4856', '#105e55');
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 940; i++) {
    const x = r() * W,
      y = r() * H;
    const shore = Math.abs((2 * x) / W - 1) ** 1.6;
    const radius = 5 + 50 * shore * r(),
      scale = radius * (0.23 + 0.68 * r());
    const turn = TAU * r();
    c.globalAlpha = 0.09 + shore * 0.29;
    oval(c, x + 4, y + 5, radius * 1.08, scale * 1.18, '#01172c', turn);
    oval(
      c,
      x,
      y,
      radius,
      scale,
      wash(
        c,
        x - scale,
        y - scale,
        x + scale,
        y + scale,
        r() < 0.6 ? '#81ae80' : '#4e9396',
        '#1f7268',
        '#063944',
      ),
      turn,
    );
  }
  c.globalAlpha = 1;
  c.fillStyle = bloom(
    c,
    W * 0.51,
    H * 0.47,
    max(W, H) * 0.55,
    '#023140b0',
    '#031f2f62',
    '#041b2991',
    '#021725b3',
  );
  c.fillRect(0, 0, W, H);
  c.fillStyle = bloom(c, W * 0.27, H * 0.2, W * 0.46, '#4ff7e13e', '#5ce5ca17', '#2d8a9700');
  c.fillRect(0, 0, W, H);
  c.fillStyle = bloom(c, W * 0.84, H * 0.72, W * 0.47, '#2786a237', '#09749120', '#1aa4a800');
  c.fillRect(0, 0, W, H);
  spray(c, r, 5000, 0, 0, W, H, '#d4faaa3d', 1.32);
  spray(c, r, 12560, 0, 0, W, H, '#030b2152', 0.86);
}
function glints(c) {
  // Folds in the water mask the sky. The two maps travel in opposite directions.
  for (let row = 0; row < 112; row++) {
    const y = (PERIOD * row) / 112;
    c.beginPath();
    for (let x = 0; x <= PERIOD; x += 2) {
      const a = (x / PERIOD) * TAU,
        b = (y / PERIOD) * TAU;
      const v = cos(3 * b + sin(a * 4)) * sin(a * 2) + sin(a * 4 + b * 3) * 0.36 + cos(6 * b + 8 * a) * 0.14;
      c.lineTo(x, y + v * 10);
    }
    c.strokeStyle = row % 5 ? '#adefdb68' : '#37617c9b';
    c.lineWidth = 1.7;
    c.stroke();
  }
}
export function pond() {
  const reflection = paper(PERIOD, PERIOD, glints);
  const r = random(37);
  const sparkle = Array.from({ length: 108 }, () => [r(), r(), r(), r()]);
  const rings = [],
    crumbs = [];
  let ground, pattern;
  function size(s) {
    // A small change in the address bar or the available height shouldn't
    // have to lay a new river bed. Keep a little room for resizing the bank.
    const ratio = min(1.05, s.sharp, Math.sqrt(1470000 / (s.W * s.H)));
    if (
      ground &&
      Math.abs(ground.width / (s.W * ratio) - 1) < 0.13 &&
      Math.abs(ground.height / (s.H * ratio) - 1) < 0.13
    )
      return;
    ground = paper(s.W, s.H, (c) => stones(c, s.W, s.H), ratio);
    pattern = s.c.createPattern(reflection, 'repeat');
  }
  function ripple(s, x, y, k = 1) {
    rings.push({ x, y, k, t: s.t });
    if (rings.length > 20) rings.shift();
  }
  function food(s, x, y) {
    ripple(s, x, y);
    for (let i = 0; i < 11; i++)
      crumbs.push({ x, y, a: r() * TAU, d: 10 + r() * 34, t: s.t, r: 1.6 + r() * 1.7 });
    if (crumbs.length > 70) crumbs.splice(0, crumbs.length - 70);
  }
  function bed(s) {
    const { W, H, c, t } = s;
    c.drawImage(ground, 0, 0, W, H);
    c.fillStyle = pattern;
    for (const dir of [1, -1]) {
      c.save();
      c.globalAlpha = dir === 1 ? 0.104 : 0.059;
      const dx = (t * dir * 3) % PERIOD,
        dy = (s.u * 52 + t * dir * 7) % PERIOD;
      c.translate(dx, dy);
      c.scale(dir, 1);
      c.fillRect(dir === 1 ? -dx : dx - W, -dy, W, H);
      c.restore();
    }
  }
  function light(s) {
    const { W, H, c, t } = s;
    for (const [x, y, a, b] of sparkle) {
      const pulse = sin(a * 20 + t * (0.43 + b));
      if (pulse < 0.27) continue;
      const px = x * W + sin(t * 0.6 + a * 12) * 10;
      const py = y * H + cos(t * 0.74 + b * 10) * 7;
      const k = (pulse - 0.27) * b;
      oval(c, px, py, k * 4 + 0.6, 1, '#f7e6b39d', 0.12);
      if (k > 0.5) {
        oval(c, px, py, k * 11, 0.51, '#fff3ceae');
        oval(c, px, py, 0.57, k * 9, '#fffadd');
        oval(c, px, py, 15, 15, bloom(c, px, py, 15, '#ffe98466', '#e6cd5c00'));
      }
    }
    for (const { x, y, k, t: birth } of rings) {
      const age = t - birth;
      if (age > 4) continue;
      for (let j = 0; j < 4; j++) {
        const p = clip((age - j * 0.18) / (1.9 + j * 0.24));
        if (!p || p === 1) continue;
        const radius = (3 + 112 * clip(1 - (1 - p) ** 2)) * k;
        c.globalAlpha = 0.7 * (1 - p);
        oval(c, x, y, radius, radius * 0.92, null, 0, '#032b38', 2);
        oval(c, x, y - 1, radius + 1, radius * 0.92 + 1, null, 0, '#bbf3dc', 1.2);
      }
    }
    for (const p of crumbs) {
      const a = t - p.t;
      if (a > 3) continue;
      const d = p.d * (1 - Math.exp(-a * 5));
      c.globalAlpha = clip((2.8 - a) * 1.5);
      oval(c, p.x + d * cos(p.a), p.y + d * sin(p.a), p.r, p.r * 0.72, '#ffb64c', p.a, '#ffe59d');
    }
    c.globalAlpha = 1;
  }
  function shade(s) {
    if (!s.at(0)) return;
    const { c, W } = s;
    const top = s.narrow ? 145 : 113;
    c.globalAlpha = s.at(0);
    c.fillStyle = wash(c, 0, 0, 0, top, '#001522fa', '#001a25c7', '#04243100');
    c.fillRect(0, 0, W, top);
    c.globalAlpha = 1;
  }
  return { size, ripple, food, bed, light, shade };
}
