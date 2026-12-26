/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light that falls through the two of them, as shapes: how much light lands where, and of what colour. A dark screen is a place
// that no light reaches. Both stand on y = 0, y goes down, and the robot is about 34 high.
import { mix } from './kit/shape.js';

const C = {
  amber: '#ff9a2e',
  ember: '#e2590f',
  hot: '#ffd48c',
  ivory: '#fff0d2',
  milk: '#e6cfa6',
  teal: '#22b8a4',
  sky: '#4c9df0',
  blue: '#2a58c8',
};
const pill = (x, cx, cy, w, h, r, c) => {
    x.fillStyle = c;
    x.beginPath();
    x.roundRect(cx - w / 2, cy - h / 2, w, h, Math.min(r, w / 2, h / 2));
    x.fill();
  },
  disc = (x, cx, cy, r, c, tall = r, turn = 0) => {
    x.fillStyle = c;
    x.beginPath();
    x.ellipse(cx, cy, r, tall, turn, 0, 7);
    x.fill();
  },
  rope = (x, points, w, c) => {
    x.strokeStyle = c;
    x.lineWidth = w;
    x.lineCap = x.lineJoin = 'round';
    x.beginPath();
    points.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b));
    x.stroke();
  },
  // no light here: round a part, so that it stands clear of what is behind it, and on their screens
  dark = (x, f) => {
    x.globalCompositeOperation = 'destination-out';
    f();
    x.globalCompositeOperation = 'source-over';
  },
  to = (a, b, k) => a.map((v, i) => mix(v, b[i], k)),
  bend = (list, k) => list.slice(1).reduce((at, p, i) => to(at, p, k[i]), list[0]);

/* two eyes: tall, a line when they blink, ^ ^ when happy */
function eyes(x, cx, cy, apart, w, h, { look, blink, happy }) {
  for (const s of [-1, 1]) {
    const a = cx + s * apart + look[0],
      b = cy + look[1];
    if (happy > 0.5) {
      const up = h * 0.24;
      rope(x, [[a - w * 0.8, b + up], [a, b - up], [a + w * 0.8, b + up]], w * 0.46, C.ivory); // prettier-ignore
    } else pill(x, a, b, w * (1 + 0.2 * blink), mix(h, w * 0.4, blink), w / 2, C.ivory);
  }
}

/* The robot. b: hop, wave, swing, duck, sip (all 0 to 1), steam, and his eyes */
export function robot(x, b) {
  const nod = 0.3 * Math.sin(b.breath),
    hy = -20.4 + b.duck * 5 + nod;
  x.save();
  x.translate(0, -b.hop * 4);
  for (const s of [-1, 1]) {
    rope(x, [[s * 2.8, -7.6], [s * 3.6, -2.6]], 2.7, C.ember); // prettier-ignore
    pill(x, s * 4, -1.5, 5.8, 2.9, 1.4, C.amber);
  }
  dark(x, () => pill(x, 0, -10.6, 13.6, 10.2, 4.8, '#000'));
  pill(x, 0, -10.6, 12.6, 9.2, 4.4, C.amber);
  disc(x, 0, -10, 3.9, C.ivory, 3.3);
  head(x, hy, b);
  arms(x, hy, b);
  x.restore();
}
function head(x, hy, b) {
  for (const s of [-1, 1]) disc(x, s * 10.5, hy + 0.2, 2.4, C.ember);
  rope(x, [[-1.4, hy - 6], [-3.6, hy - 9.2], [0.6, hy - 10.8]], 0.8, C.ember); // prettier-ignore
  x.save();
  x.translate(1.4, hy - 11.4);
  x.rotate(0.25);
  pill(x, 0, 0, 2.9, 2.9, 0.5, C.hot);
  x.restore();
  dark(x, () => pill(x, 0, hy, 21.2, 14.2, 6.2, '#000'));
  pill(x, 0, hy, 20.2, 13.2, 5.8, C.amber);
  dark(x, () => pill(x, 0, hy + 0.1, 15.8, 9, 3.4, '#000'));
  eyes(x, 0, hy + 0.1, 3.5, 2.4, 5.8, b);
}
function arms(x, hy, b) {
  const { wave, duck, sip } = b,
    hold = bend([[-11.8, -11.4], [-5.4, hy + 6.6], [-6.4, hy - 6]], [sip, duck]), // prettier-ignore
    free = bend([[9.4, -8.2], [13.2 + b.swing * 2.4, -19.5 - Math.abs(b.swing) * 0.6], [6.4, hy - 6]], [wave, duck]), // prettier-ignore
    arm = (s, [hx, hy2]) => {
      const elbow = [mix(s * 5.8, hx, 0.5) + s * 1.7, mix(-12, hy2, 0.5) + 1.2],
        all = [[s * 5.8, -12.2], elbow, [hx, hy2]];
      dark(x, () => rope(x, all, 3.3, '#000'));
      rope(x, all, 2.3, C.ember);
      disc(x, hx, hy2, 1.7, C.amber);
    };
  arm(1, free);
  if (duck < 0.5) mug(x, hold[0] - 1.6, hold[1] - 1.5, b);
  arm(-1, hold);
}
function mug(x, cx, cy, b) {
  dark(x, () => pill(x, cx, cy, 5.2, 5.4, 1.2, '#000'));
  x.strokeStyle = C.ivory;
  x.lineWidth = 0.8;
  x.beginPath();
  x.arc(cx - 2.2, cy, 1.5, 1.2, 5.1);
  x.stroke();
  pill(x, cx, cy, 4.2, 4.4, 0.9, C.ivory);
  if (b.sip > 0.1) return;
  for (let i = 0; i < 3; i++) {
    const t = (b.steam + i / 3) % 1;
    disc(x, cx + Math.sin(t * 7 + i * 2) * 0.9, cy - 3.2 - t * 6.4, 0.75 * Math.sin(t * Math.PI), C.hot, 1.1);
  }
}

