/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two who look after the flame. They are lanterns as well: he is a round one on two sticks, and the dog is one that
// folds, so he gets longer when he runs. Both are painted with the flame on their right. Feet stand at 0, 0.
import { PI, TAU, abs, cos, max, sin, wash, bloom } from './paintbox.js';
import { hang, outline, piece, round } from './knife.js';

const EDGE = '#3a0b0a',
  WOOD = ['#5a1f10', '#b4602a', '#ffcf86'];
const plain = (c, path, fill, edge = 2.6, ink = EDGE) => {
  c.fillStyle = fill;
  c.fill(path);
  if (!edge) return;
  c.strokeStyle = ink;
  c.lineWidth = edge;
  c.stroke(path);
};
// a round paper lantern with hoops: dark on the side away from the flame, and light along the other edge
function lampion(c, w, h, inks, hoops) {
  const p = outline([[-w * 0.55, -h], [w * 0.55, -h], [w * 0.95, -h * 0.5], [w, 0], [w * 0.95, h * 0.5], [w * 0.55, h], [-w * 0.55, h], [-w * 0.95, h * 0.5], [-w, 0], [-w * 0.95, -h * 0.5]]); // prettier-ignore
  plain(c, p, wash(c, -w, 0, w, 0, ...inks), 0);
  c.save();
  c.clip(p);
  for (let i = 1; i < hoops; i++) {
    const y = -h + (2 * h * i) / hoops;
    c.lineWidth = 1.6;
    c.strokeStyle = '#7a1c0899';
    c.beginPath();
    c.moveTo(-w, y - 1);
    c.quadraticCurveTo(0, y + h * 0.12, w, y - 1);
    c.stroke();
    c.lineWidth = 1.4;
    c.strokeStyle = '#ffe9a855';
    c.beginPath();
    c.moveTo(-w * 0.2, y + h * 0.075);
    c.quadraticCurveTo(w * 0.5, y + h * 0.06, w, y + 1);
    c.stroke();
  }
  // the light edge
  c.strokeStyle = '#fff3c4';
  c.lineWidth = 5;
  c.globalAlpha = 0.85;
  c.beginPath();
  c.moveTo(w * 0.72, -h * 0.86);
  c.quadraticCurveTo(w * 1.05, 0, w * 0.72, h * 0.86);
  c.stroke();
  c.restore();
  c.strokeStyle = EDGE;
  c.lineWidth = 2.6;
  c.stroke(p);
}
const SHELL = ['#6e1a10', '#c8481a', '#f58a2c', '#ffc264'],
  IVORY = ['#5c4a4a', '#b59a80', '#efdcb4', '#fff6d8'],
  TEAL = ['#0c2c34', '#17606a', '#34a39a', '#a6e6c4'];
