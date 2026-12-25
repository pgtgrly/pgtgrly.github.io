// Things the cats use. K is the ink and L the paper, whichever side of the line they are on.
import { TAU, mix, shape, limb, stroke, dab, feather, wet } from './ink.js';
export const GREY = '#808080',
  BLUE = '#2f9be6';
const both = (x, K, L, w, ...ps) => {
  x.lineJoin = 'round';
  x.strokeStyle = L;
  x.lineWidth = w * 2;
  for (const p of ps) x.stroke(p);
  x.fillStyle = K;
  for (const p of ps) x.fill(p);
};

// the studio's bomb: a ball with a crack, a cap, a fuse, and an asterisk for a spark. r is the radius of the ball
export function bomb(x, cx, cy, r, K, L, { turn = 0, lit = 1, t = 0, fuse = 1, scale = [1, 1] } = {}) {
  x.save();
  x.translate(cx, cy);
  x.scale(r * scale[0], r * scale[1]);
  const a = wet.amp;
  wet.amp = 0.012;
  const c = Math.cos(turn),
    s = Math.sin(turn),
    R = (u, v, e) => [u * c - v * s, u * s + v * c, e],
    end = R(mix(0.62, 1.22, fuse), mix(-1.0, -1.52, fuse));
  const f = limb(
      new Path2D(),
      [
        R(0.55, -0.86),
        R(mix(0.6, 0.78, fuse), mix(-0.95, -1.3, fuse)),
        R(mix(0.61, 1.02, fuse), mix(-0.98, -1.46, fuse)),
        end,
      ],
      () => 0.075,
      10,
    ),
    cap = shape([R(0.26, -0.98, 1), R(0.42, -1.2, 1), R(0.86, -0.92, 1), R(0.7, -0.7, 1)]),
    ball = dab(new Path2D(), 0, 0, 1, 1);
  both(x, K, L, 0.11, f);
  both(x, K, L, 0.11, ball, cap);
  x.fillStyle = L;
  {
    const p = new Path2D();
    stroke(p, [R(-0.74, 0.02), R(-0.62, -0.4), R(-0.26, -0.72)], 0.17, { tip: 0.3, a: 0.3, b: 0.6 });
    stroke(p, [R(-0.12, -0.79), R(-0.06, -0.8), R(0, -0.81)], 0.13, { tip: 0.5 });
    const z = [
      [0.66, -0.46],
      [0.42, -0.22],
      [0.6, -0.02],
      [0.3, 0.2],
      [0.46, 0.36],
      [0.18, 0.62],
    ];
    p.addPath(
      poly(
        z
          .map((q, i) => R(q[0] + (0.055 - i * 0.006), q[1]))
          .concat(z.map((q, i) => R(q[0] - (0.075 - i * 0.011), q[1] + 0.02)).reverse()),
      ),
    );
    x.fill(p);
  }
  if (lit) {
    const p = new Path2D(),
      g = lit * (1 + 0.16 * Math.sin(t * 47) + 0.1 * Math.sin(t * 31));
    for (let i = 0; i < 6; i++) {
      const b = t * 3.1 + (i * TAU) / 6,
        u = [end[0] + Math.cos(b) * 0.44 * g, end[1] + Math.sin(b) * 0.44 * g];
      limb(p, [end, [(end[0] + u[0]) / 2, (end[1] + u[1]) / 2], u], (q) => 0.07 + 0.035 * q, 3);
    }
    x.strokeStyle = L;
    x.lineWidth = 0.2;
    x.stroke(p);
    x.fillStyle = K;
    x.fill(p);
  }
  wet.amp = a;
  x.restore();
}
export const poly = (q) => {
  const p = new Path2D();
  q.forEach((a, i) => (i ? p.lineTo(a[0], a[1]) : p.moveTo(a[0], a[1])));
  p.closePath();
  return p;
};

