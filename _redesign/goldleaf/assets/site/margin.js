/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The margins. Acanthus climbs both sides, ivy fills what is left, and along the bottom runs a strip of turf where the beasts do as they like.
import { rng, clamp, smooth, mix, TAU } from './pen.js';
const { sin, abs, floor, max } = Math,
  fr = (x) => x - floor(x);
// what stays put, and when in the growing it comes
export function border(L) {
  const out = [],
    r = rng(5),
    T = L.tk,
    [x0, y0, x1] = L.box,
    W = L.W,
    H = L.H,
    put = (name, x, y, k, t, o = {}) =>
      out.push({
        name,
        x,
        y,
        s: 0,
        k,
        rot: 0,
        flip: 0,
        free: 2,
        a: 1,
        px: 0.5,
        py: 0.5,
        seed: r() * 40,
        t,
        ...o,
      }),
    safe = L.tall ? 4 : clamp(W * 0.009, 9, 18);
  if (L.short) {
    const { x0: a, x1: b } = L.bas,
      k = (b - a) / 2 / 420;
    for (let i = 0; i < 2; i++)
      put('turf', a + (i + 0.5) * 420 * k, H - 4, k, 0.02, { py: 0, flip: i % 2, still: 1 });
    return out;
  }
  const tw = L.turf * 420,
    n = Math.ceil((x1 - x0) / tw),
    k = (x1 - x0) / n / 420;
  for (let i = 0; i < n; i++)
    put('turf', x0 + (i + 0.5) * 420 * k, H - safe - 2, k, 0.02 + i * 0.03, { py: 0, flip: i % 2, still: 1 });
  if (!L.tall) {
    const m = x0 - T - safe - 4,
      R = m / 2.55,
      k = R / 78,
      step = R * 2.06,
      cx = safe + m * 0.5,
      top = safe + R * 1.7,
      count = max(3, Math.round((H - safe * 2 - top - R * 1.2) / step) + 1),
      gap = (H - safe * 2 - R * 1.95 - top) / (count - 1),
      names = ['woundA', 'woundB', 'woundC', 'woundD'];
    for (let i = 0; i < count; i++)
      for (const q of [0, 1]) {
        const y = H - safe * 2 - R * 1.95 - i * gap,
          side = (i + q) % 2,
          x = q ? W - cx : cx,
          t = 0.02 + (i / count) * 0.8;
        put(names[(i + q * 2) % 4], x, y, k, t, { flip: side, py: 1 - 124 / 300, live: 0.035 });
      }
    const sk = m / 340;
    for (let i = 0; i < count; i++)
      for (const q of [0, 1]) {
        const y = H - safe * 2 - R * 1.95 - (i + 0.5) * gap,
          side = (i + q) % 2,
          X = q ? W - cx : cx;
        if (i < count - 1)
          put('spray', X + (side ? -1 : 1) * m * 0.04, y + R * 0.1, sk, 0.1 + (i / count) * 0.8, {
            flip: side,
            px: side ? 1 : 0,
            live: 0.05,
          });
      }
    // over the picture: ivy laid along the frame, both ways from the middle
    const sp = clamp((y0 - T - safe) / 95, 0.25, 0.62),
      len = 122 * sp,
      cnt = floor((x1 - x0) / 2 / len);
    for (let i = 0; i < cnt; i++)
      for (const q of [-1, 1])
        put(
          'spray',
          W / 2 + q * (i * len + 8),
          (y0 - T) / 2 + safe * 0.4 + (i % 2 ? 2 : -2),
          sp,
          0.15 + (i / cnt) * 0.7,
          { flip: q < 0 ? 1 : 0, px: q < 0 ? 1 : 0, live: 0.04 },
        );
    put('rosette', W / 2, (y0 - T) / 2 + safe * 0.4, sp * 0.62, 0.1);
  } else {
    const y = (y0 - T) / 2 + 2,
      sp = 0.17;
    for (let i = 0; i < 9; i++)
      for (const q of [-1, 1])
        if (y0 - T > 14)
          put('spray', W / 2 + q * (i * 20 + 6), y, sp, 0.1 + i * 0.06, {
            flip: q < 0 ? 1 : 0,
            px: q < 0 ? 1 : 0,
          });
  }
  return out;
}
// who is down there. v: how much of this stop we are at
export function below(G, j, v, S) {
  const L = G.L,
    t = G.t,
    B = L.bas,
    h = L.tall && j === 3 ? Math.max(18, Math.min(B.h * 0.56, L.H - L.box[3] - 238)) : B.h,
    y = B.y,
    w = B.x1 - B.x0,
    X = (f) => B.x0 + w * f,
    k = (q) => (h / q) * v;
  if (v < 0.02) return;
  const calm = S.calm;
  if (j === 0) {
    // apples, and who takes them
    const c = calm ? 9.5 : t % 17,
      tx = X(L.tall ? 0.74 : 0.72),
      gone = clamp((c - 11) / 2.2),
      back = clamp((c - 14.4) / 2.6),
      at = 1 - smooth(0, 1, gone) + smooth(0, 1, back),
      hx = tx - h * 0.06 - (1 - at) * w * (L.tall ? 0.62 : 0.54),
      moving = (gone > 0 && gone < 1) || (back > 0 && back < 1),
      hk = k(300),
      has = c > 14.2 ? 0 : clamp(floor((c - 1.2) / 2.3), 0, 4);
    G.page('oak', tx, y, k(405), { flip: 1, live: 1 });
    G.walk('hare', tx + h * 0.56, y, k(400), {
      id: 'shaker',
      flip: 1,
      armF: -0.2 + (c < 10 ? 0.35 * sin(t * 9) * (fr((c - 1.2) / 2.3) > 0.72 ? 1 : 0) : 0),
      lean: c < 10 && fr((c - 1.2) / 2.3) > 0.72 ? 0.06 * sin(t * 9) : 0,
      seed: 3,
    });
    G.walk('hedgehog', hx, y, hk, {
      id: 'thief',
      flip: gone > 0 && back === 0 ? 1 : 0,
      go: moving ? t * 2.4 : 0,
      seed: 2,
    });
    const f = gone > 0 && back === 0 ? -1 : 1;
    for (let i = 0; i < has; i++)
      G.page('apple', hx + f * [-34, -4, -62, 14][i] * hk, y - [112, 122, 92, 104][i] * hk, hk * 0.72, {
        rot: [0.3, -0.2, 0.5, -0.5][i],
        py: 0.3,
      });
    const q = fr((c - 1.2) / 2.3),
      i = floor((c - 1.2) / 2.3);
    if (!calm && c > 1.2 && i < 4 && q > 0.8) {
      const z = (q - 0.8) / 0.2;
      G.page(
        'apple',
        mix(tx - h * 0.1, hx + [-34, -4, -62, 14][i] * hk, z),
        mix(y - h * 0.62, y - 118 * hk, z * z),
        hk * 0.72,
        { rot: z * 3, py: 0.5 },
      );
    }
    if (!L.tall) {
      G.walk('mog', X(0.2), y, k(330), { id: 'mog', seed: 4 });
      G.walk('jay', X(0.4), y - h * (0.62 + 0.08 * sin(t * 0.9)), k(560), { id: 'jay0', seed: 1, flip: 1 });
    }
  }
  if (j === 1) {
    const c = calm ? 0.3 : fr(t / 15),
      out = c < 0.5,
      z = smooth(0, 1, out ? c * 2 : 2 - c * 2),
      x = mix(X(0.3), X(0.74), z),
      go = t * 1.7;
    G.walk('mason', x + (out ? -1 : 1) * h * 0.42, y, k(360), {
      id: 'pusher',
      flip: out ? 0 : 1,
      go,
      armF: 0.1,
      armB: 0.1,
      lean: out ? -0.1 : 0.1,
    });
    G.page('barrow', x + (out ? 1 : -1) * h * 0.08, y, k(250), {
      flip: out ? 1 : 0,
      rot: 0.03 * sin(go * TAU),
    });
    G.walk('mog', X(L.tall ? 0.84 : 0.93), y, k(330), { id: 'mog1', seed: 2 });
    G.page('pots', X(0.1), y, k(210), {});
    G.page('brush', X(0.1) - h * 0.02, y - h * 0.18, k(330), { rot: 0.5 + 0.05 * sin(t), py: 0.1 });
    if (!L.tall)
      G.walk('moth', X(0.12) + h * 0.3 * sin(t * 0.7), y - h * (0.62 + 0.1 * sin(t * 1.9)), k(420), {
        rest: 0,
      });
  }
  if (j === 3) {
    const tx = X(0.5);
    G.walk('cat', tx, y, k(345), { id: 'cat3', seed: 1 });
    neumes(G, tx - h * 0.28, y - h * 0.92, h * (L.tall ? 0.0021 : 0.0032) * v, t, L.tall ? { dy: 38 } : {});
    for (const [f, s, id] of [
      [L.tall ? 0.24 : 0.1, 3, 'ear1'],
      [L.tall ? 0.78 : 0.88, 7, 'ear3'],
    ])
      G.walk('hare', X(f), y, k(400 + s * 6), { id, cover: 1, flip: f < 0.5 ? 0 : 1, seed: s });
    if (!L.tall)
      G.walk('hedgehog', X(0.7), y + abs(sin(t * 4.2)) * -h * 0.05, k(330), {
        id: 'dancer',
        rot: 0.1 * sin(t * 4.2),
      });
  }
  if (j === 4) {
    const n = L.tall ? 4 : 5,
      span = w * (L.tall ? 0.8 : 0.84),
      c = calm ? 0.35 : fr(t / 26),
      x = X(L.tall ? 0.92 : 0.96) - c * span * 0.04,
      go = t * 1.4;
    if (L.tall)
      G.walk('mouse', x - span - h * 0.02, y, k(230), {
        id: 'mouse4',
        flip: 1,
        go: calm ? undefined : go * 1.3,
      });
    for (let i = 0; i < n; i++) {
      const X1 = x - (i * span) / n,
        hop = abs(sin((go + i * 0.23) * TAU)) * 2;
      G.walk('gosling', X1, y, k(200), {
        id: 'gos' + i,
        flip: 1,
        seed: i,
        go: calm ? i * 0.3 : go + i * 0.23,
      });
      G.page(['shutR', 'shutB'][i % 2], X1 - h * 0.085, y - h * 0.445 - hop * k(200) * 1.4, k(900), {
        rot: 1.57 + 0.06 * sin(t * 3 + i),
        py: 0.5,
      });
    }
  }
  if (j === 5) {
    const x = X(L.tall ? 0.4 : 0.62);
    G.walk('snail', x - h * 0.2, y, k(320), { id: 'home1', flip: 1, go: t * 0.3 });
    G.walk('knight', x + h * 0.62, y, k(380), { id: 'home2', go: calm ? undefined : t * 0.7, seed: 2 });
    if (L.tall) G.walk('hedgehog', X(0.1), y, k(330), { id: 'home3', seed: 6 });
  }
}
// music, square, coming out of the pipes
export function neumes(G, x, y, k, t, o = {}) {
  for (let i = 0; i < 6; i++) {
    const z = fr(t * 0.16 + i / 6),
      a = clamp(z * 6) * clamp((1 - z) * 3);
    G.page(
      ['neume1', 'neume2', 'neume3'][i % 3],
      x - z * (o.dx ?? 60) * k * 6 + sin(z * 9 + i) * 14 * k * 2,
      y - z * (o.dy ?? 70) * k * 4,
      k * (1.1 + z * 0.8),
      { a, rot: 0.3 * sin(z * 7 + i), py: 0.5 },
      o.top,
    );
  }
}
export const notes = (G, x, y, s, k, t) => {
  for (let i = 0; i < 6; i++) {
    const z = fr(t * 0.15 + i / 6),
      a = clamp(z * 6) * clamp((1 - z) * 3);
    G.put(
      ['neume1', 'neume2', 'neume3'][i % 3],
      x + (z * -120 + sin(z * 9 + i) * 26) * k,
      y + z * 210 * k,
      s,
      k * (0.8 + z * 0.7),
      { a, rot: 0.3 * sin(z * 7 + i), py: 0.5 },
    );
  }
};