function rim(c, x, y, w, h) {
  const p = new Path2D();
  p.roundRect(x - w / 2, y - h / 2, w, h, h * 0.4);
  plain(c, p, wash(c, x - w / 2, 0, x + w / 2, 0, '#4c1a0a', '#c07a24', '#ffe28a'), 2.4);
}
function screen(c, w, h) {
  const p = new Path2D();
  p.roundRect(-w / 2, -h / 2, w, h, h * 0.28);
  plain(c, p, wash(c, 0, -h / 2, 0, h / 2, '#0a0d18', '#1a1222'), 3, '#54200e');
  c.strokeStyle = '#ffb86866';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(w / 2 - 3, -h * 0.3);
  c.lineTo(w / 2 - 3, h * 0.3);
  c.stroke();
}
const eyes = (gap, w, h) => (c) => {
  for (const s of [-1, 1]) {
    const x = s * gap;
    c.fillStyle = bloom(c, x, 0, h * 1.5, '#c8ffd84d', '#c8ffd800');
    c.fillRect(x - h * 1.5, -h * 1.5, h * 3, h * 3);
    const p = new Path2D();
    p.roundRect(x - w / 2, -h / 2, w, h, w * 0.36);
    plain(c, p, '#eaffe2', 0);
  }
};
function head(c) {
  // an aerial that was straight once
  c.strokeStyle = wash(c, -20, 0, 10, 0, '#51240f', '#e0a050');
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(-10, -40);
  c.quadraticCurveTo(-16, -56, -4, -62);
  c.quadraticCurveTo(6, -68, -10, -82);
  c.stroke();
  plain(c, round(-11, -86, 8.5), bloom(c, -8, -87, 10, '#fff1b8', '#f58a2c', '#a53314'), 2.4);
  for (const s of [-1, 1]) plain(c, round(s * 50, 0, 7.5, 13), wash(c, s * 50 - 8, 0, s * 50 + 8, 0, '#6e1a10', s > 0 ? '#ffc264' : '#a8401a'), 2.6); // prettier-ignore
  lampion(c, 50, 40, SHELL, 7);
  rim(c, 0, -40, 50, 9);
  rim(c, 0, 40, 50, 9);
  c.translate(1, 0);
  screen(c, 66, 45);
}
function body(c) {
  lampion(c, 25, 23, SHELL, 5);
  plain(c, round(2, 1, 11, 10), bloom(c, 2, 1, 12, '#fff8d0', '#ffcf62', '#f58a2c'), 0);
  rim(c, 0, -23, 28, 7);
  rim(c, 0, 23, 28, 7);
}
const cane = (long, end) => (c) => {
  c.strokeStyle = EDGE;
  c.lineWidth = 10;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(0, long);
  c.stroke();
  c.strokeStyle = wash(c, -4, 0, 4, 0, ...WOOD);
  c.lineWidth = 6;
  c.stroke();
  c.fillStyle = EDGE;
  c.fillRect(-4, long * 0.5, 8, 1.8);
  if (end === 'hand')
    plain(c, round(0, long + 3, 7.5), bloom(c, 3, long, 9, '#fff0c0', '#f58a2c', '#a53314'), 2.4);
  if (end === 'shoe') plain(c, outline([[-7, long - 3, 1], [7, long - 3], [18, long + 5], [17, long + 9, 1], [-9, long + 9, 1]]), wash(c, -8, 0, 18, 0, '#4a120c', '#b83a18', '#ffb35a'), 2.4); // prettier-ignore
};
function fan(c) {
  c.strokeStyle = EDGE;
  c.lineWidth = 8;
  c.beginPath();
  c.moveTo(0, 6);
  c.lineTo(0, -26);
  c.stroke();
  c.strokeStyle = '#e0a050';
  c.lineWidth = 4.5;
  c.stroke();
  plain(c, round(0, -50, 29, 28), bloom(c, 14, -50, 46, '#fff6d8', '#f6cf8c', '#b0522a'), 3);
  c.strokeStyle = '#8a2c14aa';
  c.lineWidth = 1.5;
  for (let a = -1; a <= 1.01; a += 0.25) {
    c.beginPath();
    c.moveTo(0, -24);
    c.quadraticCurveTo(sin(a) * 12, -40, sin(a) * 27, -50 - cos(a) * 25);
    c.stroke();
  }
  plain(c, round(0, -50, 9), '#cf2418', 0);
}
function match(c) {
  c.strokeStyle = EDGE;
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(0, 6);
  c.lineTo(0, -44);
  c.stroke();
  c.strokeStyle = '#f2cd94';
  c.lineWidth = 3.4;
  c.stroke();
  plain(c, round(0, -46, 5, 6), '#5a1a18', 1.6);
}
function snout(c) {
  // the ear that hangs, and the one that is up
  plain(
    c,
    outline([
      [-30, -22],
      [-40, -40],
      [-24, -48],
      [-14, -30],
    ]),
    wash(c, -40, 0, -14, 0, ...TEAL),
    2.6,
  );
  lampion(c, 36, 28, IVORY, 5);
  plain(c, outline([[14, -26], [32, -34], [46, -14], [45, 12], [34, 16], [28, -8]]), wash(c, 14, 0, 46, 0, '#17606a', '#34a39a', '#c2f2d0'), 2.6); // prettier-ignore
  screen(c, 48, 30);
  plain(c, round(2, 19, 6, 4.4), '#2a0c10', 0);
}
function fold(c) {
  // one fold of his body
  const p = outline([
    [-7, -20, 1],
    [0, -23, 1],
    [7, -20, 1],
    [7, 20, 1],
    [0, 23, 1],
    [-7, 20, 1],
  ]);
  plain(c, p, wash(c, 0, -23, 0, 23, '#a6e6c4', '#34a39a', '#17606a', '#0c2c34'), 2.4);
  c.fillStyle = '#eafff033';
  c.fillRect(0, -20, 6, 40);
  c.fillStyle = '#06181c66';
  c.fillRect(-6, -20, 6, 41);
}
const end = (c) => {
  plain(c, round(0, 0, 11, 23), wash(c, 0, -23, 0, 23, '#ffe9b0', '#f58a2c', '#7a2210'), 2.6);
};
const collar = (c) => {
  plain(c, round(0, 0, 8, 22), wash(c, 0, -22, 0, 22, '#ffd58a', '#f07a24', '#a53314'), 2.6);
  plain(c, round(6, 18, 5.5), '#ffe28a', 2);
};
function tail(c) {
  c.strokeStyle = EDGE;
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(-16, -6, -4, -22, -18, -24);
  c.bezierCurveTo(-28, -26, -16, -38, -28, -44);
  c.stroke();
  c.strokeStyle = '#ffce7a';
  c.lineWidth = 3;
  c.stroke();
  plain(c, round(-29, -46, 6), '#e0402a', 2);
}