/* The dog looks to the left. f: sit and run (0 to 1), step (where his legs are in the turn), wag, flop (his ear), speak, and his eyes */
export function dog(x, f) {
  const bound = f.run * Math.abs(Math.sin(f.step)) * 2.6,
    lean = f.run * Math.sin(f.step) * 0.09,
    S = to([-4.8, -12.6], [-4.2, -13], f.sit), // shoulder
    H = to([9.6, -11.8], [7.4, -5.8], f.sit); // hip
  x.save();
  x.translate(0, -bound);
  x.rotate(lean);
  const T = [H[0] + 4, H[1] - 2.4],
    tip = [T[0] + mix(2.6, 5.4, f.run) + f.wag * 2.6, T[1] - mix(7.4, 5.4, f.run)];
  rope(x, [T, [T[0] + 3.4, T[1] - 3], tip], 0.9, C.teal);
  disc(x, ...tip, 1.6, C.hot);
  legs(x, f, S, H);
  dark(x, () => rope(x, [S, H], 10.4, '#000'));
  rope(x, [S, H], 9.4, C.milk);
  if (f.sit > 0.05) {
    dark(x, () => disc(x, H[0] - 0.4, H[1] + 0.4, 5.6 * f.sit, '#000'));
    disc(x, H[0] - 0.4, H[1] + 0.4, 5.1 * f.sit, C.milk);
    pill(x, H[0] - 4.4, -1.4, 7 * f.sit, 2.6, 1.3, C.milk);
  }
  // the pad on his hip
  dark(x, () => disc(x, H[0] - 0.2, H[1] - 0.2, 3.3, '#000'));
  pill(x, H[0] - 0.2, H[1] - 0.2, 1.9, 5.4, 0.4, C.teal);
  pill(x, H[0] - 0.2, H[1] - 0.2, 5.4, 1.9, 0.4, C.teal);
  face(x, [S[0] - 2.6, S[1] - 4.6], S, f);
  x.restore();
}
// at a gallop the front pair and the back pair swing against each other
function legs(x, f, S, H) {
  const swing = (phase) => Math.sin(f.step + phase) * 5.4 * f.run,
    lift = (phase) => Math.max(0, Math.cos(f.step + phase)) * 3 * f.run;
  for (const [i, s] of [
    [0, 1.8],
    [1, -1.6],
  ]) {
    // prettier-ignore
    const late = i * 0.7;
    if (f.sit < 0.95)
      rope(x, [[H[0] + s, H[1]], [H[0] + s + swing(late), -1.5 - lift(late)]], 3.1 * (1 - f.sit), C.milk); // prettier-ignore
    rope(x, [[S[0] - 0.6 + s * 0.6, S[1]], [S[0] - 1.4 + s + swing(3.1 + late), -1.5 - lift(3.1 + late)]], 3, C.milk); // prettier-ignore
  }
}
function face(x, N, S, f) {
  rope(x, [S, N], 6.4, C.milk);
  x.save();
  x.translate(...N);
  x.rotate(f.run * 0.1);
  x.save();
  x.rotate(-0.42);
  dark(x, () => pill(x, 0.4, 0.6, 9, 3.2, 1.4, '#000'));
  pill(x, 0.4, 0.6, 8.2, 2.3, 1.1, C.ember);
  x.restore();
  rope(x, [[-2, -10.6], [-0.8, -13.8]], 0.8, C.teal); // prettier-ignore
  disc(x, -0.6, -14.4, 1.35, C.amber);
  dark(x, () => pill(x, -3.2, -5.9, 15, 11.6, 5.6, '#000'));
  pill(x, -3.2, -5.9, 14, 10.8, 5.2, C.milk);
  pill(x, -10, -3.4, 9, 6, 2.9, C.milk);
  if (f.speak > 0.1) dark(x, () => pill(x, -11.4, -1.2, 5, 2.4 * f.speak, 1.1, '#000'));
  dark(x, () => disc(x, -13.6, -4.8, 1.5, '#000', 1.3));
  dark(x, () => pill(x, -4.6, -6.9, 10.6, 6.6, 2.6, '#000'));
  eyes(x, -4.6, -6.9, 2.3, 1.7, 4, f);
  // one ear, and it flops
  x.translate(2.2, -9.6);
  x.rotate(-0.34 - f.flop * 0.9);
  dark(x, () => pill(x, 0.4, 4, 5.6, 11, 2.7, '#000'));
  pill(x, 0.4, 4, 4.6, 10, 2.3, C.teal);
  x.restore();
}

