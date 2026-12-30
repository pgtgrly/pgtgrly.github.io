/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The knife that all the animals are cut with. A piece is dark card with windows in it: some are empty and let the light
// through as it is, and others have coloured film behind them. Every piece hangs on a thread at its own 0, 0.
//
//   const paw = piece(S, [-20, -8, 30, 60], (c) => …);      the box is in units of the wheel, the thread at 0, 0
//   hang(S, paw, x, y, turn, { size })                      puts the thread at x, y
import { PI, TAU, atan2, cos, hypot, max, min, sin } from './paintbox.js';

export const CARD = '#1a0305',
  FILM = {
    amber: '#ef7f10',
    gold: '#ffb92a',
    cream: '#fff0b8',
    crimson: '#cf1018',
    rose: '#d61858',
    jade: '#0aa05a',
    leaf: '#56b030',
    sea: '#0c7c9c',
    blue: '#1a4fe0',
    violet: '#5a22b0',
  };

export function piece(S, [x0, y0, x1, y1], draw, how) {
  const x = (x0 + x1) / 2,
    y = (y0 + y1) / 2;
  const q = S.paint(
    x1 - x0,
    y1 - y0,
    (c) => {
      c.translate(-x, -y);
      c.lineJoin = c.lineCap = 'round';
      draw(c);
    },
    how,
  );
  return Object.assign(q, { ox: x, oy: y });
}
const plain = {};
export function hang(S, q, x, y, turn = 0, o = plain) {
  const k = o.size ?? 1,
    ox = q.ox * k * (o.flip ? -1 : 1) * (o.wide ?? 1),
    oy = q.oy * k * (o.tall ?? 1),
    a = cos(turn),
    b = sin(turn);
  S.put(q, x + ox * a - oy * b, y + ox * b + oy * a, { ...o, turn });
}

