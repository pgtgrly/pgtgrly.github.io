/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small things in the air: the paper that came out of a hole, and feathers when the phoenix shakes herself. They are light,
// so they hang, tip over and slide down sideways.
import { cos, sin, wash } from './paintbox.js';
import { FILM, hang, outline, piece, sickle } from './knife.js';

const LASTS = 3.4,
  MOST = 46;
const scrap = (points) => (c) => {
  const p = outline(points);
  c.fillStyle = wash(c, -14, -10, 14, 10, '#fff0bd', '#f6b35a', '#c4541c');
  c.fill(p);
  c.strokeStyle = '#fff6da';
  c.lineWidth = 1.6;
  c.stroke(p);
};
const down = (colour) => (c) => {
  const p = outline([
    [-20, 0, 1],
    [-6, -7],
    [12, -6],
    [22, 0, 1],
    [12, 6],
    [-6, 6],
  ]);
  c.fillStyle = wash(c, -20, 0, 22, 0, FILM.gold, colour);
  c.fill(p);
  c.fillStyle = '#2a0508';
  c.fill(sickle(-22, 1, 20, 0, -1, 1));
};

export function scraps(S) {
  let P;
  const list = [];
  return {
    cut() {
      P = {
        paper: [
          piece(S, [-16, -14, 16, 14], scrap([[-12, -4, 1], [-2, -11, 1], [11, -6, 1], [7, 3, 1], [12, 9, 1], [-3, 7, 1], [-9, 10, 1]])),
          piece(S, [-16, -14, 16, 14], scrap([[-9, -9, 1], [4, -7, 1], [12, 1, 1], [2, 9, 1], [-6, 5, 1], [-12, 6, 1]])),
        ],
        feather: [piece(S, [-24, -10, 26, 10], down(FILM.crimson)), piece(S, [-24, -10, 26, 10], down(FILM.jade))],
      }; // prettier-ignore
    },
    // `n` of them from a place in the window, where one unit is `k` px
    add(kind, x, y, n, k, wind = [0, 0]) {
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + x,
          far = 40 + 70 * ((i * 0.618) % 1);
        list.push({ q: P[kind][i % 2], x, y, vx: cos(a) * far * k + wind[0] * k * 90, vy: sin(a) * far * k - 40 * k + wind[1] * k * 40, a, spin: 3 * sin(a * 3), k: k * (0.55 + 0.5 * ((i * 0.37) % 1)), age: 0, off: a }); // prettier-ignore
      }
      list.splice(0, Math.max(0, list.length - MOST));
    },
    step(dt) {
      for (const p of list) {
        p.age += dt;
        const drag = Math.exp(-dt * 2.6);
        p.vx = p.vx * drag + sin(p.age * 3.1 + p.off) * 60 * p.k * dt;
        p.vy = p.vy * drag + 190 * p.k * dt * (0.6 + 0.5 * Math.abs(cos(p.a)));
        p.x += p.vx * dt + cos(p.age * 2.3 + p.off) * 26 * p.k * dt;
        p.y += p.vy * dt;
        p.a += p.spin * dt * (0.4 + drag);
      }
      while (list.length && list[0].age > LASTS) list.shift();
    },
    clear: () => (list.length = 0),
    draw() {
      for (const p of list)
        hang(S, p.q, p.x, p.y, p.a, { size: p.k, tall: 0.25 + 0.75 * Math.abs(cos(p.age * 3.7 + p.off)), alpha: Math.min(1, (LASTS - p.age) * 1.6) }); // prettier-ignore
    },
  };
}