// Fizz, the only colour there is. Stands on (cx, cy); s is the size of one unit, and he is 60 units high.
export function fizz(x, cx, cy, s, { look = [0, 0], t = 0, up = 1, hop = 0, arms = 0, shut = 0 } = {}) {
  x.save();
  x.translate(cx, cy - hop * s);
  x.scale(s, s * up);
  const a = wet.amp;
  wet.amp = 0.25;
  x.lineJoin = 'round';
  const b = Math.sin(t * 2.2) * 0.5,
    ink = (p, f) => {
      x.strokeStyle = '#fff';
      x.lineWidth = 5.4;
      x.stroke(p);
      x.strokeStyle = '#000';
      x.lineWidth = 2.6;
      x.stroke(p);
      x.fillStyle = f;
      x.fill(p);
    };
  const wing = (d, u) =>
      shape([
        [d * 14, -34 - b],
        [d * (21 + u * 6), -27 - u * 11 - b],
        [d * (23 + u * 10), -17 - u * 21 - b],
        [d * (18 + u * 5), -15 - u * 9],
        [d * 14, -20],
      ]),
    body = shape([
      [0, -60 - b],
      [12, -56 - b],
      [16, -44 - b],
      [18.5, -24],
      [15, -5],
      [0, -2],
      [-15, -5],
      [-18.5, -24],
      [-16, -44 - b],
      [-12, -56 - b],
    ]),
    feet = [-1, 1].map((d) =>
      shape([
        [d * 3, -3],
        [d * 8, -5.4],
        [d * 14, -2],
        [d * 13, 0],
        [d * 4, 0],
      ]),
    ),
    lx = look[0],
    ly = look[1];
  x.save();
  x.globalAlpha = 1;
  for (const p of [...feet, wing(-1, arms), wing(1, arms), body]) {
    x.strokeStyle = '#fff';
    x.lineWidth = 6;
    x.stroke(p);
  }
  x.restore();
  for (const p of feet) ink2(p, '#000');
  for (const d of [-1, 1]) ink2(wing(d, arms), BLUE);
  ink2(body, BLUE);
  function ink2(p, f) {
    x.strokeStyle = '#000';
    x.lineWidth = 2.6;
    x.stroke(p);
    x.fillStyle = f;
    x.fill(p);
  }
  x.save();
  x.clip(body);
  x.fillStyle = '#fff';
  x.fill(
    shape([
      [lx * 3, -52 - b],
      [9 + lx * 3, -51 - b],
      [11 + lx * 3, -42 - b],
      [9 + lx * 2, -36],
      [13, -24],
      [10, -7],
      [0, -4],
      [-10, -7],
      [-13, -24],
      [-9 + lx * 2, -36],
      [-11 + lx * 3, -42 - b],
      [-9 + lx * 3, -51 - b],
    ]),
  );
  x.restore();
  x.fillStyle = '#000';
  for (const d of [-1, 1]) {
    const p = new Path2D();
    if (shut)
      stroke(
        p,
        [
          [d * 5.2 + lx * 5 - 2.4, -45.4 - b],
          [d * 5.2 + lx * 5, -44.6 - b],
          [d * 5.2 + lx * 5 + 2.4, -45.4 - b],
        ],
        1.6,
        { tip: 0.5 },
      );
    else dab(p, d * 5.2 + lx * 5, -45.5 - b + ly * 2.4, 2, 2.7);
    x.fill(p);
  }
  const bk = shape([
    [lx * 7 - 4, -40.6 - b + ly * 2, 1],
    [lx * 8, -42.6 - b + ly * 2],
    [lx * 7 + 4, -40.6 - b + ly * 2, 1],
    [lx * 9, -36.6 - b + ly * 3, 1],
  ]);
  x.fill(bk);
  wet.amp = a;
  x.restore();
}
const out = (x, K, L, w, p, fill = K) => {
  x.lineJoin = 'round';
  x.strokeStyle = L;
  x.lineWidth = w * 2.6;
  x.stroke(p);
  if (fill !== K) {
    x.strokeStyle = K;
    x.lineWidth = w * 1.1;
    x.stroke(p);
  }
  x.fillStyle = fill;
  x.fill(p);
};
// an anvil, sitting on (cx, y); s is one cat unit
export function anvil(x, cx, y, s, K, L, a = 0) {
  x.save();
  x.translate(cx, y);
  x.rotate(a);
  x.scale(s, -s);
  const p = shape([
    [-17, 0, 1],
    [17, 0, 1],
    [14, 6, 1],
    [8, 9],
    [7, 14],
    [12, 18, 1],
    [21, 19, 1],
    [21, 30, 1],
    [-20, 30, 1],
    [-20, 27.5, 1],
    [-38, 26, 1],
    [-26, 20],
    [-12, 18, 1],
    [-7, 14],
    [-8, 9],
    [-14, 6, 1],
  ]);
  out(x, K, L, 1.6, p);
  const h = new Path2D();
  stroke(
    h,
    [
      [-32, 26],
      [-20, 26.6],
      [18, 27],
    ],
    1.8,
    { tip: 0.2 },
  );
  stroke(
    h,
    [
      [-12, 4],
      [-6, 8.6],
      [-5, 13],
    ],
    1.6,
    { tip: 0.2 },
  );
  feather(h, [6, 23], [18, 23.4], 5, 4, [0.2, -1], 1.2, 3);
  x.fillStyle = L;
  x.fill(h);
  x.restore();
}
export function wheel(x, cx, cy, r, a, K, L) {
  const p = dab(new Path2D(), cx, cy, r, r),
    q = new Path2D();
  out(x, K, L, r * 0.12, p);
  for (let i = 0; i < 4; i++) {
    const b = a + (i * TAU) / 4;
    limb(
      q,
      [
        [cx + Math.cos(b) * r * 0.2, cy + Math.sin(b) * r * 0.2],
        [cx + Math.cos(b) * r * 0.72, cy + Math.sin(b) * r * 0.72],
      ],
      (t) => r * (0.08 + 0.13 * t),
      4,
    );
  }
  x.fillStyle = L;
  x.fill(q);
}
export function fish(x, cx, cy, s, K, L, a = 0) {
  x.save();
  x.translate(cx, cy);
  x.rotate(a);
  x.scale(s, -s);
  const b = shape([
    [-13, 0],
    [-6, 5.4],
    [4, 5],
    [9, 1.6],
    [17, 7, 1],
    [15, 0],
    [17, -6, 1],
    [9, -1.4],
    [4, -4.6],
    [-6, -5],
  ]);
  out(x, K, L, 1.3, b, L);
  const q = new Path2D();
  dab(q, -8, 1.4, 1.2, 1.2);
  for (const v of [-2, 1.6, 5])
    stroke(
      q,
      [
        [v, 3.4],
        [v + 1.4, 0],
        [v, -3.2],
      ],
      1.2,
      { tip: 0.3 },
    );
  x.fillStyle = K;
  x.fill(q);
  x.restore();
}
// a door in its frame. o: how far it stands open, side: which edge the hinge is on. inside() paints whoever is behind it
export function door(x, cx, y, w, h, o, side, K, L, inside, num = 0) {
  const u = w / 90,
    f = 8 * u,
    X = cx - w / 2;
  x.lineJoin = 'miter';
  const frame = poly([
    [X - f, y],
    [X - f, y - h - f],
    [X + w + f, y - h - f],
    [X + w + f, y],
  ]);
  x.fillStyle = K;
  x.fill(frame);
  x.strokeStyle = L;
  x.lineWidth = 2 * u;
  x.strokeRect(X - 2.6 * u, y - h - 2.6 * u, w + 5.2 * u, h + 6 * u);
  if (o > 0.01) {
    x.save();
    x.beginPath();
    x.rect(X, y - h, w, h);
    x.clip();
    inside?.(x, K, L);
    x.restore();
  }
  const c = Math.cos(o * 1.32),
    e = Math.sin(o * 1.32) * h * 0.07,
    hx = side < 0 ? X : X + w,
    fx = hx - side * w * c,
    leaf = poly([
      [hx, y - h],
      [fx, y - h - e],
      [fx, y + e],
      [hx, y],
    ]);
  x.fillStyle = L;
  x.fill(leaf);
  x.strokeStyle = K;
  x.lineWidth = 2.6 * u;
  x.stroke(leaf);
  const q = (a, b) => [mix(hx, fx, a), y - h * b - e * a * (2 * b - 1)],
    p = new Path2D();
  for (const [b0, b1] of [
    [0.08, 0.44],
    [0.53, 0.92],
  ]) {
    const pn = [q(0.16, b0), q(0.84, b0), q(0.84, b1), q(0.16, b1)];
    p.addPath(poly(pn));
    const inn = [
      q(0.24, b0 + 0.028),
      q(0.76, b0 + 0.028),
      q(0.76, b1 - 0.028),
      q(0.24, b1 - 0.028),
    ].reverse();
    p.addPath(poly(inn));
  }
  x.fillStyle = K;
  x.fill(p);
  const kn = q(0.91, 0.49);
  x.fillStyle = K;
  x.fill(dab(new Path2D(), kn[0], kn[1], 4.4 * u * Math.max(0.4, c), 4.4 * u));
  const sh = new Path2D();
  for (let i = 0; i < 6; i++) {
    const a = q(0.3 + i * 0.07, 0.6 + i * 0.012),
      b = q(0.42 + i * 0.07, 0.74 + i * 0.01);
    stroke(sh, [a, b], 1.8 * u * Math.max(0.3, c), { tip: 0.2 });
  }
  x.fill(sh);
}
export function eyes(x, cx, cy, s, L, K, look = 0, shut = 0) {
  for (const d of [-1, 1]) {
    const p = dab(new Path2D(), cx + d * 9 * s, cy, 6.4 * s, Math.max(0.8, 8.4 * (1 - shut)) * s);
    x.fillStyle = L;
    x.fill(p);
    if (shut < 0.6) {
      x.fillStyle = K;
      x.fill(dab(new Path2D(), cx + d * 9 * s + look * 2.6 * s, cy, 3 * s, 5.4 * s));
    }
  }
}
export function cleat(x, cx, cy, s, K, L) {
  const p = shape(
    [
      [-12, 3],
      [-4, 4],
      [4, 4],
      [12, 3],
      [12, -1],
      [5, -2],
      [4, -7],
      [-4, -7],
      [-5, -2],
      [-12, -1],
    ].map((a) => [cx + a[0] * s, cy - a[1] * s]),
  );
  out(x, K, L, 1.4 * s, p);
}