// a smooth outline through some points. One with a third number is a corner
export function outline(points, closed = true, tight = 0.17) {
  const p = new Path2D(),
    n = points.length,
    at = (i) => (closed ? points[(i + n) % n] : points[max(0, min(n - 1, i))]);
  p.moveTo(points[0][0], points[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)],
      s = b[2] ? 0 : tight,
      e = c[2] ? 0 : tight;
    p.bezierCurveTo(
      b[0] + (c[0] - a[0]) * s,
      b[1] + (c[1] - a[1]) * s,
      c[0] - (d[0] - b[0]) * e,
      c[1] - (d[1] - b[1]) * e,
      c[0],
      c[1],
    );
  }
  if (closed) p.closePath();
  return p;
}
export function film(c, path, colour, edge = 5) {
  c.fillStyle = colour;
  c.fill(path);
  if (edge) {
    c.strokeStyle = CARD;
    c.lineWidth = edge;
    c.stroke(path);
  }
}
export function card(c, path) {
  c.fillStyle = CARD;
  c.fill(path);
}
// away with what is there: light comes through as it is
export function cut(c, draw) {
  c.save();
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = c.strokeStyle = '#000';
  draw(c);
  c.restore();
}
// a sickle from one place to another: `bow` is how far its middle lies to the side, `fat` how thick it is there
export function sickle(x, y, X, Y, bow, fat) {
  const p = new Path2D(),
    l = hypot(X - x, Y - y) || 1,
    nx = -(Y - y) / l,
    ny = (X - x) / l,
    mx = (x + X) / 2,
    my = (y + Y) / 2;
  p.moveTo(x, y);
  p.quadraticCurveTo(mx + nx * (bow + fat) * 2, my + ny * (bow + fat) * 2, X, Y);
  p.quadraticCurveTo(mx + nx * (bow - fat) * 2, my + ny * (bow - fat) * 2, x, y);
  p.closePath();
  return p;
}
export function drop(x, y, long, wide, turn) {
  const p = new Path2D(),
    [a, b] = [cos(turn), sin(turn)],
    q = (u, v) => [x + u * a - v * b, y + u * b + v * a];
  p.moveTo(...q(0, 0));
  p.bezierCurveTo(...q(long * 0.3, -wide * 0.35), ...q(long * 0.55, -wide), ...q(long, 0));
  p.bezierCurveTo(...q(long * 0.55, wide), ...q(long * 0.3, wide * 0.35), ...q(0, 0));
  p.closePath();
  return p;
}
export function round(x, y, r, tall = r, turn = 0) {
  const p = new Path2D();
  p.ellipse(x, y, r, tall, turn, 0, TAU);
  return p;
}
// a curl of cloud, as they are cut into shoulders and thighs
export function curl(c, x, y, r, turns = 1.4, from = 0, way = 1, wide = 3.4) {
  c.beginPath();
  const n = 34;
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      a = from + way * turns * TAU * t,
      k = r * (1 - t * 0.86);
    c.lineTo(x + cos(a) * k, y + sin(a) * k);
  }
  c.strokeStyle = CARD;
  c.lineWidth = wide;
  c.stroke();
}
// where two pieces are tied together: a hole, and the knot in it
export function knot(c, x = 0, y = 0, r = 5) {
  card(c, round(x, y, r + 3));
  cut(c, () => c.fill(round(x, y, r)));
  c.strokeStyle = CARD;
  c.lineWidth = r * 0.42;
  c.beginPath();
  c.moveTo(x - r, y - r * 0.8);
  c.lineTo(x + r, y + r * 0.8);
  c.moveTo(x + r, y - r * 0.8);
  c.lineTo(x - r, y + r * 0.8);
  c.stroke();
}
// teeth along a curve: `at(t)` gives [x, y] for t from 0 to 1, and they lean `over` along it
export function teeth(at, n, long, over = 0.4, from = 0, to = 1) {
  const p = new Path2D();
  for (let i = 0; i < n; i++) {
    const t = from + ((to - from) * i) / n,
      u = from + ((to - from) * (i + 1)) / n,
      a = at(t),
      b = at(u),
      w = atan2(b[1] - a[1], b[0] - a[0]),
      l = typeof long === 'function' ? long((t + u) / 2) : long,
      m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      top = [m[0] + cos(w - PI / 2) * l + cos(w) * l * over, m[1] + sin(w - PI / 2) * l + sin(w) * l * over];
    p.moveTo(a[0] - cos(w), a[1] - sin(w));
    p.quadraticCurveTo(a[0] + (top[0] - a[0]) * 0.4, a[1] + (top[1] - a[1]) * 0.75, top[0], top[1]);
    p.quadraticCurveTo(
      m[0] + (top[0] - m[0]) * 0.45 + (b[0] - m[0]) * 0.6,
      m[1] + (top[1] - m[1]) * 0.35 + (b[1] - m[1]) * 0.6,
      b[0] + cos(w),
      b[1] + sin(w),
    );
    p.closePath();
  }
  return p;
}
// what lies on a piece is cut off at its outline
export function within(c, path, draw) {
  c.save();
  c.clip(path);
  draw(c);
  c.restore();
}

/* ---- joints ---- */
// where the knee is, and how the two bones are turned, when a leg of two reaches from its hip to its foot
export function reach(x, y, X, Y, one, two, way) {
  const d = min(one + two - 0.5, max(8, hypot(X - x, Y - y))),
    a = atan2(Y - y, X - x),
    b = Math.acos(max(-1, min(1, (one * one + d * d - two * two) / (2 * one * d)))),
    first = a + way * b,
    kx = x + cos(first) * one,
    ky = y + sin(first) * one;
  return { x: kx, y: ky, first, second: atan2(Y - ky, X - kx) };
}
// where a paw is at `t` of its step, from 0 to 1: it stands for most of it and is then lifted forward
export function step(t, long, high, stands = 0.6) {
  t -= Math.floor(t);
  if (t < stands) return [long * (0.5 - t / stands), 0, 0];
  const k = (t - stands) / (1 - stands),
    s = k * k * (3 - 2 * k);
  return [long * (s - 0.5), -high * sin(PI * k) ** 0.9 * (1.1 - 0.3 * k), sin(PI * k) * (1 - k)];
}