/* What is too fine for the studio's mark in the flock: the crack in the bomb, the shine on it and the spark. The mark goes from -1 to 1 */
export function crack(x) {
  rope(x, [[0.253, -0.161], [0.19, -0.04], [0.086, -0.046], [0.012, 0.052]], 0.05, C.ivory); // prettier-ignore
  rope(x, [[-0.36, 0.02], [-0.25, -0.13]], 0.042, C.amber); // prettier-ignore
  for (const d of [0, 60, 120]) {
    const a = (d * Math.PI) / 180,
      u = Math.sin(a) * 0.21,
      v = Math.cos(a) * 0.21;
    rope(x, [[0.43 - u, -0.474 - v], [0.43 + u, -0.474 + v]], 0.085, C.ivory); // prettier-ignore
  }
}

/* The penguin that comes with one of the apps, about 18 high. p: flap, hop, slide (0 to 1: on his belly), and his eyes */
export function penguin(x, p) {
  x.save();
  x.translate(0, -p.hop * 5);
  x.rotate(p.slide * 1.35);
  const flap = 0.35 + p.flap * 0.9;
  for (const s of [-1, 1]) disc(x, s * 5.4, -8.6, 1.5, C.blue, 4, -s * flap);
  disc(x, 0, -9, 5.4, C.sky, 8.6);
  dark(x, () => disc(x, 0, -6.9, 4.3, '#000', 6));
  disc(x, 0, -6.8, 3.7, C.milk, 5.3);
  for (const s of [-1, 1]) {
    dark(x, () => disc(x, s * 2.1, -13.4, 2.2, '#000', 2.4));
    disc(x, s * 2.1 + p.look[0] * 0.4, -13.4 + p.look[1] * 0.3, 1.1, C.milk, p.blink > 0.5 ? 0.3 : 1.4);
    disc(x, s * 2.4, -0.5, 1.9, C.amber, 0.7);
  }
  disc(x, 0, -11.2, 1.8, C.amber, 1);
  x.restore();
}