export function pals(S) {
  const P = {
    head: piece(S, [-62, -98, 62, 48], head, { fine: 1.5 }),
    body: piece(S, [-30, -30, 30, 30], body, { fine: 1.5 }),
    eyes: piece(S, [-36, -26, 36, 26], eyes(13.5, 7.6, 20), { fine: 1.5 }),
    arm: piece(S, [-8, -6, 8, 24], cane(18), { fine: 1.5 }),
    hand: piece(S, [-10, -6, 10, 32], cane(18, 'hand'), { fine: 1.5 }),
    leg: piece(S, [-12, -6, 22, 38], cane(26, 'shoe'), { fine: 1.5 }),
    fan: piece(S, [-34, -82, 34, 12], fan, { fine: 1.5 }),
    match: piece(S, [-8, -56, 8, 12], match, { fine: 1.5 }),
    snout: piece(S, [-46, -54, 52, 34], snout, { fine: 1.5 }),
    small: piece(S, [-30, -22, 30, 22], eyes(9.5, 5.6, 13), { fine: 1.5 }),
    fold: piece(S, [-10, -26, 10, 26], fold, { fine: 1.5 }),
    end: piece(S, [-14, -26, 14, 26], end, { fine: 1.5 }),
    collar: piece(S, [-11, -25, 14, 27], collar, { fine: 1.5 }),
    tail: piece(S, [-38, -56, 6, 6], tail, { fine: 1.5 }),
    foot: piece(S, [-12, -6, 22, 30], cane(18, 'shoe'), { fine: 1.5 }),
  };
  return {
    // `arms`: how far each is lifted from hanging down, and bent. `walk` counts steps when he goes. Gives back where a hand is
    botch({
      time,
      walk = 0,
      going = 0,
      arms = [
        [0.3, 0.2],
        [0.3, 0.2],
      ],
      hold,
      look = [0, 0],
      blink = 0,
      squat = 0,
      tip = 0,
      o = {},
    }) {
      const bob = 1.4 * sin(time * 2.1) - going * 4 * abs(sin(walk * PI)),
        low = -62 + squat * 14 + bob;
      for (const s of [-1, 1]) {
        const w = walk * PI + (s > 0 ? PI : 0),
          fx = s * 10 + going * 15 * cos(w),
          fy = -8 - going * 9 * max(0, sin(w));
        const a = Math.atan2(fx - s * 9, fy - low - 24) * 1;
        hang(S, P.leg, s * 9, low + 20, -a * 0.9, { ...o, tall: max(0.5, (fy - low - 20) / 27) });
      }
      const out = [];
      const arm = (s, [a, b], held) => {
        const x = s * 24,
          y = low - 10,
          t = -s * a,
          ex = x - sin(t) * 18,
          ey = y + cos(t) * 18,
          u = -s * (a + b);
        const hx = ex - sin(u) * 21,
          hy = ey + cos(u) * 21;
        hang(S, P.arm, x, y, t, o);
        if (held) hang(S, P[held.what], hx, hy, held.turn, { ...o, size: held.size ?? 1 });
        hang(S, P.hand, ex, ey, u, o);
        out.push([hx, hy]);
      };
      arm(-1, arms[0]);
      hang(S, P.body, 0, low, tip * 0.5, o);
      const hy = low - 62 + bob * 0.5,
        n = tip + 0.03 * sin(time * 1.3) + look[0] * 0.05;
      hang(S, P.head, look[0] * 3, hy, n, o);
      hang(S, P.eyes, look[0] * 9 + 1, hy + look[1] * 6, n, { ...o, tall: max(0.08, 1 - blink), lit: 0 });
      arm(1, arms[1], hold);
      return out;
    },
    // `long` is how far he is drawn out: 1 at rest
    fetch({
      time,
      walk = 0,
      going = 0,
      long = 1,
      look = [0, 0],
      blink = 0,
      sit = 0,
      up = 0,
      wag = 1,
      o = {},
    }) {
      const n = 7,
        gap = 9.5 * long,
        y = -40 + 1.2 * sin(time * 2.6) - up,
        at = (i) => [(-n / 2 + i) * gap, y + sit * (n - i) * 2.6 - going * 5 * sin(walk * TAU - i * 0.5)];
      const legs = [[0.6, 0.5], [n - 0.8, 0], [0.2, 0], [n - 1.2, 0.5]]; // prettier-ignore
      legs.forEach(([i, p], k) => {
        const [x, ty] = at(i),
          w = (walk + p) * TAU,
          swing = going * 0.75 * sin(w);
        hang(S, P.foot, x, ty + 12, swing + (sit && i < 2 ? -0.9 : 0), { ...o, tall: max(0.4, (-ty - 20 - up * 0.4) / 19), tint: k < 2 ? [0.6, 0.6, 0.66] : undefined });
      }); // prettier-ignore
      const [tx, ty] = at(0);
      hang(S, P.tail, tx - 8, ty - 8, 0.2 + wag * 0.4 * sin(time * 11), o);
      hang(S, P.end, tx - 4, ty, 0, o);
      for (let i = 0; i <= n; i++) {
        const [x, fy] = at(i);
        hang(S, P.fold, x, fy, 0, { ...o, wide: 0.7 + 0.42 * long });
      }
      const [nx, ny] = at(n + 0.7),
        hx = nx + 16 + look[0] * 5,
        hy = ny - 30 + 1.4 * sin(time * 1.9) + look[1] * 4,
        a = -0.05 + look[1] * 0.12;
      hang(S, P.collar, nx, ny - 4, 0.12, o);
      hang(S, P.snout, hx, hy, a, o);
      hang(S, P.small, hx + 1 + look[0] * 6, hy + look[1] * 4, a, {
        ...o,
        tall: max(0.08, 1 - blink),
        lit: 0,
      });
      return [hx, hy];
    },
    // for proofs
    draw(s) {
      if (s.who === 'fetch') this.fetch(s);
      else this.botch(s);
    },
  };
}
