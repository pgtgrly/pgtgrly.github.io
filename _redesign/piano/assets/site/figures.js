/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The robot, the dog and the penguin as flat shapes of coloured tissue. Everything is in tracks of the roll, y going down, standing on y = 0.
import { mix } from './kit/shape.js';
import { draw } from './marks.js';

const C = {
  orange: '#ff5a1f',
  ember: '#c4420f',
  cream: '#fff2d2',
  pale: '#ffd48c',
  amber: '#ffb52e',
  teal: '#17a08f',
  deep: '#0d6a5f',
  dark: '#140705',
  sky: '#58b9ff',
  blue: '#1f52d8',
};
const pill = (x, cx, cy, w, h, r, c) => {
    x.fillStyle = c;
    x.beginPath();
    x.roundRect(cx - w / 2, cy - h / 2, w, h, Math.min(r, w / 2, h / 2));
    x.fill();
  },
  disc = (x, cx, cy, r, c, tall = r) => {
    x.fillStyle = c;
    x.beginPath();
    x.ellipse(cx, cy, r, tall, 0, 0, 7);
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
  // a gap of paper round a part, so that it stands clear of what is behind it
  clear = (x, f) => {
    x.globalCompositeOperation = 'destination-out';
    f();
    x.globalCompositeOperation = 'source-over';
  },
  to = (a, b, k) => a.map((v, i) => mix(v, b[i], k)),
  bend = (list, k) => list.slice(1).reduce((at, p, i) => to(at, p, k[i]), list[0]);

/* two eyes on a dark screen: tall and pale, a line when they blink, ^ ^ when happy */
function eyes(x, cx, cy, apart, w, h, { look = [0, 0], blink = 0, happy = 0 }) {
  for (const s of [-1, 1]) {
    const a = cx + s * apart + look[0],
      b = cy + look[1];
    if (happy > 0.5)
      rope(
        x,
        [
          [a - w * 0.8, b + h * 0.24],
          [a, b - h * 0.24],
          [a + w * 0.8, b + h * 0.24],
        ],
        w * 0.46,
        C.cream,
      );
    else pill(x, a, b, w * (1 + 0.2 * blink), mix(h, w * 0.4, blink), w / 2, C.cream);
  }
}

/* The robot works the pedals. b: pump (where his feet are in the turn), wave, duck, sip (0 to 1), swing, glow, and his eyes */
export function robot(x, b) {
  const nod = 0.3 * Math.sin(b.pump * 2),
    hy = -20.4 + b.duck * 4.6 + nod;
  for (const s of [-1, 1]) {
    const h = 1.2 * (1 + s * Math.sin(b.pump)),
      cx = s * 5.6;
    rope(
      x,
      [
        [cx + s * 3.4, -0.5],
        [cx, -0.9 - h],
      ],
      0.9,
      C.amber,
    );
    pill(x, cx, -0.9 - h, 6.6, 1.3, 0.6, C.amber);
    rope(
      x,
      [
        [s * 2.8, -7.6],
        [s * 6.2, -5.6 - h * 0.7],
        [cx, -3.4 - h],
      ],
      2.5,
      C.ember,
    );
    pill(x, cx, -2.7 - h, 5.2, 2.3, 1.1, C.orange);
  }
  // body, and a pale round tummy
  clear(x, () => pill(x, 0, -10.6, 13.6, 10.2, 4.8, '#000'));
  pill(x, 0, -10.6, 12.6, 9.2, 4.4, C.orange);
  disc(x, 0, -10, 3.9, C.pale, 3.3);
  head(x, hy, b);
  arms(x, hy, b);
}
function head(x, hy, b) {
  for (const s of [-1, 1]) disc(x, s * 10.5, hy + 0.2, 2.4, C.ember);
  rope(
    x,
    [
      [-1.4, hy - 6],
      [-3.6, hy - 9.2],
      [0.6, hy - 10.8],
    ],
    0.8,
    C.ember,
  );
  x.save();
  x.translate(1.4, hy - 11.4);
  x.rotate(0.25);
  pill(x, 0, 0, 2.9, 2.9, 0.5, b.glow > 0.3 ? C.cream : C.amber);
  x.restore();
  clear(x, () => pill(x, 0, hy, 21.2, 14.2, 6.2, '#000'));
  pill(x, 0, hy, 20.2, 13.2, 5.8, C.orange);
  pill(x, 0, hy + 0.1, 15.8, 9, 3.4, C.dark);
  eyes(x, 0, hy + 0.1, 3.5, 2.2, 5.6, b);
}
function arms(x, hy, b) {
  const { wave, duck, sip } = b,
    hold = bend(
      [
        [-11.8, -11.4],
        [-5.4, hy + 6.6],
        [-6.4, hy - 6],
      ],
      [sip, duck],
    ),
    free = bend(
      [
        [9.4, -8.2],
        [13.2 + b.swing * 2.4, -19.5 - Math.abs(b.swing) * 0.6],
        [6.4, hy - 6],
      ],
      [wave, duck],
    ),
    arm = (s, [hx, hy2]) => {
      const elbow = [mix(s * 5.8, hx, 0.5) + s * 1.7, mix(-12, hy2, 0.5) + 1.2];
      clear(x, () => rope(x, [[s * 5.8, -12.2], elbow, [hx, hy2]], 3.3, '#000'));
      rope(x, [[s * 5.8, -12.2], elbow, [hx, hy2]], 2.3, C.ember);
      disc(x, hx, hy2, 1.7, C.orange);
    };
  arm(1, free);
  if (duck < 0.5) mug(x, hold[0] - 1.6, hold[1] - 1.5, b);
  arm(-1, hold);
}
function mug(x, cx, cy, b) {
  clear(x, () => pill(x, cx, cy, 5.2, 5.4, 1.2, '#000'));
  x.strokeStyle = C.cream;
  x.lineWidth = 0.8;
  x.beginPath();
  x.arc(cx - 2.2, cy, 1.5, 1.2, 5.1);
  x.stroke();
  pill(x, cx, cy, 4.2, 4.4, 0.9, C.cream);
  if (b.sip > 0.1) return;
  // steam, in small puffs
  for (let i = 0; i < 3; i++) {
    const t = (b.steam + i / 3) % 1;
    disc(
      x,
      cx + Math.sin(t * 7 + i * 2) * 0.9,
      cy - 3.2 - t * 6.4,
      0.75 * Math.sin(t * Math.PI),
      C.pale,
      1.1,
    );
  }
}

/* The dog looks to the left. f: sit, lie, howl (0 to 1), wag, flop (his ear), speak, step (when he walks on the spot), and his eyes */
export function dog(x, f) {
  const ways = [f.sit, f.lie],
    S = bend(
      [
        [-4.4, -12.4],
        [-4.2, -13],
        [-2.6, -5.4],
      ],
      ways,
    ), // shoulder
    H = bend(
      [
        [10.6, -11.6],
        [7.4, -5.8],
        [11, -5.2],
      ],
      ways,
    ), // hip
    down = Math.max(f.sit, f.lie),
    paw = (i) => Math.max(0, Math.sin(f.step + i * Math.PI)) * 2;
  // tail: a bent wire with a pale tip
  const T = [H[0] + 4, H[1] - 2.4],
    tip = [T[0] + 2.6 + f.wag * 2.6, T[1] - 7.4];
  rope(x, [T, [T[0] + 3.4, T[1] - 3], tip], 0.9, C.teal);
  disc(x, ...tip, 1.6, C.pale);
  // legs: the two behind first
  const back = mix(1, 0, down);
  for (const [i, s] of [
    [0, 1.8],
    [1, -1.6],
  ]) {
    if (back > 0.05)
      rope(
        x,
        [
          [H[0] + s, H[1]],
          [H[0] + s, -1.5 - paw(i)],
        ],
        3.1 * back,
        i ? C.cream : C.pale,
      );
    const a = to([S[0] - 1.4 + s, -1.5 - paw(1 - i)], [-9.6 + s * 1.4, -1.4], f.lie);
    rope(x, [[S[0] - 0.6 + s * 0.6, S[1]], a], 3, i ? C.cream : C.pale);
  }
  clear(x, () => rope(x, [S, H], 10.4, '#000'));
  rope(x, [S, H], 9.4, C.cream);
  if (down > 0.05) {
    clear(x, () => disc(x, H[0] - 0.4, H[1] + 0.4, 5.6 * down, '#000'));
    disc(x, H[0] - 0.4, H[1] + 0.4, 5.1 * down, C.cream);
    pill(x, H[0] - 4.4, -1.4, 7 * down, 2.6, 1.3, C.cream);
  }
  // the pad on his hip
  pill(x, H[0] - 0.2, H[1] - 0.2, 1.7, 5.2, 0.4, C.teal);
  pill(x, H[0] - 0.2, H[1] - 0.2, 5.2, 1.7, 0.4, C.teal);
  face(x, [S[0] - 2.6, S[1] - mix(4.6, 1.6, f.lie)], S, f);
}
function face(x, N, S, f) {
  rope(x, [S, N], 6.4, C.cream);
  x.save();
  x.translate(...N);
  x.rotate(f.howl * 0.62 - f.lie * 0.08);
  // collar
  x.save();
  x.rotate(-0.42);
  clear(x, () => pill(x, 0.4, 0.6, 9, 3.2, 1.4, '#000'));
  pill(x, 0.4, 0.6, 8.2, 2.3, 1.1, C.orange);
  x.restore();
  rope(
    x,
    [
      [-2, -10.6],
      [-0.8, -13.8],
    ],
    0.8,
    C.teal,
  );
  disc(x, -0.6, -14.4, 1.35, C.orange);
  clear(x, () => pill(x, -3.2, -5.9, 15, 11.6, 5.6, '#000'));
  pill(x, -3.2, -5.9, 14, 10.8, 5.2, C.cream);
  pill(x, -10, -3.4, 9, 6, 2.9, C.cream);
  if (f.speak > 0.1) pill(x, -11.4, -1.2, 5, 2.4 * f.speak, 1.1, C.dark);
  disc(x, -14, -5, 1.5, C.dark, 1.3);
  pill(x, -4.6, -6.9, 10.6, 6.2, 2.6, C.dark);
  eyes(x, -4.6, -6.9, 2.3, 1.6, 3.7, f);
  // one ear, and it flops
  x.translate(2.2, -9.6);
  x.rotate(-0.34 - f.flop * 0.9);
  clear(x, () => pill(x, 0.4, 4, 5.6, 11, 2.7, '#000'));
  pill(x, 0.4, 4, 4.6, 10, 2.3, C.teal);
  x.restore();
}

/* The penguin that comes with one of the apps: ten tracks wide */
export function penguin(x, p) {
  const e = (cx, cy, a, b, c, turn = 0) => {
      x.fillStyle = c;
      x.beginPath();
      x.ellipse(cx, cy, a, b, turn, 0, 7);
      x.fill();
    },
    flap = 0.35 + p.flap * 0.9;
  e(-5.4, -8.6, 1.5, 4, C.blue, flap);
  e(5.4, -8.6, 1.5, 4, C.blue, -flap);
  e(0, -9, 5.4, 8.6, C.sky);
  clear(x, () => e(0, -6.9, 4.3, 6, '#000'));
  e(0, -6.8, 3.7, 5.3, C.cream);
  for (const s of [-1, 1]) {
    clear(x, () => e(s * 2.1, -13.4, 2.1, 2.3, '#000'));
    e(s * 2.1, -13.4, 1.7, p.blink > 0.5 ? 0.4 : 1.9, C.cream);
    if (p.blink < 0.5) e(s * 2.1 - s * 0.3 + p.look[0] * 0.5, -13.2 + p.look[1] * 0.4, 0.8, 1, C.dark);
    e(s * 2.4, -0.5, 1.9, 0.6, C.amber);
  }
  e(0, -11.2, 1.7, 0.95, C.amber);
}

/* A music box cylinder seen end-on. Its bright holes move past the comb. */
export function emblem(x, app, size, t = 0, answer = false) {
  const colour = { attract: C.ember, orbit: C.blue, pour: C.deep }[app.motion] ?? C.orange;
  const r = size / 2;
  disc(x, 0, -r, r, C.amber);
  disc(x, 0, -r, r * 0.962, C.dark);
  disc(x, 0, -r, r * 0.84, C.pale);
  disc(x, 0, -r, r * 0.802, answer ? C.cream : colour);
  for (let i = 0; i < 18; i++) {
    const a = (Math.PI * i) / 9 + t * 0.24;
    const px = Math.sin(a) * r * 0.904,
      py = (Math.cos(a) * 0.904 - 1) * r;
    if (i % 3 === 0) disc(x, px, py, r * 0.044, C.amber);
    else clear(x, () => disc(x, px, py, r * 0.037, '#000'));
  }
  x.save();
  x.translate(0, -r);
  const angle =
    app.motion === 'orbit'
      ? 0.18 * Math.sin(t * 1.8)
      : app.motion === 'attract'
        ? 0.075 * Math.sin(t * 3)
        : 0.038 * Math.sin(t * 1.7);
  x.rotate(angle);
  x.fillStyle = C.dark;
  draw(x, app, r * 0.026, r * 0.052, size * 0.72);
  x.fillStyle = answer ? colour : C.cream;
  draw(x, app, 0, 0, size * 0.72);
  x.restore();
}
