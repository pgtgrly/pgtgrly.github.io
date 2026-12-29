/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The other pages: a printed panel behind the title, with the bomb asleep in it. A flat canvas, no scene.
import { loaded } from './faces.js';
import { noise, TAU } from './kit/shape.js';

const INK = '#151216';
const PAPER = '#efe7d2';
const SHINE = '#8d8a86';
const DOT = 5; // from one dot to the next
const FLOOR = 0.86; // where the wall ends, down the panel
const host = document.querySelector('.mast-in');
const title = host?.querySelector('h1');
const lost = document.body.classList.contains('lost');

/* one colour, as dots: how much of it there is at x, y */
const plate = (g, { w, h }, colour, angle, [dx, dy], much) => {
  const [co, si] = [Math.cos(angle), Math.sin(angle)];
  const n = Math.ceil(Math.hypot(w, h) / DOT);
  g.fillStyle = colour;
  g.globalCompositeOperation = 'multiply';
  g.beginPath();
  for (let i = -n; i < n; i++)
    for (let j = -n; j < n; j++) {
      const x = (i * co - j * si) * DOT;
      const y = (i * si + j * co) * DOT;
      if (x < -4 || y < -4 || x > w + 4 || y > h + 4) continue;
      const v = much(x, y);
      if (v < 0.03) continue;
      const r = Math.sqrt(v / Math.PI) * DOT * 1.06;
      g.moveTo(x + dx + r, y + dy);
      g.arc(x + dx, y + dy, r, 0, TAU);
    }
  g.fill();
  g.globalCompositeOperation = 'source-over';
};
const wall = (g, at) => {
  const { x, y, r, w, h } = at;
  const away = (u, v) => Math.hypot(u - x, v - y);
  const sun = (u, v) => away(u, v) < r * 2.1;
  const floor = (v) => v > h * FLOOR;
  const ray = (u, v) => Math.floor((Math.atan2(v - y, u - x) * 26) / TAU + 100) % 2;
  g.fillStyle = PAPER;
  g.fillRect(0, 0, w, h);
  plate(
    g,
    at,
    '#0a99c9',
    0.26,
    [-1.4, 0.8],
    (u, v) => (ray(u, v) ? 0.62 : 0.2) * Math.min(1, 0.25 + away(u, v) / 420),
  );
  plate(g, at, '#ffd41a', 0, [0.5, -1], (u, v) => (sun(u, v) ? 0.95 : floor(v) ? 0.7 : 0));
  plate(g, at, '#e6216b', 1.31, [1.2, 1.2], (u, v) =>
    sun(u, v) ? 0.25 + 0.2 * Math.max(0, (v - y) / r) : floor(v) ? 0.55 : 0,
  );
};

/* a line whose weight changes with the hand that draws it */
const line = (g, points, weight) => {
  points.slice(1).forEach((p, i) => {
    g.lineWidth = weight * (1 + 0.35 * noise(p[0] * 0.03, p[1] * 0.03, 2));
    g.beginPath();
    g.moveTo(...points[i]);
    g.lineTo(...p);
    g.stroke();
  });
};
const trace = (g, points) => {
  g.beginPath();
  points.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p));
};
const blot = (g, x, y, a, b, turn = 0) => {
  g.beginPath();
  g.ellipse(x, y, a, b, turn, 0, TAU);
  g.fill();
};

