/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Kohaku, sanke, golden ogon and a dark carp. A tail beats behind each turning body.
// The long fins catch the beat a moment later. Scales and flecks only have to be inked once.
import {
  cos,
  sin,
  TAU,
  hypot,
  atan2,
  min,
  max,
  abs,
  clip,
  mix,
  random,
  place,
  oval,
  brush,
  line,
  wash,
  bloom,
  spray,
} from './paintbox.js';
import { block } from './stock.js';

const COATS = [
  ['#fff1da', '#ff431b', '#d4280d', '#fc9975'],
  ['#fff0d6', '#e62d11', '#172132', '#f7b479'],
  ['#ffac2e', '#ffe76d', '#e95b12', '#ffcf61'],
  ['#152f40', '#244052', '#fa572a', '#6e9c99'],
];
const body = new Path2D(
  'M-128 -10C-91 -23 -63 -32 -29 -30C-6 -29 20 -22 30 -10Q41 0 30 10C20 22 -6 29 -29 30C-63 32 -91 23 -128 10Q-131 0 -128 -10Z',
);

function patch(c, x, y, w, h, r, colour) {
  c.fillStyle = colour;
  c.beginPath();
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * TAU;
    const grow = 1 + 0.11 * sin(5 * a + 2.4) + 0.09 * cos(8 * a) + 0.075 * r();
    c.lineTo(x + w * grow * cos(a), y + h * grow * sin(a));
  }
  c.closePath();
  c.fill();
}
function coat(c, id) {
  c.translate(138, 44);
  const [base, hi, dark] = COATS[id],
    r = random(20 + id);
  c.save();
  c.clip(body);
  c.fillStyle = base;
  c.fillRect(-132, -36, 176, 72);
  if (id === 0) {
    patch(c, 4, -2, 18, 16, r, hi);
    patch(c, -34, -14, 22, 22, r, hi);
    patch(c, -47, 11, 13, 11, r, dark);
    patch(c, -106, -3, 14, 24, r, hi);
    patch(c, -82, 12, 15, 19, r, hi);
  } else {
    for (let i = 0; i < 13; i++) {
      const a = 23 - r() * 144;
      patch(c, a, r() * 45 - 22, r() * 13 + 4, r() * 23 + 6, r, i % 3 ? hi : dark);
    }
  }
  // The rows nearer the edge turn away from the light.
  for (let i = 0; i < 15; i++)
    for (let j = -4; j < 5; j++) {
      const x = -12 - 8 * i - (j % 2) * 4,
        y = j * 6.5;
      c.beginPath();
      c.moveTo(x, y - 5);
      c.quadraticCurveTo(x - 12, y, x, y + 5);
      c.lineWidth = 0.6;
      c.strokeStyle = i % 2 === 0 ? '#390d1338' : '#381c182e';
      c.stroke();
      c.strokeStyle = '#fff9cb88';
      c.translate(0.95, 0.3);
      c.stroke();
      c.translate(-0.95, -0.3);
      if (r() < 0.33) oval(c, x - 4, y, 2.2, 1.5, '#fff5ce47');
    }
  spray(c, r, 690, -135, -32, 175, 62, '#ffeca856', 0.77);
  c.fillStyle = wash(
    c,
    0,
    -32,
    0,
    31,
    '#18202e70',
    '#75453104',
    '#ffffff1e',
    '#f3dda000',
    '#2e182055',
    '#073543b0',
  );
  c.fillRect(-135, -36, 180, 72);
  c.restore();
  line(c, body, '#49231152', 0.65);
  line(c, 'M-114 -13Q-40 -44 15 -20', '#fff5c8aa', 1.4);
  const eye = bloom(c, 0, 0, 4, '#080e1e', '#191924', '#f9c958', '#622209');
  for (const side of [-1, 1]) {
    c.save();
    c.scale(1, side);
    // Cut of the gill plate and the two small barbels on each side of the mouth.
    line(c, 'M-9 7Q-19 25 -6 28', '#5126176b', 1.1);
    line(c, 'M-7 5Q-17 24 -5 27', '#fff0c595', 1.6);
    line(c, 'M31 6Q37 13 26 20Q25 22 28 23', id === 3 ? '#f5ab69' : '#ffa370', 1.25);
    line(c, 'M32 6Q33 11 28 12', '#ffb887', 0.85);
    c.save();
    c.translate(16.2, 19.1);
    oval(c, 0, 0, 5, 4.1, '#a26233', -0.55);
    oval(c, 0, 0, 4.15, 3.9, eye, -0.55, '#36281f', 0.6);
    oval(c, 0, 0, 2.62, 2.2, '#080f18');
    oval(c, 1.18, -1.3, 1, 1, '#fffce4');
    c.restore();
    oval(c, 26, 8, 1.75, 0.85, '#551d17bc', -0.5);
    line(c, 'M12 12 Q16 15 24 13', '#ffffffb0', 1.15);
    c.restore();
  }
  line(c, 'M32 -7Q42 0 32 7', id === 3 ? '#bc6e48' : '#ed915b', 1.85);
  line(c, 'M27 -4Q30 0 27 4', '#ffeecccc', 1.5);
  // Narrow dorsal fin, seen almost edge on from the bridge.
  brush(c, 'M-23 1C-53 -1 -87 -10 -103 -6Q-85 2 -23 1Z', '#ffdfb2aa', '#fffdcb', 1.1);
  for (let j = 0; j < 19; j++) line(c, 'M' + (-34 - j * 3.3) + ' 1l-9 ' + (-1 - j * 0.25), '#78230d66', 0.65);
}
function fan(c, id, tail) {
  c.translate(85, 60);
  const [base, hi, , rim] = COATS[id];
  const path = tail
    ? 'M2 -6C-25 -12 -38 -37 -74 -38Q-64 -22 -54 -13L-42 0Q-57 20 -73 38Q-30 36 1 6Z'
    : 'M1 0Q-3 24 -24 35Q-43 41 -54 30C-48 8 -27 0 1 0Z';
  c.save();
  c.clip(new Path2D(path));
  c.fillStyle = wash(c, 0, 0, -75, 0, base, rim + 'dd', base + '99', rim + '66');
  c.fillRect(-82, -48, 96, 96);
  const n = tail ? 37 : 22;
  for (let i = 0; i <= n; i++) {
    const v = i / n;
    const endx = tail ? -77 : -3 - v * 58,
      endy = tail ? v * 87 - 43 : 48;
    const sweep = tail ? (v - 0.5) * 17 : 9;
    line(
      c,
      'M0 ' + (tail ? v * 8 - 4 : 0) + 'Q-21 ' + sweep + ' ' + endx + ' ' + endy,
      i % 2 ? '#fff8d4d0' : hi + 'ae',
      i % 2 ? 1 : 0.6,
    );
  }
  c.restore();
  line(c, path, '#ffecb5a6', 1.15);
}
function print(id) {
  return {
    head: block(190, 88, (c) => coat(c, id), 2),
    fin: block(90, 120, (c) => fan(c, id, false), 1.6),
    tail: block(90, 120, (c) => fan(c, id, true), 1.6),
  };
}
function paintFish(c, f, time) {
  const { look, id } = f;
  const beat = sin(f.phase),
    pivot = 0.12 * beat + 0.14 * f.bend;
  const [base, hi, , rim] = COATS[id];
  c.save();
  c.translate(-110, 0);
  c.rotate(pivot);
  // The peduncle flexes in the same plane as the caudal fin.
  place(c, -54, 0, 0.39 * sin(f.phase - 0.88) + 0.13 * f.bend, 1, () => {
    c.drawImage(look.tail, -85, -60, 90, 120);
  });
  brush(c, 'M-57 -6Q-20 -9 10 -18L10 18Q-22 9 -57 6Z', wash(c, 0, -15, 0, 15, rim, base, base, rim));
  brush(c, 'M-48 -6Q-39 -4 -31 -11L-25 10Q-36 11 -48 6Z', hi);
  line(c, 'M-55 -5Q-36 -8 3 -14', '#fff2cead', 1.1);
  c.restore();
  for (const d of [-1, 1]) {
    c.save();
    c.scale(1, d);
    const reach = 0.19 * sin(f.phase * 0.62 + d) + 0.1 * sin(time + d * 1.1);
    place(c, -88, 15, 0.06 + reach, 0.58, () => c.drawImage(look.fin, -85, -60, 90, 120));
    place(c, -15, 18, -0.21 + reach, 1, () => c.drawImage(look.fin, -85, -60, 90, 120));
    c.restore();
  }
  c.drawImage(look.head, -138, -44, 190, 88);
}
// Each fish patrols a different part of the pond, banking toward a crumb when it lands.
const swimlanes = [
  [0.237, 0.421, 0.058, 0.212, 1.16, 1, 2.47],
  [0.704, 0.441, 0.082, 0.214, 0.96, 1, 0.39],
  [0.46, 0.233, 0.171, 0.109, 0.77, -1, -1.58],
  [0.48, 0.698, 0.16, 0.085, 0.85, 1, 0.89],
];
// Above and below the title in a portrait frame.
const streams = [
  [0.5, 0.261, 0.31, 0.054, 1, -1.87],
  [0.5, 0.681, 0.316, 0.052, 1, 1.16],
  [0.555, 0.254, 0.255, 0.061, 1, 1.48],
  [0.45, 0.72, 0.32, 0.074, 1, -2.01],
];
export function school() {
  const fish = swimlanes.map((lane, id) => ({
    id,
    k: lane[4],
    look: print(id),
    phase: id * 1.9,
    bend: 0,
    theta: 0,
    travel: 0,
    fix: null,
  }));
  function target(s, f) {
    const { i, narrow } = s;
    const [x, y, rx, ry, sign, a] = f.lane;
    const phase = a + sign * f.travel;
    const px = x + rx * cos(phase);
    const py = y + ry * sin(phase);
    if (narrow && i > 0) {
      const view = s.frame(i);
      return [(px - 0.5) * view.w + view.x, view.y + (py - 0.5) * view.h * 1.36];
    }
    return [px * s.W, py * s.H];
  }
  function size(s) {
    for (const f of fish) {
      f.lane = s.narrow ? streams[f.id] : swimlanes[f.id].filter((v, j) => j !== 4);
      const [x, y] = target(s, f);
      f.px = x;
      f.py = y;
      f.travel += 0.04;
      const [dx, dy] = target(s, f);
      f.travel -= 0.04;
      f.theta = atan2(dy - y, dx - x);
      f.fix = null;
    }
  }
  function feed(s, x, y) {
    const pair = fish.slice().sort((a, b) => hypot(x - a.px, y - a.py) - hypot(x - b.px, y - b.py));
    for (const [i, f] of pair.slice(0, 2).entries())
      f.fix = { x: x + 12 * (i ? 1 : -1), y: y + (i ? 10 : -10), until: s.t + 3.7 + i * 0.8 };
  }
  function tick(s, dt) {
    const length = min(s.W, s.H);
    for (const f of fish) {
      f.travel += dt * (0.27 + 0.05 * f.id);
      if (f.fix && f.fix.until < s.t) f.fix = null;
      const [x, y] = f.fix ? [f.fix.x, f.fix.y] : target(s, f);
      const d = hypot(x - f.px, y - f.py);
      const to = atan2(y - f.py, x - f.px),
        delta = atan2(sin(to - f.theta), cos(to - f.theta));
      const turnRate = f.fix ? 2.1 : 1.35;
      f.bend = mix(f.bend, min(1, max(-1, delta)), dt * 3);
      f.theta += min(turnRate, max(-turnRate, delta * 2)) * dt;
      const stride = length * (f.fix ? 0.286 : 0.105) * (0.35 + 0.65 * clip(d / (length * 0.18))) * dt;
      f.px += stride * cos(f.theta);
      f.py += stride * sin(f.theta);
      f.phase += dt * (f.fix ? 5.2 : 3.32) + abs(delta) * dt * 0.34;
    }
  }
  function draw(s) {
    const { c, W, H, narrow } = s;
    const scale = narrow ? min(W / 562, H / 1210) : min(H / 796, W / 1190);
    for (const f of fish.slice().reverse()) {
      const k = f.k * scale;
      place(c, f.px + 5, f.py + 17 * k, f.theta, k, () => {
        oval(c, -67, 4, 125, 30, '#001e2969');
        oval(c, -55, 0, 103, 29, '#00142170');
      });
      place(c, f.px, f.py, f.theta, k, () => paintFish(c, f, s.t));
    }
  }
  return { size, feed, tick, draw };
}