// its crack, in radii from the middle
const CRACK = [
  [0.25, -0.1],
  [0.02, 0.16],
  [0.27, 0.32],
  [0.06, 0.55],
  [0.18, 0.76],
];
const spark = (g, [x, y], r) => {
  g.save();
  g.translate(x, y);
  for (const [colour, weight] of [
    [INK, 0.3],
    [PAPER, 0.19],
  ]) {
    g.strokeStyle = colour;
    g.lineWidth = r * weight;
    for (let i = 0; i < 3; i++) {
      g.rotate(Math.PI / 3);
      trace(g, [
        [0, -r * 0.3],
        [0, r * 0.3],
      ]);
      g.stroke();
    }
  }
  g.restore();
};
const bomb = (g, { x, y, r, w, h }) => {
  g.strokeStyle = g.fillStyle = INK;
  g.lineCap = 'round';
  const ground = [0, 0.4, 1].map((k) => [w * k, h * (FLOOR + 0.002 * Math.sin(k * 9))]);
  line(g, ground, 3);
  const round = Array.from({ length: 70 }, (_, i) => (i / 69) * TAU);
  line(
    g,
    round.map((a) => [x + Math.cos(a) * r * 2.1, y + Math.sin(a) * r * 2.1]),
    3.4,
  );
  blot(g, x + r * 0.25, h * 0.885, r * 1.3, r * 0.16);
  blot(g, x, y + r * 0.3, r, r);
  g.save();
  g.translate(x + r * 0.42, y - r * 0.62);
  g.rotate(0.42);
  g.fillRect(-r * 0.3, -r * 0.24, r * 0.6, r * 0.4);
  g.restore();
  const fuse = Array.from({ length: 20 }, (_, i) => {
    const t = i / 19;
    return [x + r * (0.52 + 0.55 * t * t), y - r * (0.84 + 0.75 * Math.sin(t * 1.5))];
  });
  line(g, fuse, r * 0.15);
  spark(g, fuse.at(-1), r);
  g.strokeStyle = PAPER;
  g.lineWidth = r * 0.075;
  g.lineJoin = 'miter';
  trace(
    g,
    CRACK.map(([a, b]) => [x + a * r, y + b * r]),
  );
  g.stroke();
  g.fillStyle = SHINE;
  blot(g, x - r * 0.42, y - r * 0.16, r * 0.2, r * 0.13, -0.7);
};

/* a page that isn't there: a hole torn round its number */
const hole = (g, sharp) => {
  const out = host.getBoundingClientRect();
  const range = document.createRange();
  range.selectNodeContents(title);
  const q = range.getBoundingClientRect();
  const [x, y] = [q.left - out.left + q.width / 2, q.top - out.top + q.height / 2];
  const edge = Array.from({ length: 46 }, (_, i) => {
    const a = (i / 46) * TAU;
    const r = 0.8 + 0.2 * noise(Math.cos(a) * 3, Math.sin(a) * 3, 4) + (i % 2 ? 0.035 : 0);
    return [x + Math.cos(a) * r * (q.width * 0.72 + 26), y + Math.sin(a) * r * (q.height * 0.62 + 14)];
  });
  g.fillStyle = '#ebe2cc';
  g.strokeStyle = INK;
  trace(g, edge);
  g.closePath();
  g.save();
  g.shadowColor = '#0009';
  g.shadowOffsetX = g.shadowOffsetY = -4 * sharp;
  g.fill();
  g.restore();
  g.lineWidth = 1.5;
  g.stroke();
};

if (host) {
  const canvas = document.createElement('canvas');
  canvas.className = 'halftone';
  canvas.setAttribute('aria-hidden', 'true');
  host.prepend(canvas);
  const g = canvas.getContext('2d');
  const paint = () => {
    const [w, h] = [host.clientWidth, host.clientHeight];
    if (!w || !h) return;
    const sharp = Math.min(
      2,
      devicePixelRatio || 1,
      Math.sqrt((document.documentElement.hasAttribute('data-low-power') ? 285000 : 965000) / (w * h)),
    );
    canvas.width = w * sharp;
    canvas.height = h * sharp;
    g.setTransform(sharp, 0, 0, sharp, 0, 0);
    const at = { w, h, x: w - Math.min(w * 0.17, 190), y: h * 0.56, r: Math.min(h * 0.27, w * 0.11, 105) };
    wall(g, at);
    bomb(g, at);
    if (lost) hole(g, sharp);
  };
  loaded.then(paint);
  new ResizeObserver(paint).observe(host);
}
